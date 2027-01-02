# £10 deposits from the iPhone app

**Status:** Built, switched off
**Authority:** How an app deposit is taken, refunded, kept or carried

Some customers are asked for a £10 deposit after a missed appointment. The
salon already marks that on the customer (`humans.deposit_required`) and stamps
it onto each new booking. This adds the payment itself, taken in the iPhone
app with Apple Pay or a card, through Square.

It is a payment for a grooming appointment. It is not an App Store purchase.

The iPhone app has the deposit screen, but only a Debug build started with
`-sandboxDeposits` shows it (see "The iPhone screen" below). The switch ships off, so deploying the
code changes nothing for customers or for the existing bank-transfer deposit
until someone turns it on.

## What happens to the £10

The line is the no-show rule the owner set on 24 November 2026 (ADR 015), not
the cancellation notice window. A customer who cancels on the appointment's own
day is recorded as a no-show. A cancellation on any earlier day is not.

| What happened | The £10 |
| --- | --- |
| Customer cancels on an earlier day | Refunded |
| Customer cancels on the day of the appointment (recorded as a no-show) | Kept |
| Customer does not show up | Kept |
| Appointment is moved | Kept, and it stays on the new appointment |
| Salon cancels, or the cancellation has no customer cause | Refunded |
| Staff waive it before it is paid | Not taken. That booking will not be auto-cancelled for an unpaid deposit. The customer is still asked next time. |
| Staff refund it | Sent back, including a £10 the rules had kept |

A payment Square has not confirmed yet is left alone by a cancellation. When
Square later confirms it, the rule above runs against the booking as it stands.

## When Square's answer is late or unclear

An attempt stays `pending` until something proves what happened to the money.

- Each attempt has one idempotency key and sends its own `deposit_payments` id
  as Square's `reference_id`, so a late answer is matched to that exact attempt.
- A refusal only counts as "nothing taken" when it has to be about this payment.
  A reused key, a conflict, or a refusal after an earlier try with no known
  outcome leaves the attempt `pending`. A real card decline still settles it.
- If Square confirms a payment already recorded as `failed`, it is recorded. It
  becomes the deposit when the booking has none. If the booking already has one,
  by card or bank transfer, or moved without it, the £10 is refunded.
- Refunding a surplus £10 does not change the deposit the booking shows.
- If staff undo a no-show, a late payment is judged by the reopened booking. A
  second £10 is refunded even if the booking was closed when it was first sent.

Nothing yet chases an attempt Square never confirms. It stays `pending`, which
blocks a new charge and a staff waiver until someone checks Square.

## Turning it on

Do this on the **sandbox** first. Production Square and the live database come
last, and only after a sandbox payment and a sandbox refund have both worked.

1. Apply migration `20261212153400_square_deposit_payments.sql` to the
   database you are testing, then
   `20270102010000_square_deposit_late_payments.sql` and
   `20270102020000_square_deposit_reopened_booking.sql`, in that order. Use the usual gated migration workflow. Merging
   this change does **not** apply it, and it must not be applied to production
   until you intend to. The table comment still refers to the original draft
   timestamp `20261208100000`. The pending migration was renamed to follow
   main. Both timestamps refer to the same SQL, so apply it only once.
