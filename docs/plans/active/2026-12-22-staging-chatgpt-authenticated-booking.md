# Staging ChatGPT authenticated booking integration

Status: Active
Issue: #1588
Base: main at 7a3d427e38b74adc5a27b20b31c4350bfca3bf72
Last verified: 2026-12-22
Owners: mcp/, api/, vercel.json, supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql, supabase/tests/294_mcp_oauth_isolation.test.sql, scripts/verify-mcp-concurrency.sh
Dependencies: Draft PRs #1589, #1590 and #1591 (reviewed independently; not merged)
Related requirements: FLOW-03
Related ADRs: [ADR 001](../../architecture/decisions/001-postgresql-capacity-authority.md), [ADR 002](../../architecture/decisions/002-separate-visit-authority-from-policy-activation.md), [ADR 007](../../architecture/decisions/007-customer-capacity-read-disclosure.md), [ADR 013](../../architecture/decisions/013-allow-late-cancellations-with-customer-history.md), [ADR 015](../../architecture/decisions/015-same-day-cancellation-is-a-no-show.md), [ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md)

## Goal

Deliver a secure, reviewable, end-to-end staging ChatGPT booking integration over HTTPS (`https://staging.smarterdog.co.uk`) where an authenticated synthetic customer can sign in, grant explicit read or write consent, list their dogs, inspect services and prices, check website-matching availability, confirm single- or multi-dog bookings, view upcoming appointments, reschedule or cancel visits, and disconnect their account without leaving ChatGPT.

## Why

The earlier public MCP handoff (`#1549`, `#1586`, `#1587`) returned day-level suggestions and portal links only. Customers could not inspect dog-specific times, prices or bookings, nor complete a confirmed booking or cancellation in ChatGPT. Draft PRs `#1589`, `#1590` and `#1591` proved pieces of the public contract, design boundary and offline command flow, but staging HTTPS was failing TLS negotiation and no database-enforced OAuth isolation or real MCP server integration existed.

## Current behaviour

Verified on 22 December 2026:

- **Phase 1 — Staging HTTPS resolved and verified:**
  - Root cause: `staging.smarterdog.co.uk` was attached to Vercel project `smarterdog-booking-staging` (`prj_HEtaCCLGylmTnHSK5xkF1oW7y8YG`) at `2026-12-22T15:12:29Z`, roughly 2 hours 35 minutes before the Spaceship CNAME record update (SOA `1797961689` = `2026-12-22T17:48:09Z`). Initial automatic certificate issuance backed off, leaving no certificate in `list_certs` while port 443 closed immediately (`SSL_ERROR_SYSCALL` / EOF). Authoritative DNS (`launch1.spaceship.net`, `launch2.spaceship.net`), public resolvers (`1.1.1.1`, `8.8.8.8`, `9.9.9.9`), DNSSEC (`delv` `; fully validated`), CAA (allows `letsencrypt.org`), and Vercel's HTTP-01 ACME responder were all healthy.
  - Fix: issued Let's Encrypt certificate `cert_wsz84LcqA6bLrWEUHmVHs6l9` (`CN=staging.smarterdog.co.uk`, `issuer=Let's Encrypt YE2`, valid `2026-12-22T17:07:22Z` to `2027-03-22T17:07:21Z`, `autoRenew: true`). Zero DNS, apex or production changes.
  - Verification: `openssl s_client` returned `TLSv1.3 / TLS_AES_128_GCM_SHA256 / Verify return code: 0 (ok)`. `https://staging.smarterdog.co.uk/` returns `HTTP/2 200` matching `https://smarterdog-booking-staging.vercel.app/` (`etag: "54b2e6bc630314897188505d043691e8"`, `content-length: 21302`). All four Anycast IPs (`64.29.17.1`, `216.198.79.1`, `64.29.17.65`, `216.198.79.65`) and `/oauth/consent` return `HTTP/2 200`. Production `https://smarterdog.co.uk/` remains untouched (`HTTP/2 200`).
