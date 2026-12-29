# Booking rules approved on 28 December 2026

**Owner decision · R1–R14 approved for implementation.** These rules describe what the salon wants each channel to do. They do not establish which features are running. No activation date was set.

The [system reference](README.md) describes code at `de8de6a`. This addendum records the later decisions against [main at cd7838d](https://github.com/leamonline/Smarter-dog-bookings/tree/cd7838df4c537f9f94b3afd5aec4915586a088a2). Its R numbers follow the second review. The [earlier twelve decisions on PR #1637](https://github.com/leamonline/Smarter-dog-bookings/pull/1637#issuecomment-8165579986) retain their own numbering.

## Where to find the acceptance tests

| Work package | Rules to verify | GitHub acceptance criteria |
|---|---|---|
| 1. Deposits and checkout | R1–R3 | [#1645](https://github.com/leamonline/Smarter-dog-bookings/issues/1645) |
| 2. Capacity and eligibility | R4, R8, R9, R14 | [#1646](https://github.com/leamonline/Smarter-dog-bookings/issues/1646) |
| 3. Confirmations, reminders and reschedule notices | R5, R6, R11 | [#1647](https://github.com/leamonline/Smarter-dog-bookings/issues/1647) |
| 4. Booking policy and permissions | R7, R10, R12, R13 and the decision record | [#1648](https://github.com/leamonline/Smarter-dog-bookings/issues/1648) |
| 5. iPhone release readiness and self-service parity | R1–R14 where applicable to the app and its services | [#1649](https://github.com/leamonline/Smarter-dog-bookings/issues/1649) |

The issues own implementation progress and evidence. Examples below illustrate the decisions. They use fictional appointments.

## R1 · Confirming attendance does not settle a deposit

A customer can confirm a visit and still owe the deposit. Keep the requirement, outstanding amount, deadline and applicable overdue treatment when the status changes from Booked to Reconfirmed. A reply cannot count as payment, waiver or exemption.

An unresolved card attempt still protects the appointment under [#1638](https://github.com/leamonline/Smarter-dog-bookings/issues/1638). A timeout alone does not prove failure. After a definitive outcome, apply the existing payment policy once. This decision leaves the general handling of overdue deposits open to its separate review.

## R2 · Review any Terminal amount difference

Before completing checkout, compare the requested amount with the amount verified by Square. If staff requested £47 and Square took £46 or £48, retain both amounts and the receipt. Show the difference to staff and require a recorded review before marking the appointment paid in full. Count money actually received once. An uncertain result still needs reconciliation.

## R3 · Escalate a possible double payment

If a Terminal payment succeeds after staff have already taken cash or another payment for the same balance, preserve both receipts. Create one **urgent Needs Attention** case for staff to reconcile. Repeated callbacks must not multiply cases or receipts. Record the resolution. This decision does not authorise automatic refunds or change the existing Terminal check interval.

See [deposits and checkout](workflows/money.md) and [ADR 011 on payment history](../architecture/decisions/011-booking-payment-history.md).

## R4 · Protect the space around a 09:00 large dog

With a large dog at 09:00, **08:30 must stay empty and 10:00 may have at most one occupied seat**. Check the resulting diary in either booking order. This applies to individual and group bookings, edits, moves and concurrent saves. The database makes the final decision.

The explicit exception uses the staff override control. Under [the existing capacity decision in #1640](https://github.com/leamonline/Smarter-dog-bookings/issues/1640), only an owner may approve it and must record a reason. An ordinary staff login alone gives no override. See [ADR 001](../architecture/decisions/001-postgresql-capacity-authority.md).

## R5 · Confirm one dated appointment

Apply a reply only to the appointment referenced by the reminder, including its verified group of dogs. Other visits for that customer stay unchanged, even on the same day. A recent reminder, matching name or recurring group identifier alone is insufficient. If a reply could refer to two visits, ask staff to resolve it before making a change. Repeating a valid reply has no further effect.

See [ADR 005 on ambiguous groups](../architecture/decisions/005-fail-closed-on-ambiguous-legacy-visit-grouping.md) and [the reminder workflow](workflows/messaging.md).

## R6 · Pause reminders when closure status is unknown

If the diary check fails, hold the reminder and retry the check automatically. If the salon is closed, suppress that reminder. If the date is open, recheck that the appointment, recipient and reminder are still eligible before sending once. A successful lookup with no explicit closure differs from a failed lookup.

Alert staff if the check remains unresolved. Keep the appointment intact. Retrying the diary check never permits a second send when the first delivery outcome is unknown. The retry interval and alert threshold are implementation details to document and test.

## R7 · Charge one £10 deposit per scheduled visit after formal activation

For a visit requiring a deposit, apply the selected rule to the visit as a whole. Credit the payment once against the final bill.

| Example | Legacy calculation | Approved calculation after activation |
|---|---:|---:|
| One dog, one visit | £10 | £10 |
| Two dogs together, one visit | £20 | £10 |
| Four dogs together, one visit | £40 | £10 |
| Two separate visits, one dog each, both requiring a deposit | £20 | £20 |

Keep the current calculation until formal activation. Respect existing receipts and the applicable transition rules. Resolve uncertain visit membership before collecting money. Same owner and date alone do not establish one visit.

This confirms the deposit unit in the [signed design routed by the booking specification](../specifications/booking-policy.md). It does not activate the rest of that design. See [ADR 002](../architecture/decisions/002-separate-visit-authority-from-policy-activation.md).

## R8 · Use one configurable booking horizon

All customer channels use the same server setting for new, repeat and rescheduled dates. The default is **180 calendar days ahead**, measured in Europe/London. Day 180 is included. Day 181 is outside the default window. Recheck on save. A later reduction does not cancel existing bookings.

This does not relax same-day release rules, staff permissions or [ADR 007 on limited capacity reads](../architecture/decisions/007-customer-capacity-read-disclosure.md). Public availability and read-only MCP results must respect the same applicable window.

## R9 · Assess Puppy Groom age on the appointment date

The dog must be **under six months on the day of the groom**. The day before its six-month anniversary is eligible. The anniversary itself is too late. Check again after a move or repeat request. If the date of birth is missing or unreliable, require staff approval before accepting Puppy Groom. A known over-age dog needs another service.

## R10 · Let customers book again with fresh checks

Customers may start a new booking from an eligible previous visit. Copy suitable dogs and service choices into a draft. Recheck dog eligibility, size, age, services, extras, current prices, opening dates and capacity. Show changes for review before confirmation. Do not carry over a payment, waiver, capacity exception or confirmed status.

Keep history visibility and repeat availability as separate controls. Honour the applicable settings. Approval of the feature does not switch it on. See [the booking journey](workflows/booking.md).

## R11 · Support automatic reschedule email

When staff choose **Move and send**, support email for an eligible recipient whose channel choice permits it. Include the correct new date and local time. **Move only** sends nothing. A failed move creates no change notice.

Check consent and the current recipient before dispatch. Show the booking result separately from each delivery result. If email is unavailable, refused or uncertain, show staff the appropriate follow-up. Do not ignore an opt-out, silently switch channels, repeat the move or resend an uncertain message.

See [messaging policy](../messaging-policy.md), [send outcomes](../send-outcomes.md) and [ADR 003](../architecture/decisions/003-separate-operation-success-from-notification-delivery.md). Email support does not authorise live customer contact.

## R12 · Reserve holiday closures for owners

Only an owner may create, change or retire a salon holiday closure. Require the reopening date to be explicitly marked open. A normally open weekday is insufficient. Check both conditions on the server. Reject invalid changes without altering the notice or diary.

Removing or shortening a notice leaves prior closures and rearrangement tasks for staff to review. This narrows the staff permission in [ADR 010](../architecture/decisions/010-holiday-notices-operational-closures.md) and preserves its reopening requirement. The decision concerns scheduled holidays. Ordinary day edits and emergency procedures retain their own rules.

## R13 · Recalculate automatic deposit requirements after a correction

When staff correct a mistaken no-show, recalculate the automatic deposit requirement using [ADR 015](../architecture/decisions/015-same-day-cancellation-is-a-no-show.md). Count distinct qualifying London dates in the existing 12-month window, respecting the original start date. Two or more dates trigger the requirement. Multiple dogs missing one date count once.

| After correction | Effect on future booking requirements |
|---|---|
| Two qualifying dates become one | Remove the automatic requirement only |
| Three dates become two | Keep the automatic requirement |
| Another qualifying no-show remains on the corrected date | That date still counts once |
| Staff independently required a deposit | Preserve the manual requirement regardless of the count |
| The origin of a requirement cannot be established | Keep it in place for staff review |

This narrowly changes the staff-only clearing rule following a staff correction. It does not authorise general time-based clearing, retroactive charges or automatic refunds.

## R14 · Require a confirmed size for AI-assisted bookings

AI must never assume an unsized dog is small. If any dog lacks a confirmed size, stop the booking and route it to size review. Check the stored size again when a proposal is accepted or automation attempts a write. No partial group booking. Staff approval of the proposal alone cannot supply the missing size.

[AI permissions in #1641](https://github.com/leamonline/Smarter-dog-bookings/issues/1641) still apply. No automatic sending or autonomous booking is enabled by this decision.

## Boundaries before release

- **Cancellation and attendance.** Preserve the [separate 24-hour cancellation decision](https://github.com/leamonline/Smarter-dog-bookings/issues/1640) for the intended financial outcome. Exactly 24 hours qualifies for the refund or credit choice. Below that threshold, the existing decision provides for forfeiture by default with staff exceptions. ADR 015 separately governs same-day attendance classification. R13 changes the consequence of a correction only.
- **Activation.** Before any transition, reconcile the July design’s previous-day 15:00 deadline, deposit handling and existing-visit protections with later decisions. No new rescheduling deadline, activation instant or wholesale policy switch was approved. Preserve the [programme gate](../../ROADMAP.md) and [#620](https://github.com/leamonline/Smarter-dog-bookings/issues/620).
- **Channels.** [Customer MCP remains read-only](https://github.com/leamonline/Smarter-dog-bookings/issues/1644). For [ordinary iPhone customers](https://github.com/leamonline/Smarter-dog-bookings/issues/1643), verify each applicable rule against the web and stored results without tester privileges. Online payments, automatic notices and app distribution each need their own evidence and release approval.

Record implementation, tests, rollout and actual customer access separately. Only the rules and planning work are approved here.
