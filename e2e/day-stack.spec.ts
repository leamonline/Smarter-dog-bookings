// End-to-end coverage for the time-ordered day stack at /today.
//
// Replaces the four-zone board's spec. The board was deleted in October 2026
// (#995) once the stack had run through its first trading weeks, so this is
// the only browser-level coverage of /today and it follows the surface staff
// actually get.
//
// These run against the deterministic sample dataset in a real browser, so this
// is where layout, overflow, touch-target size and the full status journey are
// actually proven — the things jsdom cannot tell the truth about. The wallet
// geometry itself (72px strips, the lift and the pile) is in
// day-stack-wallet.spec.ts.
//
// The sample clock is Tuesday 14 July 2026. `/today` therefore shows Tuesday
// (three dogs, all Booked, live timings); `?date=2026-07-13` shows Monday,
// which carries one dog in every status and is the richer fixture for anything
// that is not time-relative.
import { expect, test, type Page } from "@playwright/test";

const SAMPLE_NOW = new Date("2026-07-14T09:15:00+01:00");
const MONDAY = "/today?date=2026-07-13";

/** One dog's card. Located the way a member of staff finds it: by the name. */
function card(page: Page, dogName: string) {
  return page.locator("[data-stack-card]").filter({ hasText: dogName }).first();
}

function head(page: Page, dogName: string) {
  return card(page, dogName).locator("[data-stack-head]");
}

/**
 * Lift a dog's card out of the stack and return it, once it has stopped
 * moving: a box measured mid-lift is a box in flight, and float32 precision
 * at those coordinates reads a 44px button as 43.99994px.
 */
async function openDog(page: Page, dogName: string) {
  const target = card(page, dogName);
  await target.locator("[data-stack-head]").click();
  await expect(target.locator("[data-stack-head]")).toHaveAttribute("aria-expanded", "true");
  await target.evaluate((node) => Promise.all(
    node.getAnimations({ subtree: true }).map((animation) => animation.finished),
  ));
  return target;
}

async function settle(page: Page) {
  await page.locator("[data-day-stack]").waitFor();
}

test("the stack lists the whole day in appointment order", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const pageHeading = page.getByRole("heading", { level: 1, name: "Today" });
  await expect(pageHeading).toBeAttached();
  await expect(page).toHaveURL(/\/today\?date=2026-07-13/);

  // The date is the date-picker control, and it never leaves the screen: it is
  // the only guard against doing today's work on Monday's bookings.
  const dateControl = page.getByRole("button", {
    name: "Monday 13 July — choose a different date",
  });
  await expect(dateControl).toBeVisible();

  // Status changes preserve appointment order, including collected dogs.
  const names = await page.locator("[data-stack-card] [data-stack-head]").allInnerTexts();
  const order = names.join(" | ");
  expect(order.indexOf("Bella")).toBeLessThan(order.indexOf("Luna"));
  expect(order.indexOf("Luna")).toBeLessThan(order.indexOf("Rex"));
  expect(order.indexOf("Luna")).toBeLessThan(order.indexOf("Daisy"));
  expect(order.indexOf("Daisy")).toBeLessThan(order.indexOf("Rex"));
});

test("every card states its status as a word, never colour alone", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  await expect(card(page, "Bella")).toContainText("Arrived");
  await expect(card(page, "Charlie")).toContainText("Arrived");
  await expect(card(page, "Luna")).toContainText("Ready");
  await expect(card(page, "Rex")).toContainText("Expected");
});

test("a safety note is readable without a tap", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  // Max carries "Bites / Nips". It must be words on a collapsed card, not an
  // icon with a tooltip: a tooltip reaches neither a touch user nor a screen
  // reader, and this is welfare information.
  const maxCard = card(page, "Max");
  await expect(maxCard.locator("[data-stack-head]")).toHaveAttribute("aria-expanded", "false");
  const safety = maxCard.locator("[data-stack-head] [data-stack-safety]");
  await expect(safety).toHaveText("Bites / Nips");
  await expect(safety).toBeVisible();
  const flag = safety.locator("svg.lucide-flag");
  await expect(flag).toBeVisible();
  await expect(flag).toHaveCSS("color", "rgb(184, 58, 79)");
  await expect(flag).toHaveAttribute("aria-hidden", "true");
});

