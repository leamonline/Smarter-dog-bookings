# Staging ChatGPT authenticated booking integration

Status: Active
Issue: #1588
Base: main at 7a3d427e38b74adc5a27b20b31c4350bfca3bf72 (merged with main at 8eef3a9 via 2bbfe64; out-of-order ledger exceptions recorded in 41e3ff0)
Last verified: 2026-12-25
Owners: mcp/, api/, vercel.json, supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql, supabase/migrations/20261223134500_mcp_customer_context_unassigned_grant.sql, supabase/migrations/20261223160000_mcp_oauth_default_deny.sql, supabase/tests/294_mcp_oauth_isolation.test.sql, supabase/tests/297_mcp_oauth_default_deny.test.sql, supabase/migration-ledger-exceptions.json, docs/migrations.md, scripts/verify-mcp-concurrency.sh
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

### Staging rollout and verification progress (23–25 December 2026)

- **Staging database migrations (`btjnxvgkpdbfrrqxvkfj`):** All three MCP migrations are applied and ledger-verified on staging via `staging-apply-migrations` (`20261222180000_mcp_oauth_isolation_and_confirmations.sql` run `51172977984`, `20261223134500_mcp_customer_context_unassigned_grant.sql` run `51354162803`, and `20261223160000_mcp_oauth_default_deny.sql` run `51415200763`), with receipts recorded in [`docs/migrations.md`](../../migrations.md) and `outOfOrder` entries recorded in `supabase/migration-ledger-exceptions.json` after `#1537`'s `20261224100000_square_terminal_staff_check.sql` (`41e3ff0`). Production (`nlzhllhkigmsvrzduefz`) remains untouched.
- **Staging hosting and salon configuration:** `smarterdog-booking-staging` (`https://staging.smarterdog.co.uk`) is configured with non-secret staging environment variables and currently serves deployment `dpl_BR8nusMgzym7RSxGVor5Dk3LkwLh` (`819d16d`, with rollback deployments `dpl_54R9RNyKQYAy1FchTfkvdJfAZF7m` and `dpl_6JMKqyPep7D51zoCQBoAVqkwQqmS` preserved). Staging salon details, Monday–Wednesday `08:30–15:00` opening hours (Thursday–Sunday closed), and Christmas closure (closed 23 December 2026 to 3 January 2027 inclusive, reopening Monday 4 January 2027) were applied with a pre-change rollback snapshot saved outside the repository.
- **Live HTTPS end-to-end tool and isolation verification (`dc0265d`):** All 15 customer MCP tools and PostgreSQL isolation checks passed live over `https://staging.smarterdog.co.uk/api/mcp/customer` using real Supabase OAuth 2.1 PKCE tokens (`client_id: 7a793efc-61af-4c6b-87e0-c3f3a8d05e05`) and synthetic Accounts A (2 dogs) and B (1 dog), with outbound communications and payments suppressed and synthetic test bookings cleaned up. Two findings from that run — Supabase Auth `POST /auth/v1/logout?scope=local` rejecting OAuth access tokens with `403` (while database revocation succeeded fail-closed) and `mapCustomerSafeError()` mapping `mcp_grant_inactive` to generic `unavailable` — were subsequently resolved in `4e7a38f`.
- **Widget handshake and v2 live verification (`4e7a38f`, `cb547c5`, `819d16d`):** `4e7a38f` refined availability wording, removed the failing `/auth/v1/logout` call from `disconnect_account`, and mapped `mcp_grant_inactive` to `widgetState: "disconnected"` with a reconnect message. `cb547c5` implemented the MCP Apps `2026-01-26` `ui/initialize` handshake, and `819d16d` bumped the canonical widget URI to `ui://smarter-dog/booking-widget-v2.html` (retaining `ui://smarter-dog/booking-widget.html` as a backwards-compatible alias) with bounded handshake retries, capability advertisement, and strictly allowlisted PII-free `mcp_request`/`mcp_error` logging. Live ChatGPT macOS desktop verification on `2026-12-24T11:18–11:20Z` against `dpl_BR8nusMgzym7RSxGVor5Dk3LkwLh` confirmed the inline `review_create` card renders cleanly with auto-height, zero errors, and zero PII in runtime logs.
- **Stage 1 synthetic edge-case & disconnect verification (25 December 2026, `dpl_BR8nusMgzym7RSxGVor5Dk3LkwLh` / `btjnxvgkpdbfrrqxvkfj`):** Executed over live HTTPS against `https://staging.smarterdog.co.uk/api/mcp/customer` using a fresh ES256 OAuth 2.1 PKCE token for synthetic Account B (Account A untouched except 2 temporary conflict-fill rows deleted immediately; Account B password re-randomised post-test; `0` leftover bookings, confirmations, or grants verified; `0` `200` Edge Function invocations; `18/18` Vercel `mcp_request` logs error-free and PII-free):
  - **Expired review (PASS):** Expired confirmation rejected fail-closed (`isError: true`, `widgetState: "expired"`, `0` booking rows written).
  - **Tampered `payload_hash` (PASS):** Rejected fail-closed (`isError: true`, `widgetState: "conflict"`, `0` booking rows written).
  - **Slot conflict / capacity contention (PASS security / UX bug found):** Overbooking blocked fail-closed (`isError: true`, `0` Pickle rows written when `2027-01-18 09:00` was full), but `mapCustomerSafeError()` returned `widgetState: "unavailable"` instead of `"conflict"` because `error.detail || error.code` short-circuits before checking `error.code` (`P0001`). Fix scheduled before production cutover.
  - **Deposit-required customer (DB PASS / UX gap confirmed):** Written DB row had `deposit_required: true`, `deposit_amount: null`, `deposit_due_by` set (~20 hours ahead), `payment: "Due at Pick-up"`, and `notify-booking-confirmed` was not invoked. However, `prepare_booking` omitted `depositNotice` from plain-text `content` (widget `structuredContent` had `"A £10 deposit (£10 per dog) applies to this booking."`), and `confirm_booking` returned plain `"Booking confirmed for 2027-01-18 (1 dog booking(s))."` with `depositRequired: null` and `depositNotice: null`. Fix scheduled before production cutover (computing pounds from `computeDepositSummary` when DB `deposit_amount` is `null`).
  - **Read-only grant enforcement (PASS):** All 5 read tools succeeded under `permission_level: "read"`; `prepare_booking`, `prepare_reschedule`, and `prepare_cancel` all failed closed (`isError: true`, `widgetState: "portal_fallback"`).
  - **`4e7a38f` disconnect & `mcp_grant_inactive` mapping (PASS live):** `disconnect_account` returned `widgetState: "disconnected"` (`revokedGrants: 1`, `isError: false`); follow-up `get_profile` failed closed with `widgetState: "disconnected"` and reconnect copy.
