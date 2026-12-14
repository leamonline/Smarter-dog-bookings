# Recover new bookings when the reply is lost

Status: Active  
Issue: #1485  
Base: main aa9f2a7dac9039c0cc238ac07be4069645c905fe  
Last verified: 2026-12-14  
Owners: customer portal and iOS booking clients  
Dependencies: None  
Related requirements: REQ-UX-001, REQ-A11Y-001, REQ-POL-001  
Related ADRs: ADR 002

## Goal

After an uncertain new booking, the customer can look for their appointment without submitting it again.

## Why

A missing response can follow a successful transaction. A second confirmation can repeat a write. A partial match can also give false reassurance.

## Current behaviour

At the base revision, simulated response loss allowed two portal submissions. The iPhone model blocked another create, but the main screen lacked the read-only check. A single matching dog settled a multi-dog request in Debug. These are offline observations.

## Desired behaviour

Retain known refusals and preflight retries. After an ambiguous write show a focused recovery state, a read-only check and a route back to appointments. A complete, unique match can show the existing appointment. Failed, stale, ambiguous and partial reads must not confirm it or quote a deposit.

## Scope

New bookings in the portal wizard and BookGroomView. Include their data adapters, tests and documentation.

## Non-goals

No changes to rescheduling, WhatsApp, staff operations, booking policy, availability, payments, app rollout or delivery. No claim of exactly-once writes across devices.

## Relevant code

- [BookingWizard](../../../src/components/customer/booking/BookingWizard.tsx) and [receipt](../../../src/components/customer/booking/SavedBookingReceipt.tsx)
- [BookingFlowModel](../../../ios/SmarterDog/BookingFlowModel.swift) and [BookGroomView](../../../ios/SmarterDog/BookGroomView.swift)
- [Creation RPC](../../../supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql)

## Architecture

Keep the existing create command and authenticated reads. Compare the requested date, individual dog slots and services, distinct saved IDs and appointment membership. Never combine separate groups. A match establishes a current appointment, not which network attempt created it.

## Data/database changes

None. PostgreSQL remains authoritative for ownership, capacity and atomic creation.

## API changes

Client-only recovery reads. Preserve create_customer_booking_group and its arguments.

## UI changes

Replace the uncertain submit action with a check and an exit. Keep the same portal history entry read-only on reload. Keep known successes on the existing receipt path.

## Security/privacy considerations

Use customer-scoped reads under RLS. Keep names, credentials and payment information out of recovery storage and telemetry. Treat browser history as untrusted.

## Dependencies

No server rollout. Keep the iOS release switches and inactive visit commands unchanged.

## Risks

Overlapping requests or stale rows can mislead customers. Guard concurrent checks, preserve the submitted choices and verify complete membership. If no reliable answer is available, direct customers to the salon before rebooking.

## Migration/rollout

Review the draft PR and verify on synthetic data. Release clients independently through the existing process after approval. Revert the client changes to roll back. No database rollback.

## Implementation sequence

1. Reproduce lost replies and incomplete reads with isolated fixtures.
2. Implement the portal state and receipt handoff.
3. Connect iPhone recovery and tighten matching.
4. Verify both clients and record evidence in the PR.

## Testing

Run targeted BookingWizard, repository and recovery tests, Swift booking tests, an unsigned simulator build and the repository docs, lint, typecheck, migrations, test and build checks. Simulate a commit with a dropped reply, a request that never arrived and a delayed read. Count writes separately from reads.

## Observability

Keep existing refusal and failure diagnostics. Inspect synthetic write counts and returned appointment IDs. Do not infer a database failure from a missing response.

## Documentation updates

Update customer flows and the iPhone contract. No runtime prompt or policy changes.

## Definition of done

Both clients recover with reads alone, known refusals remain actionable, partial results stay uncertain, and verification evidence and release limits are recorded. Complete the plan after reviewed release evidence.

## Open questions

A durable request identity would support stronger cross-device attribution. This would need separate server design.