test("a Booked dog's colour says where it stands on confirmation", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto("/today");
  await settle(page);

  // Poppy's reminder went out with no answer: needs chasing, so not grey.
  await expect(card(page, "Poppy")).toHaveAttribute("data-status-key", "unconfirmed");
  await expect(card(page, "Poppy").locator("[data-needs-attention='true']")).toHaveText("Unconfirmed");
  // Teddy's owner answered the reminder.
  await expect(card(page, "Teddy")).toHaveAttribute("data-status-key", "confirmed");
  await expect(card(page, "Teddy")).toContainText("Confirmed");
  // Coco has had no reminder yet: nothing to wait for.
  await expect(card(page, "Coco")).toHaveAttribute("data-status-key", "expected");
});

test("there is one countdown, on the next dog not yet arrived", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto("/today");
  await settle(page);

  // 09:15: Coco (08:30) and Teddy (09:00) are late; Poppy (09:30) is next.
  const countdowns = page.locator("[data-countdown='true']");
  await expect(countdowns).toHaveCount(1);
  await expect(card(page, "Poppy").locator("[data-countdown='true']")).toHaveText("in 15 min");
  await expect(page.locator("[data-day-stack]")).not.toContainText(/min away/);
  await expect(card(page, "Coco").locator("[data-stack-timing]")).toContainText("late");
});

test("a lifted card piles the rest, and the pile puts the day back", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  await openDog(page, "Bella");
  await expect(card(page, "Bella")).toContainText("Sarah Jones");
  // Every other dog is in the pile, out of reach, behind one way back.
  await expect(card(page, "Rex")).toHaveAttribute("data-in-pile", "true");
  await page.getByRole("button", { name: /^Return to the day — \d+ other appointments$/ }).click();
  await expect(head(page, "Bella")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("[data-in-pile='true']")).toHaveCount(0);
});

test("a dog can be walked through its whole day by keyboard alone", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto("/today");
  await settle(page);

  const coco = card(page, "Coco");
  await coco.locator("[data-stack-head]").focus();
  await page.keyboard.press("Enter");
  await expect(coco.locator("[data-stack-head]")).toHaveAttribute("aria-expanded", "true");
  // Focus moves into the lifted card.
  await expect(coco.locator("[data-stack-details]")).toBeFocused();

  // Booked → Arrived. There is no Confirm step on the card: confirmation comes
  // from the owner answering the reminder.
  await expect(coco.getByRole("button", { name: /^Reconfirmed|^Confirm booking/ })).toHaveCount(0);
  await coco.getByRole("button", { name: "Check in — Coco" }).focus();
  await page.keyboard.press("Enter");
  await expect(coco).toContainText("Arrived");

  // Arrived → Ready. One step now that "In bath" is gone. The prompt that
  // follows is staff-driven and says so; nothing has been sent to anyone.
  await coco.getByRole("button", { name: "Mark ready — Coco" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(coco).toContainText("Ready");

  // Escape puts the day back and returns focus to Coco's strip.
  await coco.locator("[data-stack-details]").focus();
  await page.keyboard.press("Escape");
  await expect(coco.locator("[data-stack-head]")).toHaveAttribute("aria-expanded", "false");
  await expect(coco.locator("[data-stack-head]")).toBeFocused();
});

test("on a phone, quick changes leave one toast and the pay buttons uncovered (#1001)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto("/today");
  await settle(page);

  const coco = await openDog(page, "Coco");
  await coco.getByRole("button", { name: "Check in — Coco" }).click();
  await expect(coco).toContainText("Arrived");
  await coco.getByRole("button", { name: "Mark ready — Coco" }).click();
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(coco).toContainText("Ready");

  // Newest replaces: one toast, still carrying the Undo for the last action.
  const toasts = page.getByRole("status").filter({ hasText: "Coco" });
  await expect(toasts).toHaveCount(1);
  await expect(toasts.getByRole("button", { name: "Undo" })).toBeVisible();

  const checkout = coco.locator("[data-checkout-chain]").getByRole("button", { name: /^Card £/ });
  await checkout.scrollIntoViewIfNeeded();
  const button = await checkout.boundingBox();
  const toast = await toasts.boundingBox();
  expect(button && toast && button.y + button.height <= toast.y).toBe(true);
});

