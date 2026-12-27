# Booking rules inventory

Read of the repository at `main` `7a804e6` (2 December 2026) for
[#1347](https://github.com/leamonline/Smarter-dog-bookings/issues/1347) AE-02.3.
No database was queried. Line numbers are from that tree.

A rule is **enforced in PostgreSQL** when a write that skips the web app, the
iPhone app and the Edge Functions still meets it (a constraint, trigger, RPC
or RLS policy). A copy in `src/`, `ios/` or `supabase/functions/` is preflight
when the database also decides. **Client-only** means the live write path does
not decide.

The [capacity reference](../capacity-engine.md) still names the July 2026 body
of `validate_booking_capacity` (around its "Where the rule lives in code"
section). The latest `create or replace` is
[20260919115000_no_show_is_not_an_uncancel.sql](../../supabase/migrations/20260919115000_no_show_is_not_an_uncancel.sql).
Nothing later replaces it.

## How a booking is written

Customers have no insert policy on `bookings`. Direct inserts are staff-only
([20260603140100_lock_customer_booking_inserts.sql](../../supabase/migrations/20260603140100_lock_customer_booking_inserts.sql)
lines 38–42). The customer write is `create_customer_booking_group`, latest
body
[20261019120000_customer_booking_refusal_codes.sql](../../supabase/migrations/20261019120000_customer_booking_refusal_codes.sql).
The web client calls it from
[bookingsRepo.ts](../../src/supabase/repositories/bookingsRepo.ts) lines 161–192
and [rpc.ts](../../src/supabase/rpc.ts) lines 474–486. The iPhone app posts the
same RPC from
[SupabaseBookingClient.swift](../../ios/SmarterDog/SupabaseBookingClient.swift)
lines 74–84. Staff still insert the row from
[useBookings.ts](../../src/supabase/hooks/useBookings.ts) lines 478–481.
WhatsApp booking actions insert inside
`apply_whatsapp_booking_action`
([20260615160000_booking_integrity_hardening.sql](../../supabase/migrations/20260615160000_booking_integrity_hardening.sql)
lines 45–48), which runs as the service role.

Every insert hits three `BEFORE` triggers. `is_staff()` is true only when
`auth.uid()` has a `staff_profiles` row
([20260330095231_rls_policies.sql](../../supabase/migrations/20260330095231_rls_policies.sql)
lines 32–44), so a service-role write is not staff.

| Gate | Trigger | Who it skips |
|---|---|---|
| Calendar | `enforce_booking_calendar`, [20260615160000](../../supabase/migrations/20260615160000_booking_integrity_hardening.sql) lines 21–43, calling `validate_booking_calendar` | Staff |
| Capacity | `validate_booking_capacity`, [20260919115000](../../supabase/migrations/20260919115000_no_show_is_not_an_uncancel.sql) lines 62–383 | Nobody, unless `staff_capacity_override` is set by staff, or `salon_config.enforce_server_capacity` is false (lines 152–174 return before the locks) |
| Pregnancy | `enforce_dog_not_pregnant`, [20260623130000_dog_pregnancy_gate.sql](../../supabase/migrations/20260623130000_dog_pregnancy_gate.sql) lines 60–81 | Staff |

The visit-policy runtime `previous_day_1500_v1` is a separate, dormant
authority. `booking_policy_runtime()` is `inactive` until that version's
`effective_at` is in the past
([20260726144001_authoritative_booking_policy_rules.sql](../../supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql)
lines 318–343). Commands that consult it are not on the live booking path.
See [ADR 002](decisions/002-separate-visit-authority-from-policy-activation.md).

## Staff and customer writes at the same moment

**Same drop-off time.** A staff booking and a customer booking for one slot
on one date cannot both take the last seat. There is no exclusion constraint.
The serialisation is a transaction advisory lock on
`hashtextextended(booking_date || '|' || slot)`:

- the customer RPC takes it for each slot in its own payload
  ([20261019120000](../../supabase/migrations/20261019120000_customer_booking_refusal_codes.sql)
  lines 109–119);
- the capacity trigger takes the same key for the row being written
  ([20260919115000](../../supabase/migrations/20260919115000_no_show_is_not_an_uncancel.sql)
  lines 176–178), whether or not the caller is staff.

The second transaction waits, then reads seat counts. The same dog is also
refused a second active row in that slot by the partial unique index
`bookings_one_active_per_dog_slot`
([20260919090000_expand_booking_statuses.sql](../../supabase/migrations/20260919090000_expand_booking_statuses.sql)
lines 127–129). That index does not cap two different dogs.

**Neighbouring drop-off times.** The 2-2-1 ceiling and the large-dog neighbour
checks read other slots. They lock only the slot being written.
`get_max_seats_for_slot` caps a slot at one seat when a neighbouring pair is
already double
([20260331083432_capacity_trigger.sql](../../supabase/migrations/20260331083432_capacity_trigger.sql)
lines 126–162). The trigger builds that array by calling `get_seats_used` for
every slot (lines 221–224 and 244 of the September function). `get_seats_used`
is a plain aggregate, with no row lock
([20260919090100_no_show_frees_its_seat.sql](../../supabase/migrations/20260919090100_no_show_frees_its_seat.sql)
lines 51–66). Large-dog rules also read the slots either side (September
function, lines 269–335), including the 12:00 early close of 13:00.

Non-staff writes take a second lock, `booking_day_cap|<date>`, before those
reads (September function, lines 181–184). Two customer writes, or a customer
write and a service-role write, therefore wait on each other, and the second
sees the first commit. The June migration that added this lock says the
per-slot lock does not serialise different slots on the same day
([20260622100000_daily_dog_cap.sql](../../supabase/migrations/20260622100000_daily_dog_cap.sql)
lines 20–21).

A staff write does not take that day lock. The block is guarded by
`if not v_is_staff` (line 181). A staff insert
([useBookings.ts](../../src/supabase/hooks/useBookings.ts) lines 478–481) and
a customer insert for neighbouring slots do not share a lock key. Each can
pass the neighbour check. **Verdict: both can commit.** That follows from the
lock order above; this read did not run the two writes. The database does not
stop that pair. It does stop the same pair on one slot, and it does stop two
non-staff writes on neighbouring slots, as long as
`enforce_server_capacity` stays on.

## Rules enforced only outside PostgreSQL

These are the live rules with no database decision on the write that customers
and staff use today.

1. **Booking horizon. Enforcement location to review.** The horizon is stored
   (`booking_policy_settings.booking_horizon_days`,
   [20260726144001](../../supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql)
   line 187). The web picker stops there
   ([DateSelection.tsx](../../src/components/customer/booking/DateSelection.tsx)
   lines 129 and 143, fed by
   [customerBookingRules.ts](../../src/supabase/customerBookingRules.ts) lines 4–29).
   The iPhone window does the same
   ([BookingFlowModel.swift](../../ios/SmarterDog/BookingFlowModel.swift) lines 239–241,
   [BookingModels.swift](../../ios/SmarterDog/BookingModels.swift) lines 151–163).
   `assert_customer_range` raises `booking_horizon_exceeded` only when the
   visit-policy runtime is `active` (same migration, lines 920–946). The live
   insert RPC and `validate_booking_calendar` do not read the horizon. While
   the runtime is inactive, `get_open_days` only rejects a read wider than 92
   days (lines 963–970).
2. **Which of the four services can be booked for each size.** Every service is
   offered at every size since 26 December 2026, when the owner set the large
   puppy groom at £38. The web price table decides
   ([salon.ts](../../src/constants/salon.ts) lines 29–34 and 64–68;
   [bookingRules.ts](../../src/engine/bookingRules.ts) lines 189–190). The
   iPhone request builder refuses it before the call
   ([BookingModels.swift](../../ios/SmarterDog/BookingModels.swift) lines 185–188
   and 256–265). The Edge option list uses the same price test
   ([salonConstants.ts](../../supabase/functions/_shared/salonConstants.ts)
   lines 242–249;
   [flowBooking.ts](../../supabase/functions/_shared/flowBooking.ts) lines 278–279).
   `bookings.service` is `text not null` with no allow-list
   ([20260330095121_initial_schema.sql](../../supabase/migrations/20260330095121_initial_schema.sql)
   line 65). The customer RPC requires a non-empty string and does not compare
   it with the four ids
   ([20261019120000](../../supabase/migrations/20261019120000_customer_booking_refusal_codes.sql)
   lines 140–150).
3. **Add-on names.** The web list is `AVAILABLE_ADDONS`
   ([salon.ts](../../src/constants/salon.ts) line 121). The iPhone builder
   rejects an unknown name
   ([BookingModels.swift](../../ios/SmarterDog/BookingModels.swift) lines 266–267).
   The RPC copies the text array through with no allow-list (lines 173–191 of
   the October function).
4. **The £10 figure on a live booking.** `DEPOSIT_PER_DOG_PENCE` is 1000
   ([salon.ts](../../src/constants/salon.ts) lines 106–118). Dormant visit
   deposit rows are `check (amount_pence = 1000)`
   ([20260726144002_visit_deposits_incidents_credits.sql](../../supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql)
   line 306). The live stamp sets the flag, the reference and the due time. It
   does not set an amount (same migration, lines 1637–1654). The tag, the due
   time, the unpaid-deposit cancellation and the no-show tag are in the
   database; the pounds on the live row are not.

## Catalogue

Preflight copies are listed so a later change knows what must stay in step.
They are not a second authority when the database row is filled in.

### Open days, Monday to Wednesday by default

Database, for everyone who is not staff. `validate_booking_calendar` treats a
missing `day_settings.is_open` as open on ISO days 1–3
([20260830120000_seat_blocked_reason.sql](../../supabase/migrations/20260830120000_seat_blocked_reason.sql)
lines 68–72). Staff return before that call
([20260615160000](../../supabase/migrations/20260615160000_booking_integrity_hardening.sql)
lines 28–29).

Web default: [salon.ts](../../src/constants/salon.ts) lines 36–44.
iOS uses the server's open/closed answer when it has one, and otherwise
Monday to Wednesday
([BookingAvailability.swift](../../ios/SmarterDog/BookingAvailability.swift)
lines 115–117 and 197–200). The marketing site's fallback hours are display
copy, not this gate
([salonFacts.js](../../website/src/constants/salonFacts.js) lines 9–12).

### Last arrival 13:00, on a 30-minute grid

Not a 2.5-hour slot. No booking rule measures a groom as 2.5 hours. The
canonical grid is ten drop-off times from 08:30 to 13:00.

Database: `active_slots()`
([20260331083432](../../supabase/migrations/20260331083432_capacity_trigger.sql)
lines 18–24). `active_slots_for(date)` adds that date's sanitised
`extra_slots`
([20260702170000_extra_slots_bookable.sql](../../supabase/migrations/20260702170000_extra_slots_bookable.sql)
lines 49–68). The calendar gate rejects anything off that grid
([20260830120000](../../supabase/migrations/20260830120000_seat_blocked_reason.sql)
lines 52–56). Extras are customer-bookable only through the same-day rule
below; the grid itself does not know who is calling.

Web: [salon.ts](../../src/constants/salon.ts) lines 2–6.
iOS: [BookingModels.swift](../../ios/SmarterDog/BookingModels.swift) lines 167–173.
Edge: [salonConstants.ts](../../supabase/functions/_shared/salonConstants.ts) lines 18–21.

The marketing fallback shows the premises open until 15:00
([salonFacts.js](../../website/src/constants/salonFacts.js) lines 10–12). That
clock is not the last bookable arrival.

### Capacity: two seats, and the 2-2-1 neighbour cap

Database. `get_max_seats_for_slot` returns 2, or 1 when the slot would make
three doubles in a row
([20260331083432](../../supabase/migrations/20260331083432_capacity_trigger.sql)
lines 136–162). The trigger applies it at lines 244 and 356–372 of the
September function, and raises `capacity_2_2_1`. Staff can set
`staff_capacity_override` and skip the raise (line 161 and the `not v_override`
guards). A customer payload cannot: non-staff writes clear the flag (lines
148–150).

Web: [capacity.ts](../../src/engine/capacity.ts) `getMaxSeatsForSlot`, lines 38–53.
iOS: [CapacityEngine.swift](../../ios/SmarterDog/CapacityEngine.swift) `canBookSlot`, from line 204.
Edge: [capacity.ts](../../supabase/functions/_shared/capacity.ts) `getMaxSeatsForSlot`, line 113, and `canBookSlot`, line 307.

The neighbour-lock gap is the section above. The rule itself is in the database.

### Daily cap, 14 dogs

Database, for non-staff only. Column `salon_config.daily_dog_cap` default 14
([20260622100000](../../supabase/migrations/20260622100000_daily_dog_cap.sql)
lines 30–34). The trigger counts occupying rows and raises `daily_cap`
([20260919115000](../../supabase/migrations/20260919115000_no_show_is_not_an_uncancel.sql)
lines 181–210). Staff bookings count towards the total a customer sees, and
staff themselves are not refused.

Web constant: [salon.ts](../../src/constants/salon.ts) line 14.
Edge constant: [salonConstants.ts](../../supabase/functions/_shared/salonConstants.ts) line 27.
iOS uses the same cap inside `CapacityEngine`.

### Large dogs, and no separate XL size

There is no "XL breed" refusal. Great Dane, Newfoundland, Mastiff, Irish
Wolfhound and the other largest names in the breed list are mapped to
`large`
([breeds.ts](../../src/constants/breeds.ts) lines 122–187). `dogs.breed` is
free text
([20260330095121](../../supabase/migrations/20260330095121_initial_schema.sql)
line 46). Sizes are `small`, `medium` and `large` only: `bookings.size`
(line 64) and `dogs.size`
([20260330095217_phase5_schema.sql](../../supabase/migrations/20260330095217_phase5_schema.sql)
line 4). The customer RPC reads the dog's size and rejects anything else
([20261019120000](../../supabase/migrations/20261019120000_customer_booking_refusal_codes.sql)
lines 152–170). It does not trust the size in the payload.

Large-dog slot rules are in the database. `is_large_dog_slot` is the five
times 08:30, 09:00, 12:00, 12:30 and 13:00
([20260331083432](../../supabase/migrations/20260331083432_capacity_trigger.sql)
lines 108–111). `large_dog_can_share` is the first three of those (lines
120–123). A non-staff large dog off that list is refused; staff may proceed
(September function, lines 269–276). The 09:00 conditions, the 12:00 early
close of 13:00, and back-to-back large dogs only at 12:30 and 13:00 are the
same function, lines 278–346. Those neighbour reads have the lock gap above.

Web mirror: [salon.ts](../../src/constants/salon.ts) lines 46–57 and
[capacity.ts](../../src/engine/capacity.ts) lines 56–64.
iOS: [CapacityEngine.swift](../../ios/SmarterDog/CapacityEngine.swift) from line 69.
Edge: [salonConstants.ts](../../supabase/functions/_shared/salonConstants.ts) lines 48–71.

### Same-day booking, until 30 minutes before the slot

Database, for non-staff. Today is bookable only when the slot is in
`day_settings.immediate_slots`, and only until 30 minutes before the start,
on the Europe/London clock
([20260830120000](../../supabase/migrations/20260830120000_seat_blocked_reason.sql)
lines 91–103). Past dates are refused (lines 58–61).

Web constant, for the staff toggle only: [salon.ts](../../src/constants/salon.ts) lines 16–22.
Edge constant: [salonConstants.ts](../../supabase/functions/_shared/salonConstants.ts) lines 29–33.

### Partial-day closures

The closure list is authoring. Enforcement is the both-seats-blocked entries
written into `day_settings.overrides`
([20260919140000_day_settings_closures.sql](../../supabase/migrations/20260919140000_day_settings_closures.sql)
lines 8–16 and 23–34). The calendar gate rejects a slot with both seats
blocked
([20260830120000](../../supabase/migrations/20260830120000_seat_blocked_reason.sql)
lines 86–88, detail `seat_blocked`). The capacity trigger subtracts a
single blocked seat (September function, lines 250–259).

### One active row per dog, date and slot

Database. Partial unique index `bookings_one_active_per_dog_slot`, excluding
Cancelled, No-show and Completed
([20260919090000](../../supabase/migrations/20260919090000_expand_booking_statuses.sql)
lines 127–129). A second index, `bookings_no_duplicate_dog_per_slot`, excludes
Cancelled and No-show (lines 132–134).

### Pregnancy

Database, on insert, for non-staff
([20260623130000](../../supabase/migrations/20260623130000_dog_pregnancy_gate.sql)
lines 60–81). The web wizard greys the dog out beforehand; that check is not
the gate.

### Group size, one to four dogs

Database on the customer RPC
([20261019120000](../../supabase/migrations/20261019120000_customer_booking_refusal_codes.sql)
lines 85–88) and on the customer reschedule RPC
([20261129120000_reconfirmed_status_cancel_reschedule.sql](../../supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql)
lines 430–434). The iPhone builder stops at four as well
([BookingModels.swift](../../ios/SmarterDog/BookingModels.swift) line 259).
A staff direct insert does not pass that RPC.

### Cancellation notice, and same-day cancellation

Database. Rescheduling inside the notice window is refused
(`cancellation_deadline_passed`, SQLSTATE `SDC02`). Cancelling is allowed
until the appointment has started (`appointment_already_started` after that).
The hours come from `salon_config.settings.minCancellationHours`, default 24
([20261129120000](../../supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql)
lines 317–338). The helper `cancellation_notice_hours()` reads the same
setting
([20261001160000_late_cancellation_history.sql](../../supabase/migrations/20261001160000_late_cancellation_history.sql)
lines 727–742) and a late customer cancellation is recorded rather than
blocked (lines 757–807).

A customer cancellation whose London date is the appointment date is stored
as No-show, not Cancelled
([20261124200000_same_day_cancellation_is_no_show.sql](../../supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql)
lines 51–80). The iPhone copy that names 24 hours is a reading of this rule,
not a second gate.

### Deposit

Database, for the live tag. On insert, a dog whose owner has
`humans.deposit_required` gets `deposit_required`, a reference and
`deposit_due_by`. The due time is the earlier of the appointment and
`depositReleaseHours` (default 12) after the row is created
([20260726144002](../../supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql)
lines 1614–1654;
[20260714120000_human_booking_rules_and_deposits.sql](../../supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql)
lines 159–186). This stamp does nothing once the visit-policy runtime is
active, and it skips a `visit_v1` row.

`run_legacy_deposit_auto_release` runs hourly and, despite its name, releases
nothing. For each unpaid legacy booking past `deposit_due_by` and dated today or
later, it raises one staff to-do, and ticks it off once the booking is paid or
cancelled
([20261228090000](../../supabase/migrations/20261228090000_flag_overdue_deposits.sql)).
Staff decide whether to cancel. It does not run when the visit-policy runtime is
active.

While a deposit is outstanding the customer gets a deposit request (SMS, or
email) instead of a confirmation
([depositRequest.ts](../../supabase/functions/notify-booking-confirmed/depositRequest.ts)).
Marking the deposit received sends the ordinary confirmation.
A reschedule that cancels and rebooks moves a received transfer onto the
replacement for the same dog, in the same transaction, as it already does for
Square money
([20261228100000](../../supabase/migrations/20261228100000_carry_bank_deposit_on_reschedule.sql)).

A second no-show in the recorded window turns `humans.deposit_required` on
and does not turn it off
([20261130210000_no_show_window_through_london_today.sql](../../supabase/migrations/20261130210000_no_show_window_through_london_today.sql)
lines 50–106).

The £10 amount is the client-only item in the list above.

### Status vocabulary

Database check `bookings_status_check`: Booked, Reconfirmed, Arrived, Ready
for collection, Completed, Cancelled, No-show
([20260919120000_contract_booking_statuses.sql](../../supabase/migrations/20260919120000_contract_booking_statuses.sql)
lines 78–88). The web list mirrors it
([salon.ts](../../src/constants/salon.ts) lines 147–155).

## What this inventory does not change

No trigger, RPC, policy or client was edited. AE-02.1 (the staff booking
revision) and AE-02.2 (whether the dormant visit policy stays, waits or is
retired) are still open on the same issue. Client-only rows 1–4 above are the
gap between today's write path and "every rule has one PostgreSQL authority".
