# Customer portal freshness

**Status:** Active
**Authority:** Behaviour of `src/lib/buildFreshness.ts`
**Last verified:** 9 December 2026

## Why

On 9 December 2026 a customer's Android phone was still running the June 2026
portal. That copy predates the date picker greying out full days
(22 June 2026), so it offered days that the database's daily cap then refused
as "Day is fully booked". The evidence was in the logs: the device called
`get_slot_occupancy` and `get_open_days` but never `log_funnel_event`,
`get_occupancy_range` or `get_blocked_seats`, which every build since July
calls.

June builds registered a service worker for the whole origin (scope `/`).
Since 10 September 2026 the worker is staff-only (scope `/staff/`), but a
registration lives until something removes it. In a test browser, a June
worker took three visits to pick up the current build.

## What the portal does

Customer entrance only (`/book/*`). Staff, the reset-password page and the
marketing site are unchanged.

1. **Leftover workers.** On load, every service-worker registration other
   than `<origin>/staff/` is unregistered. If one of them was serving the page,
   the page reloads once per tab, so the customer gets the network copy.
2. **Version check.** Each build writes `/app/version.json` (`{"buildId": …}`,
   the Vercel commit SHA) and bakes the same id into the bundle. The portal
   fetches the file (`no-store`) on load, whenever the customer returns to the
   tab and every 15 minutes. If the ids differ, it reloads: straight away on
   load, on return or while the tab is hidden. A mismatch the timer finds while
   the customer is looking waits until they next return, so a reload never
   lands mid-form. Only "different" matters, so a Vercel rollback moves
   clients back too.
3. **No loops.** It reloads at most once per deployed id per tab
   (`sessionStorage`). A missing or unreadable version file never reloads
   anything, and the dev server and tests turn the check off.

## Limits

Neither defence reaches a bundle older than this code. A device as stale as
the December one still needs one fresh load: open `smarterdog.co.uk/book` in
a new tab, or remove and re-add the home-screen icon.

## Tests

- `src/lib/buildFreshness.component.test.tsx`: the rules.
- `e2e/portal-freshness.spec.ts`: a real browser. It installs a whole-site
  worker and checks it is removed while the staff one stays, that an
  out-of-date copy reloads exactly once, and that a current copy never reloads.
