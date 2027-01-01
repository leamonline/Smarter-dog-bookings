# Making a booking

Choose the right owner and dogs, agree services and a drop-off, then check the saved appointment for every dog. If confirmation stalls, look in the diary before submitting again. An available time is an offer until the database accepts the write.

## Staff diary · Reachable

1. From the week, Today or Inbox, `src/components/modals/NewBookingModal.jsx` collects dog, service, date, slot and contact choices. Check pregnancy, missing size, blocked preferences, existing bookings and the [capacity rules](../business-rules.md). A conversation link must belong to that owner.
2. `src/hooks/useBookingActions.ts` and `src/hooks/useStaffAppData.ts` pass the selection to `commitBookingList`. `src/supabase/hooks/useBookings.ts` uses `addBooking` for a single optimistic insert with UUID and rollback on error. `addBookingGroup` calls [`create_staff_booking_group`](../functions/database-2.md#rpc0057) for a date.
3. The staff invoker accepts 1–10 rows, locks slots in order, rejects a duplicate dog and slot, uses supplied size then dog fallback and creates visit membership by owner. Repeated instances of the same dog can split visits. The staff group operation need not set `group_id`. Date groups can complete independently. A partially failed series needs a date-by-date read.
4. Recurrence in New Booking uses the whole number of intervals fitting 52 weeks and can skip unavailable later dates. `src/components/modals/ChainBookingModal.jsx` allows up to ten appointments at intervals of at least one week, initially six weeks, with override decisions per link. `src/components/modals/dog-card/DogChainBooking.jsx` saves sequentially with a shared group identifier, always by dog id. Dates save independently. Any that are refused stay in the dialog, listed as not saved, and confirming again sends only those.
5. The inserted rows go through calendar, ownership, capacity, payment and notification triggers. A confirmation can be suppressed for unpaid deposits or a no-contact choice. Staff should check delivery history independently.

## Portal · Reachable after approval

1. `src/components/customer/CustomerDashboard.jsx` opens `src/components/customer/booking/BookingWizard.tsx`. `src/engine/repeatBooking.ts` builds a seed from up to four dogs on the latest qualifying date. `resolveRepeatSeed` rereads dogs and skips missing, pregnant or unconfirmed dogs. Puppy service is not carried forward. `src/hooks/customerBooking/useRepeatBooking.ts` checks an existing draft.
2. `src/components/customer/booking/DogSelection.tsx` asks for an unsized dog to be checked. `src/supabase/repositories/dogsRepo.ts` calls [`request_dog_size_check`](../functions/database-5.md#rpc0220). [`raise_dog_size_check_todo`](../functions/database-4.md#rpc0195) keeps one open task per qualifying dog. Confirmation or archive closes it. The customer waits instead of selecting a guessed size.
3. Choose services and extras, then a date and group drop-off. `SlotSelection` filters the visible grid and the wizard rereads occupancy, blocked seats and immediate availability before submitting. Matching the drop-off does not guarantee the original assignment is still free.
4. [`create_customer_booking_group`](../functions/database-2.md#rpc0053) validates the approved profile and 1–4 distinct owned, sized dogs, acquires ordered locks and inserts the group atomically. New rows start Booked, unconfirmed and due at pickup, with a shared group identifier only for multiple dogs. The database can refuse a race even after a successful preflight.
5. A known lost slot returns the customer to selection. On an uncertain response use history to resolve the pending attempt. A fresh create has no general exactly-once command receipt. The success view must also surface a [deposit obligation](money.md) if present.

## Other channels

1. **Gated** iPhone · `ios/SmarterDog/BookingFlowModel.swift` rereads the drop-off and delegates to `ios/SmarterDog/SupabaseBookingClient.swift` using the customer group RPC. If rereading is unavailable the write can proceed to SQL. `BookingConfirm` attempts recovery after uncertain submission. See [native restrictions](../features/iphone.md).
2. **Gated** WhatsApp Flow · an eligible linked conversation gets a session, then the customer selects dogs, services and time. [`create_whatsapp_booking_group`](../functions/database-2.md#rpc0060) is service-only with explicit owner, 1–4 dogs and atomic insertion. The size fallback differs from the portal. [Flow screens and retries](../features/whatsapp.md).
3. **Partial** AI proposal · `saveBookingAction` stages a suggestion. `src/supabase/hooks/inbox/useBookingActionDecisions.ts` handles a staff decision. [`apply_whatsapp_booking_action`](../functions/database-1.md#rpc0006) locks a pending or confirmed proposal, validates dog and human, creates one booking and marks the action applied. It cannot enact a proposed change or cancellation. The **Dormant** automatic model path has contradictory risk requirements.
4. **Gated** MCP · public tools hand off. Authenticated tools can prepare then confirm a real booking under a customer grant. A two-minute confirmation is not a hold. [MCP permissions and receipts](../features/mcp.md).
5. Emergency invitations and waitlist offers lead to distinct [reservation checks](exceptions.md). They do not grant general permission to bypass the diary.

**Evidence** · `src/security/staffBookingGroupRpc.test.ts`, `src/engine/repeatBooking.test.ts`, `supabase/tests/239_dog_size_check_todo.test.sql`, `supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql`, `ios/AuthCoreTests/BookingFlowModelGroupTests.swift`, `mcp/customerTools.test.ts`, `src/lib/whatsapp/flowBooking.test.ts`.
