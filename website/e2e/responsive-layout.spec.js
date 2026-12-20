import { test, expect } from '@playwright/test';
import { dismissLandingPopupBeforeNavigation } from './test-helpers.js';

for (const width of [390, 768, 1024, 1280]) {
  test(`navigation and walk-in services fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await dismissLandingPopupBeforeNavigation(page);
    await page.goto('/');
    const nav = page.locator('nav').filter({ has: page.locator('[data-brand-stripe]') });
    await expect(nav).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    if (width < 1024) {
      if (width >= 768) await expect(nav.getByText('Book online')).toBeVisible();
      await nav.getByRole('button', { name: 'Open menu' }).click();
    }
    for (const label of ['Our Approach', 'Book online']) {
      const link = nav.getByText(label, { exact: true }).filter({ visible: true });
      await expect(link).toBeVisible();
      expect(await link.evaluate(el => {
        const range = document.createRange();
        // Measure the label alone, excluding the decorative underline.
        range.selectNodeContents(el.firstChild);
        return range.getClientRects().length;
      })).toBe(1);
    }
    if (width < 1024) await page.keyboard.press('Escape');

    for (const name of ['Ear Cleaning', 'Anal Gland Expression', 'Nail Clipping']) {
      const heading = page.getByRole('heading', { name, exact: true });
      await heading.scrollIntoViewIfNeeded();
      expect(await heading.evaluate(el => {
        const card = el.parentElement.parentElement;
        return card.scrollWidth <= card.clientWidth &&
          card.querySelector('img').getBoundingClientRect().bottom <= el.getBoundingClientRect().top;
      })).toBe(true);
    }
  });
}
