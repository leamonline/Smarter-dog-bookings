# WhatsApp conversations and Flow

**Reachable** inbound and staff handlers with the relevant credentials. **Gated** automatic replies, booking entry, management and broadcasts. A deployed Flow, approved templates and callback routing are **Unknown** until verified independently.

## Triage, proposal and response

1. The [message journey](../workflows/messaging.md) persists the event and the agent claims the conversation. `supabase/functions/whatsapp-agent/handler.ts` handles STOP, structured replies and deterministic work before model output. [`AI_ASSISTANT_ENABLED`](../configuration.md#flag0001) defaults on. Turning it off still permits intake and escalation.
2. Existing customers normally skip the model path. [`AI_KNOWN_CUSTOMER_REVIEW_DRAFTS`](../configuration.md#flag0005) defaults off. If enabled, eligible `ai_handling` booking proposals can produce a held draft without applying an action. [ADR 012](../../architecture/decisions/012-review-drafts-for-known-customers.md) is proposed.
3. For an unknown lead, `isLeadComplete` needs owner names, dog name, breed, age, coat condition and preferred day. After summary confirmation `createNewCustomerRecords` can reuse a matching lead, insert the dog and link the conversation. A failed link can leave partial records. Check existing rows before retrying.
4. [`AI_AUTO_SEND_LOW_RISK`](../configuration.md#flag0003) defaults off. Eligible FAQ, greeting, small talk and time confirmation still require conversation auto-send, low risk and no handover. An AI-initiated send must also pass global `ai_whatsapp_settings.enabled` and customer `ai_whatsapp_allowed` checks. Read failures deny. Staff manual replies are separate.
5. The soft [`AI_BOOKING_DAILY_CAP`](../configuration.md#flag0004) defaults to five staged actions per conversation. Counting and writing are separate. `saveBookingAction` can persist a pending proposal. Staff use `src/components/views/inbox/thread/BookingActionPanel.jsx`. The automatic model branch is **Dormant** because `supabase/functions/_shared/agentRisk.ts` requires low risk for intents that start at medium. Deterministic management is independent.

## Booking and changes

1. [`WHATSAPP_BOOK_ENTRY_ENABLED`](../configuration.md#flag0049) defaults off and controls recognition, with a three-minute debounce. An existing start button has its own path. It needs linkage and `WHATSAPP_BOOKING_FLOW_ID`. Help and wrong-identity options hand over to staff.
2. `supabase/functions/whatsapp-flow-endpoint/index.ts` decrypts the envelope, verifies a configured Meta signature and uses a session with a default 24-hour lifetime. `handleFlow` handles health, acknowledgement, initialisation, back and exchange. Expired sessions prompt a restart.
3. `supabase/functions/_shared/flowBooking.ts` filters pregnant or unsized dogs, can raise a size task, gathers services and extras for up to four dogs and offers grouped dates over a 60-day window. A submission rechecks ownership, size and allocation. A recoverable conflict can offer another time once. [`create_whatsapp_booking_group`](../functions/database-2.md#rpc0060) commits as a service caller. The success response alone does not settle deposits.
4. [`WHATSAPP_MANAGE_BOOKING_ENABLED`](../configuration.md#flag0050) defaults off. `handleManageBooking` considers Booked or Reconfirmed visits from London today, grouped by group ID and date or solo. A multi-visit choice uses a ten-minute nonce. Missing or stale selections require a reread or staff task. `supabase/functions/_shared/manageBooking.ts` allows cancellation before start and moves at least 24 hours ahead.
5. Cancellation stages an action. `supabase/functions/_shared/confirmButtons.ts` claims before sending and gives a 24-hour confirmation window. A rejection ends the proposal. A late response creates work for staff. A positive decision checks the conversation and invokes [`cancel_whatsapp_booking_by_id`](../functions/database-1.md#rpc0032). Inspect partial counts. A thrown send can restore pending even if acceptance was unclear.
6. For a move the Flow reuses dogs and services, checks the old snapshot and invokes [`reschedule_whatsapp_booking_group`](../functions/database-5.md#rpc0224). A matching receipt can replay through [`replay_whatsapp_reschedule_receipt`](../functions/database-5.md#rpc0217). A changed snapshot needs reselection. The encrypted screens below are from the committed JSON, not proof of provider publication.

**Tests** · `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/functions/whatsapp-agent/__tests__/manageDeadEnds.test.ts`, `src/lib/whatsapp/manageBooking.test.ts`, `src/lib/whatsapp/rescheduleConfirm.test.ts`, `supabase/functions/apply-customer-confirm/expiry.test.ts`.

### FLOW0001

**`BOOKING_FAILED`** · `whatsapp-flows/appointment-booking.json`

Terminal result. Declared data keys · `message`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0002

**`CONFIRM`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `fine_print`, `summary`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0003

**`DOG_A`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `addons`, `heading`, `services`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0004

**`DOG_B`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `addons`, `heading`, `services`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0005

**`DOG_C`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `addons`, `heading`, `services`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0006

**`DOG_D`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `addons`, `heading`, `services`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0007

**`NO_PETS`** · `whatsapp-flows/appointment-booking.json`

Terminal result. Declared data keys · `message`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0008

**`SELECT_DATE`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `dates`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0009

**`SELECT_PET`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `pets`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0010

**`SELECT_TIME`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `date_label`, `error_message`, `show_error`, `time_heading`, `time_slots`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0011

**`SELECT_TIME_RETRY`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `date_label`, `error_message`, `time_heading`, `time_slots`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0012

**`SUCCESS`** · `whatsapp-flows/appointment-booking.json`

Terminal result. Declared data keys · `booking_ref`, `ref_line`, `summary`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.

### FLOW0013

**`WELCOME`** · `whatsapp-flows/appointment-booking.json`

Interactive screen. Declared data keys · `greeting`, `intro`. Handler · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `handleFlow`.
