import { test, expect, type Page } from "@playwright/test";

// Staff work across changing viewports all day: a phone rotated one-handed, an
// iPad docked into a keyboard, a desktop window dragged narrow beside the till.
// These journeys exercise what has to survive that — an in-progress reply, the
// URL, and the reachability of the schedule — in a real browser, because every
// failure they cover involves history, layout or focus behaviour that jsdom
// only approximates.
//
// Offline sample data drives all of it (VITE_FORCE_OFFLINE=1 in the webServer
// config), so nothing here touches a real customer conversation.

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 900 };
const DOCKED = { width: 1500, height: 900 };
const SHORT = { width: 1280, height: 480 };

const DRAFT = "Wednesday at 9 works — shall I hold it?";

async function openSarahsThread(page: Page) {
  await page.goto("/inbox");
  await page.getByRole("button", { name: /Sarah Jones/ }).click();
  const composer = page.getByRole("textbox", { name: "Write a reply" });
  await expect(composer).toBeVisible();
  return composer;
}

/** The one selected conversation row, however the panes are arranged. */
function selectedRow(page: Page) {
  return page.locator('button[aria-current="true"]');
}

test.describe("Viewport continuity", () => {
  test("an in-progress reply survives resizing in both directions", async ({ page }) => {
    await page.setViewportSize(PHONE);
    const composer = await openSarahsThread(page);
    await composer.fill(DRAFT);

    const urlWithThreadOpen = page.url();
    const historyBefore = await page.evaluate(() => window.history.length);

    for (const size of [DESKTOP, PHONE, DOCKED, PHONE]) {
      await page.setViewportSize(size);
      await expect(selectedRow(page)).toHaveCount(1);
    }

    // The reply, the conversation and the address bar all where they were.
    await expect(composer).toHaveValue(DRAFT);
    expect(page.url()).toBe(urlWithThreadOpen);
    // And no history churn to show for it: resizing is not navigation.
    expect(await page.evaluate(() => window.history.length)).toBe(historyBefore);
  });

  test("staff can leave the inbox with a thread open on a phone", async ({ page }) => {
    // The pane-step sentinel used to be popped from an effect cleanup, so
    // unmounting /inbox sent the browser back to it. On a phone with a
    // conversation open that made every other nav item unreachable.
    await page.setViewportSize(PHONE);
    await openSarahsThread(page);


    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: /Dogs/ })
      .first()
      .click();

    await expect(page).toHaveURL(/\/dogs/);
    // Give the old bounce every chance to land before believing the URL.
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/\/dogs/);
  });

  test("browser Back still steps out of a thread rather than off the page", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await openSarahsThread(page);
    const urlWithThreadOpen = page.url();

    await page.setViewportSize(DESKTOP);
    await page.setViewportSize(PHONE);

    await page.goBack();

    await expect(selectedRow(page)).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Conversations" })).toBeVisible();
    expect(page.url()).toBe(urlWithThreadOpen);
  });

  test("the inbox fits a short window without trapping the composer", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const composer = await openSarahsThread(page);

    await page.setViewportSize(SHORT);

    // A floor the window cannot honour used to win here, pushing the bottom of
    // the shell past the viewport. The panes clip their own overflow, so the
    // composer went with it and the page grew a second scrollbar to chase it.
    //
    // Poll the number being asserted rather than a proxy for it. This used to
    // wait on the document scroll and then read the shell once, which is two
    // mistakes that cancel out into a race: the panes clip their own overflow,
    // so the document scroll is already 0 on the first frame — while the shell
    // is still a whole stale viewport too tall — and that poll therefore passed
    // instantly and synchronised nothing.
    //
    // Measured on WebKit, the shell settles in two stages after the resize:
    // bottom 876 while --fill-visible-height still holds the 900-high window's
    // 647px, then 589 once the variable updates to 227px but before the box
    // reflows, then 456. A single read landed on that middle value often
    // enough to fail the pull-request gate outright.
    const shell = page.locator('[style*="--fill-visible-height"]').first();
    await expect(shell).toBeVisible();
    await expect
      .poll(async () => {
        const box = await shell.boundingBox();
        // Keep polling rather than comparing null against a number.
        return box === null ? Number.POSITIVE_INFINITY : Math.round(box.y + box.height);
      })
      .toBeLessThanOrEqual(SHORT.height);

    // Only meaningful once the shell has settled: before that it is 0 whatever
    // the shell is doing, which is exactly why it could not serve as the wait.
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(1);
    await expect(composer).toBeVisible();
  });

  test("a multi-line reply remains reachable above a visual-only keyboard", async ({ page }) => {
    await page.setViewportSize(PHONE);
    const composer = await openSarahsThread(page);
    await composer.fill("One\nTwo\nThree\nFour\nFive");
    const url = page.url();
    const historyLength = await page.evaluate(() => history.length);
    // Keep the layout viewport unchanged: mobile keyboards resize/pan only
    // the visual viewport. This simulates geometry, not a physical keyboard.
    for (const [height, offsetTop] of [[500, 0], [400, 0], [430, 40], [844, 0]]) {
      await page.evaluate(({ height, offsetTop }) => {
        const viewport = window.visualViewport!;
        Object.defineProperty(viewport, "height", { configurable: true, get: () => height });
        Object.defineProperty(viewport, "offsetTop", { configurable: true, get: () => offsetTop });
        viewport.dispatchEvent(new Event("resize"));
        viewport.dispatchEvent(new Event("scroll"));
      }, { height, offsetTop });
      const send = page.getByRole("button", { name: "Send", exact: true });
      for (const control of [composer, send]) {
        await expect.poll(() => control.evaluate((element) => {
          const rect = element.getBoundingClientRect();
          let top = window.visualViewport?.offsetTop ?? 0;
          let bottom = top + (window.visualViewport?.height ?? window.innerHeight);
          for (let parent = element.parentElement; parent; parent = parent.parentElement) {
            if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflowY)) {
              const bounds = parent.getBoundingClientRect();
              top = Math.max(top, bounds.top);
              bottom = Math.min(bottom, bounds.bottom);
            }
          }
          return rect.top >= top - 1 && rect.bottom <= bottom + 1;
        })).toBe(true);
      }
      await expect(composer).toHaveValue("One\nTwo\nThree\nFour\nFive");
      await expect(composer).toBeFocused();
    }
    expect(page.url()).toBe(url);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
  });

  test("the app chrome steps aside while a phone keyboard is up", async ({ page }) => {
    // #885 keeps the composer reachable under a keyboard, but ~130px of
    // toolbar and nav strip still sat above it, none of which could scroll
    // away — so the conversation being replied to collapsed from ~510px to
    // under 200px, a reflow big enough to read as "the screen resized".
    // While a text field has focus and the visual viewport has shrunk by a
    // keyboard's worth, the mobile chrome now hides and the thread keeps
    // most of its height. The thread's own Back control stays.
    await page.setViewportSize(PHONE);
    const composer = await openSarahsThread(page);
    const toolbar = page.getByRole("button", { name: "New", exact: true });
    const shell = page.locator('[style*="--fill-visible-height"]').first();
    const shellHeight = () =>
      shell.evaluate((el) => Number.parseFloat(el.style.getPropertyValue("--fill-visible-height")));
    await expect(toolbar).toBeVisible();
    await composer.click();
    await expect(composer).toBeFocused();

    const setKeyboard = (height: number) =>
      page.evaluate((height) => {
        const viewport = window.visualViewport!;
        Object.defineProperty(viewport, "height", { configurable: true, get: () => height });
        Object.defineProperty(viewport, "offsetTop", { configurable: true, get: () => 0 });
        viewport.dispatchEvent(new Event("resize"));
      }, height);

    await setKeyboard(330);
    await expect(toolbar).toBeHidden();
    await expect(page.getByRole("button", { name: "Back to inbox" })).toBeVisible();
    // With the chrome in place a 330px viewport left the shell ~113px. The
    // toolbar and nav strip together are over 100px, so the shell must
    // gain at least that much back.
    await expect.poll(shellHeight).toBeGreaterThanOrEqual(200);
    for (const control of [composer, page.getByRole("button", { name: "Send", exact: true })]) {
      await expect.poll(() => control.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        let top = window.visualViewport?.offsetTop ?? 0;
        let bottom = top + (window.visualViewport?.height ?? window.innerHeight);
        for (let parent = element.parentElement; parent; parent = parent.parentElement) {
          if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflowY)) {
            const bounds = parent.getBoundingClientRect();
            top = Math.max(top, bounds.top);
            bottom = Math.min(bottom, bounds.bottom);
          }
        }
        return rect.top >= top - 1 && rect.bottom <= bottom + 1;
      })).toBe(true);
    }

    // Pinch-zoom shrinks the visual viewport too, but with nothing to type
    // into the chrome must stay. Blur first, then shrink.
    await setKeyboard(PHONE.height);
    await composer.blur();
    await expect(toolbar).toBeVisible();
    await setKeyboard(330);
    await expect(toolbar).toBeVisible();
    await setKeyboard(PHONE.height);
    await expect(composer).toHaveValue("");
  });

  test("the reply box stays above a keyboard that reports its height late", async ({ page }) => {
    // iOS fires visualViewport resize as the keyboard STARTS to move, with
    // the height at that instant, and fires nothing when it lands ~250ms
    // later. Measured once, the shell was ~140px too tall and the reply box
    // sat under the keyboard's accessory bar on a real iPhone — while this
    // suite passed, because every case reported the final height in one
    // event. Replay the real sequence: an intermediate height with an event,
    // then the settled height with none. Phone numbers: 852 tall, 495 visible.
    await page.setViewportSize({ width: 393, height: 852 });
    const composer = await openSarahsThread(page);
    await composer.click();
    await expect(composer).toBeFocused();

    const setHeight = (height: number, fire: boolean) =>
      page.evaluate(({ height, fire }) => {
        const viewport = window.visualViewport!;
        Object.defineProperty(viewport, "height", { configurable: true, get: () => height });
        Object.defineProperty(viewport, "offsetTop", { configurable: true, get: () => 0 });
        if (fire) viewport.dispatchEvent(new Event("resize"));
      }, { height, fire });

    await setHeight(640, true);
    await setHeight(495, false);

    const send = page.getByRole("button", { name: "Send", exact: true });
    for (const control of [composer, send]) {
      await expect.poll(() => control.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        let top = window.visualViewport?.offsetTop ?? 0;
        let bottom = top + (window.visualViewport?.height ?? window.innerHeight);
        for (let parent = element.parentElement; parent; parent = parent.parentElement) {
          if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflowY)) {
            const bounds = parent.getBoundingClientRect();
            top = Math.max(top, bounds.top);
            bottom = Math.min(bottom, bounds.bottom);
          }
        }
        return rect.top >= top - 1 && rect.bottom <= bottom + 1;
      })).toBe(true);
    }
    // The newest message stays above the composer rather than the log
    // keeping its old scroll offset and showing empty space.
    await expect
      .poll(() => page.getByRole("log").evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight))
      .toBeLessThanOrEqual(2);
    // And the conversation is not pushed under the status bar: the chrome
    // wrapper keeps the top inset while the toolbar is hidden.
    await expect(composer).toBeFocused();
  });

  test("a message carrying a long unbroken URL wraps inside the thread on a phone", async ({ page }) => {
    // The bubble is a flex item, so its minimum width is its min-content
    // width — for an unbroken ~90-character customer-portal link, the whole
    // link. Two device screenshots showed such a bubble running off the right
    // of a 393px screen, at rest and with the keyboard up. The sample thread
    // carries one such message so this is exercised offline.
    await page.setViewportSize(PHONE);
    await openSarahsThread(page);
    const log = page.getByRole("log");
    // The innermost div containing the link text is the bubble itself.
    const bubble = log.locator("div").filter({ hasText: /smarterdog\.vercel\.app\/customer\/manage/ }).last();
    await expect(bubble).toBeVisible();
    const box = await bubble.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(PHONE.width);
    // No sideways overflow anywhere: neither the page nor the thread scroller.
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    ).toBeLessThanOrEqual(0);
    expect(await log.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  });

  test("the calendar drops its sidebar-derived height cap when it collapses", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    // The first staff entry of a tab session redirects to Daily Brief, so
    // reach the calendar the way staff do.
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: /^Bookings$/ })
      .first()
      .click();

    const scheduleColumn = page.locator('[class*="lg:order-2"]').first();
    await expect(scheduleColumn).toBeVisible();

    await page.setViewportSize(PHONE);

    // Single column, no sidebar to match: the measured desktop height must not
    // still be capping the schedule, or it clips into the card beneath it.
    await expect
      .poll(() => scheduleColumn.evaluate((el) => getComputedStyle(el).maxHeight))
      .toBe("none");
    await expect
      .poll(() => scheduleColumn.evaluate((el) => el.scrollHeight - el.clientHeight))
      .toBeLessThanOrEqual(1);
  });
});

