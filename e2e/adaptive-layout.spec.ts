import { test, expect, type Locator, type Page } from "@playwright/test";

// The staff shell's layout contract, asserted where it can actually be
// measured: a real browser doing real layout.
//
// These run on every viewport project, including the two folding-phone
// shapes and the 1920 desktop that exercises the new 1800px ceiling. Offline
// sample data drives all of it, so nothing here reads a customer record.
//
// Two scroll contracts exist, and the difference matters:
//
//   Flowing views (Dogs, Humans, Reports, Settings) — the document does not
//   scroll and <main> does.
//   Workspace views (the calendar) — neither the document nor <main> scrolls;
//   a pane inside does.
//
// Each is asserted with a negative AND a positive, because "nothing scrolls
// because everything got clipped" would otherwise pass as success.

type Section = {
  /** How the nav link reads (labels carry badge counts, so most are loose). */
  nav: RegExp;
  url: RegExp;
  label: string;
  /** Something only this view renders, to wait on. */
  rendered: (page: Page) => Locator;
};

const CALENDAR: Section = {
  nav: /^Bookings$/,
  url: /\/staff$/,
  label: "Bookings",
  // The calendar uses AppContextRow rather than PageHeader, so it has no <h1>.
  rendered: (page) => page.locator('[aria-label="Booking schedule"]'),
};
const FLOWING: Section[] = [
  { nav: /Dogs/, url: /\/staff\/dogs$/, label: "Dogs", rendered: (p) => p.getByRole("heading", { level: 1, name: "Dogs" }) },
  { nav: /Customers/, url: /\/staff\/humans$/, label: "Customers", rendered: (p) => p.getByRole("heading", { level: 1, name: "Customers" }) },
];

/**
 * Move between sections the way staff do, rather than by URL.
 *
 * Waiting on the URL is not enough on its own. The browser URL updates with
 * the history push, a beat before React re-renders the shell with the new
 * section's scroll contract — so a measurement taken on the URL alone can
 * still be reading the previous section's layout. Waiting for the heading
 * the new view renders waits for the render.
 */
async function openSection(page: Page, section: Section) {
  const more = page.getByRole("button", { name: "More", exact: true });
  const useMore = section !== CALENDAR && await more.isVisible();
  if (useMore) await more.click();
  await page
    .getByRole("navigation", { name: useMore ? "More" : "Primary" })
    .getByRole("link", { name: section.nav })
    .first()
    .click();
  await page.waitForURL(section.url);
  await expect(section.rendered(page)).toHaveCount(1);
}

/**
 * A Monday, and so an open day. The salon opens Mon–Wed, and the calendar
 * lands on today: on a Thursday it renders "Closed today" and no slot rows at
 * all. Any assertion about the schedule itself has to name a day, or it
 * quietly measures an empty view four days in seven. Same date the
 * daily-brief suite pins, for the same reason.
 */
const OPEN_DAY = "2026-07-13";

/**
 * The first staff entry of a tab session redirects to Daily Brief, which is
 * why the calendar is reached through the nav rather than by URL.
 *
 * `date` pins the day *after* that, once the redirect has been spent — going
 * straight to /staff?date=... on a cold tab lands on the brief instead.
 */
async function openCalendar(page: Page, date?: string) {
  await page.goto("/");
  await openSection(page, CALENDAR);
  if (date) {
    await page.goto(`/staff?date=${date}`);
    await expect(CALENDAR.rendered(page)).toHaveCount(1);
  }
  await expect(page.getByTestId("page-header")).toBeVisible();
}

function metrics(page: Page) {
  return page.evaluate(() => {
    const de = document.documentElement;
    const main = document.querySelector("main#main-content")!;
    const panes = [...main.querySelectorAll("*")].filter(
      (el) => el.scrollHeight - el.clientHeight > 1,
    );
    return {
      docScrollY: de.scrollHeight - de.clientHeight,
      docOverflowX: de.scrollWidth - de.clientWidth,
      mainScroll: main.scrollHeight - main.clientHeight,
      bodyHeight: Math.round(document.body.getBoundingClientRect().height),
      windowHeight: window.innerHeight,
      innerPaneScrollers: panes.length,
    };
  });
}