- **Staging-only Meta Muse synthetic test note:** With owner approval, the Meta Muse callback URL (`https://agent.meta.ai/api/hatch/oauth/callback`) was added to staging OAuth client `7a793efc-61af-4c6b-87e0-c3f3a8d05e05` (`HTTP/2 302` redirect to `/oauth/consent` verified; post-OAuth live tool test still pending). Production scope keeps Meta Muse excluded due to Meta's AI-training disclaimer.
- **Hosted CI on PR `#1592` (`41e3ff0`):** `build`, `coverage`, `customer-journeys`, `db-tests`, `auth-core`, `release-tool-tests`, `agent-tests`, `pr-production-smoke`, CodeQL (actions, javascript-typescript, python, swift), `Build - iOS`, and `Vercel` all passed. Only `migrations-applied` fails, as expected until production receives all three MCP migrations together under separate owner approval.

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

Three append-only migrations (receipts in [`docs/migrations.md`](../../migrations.md); listed under `outOfOrder` in `supabase/migration-ledger-exceptions.json` after `20261224100000_square_terminal_staff_check.sql`):

- `20261222180000_mcp_oauth_isolation_and_confirmations.sql`:
  - Updates `public.is_staff()` to return `false` for any JWT bearing `client_id`.
  - Adds private tables `smarter_dog_private.mcp_customer_grants` and `smarter_dog_private.mcp_pending_confirmations` (RLS enabled, all privileges revoked from `public`, `anon`, `authenticated`, `service_role`).
  - Adds `public.mcp_oauth_grant_active(text)` plus `mcp_record_customer_consent`, `mcp_revoke_customer_grant`, `mcp_get_customer_context`, `mcp_prepare_booking_action`, `mcp_confirm_booking_action` (all `SECURITY DEFINER`, pinned `search_path`, revoked from `public`/`anon`, granted only to `authenticated`).
  - Adds `RESTRICTIVE` RLS policies isolating OAuth tokens from unrelated tables and gating `humans`/`dogs`/`bookings` reads on an active grant.
  - Adds `BEFORE INSERT OR UPDATE OR DELETE` trigger `aa_guard_oauth_write` calling `smarter_dog_private.guard_oauth_write()` on customer-writable tables.
