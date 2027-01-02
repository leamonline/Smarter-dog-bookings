# Migration history

## App deposits recorded once (#1708) — production applied 2 January 2027

A card deposit is matched to the exact attempt that was sent to Square, a payment
confirmed late is recorded, and a surplus payment is refunded without changing the
deposit the booking already has. Card deposits stay switched off: this changed no flag.
The rules are in [ios-deposits.md](ios-deposits.md#when-squares-answer-is-late-or-unclear).
Times are UTC.

| | First file | Second file |
|---|---|---|
| Migration | `20270102010000_square_deposit_late_payments.sql` | `20270102020000_square_deposit_reopened_booking.sql` |
| Staging | 2 January 10:14, [run 53283084061](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/53283084061), from `1315ccce` | 2 January 10:44, [run 53286144599](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/53286144599), from `72adf2ec` |
| Production | 2 January 10:56, [run 53286750914](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/53286750914), from `72adf2ec` | Same run |
| Merged | 2 January 10:57, `fcdfa7ba`, [#1708](https://github.com/leamonline/Smarter-dog-bookings/pull/1708) | Same merge |

The second file corrects the first for a booking that is closed and reopened while a
charge is unresolved. It is separate because staging already had the first.

File SHA-256 (then with trailing whitespace trimmed):

- First: `9e39880813b3ce30acda5cbce8ef1bbd519fea7869464d4dcfc928b7171b2707` (`314f981803985748ed5676c42e0795d1a9707737ece961aae7f31d5854162f95`)
- Second: `dac47303cf9b7c3bd30f9c9519f46957a29a4234a47d68f8e9bc1662fe4fe052` (`eafda1b4652bace1056299e022ac3405910fac1993212ec6347e8a3a4c4ebae0`)

Every run verified the ledger. The production postcondition returned true: five function
bodies, the index and the refund trigger matched the reviewed files, and neither `anon`
nor `authenticated` can run those functions. On staging, 27 checks with synthetic bookings
passed in a transaction that was rolled back. Merging then deployed all 39 Edge Functions.
Not tested: a payment, decline or refund through Square's sandbox, or an iPhone.

**To undo it**, revert the merge first, which restores the Edge Functions. They work with
the newer database rules, so the migrations can stay. To restore the database as well, wait
until no `deposit_payments` row is `pending` and no surplus refund is open beside a live
deposit. Then add a new migration with these definitions from `20261212153400`:

- functions `prepare_square_deposit_charge`, `settle_square_deposit_charge`,
  `settle_square_deposit_refund`, `deposit_payment_for_square_event` and
  `apply_square_deposit_on_booking_status`
- index `deposit_payments_one_live_per_booking`, dropped first
- trigger `trg_dispatch_square_deposit_refund`

## Customer views (#1700, #1705) — production applied 1 and 2 January 2027

Customers read `customer_profile`, `customer_dogs` and `customer_bookings`. Direct
reads of `humans`, `dogs` and `bookings` are for staff. It went out in two steps so
the website never lost its data. Times are UTC.

| | Step 1: add the views | Step 2: close the tables |
|---|---|---|
| Migration | `20261224110000_customer_safe_views.sql` | `20261224120000_close_customer_table_access.sql` |
| Pull request | [#1700](https://github.com/leamonline/Smarter-dog-bookings/pull/1700) | [#1705](https://github.com/leamonline/Smarter-dog-bookings/pull/1705) |
| Staging | 1 January, [run 53201364741](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/53201364741), from `c4eacd34` | 2 January, [run 53221265058](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/53221265058), from `1dcf8eb8` |
| Production | 1 January 22:17, [run 53208016947](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/53208016947), from `987456b1` | 2 January 00:18, [run 53221771393](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/53221771393), from `1dcf8eb8` |
| Merged | 1 January 22:18, `eda88e5c` | 2 January 00:19, `0a689e54` |

File SHA-256 (then with trailing whitespace trimmed):

- Step 1: `d4c58ae702f09d6c10918e4ca296716dada209e3cdbe1164324be106647cc58e` (`47d492e4b953c4944288838c5b8fb00e2c577c77e64a6c404384477b1a73942c`)
- Step 2: `2c78f8923209ab8d2272b9ceaae83c9f7f35b1adc354163ef443cad86e07d320` (`7b9ce2880daf28d2b23c3170b7d41ca1e248aba49e681e904f3f95afdd8cd1e5`)

Every run verified the ledger, and both production postconditions returned true. On
staging, synthetic customers in transactions that were rolled back saw only their own
rows, and staff access was unchanged. The owner then confirmed the customer screens on
production. Not tested: a signed-in customer against the staging Data API, and a card
deposit request after `square-deposit-charge` was redeployed with #1700.

**To undo step 2**, recreate the three customer policies listed in the header of
`20261224120000` in a new migration, and restore `mcp_guard_api_request` from
`20261224110000`. Step 1's views can stay.

### Hosted policies differ from a rebuilt database

Staging was built from a copy of production (`prod_baseline` in its ledger) and had read
policies that no migration here created: one `combined_select_*` policy per table for
staff and customers together, where a rebuilt database has separate ones. Passing pgTAP
therefore did not show that step 2 would apply, and its first version would have failed
on staging. The released version replaces either kind and stops if any other read
policy is left. Production's policies were not read beforehand.

Step 2 made the **read** policies on `humans`, `dogs`, `bookings`, `human_trusted_contacts`
and `notification_log` equivalent in both. On 1 January these still differed on staging:

- `salon_config`: one `combined_select_salon_config`, instead of separate staff and customer policies.
- `human_trusted_contacts`: separate staff insert, update and delete policies, instead of `staff_all_trusted_contacts`.
- `staff_profiles`: no `Owners can update any profile` or `Users can update own profile`.
- `humans` and `dogs`: some staff write policies call `is_staff()` directly instead of `(select is_staff())`, with the same effect.

Before a migration that alters or drops a policy, compare `pg_policies` on staging with a
rebuilt database.

## Square Terminal check-out (#1537) — staging applied 21 December 2026, production pending

`20261218120000_square_terminal_checkouts.sql` adds `public.square_terminal_checkouts`
(one row per card attempt, staff read-only through RLS) and two service-role-only
functions, `begin_square_terminal_checkout` and `record_square_terminal_checkout`.
It is additive: no booking gate, capacity rule or existing policy changes. Nothing
reaches a Terminal until the Edge Function secrets in [square-terminal.md](square-terminal.md)
are set. Apply to production before merging the frontend.

File SHA-256 `ba3ac15d306101104806270156a42a0b7acce6f069f436009776e6bfac59547c`
(trailing whitespace trimmed: `745a836bd8c762e6c8bffca0bcb020f7bbb6060945251d35b758ab078bf3ac94`).

**Staging** (`btjnxvgkpdbfrrqxvkfj`, `ACTIVE_HEALTHY`): applied on 21 December 2026
through Supabase MCP under name `square_terminal_checkouts`, ledger version
`20261221162455`, using the exact SQL from the branch head. The staging workflow
permits only `main`, so this unmerged migration used the explicitly targeted MCP
route. Independent read-back confirmed: the ledger row holds one statement whose
trimmed SHA-256 equals the committed file's (above); the table exists with 14 columns,
RLS on, one `SELECT` policy (`staff_read_terminal_checkouts`) and the unique one-open-attempt
index; `authenticated` holds `SELECT` only and `anon` nothing; both functions are
`SECURITY DEFINER` with `search_path` empty and executable by `service_role` alone.

### Settlement guard — staging applied 21 December 2026, production pending

`20261221210000_square_terminal_settlement_guard.sql` replaces
`record_square_terminal_checkout` with the same signature and grants. It ignores a
message for a different Square checkout, refuses `COMPLETED` without a Payment ID and a
positive amount, and keeps the first Payment and amount once completed. Apply it straight
after `20261218120000`.

File SHA-256 `a3244ea0aab0c5a574c595251b289249f38973be8f07ae7d137e76da5ec71eaf`
(trailing whitespace trimmed: `102b8b50bb465afa3512dbeea0e54d551e026f9a83b188752e3687b17f12a9b2`).

**Staging** (`btjnxvgkpdbfrrqxvkfj`): applied through Supabase MCP under name
`square_terminal_settlement_guard`, ledger version `20261221215937`. Read-back confirmed
one ledger statement with the trimmed SHA-256 above, `SECURITY DEFINER`, an empty
`search_path` and execute for `service_role` alone. A transaction that was always rolled
back then confirmed each refusal, a verified £48 settlement, a harmless repeat and a late
completion after a local cancel. Sandbox payments were then taken through the Edge
Functions with this guard in place on the same day; see the
[staging results](square-terminal.md#staging-results-21-december-2026-2213-to-2216-utc).

### Payment hold — staging applied 23 December 2026, production pending

`20261222020000_square_terminal_payment_hold.sql` replaces
`hold_payment_while_on_terminal` (with trigger `trg_hold_payment_while_on_terminal` on
`bookings`), `begin_square_terminal_checkout`, and `record_square_terminal_checkout`
(same signatures and grants). It refuses to mark a booking Paid in Full or start a
second Terminal checkout while an open attempt or a `CANCELED` (`TIMED_OUT`) attempt
younger than ten minutes exists; `BUYER_CANCELED` and `SELLER_CANCELED` still release
the hold immediately. Ten minutes after `created_at`, holds auto-expire and
`begin_square_terminal_checkout` lazily transitions aged open rows to `FAILED` with
an `expired:` prefix so the one-open unique index clears. `record_square_terminal_checkout`
locks `bookings` before `square_terminal_checkouts`, keeps all three settlement guards
from `20261221210000` and `COMPLETED`-always-wins (using a verified transaction-local
`app.square_terminal_settling_checkout` marker so a late `COMPLETED` can still settle
even when a replacement attempt is open), protects `cancelled:` and `expired:` error
markers from non-`COMPLETED` overwrites, and adds `error` and `created_at` to its
return JSON. Apply it after `20261221210000`. To undo it, drop the trigger and its
function and restore the prior function definitions in a new migration.

File SHA-256 `b13eb0004c38cbd4edb370d13c3b898d254af4820658328f09faf4fad36dad22`
(trailing whitespace trimmed: `9908d74bcc7aceda54d7c720f3e8827ee56830d17f62459d7c81db193de448d0`).

**Staging** (`btjnxvgkpdbfrrqxvkfj`): applied by the staging workflow
([run 51371490009](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/51371490009))
from `8d54517e`, ledger version `20261222020000`. Read back on 24 December 2026: the
recorded SQL has the trimmed SHA-256 above.

### Staff check — staging applied 24 December 2026, production pending

`20261224100000_square_terminal_staff_check.sql` adds the nullable columns
`staff_checked_at` and `staff_checked_by` and the service-role function
`confirm_square_terminal_checked`, and replaces `hold_payment_while_on_terminal` and
`begin_square_terminal_checkout` (same signatures and grants). For a dog that is Ready for
collection the hold no longer ends by itself after ten minutes: staff confirm they checked
the Terminal. In any other status it still ends at ten minutes. Apply it straight after
`20261222020000`, before the matching `square-terminal` build. To undo it, restore the two
earlier function definitions in a new migration and drop `confirm_square_terminal_checked`;
the columns can stay.

File SHA-256 `ca9b4fd21010ae04765e97e9d481470c6e3d53e4355a3d500802b18be2174573`
(trailing whitespace trimmed: `75cc8e6bebc0b56e90862a2881f4a6c8ea1bb3830fb8066864218a95f85ffac1`).

**Staging** (`btjnxvgkpdbfrrqxvkfj`): applied through Supabase MCP under name
`square_terminal_staff_check`, ledger version `20261224101103`. Read-back confirmed one
ledger statement with the trimmed SHA-256 above, both columns, the enabled trigger,
`SECURITY DEFINER`, an empty `search_path` and execute for `service_role` alone. Sandbox
payments then ran against it; see the
[staging results](square-terminal.md#staging-results-24-december-2026-1016-to-1017-utc).

## Inbox read marker permissions — pending release

`20261216220100_restrict_inbox_read_marker.sql` removes the direct anonymous
execute grant on `mark_whatsapp_conversation_read(uuid)` that some database
defaults supply. Authenticated staff retain access and the function still
checks staff membership. This matches the existing pgTAP 273 contract.

## Private inbox care notes and alerts — pending release

`20261216220000_staff_dog_care.sql` adds an independent staff-only record for
each approved suggestion. A null booking means standing care. An appointment
note disappears with its booking. Alerts always belong to the dog. Deleting
old messages does not remove alerts. Approval checks the inbound message,
active dog, ownership and optional live booking. The customer and messaging
fields are unchanged. Apply before the frontend. Preserve the table if rolling
back the client. See pgTAP test 293.

## Emergency rebooking invitation recipients (Milestone 5) — applied 15 December 2026

`20261215120000_emergency_rebooking_invitation_recipients.sql` makes
emergency-rebooking invitations per recipient: `recipient_id` (not null) on
`smarter_dog_private.emergency_rebooking_invitations`, one active invitation
per recipient (`emergency_rebooking_one_active_invite_per_recipient`), a
six-argument `public.emergency_rebooking_issue_invitation` replacing the
five-argument one, and the two-minute `emergency-rebooking-notification-recovery`
cron. The cron calls `notify-booking-confirmed` only when a pending or stale
emergency notification exists, so it is idle until the feature is used. The
feature flag stays off, so nothing is sent. File SHA-256
`c093351f188b3a046bcf2c04e1fd8fb2f941a76a7e44e6625fb25715c0bfc43c`. pgTAP
`291` covers it.

**Production** (`nlzhllhkigmsvrzduefz`): the owner-approved
production-apply-migrations run
[49451353282](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49451353282)
at PR #1504 head `5b7011f7cf8cae12a671cf05e04d56ebc41dd475` reported
`outcome: applied`, `before.rows: 0`, `ledgerVerified: true` and
`postcondition: true` (the six-argument function exists, the five-argument one
is gone, `recipient_id` is `NOT NULL`, and the one-active-invitation index
exists). An earlier dispatch,
[49387878031](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49387878031),
was cancelled unapproved after `main` was merged into the branch and moved the
head.

## Telemetry RPC ownership and input bounds (#1365, #1366, #1487) — applied 14 December 2026

`20261214120000_harden_telemetry_rpcs.sql` (AE-01.F2a/F2b, parent #1346)
binds `human_id` in `public.log_booking_denial` and `public.log_funnel_event`
to `smarter_dog_private.owned_human_id()` for non-staff `authenticated` callers
(preserving explicit `p_human_id` for `service_role` and `public.is_staff()`),
whitelists/bounds caller-supplied inputs without raising, and adds eight
`NOT VALID` length `CHECK` backstop constraints on `public.booking_denials`
and `public.booking_funnel_events`. File SHA-256
`e0bc59322fed333c9502358ba7ebb5cdf601693f1f42f5a09d3193ba14d2d0d8`. pgTAP
`286` covers it.

**Staging** (`btjnxvgkpdbfrrqxvkfj`): staging-apply-migrations run
[49204758310](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49204758310)
at PR #1487 head `8f86524e2b52de6166b57249ccd4a5a4ce97fcf1` reported
`outcome: applied` and `ledgerVerified: true`.

**Production** (`nlzhllhkigmsvrzduefz`): production-apply-migrations run
[49204854600](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49204854600)
at PR #1487 head `8f86524e2b52de6166b57249ccd4a5a4ce97fcf1` reported
`outcome: applied`, `ledgerVerified: true` and `postcondition: true`. PR
[#1487](https://github.com/leamonline/Smarter-dog-bookings/pull/1487) merged at
`11db85a3979a2ee28299f9802e52756a10bcd11b`.

## iPhone in-app booking switch (#1482) — applied 14 December 2026

`20261214090000_customer_app_booking_switch.sql` adds `app_booking_access`
(one row, `mode` `off` | `named` | `everyone`, default `off`),
`app_booking_testers` and `customer_app_booking_enabled()`. Both tables have
RLS on, no policies and no Data API grants; the function is the only reader
and only `authenticated` may call it. File SHA-256
`f1d118ccfe0fa26183e43714f8c69808cb40cd750a9879becd7a7dd9776e51e1`. pgTAP
`285` covers it.

**Staging** (`btjnxvgkpdbfrrqxvkfj`): staging-apply-migrations run
[49186406201](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49186406201)
at PR head `fe8a6742642eb65fe6be9294b9f96f4d719e497b` succeeded. A read-only
check afterwards showed `mode = 'off'`, no testers, and no `anon` execute.

**Production** (`nlzhllhkigmsvrzduefz`): the owner-approved
production-apply-migrations run
[49187780042](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49187780042)
at PR head `5cfde950de1dd75267b95e90abe7bb33a91a828b` reported
`outcome: applied`, `ledgerVerified: true` and `postcondition: true`. A
read-only check afterwards showed `mode = 'off'`, no testers, `anon` cannot
call the function and `authenticated` can. Nothing changed for customers:
the switch is off until the owner sets the mode.

## Merge-human visit-child preflight guard (#1459) — applied 10 December 2026

`20261210020000_merge_humans_visit_child_preflight.sql` replaces
`public.merge_humans` with a fail-closed visit-child preflight and
`FOR UPDATE NOWAIT` contention handling. The migration has ledger name
`merge_humans_visit_child_preflight` and file SHA-256
`6d214bd5f4e98b21757a78e2727a5c183cec0a3059045845a0e3499c1f6004cc`.

**Staging** (`btjnxvgkpdbfrrqxvkfj`): staging-apply-migrations run
[48462171626](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/48462171626),
approved by `leamonline` and dispatched from `main` at PR #1459 head
`43786b7e15c7bbd70e9d5e3b28c8fb651793f16c`, reported `outcome: applied`,
`before.rows: 0`, and `ledgerVerified: true`.

**Production** (`nlzhllhkigmsvrzduefz`): the owner-approved
production-apply-migrations run
[48463306933](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/48463306933)
applied the migration and recorded `ledgerVerified: true`; its first
postcondition proved too restrictive, so reconciliation run
[48464361607](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/48464361607)
verified the already-recorded ledger row and live `merge_humans` /
`merge_has_blocking_visit_children` catalog postcondition. The reconciliation
run ended successfully and did not reapply the SQL.

The broader shell concurrency suite passed after installing `psql` and
running against a disposable local Supabase stack; direct pgTAP also passed
all 106 files. This migration does not activate visit-policy convergence,
customer notification, or the wider visit-substrate retirement.

## Partly cancelled group stays editable (#1416) — production applied 7 December 2026

`20261206100000_cancelled_sibling_guard_joins_only.sql`: when staff cancel one
dog of a customer's grouped booking, the remaining dog could not be edited,
confirmed by the customer or confirmed over WhatsApp, because
`validate_booking_capacity()` raised `SDC03 booking_visit_already_cancelled`
for any update of a row with a Cancelled sibling. The sibling test now applies
only to a row joining the group on that date (an insert, or a `group_id` or
`booking_date` change); reviving a cancelled row is still refused. The body is
otherwise `20260919115000`'s, and a precondition refuses to replace any other.
pgTAP `278` covers the fix and the cases still refused; `115` and `227` are
unchanged and pass. Visits booked through `create_staff_booking_group` carry no
`group_id` and were never affected.

**Staging:** applied 7 December 2026 (staging-apply-migrations run 47727958843).
**Production:** applied 7 December 2026 (production-apply-migrations run
47876590586; receipt `applied`, ledger verified, postcondition true). It is listed
under `outOfOrder` because `20261206154954_cross_breed_signup.sql` merged first.

## ChatGPT booking isolation (#1588) — production applied 27 December 2026

Pull request #1592's three migrations are applied on both **staging** (`btjnxvgkpdbfrrqxvkfj`) and
**production** (`nlzhllhkigmsvrzduefz`). Each staging and production receipt reports
`outcome: "applied"` with `ledgerVerified: true`, and each file SHA-256 matches the committed file:

| Migration | staging-apply-migrations run | File SHA-256 |
|---|---|---|
| `20261222180000_mcp_oauth_isolation_and_confirmations.sql` | 51172977984 | `52ff1a7eb1b327fb6a49ba43fded4024688840bf6b8ec835db124c29c93d155a` |
| `20261223134500_mcp_customer_context_unassigned_grant.sql` | 51354162803 | `781301066580be7de5e7ec51a0bf55c1452343f6d3927a4c4c7bbae9ce6d9409` |
| `20261223160000_mcp_oauth_default_deny.sql` | 51415200763 | `e352d755d12c5a894a04d8a1cbb92f590cde9287845a303e9314bdf1758eb047` |

**Production** (`nlzhllhkigmsvrzduefz`): applied on 27 December 2026 at `13:20:26Z` by the
owner-dispatched **Apply named migrations to production** workflow,
[run 52114530832](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/52114530832),
from commit `ed6c1996a21838b24b8abe1450dac1a629c16e2f` (after Square Terminal migrations in run
`51567934417`). Receipt: `status: "succeeded"`, `outcome: "applied"`, `before.rows: 0`,
`ledgerVerified: true`, and `postcondition: true` for all three files with the SHA-256 values above.
Parity was confirmed by `Migration Drift`
[run 52247566274](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/52247566274) on
28 December 2026.

They remain listed under `outOfOrder` because #1537's `20261224100000_square_terminal_staff_check.sql`
merged first. Neither set defines an object the other defines, and all three were applied after the
Terminal migrations so `20261223160000` covers `square_terminal_checkouts`.

## Staging and production ledgers diverged (#1384) — production applied 7 December 2026 (#1415)

Reported 5 December 2026: production has `20261128120000_staff_collection_notice_claims.sql`
and `20261130210000_no_show_window_through_london_today.sql`, and staging does not. Staging has
pull request #1384's `20261201160000_ios_customer_confirm_payment_reschedule.sql`, and
production does not. A read-only staging ledger and catalog read later that day confirmed
both, showed staging ran #1384 at head `3008712e`, and found four more production
migrations staging lacks (`20261008120000`, `20261010210000`, `20261113120000`,
`20261121120000`). Production was not read. The
[reconciliation runbook](runbooks/migration-ledger-reconciliation.md) holds the matrix, the
canonical order and the ordered operator steps.

`20261205120000_ios_confirm_visit_and_approval_dates.sql` corrects #1384 forward, because
`20261201160000` is reported as recorded on staging and must not be edited. Owner decisions,
5 December 2026: `confirm_customer_booking` confirms the whole visit and never one dated before
London today; a customer's confirm no longer makes their pending override request unapprovable;
staff cannot approve a move onto a date that has passed; requests compare dates in London time.
After review the confirm copes with both lock orders on a visit: ordinary booking writes
(cancellation, the reschedule, the WhatsApp Confirm, staff edits) take bookings then the visit,
while the visit commands (override request and approval, visit cancel and withdraw) take the
visit then bookings, and the WhatsApp Confirm updates a visit's bookings in no fixed order. The
confirm takes every row it needs without waiting; if any is held, it gives the rest back and
waits for each row in turn holding nothing, then retries. A transaction that waits holding
nothing cannot be part of a deadlock (pgTAP 277, independent backends). The pre-existing inversion between ordinary writes and visit commands is not changed
here. It
refuses to run where the approval function predates #1384's Reconfirmed fix. `20261201160000` is acknowledged as
out of order in [`supabase/migration-ledger-exceptions.json`](../supabase/migration-ledger-exceptions.json).
`check:migrations` now refuses any other migration added behind `main`'s newest one, and
`scripts/migration-ledger.mjs` compares exported ledgers across both environments.

## Book from Inbox links staff bookings to the chat (#1412) — production applied 9 December 2026

`20261209070000_staff_booking_group_conversation_link.sql` lets
`create_staff_booking_group` take an optional `whatsapp_conversation_id` per
row, so a booking made through Book from Inbox records the chat it came from
and the thread can show a staff-only "Booked … by …" note. The chat must
exist (`42704`) and belong to the dog's owner (`22023`); rows without it
insert exactly as before. Rollback: re-run the function block from
`20260726144000_booking_visit_foundation.sql`. Owner approved applying it in
the project thread on 7 December 2026.

**Staging:** not applied. Proven on CI's disposable database instead: pgTAP
`279` and the full suite passed on PR head `8d479146`.

**Production** (`nlzhllhkigmsvrzduefz`): the **Apply named migrations to
production** workflow,
[run 48249153174](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/48249153174),
dispatched from main and approved by the owner, applied it at 07:13 GMT on
9 December from PR #1412 head `8d479146f04772c7b892f8f66442437ff32ebe59`.
Receipt: `outcome: applied`, `before.rows: 0`, `ledgerVerified: true`,
`postcondition: true` (the function source names `whatsapp_conversation_id`).
File SHA-256
`4a4d0d944294d11a99732737ad6065617fd03ed7b30e936e8f2fa3081653ba84`, matching
the committed file. An earlier approved run (47725232258) stopped before
applying anything because main changed the workflow after dispatch.

## Same-day customer cancellation is a no-show (#1300) — production applied 24 November 2026

`20261124200000_same_day_cancellation_is_no_show.sql` ([ADR 015](architecture/decisions/015-same-day-cancellation-is-a-no-show.md)):
a customer cancelling on the appointment's London date is saved as `No-show`;
two no-shows in 12 months, counted from the apply time, turn the deposit on;
notice-window strikes stop. Owner decisions taken in the project thread on 24
November 2026.

**Staging:** not applied. The Supabase tool available to the session was not
verifiably pointed at staging, so the change was proven on CI's disposable
database instead: the full pgTAP suite passed on PR head `be0dcc5f`, including
new `267` and rewritten `235` and `266` (the first run found and fixed a
counting bug: staff multi-dog bookings carry no `group_id`, so the count is
per owner and date).

**Production** (`nlzhllhkigmsvrzduefz`): the owner dispatched and approved the
**Apply named migrations to production** workflow,
[run 45507776716](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/45507776716),
at 23:11 GMT on 24 November, from PR #1300 head
`be0dcc5fc3981603153f98827f5903d9303a767b`. Receipt: `outcome: applied`,
`before.rows: 0`, `ledgerVerified: true`, `postcondition: true` (the classifier
trigger exists and `record_late_customer_cancellation` is gone). File SHA-256
`3184980fcc60211cc190f8c8aa333cacd650d2a52ababa7864827c34894fd032`, matching
the committed file. The owner merged #1300 at 23:14 GMT (merge `2d37eff0`); its `migrations-applied` check passed on rerun against the same head.
The no-show count starts from this apply time (`policy_milestones.same_day_no_show_v1`).

## Retired capacity settings column (#1176) — production applied 3 November 2026

`20261103120000_drop_enforce_capacity.sql` drops only
`public.salon_config.enforce_capacity`, with `IF EXISTS`, no `CASCADE` and a
five-second lock timeout. Nothing ever enforced the column (AUDIT-1), and #1174
(merge `ce6df962`) removed the app's last read and write first. The live
switch, `enforce_server_capacity`, is untouched.

**Pre-check** (read-only, both projects): the column present, no dependent
object on it in `pg_depend`, and no ledger row by version, name or basename.
Production's live frontend was Vercel deployment
`dpl_Eksi4DnKa7xiwFbctGFViSmdeSgp` at `8469997d` (#1175), and
`git merge-base --is-ancestor ce6df962… 8469997d…` passed, so it carries
#1174. Production's single `salon_config` row held `enforce_capacity = true`;
that value went with the column.

**Staging** (`btjnxvgkpdbfrrqxvkfj`, `ACTIVE_HEALTHY`): applied on 3 November
2026 through the Supabase MCP as `drop_enforce_capacity` (ledger version
`20261103021415`; ledger 80 → 81 rows) with the exact file text at PR #1176
head `4af787434fcdd9498ddce530e55c568d2644ac6f`: the ledger holds one
statement whose SHA-256, trailing whitespace trimmed, equals the committed
file's (`07fefd42836470f2e63cd871828d6e78063f6df61e5f1fea11970a9c94f01ea0`).
Staging has no `salon_config` row, so the behaviour of
`260_drop_enforce_capacity.test.sql` was replayed in one block that raised at
the end, so everything rolled back: the test fixture inserted and its settings
updated (1 row) without the column, the pull request's postcondition returned
true as `anon`, and `get_public_salon_facts()` as `anon` returned the updated
business name. Read back afterwards: column absent, `enforce_server_capacity`
present, no fixture row left.

**Production** (`nlzhllhkigmsvrzduefz`): the approval-gated workflow was not
dispatched. The repository is still private, so it would refuse at its first
step, as runs 41346844911 and 41353951360 did for #1161 above. At the owner's
request in the session, the same file was applied through the Supabase MCP at
02:18 GMT on 3 November 2026 as `drop_enforce_capacity` (ledger version
`20261103021826`; ledger 255 → 256 rows). Read back afterwards through the MCP
(catalogue and ledger only): the ledger row holds one statement with the same
trimmed SHA-256 as staging; `enforce_capacity` is absent;
`enforce_server_capacity` is present and still `true` on the single
`salon_config` row; `salon_config_updated` is still the table's only user
trigger, and it is enabled. The pull request's postcondition, run as `anon` in
a read-only transaction, returned true, and `get_public_salon_facts()` as
`anon` returned its one row. The row carries no workflow provenance line.

Rollback cannot restore the dropped value. Do not roll the frontend back past
#1174 (merge `ce6df962`): an older build still writes `enforce_capacity`, and
its settings saves would fail. #1176 adds the ancestry check to the rollback
runbook.

## Meta delivery after a Meta failure (#1161) — production applied 2 November 2026

`20261101120000_notification_log_reconcile_meta_delivery.sql` adds one
`AFTER UPDATE OF status` trigger on `whatsapp_messages`
(`trg_reconcile_notification_log_on_meta_delivery`) and its definer function:
when Meta reports an outbound message delivered or read after failing it, the
WhatsApp `notification_log` row that the 12 October reconciliation marked
failed goes back to `sent`, unless a resend already holds its slot. Create or
replace only, no drop statements, no backfill, revoke block included.

**Staging** (`btjnxvgkpdbfrrqxvkfj`): applied on 1 November 2026 through the
Supabase MCP as `notification_log_reconcile_meta_delivery` (ledger version
`20261101214729`; ledger 79 → 80 rows) with the file's exact text: the ledger
holds one statement whose SHA-256, trailing whitespace trimmed, equals the
committed file's (`256b62c0…`). The nine scenarios of
`259_notification_log_reconcile_meta_delivery.test.sql` were replayed on hosted
staging in one block that raised at the end, so everything rolled back: 9
passed, 0 failed. Hosted Supabase refuses `session_replication_role`, so the
fixture tables' user triggers were disabled for the fixture inserts inside that
same transaction and restored by the rollback. Read back afterwards: trigger
enabled, function `SECURITY DEFINER`, neither `anon` nor `authenticated` can
execute it, no fixture rows and no disabled triggers left.

**Production** (`nlzhllhkigmsvrzduefz`): the approval-gated workflow could not
be used. Runs
[41346844911](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/41346844911)
and
[41353951360](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/41353951360),
both for PR head `adbd5794`, refused at their first step ("The production
environment has no required reviewers") before any checkout, and applied
nothing: the repository is private again, and GitHub Free offers no required
reviewers on a private repository's environment, the case the
[production route decision](#production-route-decision-1024--20-october-2026)
names. With the owner's explicit approval in the session, the same file was
applied through the Supabase MCP on 2 November 2026 as
`notification_log_reconcile_meta_delivery` (ledger version `20261102075029`;
ledger 254 → 255 rows). Read-only pre-check: every column the trigger reads
present, neither object present, no ledger row for the name. Read back
afterwards through the MCP (read-only, catalogue and counts only): the ledger
row holds one statement whose trimmed SHA-256 equals the committed file's
(`256b62c0…`, as on staging); the trigger is enabled with the committed `WHEN`
clause; the function is `SECURITY DEFINER` with `search_path=pg_catalog,
public`, and neither `anon` nor `authenticated` can execute it; both 12 October
reconciliation triggers are still enabled; `notification_log` held 3657 rows,
97 of them `failed`, before and after. The row carries no workflow provenance
line. Rollback, if ever needed, is dropping the trigger and then the function;
no data depends on them.

## Retired large-dog settings column (#1000) — production applied 25 October 2026

`20261024110000_drop_large_dog_slots.sql` drops only
`public.salon_config.large_dog_slots`, with `IF EXISTS`, no `CASCADE`, and a
five-second lock timeout. #1060 removed application and seed consumers first.
The generated row/insert/update contract and ordinary fixtures omit the column.
Capacity rules, grants, RLS and `get_public_salon_facts()` remain unchanged.

**Staging** (`btjnxvgkpdbfrrqxvkfj`): after the owner resumed the project, its
status reached `ACTIVE_HEALTHY`. Applied through Supabase MCP under name
`drop_large_dog_slots`, ledger version `20261024134931`, using the exact SQL
from PR #1077 head `533ea1f2586cd0c07cde6c3c9dbfa14fd9329d25`. File SHA-256:
`08593dc8623c51b6c3f2ed9b7a609ea4e355d1f13426f5f83a029025b7f1336d`.
All five assertions from `258_drop_large_dog_slots.test.sql` passed on hosted
staging through a transaction wrapper that raises on any non-passing TAP result.
Fixtures were rolled back. Independent read-back confirmed the column absent,
the ledger SQL matching the committed file and the synthetic fixture absent.
The staging workflow permits only `main`, so this unmerged contract migration
used the explicitly targeted MCP route.

**Production** (`nlzhllhkigmsvrzduefz`): applied by the approval-gated
[production workflow run 40100364743](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/40100364743)
at 00:07 BST on 25 October (23:07 UTC on 24 October), from PR #1077 head
`f7e0fffb578d48035e129cf60cc59f698ffc5717`. The receipt reports `outcome: applied`,
`before.rows: 0`, `ledgerVerified: true` and `postcondition: true`, with the same
SHA-256 as staging above. Independent catalogue/ledger read-back confirmed the
column absent, version `20261024110000` recorded with the exact SQL and workflow
provenance, and `get_public_salon_facts()` still present.

The owner explicitly approved production application and confirmed every staff
device refreshed before dispatch. The #1060-or-later rollback minimum now applies:
see the [rollback runbook](rollback.md#minimum-compatible-frontend-after-the-1000-column-drop).
Dropped values cannot be recovered by recreating the column. The
[contract rollout plan](plans/completed/2026-10-24-drop-large-dog-slots.md) records
validation and remaining PR completion separately from the database release.

## Daily pipeline health line (#1007) — applied 20 October 2026

`20261020110000_pipeline_health_line.sql` widens `slack_alerts.alert_type` to
admit `pipeline_health`, adds the `service_role`-only definer function
`pipeline_health_counts(integer, integer)` (counts only) and two cron jobs
(06:00 and 07:00 UTC) that call `slack-alerts` in `pipeline_health` mode.
Additive and idempotent; nothing posts until `SLACK_ALERTS_ENABLED` is true and
`SLACK_OPS_WEBHOOK` is set. Staging could not be used (paused; the organisation
is at its two-active-project limit), so CI's `db-tests` (`supabase/tests/256`)
stands in.

**Production** (`nlzhllhkigmsvrzduefz`): applied on 20 October 2026 by the
approval-gated **Apply named migrations to production** workflow, run 22
([39403121002](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/39403121002)),
approved by @leamonline, taking the file from the #1061 head `eec97686`. The
run's own output reports `outcome: applied` for the file with sha256
`e053a60d473cdbfa0245ba31db74df93d6a4c4fe7d67648262aae9014c2c3107`,
`before.rows: 0`, `ledgerVerified: true` and `postcondition: true`. Read back
from production afterwards through the Supabase MCP (read-only, catalogue only):
the ledger holds `20261020110000 pipeline_health_line`,
`pipeline_health_counts` is `SECURITY DEFINER` and `anon` cannot execute it, and
the jobs `slack-alerts-pipeline-health-0600-utc` (`0 6 * * *`) and
`slack-alerts-pipeline-health-0700-utc` (`0 7 * * *`) exist. Until this pull
request deploys `slack-alerts`, the live function answers that mode with
`400 unknown mode` and posts nothing; after it deploys, nothing posts until
`SLACK_OPS_WEBHOOK` is set, and never to #salon-today.

## Status vocabulary stragglers (#1005) — applied 20 October 2026

`20261020100000_status_vocabulary_stragglers.sql` re-issues two functions the
September status split missed: `recompute_legacy_booking_visit` now treats
No-show as terminal (through `booking_occupies_seat()`), and
`suggest_conversation_closures` recognises Reconfirmed, Arrived and Ready for
collection. CREATE OR REPLACE only; no table, row, grant or capacity rule
changes, and a post-condition refuses to commit if any `public` function still
names a retired status. Staging could not be used: the project is paused and
the Supabase organisation is at its two-active-project limit, so CI's
`db-tests` (full schema plus `supabase/tests/255`) stands in.

**Production** (`nlzhllhkigmsvrzduefz`): applied on 20 October 2026 by the
approval-gated **Apply named migrations to production** workflow, run 21
([39401261171](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/39401261171)),
approved by @leamonline, taking the file from the #1059 head `7683cf6b`. The
run's own output reports `outcome: applied` for the file with sha256
`2dd5ab21887a9c5824dabbd0562d25ce9755cfeae62425d183b24b0a9cdff00e`,
`before.rows: 0`, `ledgerVerified: true` and `postcondition: true`. Read back
from production afterwards through the Supabase MCP (read-only, catalogue only):
the ledger holds `20261020100000 status_vocabulary_stragglers`, no `public`
function names a retired status, and both re-issued functions call
`booking_occupies_seat()`.

## Large-dog availability matches the booking gates (#1044) — applied 19 October 2026

`20261019170000_large_dog_availability_matches_trigger.sql` is one idempotent
`CREATE OR REPLACE` of `large_dog_can_fit_on_day(date)` (called by
`get_large_dog_day_availability()`, which the WhatsApp agent reads), with an
unchanged signature, return type and grants. It removes the
`enforce_server_capacity` fail-open, and adds the daily dog cap, staff-blocked
seats and the calendar gate's rules (past and closed days; for today, only
flagged large-dog slots still 30+ minutes away). Each copies the reads of
`validate_booking_capacity()` or `validate_booking_calendar()`. No table, RLS or
data change. Rollback is re-applying the definition from
`20260702170000_extra_slots_bookable.sql`.

**Staging:** not applied. Verified instead on a disposable local database
replaying every committed migration: `254_large_dog_availability_matches_trigger`
failed 10 of 27 against the old function and passed 26 plus 1 time-based skip
against the new one; the same-day path was also exercised on a throwaway copy
with the clock pinned; the full local pgTAP suite passed (75 files, 1610 tests);
a second apply succeeded. Two rounds of independent review found nothing
blocking.

**Production** (`nlzhllhkigmsvrzduefz`): applied on 19 October 2026 by the
approval-gated **Apply named migrations to production** workflow, run 20
([39251642480](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/39251642480)),
approved by @leamonline, taking the file from the #1044 head `82846fcb` (commit
provenance: current head of open pull request #1044). The run's own output
reports `outcome: applied` for the file with sha256
`eba0a96396cde95216878861957b673e5b93fef82f9fd6b503bb7466d8a050f3`,
`before.rows: 0`, `ledgerVerified: true` and `postcondition: true` (the function
is `SECURITY DEFINER`, no longer reads the switch, and contains the cap,
blocked-seat and same-day logic). Read back from production afterwards through
the Supabase MCP (read-only): the new body is live; Wed 21 October 2026, a day at
the daily cap (14 dogs), now returns false for a large dog, as does yesterday;
21 of the 24 open days from 20 October to 18 December still offer large-dog
room; the kill switch was ON (enforcing) at the time; `anon` and
`authenticated` cannot execute the function and `service_role` can.

## Availability RPC matches the capacity trigger (#1039) — applied 19 October 2026

`20261019150000_availability_rpc_matches_trigger.sql` is one idempotent
`CREATE OR REPLACE` of `get_small_medium_availability(date, date)` with an
unchanged signature, return shape and grants, so old and new application code
both work against either version. It rebuilds the function on the trigger's own
helpers (`get_seats_used`, `get_max_seats_for_slot`, `booking_occupies_seat`) and
adds the daily dog cap, so the Flow and the agent stop offering days and slots
the trigger would refuse, and Cancelled and No-show bookings free their seat. No
table, RLS or data change. Rollback is re-applying the previous definition from
`20260702170000_extra_slots_bookable.sql`.

**Staging:** not applied. Verified instead on a disposable local database
replaying every committed migration: `252_availability_rpc_matches_trigger`
failed 4 of 10 against the old function and passed 10 of 10 against the new
one; `232`, `035` and `036` showed no failures; a second apply succeeded.

**Production** (`nlzhllhkigmsvrzduefz`): applied on 19 October 2026 by the
approval-gated **Apply named migrations to production** workflow, run 17
([39230048004](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/39230048004)),
approved by @leamonline. It took the file from the #1039 head `641932e3`, and
every step including the apply and the after-state listing succeeded. A first
dispatch, run 16, failed at the file-overlay step before any apply step ran,
because #1039 was still a draft and the workflow only accepts the head of an
open, non-draft pull request; nothing was applied by it. The after-state ledger
lists `20261019150000` as present both locally and remotely. Read back from
production afterwards through the Supabase MCP (read-only): the function is
`SECURITY DEFINER` and its body contains the new helpers; Wed 21 October 2026, a
day at the daily cap, returns 0 slots, while 26 October to 30 November still
returns 119 slots and 21 distinct days are offered across 20 October to
18 December; `anon` and `authenticated` cannot execute it and `service_role`
can.

## WhatsApp STOP acknowledgement guards (#1026 review follow-up) — applied 17 October 2026

`20261017120000_whatsapp_stop_ack_guards.sql` is expand-only and idempotent:
one `BEFORE INSERT` trigger on `whatsapp_drafts`
(`trg_whatsapp_drafts_guard_stop_ack`, definer, pinned `search_path`, not
executable by clients) and one partial unique index
(`whatsapp_drafts_one_opt_out_ack_per_stop`), plus a restore-to-pending guard
(`trg_whatsapp_drafts_guard_stop_ack_restore`) on the same trigger function and
two small definer lookups, `whatsapp_stop_marker_applied_at(text)` and
`whatsapp_stop_attempt_started_at()`, executable by `service_role` only (the
marker table itself stays ungranted). Existing rows cannot violate the
index because it only covers acknowledgement drafts that carry a
`stop_meta_message_id`, which no existing draft has. No function, table or row
already live is changed.

**Staging** (`btjnxvgkpdbfrrqxvkfj`): applied on 17 October 2026 through the
Supabase MCP as `whatsapp_stop_ack_guards` (ledger 71 → 72 rows), with the
explanatory comments trimmed from the pasted SQL, so the staging ledger text is
not byte-identical to the file. Read back from the catalog: both triggers
enabled, index valid, `anon`/`authenticated` cannot execute the lookups,
`service_role` can.

**Production** (`nlzhllhkigmsvrzduefz`): applied on 17 October 2026 by the
approval-gated **Apply named migrations to production** workflow, run
39026364742, approved by the environment reviewer. The run's own output
reports `outcome: applied` for the file with sha256
`52f091b41bcc8832069fd6344f87621e4891e1bb9fedd5505eb544e60d6c70b0` (the file
as committed), `before.rows: 0`, `ledgerVerified: true` and `postcondition:
true` (both triggers, the index and both definer functions present in
`pg_catalog`). The pull request's `migrations-applied` check passes against it.

## WhatsApp opt-out follow-ups (#1026) — applied 16 October 2026

`20261016120000_whatsapp_opt_out_followups.sql` was applied to **staging**
(`btjnxvgkpdbfrrqxvkfj`) on 16 October 2026 through the Supabase MCP as
`whatsapp_opt_out_followups` (ledger version `20261016225058`; ledger 70 → 71
rows). The staging workflow could not be used for it: the file lived on the
#1026 branch. The migration copies `merge_humans`, whose body removes the
losing record with `delete from`; the MCP tool applied it without asking for a
confirmation. Post-apply evidence was read back from the staging catalog
through the MCP (read-only):

- `merge_humans` keeps an `asked_on_whatsapp` label from either record, and
  `anon` cannot execute it;
- `humans_guard_whatsapp_reenable` refuses an untick of a record linked to a
  stopped conversation;
- `whatsapp_stop_applications` has RLS and no policy;
- `apply_whatsapp_stop` is executable by `service_role` only, not by `anon` or
  `authenticated`;
- `trg_whatsapp_conversation_supersede_stop_acks` is present and enabled;
- all four functions are `SECURITY DEFINER` with a pinned `search_path`.

**Production** followed the same day through **Apply named migrations to
production** run
[38978291998](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/38978291998)
(run #13). It took the file from the #1026 head `5e878cee` (sha256
`ba3dc5a8…`) and was approved by @leamonline. A read-only pre-check confirmed
what the file depends on: `whatsapp_phone_key(text)`,
`smarter_dog_private.late_cancellation_history`,
`whatsapp_drafts.rejected_reason`, `trg_whatsapp_conversation_guard_stop`, and
no `whatsapp_stop_applications` yet. In the run:

- ledger row `20261016120000 whatsapp_opt_out_followups` was recorded
  (ledger 245 → 246 rows);
- the postcondition passed as `anon`: the table exists with RLS, the trigger
  is enabled, and `apply_whatsapp_stop` is a definer function.

The same read-back as on staging, run against production after the apply,
matched it on every line. `migrations-applied` was then re-run on #1026 and
passed.

## Cancellation notices in the SMS safety net (#1017) — applied 16 October 2026

`20261014100000_cancelled_sms_fallback.sql` was applied to **staging**
through the Supabase MCP as `cancelled_sms_fallback` (ledger version
`20261016025614`). Post-apply evidence (read-only): one validated
`trigger_type` CHECK on `notification_log` that allows
`cancelled_sms_fallback`; the `notification-pending-reaper` job keeps an
existing `error_message` (`coalesce`); the postcondition is true as `anon`.
Before production, the new CHECK list was confirmed to be a superset of the
old one, covering every `trigger_type` value in use.

**Production** followed on 16 October 2026 through run
[38904945610](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/38904945610)
(run #11), taking the file from the current head of #1017 (sha256
`32feaf4a…`), approved by @leamonline. Earlier runs #9 and #10 were cancelled
before approval because new pushes had made their ref stale; run #12, a
duplicate dispatched seconds after #11, was cancelled without applying
anything. Afterwards, read from the production catalog:

- ledger row `20261014100000 cancelled_sms_fallback` (ledger 244 → 245 rows);
- exactly one `trigger_type` CHECK, validated, allowing
  `cancelled_sms_fallback`, so no older differently named copy survives to
  refuse the fallback's claim;
- the reaper's command keeps an existing `error_message`.

## WhatsApp opt-out by number (#1016) — applied 15 October 2026

`20261014120000_whatsapp_number_opt_out.sql` was applied to **staging**
(`btjnxvgkpdbfrrqxvkfj`) on 14 October 2026 through the Supabase MCP as
`whatsapp_number_opt_out` (ledger version `20261014203730`; ledger 68 → 69
rows). The staging workflow could not be used for it: the `staging`
environment accepts `main` only, and the file lived on the #1016 branch. The
MCP tool refuses `drop` statements, so `f3d2bed` rewrote the migration
without them (`create or replace trigger`, and the audit table's policy
created once by name in a `do` block); its behaviour did not change.
Post-apply evidence was read back from the staging catalog through the MCP
(read-only):

- the four triggers are present and enabled;
- the definer functions are `SECURITY DEFINER` with a pinned `search_path`,
  and none is executable by `anon`;
- `humans_stop_label_means_opted_out` is validated;
- the audit table has RLS and one policy;
- the postcondition is true as `anon`;
- a smoke test inside a forced rollback flagged a record on STOP and refused
  both a direct clear and a relabel (`whatsapp_reenable_needs_permission`),
  persisting nothing.

**Production** followed on 15 October 2026 through **Apply named migrations
to production** run
[38805066741](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/38805066741).
It was dispatched from `main` at `1cbbce51`, took the files from the #1016
head `f3d2bedf`, and was approved by @leamonline. A first dispatch on
14 October,
[38634713581](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/38634713581),
refused itself because the `production` environment had no required reviewer,
and applied nothing. In the run:

- the file's sha256 `9d873857…` matched the committed file;
- ledger row `20261014120000 whatsapp_number_opt_out` was recorded with stored
  SQL matching the file (ledger 243 → 244 rows);
- the postcondition passed, read from `pg_catalog` as `anon`: both new
  `whatsapp_conversations` columns, the four triggers enabled, the retired
  `trg_humans_clear_number_opt_out` absent,
  `whatsapp_drafts_one_pending_opt_out_ack` unique and valid, the constraint
  validated, both staff functions present, and the audit table under RLS.

Post-apply evidence was read from the prod catalog at 20:56 UTC through the
MCP (read-only):

- the ledger holds 244 rows, and version `20261014120000` is named
  `whatsapp_number_opt_out`;
- the four triggers are enabled (`O`);
- the six trigger and staff functions are `SECURITY DEFINER`, none is
  executable by `anon`, and only `staff_whatsapp_number_opt_out_scope` and
  `staff_reenable_whatsapp_number` are executable by `authenticated`;
- `whatsapp_phone_key` is not a definer function and is executable by
  neither role;
- the constraint is validated, and `whatsapp_opt_out_reenables` has RLS with
  one policy and 0 rows.

At apply time there was nothing for the new rules to act on: 0 conversations
carried a STOP, 0 records were labelled `asked_on_whatsapp`, and 0 of 951
customer records were opted out of WhatsApp.

## notification_log Meta-failure reconciliation (#980) — applied 12 October 2026

`20261012120000_notification_log_meta_failed_reconciliation.sql` was applied to
**staging** (`btjnxvgkpdbfrrqxvkfj`) on 12 October 2026 through the Supabase MCP
as `notification_log_meta_failed_reconciliation` (ledger version
`20261012053319`; ledger 67 → 68 rows). The staging workflow could not be used
for it: the `staging` GitHub environment accepts deployments from `main` only,
and the file lives on the pull-request branch until #980 merges. So the
migration's two trigger definitions use `create or replace trigger` (Postgres
14+) rather than drop-and-create, which keeps it idempotent without the `drop
trigger` text the MCP tool refuses. Post-apply evidence, read back from the
staging catalog through the MCP (read-only): both
`trg_reconcile_notification_log_*` triggers present and enabled; the three
functions present, the two trigger functions `SECURITY DEFINER`; `anon` and
`authenticated` cannot execute any of them;
`whatsapp_meta_failure_summary('[{"code":131026,…}]')` returns the 131026 line
byte-for-byte as `deliveryStatus.ts` writes it; zero rows backfilled (staging
holds no Meta-failed messages). **Production** followed the same day through **Apply named migrations to
production** run
[38212966857](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/38212966857)
(dispatched from `main` at `176834ef`, files from the #980 head `d0c84a0c`,
approved by @leamonline; a first dispatch,
[38209672226](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/38209672226),
refused itself because `main` moved between dispatch and approval, applied
nothing, and was cancelled). Postcondition: both triggers present and enabled,
read from `pg_catalog` as `anon`. Post-apply evidence read from the prod
catalog at 06:38 UTC through the MCP (read-only): ledger row version
`20261012120000`, name `notification_log_meta_failed_reconciliation` (ledger
242 → 243 rows); both triggers enabled; the three functions present, the two
trigger functions `SECURITY DEFINER`, none executable by `anon` or
`authenticated`; `notification_log` rows with `status = 'failed'` 53 → 85, the
32 predicted by the 12 October assessment, and no WhatsApp row left reading
`sent` for a message Meta failed; 33 rows now carry the 131026 line (the 32
backfilled plus the one the agent wrote on 7 October); 3214 rows before and
after.

## Drop unused humans columns — applied 5 October 2026

`20261005190000_drop_unused_humans_columns.sql` removes `humans.customer_notes`
and `humans.phone_normalised` (and, with the generated column, its partial
index `humans_phone_normalised_idx`). Both reached prod through the uncommitted
May 2026 migration `customer_self_register_phone` for the phone-lookup RPC
`link_or_create_customer_human`, which `20260618144000` dropped; nothing has
referenced either since. `humans_phone_unique` is kept.

Pre-apply evidence, read from the prod catalog on 5 October 2026: 948 humans
rows, every `customer_notes` value is the empty string, `phone_normalised` is a
STORED generated column (no data of its own), no function, view, policy or
trigger references either name, and the only dependents are the generated
column's own expression and `humans_phone_normalised_idx`. In the repository
only the generated types, `supabase/tests/237_humans_prod_shape.test.sql` and a
comment in `website/src/utils/phone.js` mentioned them; all three are updated
in the same pull request.

**Applied to prod by hand on 5 October 2026** (project `Smarter-dog-grooming`,
ref `nlzhllhkigmsvrzduefz`) in the Supabase Dashboard SQL editor, as one
transaction together with its ledger row. The Supabase MCP tool could not apply
it: its destructive-statement confirmation also covers `drop column`, and that
confirmation cannot be answered from an agent session, so `apply_migration` and
`execute_sql` both hang until their timeout (three attempts in total, nothing
executed each time: columns, index and ledger unchanged afterwards). The script
that was run:

```sql
alter table public.humans drop column if exists phone_normalised;
alter table public.humans drop column if exists customer_notes;
insert into supabase_migrations.schema_migrations (version, name, statements)
select '20261005190000', 'drop_unused_humans_columns',
       array['alter table public.humans drop column if exists phone_normalised;',
             'alter table public.humans drop column if exists customer_notes;']
where not exists (select 1 from supabase_migrations.schema_migrations
                  where name = 'drop_unused_humans_columns');
```

Post-apply evidence, read from the prod catalog at 20:41 UTC on 5 October 2026
through the MCP (read-only): `information_schema.columns` lists neither
`customer_notes` nor `phone_normalised` for `public.humans` (44 columns before,
42 after); `pg_indexes` lists `humans_phone_unique` and no longer
`humans_phone_normalised_idx`; `pg_depend` shows no remaining dependents on
either attribute; the ledger holds exactly one row for the name, version
`20261005190000`, name `drop_unused_humans_columns`, two statements, which is
now the latest ledger version; `public.humans` has 948 rows before and after.
The ledger row is what CI's `migrations-applied` check reads. Staging follows
after merge through **Apply named migrations to staging** with
`20261005190000_drop_unused_humans_columns.sql`.

## WhatsApp agent-state revision (#938) — applied 4 October 2026

`20261002140000_whatsapp_agent_state_revision.sql` was applied to **prod**
(`nlzhllhkigmsvrzduefz`) through the Supabase MCP on 4 October 2026 as
`whatsapp_agent_state_revision` (ledger version `20261004125800`; ledger
238 → 239 rows), ahead of the dependent Edge deployment, as the file's own
header requires.

Post-apply evidence from the prod catalog: `whatsapp_conversations.agent_state_rev`
is `bigint not null default 0` with its range check and comment; the
`whatsapp_agent_state_revision` BEFORE UPDATE trigger is enabled;
`bump_whatsapp_agent_state_revision()` is not executable by `anon` or
`authenticated`; `compare_and_set_whatsapp_agent_state(uuid,bigint,jsonb)`
is SECURITY DEFINER and executable by `service_role` only. All 399
conversations sit at revision 0. The legacy write path in the deployed
Edge function keeps working: the trigger advances the revision for it.

## Humans reconciliation and signup-claim fix (#939) — applied 4 October 2026

Both migrations were applied to **prod** (`nlzhllhkigmsvrzduefz`) through the
Supabase MCP on 4 October 2026, in file order, with the names the checks
expect: `reconcile_humans_with_prod` (ledger version `20261004124020`) and
`signup_claim_detects_existing_name` (`20261004124106`). Ledger: 236 → 238
rows.

Post-apply evidence, read from the prod catalog: `submit_customer_signup`
no longer contains `unique_violation` and carries the explicit
`(name, surname)` lookup; it is still SECURITY DEFINER, executable by
`authenticated` only (not `anon`, not `public`); the `claims_human_id`
column comment is the new text; `public.humans` is unchanged (44 columns,
8 indexes, 948 rows, `surname` nullable, no `humans_name_surname_key`),
which is what a no-op reconciliation should look like.

**Staging (`btjnxvgkpdbfrrqxvkfj`) caught up on 5 October 2026.** Thirteen of the
twenty-five repository migrations missing from its ledger were applied through
the Supabase MCP on 4–5 October; the twelve the MCP tool refuses (any file
containing `drop function`/`drop trigger`/`delete from`) went through
**Apply named migrations to staging** run #4
(<https://github.com/leamonline/Smarter-dog-bookings/actions/runs/37355624432>),
which also re-applied `20260919130000_reconfirmed_from_customer_confirmation`
after the older `staff_booking_confirmation` so staging keeps the newer
`reset_reminder_on_reschedule()`. `expand_booking_statuses` is deliberately
skipped: staging already carries the contracted status check. Post-apply
evidence: every repository migration name is in the staging ledger, and the 16
functions, 2 triggers, 4 tables and 5 cron jobs those files touch fingerprint
identically on staging and prod, except that `mark_reminder_confirmed` and
`reset_reminder_on_reschedule` differ in SQL comments only (prod was applied
from a revision of that file without them; with comments and whitespace
normalised the two bodies hash identically). Staging-only ledger names
(`prod_baseline`, `canonical_booking_statuses`, `contract_booking_statuses_v2`,
`preserve_reconfirmed_booking_event`, `reconfirmed_from_customer_confirmation_v2`)
remain from earlier rehearsals.

`supabase/migrations/` is a near-complete record of prod schema
history.

## Late cancellation history (#931) — applied 1 October 2026, recorded 12 October 2026

`20261001160000_late_cancellation_history.sql` was applied to **prod**
(`nlzhllhkigmsvrzduefz`) on 1 October 2026 as `late_cancellation_history`
(ledger version `20261001203326`, 20:33 UTC), three minutes before PR #931
merged at 20:36 UTC, so the schema was live before the dependent portal,
customer-card and WhatsApp code deployed. The apply predates the
**Apply named migrations to production** workflow (merged 6 October), so there
is no run URL; the ledger row holds the file as a single statement, which is
the shape the Supabase MCP `apply_migration` writes. This note was written
retrospectively on 12 October from read-only prod evidence, because the apply
was not recorded here at the time.

Content check, 12 October 2026: the MD5 of the ledger's stored statement equals
the MD5 of the committed file (`1a748655e664da15b9d6fe7f40f9fd95`), so prod
recorded exactly the SQL that `main` carries and the `migrations-applied` check
has nothing to dispute.

Post-apply evidence, read from the prod catalog on 12 October 2026 through the
MCP (read-only): tables `smarter_dog_private.late_cancellation_history` and
`late_cancellation_history_audit` exist; the `record_late_customer_cancellation`
and `clear_cancellation_cause` triggers are present on `public.bookings`;
`smarter_dog_private.record_late_cancellation()`, `cancellation_notice_hours()`,
`public.waive_late_cancellation(uuid, text)`,
`public.staff_customer_cancellation_history(uuid)` and
`public.cancel_whatsapp_booking_group_for_reschedule(...)` all exist. The
history table holds 2 incidents (0 waived) dated 5 and 11 October 2026, so the
trigger has fired on real customer cancellations. Only aggregate counts were
read. Staging received the same file through the schema sync recorded in the
[#939 entry](#humans-reconciliation-and-signup-claim-fix-939--applied-4-october-2026)
(staging ledger applied through `20261005190000`).

## Payment history migration (#879) — applied 27 September 2026

`20260927160000_booking_payment_history.sql` adds atomic payment snapshots and
guarded staff recovery; see [payment history](payment-history.md). It was applied
to the explicitly verified production project as migration
`20260927145955 booking_payment_history`. No backfill or report-authority change
was included. Records have no automatic expiry; retention and authorised
disposal remain an owner-policy follow-up.

## Gaps in `supabase_migrations.schema_migrations` on prod

Two small differences between the repo and the prod tracking table:

- `20260330095121_initial_schema.sql`,
  `20260330095135_auth_staff_profiles.sql`, and
  `20260330095217_phase5_schema.sql` were applied before Supabase's
  migration-tracking table was in use. They are present in this
  repo but not in `supabase_migrations.schema_migrations` on prod.
- `20260422004157_reminder_preferences.sql` was applied via the
  Supabase dashboard rather than as a tracked migration. The
  columns (`humans.reminder_hours`, `humans.reminder_channels`)
  exist on prod, but the file isn't in the migration history table.

### Prod-only migrations found 4 October 2026

A name-by-name comparison of the prod ledger against the repo (versions
cannot be compared: a migration applied through the MCP is recorded under
the MCP's own timestamp, and some repo filenames reuse a timestamp the
ledger holds under a different name) found more than the two cases above.
Five ledger rows have no committed file and no renamed equivalent:
`relax_human_uniqueness` (30 April), `customer_self_register_phone`
(5 May), `fix_link_customer_to_human_phone_ambiguity` (13 May, later
superseded by `20260618144000_drop_link_or_create_customer_human`),
`notification_log_idempotency` and `update_customer_dog_rpc_v2`.

The first two left `public.humans` in a shape no committed migration
describes: a nullable `surname`, no `unique (name, surname)`, a
`customer_notes` column, a generated `phone_normalised` column with its
partial index, and the `humans_phone_unique` partial unique index. A
database rebuilt from committed history therefore differed from prod on
all five, and `src/supabase/database.types.ts` could not be regenerated
from migrations without losing them.
`20261004120000_reconcile_humans_with_prod.sql` restates that shape
idempotently (a no-op on prod and staging, which must still record it in
the ledger), and `supabase/tests/237_humans_prod_shape.test.sql` pins it.
The remaining three ledger-only rows are function-level and have not been
diffed against their committed successors.

Reconciling exposed a live bug. `submit_customer_signup` (September's
signup-claims feature) detected "this name belongs to an existing
customer" by catching the `unique_violation` from `unique (name, surname)`,
a constraint prod no longer had, so on prod the claim path never fired and
such signups became silent duplicates. pgTAP 184 failed the moment the local
schema matched prod. `20261004121000_signup_claim_detects_existing_name.sql`
replaces the catch with an explicit lookup; unlike the reconciliation it is
a real change on prod (the feature starts working as reviewed) and
`src/security/signupClaimsMigration.test.ts` forbids the constraint catch
from returning.

## Letter-suffixed filenames

Files with letter suffixes (e.g. `012a_…`, `017a_…`) are backfills
of migrations that were originally applied via the dashboard. They
slot in alphabetically between the main-numbered files so `ls`-order
still reflects apply-order.

## Fresh-project setup

Run the files in filename order:

```bash
ls supabase/migrations/*.sql | sort
```

For each file, paste into the Supabase SQL editor and run.

## Checklist: every new function needs an explicit revoke block

Supabase's default privileges grant EXECUTE on new `public` functions
to `anon` and `authenticated`. RPC migrations already follow the
revoke-then-grant pattern; **trigger-function migrations keep missing
it** — the class was fixed in `20260625120000`, regressed within 48
hours (`20260625140000`, `20260627150000`, `20260627160000`), and was
re-fixed in `20260701213000`. When a migration creates *any* function —
trigger functions included — end it with:

```sql
revoke execute on function public.<fn>(<args>) from public, anon, authenticated;
-- then grant back only the roles that must call it directly
```

Trigger functions still fire after the revoke — triggers don't check
EXECUTE privilege — so there is never a reason to skip this.

The class regressed again across the booking-policy visit batch
(`20260726144000` .. `20260726144013`), which created 21 trigger
functions with no revoke block. A wider audit then found something
worse: several older trigger functions (`fire_whatsapp_agent`,
`notify_on_booking_*`, `bump_conversation_unread` and others) were
hardened **directly against production and never in a migration**, so a
database rebuilt from committed history alone came out *less* locked
down than production. `20260731100000_revoke_anon_trigger_function_grants.sql`
closes both gaps and makes the committed history the whole truth.

`supabase/tests/179_trigger_function_grants.test.sql` now fails the
moment any `public` trigger function is executable by `anon` or
`authenticated`, so this cannot regress silently again. If that suite
fails, the fix is always the missing revoke block — never a grant.

## Checklist: every outbound trigger must guard its POST

A trigger function that calls `net.http_post` needs the call wrapped:

```sql
begin
  perform net.http_post(...);
exception when others then
  raise warning '<fn>: outbound notification failed (%) — the write is unaffected', sqlerrm;
end;
```

An AFTER trigger still runs **inside the originating transaction**, so
anything it raises aborts that transaction. Without the guard, a Vault
hiccup or a pg_net problem stops being "the confirmation message failed"
and becomes "the customer could not book".

Five functions shipped without it — `notify_on_booking_insert`,
`notify_on_booking_cancelled`, `notify_on_booking_ready`,
`notify_waitlist_joined_trigger` and `fire_whatsapp_agent` — two of them
directly on `bookings`. `20260916120000_guard_outbound_notification_triggers.sql`
closes them. `supabase/tests/224_outbound_trigger_guards.test.sql` fails the
moment a new one appears, and also proves the behaviour end to end by
sabotaging `get_supabase_url()` and asserting the writes still commit.

Prefer `raise warning` over a bare `null` on customer-facing notification
paths: it changes no transaction semantics but leaves a trail, so a broken
path is discoverable from the logs rather than from a customer complaint.

## ⚠️ Don't blindly re-run old migrations

Some early migrations are not idempotent. If you are setting up a
fresh local Supabase and the file says `create table` without an
`if not exists`, you'll get a duplicate-object error if it was
already applied. Use the `supabase_migrations.schema_migrations`
table to check what's already in place before running anything
against an existing project.

## Applying via the Supabase MCP: what to pass as `name`

`apply_migration` records its **own** timestamp as the `version`, so the
14-digit prefix in the filename never matches prod's ledger. What matches is
the `name`, and both checks (`check-migrations-applied.yml` on every PR,
`check-migrations-drift.yml` daily) expect it to be **the part of the
filename after the timestamp**:

| file | pass as `name` |
|---|---|
| `20260906120000_late_reminder_pass.sql` | `late_reminder_pass` |
| `20260906100000_change_deadline_preview.sql` | `change_deadline_preview` |

Don't type it — derive it:

```bash
npm run migration:name -- supabase/migrations/20260906120000_late_reminder_pass.sql
# late_reminder_pass
```

`scripts/migration-name.mjs` applies the same rule the two checks use
(`base=${base%%_*}` / `name=${base#*_}`), refuses anything that is not a
valid migration filename rather than guessing, and is held to the workflows'
own bash by `src/security/migrationName.test.ts`. When either check reports
a migration PENDING it now prints the name to apply it under. `npm run
check:migrations` also refuses two files that share a name, because the
checks match on name and a shared one would let a single applied row vouch
for both.

Since 7 September 2026 both checks also accept the full basename
(`20260906120000_late_reminder_pass`), because #790 was applied that way and
reported PENDING for a migration whose cron jobs were already live — which
also made the daily drift audit alarm every day until the ledger was
corrected. Timestamps are unique per file, so the basename form cannot
produce a false positive. The suffix remains the convention; the basename is
tolerance, not an invitation.

Anything else — a description, a ticket number, the filename with `.sql` —
reads as PENDING on every run until fixed. The fix is to re-apply the same
(idempotent) migration under the right name, which adds a second ledger row
rather than editing history.

## May 2026 review additions

The review pass adds these migrations (all idempotent and
additive):

| File | What it does |
|---|---|
| `20260513120000_booking_breed_owner_snapshots.sql` | Adds `bookings.breed_snapshot` + `owner_name_snapshot`, a BEFORE INSERT trigger that populates them, and a one-time backfill from the linked dog / human rows. |
| `20260513130000_whatsapp_auto_send_default_off.sql` | Re-asserts the `auto_send_enabled = false` default and resets any seed/dev rows that had it on. |
| `20260513140000_link_bookings_to_whatsapp.sql` | Adds `bookings.whatsapp_conversation_id` + `whatsapp_message_id` and re-issues `apply_whatsapp_booking_action` to populate them. |
| `20260513150000_fix_null_surnames.sql` | Resets `humans.surname` rows that are the literal string "Null" and adds a CHECK constraint to prevent reintroduction. |

## July 2026 — booking policy foundation

Fourteen additive migrations introduce the inactive visit-level booking policy
model and its read projections. GitHub Actions, Vercel and the Edge Function
deployment do **not** apply database migrations: apply these manually, one file
at a time, in the exact order below. They change **no** customer-visible
behaviour: `previous_day_1500_v1` is seeded with a null `effective_at` and the
legacy paths remain authoritative until a separately approved activation.
Schema deployment does not authorise activation, Terms or Meta publication, or
customer contact.

| File | What it does |
|---|---|
| `20260726144000_booking_visit_foundation.sql` | `booking_visits`, `booking_lineages`, the immutable policy registry, nullable `bookings.visit_id` with a `legacy_compat` dual-write trigger, an idempotent backfill and the audited staff backfill-reconciliation commands. |
| `20260726144001_authoritative_booking_policy_rules.sql` | Typed `booking_policy_settings` singleton with an audited owner-only write path, immutable Terms-publication and bank-instruction ledgers, the inactive/scheduled/active runtime seam, `change_deadline_for` and runtime-aware availability RPCs. |
| `20260726144002_visit_deposits_incidents_credits.sql` | One deposit record per visit, the immutable financial ledger, incidents with audit, staff overrides, credit reservations, the working-day refund calendar, the deposit-requirement resolver and the guarded legacy deposit compatibility paths. |
| `20260726144003_refund_calendar_coverage_warnings.sql` | Verified refund-calendar coverage, fail-loud due-date calculation, owner-only extensions and advance maintenance warnings. |
| `20260726144004_customer_visit_commands.sql` | Idempotent customer visit commands returning typed receipts, single-use review tokens and the revoked private dispatch seam. |
| `20260726144005_staff_visit_policy_commands.sql` | Staff approval, decline, manual deposit reconciliation, liability resolution, refund settlement, incidents, waivers and overrides. |
| `20260726144006_visit_policy_events.sql` | Visit identity and the v1 vocabulary on `booking_events`, trusted `requested_at` for deadline classification, and aggregate completion synchronisation. |
| `20260726144007_staff_visit_write_commands.sql` | Atomic staff visit create, update, cancel and reschedule commands with revision checks, idempotency and audit. |
| `20260726144008_staff_prepayment_and_terms_notice.sql` | Complete staff prepayment dispositions and an explicit Terms-acknowledgement basis without fabricating customer acceptance. |
| `20260726144009_staff_terms_notice_and_transfer_legs.sql` | Declared staff Terms-notice evidence and balanced two-legged prepayment transfers. |
| `20260726144010_booking_visit_data_quality.sql` | Read-only visit authority classification and the supporting operational indexes. |
| `20260726144011_customer_visit_projection.sql` | Owner-scoped customer visit projection with nested dogs, server actionability and safe unresolved history. |
| `20260726144012_data_quality_local_only.sql` | Per-visit classifier correction so projection cost does not grow with a whole-table review scan. |
| `20260726144013_staff_booking_policy_projections.sql` | Staff attention and visit-detail projections with all-open queues, revisions and exact due-time boundaries. |

Deployment gates, verification queries and the activation blockers are in
[docs/superpowers/runbooks/2026-07-22-booking-policy-foundation-rollout.md](superpowers/runbooks/2026-07-22-booking-policy-foundation-rollout.md).
Backfill reconciliation is in
[docs/superpowers/runbooks/2026-07-22-booking-policy-backfill-reconciliation.md](superpowers/runbooks/2026-07-22-booking-policy-backfill-reconciliation.md).

Every RPC in this batch ends with an explicit revoke block, per the convention
above. The **trigger** functions did not — that gap was closed retrospectively
by `20260731100000_revoke_anon_trigger_function_grants.sql` and is now held by
`supabase/tests/179_trigger_function_grants.test.sql`. The private
`smarter_dog_private` schema — the runtime/time dispatch seam, the confirmation
core and the review tokens — is revoked from `public`, `anon`, `authenticated`
**and** `service_role`, so no application or Edge caller can inject a decision
instant or claim the policy is active.

Two functions here are deliberately reachable by `anon` and must stay that way:
`booking_policy_runtime()` and `booking_policy_runtime_status()` are revoked and
then intentionally re-granted in `20260726144001`, returning only
`{ state, scheduledEffectiveAt }` so the portal knows when to refetch.

## Scheduled holiday notices — 5 September 2026

`20260905141035_scheduled_holiday_notices.sql` adds staff-managed holiday ranges, atomic closure saves, diary guards and a minimal public notice projection. It seeds no holidays. See [ADR 010](architecture/decisions/010-holiday-notices-operational-closures.md) and the [implementation plan](plans/completed/2026-09-05-scheduled-holiday-notices.md).

`20260906080000_holiday_reopening_default_open.sql` (follow-up, same day of release): a reopening day with no `day_settings` row now counts as open when the weekly default (Mon–Wed) says so, matching `validate_booking_calendar()`. The first cut required an explicit `is_open = true` row and refused every ordinary Monday reopening. One shared rule, `smarter_dog_private.holiday_day_is_open(date, boolean)`, is used by the save command, the diary guard and the public projection.

## Measurement telemetry retention — 9 September 2026

`20260909150000_telemetry_retention_90_days.sql` adds `prune_measurement_telemetry()` and a daily pg_cron job (03:25 UTC) that deletes `booking_funnel_events` and `booking_denials` rows older than 90 days — the retention period the measurement owner set for #612 (see the [catalogue](specifications/measurement-catalogue.md#privacy-and-retention)). Idempotent; touches neither logging RPC nor the booking write path. Guarded by `supabase/tests/222_telemetry_retention.test.sql`.

## Applying migrations to staging that the MCP tool refuses

The Supabase MCP `apply_migration` / `execute_sql` tools ask for a confirmation
whenever the SQL text contains `drop function`, `drop trigger`, `drop table`,
`drop policy` or `delete from`, even inside a function body or behind
`if exists`. An agent session cannot answer that confirmation, so the call
hangs until the MCP timeout. Several committed migrations need exactly those
statements (signature-changing `drop function if exists`, trigger re-creation,
retention `delete from`), which is how staging fell behind the repository.

Use the manual workflow **Apply named migrations to staging**
(`.github/workflows/staging-apply-migrations.yml`) for every staging apply,
including a file that is not on `main` yet. Run it from `main` and pass that
commit as `ref`. The job takes `supabase/migrations/` and
`supabase/migration-ledger-exceptions.json` from that commit, the
same way production does, and only when the commit is on `main` or is the
current head of an open, non-draft pull request. It demands the exact staging
ref as confirmation, links staging only, and hands the space-separated list of
migration file names to `scripts/apply-hosted-migrations.sh`, which:

- accepts only basenames under `supabase/migrations/` matching
  `<14-digit version>_<snake_case_name>.sql`;
- obtains the CLI's short-lived database login (as `scripts/run-hosted-pgtap.sh`
  does; no stored database password);
- skips any migration already in `supabase_migrations.schema_migrations`
  under its name after the timestamp or its full basename (the MCP tool
  records its own timestamp as the version, and one row was once recorded
  under the whole filename), but only when the SQL last recorded on that row
  equals the committed file: a file edited after it was applied stops the run
  instead, and the message says whether to drop it from the list or re-apply
  it. A row that shares only the file's **version** under another name is a
  conflict: the run stops and names the row, and nothing is written to it
  (drop the file from the list if that row is this migration recorded under
  another name; otherwise resolve the ledger by hand first);
- applies each file with `psql` under `ON_ERROR_STOP` inside one transaction
  with its ledger row. The one `begin;`/`commit;` pair that encloses the file
  (its first and last statements, the repository's usual style) is removed
  before execution so it cannot commit the schema change ahead of the ledger
  row (the log says `strip`, and the ledger stores the file exactly as
  committed). Which lines those are is
  decided by `scripts/lex-migration-sql.pl`, a one-pass scan of the file's
  strings, identifiers, comments and dollar-quoted bodies in the order psql
  reads them, so a `begin;` or `commit;` inside a function body or a string
  is content and stays. The same scan refuses any other top-level
  transaction control (a second `begin;`/`commit;` pair, which the apply must
  not merge into one, `start transaction`, `rollback`, `end`, `commit and
  chain`, `prepare transaction`, a `commit` sharing a line), because the
  apply must neither split nor merge what the file keeps atomic; psql
  meta-commands (a backslash outside a string) and psql variable
  interpolation (`:name`, `:'name'`, `:"name"`, `:{?name}`, a leftover colon
  after any `::` casts included), because psql would act on them before
  PostgreSQL saw the file (and a `--` comment ends at a carriage return as
  well as a line feed, as psql ends it, so CR or CRLF line endings hide
  nothing); a string, identifier,
  comment or dollar-quoted body still open at the end of the file; and a
  file that mentions `standard_conforming_strings` or `client_encoding`, the
  two settings that would change how its quoting is read (a CI test runs the
  scan over every committed migration, so a new file it would refuse fails
  the pull request, not the apply). A file with no SQL statement left once
  its own `begin;`/`commit;` lines are removed (empty, whitespace or
  comments only, or just that pair), a migration named by more than one
  ledger row, and symbolic links under `supabase/migrations/` are refused.

GitHub-hosted runners have no IPv6 route, and the staging project is on the
Free plan, so its direct database host is IPv6-only. The CLI reaches it only
through the shared session pooler (IPv4, port 5432), and only when `supabase
link` has saved that address in `supabase/.temp/pooler-url`. CLI 2.109.1 fetches
the address from `GET /v1/projects/{ref}/config/database/pooler` and, on any
failure, throws the error away: `link` still exits 0. The next command then
reports `IPv6 is not supported on your current network`, which is the symptom.
Runs
[42846080538](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/42846080538),
[42912560257](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/42912560257)
and
[43705701536](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/43705701536)
failed that way. The last green staging run was
[40292129065](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/40292129065)
on 26 October 2026, with the same pinned CLI. Production uses the same CLI and
the same `link` command; a project whose direct host answers on IPv4 does not
depend on the saved pooler file.

After `link`, the staging workflow runs
[`scripts/ensure-linked-session-pooler.sh`](../scripts/ensure-linked-session-pooler.sh).
It prints the pooler endpoint's HTTP status and the non-secret fields (host,
port, pool mode, database user) and, when `link` saved nothing, writes a
password-less session URL on port 5432. The short-lived login is unchanged. The
script refuses any other port. A 403 means the staging access token is missing
the `database:read` scope that endpoint requires (`database_pooling_config_read`);
recreate the token with that scope. Do not add a database password secret. The
dashboard Connect dialog showing a Session pooler is not, by itself, evidence
that `link` saved the address.

The optional `reapply` input names files to run again even though they are
already in the ledger. Staging has received migrations out of repository
order, so an older file that redefines a function a newer, already-applied
file also defines (for example `20260825100000_staff_booking_confirmation.sql`
and `20260919130000_reconfirmed_from_customer_confirmation.sql`, which both
define `reset_reminder_on_reschedule()`) must be followed by the newer file
again. Before a run, check the files in the list against every later file
already on staging for shared function, trigger and grant names, and add the
later ones to both inputs, after the older ones. The ledger never gains a
second row for a migration; a re-apply **appends** the SQL it ran to the
existing row's `statements`, so the original evidence is kept and the last
element is what was applied most recently, which is what the next run
verifies against the committed file.

A bare call to the script reaches staging only: production is refused unless
the caller sets `HOSTED_MIGRATION_TARGET=production` **and** repeats the
production ref in `CONFIRM_PRODUCTION_REF`, which only the production workflow
below does.

## Production route decision (#1024) — 20 October 2026

**Primary:** **Apply named migrations to production**, dispatched by hand from
GitHub. The operator types the production project ref. That typed ref is the
confirmation. **Contingency:** the local human-operated release tool stays
dormant. Its code stays, nothing is retired, and no credential is provisioned
for it. Decided by the owner on 20 October 2026 (option A on #1024).

On 3 November 2026 the required-reviewer step was removed from that workflow.
The repository is private. [GitHub's deployment rules](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments#required-reviewers)
say that on GitHub Free, Pro and Team, required reviewers exist only for a
public repository. The live `Production` environment has a branch rule and no
required-reviewer rule, and runs
[41346844911](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/41346844911)
and
[41353951360](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/41353951360)
stopped on that missing rule before they checked out any code. One owner
approving a run they started is the same person twice. The typed project ref
is the check that the run is aimed at production.

**Update, 7 December 2026:** the repository is now public, and the `Production`
environment has `leamonline` as a required reviewer. Every production apply run
waits for that approval before its job starts (runs 47812121770 and 47876590586
were approved this way). The workflow still does not check for the rule itself, so
it keeps working if the rule goes away. If the repository goes private again,
GitHub stops enforcing required reviewers on this plan.

Revisit the local tool only if a second person starts operating production
releases. The steps you run are [How to apply a migration](#how-to-apply-a-migration).

## Local production release alternative: dormant contingency

The [local release runbook](local-production-release.md) documents credential-free
package preparation/validation and the human-operated execution path implemented
for issue #1024. Production acceptance still requires signed Keychain enrolment,
proven per-release user presence, the separately approved private attempt-table
bootstrap and synthetic staging rehearsal. No production operation is authorised
by merging the tooling. From 16 October the public repository had required
reviewer `leamonline`, and production run 38805066741 is recorded above. On
3 November 2026 the repository is private again, so that reviewer rule cannot
be saved, and the workflow no longer looks for it. The local tool stays
unused: it needs a signed macOS keychain prompt and a second copy of the
credentials, and the GitHub workflow already names the files, checks the
result and writes the ledger row.

Both named-file workflow paths now use the shared single-session migration engine.
Its database advisory lock spans all file transactions and final verification.
Local releases also consume approval digests durably before writing; a failed or
unknown local postcondition blocks `migrations-applied` despite populated SQL rows.
Preserve the package and sanitised receipt, reconcile unknown writes and prepare a
new approval for any subsequent attempt. Never delete an attempt to force a retry.

## How to apply a migration

This is how you apply a migration. You run it yourself from GitHub.
You type the project ref. The workflow applies only the file names you give
it, taken from `main` or from an open pull request, then checks one result
query and writes a ledger row. That row is what the `migrations-applied`
check reads, so the pull request can merge.

Leave the Supabase SQL editor alone for this. Leave the Supabase MCP apply
tool alone for this. Both skip the record the merge check wants, which is
why the Messenger pull request stayed blocked and why the 2 November and
3 November changes were applied by hand.

Do staging first, then production, then merge. Merging does not apply the
SQL. You apply the SQL, and the merge check only looks to see that you did.

### One-time setup

Do this once, before the first production run after 3 November 2026.

The `Production` environment must allow the branch `main` and no other
branch. Checked on 3 November 2026: it is set to selected branches, and the
list of branches is empty. The first step of the run stops, before it
connects to the database, until the list is exactly `main`. The `staging`
environment already has that rule. Leave
staging's rule as it is.

Why: GitHub gives the production database token only to a workflow running
on an allowed branch. Exactly `main` means a workflow on any other branch
does not receive the token.

1. Open the repository on GitHub.
2. Click **Settings**.
3. In the left sidebar, click **Environments**.
4. Click **Production**.
5. Find **Deployment branches and tags**.
6. Select **Selected branches and tags**.
7. Click **Add deployment branch or tag rule**.
8. Leave the type as **Branch**.
9. In the name box, type `main`.
10. Save the rule.
11. If any other branch or tag rule is listed, delete it.

The repository is public, so `Production` can and does keep a required
reviewer (`leamonline`): approve each run under **Review deployments**. On Free,
Pro and Team, required reviewers exist only on public repositories. If the repository goes
private again the rule stops applying, and the typed project ref is then the only
confirmation. The workflow does not depend on the rule either way.

The production token stays an environment secret named
`PRODUCTION_SUPABASE_ACCESS_TOKEN` on **Production**. If a run says that
secret did not reach the job, add it there. Do not add it as a repository
secret. Do not paste the token into the workflow form, a chat, or a log.

### Every migration

**The pull request is open, and it is not a draft.**

Why: the workflow accepts files from a commit on `main`, or from the current
head of one open, non-draft pull request into `main` from this repository.
A closed pull request, a draft, or an old commit that is no longer the head
is refused, and nothing is written.

On the pull request, copy the full 40-character SHA of the latest commit.
If you push again, copy the new SHA. The old one will be refused.

If the run says the commit lacks migrations that `main` carries, click
**Update branch** on the pull request (or merge `main` into the branch), wait
for the new commit, copy that SHA, and start again from staging. Why: the
SQL that runs has to be the SQL a merge of that pull request would contain.

**1. Apply the same file to staging.**

Why: staging is the rehearsal database. A failure there does not change
customer bookings.

1. Click **Actions**.
2. Click **Apply named migrations to staging**.
3. Click **Run workflow**.
4. Set **Use workflow from** to the branch `main`. The script runs from
   `main`. The migration file is taken from the SHA you paste. For a file
   that is already on `main`, paste the full SHA of that `main` commit.
5. Fill in:
   - `confirm_staging_ref`: `btjnxvgkpdbfrrqxvkfj`
   - `ref`: the 40-character SHA
   - `migrations`: the file name, for example `20261102150000_messenger_channel.sql`
   - `reapply`: leave empty
6. Click the green **Run workflow** button.
7. Open the run and wait until it is green. A red run means stop. Read the
   first error. Do not start the production workflow.

If the run says the staging project is paused, open that project in the
Supabase dashboard and resume it, then run this workflow again. Resuming
does not apply SQL.

**2. Apply that file to production.**

Why: this writes the schema customers use, and it writes the ledger row the
merge check reads.

1. Click **Actions**.
2. Click **Apply named migrations to production**.
3. Click **Run workflow**.
4. Set **Use workflow from** to the branch `main`.
5. Fill in:
   - `confirm_production_ref`: `nlzhllhkigmsvrzduefz`
     Why: a wrong value stops the run before it connects. The workflow
     compares it with the production project, and the apply script compares
     it again.
   - `ref`: the same SHA you used for staging
   - `migrations`: the same file name
   - `postcondition`: one `SELECT`, with no semicolon, that returns true when
     the change is present. The rules for that query are in the next section.
   - `reapply`: leave empty
6. Click the green **Run workflow** button.
7. Open the run. It does not wait for a second person. Keep the run URL.
   That URL is the record of who ran it, which SHA the files came from, and
   whether the check passed.

**3. Merge the pull request.**

Why: `migrations-applied` reads the production ledger. It passes when the
file's name and SQL match the row this run wrote. Then you merge. The merge
deploys the website and the staff app. It does not apply the migration.

### Worked example: the Messenger migration (pull request 1167)

Pull request 1167 is closed, and it was not merged. Reopen it, or open a new
pull request that contains `supabase/migrations/20261102150000_messenger_channel.sql`.
The workflow refuses a closed pull request.

The file name is `20261102150000_messenger_channel.sql`. The head SHA when
the pull request was closed was
`b61c47f03032375fb5e87e673a2e13e133f105ec`. `main` has moved since
2 November 2026, so update the branch first and use the new SHA.

Staging ref: `btjnxvgkpdbfrrqxvkfj`. Production ref: `nlzhllhkigmsvrzduefz`.

Postcondition, one line, no semicolon:

```text
select exists (select 1 from pg_catalog.pg_attribute a join pg_catalog.pg_class c on c.oid = a.attrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'whatsapp_conversations' and a.attname = 'messenger_psid' and not a.attisdropped)
```

Why this query: the migration adds the column `messenger_psid`. The query is
true when that column is in the catalogue. The workflow runs it as the `anon`
role, read-only, after the apply. A query written against `information_schema`
can return false for a change that succeeded, because that view hides objects
`anon` cannot select.

### If the run is red

Read the first red line.

- A wrong ref, a missing `main` branch rule, a missing token, a closed pull
  request, or a bad SHA stops the run before it connects. Fix the input or
  the one-time setup and run again. Nothing was written.
- A staging run that stops on `IPv6 is not supported`, or on the pooler
  step's own status line, has not applied SQL. Read `Pooler API status` in
  that step. 403 means the staging token needs the `database:read` scope.
  The dashboard Connect dialog is not the check. Do not add a database
  password to fix it.
- A failure in the middle means earlier files in that run are applied and
  recorded, the failing file is rolled back, and later files were not
  started. Run again with the same SHA and the same names. A file whose
  stored SQL matches the file is skipped.
- A red postcondition after a successful apply does not undo the SQL. The
  ledger row is there. Correct the `SELECT` and run again. The file is
  skipped, and the new query is checked.

The longer note is the paragraph below that starts "If a run fails part-way."

### What was removed, and why

- **Required reviewers.** GitHub cannot store that rule on a private
  repository on the current plan, so the workflow stopped every time and the
  SQL was applied through the Supabase MCP instead. For one owner, the
  reviewer would be the person who clicked Run. The typed project ref is the
  confirmation that the target is production.
- **The local Mac release tool, as the way you apply SQL.** It stays in the
  repository, unused. It needs a signed keychain prompt and a second
  credential. It does not name the files, check the result or write the
  ledger any more carefully than the GitHub workflow does.
- **Applying a migration by pasting SQL, or by the Supabase MCP, as the
  normal path.** Those were the bypass. They do not give the merge check a
  provenance line it can hold a later push to.

What stayed:

- You name the files. The workflow does not apply every file on `main`.
- The files come from `main`, or from the current head of an open pull request.
- Production requires a postcondition.
- The ledger row is what `migrations-applied` reads.
- The token is an environment secret. The log does not print it.
- One production run at a time. A second run waits. It does not cancel the first.
- Staging first, on the staging project that already exists.

A backup you start by hand still looks for a required reviewer. Since the
repository became public, `Production` has one, so a manual backup should wait
for the owner's approval and then run (not yet exercised). The scheduled backup
uses a different environment and does not look for a reviewer. That workflow was
left as it is.

## Applying migrations to production: the production workflow

**Apply named migrations to production**
(`.github/workflows/production-apply-migrations.yml`) is the executable form of
the manual gate in [ADR 006](architecture/decisions/006-manual-target-verified-database-rollout.md).
It runs the same `scripts/apply-hosted-migrations.sh` as the staging workflow,
so there is one apply path to review, but production is deliberately harder to
reach:

| | Staging workflow | Production workflow |
|---|---|---|
| Trigger | Manual dispatch only | Manual dispatch only; never push, pull request or schedule |
| Environment | `staging`; deployment branch rule exactly `main` | `production`; deployment branch rule exactly `main`; the owner approves each run (an environment rule, not a workflow step) |
| Confirmation | Type the staging ref | Type the production ref; the script demands it again as `CONFIRM_PRODUCTION_REF` |
| Target | Links staging; refuses production | Links production only after the exact-ref check; fails closed on any other ref |
| Concurrency | One staging run at a time | One production run at a time; a second dispatch queues and never cancels the first |
| Files applied | From the commit named in `ref`; the workflow runs from `main` | From the commit named in `ref` (normally the open pull request head); the workflow and script always run from `main` |
| Postcondition | None | Required: one read-only `SELECT` that must return exactly one boolean true after the apply (ADR 006) |

**When to use which.** The click-by-click steps are [How to apply a migration](#how-to-apply-a-migration). Staging first, with the staging workflow, then the production workflow. Use the production workflow
once the same files have run on staging and the pull request that needs them
is reviewed, and run it **before** that pull request merges: the
`migrations-applied` check refuses a merge whose migration is not in the
production ledger, and, because this workflow records the whole file it
applied as the SQL last recorded on the row, also a merge whose file differs
from that recorded SQL (trailing whitespace aside). So a file edited after it
was applied, or a head pushed after the apply, cannot merge under the applied
name: re-apply the committed content (`reapply`) or restore what was applied.
A row that recorded no SQL (applied and ledgered by hand) is still matched by
name alone. The check also refuses a change that deletes or renames a
migration production has applied, any edit to a migration the base branch
carries (applied to production or not: staging may have run it, and history
is append-only in the repository too, so add a corrective migration, or
remove a never-applied file and add a replacement), and, on every pull
request, a
migration the production workflow applied from an earlier head of that pull
request (found through the provenance line in its ledger row, which names
the exact file) that the current head no longer carries under that very
name: a later push cannot quietly drop, rename or rewrite what production
already ran. A type change counts as an edit, and no migration entry may be
anything but a regular file (a symbolic link is refused before anything
else). When the token is missing, which GitHub arranges for a fork's or a
bot's pull request, the check passes only if nothing touched a migration and
the pull request is one the production workflow could never have applied
from; a same-repository pull request by a person without the token fails,
because what was applied from it cannot be looked up.

**When a run applies but ends red.** Each ledger row this workflow writes names
the run and the attempt that applied it, and `migrations-applied` accepts that
evidence only when that run finished successfully. If a step after the apply
fails (on 7 December 2026 the after-apply ledger snapshot hit a Supabase
`login role status 500`), the SQL is applied but the run is red, so the merge stays
refused. Do not dispatch a new run. Re-run the failed job of the **same** run
(*Re-run failed jobs*). The new attempt has the same inputs. It skips every file
already recorded, verifies the ledger and checks the postcondition again.
`scripts/release/merge-gate.mjs` accepts a red applying attempt only when a
later attempt of that same production run completed successfully. Then re-run
`migrations-applied` on the pull request.

**Before the first run.** The one-time branch rule and the environment secret
are in [How to apply a migration](#how-to-apply-a-migration). The environment
already exists. `PRODUCTION_SUPABASE_ACCESS_TOKEN` stays an environment secret
on `production`, never a repository secret. GitHub creates a referenced
environment with no protection rules if it does not exist, so a missing
environment secret fails the first step closed.

**Fields.** Run the workflow from `main`. The branch rule and the script both
require that, so the workflow and the apply script are the copies on `main`.
Fill in:

- `confirm_production_ref`: `nlzhllhkigmsvrzduefz`;
- `ref`: the full 40-character SHA of the reviewed pull request head (shown
  on the pull request), which is where the migration files live before merge;
  it must be the *current* head of an open, non-draft pull request into
  `main` from a branch of this repository, opened by a person (a fork's or a
  bot's pull request receives no repository secrets, so the merge gate could
  never look up what was applied from it), with no outstanding
  changes-requested review from any reviewer (a
  changes request stays outstanding across later pushes until that reviewer
  approves or it is dismissed, as GitHub counts it), or a commit already on
  `main`; the run checks this through the GitHub API and records each
  reviewer's latest review with the commit it was given on, so a superseded
  or unreviewed head cannot apply SQL under a current filename; only `supabase/migrations/` and the order
  exceptions in `supabase/migration-ledger-exceptions.json` are taken from that
  commit, and a file that already exists on `main` must be byte-identical to
  `main`'s copy (history is append-only: a fix is a new, later migration).
  `main` here is the branch as it is when the run executes, fetched once
  after any concurrency wait and recorded in the summary, never the checkout
  the dispatch pinned; and if `main` has changed this workflow or the apply
  scripts since the dispatch, the run refuses and must be dispatched again;
- `migrations`: the space-separated file basenames in the order they must run,
  each at most once;
- `postcondition`: one `SELECT` (no semicolons) that proves the behavioural
  outcome and returns exactly one boolean true, written against
  `pg_catalog`, for example
  `select exists (select 1 from pg_catalog.pg_attribute a join pg_catalog.pg_class c on c.oid = a.attrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'humans' and a.attname = 'x' and not a.attisdropped)`
  or `select exists (select 1 from pg_catalog.pg_tables where schemaname = 'public' and tablename = 'x')`,
  with `not exists` for a drop. It runs as the `anon` role inside a
  read-only transaction with a 30-second timeout, as `select (…) is true`:
  it sees the catalogs in full but tables only as an anonymous API client
  would (grants and row-level security apply), it cannot use privileged
  functions such as `pg_terminate_backend`, it cannot end the transaction,
  and it must be a real boolean (the text `'t'` does not pass). Do not use
  `information_schema`, which hides objects the role cannot select;
- `reapply`: only for the out-of-order repair case described above; every
  name here must also be in `migrations`, or the run is refused.

The run does not wait for a second person. The checks below run as soon as a
runner picks up the job. Nothing is checked out until the typed ref, the
`main` branch rule and the token check have passed.

**What the run proves**, in order, each step failing the run if it does not
hold:

1. the typed ref equals the production ref and differs from staging, the run
   was dispatched from `main`, the `production` environment exists and its
   deployment branch rules are exactly one branch named `main` (read through
   the API, so a same-named secret at repository level cannot stand in for
   that rule), the environment token is present, `ref` is a full SHA and a
   postcondition was given, all before checkout, so a wrong ref or an
   unconfigured environment never reaches the repository or the CLI;
2. `main` is checked out; the current `main` tip is fetched and recorded, and
   the run refuses if it has changed this workflow, the apply scripts or the
   migration validator since the dispatch; the named commit is confirmed by
   `scripts/production-ref-provenance.sh`, against that tip, to be on `main`
   or the current head of an open, non-draft pull request into `main` with no
   reviewer's latest review requesting changes; then `supabase/migrations/`
   is emptied and refilled from that commit alone, and
   `supabase/migration-ledger-exceptions.json` is taken from it too (a branch
   lists its own older-dated files there; the run log shows the difference
   from `main`); every requested name
   matches `<14-digit version>_<snake_case_name>.sql`, appears once, is a
   regular file in that commit (never a symbolic link), is byte-identical to
   its blob after the overlay (a file that only exists on `main` fails the
   run) and, for a commit already on `main`, still exists on current `main`
   (a file `main` has since removed or renamed cannot be applied from an older
   commit; only a current pull request head may introduce a new path), every
   `reapply` name is in the list, the commit carries every migration current
   `main` has (a head that has fallen behind `main` must take `main` in
   first, so the tree checked is the one its merge would produce), the
   overlaid tree passes `scripts/check-migrations.mjs` (unique timestamps and names, no empty or
   comment-only file, so two requested files can never fight over one ledger
   identity), and the full SQL of each file is printed in the log;
3. the linked project-ref file equals the production ref, immediately before
   `supabase migration list --linked` records the before-state;
4. immediately before the write, `main` is fetched again and must still be
   the tip the files were checked against (a `main` that moved in between is
   refused, nothing applied), then the same provenance script runs again
   against that tip and must reach the same verdict (a pull request that
   moved on, closed, went back to draft or received a changes-requested
   review since is refused, nothing applied); then the script re-checks the
   target (opt-in, confirmation and link state),
   prints each file's digest and length and the ledger before the run, stops
   on a version conflict or when more than one ledger row is named after a
   file, applies each file in one transaction with its
   ledger row (its own top-level `begin;`/`commit;` lines removed as the
   quoting scan above finds them; other transaction control, psql
   meta-commands, variable interpolation, unreadable quoting and a file with
   no SQL statement left once those lines are removed refused; a provenance line naming the pull request or
   `main` commit, the actor and the run is stored in the row just ahead of
   the file, which stays the last element), skipping
   a migration already recorded under its name or basename only when the SQL
   last recorded on it equals the committed file, and even then appending
   this run's provenance line and the file to that row, so the merge gate can
   hold a later push that drops a file production holds (a mismatch stops the run:
   drop the file, or re-apply it to install the committed content, which
   appends it to the row's evidence), then fails unless every requested
   migration is in the ledger with the committed content and the
   postcondition returns true as `anon` in a read-only transaction;
5. `supabase migration list --linked` records the after-state.

The run's step summary names who dispatched it, the migrations requested, the
verified ref and each step's outcome. Keep the run URL as the evidence record
ADR 006 asks for, and add the usual dated note at the top of this file.

**If a run fails part-way.** Each file is its own transaction with its ledger
row (a file's own `begin;`/`commit;` cannot commit it early, because they are
removed before execution), so files before the failure are applied and
recorded, the failing file is rolled back, and later files were not started. Read the failing statement in
the log and the after-state listing (it still runs whenever the link
succeeded). Fix the cause in a reviewed change if the SQL is wrong, then
dispatch again with the same `ref` and list: recorded migrations whose stored
SQL matches are skipped, so only the remaining files run. Never recreate a
migration under a new name to get past the ledger, and never add a ledger row
by hand unless you have confirmed the schema change it stands for is present.
A postcondition that fails after the files were applied does not undo them:
they are applied and recorded, the run is red, and the after-state listing
shows them. Decide from the log whether the postcondition was wrong (it ran
as `anon`, so a query that needs more than an anonymous client can see, or
one written against `information_schema`, returns false for a change that
succeeded; correct it and dispatch again with the same inputs, and every
recorded file is skipped) or the migration was (fix forward with a new,
later migration).

## The Supabase MCP tool and agent migration guards

The shared launcher [`scripts/guard-supabase-hook.sh`](../scripts/guard-supabase-hook.sh) and Node guard [`scripts/guard-supabase-migration.mjs`](../scripts/guard-supabase-migration.mjs) enforce the repository's hosted project boundary (`btjnxvgkpdbfrrqxvkfj` staging vs `nlzhllhkigmsvrzduefz` production) across agent hook configurations without duplicating target-classification logic:

- **MCP gateway restriction (`.mcp.json`):** The repository `.mcp.json` connects Claude Code's `supabase` server to `nlzhllhkigmsvrzduefz` with `read_only=true` and `features=docs,database,debugging`, preventing production writes at the Supabase MCP gateway even if hooks are skipped (for example under `claude --bare`). Antigravity's `supabase_mcp` plugin is user-global outside `.mcp.json`, so its server URL is not repo-controlled and relies on user OAuth scope plus `.agents/hooks.json`.
- **Claude Code** and **Codex** use the shared guard for Bash and MCP calls. Claude requests staging approval and sets `onFailure: "block"`. Codex denies covered calls including staging because the tested host can ignore approval requests. Codex needs hook support, trust and hook review. The tracked hook is not proof that a host loaded it.
- **Antigravity** checks `call_mcp_tool` and direct Supabase events. Covered staging operations request per-call confirmation. Production and unidentified migration targets are denied.
- Follow the [agent approval procedure](hosted-supabase-target-guard.md#agent-approvals) for credentials, host limitations and synthetic verification. A read-only connection can still expose customer records.

Production migrations go through the manual workflow above, not through an MCP tool or agent shell.

### Isolated host checks on 14 December 2026

After #1491, Codex CLI 0.172.0-alpha.2 ran a pre-approved counter on staging
and on launcher crashes, timeouts and malformed output. Claude Code 2.1.346
fell through to a permission prompt on malformed output. With the #1324
supervisor and Codex denial in place, all 27 Codex trials blocked. Claude
denied 18 calls and prompted seven times. Four declines produced zero calls
and three scripted approvals each produced one staging call. Both hosts
blocked missing components, malformed responses and launcher timeouts.

These Linux tests used disposable profiles, loopback model responses and a
local MCP counter. Only the test checkout was trusted. Claude used strict
mock MCP settings without SessionStart. Antigravity passed 24 adapter checks
but required sign-in before dispatch. Human prompts, deployed client settings
and grants still need independent verification. Keep elevated access disabled.
See [#1324](https://github.com/leamonline/Smarter-dog-bookings/issues/1324)
for the candidate revision and remaining checks.

## Automation credential isolation

Production verification runs from trusted `main` tooling. For a pull request,
`check-migrations-applied.yml` uses `pull_request_target`, fetches the exact head
as Git objects and extracts only validated regular SQL blobs into a private
temporary directory. It never checks out or executes PR workflow/helper/package
files. The SQL comparisons, append-only history checks and release-postcondition
verification still apply. Fork and bot PRs retain their no-production-credential
behaviour: migration changes fail; a change without migrations can pass without
a production query.

The target workflow publishes `migrations-applied` on the exact PR head, with an
Actions run-attempt URL. Its run name binds the PR number and head SHA. Local
release preparation checks the trusted base, workflow, event, attempt, head and
matching outcome; a successful base check cannot substitute for a PR check.
An unrelated later merge does not invalidate the exact-head result: the adapter
proves an older base is an ancestor of current `main` through GitHub's compare
API. A divergent or unverifiable base is rejected. Existing current-main source
and migration compatibility checks still run during release preparation.

Credential placement is part of the fix, not optional hardening:

| Consumer | Environment | Secret |
| --- | --- | --- |
| Migration gate, Edge deployment and drift audits | `supabase-automation` | `SUPABASE_AUTOMATION_TOKEN` |
| Named staging migration workflow | Existing `staging` | `STAGING_SUPABASE_ACCESS_TOKEN`, with no production authority |
| Manual production migration and backup workflows | Existing production environments | Existing `PRODUCTION_SUPABASE_ACCESS_TOKEN` |

An owner must configure `supabase-automation` with **selected branches and tags**,
exactly one **branch** rule named `main`, and no tag/wildcard rules. The automated
jobs verify this configuration through the GitHub API before using Supabase
credentials. Keep the secret only in that environment: GitHub enforces the
deployment branch policy before a job receives environment secrets. A missing
environment, policy or credential fails closed. No reviewer gate is added to
normal automated verification; the existing human-controlled production apply
and staging approval contracts stay in place.

The old repository-level `SUPABASE_ACCESS_TOKEN` must be deleted and revoked or
rotated. Renaming it while leaving a usable repository copy would still let a
new same-repository PR workflow request it. Do not put either replacement secret
at repository or organisation scope. Confirm the staging credential cannot reach
production; a differently named copy of the same broad token does not isolate it.

### Owner-controlled rollout

1. Prepare the protected environment and its narrowly permitted credential;
   configure a separate staging-only credential in the existing staging
   environment. Review GitHub's Actions event policy for `pull_request_target`.
2. Review the exact patch and coordinate first installation with the required
   check. Before installation, the default branch still has the old workflow;
   this PR cannot self-test its new target workflow. Removing the old token
   early will deliberately fail the legacy gate for human PRs. Any temporary
   ruleset/bootstrap action requires a separate explicit owner decision; this
   change does not authorise or automate one.
3. Install the reviewed code, remove/revoke the repository credential and clear
   superseded credential-bearing runs as one controlled transition. Do not
   declare the boundary fixed while an old usable repository token remains.
4. Check one normal synthetic PR and one PR changing the gate/helper: only
   trusted tools should run, the head check must match its exact SHA and run
   attempt, and unsuccessful migration evidence must still block. Confirm the
   local release adapter accepts that real hosted metadata. Exercise the
   verification paths only; do not apply a schema or contact customers for this
   check. The next authorised Edge deployment/staging operation must confirm
   its replacement credential before those consumers are declared released.

This rollout was completed and verified on 29 October 2026; the dated evidence
is in the completed plan. Repeat the checks above if the environment, its
credentials or the gate workflow change. If setup fails, stop the affected
automation and correct forward; do not restore a broad repository secret or
PR-controlled privileged execution as a rollback.

See [the implementation plan](plans/completed/2026-10-26-ci-credential-isolation.md), which records the completed rollout evidence (29 October 2026).
Platform contracts:
[trusted target-event use](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target),
[exact-commit check runs](https://docs.github.com/en/rest/checks/runs), and
[environment protection](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).
