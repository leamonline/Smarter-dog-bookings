# iPhone app API contract

**Status:** Active
**Authority:** What the native iPhone app may call. The website and the staff
dashboard keep their current behaviour. This page describes the live backend
the app should use, plus the push groundwork added for it.
**Last verified:** 1 December 2026 against the booking app and
`supabase/functions/`.

The iPhone app in [`ios/`](../ios/README.md) signs customers and staff in.
Booking, dogs, contacts and push registration are the screens that come next.
This contract is that list. Do not invent a second booking API.

Two roles, one app:

- **Customer** — phone number, then a password or a texted code. A new person
  goes through Join the Pack and waits for staff to approve them.
- **Staff** — email and password. A row in `staff_profiles` with role `owner`
  or `staff`. The database function `is_staff()` is the check that matters.

Use the publishable Supabase key only. Never put the service-role key in the app.

## Auth

The website uses two Supabase clients so a staff session and a customer session
do not overwrite each other. The iPhone app should keep one signed-in role at
a time (sign out before switching). Both roles are ordinary Supabase Auth users.
Being signed in is not enough to be staff: `is_staff()` is true only when
`staff_profiles` has a row for that user.

### Customer

1. `POST /functions/v1/customer-phone-on-file` with `{ phone }`. The reply is
   only `{ on_file, has_password }`. It is rate-limited. It does not send a text.
2. Password, when `has_password` is true: `auth.signInWithPassword({ phone, password })`,
   with the same Turnstile captcha token the website sends. The app shows the
   check before the password is sent. A build without the public site key
   refuses to sign in rather than skipping the check.
3. First login or forgotten password: `auth.signInWithOtp({ phone })`, then
   `auth.verifyOtp({ phone, token, type: "sms" })`. Supabase sends the code
   (Twilio). The app does not call Twilio itself.
4. After a successful sign-in, call `link_customer_to_human`. It looks the person
   up from the phone on the Auth user, sets `humans.customer_user_id`, and
   returns the customer-safe record. It does not trust a phone number in the
   request.
5. No human record yet: `create_pending_customer`, then Join the Pack via
   `submit_customer_signup`. Staff approve with `approve_customer_signup` or
   reject with `reject_customer_signup`. Until `approved_at` is set, the app
   shows the waiting screen and does not open booking. For a dog registered as
   Cross Breed, supply at least two distinct catalogue breeds in `parents`, or
   a JPEG data URL in `signup_photo` and an estimated `size` of `small`,
   `medium` or `large`. Staff confirm the booking size during review.
6. Setting or replacing a password is `auth.updateUser({ password })` on the
   signed-in session.

### Staff

1. `auth.signInWithPassword({ email, password })` on the staff Auth flow.
2. Read `staff_profiles` for that user. No row means they are not staff, even
   if the password was correct.
3. `role` is `owner` or `staff`. Owner-only actions (inviting staff) check the
   role again on the server.

## Customer screens