test("the check-out chain takes the money and hands the dog back in one press", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  // Charlie is mid-groom on a deposit, so there is a real balance to take.
  const charlie = await openDog(page, "Charlie");
  await charlie.getByRole("button", { name: "Mark ready — Charlie" }).click();
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(charlie).toContainText("Ready");

  const chain = charlie.locator("[data-checkout-chain]");
  await expect(chain.getByRole("button", { name: /^Cash £/ })).toBeVisible();
  await expect(chain.getByRole("button", { name: /^Card £/ })).toBeVisible();
  await expect(chain.getByRole("button", { name: /^Change amount/ })).toBeVisible();
  await chain.getByRole("button", { name: /^Cash £/ }).click();

  // One press writes. The card stays in its appointment position.
  await expect(charlie).toHaveAttribute("data-status-key", "collected");
});

test("a changed amount is what the takings record", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const charlie = await openDog(page, "Charlie");
  await charlie.getByRole("button", { name: "Mark ready — Charlie" }).click();
  await page.getByRole("button", { name: "Not now" }).click();

  const chain = charlie.locator("[data-checkout-chain]");
  await chain.getByRole("button", { name: /^Change amount/ }).click();
  await chain.getByLabel(/^Amount to take/).fill("4,25");
  await expect(chain.getByRole("button", { name: "Cash — Charlie" })).toBeDisabled();
  await expect(chain.getByRole("button", { name: "Card — Charlie" })).toBeDisabled();
  await expect(charlie).not.toHaveAttribute("data-status-key", "collected");
  await chain.getByLabel(/^Amount to take/).fill("50");
  await expect(chain.locator("[data-checkout-note]")).toContainText("more than the usual");
  await chain.getByRole("button", { name: /^Card £50/ }).click();
  await expect(charlie).toHaveAttribute("data-status-key", "collected");

  await charlie.getByRole("button", { name: "Close Charlie" }).click();
  const summary = page.locator("[data-collected-summary]");
  await summary.locator("summary").click();
  await expect(page.locator("[data-collected-row]").filter({ hasText: "Charlie" })).toContainText("£50");
});

test("a dog with nothing to pay is handed back with one Collected press", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  // Luna is Ready and already Paid in Full.
  const luna = await openDog(page, "Luna");
  const chain = luna.locator("[data-checkout-chain]");
  await expect(chain.getByRole("button", { name: /^Cash £/ })).toHaveCount(0);
  await expect(chain.getByRole("button", { name: "Collected — Luna" })).toBeVisible();
  await chain.getByRole("button", { name: "Collected — Luna" }).click();
  await expect(luna).toHaveAttribute("data-status-key", "collected");
});

test("handing back an already-paid dog does not wipe what it paid", async ({ page }) => {
  // #878. A handover with nothing owed hands back no method and a zero amount, and that
  // zero was written straight over the real figure — the booking still read
  // "Paid in Full" while its money silently left the day's takings.
  //
  // Asserted here rather than only in a unit test because the thing that went
  // wrong was a written row, and this is the only level at which the write, the
  // store and the figure staff actually read are the same objects.
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const summary = page.locator("[data-collected-summary]");
  const before = await summary.locator("summary").innerText();
  const takenBefore = Number(before.match(/£(\d+(?:\.\d+)?) ·/)?.[1]);

  const luna = await openDog(page, "Luna");
  const chain = luna.locator("[data-checkout-chain]");
  await chain.getByRole("button", { name: "Collected — Luna" }).click();
  await expect(luna).toHaveAttribute("data-status-key", "collected");

  await luna.getByRole("button", { name: "Close Luna" }).click();

  // Luna's money is added, not erased. The bug drove this figure DOWN.
  await summary.locator("summary").click();
  const row = page.locator("[data-collected-row]").filter({ hasText: "Luna" });
  await expect(row).toHaveAttribute("data-settled", "true");
  await expect(row).not.toContainText("£0");

  // Luna's own money arrives in the collected total, and every other dog's
  // stays where it was. The bug drove this figure DOWN — it wrote a zero over
  // her £42 and the day quietly lost it.
  const after = await summary.locator("summary").innerText();
  const takenAfter = Number(after.match(/£(\d+(?:\.\d+)?) ·/)?.[1]);
  expect(takenAfter).toBeGreaterThan(takenBefore);
});