test.describe("Adaptive layout", () => {
  test("the document never scrolls and never overflows sideways", async ({ page }) => {
    await openCalendar(page);
    for (const section of [CALENDAR, ...FLOWING]) {
      await openSection(page, section);
      const m = await metrics(page);
      expect(m.docScrollY, `${section.label} scrolled the document`).toBeLessThanOrEqual(1);
      expect(m.docOverflowX, `${section.label} overflowed sideways`).toBeLessThanOrEqual(1);
      // The shell fills the window exactly: no dead band, no overshoot.
      expect(Math.abs(m.bodyHeight - m.windowHeight)).toBeLessThanOrEqual(1);
    }
  });

  test("a flowing view scrolls in <main>, not the document", async ({ page }) => {
    await openCalendar(page);
    await openSection(page, FLOWING[1]);

    // Overflow is forced rather than borrowed from the sample data: how much
    // a directory happens to hold varies with the viewport, and the question
    // here is only *which element* absorbs overflow when there is some.
    const after = await page.evaluate(() => {
      const de = document.documentElement;
      const main = document.querySelector("main#main-content")!;
      const spacer = document.createElement("div");
      spacer.style.cssText = "height:3000px";
      main.firstElementChild!.appendChild(spacer);
      const result = {
        docScrollY: de.scrollHeight - de.clientHeight,
        mainScroll: main.scrollHeight - main.clientHeight,
      };
      spacer.remove();
      return result;
    });

    expect(after.docScrollY, "the document must never take the overflow").toBeLessThanOrEqual(1);
    // The positive half. Without it, a clipped page passes as "no scroll".
    expect(after.mainScroll, "<main> should be the scroller on a flowing view").toBeGreaterThan(0);
  });

  test("the calendar scrolls inside itself, not in <main>", async ({ page }) => {
    await openCalendar(page);
    const m = await metrics(page);

    expect(m.docScrollY).toBeLessThanOrEqual(1);
    expect(m.mainScroll, "<main> should not scroll on a workspace view").toBeLessThanOrEqual(1);
    expect(m.innerPaneScrollers, "a pane inside should carry the overflow").toBeGreaterThan(0);
  });

  test("the chrome stays put while the workspace moves", async ({ page }) => {
    await openCalendar(page);
    await openSection(page, FLOWING[1]);
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav).toBeVisible();

    const before = (await nav.boundingBox())!.y;
    await page.evaluate(() => {
      document.querySelector("main#main-content")!.scrollTop = 250;
    });
    await page.waitForTimeout(150);
    const after = (await nav.boundingBox())!.y;

    expect(Math.round(after)).toBe(Math.round(before));
  });

  test("no text escapes the capacity or revenue card", async ({ page }) => {
    // jsdom performs no layout, so the component tests can only check the
    // structure. This is where "does it actually fit" gets answered.
    await openCalendar(page);

    const escaping = await page.evaluate(() => {
      const out: string[] = [];
      for (const label of ["Capacity summary", "Revenue summary"]) {
        for (const card of document.querySelectorAll(`[aria-label="${label}"]`)) {
          const box = card.getBoundingClientRect();
          if (box.width === 0) continue; // not laid out at this width
          const style = getComputedStyle(card);
          const right = box.right - parseFloat(style.paddingRight);
          const left = box.left + parseFloat(style.paddingLeft);
          if (card.scrollWidth - card.clientWidth > 1) out.push(`${label}: card overflows`);
          for (const el of card.querySelectorAll("*")) {
            const b = el.getBoundingClientRect();
            if (b.width === 0) continue;
            if (b.right > right + 0.5 || b.left < left - 0.5) {
              out.push(`${label}: "${(el.textContent || "").trim().slice(0, 40)}"`);
            }
          }
        }
      }
      return out;
    });

    expect(escaping).toEqual([]);
  });

  test("the capacity card exists exactly once", async ({ page }) => {
    // It used to be rendered twice — in the rail and again as an xl:hidden
    // footer — so between 1024 and 1279 both were on screen at once.
    await openCalendar(page);
    await expect(page.locator('[aria-label="Capacity summary"]')).toHaveCount(1);
  });

  test("the schedule reaches the bottom of the window on a desktop layout", async ({ page }) => {
    await openCalendar(page);
    // Gate on the measured width, not the project name: the tablet project is
    // 768 wide, which is below lg and therefore still a single column.
    const width = await page.evaluate(() => window.innerWidth);
    test.skip(width < 1024, "the multi-column layout only exists from lg up");

    const gap = await page.evaluate(() => {
      const mid = document.querySelector('[class*="lg:order-2"]')!;
      return Math.round(window.innerHeight - mid.getBoundingClientRect().bottom);
    });

    // It used to stop where the sidebar's content ended, leaving about a
    // third of a 1080 window empty. Only the track's own bottom padding
    // should remain.
    expect(gap).toBeLessThanOrEqual(32);
  });

  // The ceiling is a property of the window, not of a project name. Stating
  // the viewport the assertion needs means it runs on every project — the
  // pull-request gate included, which has only `desktop` — instead of skipping
  // everywhere except the one post-merge project that happened to be wide
  // enough to satisfy it.
  test.describe("in a window wider than the ceiling", () => {
    test.use({ viewport: { width: 1920, height: 1080 } });

    test("the content track honours the 1800px ceiling", async ({ page }) => {
      await openCalendar(page);

      const width = await page.evaluate(() =>
        Math.round(
          document.querySelector("main#main-content")!.firstElementChild!.getBoundingClientRect().width,
        ),
      );
      expect(width).toBe(1800);
    });
  });

  test("the schedule shows two seats side by side from md up", async ({ page }) => {
    // Measured, not guessed: a seat card is 291px at lg on a 1024 window,
    // the width that has always shipped. 768 gives 300px two-up, so the pair
    // is no tighter than desktop; 700 would give 274px, which is why the
    // fold's cover and open screens stay single-column.
    //
    // Pinned to an open day. This ran on today, and a closed day renders no
    // slot rows, so it skipped itself on any run between Thursday and Sunday
    // — which is how the headline change of this branch reached the gate with
    // nothing proving it. A missing schedule is now a failure, not a shrug:
    // it means the fixture stopped rendering, which is worth being told.
    await openCalendar(page, OPEN_DAY);
    const twoUp = await page.evaluate(() => window.innerWidth >= 768);

    const rows = page.locator('[aria-label="Booking schedule"] [class*="md:grid-cols-2"]');
    await expect(rows.first(), "the pinned open day rendered no slot rows").toBeVisible();

    const columns = await rows
      .first()
      .evaluate((seats) => getComputedStyle(seats).gridTemplateColumns.split(" ").length);

    expect(columns).toBe(twoUp ? 2 : 1);
  });

  // The 44px rule keys on `pointer: coarse` — the pointer-coarse: variants in
  // src/index.css — not on a project called "mobile". Declaring a touch
  // context states that requirement directly, so the check runs wherever the
  // spec runs; gating on project names meant it skipped on every project the
  // pull-request gate actually has. hasTouch alone is enough: verified in
  // Chromium that it flips both pointer: coarse and any-pointer: coarse.
  test.describe("on a touch device", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

    test("every visible control is big enough to tap", async ({ page }) => {
      await openCalendar(page, OPEN_DAY);

      // 44px is the house rule (docs/modal-standard.md, and the .tap-target
      // utility in src/index.css).
      //
      // The schedule's interior stays out of THIS sweep, because the two
      // things left inside it are ones this measurement cannot judge, not
      // ones that are unfixed (#846):
      //
      //   Dog-name buttons read 16px tall, but the card around them is
      //   min-h-[76px] and carries the same onClick, so they are a redundant
      //   target for an action the whole card already performs — the WCAG
      //   2.5.8 equivalent-control exception.
      //
      //   The notes badge reads 16x16, but it expands its own hit area with
      //   after:-inset-[10px]. getBoundingClientRect does not see a
      //   pseudo-element, so the number here understates a ~36x36 target.
      //
      // The controls that WERE debt — the status triggers — are asserted
      // directly by the test below, which measures them rather than sweeping
      // for them.
      const tooSmall = await page.evaluate(() => {
        const out: string[] = [];
        const schedule = document.querySelector('[aria-label="Booking schedule"]');
        for (const el of document.querySelectorAll("main#main-content button, main#main-content a, nav button, nav a")) {
          if (schedule?.contains(el)) continue;
          const b = el.getBoundingClientRect();
          // At most 1x1 means visually hidden, not small. Tailwind's sr-only
          // is a 1x1 box under clip-path: a keyboard/screen-reader fallback
          // that only becomes a visible target on focus (PullToRefresh's
          // "Refresh appointments"). A box nobody can see is not a target
          // this sweep can judge; its focused size is asserted below.
          if (b.width <= 1 || b.height <= 1) continue;
          if (b.height < 44 || b.width < 44) {
            out.push(
              `${(el.textContent || el.getAttribute("aria-label") || "?").trim().slice(0, 34)} ${Math.round(b.width)}x${Math.round(b.height)}`,
            );
          }
        }
        return out;
      });

      expect(tooSmall).toEqual([]);

      // The hidden refresh fallback skipped above must still be a real target
      // once a keyboard reaches it, or skipping it would hide a regression.
      const refresh = page.getByRole("button", { name: "Refresh appointments" });
      await refresh.focus();
      const focused = await refresh.boundingBox();
      expect(focused?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect(focused?.width ?? 0).toBeGreaterThanOrEqual(44);
    });

    // The seat card's status trigger, measured across widths rather than at
    // one. It was `min-h-[32px] md:min-h-0`: 12px under the house rule on a
    // phone, and no floor at all from md up — so a tablet, which is a touch
    // device, got a weaker guarantee than a phone did. Changing a dog's status
    // is the most repeated action of a grooming day and this control is the
    // only way to do it, so it is the one that had to meet the rule.
    //
    // 768 is the width that matters here: it is past md, where the floor used
    // to disappear, and it is an iPad. Sweeping at one viewport would have
    // missed exactly the case that was broken.
    for (const width of [390, 700, 768, 1280]) {
      test(`the status trigger stays tappable at ${width}px`, async ({ page }) => {
        await openCalendar(page, OPEN_DAY);
        await page.setViewportSize({ width, height: 900 });

        const triggers = page.locator('[aria-label^="Change status"]');
        await expect(triggers.first()).toBeVisible();

        const tooSmall = await page.evaluate(() => {
          const out: string[] = [];
          for (const el of document.querySelectorAll('[aria-label^="Change status"]')) {
            const b = el.getBoundingClientRect();
            if (b.width === 0 || b.height === 0) continue;
            if (b.height < 44 || b.width < 44) {
              out.push(`${el.getAttribute("aria-label")} ${Math.round(b.width)}x${Math.round(b.height)}`);
            }
          }
          return out;
        });

        expect(tooSmall).toEqual([]);
      });
    }
  });

  // The same rule must NOT cost mouse users their density: the 44px floor is
  // bought with a pointer-coarse: variant, so a fine pointer keeps the compact
  // chip the calendar was designed around. Asserted as a negative, because
  // "make everything 44px" would pass the test above and quietly fatten the
  // desktop board.
  test.describe("on a mouse-driven desktop", () => {
    // hasTouch: false is load-bearing, not tidiness. Four projects in the
    // post-merge matrix (tablet, mobile, fold-cover, fold-open) set hasTouch
    // on the context, and a test.use that names only the viewport inherits it
    // — so this test read pointer: coarse and failed on all four. Declare the
    // pointer as well as the size when the pointer is the subject.
    test.use({ viewport: { width: 1280, height: 900 }, hasTouch: false });

    test("the status trigger keeps its compact height for a fine pointer", async ({ page }) => {
      await openCalendar(page, OPEN_DAY);

      const heights = await page.evaluate(() => {
        const out: number[] = [];
        for (const el of document.querySelectorAll('[aria-label^="Change status"]')) {
          const b = el.getBoundingClientRect();
          if (b.height > 0) out.push(Math.round(b.height));
        }
        return { coarse: matchMedia("(pointer: coarse)").matches, out };
      });

      expect(heights.coarse).toBe(false);
      expect(heights.out.length).toBeGreaterThan(0);
      for (const h of heights.out) expect(h).toBeLessThan(44);
    });
  });
});
