# HTTP and MCP contracts

[OAuth journey](../features/mcp.md) · [Edge HTTP routes](edge.md) · [Vercel rewrites](../features/routing.md)

MCP calls are POST requests to the audience endpoint using the tool name. Switches are server environment variables and default off. A supplied Origin must match the configured public origin. Authenticated mode also protects the base customer tools. A public link never confers a session. Public Supabase reads use a five-second timeout. Authenticated requests have eight seconds and no automatic retry. For group changes the key is group ID plus date or a single booking ID, not visit ID. A reason takes 1–200 characters when supplied. A per-dog service overrides the common service, then the first eligible choice applies. New bookings check profile completion and one to four distinct dogs.

### HTTP0001

**`/api/mcp/customer`** · `api/mcp/customer.ts`

**Gated** · POST · bookingHandler, MCP_CUSTOMER_ENABLED. Public tools by default once enabled. MCP_CUSTOMER_AUTH_ENABLED requires a verified customer bearer for the whole endpoint and adds account tools. See `mcp/booking.ts`. Disabled, preview or forced offline returns 404. Absent Origin is allowed. Mismatch returns 403, malformed server origin 500 and unsupported method 405. Invalid bearer in authenticated mode returns 401 and discovery information. Stateless MCP request → protocol response or error. Retry semantics belong to each tool. Tests · `mcp/booking.test.ts`.

### HTTP0002

**`/api/mcp/staff`** · `api/mcp/staff.ts`

**Gated** · POST · bookingHandler, MCP_STAFF_ENABLED. Public dates and a link to the staff diary. The browser still requires staff sign-in. No staff data tool. See `mcp/booking.ts`. Disabled, preview or forced offline returns 404. Absent Origin is allowed. Mismatch returns 403, malformed server origin 500 and unsupported method 405. The staff handler has no identity gate. Stateless MCP request → protocol response or error. Retry semantics belong to each tool. Tests · `mcp/booking.test.ts`.

### HTTP0003

**`/api/oauth-consent`** · `api/oauth-consent.ts`

**Gated** · GET or HEAD · consentPageHandler in mcp/consentPage.ts. Serves the authentication and consent page. Login and grant changes happen through separate Auth and RPC requests. Only MCP_CUSTOMER_AUTH_ENABLED is required, off by default. Disabled, preview or forced offline returns 404. Bad method returns 405, configuration failure 503. No MCP Origin check. Safe to repeat page or metadata retrieval. Tests · `mcp/consentPage.test.ts` and `mcp/oauth.test.ts`.

### HTTP0004

**`/api/oauth-protected-resource`** · `api/oauth-protected-resource.ts`

**Gated** · GET, HEAD or OPTIONS · protectedResourceHandler in mcp/oauth.ts. Serves discovery metadata. No account mutation. Only MCP_CUSTOMER_AUTH_ENABLED is required, off by default. Disabled, preview or forced offline returns 404. Bad method returns 405, configuration failure 503. No MCP Origin check. Safe to repeat page or metadata retrieval. Tests · `mcp/consentPage.test.ts` and `mcp/oauth.test.ts`.

### TOOL0001

**`confirm_booking`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Receipt for create_customer_booking_group including saved deposit information when available. Write permission. Requires confirmation_id, payload_hash and customer_confirmed true. mcp_confirm_booking_action locks and verifies the stored action, replays a matching consumed receipt before checking expiry on unused requests. Conflicts require review. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0002

**`confirm_cancel`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Receipt from cancel_customer_booking. The notice and ownership gates are rechecked. Write permission. Requires confirmation_id, payload_hash and customer_confirmed true. mcp_confirm_booking_action locks and verifies the stored action, replays a matching consumed receipt before checking expiry on unused requests. Conflicts require review. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0003

**`confirm_reschedule`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Receipt from reschedule_customer_booking. A staff override can require staff handling. Write permission. Requires confirmation_id, payload_hash and customer_confirmed true. mcp_confirm_booking_action locks and verifies the stored action, replays a matching consumed receipt before checking expiry on unused requests. Conflicts require review. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0004

