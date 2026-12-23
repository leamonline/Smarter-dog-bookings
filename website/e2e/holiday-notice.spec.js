/* global process */
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { dismissLandingPopupBeforeNavigation } from './test-helpers.js';

// The dev server only builds a Supabase client when VITE_SUPABASE_URL and
// VITE_SUPABASE_PUBLISHABLE_KEY are set. Any values work here because every
// RPC the homepage makes is stubbed below; without them the card cannot render
// and this spec skips rather than silently passing.
const supabaseConfigured = Boolean(process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_PUBLISHABLE_KEY);

function isoDaysFromNow(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function acceptCookiesIfVisible(page) {
  const acceptButton = page.getByRole('button', { name: 'Accept' });
  if (await acceptButton.isVisible().catch(() => false)) {
    await acceptButton.click();
  }
}

const CARD = 'section[aria-labelledby^="holiday-notice-"]';

function closedDays(from, count) {
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(`${from}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    rows.push({ setting_date: d.toISOString().slice(0, 10), is_open: false, is_fully_booked: false });
  }
  return rows;
}

async function stubHolidayNotices(page, notices, openDays = []) {
  await page.route('**/rest/v1/rpc/get_public_holiday_notices', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(notices) }),
  );
  await page.route('**/rest/v1/rpc/get_public_salon_facts', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: 'null' }),
  );
  await page.route('**/rest/v1/rpc/get_public_open_days', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(openDays) }),
  );
}

test.describe('Holiday notice card', () => {
  test.skip(!supabaseConfigured, 'needs VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY for the dev server');

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await dismissLandingPopupBeforeNavigation(page);
  });

  test('is absent when the booking database has no verified holiday', async ({ page }) => {
    await stubHolidayNotices(page, []);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Come scruffy/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Book for our return' })).toHaveCount(0);
  });

  test('shows an upcoming holiday beside the primary booking action and passes axe', async ({ page }, testInfo) => {
    await stubHolidayNotices(page, [{
      id: 'e2e-holiday', notice_from: isoDaysFromNow(-1), closed_from: isoDaysFromNow(10), reopens_on: isoDaysFromNow(17), phase: 'upcoming',
    }]);
    await page.goto('/');
    await acceptCookiesIfVisible(page);
    await expect(page.getByRole('heading', { name: 'Upcoming holiday' })).toBeVisible();
    await expect(page.getByText(/We reopen on/)).toBeVisible();
    const cta = page.getByRole('button', { name: 'Book for our return' });
    await expect(cta).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('holiday-upcoming.png') });

    // Scope to the card: the rest of the homepage has its own accessibility spec.
    const results = await new AxeBuilder({ page }).include(CARD).analyze();
    expect(results.violations).toEqual([]);
  });

  test('shows the away wording during the closure', async ({ page }, testInfo) => {
    await stubHolidayNotices(page, [{
      id: 'e2e-holiday', notice_from: isoDaysFromNow(-20), closed_from: isoDaysFromNow(-2), reopens_on: isoDaysFromNow(5), phase: 'away',
    }]);
    await page.goto('/');
    await acceptCookiesIfVisible(page);
    await expect(page.getByRole('heading', { name: 'We’re taking a little break' })).toBeVisible();
    await expect(page.getByText(/closed from/)).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath('holiday-away.png') });
  });

  test('the calendar carries the closure line and passes axe', async ({ page }) => {
    const closedFrom = isoDaysFromNow(-2);
    await stubHolidayNotices(page, [{
      id: 'e2e-holiday', notice_from: isoDaysFromNow(-20), closed_from: closedFrom, reopens_on: isoDaysFromNow(15), phase: 'away',
    }], closedDays(closedFrom, 17));
    await page.goto('/');
    await acceptCookiesIfVisible(page);
    const calendar = page.locator('#opening-days');
    await calendar.scrollIntoViewIfNeeded();
    await expect(calendar.getByText(/We’re closed for a holiday and reopen on/)).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toHaveAttribute('aria-label', /Closed for a holiday$/);

    const results = await new AxeBuilder({ page }).include('#opening-days').analyze();
    expect(results.violations).toEqual([]);
  });

  test('the calendar opens on the reopening week when every day on show is closed', async ({ page }) => {
    const closedFrom = isoDaysFromNow(-2);
    await stubHolidayNotices(page, [{
      id: 'e2e-holiday', notice_from: isoDaysFromNow(-20), closed_from: closedFrom, reopens_on: isoDaysFromNow(50), phase: 'away',
    }], closedDays(closedFrom, 52));
    await page.goto('/');
    const calendar = page.locator('#opening-days');
    await expect(calendar.locator('button[data-state="open"]').first()).toBeVisible();
    // Paging back reaches today's week, on the top row, and stops there.
    const earlier = calendar.getByRole('button', { name: 'Earlier weeks' });
    while (await earlier.isEnabled()) await earlier.click();
    await expect(calendar.locator('tbody tr').first().locator('[aria-current="date"]')).toBeVisible();
  });
});
