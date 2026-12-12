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
  await page.getByRole("button", { name: /Choose date$/ }).click();
  await expect(page.getByRole("dialog", { name: "Choose date" })).toBeVisible();
  await page.getByRole("button", { name: "Close date picker" }).click();
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");

  await expect(page.getByText("This week", { exact: true })).not.toBeVisible();
  await page.getByRole("button", { name: "Week overview" }).click();
  const overview = page.getByRole("dialog", { name: "Week overview" });
  await expect(overview.getByText("This week", { exact: true })).toBeVisible();
  await overview.getByRole("button", { name: "Close", exact: true }).click();

  // Swipe across the Sunday/Monday boundary in both directions.
  const swipe = async (from: number, to: number) => {
    await strip.dispatchEvent("touchstart", { touches: [{ identifier: 1, clientX: from, clientY: 120 }] });
    await strip.dispatchEvent("touchend", { changedTouches: [{ identifier: 1, clientX: to, clientY: 122 }] });
  };
  await swipe(260, 100);
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await expect(tabs.last()).not.toHaveAttribute("id", sunday!);
  await swipe(100, 260);
  await expect(tabs.last()).toHaveAttribute("id", sunday!);
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
});