test("phone inbox keeps draft decisions above the composer and the list controls inside the page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/inbox");
  const search = page.getByRole("searchbox", { name: "Search all messages" });
  await expect(search).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await expect(page.getByRole("group", { name: "Inbox views" }).getByRole("button", { name: "Done", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Sarah Jones/ }).click();
  const actions = page.getByRole("group", { name: "AI draft actions" });
  await expect(actions).toBeHidden();
  await page.getByRole("button", { name: "Review AI draft" }).click();
  const composer = page.getByRole("textbox", { name: "Write a reply" });
  for (const height of [740, 640, 844]) {
    await page.setViewportSize({ width: 360, height });
    await expect(actions).toBeVisible();
    await expect(page.getByRole("button", { name: /^More actions/ })).toBeInViewport({ ratio: 1 });
    await expect.poll(async () => (await page.getByRole("log", { name: "Conversation messages" }).boundingBox())?.height ?? 0).toBeGreaterThan(20);
    for (const name of ["Approve & send", "Edit first", "Reject"]) {
      const button = actions.getByRole("button", { name, exact: true });
      await expect(button).toBeInViewport({ ratio: 1 });
      await expect.poll(async () => {
        const buttonBox = await button.boundingBox();
        const composerBox = await composer.boundingBox();
        return !!buttonBox && !!composerBox && buttonBox.height >= 44 && buttonBox.y + buttonBox.height <= composerBox.y;
      }).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
  await actions.getByRole("button", { name: "Edit first" }).click();
  await expect(page.getByRole("textbox", { name: "Edit the suggested reply" })).toBeVisible();
  await expect(actions.getByRole("button", { name: "Cancel edit" })).toBeInViewport({ ratio: 1 });
});

test("the branded conversation fits the responsive matrix and respects side insets", async ({ page }) => {
  await page.setViewportSize({ width: 466, height: 678 });
  const draft = await openSarahsThread(page);
  await draft.fill("A draft to keep when the screen changes.");
  const logo = page.getByRole("link", { name: "Smarter Dog home" });
  const send = page.getByRole("button", { name: "Send", exact: true });
  const log = page.getByRole("log", { name: "Conversation messages" });
  const bounds = [[320, 568], [375, 667], [390, 844], [430, 932], [466, 678], [600, 800],
    [768, 1024], [1024, 768], [1440, 900], [844, 390]] as const;
  for (const [width, height] of bounds) {
    await page.setViewportSize({ width, height });
    await expect(logo).toBeVisible();
    await expect(draft).toHaveValue("A draft to keep when the screen changes.");
    await expect(send).toBeInViewport();
    await expect.poll(() => log.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 466, height: 678 });
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  // On a phone, Customer details lives in More actions rather than the header.
  await expect(page.getByRole("button", { name: "Customer details", exact: true })).toBeHidden();
  await page.locator(".staff-responsive-frame").evaluate((el) => {
    (el as HTMLElement).style.setProperty("--staff-safe-left", "12px");
    (el as HTMLElement).style.setProperty("--staff-safe-right", "34px");
  });
  await expect.poll(async () => {
    const box = await send.boundingBox();
    return box ? box.x + box.width : Infinity;
  }).toBeLessThanOrEqual(432);
  const more = page.getByRole("button", { name: /^More actions/ });
  await more.click();
  await expect(page.getByRole("menuitem", { name: "Customer details" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "Customer details" })).toBeHidden();
  await expect(more).toBeFocused();
});

test("Customer details opens the selected customer from the phone conversation menu", async ({ page }, testInfo) => {
  await page.setViewportSize(PHONE);
  const composer = await openSarahsThread(page);
  const more = page.getByRole("button", { name: /^More actions/ });
  const details = page.getByRole("menuitem", { name: "Customer details" });
  // Playwright's WebKit focuses tapped buttons. On iOS the trigger can
  // instead lose focus with no relatedTarget before the row gets its click.
  await page.evaluate(() => {
    document.addEventListener("mousedown", (event) => {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      if (!event.target.closest('[role="menuitem"]')) return;
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    });
  });
  const activate = testInfo.project.use.hasTouch ? "tap" : "click";
  await more[activate]();
  await details[activate]();

  const panel = page.getByRole("region", { name: "Booking and customer context" });
  await expect(panel.getByRole("heading", { name: "Sarah Jones" })).toBeInViewport();
  await expect(panel.getByRole("region", { name: "Customer", exact: true })).toBeVisible();
  await panel.getByRole("button", { name: "Close panel" }).click();
  await expect(composer).toBeVisible();
  await expect(details).toBeHidden();
});

// Safari and iPad do not focus a button on click or tap, so a key handler on
// the menu's wrapper never hears Escape (#1453). Emulate that here so every
// browser checks the path, not only WebKit on a Mac.
test("More actions closes on Escape when the click does not focus its button", async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener("mousedown", (event) => {
      if ((event.target as Element | null)?.closest?.("button")) event.preventDefault();
    }, true);
  });
  await page.setViewportSize({ width: 466, height: 678 });
  await openSarahsThread(page);
  const more = page.getByRole("button", { name: /^More actions/ });
  const item = page.getByRole("menuitem", { name: "Customer details" });
  await more.click();
  await expect(item).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(item).toBeHidden();
  await expect(more).toBeFocused();
});

