# Overdue deposit protection

Status: Active
Issue: #1652
Base: main 5d28b1e743ff90bd59c7ed31940e4ed09a5a2344
Last verified: 2026-12-29
Owners: one writer for the database, staff action, delivery worker and tests
Dependencies: #1626, #1638, #1645, #1648, #1606
Related requirements: #1651 H16, [booking policy](../../specifications/booking-policy.md), [send outcomes](../../send-outcomes.md)
Related ADRs: [ADR 002](../../architecture/decisions/002-separate-visit-authority-from-policy-activation.md), ADR 005, ADR 015

## Goal

Preserve an appointment until a permitted overdue reminder has been delivered and six hours have elapsed. Release once only on positive evidence of non-payment.

## Why

A customer can have paid while a callback or transfer is still outstanding. Attendance confirmation changes no financial obligation.

## Current behaviour

The hourly deposit-auto-release job calls run_legacy_deposit_auto_release from 20260726144002. It can cancel a Booked row at the initial deadline and skip a Reconfirmed row. prepare_square_deposit_charge and settle_square_deposit_charge lock the booking. No provider or hosted state has been inspected.

## Desired behaviour

Protect pending, exempt, waived and paid cases. Count from the first matched delivery receipt. Refer early visits, blocked contact and uncertain results to an authorised manager immediately. Never silently retry a possible send.

## Scope

Legacy per-dog obligations, an operational SMS with delivery evidence, staff transfer checks, review cases and concurrency tests. The earlier decision to flag only in #1626 is superseded for verified non-payment by H16.

## Non-goals

No visit-policy activation, original deposit request, refund, Terminal reconciliation, payment capture, new bank feed, owner delegation or live messaging.

## Relevant code

See the new protect_overdue_deposits migration, deposit-reminder, sms-send, twilio-status, TodoModal and the existing Square deposit migration 20261212153400.

## Architecture

Use one durable case per booking. Snapshot visit membership, owner, terms and destination. Serialise on the same booking lock as Square. A pending or ambiguous result keeps the slot. Only a signed delivery event for the bound provider ID and recipient starts grace. A review task is visible while the send is unconfirmed.

## Data/database changes

Replace the scheduled function in place. Store claims and controls privately. Keep the dormant visit system out of scope. Preserve receipt history and use a system cancellation to avoid an absence. Keep enabled false on installation. A missing transfer entry cannot establish non-payment when transfer instructions are available.

## API changes

Only the service role can run dispatch and receipt events. The staff check records a bank reconciliation for a specific task and phase. Caller input cannot select an arbitrary deadline or payment result.

## UI changes

A protected entry in the staff to-do list identifies the visit and the check required. Use the normal payment screen for money received. Never confirm an unpaid transfer check from an incomplete statement. Use the staff dashboard for this action, including when starting from iPhone.

## Security/privacy considerations

Recheck owner, phone, number-wide STOP and conversation identity. No bank details in outbound text, logs or task payloads. Keep the provider ID private. SMS is the operational channel with a signed delivery receipt here. No fallback to another channel.

## Dependencies

Resolve migration ordering with #1626 before any release. Keep its initial request and carry-over work independent. Reconcile the types with #1606. #1638 owns reporting and #1645 owns Terminal exceptions. #620 remains in force.

## Risks

A provider may accept without delivering. A lost callback, unknown bank outcome or changed appointment must leave a visible review. The two-minute worker claim limit and 15-minute receipt wait are conservative operational safeguards. The task is visible immediately. After either timeout the workflow leaves the case with staff, even if evidence arrives later. Neither timeout releases a booking. The staff list is shared with authorised staff and does not guarantee a manager has read it.

## Migration/rollout

Rehearse the named migration on a separately authorised isolated stack. Check one scheduled job, grants, staff tasks and delivery configuration using stubs. Verify the final definition after #1626 and retire duplicate flag tasks before enabling. Deploy the callback and worker only under separate approval. Keep the database switch and DEPOSIT_REMINDERS_ENABLED off until the owner approves contact and automation. To halt, disable the database switch first, then the worker. Retain the evidence and manually reconcile outstanding holds. Never restore the old unconditional cancellation. Forward-fix rather than deleting data.

## Implementation sequence

1. Add the locked case transitions and replace the existing job.
2. Bind a single SMS attempt to verified delivery and expose transfer checks.
3. Exercise refusal, expiry and payment races and review the diff before a draft PR.

## Testing

Use synthetic pgTAP fixtures, two independent sessions, stubbed send and callback tests, staff component tests and the repository checks. Cover both sides of the policy boundary, group isolation, moves, pending and failed charges, the exact six-hour boundary and late delivery.

## Observability

Inspect the protected staff tasks and case states. Verify the actual booking and receipt before intervening. Do not retry a provider call on the basis of a missing log.

## Documentation updates

This plan records the release sequence and staff handover. Reconcile customer wording with #1658 and #1626 before activation.

## Definition of done

A proven unpaid obligation gets at most one reminder. Payment, uncertainty, a changed booking or an earlier appointment prevents unsafe release. A claimed implementation still needs database and release evidence before activation.

## Open questions

Verify the permitted SMS route and staff transfer process in rehearsal. Release approval and rollout date remain separate.

## Checkpoint

Issue #1652, branch codex/1652-deposit-protection at the base above. The issue checkpoint and draft PR hold current test evidence and release blockers.