test("a dog that went home without paying is visible, and says what it owes", async ({ page }) => {
  // #878 finding 2. Ziggy left the stack when it was collected and was never
  // in the takings, so before this it appeared nowhere on the screen at all.
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  await expect(card(page, "Ziggy")).toHaveAttribute("data-status-key", "collected");

  // But stated on the closed summary, before anybody taps anything: nobody
  // opens a drawer to find out that money is missing.
  const summary = page.locator("[data-collected-summary]");
  await expect(summary.locator("[data-collected-owed]")).toContainText("owed");

  await summary.locator("summary").click();
  const row = page.locator("[data-collected-row]").filter({ hasText: "Ziggy" });
  await expect(row).toBeVisible();
  await expect(row).toHaveAttribute("data-settled", "false");
  // In words, not by colour alone.
  await expect(row).toContainText("owed");
});

test("checking a dog in offers Undo, and Undo puts it back", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto("/today");
  await settle(page);

  const poppy = await openDog(page, "Poppy");
  await poppy.getByRole("button", { name: "Check in — Poppy" }).click();
  await expect(poppy).toContainText("Arrived");

  const undo = page.getByRole("button", { name: "Undo" });
  await expect(undo).toBeVisible();
  await undo.click();
  // Back to Booked, where her reminder still has no answer.
  await expect(card(page, "Poppy")).toContainText("Unconfirmed");
});

test("marking ready never claims to have messaged anyone", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const charlie = await openDog(page, "Charlie");
  const ready = charlie.getByRole("button", { name: "Mark ready — Charlie" });
  await expect(ready).toBeVisible();
  await expect(ready).not.toContainText(/text|message/i);
});

test("a long wait is marked by weight and a clock, not by a new colour", async ({ page }) => {
  // install() rather than setFixedTime(), because this test needs the minute
  // tick to actually fire: the stack re-reads the clock on an interval so that
  // "waiting 50 min" stays true without anybody touching the screen.
  await page.clock.install({ time: SAMPLE_NOW });
  await page.goto("/today");
  await settle(page);

  // Walk Teddy to Ready. Offline, the lifecycle mirror stamps ready_at exactly
  // as the database trigger would, so the wait is a real elapsed figure.
  const teddy = await openDog(page, "Teddy");
  await teddy.getByRole("button", { name: "Check in — Teddy" }).click();
  await teddy.getByRole("button", { name: "Mark ready — Teddy" }).click();
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(teddy).toContainText("Ready");

  const before = await card(page, "Teddy").evaluate((el) => ({
    width: parseFloat(getComputedStyle(el).borderLeftWidth),
    colour: getComputedStyle(el).borderLeftColor,
  }));

  await page.clock.fastForward("50:00");
  await expect(card(page, "Teddy")).toContainText(/waiting/);

  const after = await card(page, "Teddy").evaluate((el) => ({
    width: parseFloat(getComputedStyle(el).borderLeftWidth),
    colour: getComputedStyle(el).borderLeftColor,
    clock: !!el.querySelector("svg"),
  }));

  expect(after.width).toBeGreaterThan(before.width);
  expect(after.clock).toBe(true);
  // Same hue, more weight. Urgency never introduces a colour of its own.
  expect(after.colour).toBe(before.colour);
  await expect(card(page, "Teddy")).toHaveAttribute("data-status-key", "ready");
});