- **Phase 2 — Existing PRs independently verified (Node 24.24.0):**
  - PR `#1589` (`codex/1588-public-mcp-tools` at `33bf2a5`): `npx vitest run mcp/booking.test.ts` passed **12/12** tests.
  - PR `#1590` (`codex/1588-customer-read-pilot` at `a67dc5e`): confirmed single design doc (`docs/plans/active/2026-12-22-mcp-customer-read-pilot.md`).
  - PR `#1591` (`codex/1588-offline-booking-trial` at `23e44ae`): `npm test` passed **39/39** tests, `ui-check.mjs` passed, `parity.mjs` passed **18 website slot comparisons**, `npm run audit` exited `1` fail-closed as designed.
- **Staging Vercel & Supabase discovery:**
  - `smarterdog-booking-staging` has **0** environment variables configured and serves static placeholder files only.
  - `btjnxvgkpdbfrrqxvkfj` public OAuth discovery confirms ES256 JWKS, DCR disabled, no CIMD, no RFC 9207 `iss` parameter, and OIDC scopes only.
  - `supabase/config.toml` still holds `site_url = "https://smarterdoggrooming.co.uk"` (checked-in drift from `https://smarterdog.co.uk`).

## Desired behaviour

When `MCP_CUSTOMER_AUTH_ENABLED=true` on staging with verified `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `MCP_PUBLIC_ORIGIN` and `MCP_OAUTH_CLIENT_ID`:

- `/.well-known/oauth-protected-resource` publishes RFC 9728 metadata pointing at the staging Supabase OAuth server.
- `/oauth/consent` serves a strict-CSP customer sign-in, consent (`read` vs `read + confirmed booking actions`) and disconnect page using Supabase Auth password login (no SMS OTP triggered).
- `/api/mcp/customer` challenges unauthenticated requests with `401` + `WWW-Authenticate`, verifies ES256 JWKS + exact `client_id` + live session status, and exposes customer tools for profile identity, dogs, services/prices, availability parity, upcoming bookings, two-step booking/reschedule/cancel confirmations, account disconnect, and an interactive MCP Apps widget.
- PostgreSQL enforces OAuth isolation through `is_staff()` hardening, `RESTRICTIVE` RLS policies, direct-write guard triggers and `mcp_pending_confirmations` delegating atomically to existing customer booking RPCs.

## Scope

- Proposed ADR 019 and ADR index update.
- Append-only migration `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`, pgTAP suite `supabase/tests/294_mcp_oauth_isolation.test.sql`, local-only concurrency test `scripts/verify-mcp-concurrency.sh` and regenerated `src/supabase/database.types.ts`.
- Authenticated MCP server modules: `mcp/oauth.ts`, `mcp/availability.ts`, `mcp/widget.ts`, `mcp/customerTools.ts`, `mcp/consentPage.ts`, updated `mcp/booking.ts`.
- Serverless routes `api/oauth-protected-resource.ts`, `api/oauth-consent.ts`, and `vercel.json` rewrites.
- Automated unit, protocol, component-parity, consent, widget, pgTAP and concurrency tests.

## Non-goals

- Touching production Vercel, DNS, apex domain, `smarter-dogs-smart-humans`, or production Supabase (`nlzhllhkigmsvrzduefz`).
- Applying migrations or modifying auth settings on hosted staging (`btjnxvgkpdbfrrqxvkfj`) without separate explicit owner approval.
- Merging any PR or deploying to production.
- Activating `previous_day_1500_v1` or altering dormant visit commands.
- Sending live SMS, WhatsApp, email notifications or Square payment requests.

## Relevant code

- `mcp/booking.ts` — public + opt-in authenticated customer MCP handler.
- `api/mcp/customer.ts`, `api/oauth-protected-resource.ts`, `api/oauth-consent.ts`, `vercel.json` — Vercel entry points and routing.
- `src/engine/capacity.ts`, `src/engine/immediateBooking.ts`, `src/engine/slotGrid.ts`, `src/engine/deposits.ts`, `src/engine/bookingRules.ts`, `src/constants/salon.ts` — authoritative client engine modules reused directly.
- `src/components/customer/booking/SlotSelection.tsx`, `ServiceSelection.tsx`, `DogSelection.tsx` — website parity targets.
- `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql`, `20261124200000_same_day_cancellation_is_no_show.sql` — authoritative customer write RPCs wrapped atomically.

## Architecture

See [ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md). Zero `service_role` keys are used in MCP code; every request uses the caller's verified OAuth JWT against PostgreSQL RLS, triggers and `SECURITY DEFINER` wrappers.

## Data/database changes

Single append-only migration `20261222180000_mcp_oauth_isolation_and_confirmations.sql`:

- Updates `public.is_staff()` to return `false` for any JWT bearing `client_id`.
- Adds private tables `smarter_dog_private.mcp_customer_grants` and `smarter_dog_private.mcp_pending_confirmations` (RLS enabled, all privileges revoked from `public`, `anon`, `authenticated`, `service_role`).
- Adds `public.mcp_oauth_grant_active(text)` plus `mcp_record_customer_consent`, `mcp_revoke_customer_grant`, `mcp_get_customer_context`, `mcp_prepare_booking_action`, `mcp_confirm_booking_action` (all `SECURITY DEFINER`, pinned `search_path`, revoked from `public`/`anon`, granted only to `authenticated`).
- Adds `RESTRICTIVE` RLS policies isolating OAuth tokens from unrelated tables and gating `humans`/`dogs`/`bookings` reads on an active grant.
- Adds `BEFORE INSERT OR UPDATE OR DELETE` trigger `aa_guard_oauth_write` calling `smarter_dog_private.guard_oauth_write()` on customer-writable tables.
- Follow-up `20261223160000_mcp_oauth_default_deny.sql` (23 December 2026): review found that OAuth tokens kept owner authority and could call unlisted `SECURITY DEFINER` RPCs. It denies them by default; see ADR 019. It must be on staging before further ChatGPT testing, and all three migrations must reach production together. It registers a pre-request function that runs on every Data API request, so check the website, iPhone and staff sign-in straight after applying it. Rollback: `alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';`.
- Verified locally via disposable Docker PostgreSQL (`pgTAP` + two-session concurrency); staging rollout requires explicit owner approval and forward-fix rollback (disable `MCP_CUSTOMER_AUTH_ENABLED`, revoke grants).

