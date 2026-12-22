import { expect, test, type Locator, type Page } from "@playwright/test";

const SAMPLE_NOW = new Date("2026-07-14T09:15:00+01:00");
const MONDAY = "/today?date=2026-07-13";
/** All of a 44px button bar less than one pixel: the open card can rest on a
    fraction of a pixel, which newer Chromium reports as a 0.25px overhang. */
const WHOLE_BUTTON = 0.98;

async function open(page: Page, path = "/today") {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(path);
  await page.locator("[data-day-stack]").waitFor();
}
async function geometry(page: Page) {
  return page.locator("[data-stack-card]").evaluateAll((nodes) => nodes.map((node) => {
    const rect = node.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom, height: rect.height };
  }));
}
async function touch(page: Page, type: string, y = 0) {
  await page.locator("[data-stack-head]").first().dispatchEvent(type, {
    touches: type === "touchend" || type === "touchcancel" ? [] : [{ identifier: 1, clientX: 100, clientY: y }],
    cancelable: true,
  });
}
/** Wait for every card to stop moving. */
async function settled(page: Page) {
  await page.locator("[data-stack-card]").evaluateAll((nodes) => Promise.all(
    nodes.flatMap((node) => node.getAnimations().map((animation) => animation.finished)),
  ));
}

test("the resting cards overlap without leaving an empty face on the last card", async ({ page }) => {
  await open(page, MONDAY);
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(async () => {
    const cards = await geometry(page);
    const firstStrip = await page.locator("[data-stack-head]").first().boundingBox();
    return Math.abs(cards[1].top - cards[0].top - firstStrip!.height);
  }).toBeLessThan(1);
  const cards = await geometry(page);
  const strips = await page.locator("[data-stack-head]").evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().height),
  );
  for (let i = 1; i < cards.length; i += 1) {
    expect(Math.abs(cards[i].top - cards[i - 1].top - strips[i - 1])).toBeLessThan(1);
    expect(Math.abs(cards[i - 1].bottom - cards[i].top - 8)).toBeLessThan(1);
  }
  expect(cards.at(-1)!.height).toBeCloseTo(strips.at(-1)!, 0);
  const last = page.locator("[data-stack-card]").last();
  await last.scrollIntoViewIfNeeded();
  expect(await last.evaluate((node) => {
    const r = node.getBoundingClientRect();
    return node.contains(document.elementFromPoint(r.left + 24, r.bottom - 6));
  })).toBe(true);
});

test("nothing in any strip is covered by the card on top of it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, MONDAY);
  // Hit-test the end of each strip's second line — the breed line used to sit
  // on the first pixel the next card covered.
  const covered = await page.locator("[data-stack-head] .wallet-line-2").evaluateAll((nodes) => nodes
    .filter((node) => {
      node.scrollIntoView({ block: "center" });
      const card = node.closest("[data-stack-card]");
      const r = node.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + 4, r.top + r.height / 2);
      return !card!.contains(hit);
    })
    .map((node) => node.closest("[data-stack-card]")!.getAttribute("data-booking-id")));
  expect(covered).toEqual([]);
});

