import { test, expect } from '@playwright/test';
import { dismissLandingPopupBeforeNavigation } from './test-helpers.js';

test('mobile booking remains clickable before cookie consent', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await dismissLandingPopupBeforeNavigation(page);
  await page.route('**/book/new', route => route.fulfill({ contentType: 'text/html', body: '<h1>Booking</h1>' }));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Decline', exact: true })).toBeVisible();
  const book = page.getByRole('navigation', { name: 'Quick actions' }).getByRole('button', { name: 'Book now' });
  await book.click();
  await expect(page).toHaveURL(/\/book\/new$/);
});

test('narrow screens keep both cookie choices and booking actions within reach', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await dismissLandingPopupBeforeNavigation(page);
  await page.goto('/');
  const cookies = page.getByRole('region', { name: 'Cookie preferences' });
  const bar = page.getByRole('navigation', { name: 'Quick actions' });
  for (const action of [
    cookies.getByRole('button', { name: 'Accept' }),
    cookies.getByRole('button', { name: 'Decline' }),
    bar.getByRole('button', { name: 'Book now' }),
    bar.getByRole('link', { name: 'WhatsApp us' }),
  ]) {
    await action.click({ trial: true });
    await expect(action).toBeInViewport({ ratio: 1 });
    expect((await action.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
});
