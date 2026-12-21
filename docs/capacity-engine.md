# Capacity engine — the 2-2-1 rule

This is the rule that decides whether a booking is allowed into a
slot. It runs both in the React app (so staff get an immediate yes/no
when they click a seat) and in Postgres as a `BEFORE INSERT` trigger
on `bookings` (so customer-portal inserts and direct SQL inserts
can't slip past).

## The rule, in one line

Each slot normally has **two seats**. The engine lowers a slot to **one
seat** when either the two slots immediately before it, the slots on either
side, or the two slots immediately after it are already using two seats each.
That 2-2-1 pattern prevents a run of fully occupied neighbouring slots; it is
not a quota of two small dogs, two medium dogs, and one large dog in the same
slot.

Large dogs have separate approved-slot and sharing rules (see "Approved
large-dog slots" below). Those rules decide whether a large dog can use one or
two seats; they do not create a third size-specific seat pool.

## Worked example

A Monday where 09:00 and 09:30 each already use both seats:

| Proposed booking at 10:00 | Seats needed | Allowed? |
|---|---|---|
| One-seat booking | 1 | ✅ — the 2-2-1 rule caps 10:00 at one seat, which remains free |
| Two-seat full-takeover booking | 2 | ❌ — 10:00 is capped at one seat |

The engine evaluates the same rule around the target slot in both directions,
so the limit also applies if 10:00 sits between two fully occupied neighbours.
The detail modal will tell staff which constraint blocked a booking.

## Where the rule lives in code

- **Frontend, fast path** — [src/engine/capacity.ts](../src/engine/capacity.ts)
  exports `canBookSlot()` and `getSeatStatesForSlot()`. These compute
  the same yes/no the trigger will, and feed the seat-state
  rendering in the day grid.
- **Database, source of truth** — the `validate_booking_capacity()`
  `BEFORE INSERT` trigger on `bookings`. Originally added in
  `20260331083432_capacity_trigger.sql`, but the **live body has since been
  re-issued** — the current definition lives in
  [supabase/migrations/20260712115759_legal_risk_tranche1.sql](../supabase/migrations/20260712115759_legal_risk_tranche1.sql)
  (search for both qualified and unqualified definitions of
  `validate_booking_capacity`, then read the latest migration).
  This is what rejects an insert the frontend somehow let through.

## Configurable settings versus fixed business rules

Two different questions get confused here: "can staff change this from the
app?" and "can this be changed at all?" Everything below is changeable by
someone — the difference is whether it takes a click or a coordinated code and
migration change.

**Configurable at runtime — no deploy needed.** Staff or config change these
and the engine picks them up:

| Setting | Where it lives | Notes |
|---|---|---|
| Daily dog cap | `salon_config.daily_dog_cap` | Default 14. A separate throughput cap, not slots × 2 |
| Open and closed days | `day_settings.is_open` | Mon–Wed are the defaults, not the constraint; the DB is authoritative |
| Per-date extra slots | `day_settings.extra_slots` | After 13:00, staff-only. Large dogs are never extra-slot eligible |
| Same-day "last minute" slots | `day_settings.immediate_slots` | Flags a slot for customer same-day booking |
| Staff-blocked seats | blocked-seat rows | Removes a single seat from a slot |

**Fixed business rules — changing one is a code change in every copy plus, in
most cases, a migration.** These are not settings and there is no UI for them:

| Rule | Value | Why it is fixed |
|---|---|---|
| Seats per slot | 2 | The core of the 2-2-1 rule |
| Rolling 3-slot ceiling | 5 (`MAX_DOGS_PER_SLOT`) | 2+2+1 across consecutive slots |
| Canonical slot grid | `08:30`–`13:00`, 30-minute intervals | `SALON_SLOTS`; extras extend it per date but do not change it |
| Approved large-dog slots | `LARGE_DOG_SLOTS` | Hardcoded once per engine copy — see the section below |
| Large-dog seat costs and the 12:00 early close | per-slot | Encoded in `canBookSlot` |
| Same-day cutoff | 30 minutes before the slot | `IMMEDIATE_CUTOFF_MINUTES`, mirrored for UI gating only |
| Pregnancy gate | blocks non-staff inserts | Trigger-enforced; staff bypass is deliberate clinical judgement |

The engine exists **four times** — frontend, Deno, the PostgreSQL trigger and, for
the customer's offers for one dog and for several dogs booked together, the iPhone app (`ios/SmarterDog/CapacityEngine.swift`) —
so a "fixed rule" change means changing all of them together and extending the
governed scenario set in `src/engine/capacityParityFixtures.ts`, which every
parity harness consumes. The iPhone copy is guarded by
`ios/AuthCoreTests/capacity-parity.json`, which is generated from that same list
with the website engine's answers by
`src/engine/capacityParityFixtures.ios.test.ts`. For every group scenario it records
the website's whole grouped answer (each drop-off time and which dog goes in which
slot), because the app sends those slots; after a rule change, regenerate
it with `UPDATE_IOS_CAPACITY_FIXTURES=1` or that test fails. That is the real
cost, and the reason these are not settings.

## Approved large-dog slots

The approved set is **hardcoded, once per engine copy** — it is not
read from config:

- `LARGE_DOG_SLOTS` in [src/constants/salon.ts](../src/constants/salon.ts)
  (frontend engine), a map keyed by HH:MM where each entry has:

| Field | Meaning |
|---|---|
| `seats` | How many seats the large dog consumes (1 = can share, 2 = full takeover) |
| `canShare` | Whether a large dog can share the slot with smaller dogs |
| `needsApproval` | Owner has to manually wave it through |
| `conditional` | Slot is only large-eligible situationally |

- `LARGE_DOG_SLOTS` in
  [supabase/functions/\_shared/salonConstants.ts](../supabase/functions/_shared/salonConstants.ts)
  (Deno mirror — consumed by `_shared/capacity.ts`; the same file also
  holds `LARGE_DOG_CANDIDATE_SLOTS`, a keys-only list the WhatsApp Flow
  uses for its slot options — keep that in step too), and
- the `IMMUTABLE` SQL helpers `is_large_dog_slot()` /
  `large_dog_can_share()` (added in `20260331083432_capacity_trigger.sql`)
  used by the trigger.

Current rules: **08:30** and **09:00** take 1 seat and can share
(09:00 is conditional); **12:00** takes 1 seat, can share, and
early-closes 13:00; **12:30** and **13:00** are 2-seat full
takeovers with no sharing.

> ⚠️ **`salon_config.large_dog_slots` is retired.** Earlier editable
> versions of the Settings → Capacity Engine card wrote that jsonb column,
> but no enforcement path read it — removing a chip in Settings changed
> nothing (audit finding AUDIT-1, 2026-07-01). The current card is read-only
> and no longer reads or writes that column (#1060). The contract migration in
> [migration history](migrations.md) removes it. Changing the real rules means changing all
> three hardcoded copies above **together** (and the iPhone copy, see above) and adding the scenario to
> `src/engine/capacityParityFixtures.ts` — the one list that
> `src/lib/whatsapp/capacityParity.test.ts` (browser ↔ Deno),
> `src/engine/capacityParityFixtures.test.ts` and
> `supabase/tests/036_capacity_parity.test.sql` (browser ↔ PostgreSQL) all read.

## Disabling the rule

The server-side kill switch is **`salon_config.enforce_server_capacity`**
— `validate_booking_capacity()` reads it (treating a missing row as
`true`) and skips validation when it is `false`. There is no UI for
it; flip it via SQL for one-off events, and flip it back.

### What the switch does not change (intentional)

The switch bypasses the **server trigger only**. Customer-facing availability
keeps applying the rules while it is off, so a switch left off by mistake can
never quietly open extra capacity to customers:

- `get_small_medium_availability()` (behind the WhatsApp Flow and agent) still
  applies 2-2-1, the daily dog cap, blocked seats and the early close.
- `get_large_dog_day_availability()` / `large_dog_can_fit_on_day()` (behind
  the agent and the Flow's large-dog day list) do the same for large dogs:
  2-2-1, the large-dog slot rules, early close, blocked seats and the daily cap.
- The Flow's group allocator, the browser engine and the portal wizard never
  read the flag.

So while the switch is off, staff can book beyond capacity (staff inserts, and
any non-staff insert that reaches the table) but customer screens keep showing
normal capacity. This was decided on 19 October 2026 and is pinned by
`supabase/tests/253_availability_ignores_kill_switch.test.sql` (small/medium)
and `supabase/tests/254_large_dog_availability_matches_trigger.test.sql`
(large). To let
customers book more for an event, change the real limits (the day's seat
overrides, `daily_dog_cap` or extra slots) rather than the switch.

Until migration `20261019170000_large_dog_availability_matches_trigger.sql`,
`large_dog_can_fit_on_day()` failed open while the switch was off and also
ignored the daily cap and blocked seats, so the agent could list a large-dog day
the database would refuse.

Two things that could look like off-switches but are not:

- The former Capacity Engine settings toggle wrote a **different** column
  (`salon_config.enforce_capacity`) and sometimes a JSON copy
  (`settings.enforceCapacity`). Nothing read either — they were a no-op
  (AUDIT-1). The toggle has been removed. #1174 stopped the app reading or
  writing the column and the JSON key, and the key is stripped from
  `settings` on the next save.
  [Migration `20261103120000`](../supabase/migrations/20261103120000_drop_enforce_capacity.sql)
  drops the column (`IF EXISTS`, no `CASCADE`). Merging does not apply it.
  Once it is applied, do not roll the frontend back past #1174 (merge
  `ce6df962e3fbd48c3ba90a1bb5675bed18bca195`), which is the revision that
  stopped those writes. The current card is read-only and there is no UI
  kill switch. The real switch remains `enforce_server_capacity`.
- Per-booking, staff can set `bookings.staff_capacity_override` to
  bypass capacity for that row only; the trigger honours it for
  staff inserts and forces it off for non-staff.

## Assumptions and edge cases

- **Size is taken from the booking row**, not the dog row. If a dog
  is normally medium but is being booked into a "small dogs only"
  weekend, staff can override on the booking and capacity is
  enforced on the override.
- **Cancelled and No-show free their seat.** Both are non-occupying, which
  is `booking_occupies_seat()` in the database and `isActiveBooking()` in
  the staff app and the Deno capacity mirror. A completed visit still
  counts: the dog was here. A missing status counts too: the database treats
  it as Booked. Queries that cannot call the helper (the inbox seat preview,
  the WhatsApp Flow's day occupancy, the morning Slack day count) use
  `occupyingStatusOr()`, which keeps a NULL status and excludes Cancelled
  and No-show. A bare `not.in` would drop the NULL rows. Reminder and
  collection-notice selection uses the same rule (`keepingNullStatusOr`, and
  `bookedOrNullStatusOr` where the query only wanted status Booked) so a
  missing status is not skipped. The waitlist
  does not book into a freed seat by itself. Staff fill it from the
  calendar, which shows the seat as free once the booking is marked
  No-show.
- **Chained / multi-dog bookings**: each row counts individually.
  The grouped booking flow validates the whole chain before any
  insert, so it's still atomic.
- **Reschedules** treat the destination slot under the same rule —
  there's no special case for the seat that just opened up.

## Open questions

- Mixed-size sharing: today, `canShare` is honoured only for large
  slots and only against smaller dogs. Whether two smalls can share
  a single seat is not yet configurable.
- Time-of-day strictness: the rule applies per discrete slot. A
  10:00 booking and a 10:30 booking don't currently see each other
  in the capacity calculation — the trigger keys on `slot`, not on
  in-salon overlap.

If you're touching the engine, run
`npm run test:logic -- src/engine/capacity.test.ts src/lib/whatsapp/capacityParity.test.ts src/engine/capacityParityFixtures.test.ts`
before opening a PR. Database-rule changes also require `npm run test:db` and
the applicable concurrency harness.

## Daily dog cap (separate from per-slot seats)

Beyond the 2-2-1 per-slot rule, the salon caps the **whole day** at
`salon_config.daily_dog_cap` (default **14** dogs). This is a throughput
limit, not slots×2. It is enforced for **non-staff** inserts inside
`validate_booking_capacity()` (migration `20260622100000_daily_dog_cap.sql`),
and mirrored client-side in `findGroupedSlots()` — in the frontend engine
(`src/engine/capacity.ts`), the Deno Flow mirror
(`supabase/functions/_shared/capacity.ts`), and as the `DAILY_DOG_CAP`
constant in `src/constants/salon.ts` + `_shared/salonConstants.ts`. Staff are
never day-capped.

## Pregnancy gate

A pregnant dog (`dogs.is_pregnant`) is blocked from every non-staff booking
insert by the separate `enforce_dog_not_pregnant()` `BEFORE INSERT` trigger
(migration `20260623130000_dog_pregnancy_gate.sql`), which raises P0001. Staff
bypass it (clinical judgement). The booking wizard greys out a pregnant dog as
a preflight only — the trigger is the authority.

## Staff-blocked seats (single-seat blocks)

Staff can block individual seats (`day_settings.overrides[slot][seatIndex] =
'blocked'`). A blocked seat removes one usable seat from **its own slot only**
— it never cascades into the 2-2-1 windowing of neighbouring slots or the
daily dog cap. Enforced in all three implementations (migration
`20260702150000_enforce_single_seat_blocks.sql`):

- `validate_booking_capacity()` subtracts the target slot's blocked-seat
  count from its max seats (inside the per-slot advisory lock;
  `staff_capacity_override` bypasses it like the other seat rules), and
  `get_small_medium_availability()` subtracts the same count from the 2-2-1
  ceiling (see "Availability RPC" below).
- Both TS engines make bookings claim **non-blocked** seat indexes, so a
  booking can no longer land on a blocked index and silently displace the
  block (the old quirk that re-opened the second seat).
- SQL reading `overrides` guards the malformed legacy rows with
  `seat.k ~ '^[0-9]+$'` / `seat.v = 'blocked'` (same as `get_blocked_seats`).

`validate_booking_calendar`'s both-seats-blocked check remains as the
friendlier first-line error for a fully closed slot. A static-SQL invariant
test (`src/engine/capacityTrigger.test.ts`) fails if a future migration
re-issues either function without the blocked-seat logic.

## Extra slots — the per-date grid

Staff can add ad-hoc slots after 13:00 (`day_settings.extra_slots`). Until
migration `20260702170000` these were display-only — the gates validated
against the fixed `active_slots()` grid, so every booking into one failed
with "Invalid slot" (prod had zero non-canonical bookings, ever). Now the
bookable grid is per-date:

- `active_slots_for(p_date)` = `active_slots()` ∪ that date's sanitised
  (strict `HH:MM`, sorted) `extra_slots`. Used by the calendar gate, the
  capacity trigger (so the 2-2-1 window runs across the 13:00 → extras
  boundary — `get_max_seats_for_slot` is array-length agnostic) and
  `get_immediate_slots`. TS mirror: `buildSlotGrid`
  (`src/engine/slotGrid.ts` + `_shared/salonConstants.ts`).
- **Customer scoping:** extra slots reach customers **only** as same-day
  "last minute" openings (flag the slot on today's calendar). Future-date
  customer surfaces (portal grid, Flow availability) stay canonical.
- Large dogs are never extra-slot eligible (`is_large_dog_slot` keeps the
  fixed five; the trigger requires staff approval elsewhere).
- pgTAP coverage: `supabase/tests/030_extra_slots.test.sql` (invalid until
  configured, 2-seat capacity, malformed-value sanitising, large-dog
  refusal, 2-2-1 across the boundary). Static invariants:
  `src/engine/capacityTrigger.test.ts`.
- Known gap: the reports slot-usage chart still only shows canonical slots.

## Immediate ("last minute") slots — the same-day rule

Customers can only book **today** on slots staff explicitly opened ("Open for
immediate booking" in today's staff calendar → `day_settings.immediate_slots`
text[]), and only until **30 minutes before** the slot starts, judged on the
salon wall clock (Europe/London). Future dates are unchanged. Staff bypass via
`is_staff()` as usual.

Three SQL touchpoints, all in migration
`20260702130000_last_minute_immediate_slots.sql`:

- `validate_booking_calendar()` — the authority. Rejects any non-staff
  same-day write on an unflagged slot or past the cutoff (P0001; fires on
  INSERT **and** UPDATE, so reschedules onto today are gated too).
- `get_small_medium_availability()` / `get_large_dog_day_availability()` —
  apply the same predicate so the WhatsApp Flow and agent never offer a
  today-slot the trigger would reject.

### Availability RPC (`get_small_medium_availability`)

Since migration `20261019150000_availability_rpc_matches_trigger.sql` the RPC
answers "would the trigger accept ONE more small/medium dog here?" by reusing
the trigger's own helpers rather than a simplified rule: `get_seats_used()`
(Cancelled and No-show free their seat), `get_max_seats_for_slot()` over the
whole per-date grid (2-2-1), 13:00 closed after a large dog at 12:00, blocked
seats subtracted, large-dog slots excluded, and any day at
`salon_config.daily_dog_cap` omitted. Before it, the RPC counted every booking
row and ignored 2-2-1 and the daily cap, so a full day could still be offered.
It remains a single-dog pre-filter: group placement is the allocator's job
(`groupAllocations`, which the Flow also uses to drop days with no drop-off
time), and the trigger stays the final authority.
`supabase/tests/252_availability_rpc_matches_trigger.test.sql` pins each rule.
- `get_immediate_slots()` returns same-day candidates. The current
  [SQL definition](../supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql#L188)
  takes no arguments and returns `setting_date date, slot text` in slot order.
  Only authenticated and service-role callers have execute grants. The read
  excludes active emergency reservations, closed days, inactive or unflagged
  slots, slots with both seats blocked and starts less than 30 minutes away
  in Europe/London. It does not count existing bookings or allocate dogs.

| Consumer | Result handling on a successful read | Reported RPC error |
|---|---|---|
| [Web repository](../src/supabase/repositories/bookingsRepo.ts#L151) via [RPC wrapper](../src/supabase/rpc.ts#L376) | Groups the rows into one date and a list of slots | Null date and empty list |
| [iPhone booking client](../ios/SmarterDog/SupabaseBookingClient.swift#L60) | Decodes an array of `ImmediateSlotRow` | Empty array |
| [WhatsApp Flow](../supabase/functions/whatsapp-flow-endpoint/db.ts#L269) | Passes date and slot rows to [allocation checks](../supabase/functions/_shared/flowBooking.ts#L565) | Logs the error and returns an empty array |

All three suppress the same-day offer when the read fails. An empty list
alone cannot distinguish a failed read from a day without candidates.

Client-side, `IMMEDIATE_CUTOFF_MINUTES` (30) is mirrored in
`src/constants/salon.ts` + `_shared/salonConstants.ts` (parity-tested), with
helpers in `src/engine/immediateBooking.ts` (mirrored in
`_shared/flowBooking.ts`). One subtlety: the calendar trigger validates each
inserted row's own slot, so a **multi-dog group needs EVERY assigned slot
flagged** — a 2-dog visit that spills into the next slot requires both
consecutive slots opened. Consequences to know: a last-minute booking is
immediately inside the rescheduling notice cutoff and gets no day-before reminder.
[ADR 013](architecture/decisions/013-allow-late-cancellations-with-customer-history.md)
allows cancellation before the appointment starts and records late customer cancellations.
This policy is awaiting migration and rollout; source changes do not establish live behaviour.
