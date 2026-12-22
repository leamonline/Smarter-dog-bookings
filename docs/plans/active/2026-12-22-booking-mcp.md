# Public booking handoff

- Status: Active
- Issue: #1549
- Base: main 2ef1103d
- Last verified: 2026-12-22
- Owners: MCP routes, tools and Node checks
- Dependencies: None
- Related requirements: [FLOW-03](../../product/user-flows.md)
- Related ADRs: None

## Goal

Offer separate customer and staff MCP connections with date links.

## Why

An assistant can narrow a search before the person signs in.

## Current behaviour

The previous local commit in #1549 is absent from main. The public calendar
migration 20260807120000 resolves open days and the daily cap in London time.

## Desired behaviour

Suggest only open days below the cap. Let the authenticated app confirm suitability.

## Scope

Two stateless Streamable HTTP routes, synthetic tests and setup guidance.

## Non-goals

No private reads, booking commands or hosted activation.

## Relevant code

See website/src/hooks/useOpenDays.js, src/CustomerApp.jsx, the BookingWizard
component and src/hooks/useWeekNav.ts.

## Architecture

Use the MCP SDK per request and fixed application links.

## Data/database changes

None. Read get_public_open_days with public credentials.

## API changes

Independently gate /api/mcp/customer and /api/mcp/staff.

## UI changes

Reuse the wizard, dashboard and diary unchanged.

## Security/privacy considerations

Both endpoints are public when enabled. Accept only date filters and never
forward caller credentials or upstream errors.

## Dependencies

MCP SDK and Zod.

## Risks

The cap can change. Include the limitation in every date result.

## Migration/rollout

Separate owner decision for hosted enablement. Disable either flag to roll back.

## Implementation sequence

Register tools, mount routes, exercise with an SDK client, document configuration.

## Testing

Use synthetic HTTP responses for success, rejection, malformed data and outages.
Check tool isolation and both switches. Run repository checks and combined build.

## Observability

Use HTTP status and tool errors. Avoid request body logs.

## Documentation updates

Record setup and verification below.

## Definition of done

Both SDK connections return only public suggestions and the appropriate links.
A failed calendar must never produce a suggestion.

## Open questions

The intended client and hosted rollout remain separate decisions.

## Connection guide

Run `npm ci` and `npm run dev:mcp`. Add either URL as a Streamable HTTP
connection in an MCP client. No authentication is needed to list or call tools.

| Connection | Local URL | Tools |
| --- | --- | --- |
| Customer | `http://127.0.0.1:3333/api/mcp/customer` | `suggest_grooming_days`, `manage_bookings` |
| Staff | `http://127.0.0.1:3333/api/mcp/staff` | `suggest_grooming_days`, `open_staff_diary` |

Call `suggest_grooming_days` with `{}` or an inclusive ISO `from` date and
a `limit` of 1–14 (default 5). The fixture should suggest 2099-06-01 and
omit the full day on 2099-06-02. Inspect the links as text during testing.
They point to the real portal. Run `npm test -- mcp/booking.test.ts` for
automated loopback checks.

Customer date links open `/book/new?date=YYYY-MM-DD`. The existing wizard
gives a saved draft priority. Use `manage_bookings` with `{}` for the dashboard.
Staff can pass any valid ISO `date` to `open_staff_diary`, including full days.
Neither connection grants staff privileges. The app requires sign-in and
applies the usual booking checks. No tool holds a slot or changes a booking.

## Follow-up

The [customer-confirmed booking journey](2026-12-22-chatgpt-booking-journey.md)
extends this public contract under issue #1588. The original handoff remains
the baseline; authentication and hosted changes are separately gated.

## Hosted operation

Only after separate approval, configure the chosen Vercel function with
`MCP_CUSTOMER_ENABLED=true` or `MCP_STAFF_ENABLED=true` and the existing
`VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (legacy fallback
`VITE_SUPABASE_ANON_KEY`). Never supply a service key. Use the corresponding
path on `https://smarterdog.co.uk`. Unset the relevant flag and redeploy to
disable it. Disabled, preview and offline routes return 404.

Clients POST JSON-RPC without a browser Origin or with the canonical site
origin. Other origins receive 403. Stateless connections use JSON replies
and return 405 for standalone GET streams. Calendar errors are reported as
tool failures. An empty selection only describes the published window
(today through 180 days ahead in Europe/London).
