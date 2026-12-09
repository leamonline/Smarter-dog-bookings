// The customer portal keeps itself on the current build (src/lib/buildFreshness.ts).
// December 2026: a customer's phone was still running the June portal, served
// by a whole-site service worker that June builds registered. These prove, in
// a real browser, that the portal clears such a worker without touching the
// staff one, and that a copy older than the deployed build reloads once —
// and only once.
import { expect, test } from "@playwright/test";

test("a leftover whole-site service worker is removed on /book; the staff worker stays", async ({ page, baseURL }) => {
  await page.goto("/staff/today");
  const staffScope = `${new URL(baseURL as string).origin}/staff/`;
  const scopes = () =>
    page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map((r) => r.scope)).catch(() => null);
  // The staff app registers its own worker on load; wait for it.
  await expect.poll(scopes, { timeout: 15_000 }).toContain(staffScope);
  // Recreate what a June build left behind: the same worker file, claiming "/".
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    const worker = registration.installing ?? registration.waiting ?? registration.active;
    if (worker && worker.state !== "activated") {
      await new Promise<void>((resolve) => {
        worker.addEventListener("statechange", () => {
          if (worker.state === "activated") resolve();
        });
      });
    }
  });

  await page.goto("/book");
  // The cleanup reloads the page once, which can land mid-evaluate; a poll
  // that hits the navigation just tries again.
  const inPage = <T,>(fn: () => T | Promise<T>) => page.evaluate(fn).catch(() => null);
  const rootScope = `${new URL(baseURL as string).origin}/`;
  await expect
    .poll(async () =>
      inPage(async () => (await navigator.serviceWorker.getRegistrations()).map((r) => r.scope)),
    )
    .toEqual(expect.not.arrayContaining([rootScope]));
  await expect.poll(scopes).toContain(staffScope);
  await expect
    .poll(async () => inPage(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(false);
  await expect(page).toHaveURL(/\/book/);
});

test("an out-of-date portal reloads itself once, then stays put", async ({ page }) => {
  await page.route("**/app/version.json*", (route) =>
    route.fulfill({ contentType: "application/json", body: JSON.stringify({ buildId: "a-newer-deploy" }) }),
  );
  let loads = 0;
  page.on("load", () => {
    loads += 1;
  });

  await page.goto("/book");
  await expect.poll(() => loads).toBe(2);
  // Still mismatched after the reload (the deploy has not reached this copy):
  // a return to the tab must not start a loop.
  await page.evaluate(() => {
    for (const state of ["hidden", "visible"]) {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state });
      document.dispatchEvent(new Event("visibilitychange"));
    }
  });
  await page.waitForTimeout(1500);
  expect(loads).toBe(2);
});

test("a current portal does not reload", async ({ page }) => {
  let loads = 0;
  page.on("load", () => {
    loads += 1;
  });
  await page.goto("/book");
  await page.waitForTimeout(1500);
  expect(loads).toBe(1);
});
