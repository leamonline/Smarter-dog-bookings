# User flows and current gaps

**Status:** Active
**Authority:** Current and target journey boundaries for issue #603
**Baseline:** `main@8eb8800fb345aeeba4887b266a4ff95a85fb7802`
**Last verified:** 9 August 2026

These flows describe observable product behaviour. They do not authorise policy
activation, production writes or customer contact.

## Staff finds an appointment or starts a repeat booking

On phones and tablets, use **Today**, **Bookings**, **New**, **Inbox** and
**More** at the foot of the workspace. More includes Dogs, Customers and
Reports. In the compact Inbox the header menu gives access to all sections
so the thread has room for the keyboard.

Open **Search** from the header or press Ctrl+K or Command+K outside a form.
Enter a dog or customer name, phone number, booking ID or date (DD/MM/YYYY).
An empty search lists up to eight recently viewed records in the current
staff session. Opening a booking outside the loaded diary loads its week
and verifies the booking before showing the appointment.

Open a dog in **Dogs** to check handling alerts, private care information
and grooming notes. Tap **Photos** or the portrait for groom photos or the camera to
change the profile picture. **Edit notes** saves only the grooming notes.
**About** reveals the vet, microchip and other details.

The profile shows up to ten recent appointments. Lists of five or more
start with three rows. When a dog has arrived or is ready for collection,
**Open current appointment** or **Open collection details** takes priority. Live diary rows replace history entries with the same booking ID. The profile
checks for active visits by dog ID before limiting the list to ten records.
Tap a row to open the appointment. **Manage appointment** opens the earliest
upcoming booking in those records. Otherwise **New appointment** opens a
draft for the linked customer and dog. **Book same service** also carries
over the previous service and extras when the dog and customer still match.
The usual price is separate from amounts recorded as paid.

The latest photo linked to both the dog and its previous groom opens in a
read-only viewer. Staff can use the gallery for other photos. Current booking
notes appear separately from the dog’s standing instructions. When there is
no active or upcoming appointment in the records, four distinct completed
groom dates provide three gaps for a return estimate. The shortest and
longest observed gaps in calendar days set the displayed range. It never
creates a booking or sends a reminder.

In **Bookings**, tap the date to choose from a month, swipe horizontally
on the mobile schedule or use the day arrows. Use **Jump to now** on the
current day. Daily capacity is beside **Week overview**, which opens
weekly figures. On desktop, expand a workflow row below **Revenue** for its
details and actions. Expand **All caught up** for quiet workflow tools.
On closed days, scroll the appointment list to reach later bookings and
**Reopen the day**. On phones, scroll the page.

For a repeat visit, use **Book again** on the appointment or rebook a
collected dog on Today. The new draft carries the dog, service and add-ons.
Select one dog with a known size and service, then choose **Find next
available appointment** to check today and the next 28 days. Tap the
suggestion to fill the date and time. Staff still review and save the
booking, subject to the usual capacity checks. A failed lookup offers retry.

## Staff checks in a household

In web Today, tap the card for dogs with the same owner and appointment time.
Check the safety notes before taking the dogs in. Choose **Check in both** or
**Check in all** for the arriving household, or use an individual dog's action
when someone is missing. **Didn't show** requires confirmation on that dog's
card. Staff can take the outstanding balances together by confirming the
itemised amount and choosing a payment method.