- `20261223134500_mcp_customer_context_unassigned_grant.sql` (23 December 2026): fixes `public.mcp_get_customer_context` for direct consent sessions before a grant row is created.
- `20261223160000_mcp_oauth_default_deny.sql` (23 December 2026): review found that OAuth tokens kept owner authority and could call unlisted `SECURITY DEFINER` RPCs. It denies them by default; see [ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md). Covered by pgTAP `supabase/tests/297_mcp_oauth_default_deny.test.sql`. Applied on staging; all three migrations must reach production together (after `#1537`'s Terminal migrations). It registers a pre-request function (`public.mcp_guard_api_request()`) that runs on every Data API request, so check the website, iPhone and staff sign-in straight after applying it. Rollback: `alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';`.
- Verified locally via disposable Docker PostgreSQL (`pgTAP` + two-session concurrency) and hosted CI `db-tests`; staging rollout is complete and production requires separate explicit owner approval.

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
- `smarterdog-booking-staging` is now configured with non-secret staging environment variables and deployed at `dpl_BR8nusMgzym7RSxGVor5Dk3LkwLh` (`819d16d`); earlier deployments `dpl_54R9RNyKQYAy1FchTfkvdJfAZF7m` and `dpl_6JMKqyPep7D51zoCQBoAVqkwQqmS` are preserved for rollback.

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

Resolved on staging (23–25 December 2026):

- **Resolved:** ChatGPT staging callback URL registered on staging OAuth client `7a793efc-61af-4c6b-87e0-c3f3a8d05e05` (with Meta Muse callback URL also added for staging-only synthetic testing).
- **Resolved:** All three MCP migrations (`20261222180000`, `20261223134500`, `20261223160000`) applied and ledger-verified on `btjnxvgkpdbfrrqxvkfj`; staging Auth Site URL and Redirect URLs configured.
- **Resolved:** Synthetic Accounts A and B confirmed with outbound notification suppression and zero payment invocations verified via staging runtime/edge logs.
- **Resolved:** Stage 1 synthetic edge-case and disconnect suite passed over live HTTPS on 25 December 2026 (expired review, tampered payload hash, slot conflict fail-closed, deposit-required DB persistence, read-only grant denial, and `4e7a38f` disconnect/`mcp_grant_inactive` mapping; two UX defects recorded for Stage 2A before production cutover).
- **Resolved:** Owner formally accepted [ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md) (`Status: Accepted`, 25 December 2026) and approved the phased universal MCP production launch plan.
- **Fixed in code, not yet on staging:** the two UX defects above (26 December 2026, requested by the owner, separate PR stacked on `#1592`). A refused confirmation is now explained from the gate's `DETAIL` code. The deposit appears in the review text and, read back from the saved rows, in the booking receipt and widget. Repeat the slot-conflict and deposit-required staging checks after deploying it.

Remaining gates and deferred follow-ups:

- Remaining owner manual staging checks: staging staff web and iPhone sign-in sanity check under `pgrst.db_pre_request = 'public.mcp_guard_api_request'` before production migration apply, optional ChatGPT desktop visual walkthrough beyond `review_create` (`confirm` → `reschedule` → `cancel` → `disconnect`), optional Meta Muse post-OAuth synthetic tool check (staging-only), and parallel OpenAI Platform organisation verification check.
- Separate explicit owner approval naming `nlzhllhkigmsvrzduefz` to apply all three MCP migrations together to production (after `#1537`'s Terminal migrations), verify website, iPhone and staff sign-in immediately afterwards, and authorise merging PR `#1592` dark (keeping `MCP_CUSTOMER_AUTH_ENABLED` unset/off in production until Stage 3).
- Deferred to separate follow-up PRs and branches (outside PR `#1592`):
  1. **Stage 2A (zero DB migrations):** Hybrid static + guarded DCR OAuth (`MCP_OAUTH_CLIENT_IDS`, `MCP_OAUTH_CLIENT_LABELS`, `MCP_OAUTH_ALLOW_DCR`, `MCP_OAUTH_DENIED_CLIENT_IDS`, `MCP_OAUTH_DENIED_REDIRECT_HOSTS` excluding `agent.meta.ai` from production), RFC 8252 loopback redirect support in `safeRedirect()`, platform-neutral consent/tool/widget wording, Stage 1 fixes (`mapCustomerSafeError()` `P0001` conflict mapping and `deposit_required` plain-text/widget notice), `/.well-known/openai-apps-challenge`, UK GDPR `/privacy` and `/terms` updates, and Stage 1 production migration receipts in `docs/migrations.md`.
  2. **Stage 2B (ADR 020 + one consolidated append-only migration):** Granular `read`/`create`/`update`/`cancel` permissions, PII-free `smarter_dog_private.mcp_customer_audit_log`, per-client revocation UI on `/oauth/consent` (linked from `/book`), `mcp_discard_pending_action(uuid)`, and interactive Widget v3 (`ui://smarter-dog/booking-widget-v3.html`) Confirm/Cancel actions with chat fallback.
  3. **Separate later track (ADR 021):** Phased authenticated Staff MCP (`/api/mcp/staff`): read-only v1 behind a separate staff OAuth client and grant ledger while preserving `is_staff() = false` for all OAuth tokens; confirmed operational writes deferred to v2.
