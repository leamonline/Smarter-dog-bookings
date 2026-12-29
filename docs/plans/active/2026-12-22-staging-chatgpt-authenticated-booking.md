# Staging ChatGPT authenticated booking integration

Status: Active
Issue: #1588
Base: origin/main at f73b7053 (merged Stage 1 PR #1592 at 3b624669, PR #1618 at 3c17d882, PR #1637 at cd7838df, and PR #1661 at f73b7053)
Last verified: 2026-12-29
Owners: mcp/, api/, vercel.json, website/src/components/pages/, supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql, supabase/migrations/20261223134500_mcp_customer_context_unassigned_grant.sql, supabase/migrations/20261223160000_mcp_oauth_default_deny.sql, supabase/tests/294_mcp_oauth_isolation.test.sql, supabase/tests/297_mcp_oauth_default_deny.test.sql, supabase/migration-ledger-exceptions.json, docs/migrations.md, scripts/verify-mcp-concurrency.sh
Dependencies: Stage 1 PR #1592 & PR #1618 (merged); Stage 1 production DB apply (applied 27 Dec 2026, run `52114530832`); Owner Decision 10 on PR #1637 & Issue #1644 (read-only customer MCP release scope); open PR #1626 (`savedDepositNotice` boundary in `mcp/customerTools.ts`)
Related requirements: FLOW-03
Related ADRs: [ADR 001](../../architecture/decisions/001-postgresql-capacity-authority.md), [ADR 002](../../architecture/decisions/002-separate-visit-authority-from-policy-activation.md), [ADR 006](../../architecture/decisions/006-manual-target-verified-database-rollout.md), [ADR 007](../../architecture/decisions/007-customer-capacity-read-disclosure.md), [ADR 009](../../architecture/decisions/009-independent-applications-in-one-repository.md), [ADR 013](../../architecture/decisions/013-allow-late-cancellations-with-customer-history.md), [ADR 015](../../architecture/decisions/015-same-day-cancellation-is-a-no-show.md), [ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md), [ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md) (Deferred)

## Goal

Historically, Stage 1 proved an end-to-end staging ChatGPT booking integration over HTTPS (`https://staging.smarterdog.co.uk`) with synthetic accounts. Under **Owner Decision 10** (28 December 2026, PR `#1637` / [Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644)), the current release scope is narrowed to **read-only** customer MCP access: public services, prices, opening hours, and availability, plus verified personal reads of a customer's own dogs and upcoming appointments — with no MCP bookings, reschedules, cancellations, payments, or profile edits.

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

### Stage 1 merged baseline and Stage 2A / Stage 2B status (28 December 2026, `origin/main@de8de6a2`)

- **Merged Stage 1 baseline:**
  - PR `#1592` (`3b624669`) merged the Stage 1 authenticated customer MCP server (`mcp/*`, `api/oauth-*.ts`, `vercel.json`, [ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md), and the three MCP migrations).
  - PR `#1618` (`3c17d882`) landed the two Stage 1 UX fixes in `mcp/customerTools.ts` and `mcp/customerTools.test.ts`: `mapCustomerSafeError()` inspects `${error.code ?? ""} ${error.detail ?? ""}` so PostgreSQL `P0001` gate `DETAIL` codes map accurately (`"conflict"` vs `"portal_fallback"` vs `"unavailable"`) without leaking raw DB text, and `prepare_booking` / `confirm_booking` surface `depositNotice` in both plain-text `content` and `structuredContent` (reading back saved `bookings` rows via `savedDepositNotice(...)`).
- **Stage 1 production migrations applied (`nlzhllhkigmsvrzduefz`):** All three Stage 1 MCP migrations (`20261222180000_mcp_oauth_isolation_and_confirmations.sql`, `20261223134500_mcp_customer_context_unassigned_grant.sql`, `20261223160000_mcp_oauth_default_deny.sql`) are applied and ledger-verified on both **staging (`btjnxvgkpdbfrrqxvkfj`)** and **production (`nlzhllhkigmsvrzduefz`)** (`production-apply-migrations` run `52114530832`, 27 December 2026 at `13:20:26Z`, from `ed6c1996a21838b24b8abe1450dac1a629c16e2f`; `Migration Drift` run `52247566274`, 28 December 2026; receipts recorded in [`docs/migrations.md`](../../migrations.md)). No new migrations are added in Stage 2A so PR `#1636` remains a zero-migration release.
- **Open PR `#1626` boundary:** PR `#1626` modifies `savedDepositNotice` in `mcp/customerTools.ts`; Stage 2A leaves `savedDepositNotice` untouched to avoid merge conflicts.
- **Owner Decision 10 & Issue `#1644` (28 December 2026):** On PR `#1637` (`issuecomment-8165579986`) and [Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644), the owner narrowed customer MCP access for this release to **read-only** (public salon services, prices, opening hours, and availability, plus verified personal reads of own dogs and appointments; no bookings, reschedules, cancellations, payments, or profile edits).
- **Stage 2A local implementation (on branch `feat/1588-mcp-stage-2a-adr-020`, PR `#1636`, zero DB migrations):** Delivers multi-client + guarded DCR OAuth policy (`mcp/oauth.ts`), `/.well-known/openai-apps-challenge` (`api/openai-apps-challenge.ts` + `vercel.json`), read-only `/oauth/consent` (`p_permission_level: "read"` only) with RFC 8252 loopback redirects & denied redirect host/client enforcement & static CSP hash preservation (`mcp/consentPage.ts`), platform-neutral UK English copy across consent/tools/widget (`mcp/consentPage.ts`, `mcp/customerTools.ts`, `mcp/widget.ts`), and read-only UK GDPR `/privacy` & `/terms` updates (`website/src/components/pages/PrivacyPolicyPage.jsx`, `TermsPage.jsx`). Removing existing Stage 1 write tools (`prepare_*`/`confirm_*`) from `mcp/customerTools.ts` is explicitly left to Issue `#1644` (avoiding overlap with open PR `#1626`'s `savedDepositNotice` changes), and `MCP_CUSTOMER_AUTH_ENABLED` stays off until `#1644` lands.
- **Stage 2B design specification:** Specified in [ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md) (`Status: Deferred`, 28 December 2026 — write grants, `discard_pending_action`, and Widget v3 Confirm write buttons are out of scope for this release under Decision 10 / `#1644`).

## Desired behaviour

When `MCP_CUSTOMER_AUTH_ENABLED=true` on staging with verified `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `MCP_PUBLIC_ORIGIN` and `MCP_OAUTH_CLIENT_ID`:

- `/.well-known/oauth-protected-resource` publishes RFC 9728 metadata pointing at the staging Supabase OAuth server.
- `/oauth/consent` serves a strict-CSP customer sign-in, read-only consent (`Allow read-only access` -> `p_permission_level: "read"` only), and disconnect page using Supabase Auth password login (no SMS OTP triggered).
- `/api/mcp/customer` challenges unauthenticated requests with `401` + `WWW-Authenticate` and verifies ES256 JWKS + exact `client_id` + live session status. While Stage 1's 6 write tools (`prepare_*`/`confirm_*`) remain registered in `mcp/customerTools.ts` and `ALLOWED_TOOL_NAMES`, `MCP_CUSTOMER_AUTH_ENABLED` stays off; [Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644) must remove those write tools before activation.
- PostgreSQL enforces OAuth isolation through `is_staff()` / `is_owner()` / `get_my_role()` hardening, `RESTRICTIVE` RLS policies, direct-write guard triggers, and `mcp_guard_api_request()`. Server-side `'write'` grant recording in `mcp_record_customer_consent()` and the PostgREST `/rpc/mcp_prepare_booking_action` + `/rpc/mcp_confirm_booking_action` allowlist entries must also be closed in [Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644) before enabling `MCP_CUSTOMER_AUTH_ENABLED`.

## Scope

### Stage 1 (merged on `origin/main` via `#1592` + `#1618`)

- Accepted [ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md) and ADR index update.
- Append-only migrations `20261222180000_mcp_oauth_isolation_and_confirmations.sql`, `20261223134500_mcp_customer_context_unassigned_grant.sql`, and `20261223160000_mcp_oauth_default_deny.sql`, pgTAP suites `294_mcp_oauth_isolation.test.sql` and `297_mcp_oauth_default_deny.test.sql`, local concurrency script `scripts/verify-mcp-concurrency.sh`, and `src/supabase/database.types.ts`.
- Authenticated MCP server modules (`mcp/oauth.ts`, `mcp/availability.ts`, `mcp/widget.ts`, `mcp/customerTools.ts`, `mcp/consentPage.ts`, `mcp/booking.ts`), `api/oauth-*.ts`, `vercel.json`, and Stage 1 UX fixes (`#1618`).

### Stage 2A (local implementation on `feat/1588-mcp-stage-2a-adr-020`, zero DB migrations)

- **Multi-client + guarded DCR OAuth & OpenAI challenge (`mcp/oauth.ts`, `api/openai-apps-challenge.ts`, `vercel.json`):**
  - `resolveOAuthPolicy()` & `resolveClientLabel()` supporting backwards-compatible `MCP_OAUTH_CLIENT_ID`, multi-client `MCP_OAUTH_CLIENT_IDS`, prototype-safe `MCP_OAUTH_CLIENT_LABELS`, explicit `MCP_OAUTH_ALLOW_DCR=true` opt-in (default `false`), precedence-enforced `MCP_OAUTH_DENIED_CLIENT_IDS`, and `MCP_OAUTH_DENIED_REDIRECT_HOSTS`.
  - `openAiAppsChallengeHandler()` mounted at `/.well-known/openai-apps-challenge` -> `/api/openai-apps-challenge`, returning `200 text/plain; charset=utf-8` with the trimmed `OPENAI_APPS_CHALLENGE_TOKEN` on `GET`/`HEAD` (`405` otherwise) and failing closed (`404`) when unset/blank, on `VERCEL_ENV === "preview"`, or when `VITE_FORCE_OFFLINE === "1"`.
- **Hybrid consent flow & security hardening (`mcp/consentPage.ts`):**
  - Pass dynamic policy via escaped `data-*` attributes on `#app` so `CONSENT_SCRIPT` and its SHA-256 CSP hash remain invariant across environments.
  - Enforce `validateRedirectUrl()` upfront (before rendering Allow buttons) and in `safeRedirect()`: permit `https:` and RFC 8252 §7.3 loopback `http:` (`127.0.0.1`, `localhost`, `[::1]`, `::1`), reject embedded credentials, other `http:` hosts, `javascript:`/`data:`, and any host matching `MCP_OAUTH_DENIED_REDIRECT_HOSTS` (e.g. `agent.meta.ai`).
  - Reject `deniedClientIds` unconditionally; fail closed when `!allowDcr` and `allowedClientIds` is empty or `authClientId` is unlisted; avoid falling back to `allowedClientIds[0]` under DCR or multi-client configs; revoke all grants (`{ p_client_id: null }`) on `/oauth/consent` disconnect and check `res.ok` before claiming disconnection.
  - Use platform-neutral UK English copy, read-only consent only (`Allow read-only access` -> `p_permission_level: "read"`, write button removed per Decision 10 / `#1644`), and `resolveClientLabel` priority (`clientLabels` -> `details.client?.name` -> `"Connected AI assistant"`).
- **Platform-neutral customer tool & widget wording (`mcp/customerTools.ts`, `mcp/widget.ts`):**
  - Replace hardcoded `"ChatGPT"` strings with `"AI assistant"` / `"your AI assistant"` while preserving all tool names, `_meta["openai/profile"]`, `_meta["openai/outputTemplate"]`, `window.openai` compatibility hooks, and leaving `savedDepositNotice` untouched (PR `#1626` boundary). Removal of Stage 1 write tools (`prepare_*`/`confirm_*`) is owned by Issue `#1644`.
- **UK GDPR `/privacy` & `/terms` updates (`website/`):**
  - `website/src/components/pages/PrivacyPolicyPage.jsx`: update `Last updated` to `December 2026` and disclose optional read-only AI assistant account linking, exclusions, external provider processing, immediate revocation, and log/grant retention without putting the WhatsApp phone number in prose.
  - `website/src/components/pages/TermsPage.jsx`: add section 13 `"Optional AI Assistant Access"` (read-only boundary, non-holding availability views, standard booking portal/policies, anytime disconnect) while preserving `"Cancellations & No-Shows"` verbatim ([ADR 015](../../architecture/decisions/015-same-day-cancellation-is-a-no-show.md)).

#### Stage 2A environment variable matrix & rollback switches

| Variable | Default / Fail-Closed Behaviour | Stage 2A Purpose & Rollback |
|---|---|---|
| `MCP_CUSTOMER_AUTH_ENABLED` | Unset / !== `"true"` -> `404` on `/oauth/consent`, `/.well-known/oauth-protected-resource`, and gated MCP tools | Master kill switch for authenticated customer MCP |
| `MCP_OAUTH_CLIENT_ID` | Optional single client ID | Backwards-compatible static allowlist entry |
| `MCP_OAUTH_CLIENT_IDS` | Optional comma-separated IDs | Multi-client static allowlist (e.g. ChatGPT + Claude) |
| `MCP_OAUTH_CLIENT_LABELS` | `{}` on unset/malformed JSON | Safe `client_id -> display label` map (max 80 chars, prototype-safe) |
| `MCP_OAUTH_ALLOW_DCR` | `false` unless exactly `"true"` | Guarded DCR opt-in; unset/false reverts immediately to static allowlist |
| `MCP_OAUTH_DENIED_CLIENT_IDS` | Empty | Emergency per-client block overriding allowlist and DCR |
| `MCP_OAUTH_DENIED_REDIRECT_HOSTS` | Empty | Host/subdomain blocklist (e.g. `agent.meta.ai` in production) |
| `OPENAI_APPS_CHALLENGE_TOKEN` | Unset/blank -> `404` | OpenAI Platform domain verification token (`/.well-known/openai-apps-challenge`) |
| `VERCEL_ENV` / `VITE_FORCE_OFFLINE` | `"preview"` / `"1"` -> `404` | Blocks OAuth metadata, consent, and challenge endpoints on previews/offline builds |

### Stage 2B (Deferred — [ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md), `Status: Deferred` under Decision 10 / `#1644`)

- Granular `read`/`create`/`update`/`cancel` capabilities (`permissions text[]`), `public.mcp_discard_pending_action(p_confirmation_id uuid)` + `discard_pending_action`, and interactive Widget v3 Confirm write buttons are **out of scope and deferred** while customer MCP access is read-only for this release ([Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644)).
- Non-write items (`smarter_dog_private.mcp_customer_audit_log`, direct-session `public.mcp_list_customer_grants()`, and per-client revocation UI on `/oauth/consent`) require separate read-only scoping before implementation.
- Staff MCP (`/api/mcp/staff`) remains separate under **ADR 021**.

## Non-goals

- Adding or altering database migrations, `src/supabase/database.types.ts`, or `supabase/migration-ledger-exceptions.json` in Stage 2A (PR `#1636` only records the already-completed Stage 1 production apply receipt `52114530832` in [`docs/migrations.md`](../../migrations.md)).
- Removing Stage 1 write tools (`prepare_*`/`confirm_*`) from `mcp/customerTools.ts` inside PR `#1636` (explicitly owned by [Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644), avoiding overlap with open PR `#1626`'s `savedDepositNotice` changes).
- Implementing Stage 2B write capabilities (deferred under Decision 10 / `#1644`) or Staff MCP (`/api/mcp/staff`, ADR 021).
- Touching production Vercel, DNS, apex domain, `smarter-dogs-smart-humans`, or production Supabase (`nlzhllhkigmsvrzduefz`).
- Applying migrations or modifying auth settings on hosted staging (`btjnxvgkpdbfrrqxvkfj`) or production without separate explicit owner approval.
- Merging any PR, pushing branches, or deploying to hosted environments without approval.
- Activating `previous_day_1500_v1` or altering dormant visit commands.
- Sending live SMS, WhatsApp, email notifications or Square payment requests.

## Relevant code

- `mcp/booking.ts` — public + opt-in authenticated customer MCP handler (`ALLOWED_TOOL_NAMES` allowlist).
- `mcp/oauth.ts`, `mcp/consentPage.ts`, `mcp/customerTools.ts`, `mcp/widget.ts`, `mcp/availability.ts` — OAuth verification/policy, OpenAI challenge handler, self-contained consent/disconnect UI, authenticated customer tools, and MCP Apps widget.
- `api/mcp/customer.ts`, `api/oauth-protected-resource.ts`, `api/oauth-consent.ts`, `api/openai-apps-challenge.ts`, `vercel.json` — Vercel entry points and rewrites.
- `website/src/components/pages/PrivacyPolicyPage.jsx`, `website/src/components/pages/TermsPage.jsx` — independent marketing/legal pages ([ADR 009](../../architecture/decisions/009-independent-applications-in-one-repository.md), [ADR 015](../../architecture/decisions/015-same-day-cancellation-is-a-no-show.md)).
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
- Verified locally via disposable Docker PostgreSQL (`pgTAP` + two-session concurrency) and hosted CI `db-tests`; staging rollout (`btjnxvgkpdbfrrqxvkfj`) and production rollout (`nlzhllhkigmsvrzduefz`, `production-apply-migrations` run `52114530832`, 27 December 2026; `Migration Drift` run `52247566274`, 28 December 2026) are complete and recorded in [`docs/migrations.md`](../../migrations.md).

## API changes

- Stage 1 endpoints (all `404` unless `MCP_CUSTOMER_AUTH_ENABLED=true`):
  - `GET /.well-known/oauth-protected-resource` (and `/:path*`)
  - `GET /oauth/consent`
- Stage 2A endpoint (fails closed with `404` when `OPENAI_APPS_CHALLENGE_TOKEN` is unset/blank, on `VERCEL_ENV === "preview"`, or when `VITE_FORCE_OFFLINE === "1"`, `405` outside `GET`/`HEAD`):
  - `GET /.well-known/openai-apps-challenge` -> `/api/openai-apps-challenge` (`text/plain; charset=utf-8` trimmed token)
- Extended endpoint: `POST /api/mcp/customer` (preserves public-only behaviour when `MCP_CUSTOMER_AUTH_ENABLED !== "true"`; enforces OAuth 2.1 Bearer auth + `ui://smarter-dog/booking-widget-v2.html`, retaining `ui://smarter-dog/booking-widget.html` as a backwards-compatible alias, when enabled; `mcp/customerTools.ts` currently still registers Stage 1's 12 tools — 6 read/disconnect + 6 write tools slated for removal in [Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644) alongside server-side DB tightening).
- Stage 2B deferred items ([ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md), `Deferred` under Decision 10 / `#1644`): write grants, `mcp_discard_pending_action`, `discard_pending_action`, and Widget v3 Confirm write buttons are out of scope for this release.

## UI changes

- Self-contained `/oauth/consent` sign-in, read-only consent (`Allow read-only access` -> `p_permission_level: "read"` only; write option removed per Decision 10 / `#1644`) and disconnect page (platform-neutral UK English, strict static SHA-256 CSP, RFC 8252 loopback redirects, denied redirect host enforcement, no third-party scripts).
- Self-contained MCP Apps booking widget (`ui://smarter-dog/booking-widget-v2.html` in Stage 1/2A, with `ui://smarter-dog/booking-widget.html` retained as a backwards-compatible alias; interactive Confirm write buttons deferred under Decision 10 / `#1644`).
- Website legal pages (`website/src/components/pages/PrivacyPolicyPage.jsx` and `TermsPage.jsx`): read-only UK GDPR optional AI assistant linking disclosures and section 13 `"Optional AI Assistant Access"`, preserving `"Cancellations & No-Shows"` verbatim ([ADR 015](../../architecture/decisions/015-same-day-cancellation-is-a-no-show.md)).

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

- **Stage 1 database & concurrency (verified on `btjnxvgkpdbfrrqxvkfj` / local Docker PostgreSQL):**
  - Local pgTAP (`294_mcp_oauth_isolation.test.sql`, `297_mcp_oauth_default_deny.test.sql`) covering website/staff non-regression, staff OAuth lockout, ungranted denial, read-only vs write grants, cross-customer denial, direct RPC write denial, 2-dog create/reschedule/cancel atomicity, idempotent replay, tampered/expired confirmations, ADR 015 same-day no-show + 2nd-no-show deposit trigger, and immediate revocation.
  - Local two-session PostgreSQL concurrency (`scripts/verify-mcp-concurrency.sh` and `npm run test:db:capacity-concurrency`).
- **Stage 2A local verification bar (zero DB changes):**
  - Focused Vitest suites: `mcp/oauth.test.ts`, `mcp/consentPage.test.ts`, `mcp/customerTools.test.ts`, `mcp/widget.test.ts`, `mcp/booking.test.ts`, `mcp/oauthAllowlist.test.ts`, `mcp/vercelRuntime.test.ts`, `mcp/availabilityParity.test.ts`, `src/test/vercelRouting.test.ts`.
  - Website checks (`ADR 009`): `npm run website:lint`, `npm run website:test`, `npm run website:build`, `npm run build:combined`.
  - Full repository bar: `npm run check:docs`, `npm run lint`, `npm run typecheck`, `npm run check:migrations`, `npm run test`, `npm run build`, `npm run build:combined`.
- **Issue `#1644` required server-side read-only verification (before enabling `MCP_CUSTOMER_AUTH_ENABLED`):**
  - MCP layer tests proving the 6 write tools are absent from `tools/list` and `ALLOWED_TOOL_NAMES` and rejected on direct call.
  - Database pgTAP tests proving `mcp_record_customer_consent()` rejects `'write'`, `mcp_guard_api_request()` rejects `/rpc/mcp_prepare_booking_action` and `/rpc/mcp_confirm_booking_action`, pre-existing `'write'` tokens cannot mutate bookings, and rejected calls leave business data unchanged.
- **Stage 2B deferred verification (out of scope under Decision 10 / `#1644`):**
  - Consolidated pgTAP suite covering granular capabilities, PII-free `mcp_customer_audit_log`, `mcp_list_customer_grants()` direct-session lock, and `mcp_discard_pending_action(uuid)`.
  - Widget v3 DOM/protocol tests (`ui/call-tool` single-flight locking, `-32601`/unframed chat fallback, `connectDomains: []`) and `discard_pending_action` allowlist tests.

## Observability

Structured safe status/error responses only; zero PII, tokens, OTPs or booking payloads logged.

## Documentation updates

[ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md) (Accepted), [ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md) (Deferred, 28 December 2026 under Decision 10 / `#1644`), [ADR index](../../architecture/decisions/README.md), [`docs/migrations.md`](../../migrations.md) (recording Stage 1 production apply run `52114530832`), and this active plan.

## Definition of done

- **Stage 1 local + staging + production DB milestone:** Completed and merged via `#1592` (`3b624669`) and `#1618` (`3c17d882`); three MCP migrations applied and verified on staging (`btjnxvgkpdbfrrqxvkfj`) and production (`nlzhllhkigmsvrzduefz`, run `52114530832`, 27 December 2026; `Migration Drift` run `52247566274`, 28 December 2026).
- **Stage 2A local milestone (read-only aligned):** Multi-client/DCR OAuth, `/.well-known/openai-apps-challenge`, read-only `/oauth/consent`, read-only website legal copy, [ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md) (`Deferred`), ADR index, [`docs/migrations.md`](../../migrations.md), and plan updates pass local checks with zero new DB migrations and verified production receipts recorded.
- **Hosted & follow-up milestones (untested locally — require separate explicit owner approval):**
  - **Issue `#1644` (read-only customer MCP enforcement):** Remove Stage 1 write tools (`prepare_*`/`confirm_*`) from `mcp/customerTools.ts` discovery, reject direct write attempts (including from previously authorised clients), and document the final read-only capability list. Keep `MCP_CUSTOMER_AUTH_ENABLED` off until `#1644` lands.
  - **Hosted Stage 2A deployment & verification:** Deploy Stage 2A to staging (`https://staging.smarterdog.co.uk`) and production (dark behind `MCP_CUSTOMER_AUTH_ENABLED` until `#1644` is complete), verify `/.well-known/openai-apps-challenge` against OpenAI Platform domain verification, and verify live read-only OAuth clients (confirming Meta Muse blocked in production via `MCP_OAUTH_DENIED_REDIRECT_HOSTS=agent.meta.ai`).
  - **Stage 2B write track ([ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md)):** Deferred pending explicit owner reopening after `#1644`.

## Untested and hosted gates

The following checks cannot run offline in the local worktree and remain explicitly **untested / pending**:

1. **Staging and production deployments:** Deploying `feat/1588-mcp-stage-2a-adr-020` to `smarterdog-booking-staging` (`btjnxvgkpdbfrrqxvkfj`) or production Vercel.
2. **Post-apply website/iPhone/staff sign-in verification** on production and staging under `pgrst.db_pre_request = 'public.mcp_guard_api_request'`.
3. **Live HTTPS staging verification of Stage 2A:** Verifying `/.well-known/openai-apps-challenge` with OpenAI Platform domain verification and testing live multi-client / DCR / loopback OAuth flows with real read-only clients (and verifying `agent.meta.ai` refusal with production config).
4. **Issue `#1644` write-tool removal & negative tests:** Explicitly owned by `#1644` before enabling customer MCP.

## Open questions

Resolved on staging (23–25 December 2026):

- **Resolved:** ChatGPT staging callback URL registered on staging OAuth client `7a793efc-61af-4c6b-87e0-c3f3a8d05e05` (with Meta Muse callback URL also added for staging-only synthetic testing).
- **Resolved:** All three Stage 1 MCP migrations (`20261222180000`, `20261223134500`, `20261223160000`) applied and ledger-verified on both `btjnxvgkpdbfrrqxvkfj` (staging) and `nlzhllhkigmsvrzduefz` (production, run `52114530832`, 27 December 2026; `Migration Drift` run `52247566274`, 28 December 2026); receipts recorded in [`docs/migrations.md`](../../migrations.md).
- **Resolved:** Synthetic Accounts A and B confirmed with outbound notification suppression and zero payment invocations verified via staging runtime/edge logs.
- **Resolved:** Stage 1 synthetic edge-case and disconnect suite passed over live HTTPS on 25 December 2026; the two UX defects found were subsequently fixed in PR `#1618` (`3c17d882`).
- **Resolved:** Owner formally accepted [ADR 019](../../architecture/decisions/019-chatgpt-mcp-customer-oauth-and-isolation.md) (`Status: Accepted`, 25 December 2026), and on 28 December 2026 issued **Decision 10** on PR `#1637` (`#1644`) narrowing customer MCP access for this release to **read-only** (superseding the write track in [ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md), now marked `Deferred`).

Remaining gates and deferred follow-ups:

- Complete [Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644) (removing write tools from discovery/execution and proving read-only enforcement) before enabling `MCP_CUSTOMER_AUTH_ENABLED`.
- Owner approval for staging/production Stage 2A deployment and OpenAI Platform domain verification.
- Separate later track (**ADR 021**): phased authenticated Staff MCP (`/api/mcp/staff`), starting read-only behind a separate staff OAuth client and grant ledger while preserving `is_staff() = false` for customer OAuth tokens.

## Checkpoint

- **Revision and ownership:** Issue `#1588` / `#1644`, PR `#1636`, branch `feat/1588-mcp-stage-2a-adr-020` off `origin/main@de8de6a2` (includes merged `#1592` at `3b624669` and `#1618` at `3c17d882`).
- **Evidence:** Stage 1 migrations ledger-verified on staging (`btjnxvgkpdbfrrqxvkfj`) and production (`nlzhllhkigmsvrzduefz`, run `52114530832`, 27 December 2026; `Migration Drift` run `52247566274`, 28 December 2026) and recorded in [`docs/migrations.md`](../../migrations.md); Stage 2A aligned locally to Decision 10 / `#1644` read-only consent, legal copy, and deferred [ADR 020](../../architecture/decisions/020-mcp-granular-permissions-and-widget-v3.md) with zero new DB migrations.
- **Next:** Review local alignment diff before pushing to PR `#1636`; complete write-tool removal under [Issue `#1644`](https://github.com/leamonline/Smarter-dog-bookings/issues/1644) (coordinating with PR `#1626`) before enabling `MCP_CUSTOMER_AUTH_ENABLED`.