The dogs keep their place in the diary as their status changes. Close the
focused card, swipe its header down or tap the tucked cards to return to the
same place in the schedule. Find unpaid grooms and dogs due back in Reports
under **Later**. See the [Today command centre](../today-command-centre.md#the-stack-viewstodaystack--a-wallet).

## Desktop diary sidebar

Calendar and Revenue start open. Select a card header to open or close it.
Opening a third card closes the one that has been open longest. Long lists
scroll inside their card, leaving the header in place. WhatsApp Inbox, Reminders,
Waitlist and To-do List stay visible even when their counts are zero.

## Settings sections

Each Settings section has its own address, such as `/staff/settings/notifications`,
so it can be bookmarked, refreshed and shared. Plain `/staff/settings` opens Your
Business, and an unknown address (or Team, for anyone but an owner) goes there too.
From 768px the sections are a list down the side; below that they are a picker.
Leaving a section with unsaved edits asks first, including with the browser's Back.

## Staff calendar subscription

Staff can subscribe to the appointment feed from Settings. The link works without
signing in, so it stays hidden until someone presses Reveal link; Copy link works
while it is hidden. Each event is titled
`Dog | Breed | Service - Owner`; missing breed or owner details are omitted
without leaving empty separators. The event includes the salon name, address
and map coordinates, a link to [smarterdog.co.uk](https://smarterdog.co.uk), and
the owner's name in its notes. Existing event identifiers, appointment times,
cancellations and the requested 15-minute refresh interval are preserved, so
existing subscriptions pick up the presentation on their next refresh after
the Edge Function update is deployed.

Calendar apps control the final layout, calendar colour and travel alerts.
Customer subscriptions and individual customer downloads keep their existing
presentation and do not include staff-only owner details.

## `FLOW-01` — staff reschedules an appointment

### Current

1. Staff choose a new date or time in Reschedule, edit a booking, drag a
   calendar card or approve a customer’s request.
2. When staff reschedule messaging is enabled, the diary asks **Message the
   customer?** before saving. **Go back** or dismissing the prompt cancels
   the action. Unrelated edits skip this step.
3. **Move only** or **Approve only** saves the change without queuing an
   update. With messaging disabled, the same silent save applies.
4. **Move and send message** or **Approve and send message** requests a
   customer update as part of the save. Staff see the delivery outcome
   separately. A failed save sends nothing.

### Target B4

1. The client checks the named runtime capability.
2. A server command resolves the visit, membership and expected revision.
3. Ambiguous membership returns `visit_review_required`; nothing moves, no
   notification intent is created, and staff receive a manual-contact action.
4. A valid single- or multi-dog appointment moves atomically and returns the
   existing typed visit receipt plus notification linkage.
5. The same transaction creates one B2 intent with snapshotted recipients and
   channel policy.
6. The UI shows **appointment moved** separately from **message pending, sent,
   failed, retryable or unknown**.
7. A safe delivery retry claims the existing intent; it never repeats the move.

**Requirements:** `REQ-OPS-001`, `REQ-OPS-002`, `REQ-NOT-001`, `REQ-NOT-002`,
`REQ-NOT-003`, `REQ-REL-001`, `REQ-A11Y-001`, `REQ-PERF-001`.

## `FLOW-02` — customer changes an appointment

### Current

The customer dashboard lists every upcoming appointment in date/time order,
including every dog, service and drop-off time.
Cards follow the existing customer command boundary: booking group plus date;
ungrouped bookings remain separate even when their times or visit IDs match.

The receipt and dashboard show one bank transfer per outstanding reference
within that appointment. Each instruction names the dogs covered, totals
their saved amounts (currently £10 per dog when unset) and gives the saved
deadline in London time. Received and settled deposits are excluded. Separate
references stay separate even if the deadlines match. Copy controls and
bank details follow the existing salon settings.

The receipt checks every saved booking and dog ID against a fresh customer
read, including on a refresh of the same browser history entry. If the read
fails, membership is incomplete or a shared reference has conflicting
deadlines, the customer sees **Appointment saved** and **Check deposit again**
without a payment amount. Rechecking only reads. A dashboard card with
uncertain deposit details can also refresh its booking data.

Reschedule and cancellation confirmations name the dogs on the selected card.
This display correction is tracked in [issue #854](https://github.com/leamonline/Smarter-dog-bookings/issues/854)
and does not switch customer reads or writes to the dormant visit commands.

The next card says how soon the groom is, gives arrival instructions and shows
until when it can be moved online. That deadline comes from
`customer_change_deadline_preview`, asked for the earliest dog in the visit.
Once it has passed, or when online rescheduling is off, the card explains this
and links to WhatsApp instead of offering Reschedule. If the check fails,
Reschedule stays and the database decides. An open page asks again when the
deadline passes. **Request a change**, for times staff
approved by hand, has no such deadline. Cancel is unaffected.

On the day the card follows the dog: with us, then nearly ready to go home once
every dog in the visit is ready. If dogs in
one visit have different drop-off times, each keeps its own until it arrives.
It never gives a collection time. A dog marked
completed moves to Past appointments at once. A deposit due comes straight
after the date. A held waitlist time appears above the appointments; an
ordinary waitlist entry stays below them.

From tablet width each appointment card puts its actions (add to calendar,
reschedule, cancel) in a right-hand column. With nothing booked, the card offers
the booking prompt and, beside it, the next free slot for the customer's first
online-bookable dog over the next 28 days. The preview reads what the wizard's
date step reads, applies the same capacity engine and the owner's blocked
slots, excludes same-day openings, and shows nothing when any read fails. It is
a preview only: the wizard and the database re-check before anything is
written.

The customer portal and WhatsApp Flow have existing change paths. The repository
also contains visit projections and v1 customer commands, but the v1 mutation
commands are dark while `previous_day_1500_v1` is inactive.

**Gap:** the architecture is mixed, but that is not permission to switch a live
customer caller during the staff-reschedule slice.

### Target for this roadmap

1. Existing customer behaviour does not regress during A0–B4.
2. B4 changes only staff rescheduling and its message outcome.
3. A later #609 package reconciles data, proves shadow reads and migrates
   customer callers deliberately.
4. Policy activation, if ever approved, follows its own Terms, effective-instant,
   monitoring and rollback protocol.

**Requirements:** `REQ-AUTH-001`, `REQ-POL-001`, `REQ-RETIRE-001`.

## `FLOW-03` — a channel checks capacity and commits

### Current

1. Browser or Deno code preflights availability for responsiveness.
2. Different consumers can carry mirrored constants or simplified semantics.
3. PostgreSQL rechecks at write time and is the final authority.
4. A stale race can therefore reject an apparently available slot, and reason
   wording can differ by channel.

**Gap:** not every runtime shares one versioned eligibility and reason contract;
the AI preflight is simplified.

### Target

1. A1 proves approved PostgreSQL behaviour and real two-session races.
2. B3 exposes the canonical eligibility/reason contract without changing the
   approved business rules.
3. Browser, Flow and AI render or preflight from that contract or an automatically
   generated mirror.
4. PostgreSQL still rechecks under concurrency and can reject a stale quote.
5. Customer-safe availability contains no customer names, notes or internal
   overrides beyond the permitted projection.

**Requirements:** `REQ-CAP-001`, `REQ-CAP-002`.

### New booking recovery

A known refusal or failed preflight lets the customer correct their choices.
If the create reply is missing or incomplete, the portal and iPhone app offer
a read-only appointment check. Refreshing the same portal entry preserves
the check for that customer. A new entry or another device starts separately.

Each requested dog must have one distinct Booked row on the selected date
at its own slot with the requested service. A single dog must be ungrouped.
Multiple dogs must form one complete group. Both clients accept creation
timestamps from submission through five minutes afterwards. Clock skew can
leave a real booking unresolved. An incomplete or ambiguous check shows no
deposit and directs the customer to the salon before rebooking. A match
shows an existing appointment without proving which request created it.

## `FLOW-04` — notification delivery fails or becomes uncertain

### Current

`notification_log` records useful booking-trigger delivery states and provider
identifiers for several messages. It is not one governed visit-operation intent
with append-only attempts, and staff reschedule does not create that intent.

### Target B2/B4

1. A committed reschedule creates one intent.
2. A worker claims it once and appends each provider attempt.
3. A confirmed provider acceptance records the provider ID and advances state.
4. A retryable rejection uses bounded backoff; a permanent rejection becomes
   visible staff work.
5. A worker crash or uncertain provider response becomes `delivery_unknown`.
6. Unknown delivery is reconciled by staff or provider evidence before retry;
   the system does not risk a duplicate message automatically.

**Gap closed:** database success and message success are independently truthful.

**Requirements:** `REQ-NOT-001`, `REQ-NOT-002`, `REQ-NOT-003`, `REQ-PERF-001`.

## `FLOW-05` — release a migration-dependent capability

### Current

1. Frontend and Edge code can deploy automatically.
2. PostgreSQL migrations are applied separately.
3. A migration-applied check exists, but runtime code has no generic named
   capability response.
4. Pull-request Playwright is skipped, all configured projects use Chromium,
   and local versus CI Edge gateway behaviour can differ.

### Target

1. A4 browser tests run critical production-build journeys in Chromium and
   WebKit and prove the gate can fail.
2. A4b proves the exact hosted Supabase project before any write-capable command.
3. B1 reads a small server-owned capability projection.
4. Missing capability produces an actionable unavailable state before privileged
   work; it does not silently fall back when semantics differ.
5. Release evidence records exact app, Edge, schema and relevant external
   prerequisite generations.

**Requirements:** `REQ-REL-001`, `REQ-REL-002`, `REQ-SEC-001`, `REQ-CI-001`.

## `FLOW-06` — AI assists with an Inbox reply or booking proposal

### Current

1. A known customer receives AI generation only from an explicit staff action.
2. Draft risk and hand-off rules decide whether human review is required.
3. Auto-send requires the global flag, per-conversation opt-in and low-risk
   allowlist eligibility; relevant flags default off.
4. Autonomous booking additionally requires its global and conversation flags,
   a known customer, supported intent, high confidence and recognised dog size.

### Target for this roadmap

- Preserve human-review defaults and fail-closed flags.
- A2 describes capability truthfully.
- B3 replaces simplified capacity preflight with the canonical contract.
- Do not broaden auto-send or autonomous booking as part of architecture
  convergence.

**Requirements:** `REQ-AI-001`, `REQ-CAP-002`, `REQ-UX-001`.

### Inbox triage

**Awaiting reply** has one meaning everywhere: the customer wrote last, staff
have not replied (whether or not the message was read), and that message is no
more than 14 days old. A chat marked Done or a number that said STOP is not
awaiting. The rule is `isAwaitingReply` in
`supabase/functions/_shared/awaitingReply.ts`. The navigation badge, Today, the
Bookings inbox panel and the Inbox all show that one count. An older chat
leaves the count but stays under Open. Only the Inbox shows how long a chat has
waited.

**Open N** is the default and shows every open chat. **Awaiting reply N** shows
the open chats in that count. **Done** shows closed chats. Counts are
conversations and stay fixed during filtering and search. Today’s link opens
Awaiting reply. Old filter links, including Unread, fall back to Open.

**Filters** offers one open queue at a time, even from Awaiting reply or Done.
**All open** resets it. **Unread** lists chats with unread messages of any age.
**AI review** includes pending drafts, booking proposals and human
review flags. **Not sent** lists chats with unresolved delivery failures.
**Needs you** combines those queues and unread chats, with failures first,
then human review, then the oldest likely unanswered requests. The request
heuristic can miss requests. Recency breaks ties. Both Needs you and Awaiting
reply exclude stopped WhatsApp numbers. Other views group by day and sort
by the actual last message in either direction.

Search covers open and closed chats including message text. It pauses both
filters until cleared. The separate **Not sent** shortcut counts open chats
with failures, including stopped numbers. It remains available during search,
selection and other views. It clears the search and selection and shows Open
with Not sent selected. It performs no conversation action. Closed chats
retain their own failure cue. STOP stays in the thread banner.

Opening a row with a failed send focuses the failed message. When WhatsApp
requires a template, staff can open the approved template picker. A stopped
number offers no WhatsApp send action.

Use a chat’s overflow menu to mark that chat as done, reopen it, select
it or find its failed message. App-only chats cannot be closed.
For several chats, long-press a row or use **Select chats** in Filters or
from the keyboard. The header reads **N selected**. In search, the first
pick determines whether to mark open chats as done or reopen closed chats.
The footer action applies only to visible eligible chats. Changing the
query or view ends selection. Cancel or Escape leaves selection.

### Conversation context

The compact appointment line opens **View appointment** for the recorded
visit. Without an upcoming visit there is no compact target.

**Customer details** in the thread header (inside **More actions** on a phone or narrow split)
opens the context panel, which has two tabs. **Appointment** shows the next
appointment, or "No upcoming appointment" with **Available appointments**, and
an **Another appointment** card for offering times or booking. Book hands off
to the New booking drawer as described in the
[booking pane spec](../booking-pane-actions-spec.md). **Customer** shows contact,
dogs, grooming and customer notes, history, trusted contacts and address. When
the AI suggests an appointment, More actions carries a dot and the panel shows
a dismissible suggestion line.

### Completing a conversation

When staff mark an Inbox conversation complete, a successful close opens the
next open conversation in the current filtered or searched list. Completed
search results are skipped. At the end, selection wraps to the first remaining
open conversation; when none remain, the thread clears and phones return to
the list. A failed close keeps the current thread open. If staff select another
customer while the close is saving, that selection is preserved. The undo toast
still reopens the conversation that was completed.

### Mobile reply visibility

Opening a conversation on a phone replaces the Inbox page heading with the
thread's own Back control. The composer stays below the message and draft
scrollers; its text area scrolls internally when the visible viewport is short.
On very short viewports, the conversation header can also scroll to expose its
actions. Resizing or opening/dismissing a keyboard preserves the selected
conversation, reply text and navigation history. While a text field has focus and
the on-screen keyboard has shrunk the visible viewport, the phone toolbar and
nav strip step aside so the conversation keeps most of its height; the thread's
own Back control remains, and the chrome returns the moment focus leaves.
Pinch-zoom never hides the chrome, because nothing is being typed into.
Because iOS reports the visual viewport as the keyboard starts to move and not
when it lands, every keyboard measurement is re-read a few times over the
following second, and the message log re-pins to the newest message as it
shrinks. Keyboard regression tests simulate visual-viewport resize and pan,
including a late-landing keyboard; a physical iPhone check remains part of
release verification: open a thread, tap the reply box, and confirm the page
does not zoom and the composer, Send and Generate stay above the keyboard. On
iOS the viewport carries `maximum-scale=1`, added at boot, so Safari never
auto-zooms a focused field (pinch-zoom is unaffected on iOS).

## `FLOW-07` — a new or changed Edge Function is released

### Current

Functions rely on distributed in-function session, HMAC, shared-secret or
webhook-signature checks while CI deploys with gateway JWT verification disabled.
There is no complete manifest that fails discovery when a function is omitted.

### Target A3

1. Discovery identifies every deployable entry point.
2. Its manifest states caller, gateway mode, in-function authentication, role,
   replay/signature protection, service-role use, origins and expected denial.
3. Table-driven tests reject missing, wrong, replayed or under-privileged calls
   as applicable.
4. Local config and CI deployment are checked against the same contract.

**Requirements:** `REQ-SEC-001`, `REQ-REL-002`.


## Customer completes signup

After phone verification and setting a password, a new customer completes the
owner details and then the dog details. First name, surname, address, email and
policy agreement are required. Selecting Other for the otherwise optional
referral question requires an explanation.

Continue accepts an attempt even when owner details are incomplete. It explains
missing or invalid details beside the fields and focuses the first affected
control. Address and postcode survive returning from the dog step or restoring
the saved signup draft. Customers enter their house number/name, street and town
and request Geoapify suggestions with Find address or Enter. Typing alone makes
no lookup. The selected suggestion must include a UK premises and postcode;
postcode/city/street-only locations cannot complete the address. Every suggestion
needs customer confirmation. Geoapify and OpenStreetMap attribution is shown.
Missing premises, search failures and provider quota problems remain recoverable
through manual entry; they do not mean the customer's postcode is invalid.

Returning customers who sign in with a password found on a public list of leaked
passwords can proceed straight to booking. The dashboard shows a dismissible
warning banner explaining that this does not mean the salon has had a breach,
with an option to change the password whenever they are ready. Setting or
changing a password still rejects confirmed breached passwords, explains why
common passwords trigger the check without implying a salon breach, gives
guidance on choosing three random words and offers a suggested passphrase. Other
password policy failures ask for a stronger password without making a breach
claim.

Implementation and release evidence:
[signup recovery plan](../plans/completed/2026-10-05-signup-recovery.md), issue #942.
The provider replacement is tracked in the
[Geoapify plan](../plans/completed/2026-10-05-geoapify-address-search.md), issue #944;
see [address-search setup and recovery](../address-search.md).

## Staff reviews a new customer signup

Implemented for issue #782, verified against synthetic data and merged on
5 September 2026; no production customer data was used for verification. See the
[completed implementation plan](../plans/completed/2026-09-05-customer-approval-queue.md).

1. Open Humans. Awaiting approval shows an exact count and oldest-first queue,
   independent of directory search, filters and loaded directory pages.
2. Review a customer in the side panel (full screen on mobile). All active dogs
   load before approval becomes available. Existing authoritative sizes are
   selected; customer-reported sizes are informational.
3. Choose Small, Medium or Large for each dog. Save for later persists the
   choices made so far and leaves the signup pending. Closing with unsaved
   choices offers explicit discard or continued review.
4. Save sizes and approve persists changed sizes, then invokes the existing
   staff approval RPC. Conditional writes reject changed breed/size/owner
   records. A failure can leave earlier dog sizes saved; reload shows the
   canonical state before another attempt. The database remains the final
   authority and can still reject a newly unconfirmed dog.
5. The receipt distinguishes customer approval from the welcome-message
   outcome. Provider acceptance is not delivery confirmation. Unknown outcomes
   require checking messaging before retrying; the panel does not resend.
6. Decline opens a confirmation in the same panel with a suggested text that
   staff can rewrite, and an optional private reason. Nothing is sent until
   staff press Decline and send; Decline, no text sends nothing. The panel
   checks they are still waiting, calls `reject_customer_signup`, reads the row
   back, and only then hands the text to `sms-send`. A number that has texted
   STOP, a landline or a missing number gets no text, and the panel says why.
   "Try the text again" appears only after a clear refusal, never when the
   outcome is unknown. Undo puts them back in the queue; it cannot take back a
   text, and the "Signup rejected" note stays on their history. The customer
   portal still shows a declined customer the "we're reviewing you" screen.
7. Whenever Save for later is unavailable, the panel says why. There is nothing
   to save until a size is chosen: sizes are the only thing this step stores.

Existing profile approval, rejection and duplicate-linking paths remain
available. No booking policy, database schema or notification delivery semantics
change in this flow.

## Staff creates a booking — review and confirmation receipt

The new-booking drawer keeps only its header and action footer fixed. Dog cards,
date/time selection, repeat settings and the final review share one scrolling
body, including on a phone in landscape. Once a valid date and time are chosen,
the pickers collapse to a summary. **Change date or time** reopens them without
clearing dogs, services, extras or confirmation choice; staff can also keep the
current date/time without changing it.

The review names each dog, service and extras and the selected date/time.
Pricing follows the existing engine: a saved agreed dog price wins over the
configured guide, with extras included in either case. Agreed totals are labelled
as such. Variable guide totals say **Final price may vary with coat condition.**
Repeating bookings label the total per appointment and retain the full-date skip
rule.

The default method reads **Send via preferred service - [WhatsApp]** or **[SMS]**
from the selected owner's **Preferred method of contact** on their profile
(`humans.whatsapp`), resolved by the server's own rule (`pickChannel`: WhatsApp,
then SMS, then email, skipping a channel they can't be reached on or have opted
out of). A customer whose profile says WhatsApp but who sent STOP there therefore
shows **[SMS]**, and a landline-only customer with an email shows **[Email]**.
The older `humans.preferred_channel` column is not read; nothing sets it. The
choice is saved as `auto`, so the server resolves every recipient chosen for the
booking by that same rule and a trusted contact who isn't on WhatsApp is still
texted. Without a contact record (sample data) the label is **[not known]**. An
owner nothing can reach shows **[no contact method]** but does not block the
automatic choice: the trusted-contact picker still follows, and any trusted
contact chosen there is still confirmed. Loading/read errors are
explicit and prevent the preferred route until resolved or staff choose another
method. Selecting a service applies to all recipients chosen for this booking; it
does not change anyone's saved preference.

Staff selects **Book & send confirmation**, or **Create booking** when messaging
is suppressed. There is no second method dialog. Trusted-recipient selection,
historical-date confirmation and capacity overrides remain explicit. An explicit
WhatsApp, SMS or email choice is blocked while this owner's contact record is
loading, and when that record shows the channel cannot be used. Saving disables
the action, Cancel, close, Escape and the method selector, and ignores draft
changes such as Start over or removing a dog, so the receipt can appear for the
booking that was submitted. A rejected or uncertain save retains the draft with
an inline error. Stepping out to add a dog parks the confirmation choice with
the date, time and selected dogs, and restores it when the drawer reopens.

The review guide price is the salon's configured price (`salonConfig.pricing`),
with the built-in table used only when Settings has no price for that service
and size.

After a successful insert, a receipt shows **Booking created** independently from
confirmation pending, accepted with delivery unconfirmed, delivered, failed or
unknown. It uses the actual saved booking IDs returned by the writer, not draft
UUIDs. Delivery requires matching provider receipts for every selected recipient
and saved booking. Missing logs, read failures and provider acceptance never
establish delivery. Suppressed confirmations, deposit-held confirmations and
sample-data mode each have explicit copy.

With **Preferred service**, the server skips an owner nobody can reach (the
**[no contact method]** label) and writes no log for them. The receipt therefore
leaves that owner out and reconciles only the recipients actually messaged, such
as a trusted contact. When that owner was the only recipient, it reads **No
confirmation sent**, gives the reason, and offers no refresh or retry. A trusted
contact nobody can reach is still skipped without a log, so the receipt stays
pending for them. Fixing that needs the server to record skipped recipients.

The receipt polls while open and supports manual refresh. It checks every
recipient chosen for that save, including a trusted person, even if the draft
changes while the insert is still running. A newer confirmation attempt is not
hidden by an older failed SMS fallback: unknown stays unknown, and a pending or
accepted send stays open rather than being shown as failed. **Retry confirmation
only** refreshes the evidence before using the existing staff resend path, once
per failed appointment/group, and the receipt offers it only when that retry is
safe. Unknown outcomes, missing logs, pending or accepted sends, and unresolved
safety-net sends cannot be retried here. Recovery never inserts another booking. **Done** closes the receipt; **Book another** starts a
fresh booking for the same owner. This change adds no initial send path, schema
change or automatic retry.

Tracked in [issue #1201](https://github.com/leamonline/Smarter-dog-bookings/issues/1201).

## Customer adds a dog photo and trusted humans

On the portal dashboard a customer taps their dog's picture to add or change its
photo. The browser shrinks and re-encodes the photo as JPEG before upload, which
also removes EXIF data such as GPS location. The file goes into a new randomly
named object in that dog's folder in the private `dog-photos` bucket, and
`set_customer_dog_photo` points the dog at it. The previous file is then deleted.
Removing a photo is in the dog's Edit form. Customers can only use the folders
of their own non-archived dogs; staff can read and delete any photo. Staff see
the photo, so they can match the dog at the door, beside the name on the dog
card and inside a focused Today card. Collapsed cards do not sign the photo. Staff can also add or
replace a photo on an owner's behalf, with the camera button in the dog card's
header (the same resize and re-encode, a new random name in the dog's folder,
`dogs.photo_path` set by an ordinary staff update, the previous file deleted
afterwards; migration `20261121120000` lets staff upload). Staff cannot remove
a photo from the app yet. Signed
photo links last an hour, so both apps re-sign a photo shortly before its link
lapses and fetch one fresh link if an image fails to load.

The Trusted humans card lists people the salon linked (read-only, "Added by the
salon") and people the customer added. A customer adds someone with a first name,
an optional surname, a phone number and an optional relationship, and the person
is trusted as soon as they are saved ([ADR 014](../architecture/decisions/014-customer-added-trusted-humans-live-on-save.md)).
The phone follows the staff form's rule: a UK mobile is stored as +447…, a
broken mobile is refused, and other numbers need at least 10 digits. A customer
can hold six, and edits or removes them through the row's Edit button; the cap
holds under concurrent additions (`scripts/verify-trusted-contacts-concurrency.py`).
Nothing is looked up against existing customers and no customer record is
created. Staff see these people, marked "Added by customer", on the dog card,
booking detail and customer profile (where they can remove them) and in the
Inbox customer panel (shown, not clickable). If that list cannot be read, staff
see that it failed, with a retry, rather than "No trusted humans". A staff merge
keeps them on the surviving record.

Both features depend on migrations `20261115120000` and `20261115120100` being
applied to production before the portal change merges.

## Mobile booking entry and receipt

Marketing Book now opens `/book/new`; the customer authentication guard retains
that destination through sign-in and the existing account gates. On mobile the
cookie prompt reserves the measured quick-action bar height, keeping booking
clickable before consent. The dashboard's Choose this time carries an advisory
date and drop-off time into the wizard. Existing drafts take precedence; the
chosen dogs and current owner rules determine whether the time is still offered.

The time step keeps Back and Continue at the mobile viewport bottom. Continue
requires a currently available selection. The receipt uses the full first booking
ID returned by the server as its reference, including a grouped appointment,
and describes WhatsApp with text fallback consistently with review. Success,
waitlist and request receipts receive heading focus. Decorative paws are hidden
from assistive technology; the visible step count remains accessible.