for (const [width, height] of [
  [466, 678], [626, 890], [890, 626], [390, 844], [768, 1024], [1280, 800], [1920, 913],
]) {
  test(`every action is labelled and uncovered at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, MONDAY);
    /** Whether a press on the middle of the control would land on it. */
    const uncovered = (control: Locator) => control.evaluate((node) => {
      const r = node.getBoundingClientRect();
      const inset = 3;
      return [[r.left + inset, r.top + inset], [r.right - inset, r.bottom - inset], [r.left + r.width / 2, r.top + r.height / 2]]
        .every(([x, y]) => node.contains(document.elementFromPoint(x, y)));
    });

    // Closed cards: the step is a word on a 44px button, clear of the text.
    const steps = page.locator("[data-day-step]");
    expect(await steps.count()).toBeGreaterThan(3);
    for (const step of await steps.all()) {
      await step.scrollIntoViewIfNeeded();
      await expect(step).toHaveText(/^(Check in|Mark ready|Check out)$/);
      const box = (await step.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      const card = step.locator("xpath=ancestor::li");
      for (const line of await card.locator(".wallet-line").all()) {
        const text = (await line.boundingBox())!;
        expect(text.x + text.width).toBeLessThanOrEqual(box.x);
      }
    }

    // An open card: the step shows without scrolling the card, and every other
    // action can be scrolled clear of the pile and the bars.
    const max = page.locator("[data-stack-card]").filter({ hasText: "Max" }).first();
    await max.locator("[data-stack-head]").click();
    await settled(page);
    const checkIn = max.getByRole("button", { name: "Check in — Max" });
    if (width !== 890) await expect(checkIn).toBeInViewport({ ratio: WHOLE_BUTTON });
    const actions = max.locator(".wallet-details-scroll").locator("button, a");
    expect(await actions.count()).toBeGreaterThan(6);
    for (const action of await actions.all()) {
      await action.focus();
      await action.scrollIntoViewIfNeeded();
      expect(await uncovered(action), (await action.textContent()) ?? "").toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("folding and unfolding keeps the open card and its step in view", async ({ page }) => {
  await page.setViewportSize({ width: 466, height: 678 });
  await open(page, MONDAY);
  const max = page.locator("[data-stack-card]").filter({ hasText: "Max" }).first();
  await max.locator("[data-stack-head]").click();
  await settled(page);
  const checkIn = max.getByRole("button", { name: "Check in — Max" });
  for (const [width, height] of [[626, 890], [890, 626], [466, 678]]) {
    await page.setViewportSize({ width, height });
    await expect(max).toHaveAttribute("data-lifted", "true");
    await expect(checkIn).toBeVisible();
  }
  await expect(checkIn).toBeInViewport({ ratio: WHOLE_BUTTON });
});

for (const { width, height, topInset } of [
  { width: 390, height: 844, topInset: 59 },
  { width: 626, height: 790, topInset: 48 },
  { width: 1280, height: 900, topInset: 0 },
  { width: 1440, height: 900, topInset: 0 },
]) {
  test(`the deck opens appointments without overflow at ${width}px`, async ({ page, context, browserName, hasTouch }) => {
    await page.setViewportSize({ width, height });
    await open(page, MONDAY);
    await page.addStyleTag({ content: `:root { --staff-safe-top: ${topInset}px; }` });
    const main = page.locator("main");
    const last = page.locator("[data-stack-card]").last();
    const head = last.locator("[data-stack-head]");
    await head.scrollIntoViewIfNeeded();
    const before = await main.evaluate((node) => node.scrollTop);
    // At 1280px a touch screen keeps the queue beside the details. The
    // same width with a mouse and a 1440px tablet both use the full drawer.
    const split = hasTouch && width === 1280;
    const more = page.getByRole("button", { name: "Account menu", exact: true });
    const reports = page.getByRole("link", { name: "Reports" });
    const controls = [
      page.getByRole("button", { name: "New", exact: true }).first(),
      more,
    ];
    for (const control of controls) {
      const box = await control.boundingBox();
      expect(box?.y).toBeGreaterThanOrEqual(topInset);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }

    if (split) {
      await more.click();
      await expect(reports).toBeInViewport();
      await page.keyboard.press("Escape");
      await expect(more).toBeFocused();
      await head.click();
      const details = last.locator("[data-stack-details]");
      await expect(details).toBeInViewport();
      const panel = (await details.boundingBox())!;
      const strip = (await head.boundingBox())!;
      expect(strip.height).toBeGreaterThanOrEqual(72);
      expect(panel.x).toBeGreaterThanOrEqual(strip.x + strip.width);
      expect(panel.x + panel.width).toBeLessThanOrEqual(width);
      expect(await main.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(width);
      expect(await main.evaluate((node) => node.scrollTop)).toBeCloseTo(before, 0);
      await page.getByRole("button", { name: /08:30.*Max/ }).click();
      await expect(head).toHaveAttribute("aria-expanded", "false");
      await expect(last.locator(".wallet-drawer")).toBeHidden();
      await expect(page.getByRole("region", { name: "Max — details" })).toBeInViewport();
      const contact = page.locator('[data-lifted="true"] [data-stack-contact]');
      await expect(contact.getByText("07700 900112")).not.toHaveAttribute("href");
      return;
    }
    await head.click();
    await settled(page);
    const scrollport = (await main.boundingBox())!;
    const lifted = (await last.boundingBox())!;
    const pile = page.getByRole("button", { name: /^Return to the day/ });
    const pileBox = (await pile.boundingBox())!;
    expect(lifted.y).toBeCloseTo(scrollport.y + 8, 0);
    expect(pileBox.y + pileBox.height).toBeCloseTo(scrollport.y + scrollport.height - 8, 0);
    expect(lifted.y + lifted.height).toBeLessThanOrEqual(pileBox.y);
    expect(lifted.x).toBeGreaterThanOrEqual(0);
    expect(lifted.x + lifted.width).toBeLessThanOrEqual(width);
    expect(await main.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await main.evaluate((node) => node.scrollTop)).toBeCloseTo(before, 0);
    await expect(page.getByText("Back to the day", { exact: true })).toHaveCount(0);
    await pile.click();
    await settled(page);
    await expect(head).toBeFocused();
    expect(await main.evaluate((node) => node.scrollTop)).toBeCloseTo(before, 0);

    const max = page.locator("[data-stack-card]").filter({ hasText: "Max" }).first();
    const maxHead = max.locator("[data-stack-head]");
    await maxHead.scrollIntoViewIfNeeded();
    const maxBefore = await main.evaluate((node) => node.scrollTop);
    await maxHead.click();
    await settled(page);
    const contact = max.locator("[data-stack-contact]");
    const owner = (await contact.getByText("Owner", { exact: true }).boundingBox())!;
    // The phone number shares the Owner row rather than repeating a label.
    await expect(contact.getByText("Phone", { exact: true })).toHaveCount(0);
    const phone = (await contact.getByText("07700 900112").boundingBox())!;
    expect(phone.x).toBeGreaterThan(owner.x + owner.width);
    expect(phone.y).toBeGreaterThanOrEqual(owner.y - 1);
    await expect(contact.getByText("07700 900112")).not.toHaveAttribute("href");
    const beforeDrawerScroll = await pile.boundingBox();
    await max.locator(".wallet-details-scroll").evaluate((node) => { node.scrollTop = node.scrollHeight; });
    expect((await pile.boundingBox())!.y).toBeCloseTo(beforeDrawerScroll!.y, 0);
    expect(await main.evaluate((node) => node.scrollTop)).toBeCloseTo(maxBefore, 0);
    if (width >= 1280) {
      await max.getByRole("button", { name: "Close Max" }).click();
      await expect(maxHead).toBeFocused();
      return;
    }
    const box = (await maxHead.boundingBox())!;
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + 25);
    if (browserName === "chromium") {
      // Real browser input on Chromium, including pointer capture and touch-action.
      const touchSession = await context.newCDPSession(page);
      await touchSession.send("Emulation.setTouchEmulationEnabled", { enabled: true });
      await touchSession.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      await touchSession.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + 35 }] });
      await touchSession.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + 100 }] });
      await touchSession.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await touchSession.detach();
    } else {
      // WebKit's Playwright protocol does not expose a multi-step touch gesture.
      for (const [type, clientY] of [["pointerdown", y], ["pointermove", y + 95], ["pointerup", y + 100]] as const) {
        await maxHead.dispatchEvent(type, { pointerType: "touch", isPrimary: true, pointerId: 1, clientX: x, clientY });
      }
    }
    await expect(maxHead).toHaveAttribute("aria-expanded", "false");
    await expect(maxHead).toBeFocused();
    await expect(page.locator("[data-refresh-indicator]")).toHaveCount(0);
    expect(await main.evaluate((node) => node.scrollTop)).toBeCloseTo(maxBefore, 0);
  });
}

test("the browser's Back button puts the card back and leaves the page where it was", async ({ page }) => {
  await open(page, MONDAY);
  const url = page.url();
  const card = page.locator("[data-stack-card]").nth(1);
  await card.locator("[data-stack-head]").click();
  await expect(card).toHaveAttribute("data-lifted", "true");
  await page.goBack();
  await expect(card).toHaveAttribute("data-lifted", "false");
  expect(page.url()).toBe(url);
  await expect(page.locator("[data-day-stack]")).toBeVisible();
});

test("closing with the Close button steps back over the history entry the lift made", async ({ page }) => {
  await open(page, MONDAY);
  const length = await page.evaluate(() => window.history.length);
  const card = page.locator("[data-stack-card]").nth(1);
  await card.locator("[data-stack-head]").click();
  await card.getByRole("button", { name: /^Close / }).click();
  await expect(card).toHaveAttribute("data-lifted", "false");
  // A Back press now leaves /today rather than reopening a card.
  expect(await page.evaluate(() => window.history.state?.dayStackLifted)).toBeFalsy();
  expect(await page.evaluate(() => window.history.length)).toBe(length + 1);
});

for (const when of ["at once", "once the inbox has loaded"]) test(`leaving from a lifted card and pressing Back ${when} returns to that card, and the next Back closes it`, async ({ page }) => {
  await open(page);
  const teddy = page.locator("[data-stack-card]").filter({ hasText: "Teddy" }).first();
  await teddy.locator("[data-stack-head]").click();
  await expect(teddy).toHaveAttribute("data-lifted", "true");

  // WhatsApp the owner: the app moves on to the inbox. A navigation is a
  // transition, so /today can still be mounted for a moment ("at once"); the
  // other run waits until it has gone and the stack must rebuild the lift.
  // Listen before tapping. Inbox consumes the one-shot human parameter as
  // soon as the composer opens, which can precede the click promise settling.
  await Promise.all([
    page.waitForURL(/\/inbox\?human=h10/),
    teddy.getByRole("button", { name: "WhatsApp Rik — Teddy" }).click(),
  ]);
  if (when !== "at once") await expect(page.locator("[data-day-stack]")).toHaveCount(0);

  // Back is not a dead press: it lands on Teddy's card, still lifted.
  await page.goBack();
  await page.locator("[data-day-stack]").waitFor();
  const back = page.locator("[data-stack-card]").filter({ hasText: "Teddy" }).first();
  await expect(back).toHaveAttribute("data-lifted", "true");

  // And the next Back closes it, on the same page.
  await page.goBack();
  await expect(back).toHaveAttribute("data-lifted", "false");
  await expect(page).toHaveURL(/\/today/);
});

test("pull distance separates actual cards and cancellation restores the stack", async ({ page }) => {
  await open(page);
  const initial = await geometry(page);
  await touch(page, "touchstart");
  await touch(page, "touchmove", 60);
  const half = await geometry(page);
  expect(half[2].top - half[1].top).toBeGreaterThan(initial[2].top - initial[1].top);
  await touch(page, "touchmove", 140);
  const full = await geometry(page);
  expect(full[2].top - full[1].top).toBeGreaterThan(half[2].top - half[1].top);
  expect(full[2].top).toBeGreaterThan(full[1].bottom);
  await expect(page.getByText("Release to refresh")).toBeVisible();
  await touch(page, "touchcancel");
  await expect.poll(async () => {
    const rows = await geometry(page); return rows[2].top - rows[1].top;
  }).toBeCloseTo(initial[2].top - initial[1].top, 0);
  await expect(page.locator("[data-refresh-indicator]")).toHaveCount(0);
});

test("scrolling down the day does not start refresh, and reduced motion switches state with no lift animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, MONDAY);
  await page.locator("main").evaluate((node) => { node.scrollTop = 160; });
  await touch(page, "touchstart"); await touch(page, "touchmove", 180); await touch(page, "touchend");
  await expect(page.locator("[data-refresh-indicator]")).toHaveCount(0);
  await expect(page.locator("[data-day-stack]")).toHaveAttribute("data-motion", "reduced");
  const first = page.locator("[data-stack-card]").first();
  expect(await first.evaluate((node) => getComputedStyle(node).transitionDuration)).toBe("0s");
  await page.locator("[data-stack-head]").last().click();
  await expect(page.locator("[data-stack-head]").last()).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("[data-in-pile='true']").first()).toBeAttached();
});

test("a covered card still shows how late, how long or how soon", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const timings = page.locator("[data-stack-card] [data-stack-timing]");
  expect(await timings.count()).toBeGreaterThan(1);
  // Hit-test each timing: the point must land inside its own card, not on the
  // card stacked over it.
  const covered = await timings.evaluateAll((nodes) => nodes.filter((node) => {
    // Off screen is not covered: bring each one into view first.
    node.scrollIntoView({ block: "center" });
    const card = node.closest("[data-stack-card]");
    const r = node.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + Math.min(8, r.width / 2), r.top + r.height / 2);
    return !card!.contains(hit);
  }).map((node) => node.closest("[data-stack-card]")!.getAttribute("data-booking-id")));
  expect(covered).toEqual([]);
});