test("elapsed time keeps counting without anybody touching the screen", async ({ page }) => {
  await page.clock.install({ time: SAMPLE_NOW });
  await page.goto("/today");
  await settle(page);

  const coco = await openDog(page, "Coco");
  await coco.getByRole("button", { name: "Check in — Coco" }).click();
  await expect(card(page, "Coco")).toContainText("Arrived");

  await page.clock.fastForward("40:00");
  await expect(card(page, "Coco")).toContainText("40 min");
});

test("every target a wet thumb has to hit is at least 44px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const heads = page.locator("[data-stack-head]");
  for (let i = 0; i < (await heads.count()); i += 1) {
    expect((await heads.nth(i).boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }

  const charlie = await openDog(page, "Charlie");
  const buttons = charlie.locator("[data-stack-actions] button");
  for (let i = 0; i < (await buttons.count()); i += 1) {
    expect((await buttons.nth(i).boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
});

test("the stack never scrolls sideways, down to 320px", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);

  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(MONDAY);
    await settle(page);
    await openDog(page, "Bella");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
  }
});

test("the unknown-status warning still opens the affected booking", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  // Milo has no status at all. It must never be silently dropped from the day.
  await page.getByRole("button", { name: /Milo/ }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

// A sweep of real screen sizes rather than one hand-picked size per project:
// three hand-picked sizes once missed 390x844, the most common phone (#877).
const INVOICE_VIEWPORTS = [
  { width: 320, height: 568 }, // iPhone SE (1st gen), the smallest we support
  { width: 360, height: 740 }, // common Android
  { width: 375, height: 667 }, // iPhone SE (2nd/3rd gen)
  { width: 390, height: 844 }, // iPhone 12–15
  { width: 430, height: 932 }, // iPhone Pro Max
  { width: 768, height: 1024 }, // tablet portrait
  { width: 1280, height: 640 }, // short laptop
];

for (const viewport of INVOICE_VIEWPORTS) {
  test(`the full invoice is one tap away and fits a ${viewport.width}x${viewport.height} screen`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.clock.setFixedTime(SAMPLE_NOW);
    await page.goto(MONDAY);
    await settle(page);

    const luna = await openDog(page, "Luna");
    // Luna is paid, so "View payment" is the one button that opens the invoice.
    await luna.getByRole("button", { name: "View payment — Luna" }).click();

    const invoice = page.getByRole("dialog", { name: "Invoice · Luna" });
    await expect(invoice).toBeVisible();
    // Measure where the sheet comes to rest, not where it is mid-entrance.
    // Below `sm` it slides up from off-screen (`sheetIn`, 260ms), so a reading
    // taken during the animation lands anywhere from a few pixels to a few
    // hundred below the fold. That, not the layout, was the "overflow" in #877.
    await invoice.evaluate((element) =>
      Promise.all(element.getAnimations().map((animation) => animation.finished)),
    );
    await expect(invoice.getByRole("button", { name: "Save payment" })).toBeInViewport();

    const geometry = await invoice.evaluate((element) => {
      const body = element.querySelector(".mini-invoice-body");
      const bounds = element.getBoundingClientRect();
      if (!(body instanceof HTMLElement)) throw new Error("Mini invoice body missing");
      return {
        bodyClientHeight: body.clientHeight,
        bodyScrollHeight: body.scrollHeight,
        bottom: bounds.bottom,
        top: bounds.top,
      };
    });
    expect(geometry.top).toBeGreaterThanOrEqual(0);
    expect(geometry.bottom).toBeLessThanOrEqual(viewport.height + 1);
    // On a phone the invoice is a bottom sheet capped at 92dvh, so a long
    // invoice is allowed to scroll inside it. From `sm` up it is a centred box
    // sized for the whole invoice, and must not need to.
    if (viewport.width >= 640) {
      expect(geometry.bodyScrollHeight).toBeLessThanOrEqual(geometry.bodyClientHeight + 1);
    }
  });
}

test("a browsed date shows no live timing at all", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  // Monday is history. A countdown or an elapsed figure on a past day would be
  // a number about now, printed next to work that finished yesterday.
  await expect(card(page, "Bella")).not.toContainText(/waiting|late|away|No arrival|in \d+ min/);
  await expect(card(page, "Charlie")).not.toContainText(/waiting|late|away|No arrival|in \d+ min/);
  await expect(page.locator("[data-countdown]")).toHaveCount(0);
});

test("a collected dog stays in the stack and appears in the takings summary", async ({ page }) => {
  await page.clock.install({ time: SAMPLE_NOW });
  await page.goto(MONDAY);
  await settle(page);

  const summary = page.locator("[data-collected-summary]");
  // Daisy was already collected in the sample day, at £42 with no method
  // recorded — a legacy row, which must still be counted rather than hidden.
  await expect(summary).toContainText("Collected today");

  const luna = await openDog(page, "Luna");
  await luna.locator("[data-checkout-chain]").getByRole("button", { name: "Collected — Luna" }).click();

  await expect(luna).toHaveAttribute("data-status-key", "collected");
  await expect(summary).toContainText("Luna");
});

test("the stack includes active, collected and no-show bookings", async ({ page }) => {
  // The allow-list, proved in a real browser against the sample day. Monday
  // carries one dog in every state the fixtures can produce.
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  // Present: the four that are still work, and the no-show, which stays so
  // staff can correct it with "They turned up".
  for (const name of ["Rex", "Nala", "Bella", "Luna", "Pepper", "Daisy", "Ziggy"]) {
    await expect(card(page, name), `${name} should be in the stack`).toHaveCount(1);
  }

  await expect(card(page, "Milo")).toHaveCount(0);
});

test("a reconfirmed dog says so, and is still expected rather than here", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const nala = card(page, "Nala");
  await expect(nala).toContainText("Reconfirmed");
  // In words, not by colour alone.
  await expect(nala.locator("[data-stack-head]")).toHaveAttribute(
    "aria-label",
    /Reconfirmed/,
  );
  // It has not arrived: no elapsed-in-salon figure, and Check in is still offered.
  await nala.locator("[data-stack-head]").click();
  await expect(nala.getByRole("button", { name: "Check in — Nala" })).toBeVisible();
});

