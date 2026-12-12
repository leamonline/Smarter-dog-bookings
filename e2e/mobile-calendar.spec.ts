import { expect, test } from "@playwright/test";

test.use({ hasTouch: true });

test("staff can reach all seven days and switch weeks without sideways scrolling", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Bookings" }).click();
  const strip = page.getByRole("tablist", { name: "Day navigation" });
  const tabs = strip.getByRole("tab");
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(tabs).toHaveCount(7);
    await expect.poll(() => strip.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    let right = 0;
    for (const day of await tabs.all()) {
      await expect(day).toBeInViewport({ ratio: 1 });
      const bounds = await day.boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(right - 0.5);
      right = bounds!.x + bounds!.width;
    }
    await expect(page.getByRole("button", { name: "Next week" })).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await tabs.last().click();
  const sunday = await tabs.last().getAttribute("id");
  await page.getByRole("button", { name: "Next week" }).click();
  await expect(tabs.last()).not.toHaveAttribute("id", sunday!);
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Previous week" }).click();
  await expect(tabs.last()).toHaveAttribute("id", sunday!);
  await page.getByRole("button", { name: "Month view" }).click();
  await page.getByRole("button", { name: "Back to week" }).click();
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
});
