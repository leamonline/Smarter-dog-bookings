# Customer portal

**Reachable** at `/book` with a configured customer client. The staff sample switch alone does not provide a customer sandbox.

1. `src/index.jsx` selects the portal. `src/CustomerApp.jsx` routes rebooking links before normal Auth. Missing client configuration, loading, authentication, first password, unfinished signup, approval and profile completion take precedence over ordinary navigation. An error boundary handles a failed lazy view.
2. The customer dashboard reads account, dogs and visits. Editing contact details and dog cards uses owner-scoped calls. Customer trusted contacts are saved separately from salon records. Adding a portrait writes a private object and a pointer. [Signup](../workflows/customers.md) and [records](../workflows/records.md) explain refusals, account collisions and cleanup.
3. `/book/new` starts dog selection, service and extra choices, availability and confirmation. Repeat, move and waitlist offer can supply a starting state. A previewed time can disappear. Confirm the saved row and any transfer instructions. The ordinary card entry path described for the iPhone debug build does not establish web card acceptance.
4. Appointment cards surface history, change actions and calendar options. The database rechecks ownership, timing, status, receipts and policy. Staff-assisted changes do not immediately move the visit. Recheck pending requests before starting another.
5. `src/supabase/hooks/useCustomerCalendarFeed.ts` obtains a scoped feed through [`get_or_create_calendar_feed_token`](../functions/database-3.md#rpc0113). Rotation invalidates the old subscription. A downloaded event is a snapshot. A failed calendar request does not affect the appointment. See [integrations](../integrations.md).

[Booking](../workflows/booking.md) · [Changes](../workflows/changes.md) · [Offers and rebooking](../workflows/exceptions.md) · [Component register](web-components.md).

**Evidence** · `src/CustomerApp.loading.component.test.jsx`, `src/CustomerApp.breachPassword.component.test.jsx`, `src/supabase/hooks/useCustomerCalendarFeed.component.test.jsx`, `supabase/tests/100_customer_write_permissions.test.sql`.
