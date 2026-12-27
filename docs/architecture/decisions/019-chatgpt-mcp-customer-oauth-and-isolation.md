# ADR 019: ChatGPT MCP customer OAuth 2.1 and PostgreSQL isolation

**Status:** Accepted
**Date:** 2026-12-22
**Issue:** [#1588](https://github.com/leamonline/Smarter-dog-bookings/issues/1588)
**Plan:** [Staging ChatGPT authenticated booking](../../plans/active/2026-12-22-staging-chatgpt-authenticated-booking.md)

## Context

Smarter Dog wants an authenticated ChatGPT booking integration so a customer can sign in, inspect their own dogs, services, prices and upcoming appointments, find genuinely available drop-off times matching the website, confirm single- or multi-dog bookings, reschedule or cancel visits, and disconnect their account without leaving ChatGPT.

Public discovery on the staging Supabase project (`btjnxvgkpdbfrrqxvkfj`) on 22 December 2026 confirmed the following OAuth 2.1 server properties at `https://btjnxvgkpdbfrrqxvkfj.supabase.co/auth/v1/.well-known/oauth-authorization-server`:

- Asymmetric signing keys are published at `jwks_uri` (`ES256`, P-256).
- `code_challenge_methods_supported` includes `S256` (and `plain`).
- Dynamic client registration is disabled (no `registration_endpoint`).
- Client ID Metadata Documents (`client_id_metadata_document_supported`) and RFC 9207 issuer responses (`authorization_response_iss_parameter_supported`) are not advertised, so OpenAI uses a per-connection registered callback URL (`https://chatgpt.com/connector/oauth/{callback_id}`) rather than the stable redirect URI.
- Only OIDC scopes (`openid`, `profile`, `email`, `phone`, `offline_access`) are advertised. RFC 8707 `resource` indicators and custom scopes are not advertised.
- Supabase's [token security documentation](https://supabase.com/docs/guides/auth/oauth-server/token-security) states explicitly that OAuth scopes govern OIDC claims only and do **not** restrict PostgreSQL table or RPC access. Issued OAuth access tokens carry `role: "authenticated"`, `aud: "authenticated"`, and `client_id`.

Furthermore, our migration audit found that `customer_select_salon_config` (`ON salon_config FOR SELECT TO authenticated USING (not is_staff())`, added in `20260401142945_phase2_booking.sql`) remains in migration history without a matching `DROP POLICY`, and no existing RLS policy or RPC checks `auth.jwt() ->> 'client_id'`.

## Decision

Adopt a defence-in-depth architecture combining server-side OAuth 2.1 verification with PostgreSQL-enforced OAuth isolation, executing every customer read and write under the caller's own verified OAuth JWT (zero `service_role` in the MCP server):

1. **Server-side OAuth 2.1 resource server (`mcp/oauth.ts`):**
   - Publish RFC 9728 Protected Resource Metadata at `/.well-known/oauth-protected-resource` (and `/api/mcp/customer` suffix) and return `401 Unauthorized` with `WWW-Authenticate: Bearer resource_metadata=..., scope="openid profile email"` when unauthenticated.
   - Strictly verify every Bearer JWT against the pinned Supabase JWKS: require `alg: "ES256"` (reject `HS256`, `RS256`, `none`), exact `iss`, `aud = "authenticated"`, `role = "authenticated"`, exact pinned `client_id = MCP_OAUTH_CLIENT_ID` (rejecting ordinary website tokens without `client_id` and tokens from other OAuth clients), strict `exp`/`iat`/`nbf` lifetime checks, and a live `GET /auth/v1/user` session check to reject signed-out or revoked sessions immediately.
2. **PostgreSQL OAuth isolation (`20261222180000_mcp_oauth_isolation_and_confirmations.sql`):**
   - **`public.is_staff()` hard lock:** return `false` whenever `auth.jwt() ->> 'client_id'` is non-empty, preventing any OAuth token for a staff user from exercising staff privileges.
   - **Explicit grant ledger (`smarter_dog_private.mcp_customer_grants`):** separate from OIDC scopes, recording `(user_id, human_id, client_id, permission_level in ('read','write'), expires_at, revoked_at)`. Grants may only be created/elevated by a direct website session (`client_id` absent) calling `public.mcp_record_customer_consent`, never by an OAuth token.
   - **`RESTRICTIVE` RLS policies:** block OAuth tokens (`client_id <> ''`) completely from unrelated customer-reachable tables (`salon_config`, `human_trusted_contacts`, `customer_trusted_contacts`, `app_conversations`, `app_messages`, `waitlist_entries`, `calendar_feed_tokens`, `device_tokens`, `groom_photos`, `booking_visits`, `booking_change_requests`, `booking_policy_incidents`, `deposit_payments`), and restrict `SELECT` on `humans`, `dogs` and `bookings` to callers holding an active, non-revoked, non-staff grant via `public.mcp_oauth_grant_active('read')`.
   - **Direct-write guard triggers:** `BEFORE INSERT OR UPDATE OR DELETE` trigger `smarter_dog_private.guard_oauth_write()` denies mutations from OAuth tokens on customer-writable tables unless the transaction-local setting `app.mcp_confirmed_action = 'true'` has been set inside `public.mcp_confirm_booking_action`. Direct calls to `create_customer_booking_group`, `reschedule_customer_booking`, `cancel_customer_booking`, `update_customer_dog` or `update_customer_contact_details` from an OAuth token fail closed with `42501`.
   - **Deny by default (`20261223160000_mcp_oauth_default_deny.sql`):** the lists above name what to block, so anything unlisted stayed reachable. `public.is_owner()`, `public.get_my_role()` and `smarter_dog_private.is_owner()` now ignore OAuth tokens as `is_staff()` does. Every remaining table with a policy for signed-in users, and `storage.objects`, gets the same restrictive policy. A PostgREST pre-request function, `public.mcp_guard_api_request()`, refuses any OAuth request outside a short allowlist of RPCs and `GET` reads of `humans`, `dogs` and `bookings`. RLS alone cannot do this, because `SECURITY DEFINER` RPCs bypass it. Only one pre-request function can be registered, so any future Data API check must be added to this one.
   - **Two-step confirmation and idempotency (`smarter_dog_private.mcp_pending_confirmations`):** `prepare_*` records a single-use, 2-minute pending action bound to `(user_id, client_id, idempotency_key, payload_hash)`. `confirm_*` requires explicit `customer_confirmed: true`, locks the row `FOR UPDATE`, replays stored receipts idempotently if already consumed, rejects tampered hashes or expired confirmations, sets transaction-local `app.mcp_confirmed_action = 'true'`, and delegates atomically to the existing authoritative RPCs (`create_customer_booking_group`, `reschedule_customer_booking`, `cancel_customer_booking`).
3. **Single source of truth for availability, pricing and policy:**
   - The MCP server imports and executes the existing TypeScript engine modules directly (`src/engine/capacity.ts`, `src/engine/immediateBooking.ts`, `src/engine/slotGrid.ts`, `src/engine/deposits.ts`, `src/engine/bookingRules.ts`, `src/constants/salon.ts`) rather than maintaining a parallel copy.
   - PostgreSQL remains the final authority for capacity, daily caps, closures, pregnancy checks, notice windows and ADR 015 same-day no-show classification ([ADR 001](001-postgresql-capacity-authority.md), [ADR 015](015-same-day-cancellation-is-a-no-show.md)).
   - Dormant `previous_day_1500_v1` visit commands remain inactive ([ADR 002](002-separate-visit-authority-from-policy-activation.md)).
4. **Opt-in gating and separation of concerns:**
   - Authenticated customer tools, `/oauth/consent`, and `/.well-known/oauth-protected-resource` are strictly gated behind `MCP_CUSTOMER_AUTH_ENABLED=true` (returning `404` when unset or disabled). Staff MCP remains completely separate.

## Alternatives considered

- **Trusting OAuth scopes alone against existing Supabase RLS:** rejected because Supabase OAuth access tokens carry `role: "authenticated"` and ignore OIDC scopes for database authorization, leaving `salon_config` and unrelated customer tables/RPCs exposed.
- **Holding a `service_role` credential inside the MCP server as a custom broker:** rejected for this slice because it introduces a privileged secret in Vercel and creates an unnecessary bypass around PostgreSQL RLS and RPC ownership checks.
- **Calling `create_customer_booking_group` / `cancel_customer_booking` directly from MCP tools:** rejected because an OAuth token could bypass the two-step explicit confirmation requirement and lacks idempotent confirmation receipts.

## Consequences

- Existing website and iPhone sessions (`client_id` absent) are unaffected by the new restrictive policies and triggers.
- Every OAuth customer token is confined to `public.mcp_*`, ADR 007 capacity-read RPCs, and its own active-grant-gated `humans`/`dogs`/`bookings` reads.
- Because Supabase does not advertise RFC 9207 `authorization_response_iss_parameter_supported` or RFC 8707 `resource` indicators, the staging OAuth client must be manually registered with the exact per-connection ChatGPT callback URL, and `MCP_OAUTH_CLIENT_ID` must be pinned explicitly in staging configuration.
- Applying the migration to hosted staging (`btjnxvgkpdbfrrqxvkfj`), updating staging Supabase Auth URLs, registering the OAuth client and enabling `MCP_CUSTOMER_AUTH_ENABLED` require separate explicit owner approval.

## Revisit when

- Supabase Auth adds RFC 8707 `resource` claim binding, CIMD support or RFC 9207 `iss` parameter responses.
- `previous_day_1500_v1` is approved for activation under [ADR 002](002-separate-visit-authority-from-policy-activation.md).
- Production rollout is proposed after full staging ChatGPT end-to-end verification.
