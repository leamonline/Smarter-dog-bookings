# HTTP and MCP contracts

[OAuth journey](../features/mcp.md) · [Edge HTTP routes](edge.md) · [Vercel rewrites](../features/routing.md)

MCP calls are POST requests to the audience endpoint using the tool name. Switches are server environment variables and default off. A supplied Origin must match the configured public origin. Authenticated customer mode protects the base customer tools and is **read-only** plus verified disconnect (`#1644`): all customer write tools are removed from discovery and denied at both route and PostgreSQL layers (`supabase/migrations/20270102120000_mcp_read_only_enforcement.sql`). Authenticated customer booking reads use the `customer_bookings` view rather than raw `humans`, `dogs`, or `bookings` tables. A public link never confers a session. Public Supabase reads use a five-second timeout. Authenticated requests have eight seconds and no automatic retry. A per-dog service overrides the common service, then the first eligible choice applies.

### HTTP0001

**`/api/mcp/customer`** · `api/mcp/customer.ts`

**Gated** · POST · `bookingHandler`, `MCP_CUSTOMER_ENABLED`. Public tools by default once enabled (`suggest_grooming_days`, `manage_bookings`, `get_salon_information`). `MCP_CUSTOMER_AUTH_ENABLED` requires a verified customer bearer for the whole endpoint and adds six read-only/disconnect tools (nine tools total; zero write tools). Authenticated reads use the `customer_bookings` view and allowlisted capacity/context RPCs. See `mcp/booking.ts`. Disabled, preview or forced offline returns 404. Absent Origin is allowed. Mismatch returns 403, malformed server origin 500 and unsupported method 405. Invalid bearer in authenticated mode returns 401 and discovery information. Stateless MCP request → protocol response or error. Retry semantics belong to each tool. Tests · `mcp/booking.test.ts` (including local loopback HTTP socket test).

### HTTP0002

**`/api/mcp/staff`** · `api/mcp/staff.ts`

**Gated** · POST · `bookingHandler`, `MCP_STAFF_ENABLED`. Public dates and a link to the staff diary. The browser still requires staff sign-in. No staff data tool. See `mcp/booking.ts`. Disabled, preview or forced offline returns 404. Absent Origin is allowed. Mismatch returns 403, malformed server origin 500 and unsupported method 405. The staff handler has no identity gate. Stateless MCP request → protocol response or error. Retry semantics belong to each tool. Tests · `mcp/booking.test.ts`.

### HTTP0003

**`/api/oauth-consent`** · `api/oauth-consent.ts`

**Gated** · GET or HEAD · `consentPageHandler` in `mcp/consentPage.ts`. Serves the self-contained authentication, read-only consent (`p_permission_level: "read"` only; no write option), and verified disconnect page with neutral `"Signed in to Smarter Dog"` wording (no personal `first_name` displayed), static SHA-256 `script-src` CSP, RFC 8252 loopback redirect validation, and denied-redirect-host enforcement. Login and grant changes happen through separate Auth and RPC requests with explicit `AbortController` timeouts. Failed post-grant consent triggers verified revocation with a recoverable **Retry disconnect** control when rollback cannot be confirmed. Disconnect verifies server revocation before attempting local browser logout and reports partial outcomes truthfully. Only `MCP_CUSTOMER_AUTH_ENABLED` is required, off by default. Disabled, preview or forced offline returns 404. Bad method returns 405, configuration failure 503. No MCP Origin check. Safe to repeat page retrieval. Tests · `mcp/consentPage.test.ts` and `mcp/oauth.test.ts`.

### HTTP0004

**`/api/oauth-protected-resource`** · `api/oauth-protected-resource.ts`

**Gated** · GET, HEAD or OPTIONS · `protectedResourceHandler` in `mcp/oauth.ts`. Serves OAuth 2.0 protected-resource discovery metadata for hybrid static + guarded DCR OAuth (Auth issuer, `openid`/`profile`/`email` scopes, bearer header method). No account mutation. Only `MCP_CUSTOMER_AUTH_ENABLED` is required, off by default. Disabled, preview or forced offline returns 404. Bad method returns 405, configuration failure 503. No MCP Origin check. Safe to repeat metadata retrieval. Tests · `mcp/consentPage.test.ts` and `mcp/oauth.test.ts`.

