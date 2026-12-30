# ADR 020: Granular MCP customer permissions, PII-free audit log, per-client revocation and interactive Widget v3

**Status:** Deferred (28 December 2026 — superseded for current release by Owner Decision 10 on PR #1637 and Issue #1644)
**Date:** 2026-12-28
**Issue:** [#1588](https://github.com/leamonline/Smarter-dog-bookings/issues/1588)
**Depends on:** [ADR 019](019-chatgpt-mcp-customer-oauth-and-isolation.md) (Accepted)
**Related ADRs:** [ADR 001](001-postgresql-capacity-authority.md), [ADR 006](006-manual-target-verified-database-rollout.md), [ADR 007](007-customer-capacity-read-disclosure.md), [ADR 008](008-customer-facing-refusal-wording.md), [ADR 015](015-same-day-cancellation-is-a-no-show.md)
**Plan:** [Staging ChatGPT authenticated booking](../../plans/active/2026-12-22-staging-chatgpt-authenticated-booking.md)

> **Deferral notice:** Owner Decision 10 ([PR #1637 comment](https://github.com/leamonline/Smarter-dog-bookings/pull/1637#issuecomment-8165579986), 28 December 2026) and [Issue #1644](https://github.com/leamonline/Smarter-dog-bookings/issues/1644) narrowed customer MCP access for this release to **read-only** (public salon services, prices, opening hours, and availability, plus verified personal reads of the customer's own dogs and upcoming appointments; no bookings, reschedules, cancellations, payments, or profile edits). All Stage 2B write capabilities specified below (`create`/`update`/`cancel` grants, `mcp_discard_pending_action`/`discard_pending_action`, and interactive Widget v3 Confirm write buttons) are **out of scope and deferred**. Stage 1's three MCP migrations remain applied on production (`nlzhllhkigmsvrzduefz`, `production-apply-migrations` run `52114530832`, 27 December 2026). Any non-write items (such as PII-free audit logging or per-client revocation UI) require separate read-only scoping. Staff MCP remains separate under **ADR 021**.

## Context

[ADR 019](019-chatgpt-mcp-customer-oauth-and-isolation.md) established the Stage 1 OAuth 2.1 verification and PostgreSQL `client_id` isolation architecture:

- `smarter_dog_private.mcp_customer_grants` grants access using a binary `permission_level` (`'read'` or `'write'`), where `'write'` authorises create, reschedule, and cancel operations alike.
- `public.mcp_revoke_customer_grant(p_client_id text default null)` supports revoking a single client or all clients, and `/oauth/consent` acts as a disconnect page, but customers have no direct-session view listing each connected AI assistant separately from `/book` or showing what permissions and expiry each connection holds.
- When a customer cancels a pending review in chat rather than confirming it, the row in `smarter_dog_private.mcp_pending_confirmations` sits until its 2-minute TTL expires; there is no dedicated discard RPC or MCP tool to expire it immediately.
- `ui://smarter-dog/booking-widget-v2.html` renders review cards, booking receipts, and portal fallbacks via MCP Apps `2026-01-26`, but confirmation and cancellation still require a chat turn from the customer rather than in-card **Confirm** and **Cancel** buttons.
- There is no database-side PII-free audit table recording structural grant, consent, confirmation, and revocation events for operational debugging and compliance review without polluting application logs with customer data.

Meanwhile, Stage 2A prepares universal multi-client OAuth (`MCP_OAUTH_CLIENT_IDS`, guarded `MCP_OAUTH_ALLOW_DCR`, client/redirect denial lists, platform-neutral wording, `/.well-known/openai-apps-challenge`, and UK GDPR `/privacy` & `/terms` copy) with zero database migrations so Stage 1 migrations can land cleanly on production first ([ADR 006](006-manual-target-verified-database-rollout.md)). Stage 2B builds on Stage 1 and Stage 2A through a single consolidated append-only migration once production holds Stage 1.

## Decision

Adopt the following five-part Stage 2B architecture behind the existing `MCP_CUSTOMER_AUTH_ENABLED` gate, preserving zero `service_role` usage in the MCP server and preserving all existing Stage 1/2A protocol contracts.

### 1. Granular capabilities (`read`, `create`, `update`, `cancel`) with expand/contract compatibility

Replace binary `read`/`write` enforcement with explicit per-capability grants stored alongside the existing `permission_level` column during an expand/contract transition:

- **Schema expansion:** Add `permissions text[] not null default array['read']::text[]` to `smarter_dog_private.mcp_customer_grants` with a `CHECK` constraint permitting only non-empty subsets of `{'read', 'create', 'update', 'cancel'}` that always include `'read'`.
- **Expand/contract compatibility:**
  - During the expand migration, backfill existing rows: `'write'` maps to `array['read', 'create', 'update', 'cancel']`; `'read'` maps to `array['read']`.
  - Keep `permission_level` populated consistently (`'write'` when any of `'create'`, `'update'`, or `'cancel'` is granted; `'read'` otherwise) and keep `public.mcp_oauth_grant_active(text)` accepting `'read'`, `'write'`, `'create'`, `'update'`, and `'cancel'` so Stage 1/2A callers and existing tests continue working without downtime while Stage 2B rolls out.
  - `public.mcp_record_customer_consent` accepts an optional granular `p_permissions text[]` parameter (defaulting from `p_permission_level` when omitted during transition) so `/oauth/consent` lets a customer approve any combination of:
    - View dogs, services, prices, availability, and upcoming bookings (`read` — baseline whenever linked)
    - Book new appointments (`create`)
    - Reschedule existing appointments (`update`)
    - Cancel existing appointments (`cancel`)
  - Retiring the legacy `permission_level` column and `'write'` alias is deferred to a separate follow-up contract migration after Stage 2B is live on production and all clients have migrated, respecting the repository's `migrations-applied` rule.
- **Exact capability mapping:**

| Capability | Permitted MCP tools & Data API surface | Denied without capability |
|---|---|---|
| `read` | `get_profile`, `list_my_dogs`, `list_services_and_prices`, `find_available_appointments`, `list_my_upcoming_bookings`, `disconnect_account`, `discard_pending_action`, `GET` on `humans`/`dogs`/`bookings`, ADR 007 capacity RPCs, `mcp_get_customer_context`, `mcp_revoke_customer_grant`, `mcp_discard_pending_action` | All `prepare_*` and `confirm_*` mutations |
| `create` | `prepare_booking`, `confirm_booking`, `mcp_prepare_booking_action('create', ...)`, `mcp_confirm_booking_action` for `action = 'create'` | Reschedule and cancel mutations unless also granted |
| `update` | `prepare_reschedule`, `confirm_reschedule`, `mcp_prepare_booking_action('reschedule', ...)`, `mcp_confirm_booking_action` for `action = 'reschedule'` | Create and cancel mutations unless also granted |
| `cancel` | `prepare_cancel`, `confirm_cancel`, `mcp_prepare_booking_action('cancel', ...)`, `mcp_confirm_booking_action` for `action = 'cancel'` | Create and reschedule mutations unless also granted |

- **`mcp_prepare_booking_action` & `mcp_confirm_booking_action` enforcement:** Both RPCs validate `has_active_mcp_grant(v_required_capability)` inside `SECURITY DEFINER` using the action (`'create' -> 'create'`, `'reschedule' -> 'update'`, `'cancel' -> 'cancel'`). Even if a caller holds `create` and `update`, `prepare_cancel` / `confirm_cancel` and direct RPC calls for `'cancel'` fail closed with `42501` (`oauth_capability_required`) and `widgetState: "portal_fallback"`.

### 2. PII-free customer MCP audit log (`smarter_dog_private.mcp_customer_audit_log`)

Create an append-only private table `smarter_dog_private.mcp_customer_audit_log`:

- **Isolation:** RLS enabled; all privileges revoked from `public`, `anon`, `authenticated`, and `service_role`. Rows are inserted solely inside `SECURITY DEFINER` `public.mcp_*` RPCs via an internal private helper (`smarter_dog_private.log_mcp_audit_event(...)`).
- **Structural metadata only:** Columns are strictly bounded to:
  - `id uuid primary key default gen_random_uuid()`
  - `occurred_at timestamptz not null default now()`
  - `user_id uuid not null`
  - `human_id uuid null`
  - `client_id text not null`
  - `action text not null` (constrained vocabulary, e.g. `'consent_granted'`, `'consent_revoked'`, `'action_prepared'`, `'action_confirmed'`, `'action_replayed'`, `'action_discarded'`, `'action_denied'`)
  - `outcome text not null` (e.g. `'ok'`, `'denied'`, `'expired'`, `'conflict'`, `'mismatch'`)
  - `confirmation_id uuid null`
  - `reason_code text null` (short static code such as `'oauth_capability_required'`, `'confirmation_expired'`, `'slot_full'`)
- **Zero PII invariant:** The table must never store customer names, phone numbers, email addresses, addresses, dog names, breeds, free-text reschedule/cancel reasons, raw error messages, JWTs, or OAuth authorisation codes. A pgTAP test verifies column shape, privilege revocation, and non-PII insertion on consent, prepare, confirm, discard, and revoke paths.

### 3. Direct-session-only `public.mcp_list_customer_grants()` and per-client revocation UI

Add `public.mcp_list_customer_grants()` and expose per-client management on `/oauth/consent`:

- **RPC contract (`public.mcp_list_customer_grants()`):**
  - `SECURITY DEFINER`, pinned `search_path = public, pg_temp`, granted to `authenticated` only, and added to `public.mcp_guard_api_request()` allowlist? **No** — deliberately **excluded** from `mcp_guard_api_request()` and guarded internally by `if smarter_dog_private.jwt_oauth_client_id() is not null then raise exception ... using errcode = '42501'; end if;` so OAuth assistant tokens can never enumerate other connected clients.
  - Returns `(client_id text, permissions text[], granted_at timestamptz, expires_at timestamptz, revoked_at timestamptz, is_active boolean)` for `auth.uid()` (excluding staff accounts).
- **Per-client UI on `/oauth/consent` (linked from `/book`):**
  - Add a subtle, UK English link from the customer booking portal (`/book`) account/settings area to `/oauth/consent` ("Manage connected AI assistants") so customers can review and revoke connections outside an active assistant session.
  - When `/oauth/consent` is opened without `authorization_id` and the customer signs in, it calls `public.mcp_list_customer_grants()`, resolves each `client_id` to a display label via `MCP_OAUTH_CLIENT_LABELS` (falling back to `"Connected AI assistant"`), displays its granted capabilities and expiry, and offers:
    - **Disconnect** per client (`mcp_revoke_customer_grant(p_client_id)`), and
    - **Disconnect all AI assistants** (`mcp_revoke_customer_grant(null)`).
  - Existing behaviour where an OAuth token calling `disconnect_account` revokes only its own `client_id` remains unchanged.

### 4. Immediate pending-action discard (`mcp_discard_pending_action` & `discard_pending_action`)

Support deterministic cancellation of unconfirmed reviews when a customer clicks **Cancel** in Widget v3:

- **Database RPC (`public.mcp_discard_pending_action(p_confirmation_id uuid)`):**
  - `SECURITY DEFINER`, pinned `search_path = public, pg_temp`, granted to `authenticated` only, and added to `public.mcp_guard_api_request()` allowlist.
  - Requires an active grant (`has_active_mcp_grant('read')`) and locks the matching row in `smarter_dog_private.mcp_pending_confirmations` where `id = p_confirmation_id`, `user_id = auth.uid()`, and `client_id = jwt_oauth_client_id()` (`FOR UPDATE`).
  - **Outcomes:**
    - If already consumed (`consumed_at is not null`): fail closed (`P0001`, detail `'confirmation_already_consumed'`) so a completed booking cannot be silently discarded after commit.
    - If unconsumed and not yet expired: expire immediately (`expires_at = least(expires_at, now())`, plus optional `discarded_at timestamptz` column set to `now()`), record an `'action_discarded'` row in `mcp_customer_audit_log`, and return `{ discarded: true, confirmation_id }`.
    - If already expired or already discarded: return `{ discarded: true, already_expired: true, confirmation_id }` idempotently.
    - If not found for this `(user_id, client_id)`: raise `P0001` (`'confirmation_not_found'`) so cross-customer or cross-client probing fails closed.
  - Any subsequent call to `mcp_confirm_booking_action` for a discarded `confirmation_id` fails closed with `'confirmation_expired'`.
- **Named MCP wrapper tool (`discard_pending_action`):**
  - Registered on authenticated customer MCP servers in `mcp/customerTools.ts` and allowlisted in `ALLOWED_TOOL_NAMES` in `mcp/booking.ts` (for PII-free structured request telemetry).
  - Accepts `{ confirmation_id: z.uuid() }`, calls `POST /rest/v1/rpc/mcp_discard_pending_action` using the caller's verified OAuth JWT (preserving zero `service_role` usage and zero direct widget network calls), and returns `widgetState: "cancelled"` (review discarded) or `"expired"` / `"conflict"` / `"disconnected"` via `mapCustomerSafeError`.

### 5. Interactive Widget v3 (`ui://smarter-dog/booking-widget-v3.html`)

Introduce `ui://smarter-dog/booking-widget-v3.html` as the canonical interactive widget URI while retaining `ui://smarter-dog/booking-widget-v2.html` and `ui://smarter-dog/booking-widget.html` as backwards-compatible resource aliases:

- **Strict CSP retained:** `csp: { connectDomains: [], resourceDomains: [] }`. The widget never calls Supabase or any external origin directly; all actions flow through the MCP Apps host bridge.
- **Interactive Confirm and Cancel actions via `ui/call-tool`:**
  - On `review_create`, `review_reschedule`, and `review_cancel` cards, render accessible primary **Confirm** and secondary **Cancel** buttons alongside the deposit notice, summary rows, and expiry timestamp.
  - Clicking **Confirm** invokes MCP Apps `ui/call-tool` (`confirm_booking`, `confirm_reschedule`, or `confirm_cancel`) using the card's `confirmationId`, `payloadHash`, and `customerConfirmed: true`.
  - Clicking **Cancel** invokes `ui/call-tool` (`discard_pending_action`) with `{ confirmation_id: confirmationId }` so the pending confirmation expires immediately in PostgreSQL.
- **Single-flight locking:** While a `ui/call-tool` request is in flight, both **Confirm** and **Cancel** buttons are disabled (`aria-busy="true"`), preventing double clicks or concurrent Confirm + Cancel races. On completion, the card transitions cleanly using the returned `structuredContent` (`booked`, `rescheduled`, `cancelled`, `expired`, `conflict`, `disconnected`, or `portal_fallback`).
- **Graceful chat fallback:** If `ui/call-tool` returns JSON-RPC `-32601` (method not found / unsupported by host), fails bridge capability negotiation, or the widget runs unframed / without `ui/call-tool` capability, buttons do not leave the customer stranded: the widget hides or downgrades interactive submission and renders clear UK English chat fallback guidance (e.g. *"Reply 'Confirm' in your AI assistant chat to complete this booking, or 'Cancel' to leave it unbooked."*).

## Alternatives considered

- **Leaving binary `'read'` / `'write'` permissions permanently:** rejected because customers wanting AI read + new booking creation (`create`) without AI cancellation (`cancel`) cannot express least-privilege consent.
- **Calling `public.mcp_confirm_booking_action` directly from the widget via `fetch`:** rejected because it would require opening `connectDomains` in the widget CSP and shipping bearer tokens inside widget state, weakening isolation. Routing through MCP Apps `ui/call-tool` keeps `connectDomains: []` intact.
- **Letting `discard_pending_action` execute without a named MCP tool (or reusing `confirm_cancel`):** rejected because `confirm_cancel` cancels an actual appointment, whereas discarding an unconfirmed review must never touch `bookings`. A dedicated `discard_pending_action` wrapper tool keeps intent unambiguous and audit-logged.
- **Including Staff MCP (`/api/mcp/staff`) in ADR 020:** rejected because staff operations carry fundamentally different privilege boundaries (`is_staff()` remains strictly `false` for customer OAuth tokens) and belong in their own dedicated specification (**ADR 021**).

## Consequences

- **Consolidated single migration for Stage 2B:** All Stage 2B database changes (`permissions text[]` + backfill, `mcp_customer_audit_log`, `mcp_list_customer_grants`, `mcp_discard_pending_action`, updated `mcp_record_customer_consent` / `mcp_oauth_grant_active` / `mcp_prepare_booking_action` / `mcp_confirm_booking_action` / `mcp_guard_api_request`) ship together in **one** consolidated append-only migration in the Stage 2B PR, accompanied by pgTAP tests and regenerated `src/supabase/database.types.ts`.
- **Production ordering dependency:** Per [ADR 006](006-manual-target-verified-database-rollout.md) and [`docs/migrations.md`](../../migrations.md), Stage 1's three MCP migrations (`20261222180000`, `20261223134500`, `20261223160000`) are already applied on production (`nlzhllhkigmsvrzduefz`, `production-apply-migrations` run `52114530832`, 27 December 2026), satisfying the prerequisite for the Stage 2B follow-up PR.
- **Negative controls required before Stage 2B acceptance/merge:**
  - pgTAP suite proving: `create`-only grant blocks `update` and `cancel`; legacy `'write'` backfill still works during expand window; `mcp_list_customer_grants()` rejects any token with `client_id`; `mcp_discard_pending_action` blocks subsequent confirmation replay, fails closed on already-consumed confirmations, and denies cross-user/cross-client IDs; `mcp_customer_audit_log` rejects direct `anon`/`authenticated`/`service_role` access and records zero PII.
  - Vitest + DOM tests for `mcp/widget.ts` proving single-flight button locking, `ui/call-tool` dispatch for Confirm and Cancel (`discard_pending_action`), and chat fallback when `ui/call-tool` returns `-32601` or is absent, while keeping `connectDomains: []` and `resourceDomains: []`.
  - Vitest + `oauthAllowlist` checks verifying `discard_pending_action` is allowlisted in `ALLOWED_TOOL_NAMES` (`mcp/booking.ts`) and `mcp_guard_api_request()` without logging any PII.
- **Rollback path:**
  - Disable `MCP_CUSTOMER_AUTH_ENABLED` (immediate `404` fail-closed on `/api/mcp/customer` authenticated tools, `/oauth/consent`, and `/.well-known/oauth-protected-resource`).
  - Revert `BOOKING_WIDGET_URI` to `ui://smarter-dog/booking-widget-v2.html` (`v2` alias remains active).
  - Keep `permissions` / `permission_level` expand compatibility intact so older code continues functioning without destructive down-migrations.

## Revisit when

- The owner explicitly reopens customer MCP booking/write capabilities after [Issue #1644](https://github.com/leamonline/Smarter-dog-bookings/issues/1644) (read-only customer MCP) is completed and verified.
- Non-write items from this record (PII-free audit log, direct-session `mcp_list_customer_grants()`, and per-client revocation UI) are scoped separately under a read-only release.
- Staff MCP (`/api/mcp/staff`) is specified under **ADR 021** (starting read-only behind a separate staff OAuth client and grant ledger while keeping customer OAuth `is_staff() = false` invariant).