2. In [Square Developer](https://developer.squareup.com/apps), create an
   application. Open its **Sandbox** settings and copy:
   - the sandbox access token
   - the sandbox location id
   - Credentials → Webhooks, create a subscription (or open the sandbox one)
     and copy the **signature key**
3. Set the secrets on the Supabase project you are testing. Replace nothing
   that is already there; these are new names.

   ```bash
   supabase secrets set \
     IOS_DEPOSITS_ENABLED=false \
     SQUARE_ENVIRONMENT=sandbox \
     SQUARE_ACCESS_TOKEN='paste the sandbox token' \
     SQUARE_LOCATION_ID='paste the sandbox location id' \
     SQUARE_WEBHOOK_SIGNATURE_KEY='paste the signature key' \
     SQUARE_WEBHOOK_NOTIFICATION_URL='https://YOUR-PROJECT.supabase.co/functions/v1/square-deposit-webhook'
   ```

   `IOS_DEPOSITS_ENABLED` stays `false` until the webhook URL below is saved.
4. In the Square webhook subscription, set the notification URL to **exactly**
   the same text as `SQUARE_WEBHOOK_NOTIFICATION_URL`. Subscribe to
   `payment.updated` and `refund.updated`. Square signs that exact URL; a
   trailing slash or a different host will be rejected.
5. Deploy the four Edge Functions if a merge has not already deployed them:
   `square-deposit-charge`, `square-deposit-webhook`, `square-deposit-staff`,
   `square-deposit-refund`.
6. Turn the switch on:

   ```bash
   supabase secrets set IOS_DEPOSITS_ENABLED=true
   ```

7. To switch it off again:

   ```bash
   supabase secrets set IOS_DEPOSITS_ENABLED=false
   ```

   New charges stop. A £10 already taken can still be refunded.

Leave `SQUARE_ENVIRONMENT` unset or set it to `sandbox` until you mean to take
live cards. The only value that uses live Square is `production`.

## Sandbox testing

On staging (`btjnxvgkpdbfrrqxvkfj`) the Square sandbox uses GBP location
`L9A40WJ4F3B3N` from [squareLocationId](../supabase/functions/_shared/squareClient.ts).
The project secret pointed to a location the sandbox seller could not access.
If the staging sandbox seller changes, verify its GBP location and update that
mapping and its test. Live Square and all other projects use `SQUARE_LOCATION_ID`.

Square's sandbox accepts stand-in nonces. No real card is charged.

- `cnon:card-nonce-ok` — payment succeeds
- `cnon:card-nonce-declined` — payment is declined and the booking stays unpaid

The charge endpoint is `POST /functions/v1/square-deposit-charge` with the
customer's signed-in token and a body `{ "bookingId", "sourceId" }`. `sourceId`
is the nonce. The amount is always £10; the app cannot choose it.

Staff waive and refund: `POST /functions/v1/square-deposit-staff` with a staff
token and `{ "action": "waive" | "refund", "bookingId", "reason" }`.

## The iPhone screen

`DepositPaymentView` is opened from the "You're booked" screen when a deposit is
due. One tap sends `{ bookingId, sourceId }` to `square-deposit-charge` through
the signed-in Supabase session. The amount is never sent. All decisions are in
`DepositPaymentModel` and `DepositWire` (`ios/SmarterDog/DepositPayment.swift`),
which Linux CI tests.

- A declined card (HTTP 402): nothing was taken, the next try asks for a new token.
- Money that was taken and is going back, or was kept (HTTP 409): the app says the
  booking can't take a deposit now. It does not offer another card.
- A reply that never arrives, or a server error: shown as "couldn't confirm",
  never as failed. The next tap re-sends the **same** token, so the server
  replays the earlier attempt instead of charging twice.
- A second tap while a request is in flight does nothing.
- Square has the payment but has not confirmed it (`pending`): shown as on its way.

**Who sees it today.** Only a Debug build launched with `-sandboxDeposits`. It uses
Square's sandbox test tokens (`cnon:card-nonce-ok`, or the declined one when
launched with `-sandboxDeclined` too), so no card is typed. A customer build
never offers the screen. This is what makes the sandbox test possible before the
real card form exists: point the server at the Square sandbox (steps above), make
a booking for a customer with `deposit_required` in the staging app, and tap
"Pay £10 deposit".

## What is still to do

- The real card form and Apple Pay sheet. Square's In-App Payments SDK is added
  through CocoaPods and a build-phase script, which does not fit this project's
  Swift Package setup without a Mac to try it on. It also needs a Square
  application id and an Apple Pay merchant id from the owner's accounts. The
  seam is `CardTokenProvider` (`DepositCardForm.swift`): the SDK form becomes
  one more provider, and the screen and tests do not change.
- A group booking has one deposit per booking. The screen offers one button per
  booking; a single combined payment is not built.
- Showing "deposit paid" on the booking itself needs a read of
  `deposit_payments`, which the customer app does not do yet.

## What is deliberately not here

- Changing who is asked for a deposit. A no-show still does not, by itself,
  tick `deposit_required`.
- An App Store in-app purchase. Grooming is a service the customer receives in
  person, so the payment goes through Square, not Apple.