After a lost or incomplete create reply, BookGroomView offers a read-only appointment check.
The model reads the customer's bookings for that date under RLS and verifies the
[complete appointment](product/user-flows.md#new-booking-recovery) before showing a receipt.
Closing the screen ends the in-memory check. The booking switch still controls creation.

Reads of the customer's own dogs and bookings are normal table reads. Row Level
Security hides everyone else's rows. Writes that create or change a booking go
through the RPCs below. Do not insert into `bookings` from the app.

| Screen | Call | Notes |
|---|---|---|
| Sign in | `customer-phone-on-file`, Auth password or SMS OTP, `link_customer_to_human` | See Auth above |
| Join the Pack | `create_pending_customer`, `submit_customer_signup` | New customers wait for approval |
| Finish profile | `complete_customer_profile` | Name, address and the rest of the record |
| My details | `update_customer_contact_details` | Includes the WhatsApp / SMS preference (`humans.whatsapp`) |
| My dogs | read `dogs`; `create_customer_dog`, `update_customer_dog` | Size is staff-confirmed. The app does not set the size the capacity engine trusts |
| Dog photo | `set_customer_dog_photo` and the private `dog-photos` bucket | One folder per dog |
| People who can drop off or collect | `list_customer_trusted_contacts`, `save_customer_trusted_contact`, `remove_customer_trusted_contact`, `list_customer_trusted_humans` | Customer-added people are not customer records and are not messaged |
| Home / upcoming grooms | read `bookings` (and `dogs`) for this human | RLS. About 180 days back, then older pages, matching the website |
| Pick a day and time | `get_open_days`, `get_slot_occupancy`, `get_occupancy_range`, `get_blocked_seats`, `get_immediate_slots`, `current_customer_booking_rules` | Same-day slots only when staff have flagged them, and only until 30 minutes before |
| May this customer book in the app | `customer_app_booking_enabled()` returns boolean | The server-side switch (migration `20261214090000`). Off by default; the owner sets `app_booking_access.mode` to `off`, `named` (customers in `app_booking_testers`) or `everyone`. It decides only whether the confirm step shows. It is not a booking gate, so the RPC below and its database gates stay the authority |
| Confirm a booking | `create_customer_booking_group` | The only customer insert. 1–4 dogs. The database takes the dog's size and runs the calendar, capacity and pregnancy gates. Any `payment` in the payload is ignored and stored as `Due at Pick-up` |
| Cancel | `cancel_customer_booking` | The customer sends the booking id and a reason. The database decides the group and the policy |
| Reschedule | `reschedule_customer_booking` | Booked and Reconfirmed, inside the normal window. `SDC02` is too late (under 24 hours), `SDC03` is a status that cannot move, and a staff-override visit, including a Reconfirmed one, returns `SDR01` |
| Confirm a reminder | `confirm_customer_booking(p_booking_id uuid)` returns text | Agreed, not deployed yet. One booking id confirms its whole visit: every Booked dog in that visit, dated London today or later, becomes Reconfirmed and `reminder_confirmed_at` is set. Already Reconfirmed returns `Reconfirmed` and changes nothing except bringing along any Booked dog of the same visit. A past Booked row, or any other status, is `SDK01` (`booking_not_confirmable`). Missing or not this customer's is `SDK02` (`booking_not_found_or_not_yours`). See [Reminder confirm](#reminder-confirm) |
| Ask to move a booking the rules would block | `request_customer_override_reschedule` | Booked and Reconfirmed staff-override visits, to a date from London today. Staff approve or deny with `decide_customer_override_reschedule_request`, which accepts the same two statuses and refuses to approve a date that has passed (`22023`). Confirming the visit after asking does not stop approval. The request itself does not move the booking |
| Why a slot was refused | `log_booking_denial` | Optional telemetry. The gate's `DETAIL` code is the reason |
| Push registration | `POST /functions/v1/register-device-token` | See [Push](#push) |
| Pay the £10 deposit | `POST /functions/v1/square-deposit-charge` | Body `{ bookingId, sourceId }`. Switched off server-side until `IOS_DEPOSITS_ENABLED=true`. See [ios-deposits.md](ios-deposits.md) |

The visit-policy RPCs (`cancel_customer_booking_visit`, `list_customer_booking_visits`, and the other `*_booking_visit` commands) exist in the database and are **not switched on**. The app must not call them.

## Staff screens

Staff read and, today, write the salon tables directly under RLS (`is_staff()`).
Wrapping those writes in RPCs is a later change. The app should call the same
tables and RPCs the website uses, not a private shortcut.

**Built in the app so far** ([iPhone staff plan](plans/active/2026-11-23-iphone-staff.md)):
Today, Phase S2 status moves (issue #1327), Phase S3 check-out with payment (PR #1336), and Phase S4 native staff push opt-in/routing. It reads `bookings` for one London date with an
embedded `notification_log(trigger_type,status,sent_at,created_at,human_id)` (the last two decide a live failed reminder, as on the website), the `dogs` (`custom_price`), `humans` (`id,name,surname,phone`) and `salon_config` (`pricing`), and that date's `day_settings`. Status moves (`Reconfirmed`, `Check in`, `Mark ready`, `Confirm booking`, `Unconfirm booking`, `Didn't show`, `They turned up`, plus one-tap Undo) and S3 check-out (`Cash`/`Card` + `Completed`, guarded by `staff_revision`) update only the changed columns on `bookings` under staff RLS (`is_staff()`), and subscribe to `bookings` Realtime updates. After `Mark ready`, staff can opt in to send `ready_for_collection_v2` via `whatsapp-send` or `ready_for_collection_sms` via `sms-send` after loading owner and `human_trusted_contacts` cards. **Diary** ([diary plan](plans/active/2026-12-15-iphone-staff-diary.md), phase D1) reads the same columns for a whole Monday-to-Sunday week (`booking_date` and `setting_date` between the Monday and the Sunday), plus `day_settings.overrides`, `extra_slots` and `closures` to lay out each slot's seats the way the website does; its appointment sheet runs exactly the Today moves above. It writes nothing of its own. **More** offers notification opt-in (`register-device-token` with `role = 'staff'`, set to `notifications_enabled: false` on Sign out) and links out to the staff website for every other row below.

| Screen | Call | Notes |
|---|---|---|
| Sign in | Auth email + password, then `staff_profiles` | `is_staff()` on anything sensitive |
| Today | read `bookings`, `dogs`, `humans`, `day_settings` for the London date | Status changes are updates to `bookings`. Legal moves are the same set the website uses |
| Daily receipts | `staff_checkout_receipts(p_start, p_end)` | Staff only. Pass the same London date for each argument. Includes payments for appointments on other days |
| Staff Terminal reviews | `staff_terminal_exceptions`, `resolve_terminal_exception` | Staff only. Open cases across dates, receipt history for a booking and an explicit, recorded decision |
| Card on the counter Terminal | `POST /functions/v1/square-terminal` | Body `{ action: config | open }`, `{ action: find, bookingId }`, `{ action: start, bookingId, amountPence }`, `{ action: status | cancel | checked, checkoutId }`. Staff JWT. The server settles an exact verified payment. A discrepancy needs review. Switched off until `SQUARE_TERMINAL_ENABLED=true`; sandbox unless `SQUARE_ENVIRONMENT=production`. See [square-terminal.md](square-terminal.md) |
| Diary | read `bookings`, `dogs`, `humans`, `day_settings`, `salon_config` for one Monday-to-Sunday week | Read only, apart from the Today moves in its appointment sheet. Seat layout is the website's `getSeatStatesForSlot`; the database stays the authority |
| Bookings calendar | `bookings`, `day_settings`, `get_open_days`, `get_slot_occupancy`, `get_blocked_seats` | Extra slots live on `day_settings.extra_slots`. Closures are written with the seat blocks in one update |
| New booking | `create_staff_booking_group` where the website uses it; some staff saves still insert `bookings` directly | Do not add a third write path |
| Customers and dogs | `humans`, `dogs`; directory search `search_humans_directory`, `search_dogs_directory` | Merge is `merge_humans` |
| Inbox | `whatsapp_conversations`, `whatsapp_messages`; send with `whatsapp-send` and `sms-send` | Staff JWT. Opt-out is per phone number |
| Reminders | `notify-booking-reminder` (one booking, or the cron), `reminder-send` (the modal) | See [Push](#push). The modal's WhatsApp / SMS / email buttons are unchanged while push is off |
| Reports | More opens the staff website | Today shows one day of receipts. Use the website to review the weekly cash-up |
| Settings | `salon_config`, `day_settings`, holidays RPCs (`get_staff_holidays`, `save_salon_holiday`) | Owner-only where the website is owner-only |
| Invite a colleague | `staff-invite` | Owners only |
| Signup queue | `approve_customer_signup`, `reject_customer_signup` | Join the Pack |
| Push registration | `register-device-token` | Same function as customers. The stored role will be `staff` |

### Staff checkout and dated receipts

The #1638 client requires the [receipt migration](../supabase/migrations/20261229203000_staff_checkout_receipts.sql) before rollout. This is a repository contract, with no claim about hosted installation.

1. Today and Diary read the appointment price, recorded deposit and outstanding balance. For a £60 visit with a £15 deposit, the cash and card buttons offer £45. An edited amount changes the sum taken. A booking marked `Deposit Paid` without a usable amount needs a staff check on the website before payment.
2. A manual checkout saves the amount actually taken in `paid_amount` in pounds alongside `payment_method`, `payment` and `status`, guarded by `staff_revision`. The database supplies `paid_at`. The Terminal receives 4,500 pence for the same example and the server settles the payment. A deposit covering the full price leaves only the handover action. Handover and its undo omit payment fields.
3. Collected lists completed visits by appointment date, including unpaid ones. It shows the current calculated price separately from the recorded deposit and balance payment. Missing evidence stays unknown. The appointment record uses `deposit_method`, `deposit_received_at`, `payment_method` and `paid_at` where available. A timestamp alone cannot establish a deposit.
4. Today reads daily takings independently of the diary, including days with no appointments. The RPC returns `bookingId`, `day`, `kind` (deposit, balance or Terminal), `amount` in pounds, `method` and `evidence`. The app totals dated `recorded` and `verified` entries by method, including a separate bucket for an unknown method. It shows a count of excluded items needing review. A missing or failed receipt read shows **Unavailable** and keeps the appointment list. Payment and undo refresh the receipts.

### Staff Terminal discrepancies

The [Terminal review migration](../supabase/migrations/20261229235000_terminal_exception_review.sql) and compatible `square-terminal` handler are required before releasing this client. This does not enable automatic Terminal payments.

1. Today reads unresolved cases across all appointment dates, including completed visits. Today and Diary both ask for the full booking history with `p_booking_id`. A failed check, uncertain attempt or verified exception prevents another tender. A checked timeout can still become a verified payment.
2. For a £47 request, £47 can settle automatically. A £46 or £48 result shows both amounts. After checking the receipt, staff enter a note and explicitly confirm `accepted_actual` to accept the amount taken. For a late card following cash, the urgent case shows both receipts. Staff record `reconciled` after resolving the difference. Neither action charges or refunds money.
3. The phone submits the checkout ID, outcome and reason. The server records the signed-in reviewer and time. A lost response causes a fresh read. The appointment history retains the decision. A `terminal` receipt in daily takings is a verified card amount in pounds, counted once per `checkoutId` on the original London receipt date. The original cash receipt remains separate. Requested amounts are never additional receipts.

## Row Level Security

- A customer sees their own `humans` row (`customer_user_id = auth.uid()`), their dogs, and bookings for those dogs. Another customer's rows do not come back. They are not an error; they are invisible.
- A customer cannot insert a booking. `create_customer_booking_group` is `SECURITY DEFINER` and is the write. The three `BEFORE INSERT` gates (calendar, capacity, pregnancy) still run, and each bypasses only for `is_staff()`.
- Staff (`is_staff()`) can read the salon tables the dashboard reads.
- `device_tokens`: the signed-in user can select, insert, update and delete **only their own** rows. The `role` column has to match `is_staff()` (`customer` or `staff`). Anonymous users have no grant. The service role, used by the two new edge functions, bypasses RLS.
- `notification_log`: staff can read it. Customers do not. A reminder that went by push is `channel = 'apns'`.
- Anon still has no access to customer data. `customer-phone-on-file` is the deliberate public exception, and it returns two booleans.

## Push

This is dark-launched. `IOS_PUSH_ENABLED` defaults **off**. Until that secret is
the word `true` (or `1`, `yes`, or `on`), reminders stay on WhatsApp, then SMS,
then email. Registering a token is allowed before the switch is on, so a
TestFlight build can save a token without any customer being pushed.

### Register

`POST /functions/v1/register-device-token`

Header: `Authorization: Bearer <the signed-in user's access token>`

```json
{
  "apns_token": "64 or more hex characters",
  "environment": "sandbox",
  "bundle_id": "uk.co.smarterdog.app",
  "notifications_enabled": true
}
```

- `environment` is `sandbox` for a development build and `production` for TestFlight and the App Store.
- `bundle_id` must match the app. Today that is `uk.co.smarterdog.app`. If `APNS_BUNDLE_ID` is set on the server, a different bundle is refused.
- The body cannot choose the user or the role. The user is the JWT. The role is `staff` when `is_staff()` is true, otherwise `customer`.
- The same token registered again refreshes `last_seen_at`. If someone else signs in on that phone, the token moves to them.
- `notifications_enabled: false` keeps the row but stops reminders using it.

The table is `device_tokens`: user id, role, APNs token, environment, bundle id, `last_seen_at`, `notifications_enabled`, `created_at`, `updated_at`.

### Reminder confirm

The customer app accepts one action on a reminder. The names are fixed. The RPC is not in the database yet, so a Release build does not register the category.

- `aps.category` is `BOOKING_REMINDER`, present only when the reminder covers a single visit.
- `booking_id` is a uuid string at the top level of the payload, not inside `aps`. A missing or invalid id is ignored.
- The action identifier is `CONFIRM_BOOKING`, registered with `.authenticationRequired`, so the signed-in session is available without opening the app.
- The app calls `confirm_customer_booking` and expects the text status back. It confirms every booked dog in that visit, not only the one the push named. Calling it again when the booking is already `Reconfirmed` is a success.
- `SDK01` means the booking is not `Booked` or `Reconfirmed`, or is a `Booked` booking dated before today in London (a visit that has already happened is never advanced, matching the WhatsApp Confirm path). `SDK02` means it is not the caller's booking. Either one, or any other failure, posts a local notification: "Couldn't confirm, open the app". A success stays quiet.

### When a reminder uses push

Only reminders (`notify-booking-reminder` and a staff WhatsApp send through
`reminder-send`). Confirmations, cancellations and collection notices are not
pushed by this change.

An app user gets a push **instead of WhatsApp** when all of these are true:

1. `IOS_PUSH_ENABLED` is on.
2. Their human record's `customer_user_id` has a `device_tokens` row.
3. `notifications_enabled` is true.
4. `last_seen_at` is not older than 14 days. Exactly 14 days still counts.

Otherwise the reminder uses the existing order: WhatsApp, then SMS, then email.

If Apple says the token is dead (`Unregistered`, `BadDeviceToken`, or
`DeviceTokenNotForTopic`), that row is deleted. The nightly reminder then uses
WhatsApp, then SMS, then email. A definite refusal that is not the phone's
fault (a rejected key, a wrong topic) keeps the token and the nightly reminder
uses WhatsApp as well. A staff reminder that was asked for on WhatsApp falls
back to that WhatsApp send when WhatsApp is still allowed. An explicit `apns`
request that cannot be delivered is recorded as failed and is not also sent as
a text, because that request did not include one. If Apple accepted the push,
or the reply was lost after the request was sent, the same request does **not**
also send WhatsApp or a text.

The log row uses `channel = 'apns'`. A staff Web Push (`webpush`) is a different
thing and is unchanged.

A reminder push (the nightly job and a staff send through `reminder-send`)
sets `aps.category` to `BOOKING_REMINDER` and a top-level `booking_id` only
when it goes to the dog's owner and every booking it covers is in one visit;
a trusted contact on the booking gets a plain reminder, because the RPC
authorises the owner alone, and only when at least one of those bookings is
Booked or Reconfirmed. It then names the earliest such booking (never an
Arrived or Completed one, which the RPC would refuse), and Confirm confirms
that whole visit. A customer with two visits
booked separately for the same day gets the same reminder with neither the
category nor `booking_id`, so it shows no Confirm action and they confirm in
the app. Staff alerts do not use that category.

`reminder-send` accepts `channel: "apns"` for a later staff or app caller. While
the switch is off, that request is refused and nothing is sent. A staff WhatsApp
reminder is unchanged while the switch is off. When the switch is on, a WhatsApp
reminder for someone with a fresh token is sent as a push first.

### Secrets

Set with `supabase secrets set`, on the **staging** project first. Never commit
them. Never prefix them with `VITE_`.

| Secret | What it is |
|---|---|
| `APNS_KEY_ID` | The 10-character Key ID from the Apple key |
| `APNS_TEAM_ID` | The 10-character Team ID |
| `APNS_PRIVATE_KEY` | The contents of the downloaded `.p8` file. If the secret is stored on one line, write the line breaks as `\n` |
| `APNS_BUNDLE_ID` | `uk.co.smarterdog.app`, unless the Xcode bundle id was changed. It must match the app exactly |
| `IOS_PUSH_ENABLED` | Leave unset until a TestFlight build can register a token and you want a reminder to try push. `true` turns it on |
| `STAFF_APNS_ENABLED` | Leave unset until a TestFlight build registers a staff token and APNs secrets are set. `true` enables generic staff APNs alerts from `notify-staff` (independent of `STAFF_PUSH_ENABLED` Web Push) |

`register-device-token` and `apns-send` also use `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and `SEND_INTERNAL_SECRET`,
which the project already has.

Apple's key is created at [developer.apple.com](https://developer.apple.com/account/resources/authkeys/list):
Keys → create a key → enable **Apple Push Notifications service (APNs)** →
download the `.p8` once. Apple will not show the file again. The Key ID is on
that page. The Team ID is on the membership page.

Sending uses token auth (the `.p8`), not a certificate. Development builds talk
to `api.sandbox.push.apple.com`. TestFlight and App Store builds talk to
`api.push.apple.com`. The app sends `environment` so the server picks the host.

## Gaps (not this change)

The calls in the current Swift sources are [Calls the app makes](#calls-the-app-makes).
Some lines below describe an earlier build.

- Sign-in is in the app: `customer-phone-on-file`, password and SMS code, `link_customer_to_human`, and `staff_profiles`. Customer Home reads the customer's own `dogs` and `bookings` (today onwards) under RLS. The booking flow reads the availability calls and the customer's own `dogs`; its booking write, `create_customer_booking_group`, is sent from the customer screens only when `customer_app_booking_enabled()` says yes for that customer, and from the Debug-only live mode (`-liveBooking`), which refuses to run against anything but the staging project. That switch is off on every project until the owner turns it on. That call is sent as a plain web request, not through the Supabase library, so its answer can be read by `BookingWire` against recorded real answers (a single reviewed exception, enforced by `src/security/iosProjectIsolation.test.ts`). Cancelling, `cancel_customer_booking`, is sent only from the same Debug-only live mode ("My bookings"), through the same single plain web request; its answer is read by `CancelWire`. Dog and contact edits and `register-device-token` are not called yet.
- No messenger tables and no unified inbox beyond the website's WhatsApp / SMS / email thread.
- Square deposit charging: the deposit screen (`DepositPaymentView`) calls `square-deposit-charge` with the booking id and a single-use card token, never an amount or a card number. It is offered only in a Debug build started with `-sandboxDeposits`, using Square's sandbox test tokens. There is no customer-facing card form yet (see [ios-deposits.md](ios-deposits.md)).
- Staff booking edits are still direct table writes under RLS.
- Since ADR 015, a customer's cancel on the appointment's own day is saved as a No-show, and two no-shows in 12 months set `deposit_required`. The app adds no rule for this.
- Confirmations, cancellations and collection notices are not APNs.
- Staff operational alerts on Web Push (`STAFF_PUSH_ENABLED`) and iPhone APNs (`STAFF_APNS_ENABLED`, generic lock-screen copy without customer or dog names) are independently gated inside `notify-staff`; `register-device-token` registers staff tokens from the More tab and disables them on Sign out.
- The visit-policy commands stay off.

## Database

Migration `20261122120000_ios_device_tokens.sql` adds `device_tokens` and allows
`notification_log.channel = 'apns'`. Apply it to **staging** first. Do not apply
it to production until you mean to. The website does not need the table while
`IOS_PUSH_ENABLED` is off, but a production deploy of the new edge functions is
safe either way: with the switch off they do not read the table on the reminder
path, and registering a token before the migration exists will fail that one
call without affecting sign-in or booking.

## Calls the app makes

Checked on 14 December 2026 against `ios/SmarterDog`.
[`iosApiContract.test.ts`](../src/security/iosApiContract.test.ts) reads those
Swift sources and fails when this list drifts. A table or RPC has to be in
[`database.types.ts`](../src/supabase/database.types.ts). An Edge Function has
to be a directory under `supabase/functions`. Auth (`signIn`, SMS code,
`updateUser`) is Supabase Auth, so it is not in this list. The private storage
bucket `dog-photos` is not a table; `DogPhotoClient.swift` uploads there and
then calls `set_customer_dog_photo`.

The screen tables above also name calls the app is allowed to add later. This
section is the calls in the current Swift sources. Parameters are the RPC
arguments, the Edge Function body fields, or the table columns the Swift reads,
filters or writes. An embedded `notification_log(...)` select is written
`notification_log.column`.

### Remote procedure calls

| Call | Swift file | Parameters |
|---|---|---|
| `cancel_customer_booking` | `ios/SmarterDog/SupabaseBookingClient.swift` | `p_booking_id`, `p_reason` |
| `confirm_customer_booking` | `ios/SmarterDog/SupabaseBookingClient.swift` | `p_booking_id` |
| `create_customer_booking_group` | `ios/SmarterDog/SupabaseBookingClient.swift` | `p_booking_date`, `p_bookings` |
| `create_customer_dog` | `ios/SmarterDog/SupabaseDogsClient.swift` | `p_breed`, `p_human_id`, `p_name`, `p_size` |
| `current_customer_booking_rules` | `ios/SmarterDog/SupabaseBookingClient.swift` | — |
| `customer_app_booking_enabled` | `ios/SmarterDog/SupabaseBookingClient.swift` | — |
| `get_blocked_seats` | `ios/SmarterDog/SupabaseBookingClient.swift` | `p_end`, `p_start` |
| `get_immediate_slots` | `ios/SmarterDog/SupabaseBookingClient.swift` | — |
| `get_occupancy_range` | `ios/SmarterDog/SupabaseBookingClient.swift` | `p_from`, `p_to` |
| `get_open_days` | `ios/SmarterDog/SupabaseBookingClient.swift` | `p_end`, `p_start` |
| `link_customer_to_human` | `ios/SmarterDog/SupabaseSessionClient.swift` | — |
| `mark_app_messages_read` | `ios/SmarterDog/MessengerClient.swift` | `p_conversation_id` |
| `reschedule_customer_booking` | `ios/SmarterDog/SupabaseBookingClient.swift` | `p_booking_date`, `p_booking_id`, `p_bookings`, `p_reason` |
| `resolve_terminal_exception` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `p_checkout_id`, `p_outcome`, `p_reason` |
| `send_app_message` | `ios/SmarterDog/MessengerClient.swift` | `p_body` |
| `set_customer_dog_groom_preferences` | `ios/SmarterDog/SupabaseDogsClient.swift` | `p_dog_id`, `p_text` |
| `set_customer_dog_photo` | `ios/SmarterDog/DogPhotoClient.swift` | `p_dog_id`, `p_photo_path` |
| `staff_checkout_receipts` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `p_end`, `p_start` |
| `staff_terminal_exceptions` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `p_booking_id` |
| `update_customer_dog` | `ios/SmarterDog/SupabaseDogsClient.swift` | `p_breed`, `p_dob`, `p_dog_id`, `p_name`, `p_size` |

### Tables

| Call | Swift file | Parameters |
|---|---|---|
| `app_conversations` | `ios/SmarterDog/MessengerClient.swift` | `id` |
| `app_messages` | `ios/SmarterDog/MessengerClient.swift` | `body`, `conversation_id`, `created_at`, `id`, `sender` |
| `bookings` | `ios/SmarterDog/SupabaseBookingClient.swift` | `booking_date`, `created_at`, `deposit_amount`, `deposit_required`, `dog_id`, `group_id`, `id`, `service`, `slot`, `status` |
| `bookings` | `ios/SmarterDog/SupabaseHomeClient.swift` | `booking_date`, `dog_id`, `group_id`, `id`, `service`, `slot`, `status` |
| `bookings` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `addons`, `booking_date`, `breed_snapshot`, `cancel_reason`, `checked_in_at`, `completed_at`, `confirmation_channel`, `deposit_amount`, `deposit_method`, `deposit_received_at`, `deposit_required`, `dog_id`, `dog_name_snapshot`, `group_id`, `id`, `notes`, `notification_log.created_at`, `notification_log.human_id`, `notification_log.sent_at`, `notification_log.status`, `notification_log.trigger_type`, `owner_name_snapshot`, `paid_amount`, `paid_at`, `payment`, `payment_method`, `price_override`, `ready_at`, `reminder_confirmed_at`, `reminder_confirmed_source`, `service`, `size`, `slot`, `staff_revision`, `status` |
| `bookings` | `ios/SmarterDog/SupabaseStaffDiaryClient.swift` | `addons`, `booking_date`, `breed_snapshot`, `cancel_reason`, `checked_in_at`, `completed_at`, `confirmation_channel`, `deposit_amount`, `deposit_method`, `deposit_received_at`, `deposit_required`, `dog_id`, `dog_name_snapshot`, `group_id`, `id`, `notes`, `notification_log.created_at`, `notification_log.human_id`, `notification_log.sent_at`, `notification_log.status`, `notification_log.trigger_type`, `owner_name_snapshot`, `paid_amount`, `paid_at`, `payment`, `payment_method`, `price_override`, `ready_at`, `reminder_confirmed_at`, `reminder_confirmed_source`, `service`, `size`, `slot`, `staff_revision`, `status` |
| `day_settings` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `is_open`, `setting_date` |
| `day_settings` | `ios/SmarterDog/SupabaseStaffDiaryClient.swift` | `closures`, `extra_slots`, `is_open`, `overrides`, `setting_date` |
| `dogs` | `ios/SmarterDog/SupabaseBookingClient.swift` | `breed`, `id`, `is_pregnant`, `name`, `photo_path`, `size` |
| `dogs` | `ios/SmarterDog/SupabaseDogsClient.swift` | `breed`, `customer_groom_preferences`, `dob`, `human_id`, `id`, `last_groomed_date`, `name`, `photo_path`, `reported_size`, `sex`, `size` |
| `dogs` | `ios/SmarterDog/SupabaseHomeClient.swift` | `breed`, `id`, `name`, `photo_path`, `size` |
| `dogs` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `alerts`, `breed`, `custom_price`, `human_id`, `id`, `is_pregnant`, `name` |
| `dogs` | `ios/SmarterDog/SupabaseStaffDiaryClient.swift` | `alerts`, `breed`, `custom_price`, `human_id`, `id`, `is_pregnant`, `name` |
| `human_trusted_contacts` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `human_id`, `relationship`, `trusted_id` |
| `humans` | `ios/SmarterDog/SupabaseDogsClient.swift` | `id` |
| `humans` | `ios/SmarterDog/SupabaseSessionClient.swift` | `approved_at`, `claims_human_id`, `id`, `signup_submitted_at` |
| `humans` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `id`, `name`, `phone`, `sms_opted_out`, `surname`, `whatsapp`, `whatsapp_opted_out` |
| `humans` | `ios/SmarterDog/SupabaseStaffDiaryClient.swift` | `id`, `name`, `phone`, `surname` |
| `notification_log` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `booking_id`, `channel`, `created_at`, `error_message`, `human_id`, `provider_message_id`, `status`, `trigger_type` |
| `salon_config` | `ios/SmarterDog/SupabaseHomeClient.swift` | `default_pickup_offset` |
| `salon_config` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `pricing` |
| `salon_config` | `ios/SmarterDog/SupabaseStaffDiaryClient.swift` | `pricing` |
| `staff_profiles` | `ios/SmarterDog/SupabaseSessionClient.swift` | `display_name`, `role`, `user_id` |

### Edge Functions

| Call | Swift file | Parameters |
|---|---|---|
| `customer-phone-on-file` | `ios/SmarterDog/SupabaseSessionClient.swift` | `phone` |
| `register-device-token` | `ios/SmarterDog/SupabasePushClient.swift` | `apns_token`, `bundle_id`, `environment`, `notifications_enabled` |
| `sms-send` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `booking_id`, `human_id`, `mode`, `template_name`, `text`, `to` |
| `square-deposit-charge` | `ios/SmarterDog/SupabaseDepositClient.swift` | `bookingId`, `sourceId` |
| `square-terminal` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `action`, `amountPence`, `bookingId`, `checkoutId` |
| `whatsapp-send` | `ios/SmarterDog/SupabaseStaffDayClient.swift` | `booking_id`, `human_id`, `language`, `mode`, `params`, `template_name`, `to` |

### Known gaps

These are in the Swift sources and absent from
[`database.types.ts`](../src/supabase/database.types.ts). The test allowlist
names each one. Removing an entry there makes the absence fail CI.

- `set_customer_dog_groom_preferences` — `SupabaseDogsClient.saveGroomPreferences` sends `p_dog_id` and `p_text`. `CustomerFeature.groomPreferencesEnabled` is false in every build, and the Swift source says the RPC is not in the database yet.
- `dogs.customer_groom_preferences` — `SupabaseDogsClient.loadDogs` selects this column only when that same switch is on. `dogs.Row` has no such column.

## Named internal TestFlight booking tools

Only the **Internal TestFlight Build** workflow should set `IOS_TESTER_SHA256`.
Use the 64 lowercase hex characters of SHA-256 over the lowercase, hyphenated
customer Auth user UUID as UTF-8 with no newline. Never use an email, phone,
staff ID or human ID. Keep the value out of Git and logs. It is visible in
the archive and only selects UI. Keep the Apple internal group limited to
the intended person. Staff screens continue to require a staff login.

The signed-in customer must match the archive and receive a fresh positive
`customer_app_booking_enabled()` result. For this pilot verify named mode
with only the intended human enrolled. General booking alone cannot enable
these tools for another customer. The internal customer can select several
dogs, move an eligible appointment or open the cancellation confirmation on
Home or Bookings. Existing RPC ownership, capacity and visit rules apply.
No extra push delivery, payment collection or grooming preference writes.

Verify on synthetic staging data before live activation. Exercise an unlisted
login on the same phone, revoked access on foreground, and return from each
sheet. Verify both tabs against stored appointments. If withdrawing the pilot,
expire the archive, remove the workflow variable and restore prior server
access under separate approval. A failed refresh hides the extra tools.
Existing bookings and payments persist.