test("a no-show stays visible with a way back into the day", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const pepper = page.locator("[data-stack-card]").filter({ hasText: "Pepper" });
  await expect(pepper).toHaveCount(1);
  await pepper.locator("[data-stack-head]").click();
  await pepper.getByRole("button", { name: "They turned up — Pepper" }).click();
  await expect(pepper).toContainText("Expected");
  await expect(pepper.getByRole("button", { name: "Check in — Pepper" })).toBeVisible();

  await pepper.getByRole("button", { name: "Close Pepper" }).click();
  // It is still not quietly counted as money in the collected summary.
  const summary = page.locator("[data-collected-summary]");
  await summary.locator("summary").click();
  await expect(page.locator("[data-collected-row]").filter({ hasText: "Pepper" })).toHaveCount(0);
});

test("marking ready opens the prompt and sends nothing on its own", async ({ page }) => {
  // The messaging-safety property, end to end. Marking a dog ready writes a
  // status and offers a choice; it never sends.
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const bella = await openDog(page, "Bella");
  await bella.getByRole("button", { name: "Mark ready — Bella" }).click();

  // A prompt appears, and it offers a way out that is not "send".
  const notNow = page.getByRole("button", { name: "Not now" });
  await expect(notNow).toBeVisible();
  await notNow.click();

  // The status moved anyway: the message and the status are independent.
  await expect(card(page, "Bella")).toContainText("Ready");
});

test("expanded details show the safety note once", async ({ page }) => {
  await page.clock.setFixedTime(SAMPLE_NOW);
  await page.goto(MONDAY);
  await settle(page);

  const max = card(page, "Max");
  await expect(max.locator("[data-stack-head]")).toContainText("Bites / Nips");
  await openDog(page, "Max");
  await expect(max.locator("[data-stack-head]")).not.toContainText("Bites / Nips");
  await expect(max.getByRole("heading", { name: "Safety" })).toBeVisible();
  await expect(max.getByRole("list", { name: "Safety" })).toContainText("Bites / Nips");
  await expect(max.getByText(/Bites \/ Nips/)).toHaveCount(1);
});