**`disconnect_account`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer. No current grant needed (flags default off). Empty input → mcp_revoke_customer_grant, count revoked and invalidation of unused confirmations. Repeat can revoke zero. This tool does not log out the customer. Check the returned count. No booking mutation. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0005

**`find_available_appointments`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Date, one to four dog IDs and optional services → computed drop-offs. No reservation. Capacity can change. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0006

**`get_profile`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Empty input → linked account identity from mcp_get_customer_context. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0007

**`get_salon_information`** · `mcp/booking.ts`

**Gated** · MCP_CUSTOMER_ENABLED (flags default off). Empty input → get_public_salon_facts and public information. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `bookingServer` and `mcp/booking.test.ts`.

### TOOL0008

**`list_my_dogs`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Empty input → linked dogs, sizes, booking blockers and eligible services. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0009

**`list_my_upcoming_bookings`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Empty input → grouped future or current appointments. An occupying row is not necessarily changeable. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0010

**`list_services_and_prices`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Optional dog_id → service and price choices subject to eligibility. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0011

**`manage_bookings`** · `mcp/booking.ts`

**Gated** · MCP_CUSTOMER_ENABLED (flags default off). Empty input → customer portal link. No booking data. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `bookingServer` and `mcp/booking.test.ts`.

### TOOL0012

**`open_staff_diary`** · `mcp/booking.ts`

**Gated** · MCP_STAFF_ENABLED (flags default off). Date → diary link only. Does not grant access. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `bookingServer` and `mcp/booking.test.ts`.

### TOOL0013

**`prepare_booking`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Date, drop-off, dog IDs, optional service map and add-ons → proposal, deposit summary and confirmation identity. Does not reserve a slot. Write permission. Optional idempotency_key up to 128 characters. mcp_prepare_booking_action stores a two-minute confirmation. An omitted key generates a new UUID each time. With the same key, action and hash the original ID and expiry are returned even after use or expiry. A different action or hash is refused. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0014

**`prepare_cancel`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Booking ID and optional reason → cancellation summary. Same-day consequences require particular attention. Write permission. Optional idempotency_key up to 128 characters. mcp_prepare_booking_action stores a two-minute confirmation. An omitted key generates a new UUID each time. With the same key, action and hash the original ID and expiry are returned even after use or expiry. A different action or hash is refused. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0015

**`prepare_reschedule`** · `mcp/customerTools.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED, verified bearer plus a current grant (flags default off). Booking ID, new date, drop-off and optional reason → move proposal. Current visit excluded from same-day capacity calculation. Write permission. Optional idempotency_key up to 128 characters. mcp_prepare_booking_action stores a two-minute confirmation. An omitted key generates a new UUID each time. With the same key, action and hash the original ID and expiry are returned even after use or expiry. A different action or hash is refused. Invalid schema or an unavailable dependency can refuse the call. See `registerCustomerAuthenticatedTools` and `mcp/customerTools.test.ts`.

### TOOL0016

**`suggest_grooming_days`** · `mcp/booking.ts`

**Gated** · either audience flag (flags default off). Optional from, to and limit 1–14, default 5. get_public_open_days → open dates below capacity and links. London today through day 180, counts all rows except Cancelled including No-show. No holds. Read only. Repeat to refresh. No guarantee of the same snapshot. Invalid schema or an unavailable dependency can refuse the call. See `bookingServer` and `mcp/booking.test.ts`.

### RESOURCE0002

**`booking-widget-v2`** · `mcp/widget.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED default off. A bearer is required. registerBookingWidget uses registerUri to return the same HTML for `ui://smarter-dog/booking-widget-v2.html`. No independent grant check to read the widget. No independent mutation. A failed resource read can be retried. See `mcp/widget.test.ts`.

### RESOURCE0001

**`booking-widget`** · `mcp/widget.ts`

**Gated** · MCP_CUSTOMER_ENABLED and MCP_CUSTOMER_AUTH_ENABLED default off. A bearer is required. registerBookingWidget uses registerUri to return the same HTML for `ui://smarter-dog/booking-widget.html`. No independent grant check to read the widget. No independent mutation. A failed resource read can be retried. See `mcp/widget.test.ts`.