## API changes

- New endpoints (all `404` unless `MCP_CUSTOMER_AUTH_ENABLED=true`):
  - `GET /.well-known/oauth-protected-resource` (and `/:path*`)
  - `GET /oauth/consent`
- Extended endpoint: `POST /api/mcp/customer` (preserves public-only behaviour when `MCP_CUSTOMER_AUTH_ENABLED !== "true"`; enforces OAuth 2.1 Bearer auth + exposes 12 customer tools + `ui://smarter-dog/booking-widget-v2.html`, retaining `ui://smarter-dog/booking-widget.html` as a backwards-compatible alias, when enabled).

## UI changes

- Self-contained `/oauth/consent` sign-in, consent (`read` vs `write`) and disconnect page (UK English, strict CSP, no third-party scripts).
- Self-contained MCP Apps booking widget (`ui://smarter-dog/booking-widget-v2.html`, with `ui://smarter-dog/booking-widget.html` retained as a backwards-compatible alias) covering `loading`, `empty`, `unavailable`, `expired`, `conflict`, `review_create`, `review_reschedule`, `review_cancel`, `booked`, `rescheduled`, `cancelled`, `disconnected` and `portal_fallback` states.

## Security/privacy considerations

- Zero credentials or secrets in source, logs, tool responses or screenshots.
- Strict ES256 JWKS verification, pinned `client_id`, exact `iss`/`aud`, live session check via `/auth/v1/user`.
- Cross-customer access blocked by PostgreSQL RLS and RPC ownership checks (`auth.uid()`).
- Staff tokens blocked via `is_staff()` hardening and explicit `staff_profiles` checks.
- OAuth tokens cannot self-grant, escalate scope, read `salon_config` directly, or mutate bookings outside `mcp_confirm_booking_action`.
- Generic sanitised tool errors with portal fallback links.

## Dependencies

Zero new npm dependencies (uses Node 24 built-in `node:crypto`, existing `@modelcontextprotocol/sdk`, `zod` and `src/engine/*`).

## Risks

- Supabase OAuth lacks RFC 9207 `iss` responses and RFC 8707 `resource` indicators; mitigated by manual client registration with exact callback URL and pinned `MCP_OAUTH_CLIENT_ID` enforcement in both MCP and PostgreSQL.
- `smarterdog-booking-staging` currently has zero env vars configured; do not replace the working HTTPS staging deployment `dpl_C9EwfDv1ocfiNYJmghVSUci5JXET` until staging env vars and migration approval are complete.

## Migration/rollout

