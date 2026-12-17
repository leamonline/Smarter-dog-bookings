import { expect, test } from "@playwright/test";

test("the focused mobile number stays visible through a fold and return", async ({ page }) => {
  await page.setViewportSize({ width: 382, height: 580 });
  await page.goto("/book");
  const phone = page.locator("#phone");
  await phone.click();
  await phone.fill("07700900123");
  for (const [width, height] of [[382, 580], [951, 585], [669, 867], [594, 368], [382, 580]]) {
    await page.setViewportSize({ width, height });
    await expect(phone).toBeFocused();
    await expect(phone).toHaveValue("7700900123");
    await expect.poll(() => phone.evaluate(field => {
      const rect = field.getBoundingClientRect();
      const viewport = window.visualViewport!;
      return rect.top >= viewport.offsetTop && rect.bottom <= viewport.offsetTop + viewport.height;
    })).toBe(true);
  }
});
