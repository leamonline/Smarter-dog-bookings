# Customer-confirmed ChatGPT booking journey

- Status: Active (public milestone); later milestones proposed, gated
- Issue: [#1588](https://github.com/leamonline/Smarter-dog-bookings/issues/1588)
- Base: main at 7a3d427e38b74adc5a27b20b31c4350bfca3bf72
- Last verified: 2026-12-22
- Owners: MCP public tools, protocol tests, documentation
- Dependencies: #1549 (complete); later milestones require auth design and exact-target approval
- Related requirements: [FLOW-03](../../product/user-flows.md#flow-03--a-channel-checks-capacity-and-commits)
- Related ADRs: None for public milestone; auth ADR required before second milestone

## Goal

Improve the existing public MCP handoff without promising an appointment. In later
separately reviewed slices, enable customer-owned reads and explicitly confirmed
booking actions on the same server.

## Why

The ChatGPT customer connector responded successfully in the #1549 host smoke
test. Public facts and structured day results support a richer interface without
expanding the data boundary.

## Current behaviour

`mcp/booking.ts` calls `get_public_open_days()` using public credentials only.
It returns text suggestions and fixed portal links, with independent customer
and staff switches. The public calendar reports dates, open status and daily cap
status only. The existing `get_public_salon_facts()` migration
`20260803120000_get_public_salon_facts_rpc.sql` explicitly excludes pricing,
services, booking settings and deposit details. The marketing website publishes
services at /services.

## Desired behaviour

Retain existing text/link compatibility. Add a bounded inclusive end date,
structured date suggestions (including an explicit day-only limitation), and a
customer-only salon-information tool containing curated public contact details,
weekly reference hours and fixed services/portal links. Unavailable or malformed
upstream results fail closed; missing hours do not imply closure. Pricing is
not quoted: direct customers to the published service page.

## Scope

`mcp/booking.ts`, the focused tests, synthetic loopback script and documentation.
Use only the existing two public RPCs. No new staff capability or new data
projection; shared suggestion output may be structured on both existing routes.

## Non-goals

Private customer data, new grants, migrations, credentials, deployment, policy
changes, payment handling, notifications or activation of dormant visit commands.
Do not reproduce pricing from staff settings or infer actual slots from open days.
No autonomous AI booking.

## Relevant code

- [MCP server](../../../mcp/booking.ts), [protocol tests](../../../mcp/booking.test.ts)
- [Public facts RPC](../../../supabase/migrations/20260803120000_get_public_salon_facts_rpc.sql)
- [Public calendar RPC](../../../supabase/migrations/20260807120000_public_availability_calendar.sql)
- [Website facts hook](../../../website/src/hooks/useSalonFacts.js)
- [Website services](../../../website/src/constants/servicesData.js)
- [Original handoff](2026-12-22-booking-mcp.md)

## Architecture

Existing stateless MCP routes, fixed application URLs, strict input schema,
curated and validated output, same public key and HTTPS transport. The server
does not forward caller credentials. No new database authority or duplicated
capacity logic. Future authentication must establish token audience, expiry,
revocation and customer ownership; write requests must use the current
authorised customer RPCs and database gates with one explicit confirmation.

## Data/database changes

None for the public milestone. Future grants/projections must be separately reviewed.

## API changes

- `suggest_grooming_days`: optional inclusive `to`, retain `from` and
  `limit` (1–14), reject reversed ranges, preserve text and fixed links;
  structured output includes status, timezone, published window, dated links
  and availability caveat. Sort chronologically, reject duplicate dates.
- `manage_bookings`: retain its exact text and add a structured sign-in link.
- `get_salon_information` (customer only): curated name, WhatsApp contact,
  email, address, published weekly hours (unknown if absent), services and
  booking links, and notices. No price or booking availability claim.
- Staff remains separate, with `open_staff_diary` and date suggestions only.

## UI changes

No embedded App resource in this slice. Existing chat text and links still work;
structured results prepare for the later accessible mobile-first booking UI.

## Security/privacy considerations

Only allowlisted public fields are output, including allowlisted weekdays and
known opening-hour fields. Never include raw settings, input-dependent URLs,
customer or slot data, unknown fields, upstream errors, credentials or private
booking details. Do not infer missing facts. Treat public weekly hours as
reference information; use the date calendar for potential grooming days.

## Dependencies

Existing SDK, Zod, deployed public RPC contracts (source checked; no hosted
inspection in this slice). No new packages.

## Risks

Misreading day-level data as a slot, stale price/hours, malformed upstream data,
or unintended data exposure. Mitigate with explicit caveats, published links,
schema and sanitisation tests, and unchanged authentication/feature switches.
The existing management URL must remain /book, not /book/.

## Migration/rollout

No migration. Local synthetic tests only. Branch and draft PR for review;
merge/deployment requires separate approval. Existing route-disable switches
and Vercel rollback remain available. Hosted staging is not authorised until
the exact project and synthetic fixture scope are verified and approved.

## Implementation sequence

1. Extend public result contracts and range filter, add curated customer facts.
2. Update loopback fixtures and focused protocol tests; run applicable checks.
3. Hand over public milestone for review and release decision.
4. Draft authentication ADR and threat model before authenticated tools;
   prove ownership, RLS, session isolation, revocation and staging-only access.
5. Add customer-owned read-only offers, then explicit customer-confirmed writes
   with atomicity and replay/reconciliation checks, and finally the MCP App UI.
   Each of 4–5 gets its own scope, security review, tests and release gate.

## Testing

Synthetic SDK loopback: tool isolation, range/limit validation, chronological
results, no matches vs upstream failure, output schema/text parity, malformed
and overbroad facts, missing published hours, and unchanged portal links and
feature switches. Run repository docs, lint, typecheck, migration checks, tests
and combined build as available; report gaps exactly.

## Observability

Tool status and safe, generic errors only; no new customer-data logs. Capture
test results and exact candidate SHA in the issue/PR.

## Documentation updates

Update this plan, the original handoff's follow-up link and changelog; link
issue and plan from the review. Document the public tool contract here.

## Definition of done

Synthetic contract tests pass, tool schemas and links remain backwards
compatible, no broadened permissions, validation evidence recorded, reviewable
source prepared. No claim of hosted deployment until separately verified.

## Open questions

Before authenticated work: approve auth architecture, exact staging project and
synthetic fixtures; define scoped customer pilot and review payment handoff,
idempotency and waitlist prerequisites. No policy change is implied.

## Authentication design discovery (proposal, not accepted ADR)

The existing portal authenticates by password/phone verification and links a
customer via `link_customer_to_human()`; existing booking commands derive the
human from `auth.uid()` and enforce approval, ownership and booking policy.
A staff account may have much wider grants through `is_staff()`. Neither
identity nor authority may be taken from a tool argument.

The candidate is reuse of Supabase Auth as the OAuth issuer, subject to a
specific compatibility and security proof. The OpenAI
[plugin authentication requirements](https://developers.openai.com/plugins/build/auth)
require a resource-bound token, discovery metadata, exact callback registration,
PKCE and verification of issuer, audience/resource, expiry and scopes. The
[Supabase MCP guide](https://supabase.com/docs/guides/auth/oauth-server/mcp-authentication)
supports existing user identities. Its
[token security guide](https://supabase.com/docs/guides/auth/oauth-server/token-security)
makes clear that ordinary OIDC scopes do not restrict database access and that
OAuth access tokens can exercise existing RLS policies. Do not simply accept
any valid Supabase JWT at the MCP route or treat a requested scope as a data
permission. Do not enable dynamic registration or hosted OAuth until reviewed.

**Gate before selecting an architecture:** prove the particular issuer can bind
the token to the exact MCP resource and that an OAuth token cannot call unrelated
Supabase table, RPC, storage or Edge APIs with a user's ordinary website
privileges. Evaluate client-specific deny-by-default policies including
SECURITY DEFINER function checks and staff isolation; if that boundary cannot be
proved, use a separate resource-bound authorisation broker with server-held,
customer-scoped downstream authority (requires its own ADR, token/session
storage and revocation design), or retain portal handoff. Do not use a service
role to bypass ownership or expose a broad database token to ChatGPT.

Candidate negative controls on synthetic accounts:

- Unlinked/pending customers, staff login, wrong issuer/project/resource/client,
  expired/revoked consent, wrong scope, direct REST/RPC/storage/Edge access
  unrelated to the approved feature, replay and cross-customer identifiers all
  fail closed. Verify regular website and iPhone sessions stay unaffected.
- The consent screen explains the minimum returned dog and appointment fields,
  separates read from write approval, and offers revocation. Credentials/OTPs
  remain on the trusted sign-in surface, never in tool inputs or logs.
- No write tool or deposit handling exists in the first authenticated slice.
  Reads expose only the signed-in customer's minimum necessary information.
  Booking actions subsequently require fresh eligibility, per-action explicit
  confirmation and idempotent/reconciled outcomes.

No hosted issuer, OAuth application, database policy or customer session was
inspected or changed during this design discovery.

## Checkpoint

- 2026-12-22: public milestone implemented in the branch
  `codex/1588-public-mcp-tools` from base 7a3d427e.
- Synthetic MCP tests: 12 passed; separate SDK smoke tested both loopback
  tool lists, structured suggestions, public facts and staff diary link.
- Full Vitest: 620 files / 6,827 tests passed. The corrected test-only
  TypeScript assertions were re-run in the focused tests.
- Repository docs, migration checks, lint (warnings, no errors), and
  combined website/app build passed. Browser-dependent icon render proof
  was skipped because Chromium was not available.
- Next: prepare the public milestone for code review; then perform the
  separate authentication design and exact-target staging approval before
  any hosted change. No merged/deployed/enabled claim is made for this branch.