1. Review draft PR, ADR 019 and local test evidence.
2. Owner approves applying `20261222180000_mcp_oauth_isolation_and_confirmations.sql` to staging (`btjnxvgkpdbfrrqxvkfj`) via the staging workflow/target guard.
3. Owner configures staging Supabase Auth Site URL (`https://staging.smarterdog.co.uk`), redirect URL (`https://staging.smarterdog.co.uk/oauth/consent`), registers the ChatGPT staging OAuth client with exact callback URL from ChatGPT's connector UI, and ensures synthetic accounts A (2 dogs) & B (1 dog) exist with no real customer phone/email or notification delivery.
4. Owner supplies non-secret staging env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `MCP_PUBLIC_ORIGIN`, `MCP_OAUTH_CLIENT_ID`, `MCP_CUSTOMER_ENABLED=true`, `MCP_CUSTOMER_AUTH_ENABLED=true`) to `smarterdog-booking-staging` and deploys the branch.
5. Run live staging ChatGPT connector smoke tests (OAuth sign-in, widget rendering, availability parity, create/reschedule/cancel, disconnect).
6. Rollback: unset `MCP_CUSTOMER_AUTH_ENABLED` (returns `404` immediately), run `mcp_revoke_customer_grant` for test accounts, or disable the OAuth client in Supabase staging.

## Implementation sequence

1. Author ADR 019 and this plan.
2. Add migration `20261222180000_mcp_oauth_isolation_and_confirmations.sql`.
3. Add pgTAP `294_mcp_oauth_isolation.test.sql` and local concurrency script `scripts/verify-mcp-concurrency.sh`; run against local disposable Docker PostgreSQL and regenerate `database.types.ts`.
4. Implement `mcp/oauth.ts`, `mcp/availability.ts`, `mcp/widget.ts`, `mcp/customerTools.ts`, `mcp/consentPage.ts`, update `mcp/booking.ts`, add `api/oauth-*.ts` and `vercel.json` rewrites.
5. Add unit, protocol, component-parity, consent and widget tests; run full repository validation bar.
6. Push branch and open draft PR for review.

## Testing

- Local pgTAP (`294_mcp_oauth_isolation.test.sql`) covering website/staff non-regression, staff OAuth lockout, ungranted denial, read-only vs write grants, cross-customer denial, direct RPC write denial, 2-dog create/reschedule/cancel atomicity, idempotent replay, tampered/expired confirmations, ADR 015 same-day no-show + 2nd-no-show deposit trigger, and immediate revocation.
- Local two-session PostgreSQL concurrency (`scripts/verify-mcp-concurrency.sh` and `npm run test:db:capacity-concurrency`).
- Vitest suites: `mcp/booking.test.ts`, `mcp/oauth.test.ts`, `mcp/oauthAllowlist.test.ts`, `mcp/customerTools.test.ts`, `mcp/availabilityParity.test.ts`, `mcp/consentPage.test.ts`, `mcp/widget.test.ts`, `mcp/vercelRuntime.test.ts`, plus full `npm run test`, `npm run check:docs`, `npm run lint`, `npm run typecheck`, `npm run check:migrations`, `npm run build` and `npm run build:combined`.

## Observability

Structured safe status/error responses only; zero PII, tokens, OTPs or booking payloads logged.

## Documentation updates

ADR 019, ADR index, and this active plan.

## Definition of done

- Local milestone complete: all code, ADR, migration, pgTAP, concurrency, parity, security tests and full repository validation bar green, pushed as a draft PR referencing `#1588`.
- Hosted staging milestone (requires owner approval): migration applied to `btjnxvgkpdbfrrqxvkfj`, OAuth client registered, staging env vars set and deployed to `https://staging.smarterdog.co.uk`, and live ChatGPT end-to-end sign-in/widget/booking/reschedule/cancel/disconnect verified with synthetic accounts.

## Open questions

- Exact ChatGPT per-connection callback URL (`https://chatgpt.com/connector/oauth/{callback_id}`) generated when the staging connector is created in ChatGPT.
- Owner approval for applying migration `20261222180000` and updating staging Auth Site URL / OAuth client registration on `btjnxvgkpdbfrrqxvkfj`.
- Confirmation of synthetic staging accounts and outbound notification suppression on `btjnxvgkpdbfrrqxvkfj`.
- Formal owner acceptance of ADR 019 before any production consideration.