**Related rewrite (no separate coverage ID):** `/.well-known/openai-apps-challenge` → `api/openai-apps-challenge.ts` (`openAiAppsChallengeHandler` in `mcp/oauth.ts`). **Gated** · GET or HEAD · returns `200 text/plain; charset=utf-8` with trimmed `OPENAI_APPS_CHALLENGE_TOKEN` (`405` for other methods; `404` when unset/blank, on `VERCEL_ENV === "preview"`, or when `VITE_FORCE_OFFLINE === "1"`).

### TOOL0001

**`confirm_booking`** · `mcp/customerTools.ts`

**Removed (#1644)** · Heading retained to preserve ledger links. Removed from MCP tool discovery and handlers. Direct calls to the tool or `/rpc/mcp_confirm_booking_action` are denied at both route and PostgreSQL layers (`supabase/migrations/20270102120000_mcp_read_only_enforcement.sql`: `42501` `oauth_endpoint_denied` in `mcp_guard_api_request()` and unconditional `42501` `oauth_write_disabled` in `mcp_confirm_booking_action()`), including for pre-existing legacy `'write'` grants. Bookings are completed in the customer portal.

### TOOL0002

**`confirm_cancel`** · `mcp/customerTools.ts`

**Removed (#1644)** · Heading retained to preserve ledger links. Removed from MCP tool discovery and handlers. Direct calls to the tool or `/rpc/mcp_confirm_booking_action` are denied at both route and PostgreSQL layers (`supabase/migrations/20270102120000_mcp_read_only_enforcement.sql`: `42501` `oauth_endpoint_denied` and unconditional `42501` `oauth_write_disabled`), including for pre-existing legacy `'write'` grants. Cancellations are completed in the customer portal.

### TOOL0003

**`confirm_reschedule`** · `mcp/customerTools.ts`

**Removed (#1644)** · Heading retained to preserve ledger links. Removed from MCP tool discovery and handlers. Direct calls to the tool or `/rpc/mcp_confirm_booking_action` are denied at both route and PostgreSQL layers (`supabase/migrations/20270102120000_mcp_read_only_enforcement.sql`: `42501` `oauth_endpoint_denied` and unconditional `42501` `oauth_write_disabled`), including for pre-existing legacy `'write'` grants. Reschedules are completed in the customer portal.

### TOOL0004

**`disconnect_account`** · `mcp/customerTools.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` and `MCP_CUSTOMER_AUTH_ENABLED`, verified bearer. No current grant needed (flags default off). Empty input → calls `mcp_revoke_customer_grant({ p_client_id: identity.clientId })` and validates that the returned revocation count is a finite non-negative integer; HTTP errors, timeouts, or malformed/non-integer responses fail closed without claiming disconnection. Distinguishes active revocation (`revokedGrants > 0`, `alreadyDisconnected: false`) from already disconnected (`revokedGrants: 0`, `alreadyDisconnected: true`). Expires unused confirmations. This tool does not log out the browser session. No booking mutation. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0005

**`find_available_appointments`** · `mcp/customerTools.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` and `MCP_CUSTOMER_AUTH_ENABLED`, verified bearer plus a current read grant (flags default off). Date, one to four dog IDs and optional services → live drop-off availability via `computeAvailableDropOffs`, calling `mcp_get_customer_context` and capacity RPCs. Distinguishes an open day from a confirmed available slot. Omits personalised deposit state and summaries. No reservation; includes an explicit portal handoff link to book online. Read only. Repeat to refresh; no guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0006

**`get_profile`** · `mcp/customerTools.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` and `MCP_CUSTOMER_AUTH_ENABLED`, verified bearer plus a current read grant (flags default off). Empty input → runs ownership, approval and active-grant checks via `mcp_get_customer_context`, then returns minimal signed-in confirmation only (`signedIn: true`, `access: "read_only"`, optional `expiresAt`, and `portalUrl`). Returns no personal profile details (no ID, name, phone, email, address, deposit flags, or profile completion state). Read only. Repeat to refresh. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0007

**`get_salon_information`** · `mcp/booking.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` (flags default off). Empty input → `get_public_salon_facts` and public information. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `bookingServer` and `mcp/booking.test.ts`.

### TOOL0008

**`list_my_dogs`** · `mcp/customerTools.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` and `MCP_CUSTOMER_AUTH_ENABLED`, verified bearer plus a current read grant (flags default off). Empty input → own linked dogs, sizes, booking blockers/online eligibility and eligible services (no human PII or deposit flags), with an explicit portal link. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0009

**`list_my_upcoming_bookings`** · `mcp/customerTools.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` and `MCP_CUSTOMER_AUTH_ENABLED`, verified bearer plus a current read grant (flags default off). Empty input → own upcoming active appointments grouped by visit from the `customer_bookings` view (no personalised deposit or payment dumps), with an explicit portal handoff for changes or cancellations. An occupying row is not necessarily changeable. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0010

**`list_services_and_prices`** · `mcp/customerTools.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` and `MCP_CUSTOMER_AUTH_ENABLED`, verified bearer plus a current read grant (flags default off). Optional `dog_id` → service guide prices and standard add-ons subject to eligibility. Omits personalised deposit state and summaries, and includes an explicit portal handoff to book online. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0011

**`manage_bookings`** · `mcp/booking.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` (flags default off). Empty input → customer portal link. No booking data. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `bookingServer` and `mcp/booking.test.ts`.

### TOOL0012

**`open_staff_diary`** · `mcp/booking.ts`

**Gated** · `MCP_STAFF_ENABLED` (flags default off). Date → diary link only. Does not grant access. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `bookingServer` and `mcp/booking.test.ts`.

### TOOL0013

**`prepare_booking`** · `mcp/customerTools.ts`

**Removed (#1644)** · Heading retained to preserve ledger links. Removed from MCP tool discovery and handlers. Direct calls to the tool or `/rpc/mcp_prepare_booking_action` are denied at both route and PostgreSQL layers (`supabase/migrations/20270102120000_mcp_read_only_enforcement.sql`: `42501` `oauth_endpoint_denied` in `mcp_guard_api_request()` and unconditional `42501` `oauth_write_disabled` in `mcp_prepare_booking_action()`), including for pre-existing legacy `'write'` grants. Bookings are started in the customer portal.

### TOOL0014

**`prepare_cancel`** · `mcp/customerTools.ts`

**Removed (#1644)** · Heading retained to preserve ledger links. Removed from MCP tool discovery and handlers. Direct calls to the tool or `/rpc/mcp_prepare_booking_action` are denied at both route and PostgreSQL layers (`supabase/migrations/20270102120000_mcp_read_only_enforcement.sql`: `42501` `oauth_endpoint_denied` and unconditional `42501` `oauth_write_disabled`), including for pre-existing legacy `'write'` grants. Cancellations are handled in the customer portal.

### TOOL0015

**`prepare_reschedule`** · `mcp/customerTools.ts`

**Removed (#1644)** · Heading retained to preserve ledger links. Removed from MCP tool discovery and handlers. Direct calls to the tool or `/rpc/mcp_prepare_booking_action` are denied at both route and PostgreSQL layers (`supabase/migrations/20270102120000_mcp_read_only_enforcement.sql`: `42501` `oauth_endpoint_denied` and unconditional `42501` `oauth_write_disabled`), including for pre-existing legacy `'write'` grants. Reschedules are handled in the customer portal.

### TOOL0016

**`suggest_grooming_days`** · `mcp/booking.ts`

**Gated** · either audience flag (flags default off). Optional `from`, `to` and `limit` 1–14, default 5. `get_public_open_days` → open dates below capacity and links. London today through day 180, counts all rows except Cancelled including No-show. No holds. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `bookingServer` and `mcp/booking.test.ts`.

### RESOURCE0002

**`booking-widget-v2`** · `mcp/widget.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` and `MCP_CUSTOMER_AUTH_ENABLED` default off. A bearer is required. `registerBookingWidget` uses `registerUri` to return read-only HTML for `ui://smarter-dog/booking-widget-v2.html` (no in-chat write confirmation controls or personalised deposit rendering; MCP Apps `2026-01-26` handshake and strict CSP preserved). No independent grant check to read the widget. No mutation. A failed resource read can be retried. See `mcp/widget.test.ts`.

### RESOURCE0001

**`booking-widget`** · `mcp/widget.ts`

**Gated** · `MCP_CUSTOMER_ENABLED` and `MCP_CUSTOMER_AUTH_ENABLED` default off. A bearer is required. `registerBookingWidget` uses `registerUri` to return the same read-only HTML for `ui://smarter-dog/booking-widget.html`. No independent grant check to read the widget. No mutation. A failed resource read can be retried. See `mcp/widget.test.ts`.