test("compact Inbox keeps five fixture rows in reach and all list actions available", async ({ page }) => {
  // At 01:00 in London the recent sample chats straddle midnight. Exercise
  // the extra day heading on every run, including during salon hours.
  await page.clock.setFixedTime(new Date("2026-12-14T01:00:00Z"));
  await page.setViewportSize({ width: 466, height: 678 });
  await page.goto("/inbox?filter=all");
  const list = page.getByRole("list", { name: "Conversations" });
  // Rows sit in day groups, so count the rows rather than every list item.
  const rows = list.locator(".inbox-conversation-row");
  await expect(rows).toHaveCount(5);
  await expect(list.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
  await expect(list.getByRole("heading", { name: "Yesterday", exact: true })).toBeVisible();
  // Simulate asymmetry without treating the phone's screenshot pixels as
  // CSS pixels or claiming that the OS status strip is exposed by Safari.
  await page.locator(".staff-responsive-frame").evaluate((element) => {
    (element as HTMLElement).style.setProperty("--staff-safe-right", "84px");
  });
  for (const row of await rows.all()) await expect(row).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Smarter Dog home" })).toBeVisible();

  const create = page.getByRole("button", { name: "New message", exact: true });
  await expect(create).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator(".staff-responsive-frame").evaluate((element) => {
    const style = (element as HTMLElement).style;
    style.setProperty("--staff-safe-left", "12px");
    style.setProperty("--staff-safe-right", "34px");
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await expect(create).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 466, height: 678 });
  await create.click();
  const dialog = page.getByRole("dialog", { name: "New WhatsApp message" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: "New", exact: true }).click();
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "Today" })).toBeVisible();
  await expect(page.getByRole("button", { name: "New booking", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");

  // Select several: "Select chats" is the keyboard way in (long-press is the
  // touch way in); the list header and footer change while selecting.
  const selectChats = page.getByRole("button", { name: "Select chats" });
  await selectChats.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "0 selected" })).toBeVisible();
  await list.getByRole("button", { name: /Sarah Jones/ }).click();
  await expect(list.getByRole("button", { name: /Sarah Jones/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Mark 1 as done" })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Inbox" })).toBeVisible();

  await expect(list.getByRole("button", { name: /David Miller.*Not sent/ })).toBeVisible();
  const views = page.getByRole("group", { name: "Inbox views" });
  await views.getByRole("button", { name: "Awaiting reply 2", exact: true }).click();
  await expect(rows).toHaveCount(2);
  await views.getByRole("button", { name: "Done", exact: true }).click();
  await views.getByRole("button", { name: /^Open \d+$/ }).click();
  await expect(rows).toHaveCount(5);
  const search = page.getByRole("searchbox", { name: "Search all messages" });
  await search.fill("Sarah");
  await expect(rows).toHaveCount(1);
  await page.getByRole("button", { name: /Sarah Jones/ }).click();
  await page.getByRole("button", { name: "Back to inbox" }).click();
  await expect(search).toHaveValue("Sarah");
});

