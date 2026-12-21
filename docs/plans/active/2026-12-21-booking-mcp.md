Status: Active
Issue: #1549
Base: main 77f890a3
Last verified: 2026-12-21
Owners: api/mcp, mcp, package and test configuration
Dependencies: None
Related requirements: #1549 acceptance criteria
Related ADRs: None

### Goal

Let an MCP client suggest grooming days and provide a link to finish in the appropriate application.

### Why

The public calendar can narrow a search without sharing a customer session with an assistant.

### Current behaviour

The [calendar migration](../../../supabase/migrations/20260807120000_public_availability_calendar.sql) resolves the next 180 days plus today in London. The wizard accepts a date suggestion unless restoring a draft or rescheduling. Hosted behaviour is unverified.

### Desired behaviour

Only suggest open days below the daily cap. Never imply that a time or a place for a particular dog is available.

### Scope

Separate customer and staff Streamable HTTP endpoints with independent switches.

### Non-goals

No booking mutations, staff data, assistant sign-in or production activation.

### Relevant code

[Handler](../../../mcp/booking.ts), [wizard](../../../src/components/customer/booking/BookingWizard.tsx) and [week navigation](../../../src/hooks/useWeekNav.ts).

### Architecture

One stateless SDK server per POST. GET and DELETE return 405. Clients should omit Origin or use the canonical site origin.

### Data/database changes

None. Use only the existing anonymous get_public_open_days RPC.

### API changes

Both endpoints offer suggest_grooming_days with optional inclusive ISO dates from and to. Results include at most ten links in chronological order. The customer endpoint adds manage_bookings and the staff endpoint adds open_diary with a required date.

### UI changes

None. Links use the canonical site and existing sign-in screens.

### Security/privacy considerations

Both endpoints are public when enabled. The staff URL grants no privileges. Do not send customer details, cookies or access tokens. Use only VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (legacy fallback VITE_SUPABASE_ANON_KEY) for the public calendar.

### Dependencies

The Node runtime, MCP TypeScript SDK and Zod.

### Risks

Capacity can change after lookup. Only the authenticated booking flow can confirm a visit. Preview links also point to the canonical site.

### Migration/rollout

Leave both flags unset. After separate approval, set MCP_CUSTOMER_ENABLED=true for /api/mcp/customer or MCP_STAFF_ENABLED=true for /api/mcp/staff and redeploy. Connect a Streamable HTTP client to the approved host and path. Verify discovery and links without submitting a booking. Remove the relevant flag and redeploy to restore 404.

### Implementation sequence

Check the RPC and route contracts, register audience-specific tools, then verify both transports with synthetic data.

### Testing

Run npx vitest run mcp/booking.test.ts. Check tool isolation, link targets, cap filtering, origin rejection, disabled routes and failed RPCs.

### Observability

Check HTTP status and tool errors separately. A calendar failure returns a tool error even on HTTP 200. Avoid logging request bodies.

### Documentation updates

This plan includes operator instructions and rollback.

### Definition of done

Both clients can discover and call their tools over loopback with synthetic calendar results and failures.

### Open questions

Hosted enablement and choice of external client require a separate decision.

### Checkpoint

The earlier local commit described in #1549 was unavailable. Rebuilt against main 77f890a3. Four SDK tests passed on loopback on 2026-12-21. Next step is review before any hosted work.