test("New message respects reported side insets and a late keyboard on a folded viewport", async ({ page }) => {
  await page.setViewportSize({ width: 466, height: 678 });
  await page.goto("/staff/inbox");
  const create = page.getByRole("button", { name: "New message", exact: true });
  await create.click();
  const dialog = page.getByRole("dialog", { name: "New WhatsApp message" });
  const close = dialog.getByRole("button", { name: "Close", exact: true });
  const search = dialog.getByRole("searchbox", { name: "Search customers by name, phone or dog" });
  await expect(search).toBeVisible();
  await expect(search).not.toBeFocused();
  await page.locator(".compose-new-overlay").evaluate((el) => {
    const style = (el as HTMLElement).style;
    style.setProperty("--compose-safe-left", "12px");
    style.setProperty("--compose-safe-right", "65px");
    style.setProperty("--compose-safe-top", "20px");
    style.setProperty("--compose-safe-bottom", "8px");
  });

  await search.fill("Sa");
  await expect(search).toBeFocused();
  const viewport = (height: number, notify: boolean) => page.evaluate(({ height, notify }) => {
    const visual = window.visualViewport!;
    Object.defineProperty(visual, "height", { configurable: true, get: () => height });
    Object.defineProperty(visual, "offsetTop", { configurable: true, get: () => 22 });
    if (notify) visual.dispatchEvent(new Event("resize"));
  }, { height, notify });
  await viewport(340, true);
  await viewport(236, false);
  await expect.poll(async () => {
    const bounds = await dialog.boundingBox();
    return bounds ? Math.round(bounds.height) : 0;
  }).toBe(208);

  const closeBox = (await close.boundingBox())!;
  const searchBox = (await search.boundingBox())!;
  expect(closeBox.x).toBeGreaterThanOrEqual(12);
  expect(closeBox.x).toBeLessThan(70);
  expect(closeBox.y).toBeGreaterThanOrEqual(42);
  // Round first: WebKit can measure a 44px box as 43.99999 (#1454).
  expect(Math.round(closeBox.width)).toBeGreaterThanOrEqual(44);
  expect(Math.round(closeBox.height)).toBeGreaterThanOrEqual(44);
  expect(searchBox.x + searchBox.width).toBeLessThanOrEqual(401);
  expect(searchBox.y + searchBox.height).toBeLessThanOrEqual(250);
  await expect(search).toHaveValue("Sa");

  await close.click();
  await expect(dialog).toBeHidden();
  await expect(create).toBeFocused();
});

// Safari and iPad do not focus a button on click or tap, so the dialog cannot
// learn its opener from the focused element (#1444). Emulate that here so
// every browser checks the explicit return-focus path, not only WebKit on a Mac.
test("New message returns focus to its button when the click does not focus it", async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener("mousedown", (event) => {
      if ((event.target as Element | null)?.closest?.("button")) event.preventDefault();
    }, true);
  });
  await page.goto("/staff/inbox");
  const create = page.getByRole("button", { name: "New message", exact: true });
  await create.click();
  const dialog = page.getByRole("dialog", { name: "New WhatsApp message" });
  await expect(dialog).toBeVisible();
  // The emulation holds: the click left the button unfocused.
  expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).not.toBe("New message");
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(create).toBeFocused();
});

test("Inbox failure chip stays inside its row and timestamps line up", async ({ page }) => {
  for (const width of [390, 626, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/staff/inbox?filter=all");
    const list = page.getByRole("list", { name: "Conversations" });
    const sarah = list.getByRole("button", { name: /Sarah Jones/ });
    const david = list.getByRole("button", { name: /David Miller/ });
    const chip = david.getByText("Not sent", { exact: true });
    await expect(chip).toBeVisible();
    await expect(david.getByText("Last message not sent", { exact: true })).toBeVisible();
    const geometry = await chip.evaluate((node) => {
      const row = node.closest("button")!.getBoundingClientRect();
      const chip = node.getBoundingClientRect();
      return chip.left >= row.left && chip.right <= row.right && chip.top >= row.top && chip.bottom <= row.bottom;
    });
    expect(geometry).toBe(true);

    const rightEdge = (row: typeof sarah) => row.locator("[data-inbox-timestamp]").evaluate((node) => node.getBoundingClientRect().right);
    expect(Math.abs(await rightEdge(sarah) - await rightEdge(david))).toBeLessThanOrEqual(1);
    // A stopped number shows in the thread's banner, not as a row chip (owner, 9 Dec 2026).
    await expect(list.getByText("Stopped", { exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

    await david.click();
    const thread = page.getByRole("region", { name: "Message thread" });
    const failure = thread.locator("[data-delivery-failed='true']");
    await expect(failure).toBeFocused();
    await expect(failure.getByText("WhatsApp didn't deliver this", { exact: true })).toBeVisible();
    await expect(failure.getByText(/131047/)).toBeHidden();
    await expect(failure.getByRole("button", { name: "Retry" })).toHaveCount(0);
    await failure.getByRole("button", { name: "Choose a template" }).click();
    await expect(thread.getByRole("combobox", { name: "Template", exact: true })).toBeFocused();
  }
});

test.describe("Wide touch inbox", () => {
  test.use({ hasTouch: true });

  test("installed landscape Inbox uses the space beside and below the status corner", async ({ page }) => {
    await page.setViewportSize({ width: 1124, height: 790 });
    const composer = await openSarahsThread(page);
    await expect(page.locator('meta[name="apple-mobile-web-app-status-bar-style"]'))
      .toHaveAttribute("content", "black-translucent");
    await composer.fill(DRAFT);
    await composer.blur();
    // Playwright has no iOS Home Screen mode. Supply synthetic CSS insets
    // and the same flag the standalone media query sets on the root.
    const insets = async (top: number, right: number, installed = true) => {
      await page.evaluate(({ top, right, installed }) => {
        const style = document.documentElement.style;
        style.setProperty("--staff-installed", installed ? "1" : "0");
        style.setProperty("--staff-safe-top", top + "px");
        style.setProperty("--staff-safe-right", right + "px");
      }, { top, right, installed });
    };
    const toolbar = page.locator(".staff-toolbar");
    const rail = page.locator(".staff-header-nav");
    const account = page.getByRole("button", { name: "Account menu" });
    const more = page.getByRole("button", { name: /^More actions/ });
    const send = page.getByRole("button", { name: "Send", exact: true });
    const topEdge = (item: typeof toolbar) => item.evaluate(el => el.getBoundingClientRect().top);
    const rightEdge = (item: typeof toolbar) => item.evaluate(el => el.getBoundingClientRect().right);
    await insets(96, 84, false);
    const oldTop = await topEdge(toolbar);
    const oldRight = await rightEdge(send);
    await insets(96, 84);
    expect(await topEdge(toolbar)).toBeLessThan(oldTop - 48);
    expect(await topEdge(rail)).toBeGreaterThanOrEqual(await toolbar.evaluate(el => el.getBoundingClientRect().bottom));
    expect(await rightEdge(send)).toBeGreaterThan(oldRight + 64);
    expect(await topEdge(send)).toBeGreaterThan(150);
    for (const control of [account, more]) {
      expect(await rightEdge(control)).toBeLessThanOrEqual(1040);
      await expect(control).toBeVisible();
    }
    await account.click();
    expect(await rightEdge(page.locator(".staff-account-panel"))).toBeLessThanOrEqual(1040);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "New message", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect.poll(() => rightEdge(dialog)).toBeLessThanOrEqual(1040);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: "New", exact: true }).click();
    await page.getByRole("button", { name: "New booking", exact: true }).click();
    const booking = page.getByRole("dialog", { name: "New booking" });
    await expect(booking).toBeVisible();
    await expect.poll(() => rightEdge(booking)).toBeLessThanOrEqual(1040);
    expect(await topEdge(booking)).toBeGreaterThanOrEqual(96);
    await page.keyboard.press("Escape");
    await expect(booking).toBeHidden();

    await composer.focus();
    const keyboard = (height: number) => page.evaluate(value => {
      const viewport = window.visualViewport!;
      Object.defineProperty(viewport, "height", { configurable: true, value });
      viewport.dispatchEvent(new Event("resize"));
    }, height);
    await keyboard(390);
    await expect(page.locator("html")).toHaveAttribute("data-keyboard-open", "");
    await expect.poll(() => rightEdge(send)).toBeLessThanOrEqual(1040);
    await expect.poll(() => send.evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(390);
    await keyboard(790);
    await composer.blur();
    await expect(page.locator("html")).not.toHaveAttribute("data-keyboard-open", "");
    await insets(0, 84);
    expect(await rightEdge(send)).toBeLessThanOrEqual(1040);
    await insets(59, 0);
    expect(await topEdge(toolbar)).toBeGreaterThanOrEqual(59);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(composer).toHaveValue(DRAFT);
    expect(await topEdge(toolbar)).toBeGreaterThanOrEqual(59);
  });

  test("keeps messages and actions in reach when only the visual viewport shrinks", async ({ page }) => {
    await page.setViewportSize({ width: 1030, height: 786 });
    const composer = await openSarahsThread(page);
    await composer.fill(DRAFT);
    const resize = (height: number) => page.evaluate((visible) => {
      const viewport = window.visualViewport!;
      Object.defineProperty(viewport, "height", { configurable: true, value: visible });
      viewport.dispatchEvent(new Event("resize"));
    }, height);

    await resize(356);
    const log = page.getByRole("log");
    await expect(page.locator("html")).toHaveAttribute("data-keyboard-open", "");
    await expect.poll(() => log.evaluate(el => el.clientHeight)).toBeGreaterThanOrEqual(150);
    await expect.poll(() => log.evaluate(el => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThan(3);
    for (const item of [composer, page.getByRole("button", { name: "Send", exact: true }),
      page.getByText("Reply on WhatsApp", { exact: true })]) {
      await expect(item).toBeVisible();
      expect(await item.evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(356);
    }
    await page.getByRole("searchbox", { name: "Search all messages" }).focus();
    await expect.poll(() => page.locator("[data-inbox-list-scroll]").evaluate(el => el.clientHeight))
      .toBeGreaterThanOrEqual(100);
    await resize(786);
    await expect(page.getByRole("navigation", { name: "Primary" }).first()).toBeVisible();
    await expect(composer).toHaveValue(DRAFT);
  });
});

test("staff search follows the phone keyboard and revisits a customer from another section", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/staff/today");
  const trigger = page.getByRole("button", { name: "Search", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Search", exact: true });
  const field = dialog.getByRole("searchbox");
  await field.fill("Sarah");
  await page.evaluate(() => {
    const visual = window.visualViewport!;
    Object.defineProperty(visual, "height", { configurable: true, get: () => 300 });
    Object.defineProperty(visual, "offsetTop", { configurable: true, get: () => 20 });
    visual.dispatchEvent(new Event("resize"));
  });
  await expect.poll(async () => {
    const box = await dialog.boundingBox();
    return box && box.y + box.height;
  }).toBeLessThanOrEqual(320);
  const customer = dialog.getByRole("button", { name: /Sarah Jones.*Customer/ });
  await customer.click();
  await expect(dialog).toBeHidden();
  const profile = page.getByRole("dialog").first();
  await expect(profile).toContainText("Sarah");
  await page.keyboard.press("Escape");
  await expect(profile).toBeHidden();
  await page.evaluate(() => {
    const visual = window.visualViewport!;
    Reflect.deleteProperty(visual, "height");
    Reflect.deleteProperty(visual, "offsetTop");
    visual.dispatchEvent(new Event("resize"));
  });
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Bookings" }).click();
  await expect(page.getByTestId("page-header")).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(dialog.getByText("Recently viewed")).toBeVisible();
  await expect(customer).toBeVisible();
});

test("Customer panel keeps contact and inline notes usable at phone and tablet widths", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openSarahsThread(page);
  await page.getByRole("button", { name: /^More actions/ }).click();
  await page.getByRole("menuitem", { name: "Customer details" }).click();
  const panel = page.locator("#inbox-context-customer");
  await expect(panel.getByText("sarah.jones@example.com")).toBeVisible();
  await expect(panel.locator('a[href*="wa.me"]')).toHaveCount(0);
  const tabs = page.getByRole("group", { name: "Panel view" });
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 840 });
    await expect(tabs).toBeVisible();
    expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    const controls = page.locator("#inbox-context-customer :is(button,a):visible, [aria-label='Panel view'] button:visible, [aria-label='Dismiss appointment suggestion']:visible, [aria-label='Close panel']:visible");
    await expect.poll(() => controls.evaluateAll(nodes => nodes.filter(node => {
      const rect = node.getBoundingClientRect();
      return rect.width < 44 || rect.height < 44;
    }).map(node => node.outerHTML.slice(0, 120)))).toEqual([]);
  }
  for (const [name, text] of [["Add notes for Biscuit", "Keep tail long"], ["Edit notes for Sarah Jones", "Morning bookings"]]) {
    await panel.getByRole("button", { name }).click();
    await panel.getByRole("textbox").fill(text);
    await panel.getByRole("button", { name: "Save", exact: true }).click();
    await expect(panel.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(panel.getByText(/Not scared of the dryer/)).toBeVisible();
});

test("Inbox keeps the same thread through split, context, safe insets and a fold", async ({ page }) => {
  // Narrow touch portrait is intentionally stacked. Keep the narrow split
  // assertions on landscape for touch, and on portrait for desktop.
  const compactHeight = await page.evaluate(() => matchMedia("(any-pointer: coarse)").matches) ? 580 : 844;
  await page.setViewportSize({ width: 600, height: compactHeight });
  const composer = await openSarahsThread(page);
  const original = await composer.elementHandle();
  const list = page.getByRole("region", { name: "Conversations", exact: true });
  const thread = page.getByRole("region", { name: "Message thread" });
  const back = page.getByRole("button", { name: "Back to inbox" });
  const more = page.getByRole("button", { name: /^More actions/ });
  const details = page.getByRole("button", { name: "Customer details", exact: true });
  const context = page.getByRole("region", { name: "Booking and customer context" });
  const url = page.url();
  const history = await page.evaluate(() => window.history.length);
  await composer.fill(DRAFT);
  for (const width of [600, 626, 1280, 1439, 1440, 626]) {
    await page.setViewportSize({ width, height: width >= 1280 ? 900 : compactHeight });
    await expect(list).toBeInViewport({ ratio: 1 });
    await expect(thread).toBeInViewport({ ratio: 1 });
    await expect(selectedRow(page)).toBeVisible();
    await expect(back).toBeHidden();
    await expect(composer).toHaveValue(DRAFT);
    expect(await original!.evaluate(node => node.isConnected)).toBe(true);
    await expect(page.getByRole("log")).toBeInViewport();
    // Compare CSS bounds directly. WebKit rounds fractional glyph widths
    // when calculating intersection ratios on high-DPI screens.
    const send = page.getByRole("button", { name: "Send", exact: true });
    await expect(send).toBeVisible();
    await expect.poll(() => send.evaluate(el => {
      const r = el.getBoundingClientRect();
      const pane = el.closest(".inbox-thread")!.getBoundingClientRect();
      return r.top >= pane.top && r.left >= pane.left && r.bottom <= pane.bottom && r.right <= pane.right;
    })).toBe(true);
    const box = (await list.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual((await thread.boundingBox())!.x + 1);
    for (const pane of [list, thread]) {
      expect(await pane.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    }
    if (width < 768) {
      expect(box.width).toBeGreaterThanOrEqual(224);
      expect(box.width).toBeLessThanOrEqual(244);
      await expect(details).toBeHidden();
      const appointment = thread.getByRole("button", { name: /^View appointment/ });
      await expect(appointment).toBeVisible();
      expect((await appointment.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    if (width === 1280) {
      expect(box.width).toBe(300);
      await details.click();
      await expect(list).toBeHidden();
      await expect(thread).toBeVisible();
      await context.getByRole("button", { name: "Close panel" }).click();
      await expect(details).toBeFocused();
    }
    await expect(context).toBeVisible({ visible: width >= 1440 });
  }
  await more.click();
  await page.getByRole("menuitem", { name: "Customer details" }).click();
  await expect(context).toBeVisible();
  await expect.poll(() => context.evaluate(el => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await expect(context).toBeHidden();
  expect(await page.evaluate(() => window.history.length)).toBe(history);

  const inset = (value: string) => page.locator(".staff-responsive-frame").evaluate((el, px) =>
    (el as HTMLElement).style.setProperty("--staff-safe-right", px), value);
  await inset("84px");
  await expect(list).toBeHidden();
  await expect(back).toBeVisible();
  await inset("0px");
  await expect(list).toBeVisible();
  for (const width of [599, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(list).toBeHidden();
    await expect(back).toBeVisible();
    await expect(composer).toHaveValue(DRAFT);
  }
  expect(page.url()).toBe(url);
  await page.goBack();
  await expect(list).toBeVisible();
  await expect(thread).toBeHidden();
  expect(page.url()).toBe(url);
});

test("Inbox filters and row menus keep recovery separate from selection", async ({ page }) => {
  await page.setViewportSize({ width: 626, height: 844 });
  await page.goto("/inbox?filter=done");
  const failed = page.getByRole("button", { name: "Not sent · 1 open chat" });
  const search = page.getByRole("searchbox", { name: "Search all messages" });
  const filters = page.getByRole("button", { name: "Filters" });
  await expect(failed).toBeVisible();
  await filters.click();
  await page.getByRole("menuitem", { name: /AI review/ }).click();
  await expect(page.getByRole("button", { name: "Open 5" })).toHaveAttribute("aria-pressed", "true");
  expect(new URL(page.url()).searchParams.has("filter")).toBe(false);
  await search.fill("David");
  await expect(page.getByText(/filters paused/)).toBeVisible();
  const david = page.locator(".inbox-conversation-row").filter({ hasText: "David Miller" });
  await expect(david).toBeVisible();
  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(david).toBeHidden();
  await search.fill("Sarah");
  await failed.click();
  await expect(search).toHaveValue("");
  await expect(david).toBeVisible();
  await expect(selectedRow(page)).toHaveCount(0);
  const menu = david.getByRole("button", { name: "Chat actions" });
  for (const button of [menu, failed, filters]) {
    const box = (await button.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("menuitem", { name: "Select chat", exact: true }).click();
  await page.setViewportSize(PHONE);
  await expect(page.getByRole("button", { name: "Mark 1 as done" })).toBeVisible();
  await failed.click();
  await expect(menu).toBeVisible();
  await menu.click();
  await page.getByRole("menuitem", { name: "Show failed message" }).click();
  await expect(page.locator("[data-delivery-failed='true']")).toBeFocused();
});

test.describe("Short touch cover", () => {
  test.use({ hasTouch: true });
  test("Folded Inbox keeps Sarah's question, suggested reply and actions readable together", async ({ page }) => {
    await page.setViewportSize({ width: 382, height: 580 });
    const composer = await openSarahsThread(page);
    const send = page.getByRole("button", { name: "Send", exact: true });
    // WebKit rounds fractional coordinates on a high-density display.
    await expect(send).toBeInViewport({ ratio: 0.999 });
    await expect.poll(async () => {
      const input = await composer.boundingBox();
      const action = await send.boundingBox();
      return input && action && input.x + input.width <= action.x && Math.abs(input.y - action.y) <= 2;
    }).toBe(true);

    await composer.fill("Let me check");
    await page.getByRole("button", { name: "Review AI draft" }).click();
    await expect(page.getByRole("log").getByText("Would Wednesday morning work?")).toBeInViewport({ ratio: 0.999 });
    await expect(page.getByText(/^Hiya Sarah! Wednesday morning/)).toBeInViewport({ ratio: 0.999 });
    await expect(page.getByRole("button", { name: "Approve & send" })).toBeInViewport({ ratio: 0.999 });
    await page.getByRole("button", { name: "Edit first" }).click();
    await expect(page.getByLabel("Edit the suggested reply")).toBeInViewport({ ratio: 0.999 });
    await page.getByRole("button", { name: "Cancel edit" }).click();
    await page.getByRole("button", { name: "Hide AI draft" }).click();
    await expect(composer).toHaveValue("Let me check");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  });

  test("Folded customer history shows the whole service beside each status", async ({ page }) => {
    await page.setViewportSize({ width: 382, height: 580 });
    await openSarahsThread(page);
    await page.getByRole("button", { name: /^More actions/ }).click();
    await page.getByRole("menuitem", { name: "Customer details" }).click();
    const history = page.getByRole("region", { name: "History" });
    await history.scrollIntoViewIfNeeded();
    for (const service of ["Luna · Full groom", "Biscuit · Bath & brush"]) {
      const label = history.getByText(service, { exact: true }).first();
      await expect(label).toBeInViewport({ ratio: 0.999 });
      expect(await label.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
  });

  test("Inbox stays stacked below 520px layout height", async ({ page }) => {
    await page.setViewportSize({ width: 678, height: 466 });
    const composer = await openSarahsThread(page);
    await expect(page.getByRole("region", { name: "Conversations", exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: "Back to inbox" })).toBeVisible();
    await expect(composer).toBeInViewport();
    await page.setViewportSize({ width: 678, height: 520 });
    await expect(page.getByRole("region", { name: "Conversations", exact: true })).toBeVisible();
    await expect(composer).toBeInViewport();
  });
});

test("Inbox Back preserves a filter changed after unfolding and search restores that queue", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openSarahsThread(page);
  await page.setViewportSize({ width: 626, height: 580 });
  await page.getByRole("button", { name: "Awaiting reply 2" }).click();
  await expect(page).toHaveURL(/filter=awaiting/);
  const search = page.getByRole("searchbox", { name: "Search all messages" });
  await search.fill("Alexandria");
  await expect(page.getByRole("button", { name: /Worthington-Smith/ })).toBeVisible();
  await page.setViewportSize({ width: 599, height: 844 });
  await page.getByRole("button", { name: "Back to inbox" }).click();
  await expect(search).toHaveValue("Alexandria");
  await expect(page).toHaveURL(/filter=awaiting/);
  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(page.locator(".inbox-conversation-row")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Awaiting reply 2" })).toHaveAttribute("aria-pressed", "true");
});
