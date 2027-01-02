# Changelog

## Unreleased — staff reply holds: database, senders and website, switched off

- The staff inbox shows a card when a reply's outcome is unclear, with what is known and what staff or the owner can do. It cannot appear while holds are off and none is open. Three things change now. If a reply went but could not be saved to the chat, staff are told so. If an answer is lost, staff are told the reply may have gone. Pressing Send again on the same words carries the same ID until the outcome is known, so once holds are on it cannot go twice. Staff are also told if a reply went to a different number, or left older suggested replies waiting (#1694).
- `whatsapp-send` and `sms-send` now ask the database before sending a reply staff typed or an AI draft, and report what happened. WhatsApp and text delivery receipts are matched to the reply they belong to. While holds are off, a reply is refused if the database cannot be asked, and Twilio is asked to send a receipt again if the hold records cannot be updated. A WhatsApp message that was delivered no longer shows as failed when both receipts arrive together. Nothing else changes for staff or customers (#1694).
- Adds the records and permissions for stopping a second reply when the first one's outcome is unclear. The iPhone app does not use it yet (#1694).

## Unreleased — app deposits: each £10 is recorded once

- Card deposits in the iPhone app are still switched off. Before they are turned on, an unclear answer from Square now stays open instead of counting as a declined card, and a payment Square confirms late is matched to the exact attempt.
- If the deposit has already been paid another way, the extra £10 is refunded and the booking keeps the deposit it has.

## Unreleased — customer views replace direct table reads

- Customers now read their details, dogs and appointments only through `customer_profile`, `customer_dogs` and `customer_bookings`. The older customer policies on `humans`, `dogs` and `bookings` are gone. Staff access is unchanged.
- Messages, waitlist, deposits, calendar links, trusted people and notifications check ownership through those views. ChatGPT may ask for `customer_bookings` only.
- A browser tab or iPhone build from before the customer views shows no dogs or appointments until it is refreshed or updated.

## Unreleased — customer screens read dedicated customer views

- The customer portal, the iPhone customer screens, the ChatGPT connector and the card deposit check now read three new views, `customer_profile`, `customer_dogs` and `customer_bookings`. They hold the details customer screens use, with a fixed list of columns. Nothing looks different to customers or staff.

## Unreleased — text fallback: only after a definite WhatsApp failure

The hourly job that texts customers when a WhatsApp reminder, confirmation or cancellation fails no longer treats silence as failure. If WhatsApp accepted a message but has not confirmed it after six hours, staff get a to-do instead of the customer getting a possible second copy. Just before texting, the job checks the visit, the customer and earlier attempts again (#1660).

## Unreleased — recurring bookings save for the right dog

- Recurring Bookings on a dog's card now always saves for that dog. Before, if two dogs shared a name, the appointments could be saved for the other one. The dog's last booking, which fills in the service and time, no longer comes from a namesake either.
- If any date cannot be saved, the dialog stays open and lists those dates instead of saying every booking was created. Confirming again sends only the dates still to save.

## Unreleased — booking app: deposit refund wording

- The customer's deposit instructions and the WhatsApp message staff copy no longer call the £10 deposit non-refundable. Both now match the public Terms: at least 24 hours' notice gives a choice of a full refund or account credit, and with less notice the deposit is normally kept. How the app handles refunds has not changed (#1658, #1640).

## Unreleased — website terms: deposit refunds

- The public Terms no longer call the £10 deposit non-refundable. Cancelling at least 24 hours ahead gives a choice of a full refund or account credit. With less notice the deposit is normally kept (#1640).

## Unreleased — website terms: late collection and photos

- The public Terms no longer say a late collection may incur a fee, and say we only share photos of a dog with the owner's permission. Before, photos could be used unless the owner objected at check-in.

## Unreleased — puppy grooms for large dogs

- Customers and staff can book a Puppy Groom for a large dog at £38, on the website, through the WhatsApp booking form and, from its next release, in the iPhone app. It was not offered at that size before.
- The public website shows the £38 price, and its Terms say puppies must have had their second vaccinations before their appointment.

## Unreleased — email through Resend

- Email now goes through Resend instead of SendGrid (#1554). No email the app tried to send had ever been accepted: the SendGrid key was dead, and SendGrid no longer has a free plan. Messages, the order channels are tried in, and how outcomes are recorded are all unchanged. The Edge Function secrets are now `RESEND_API_KEY` and `EMAIL_FROM`.
- The repository notes now say that DNS is at Spaceship and the mailbox is on Spacemail, not Bluehost (checked 21 December 2026).

## Unreleased — staff Diary on the iPhone (phase D1)

- A new **Diary** tab in the iPhone app shows one day by slot and seat, laid out by the website's own seat rule, with a strip of the week's days, swipe and jump to any date, a now line on today, closed days, staff blocks, closures and extra slots. Tapping a dog opens the same sheet as Today, with the same moves, check-out and Undo. It reads one week at a time and writes nothing of its own ([plan](docs/plans/active/2026-12-15-iphone-staff-diary.md), [#1511](https://github.com/leamonline/Smarter-dog-bookings/issues/1511)).

## Unreleased — customer deposit instructions

- The booking receipt and dashboard now show one transfer per reference for the [outstanding dogs in each appointment](docs/product/user-flows.md#flow-02--customer-changes-an-appointment). Two £10 holds under one reference request £20 once. If the payment details cannot be verified, the customer can check again without rebooking.

## Unreleased — staff Inbox triage

- The Inbox opens on Needs you, with failed sends and drafts requiring review first. Failed sends explain the recovery available, stopped WhatsApp numbers stay in All open, and unread conversations are marked by a dot and bold name.
- The staff navigation badge counts open unread conversations.

## Unreleased — restore the legacy privacy-policy link

- Legacy `/privacy-policy` links, with or without a trailing slash, permanently redirect to the current `/privacy` page ([#1437](https://github.com/leamonline/Smarter-dog-bookings/issues/1437)).

## Unreleased — £10 deposits from the iPhone app

- A Debug build started with `-sandboxDeposits` can show the Square test payment screen for a booking with a deposit due. Customer builds still tell the customer that the salon will be in touch about payment. Card entry and Apple Pay are still to come.
- Cancel on an earlier day and the £10 is refunded. Cancel on the day, or not show up, and the salon keeps it (the same-day no-show rule, ADR 015). Move the appointment and the same £10 stays on the new booking. Staff can waive a deposit that has not been paid, or refund one that has, including one the rules had kept.
- Square payments remain switched off. See the [sandbox and rollout instructions](docs/ios-deposits.md) for migration `20261212153400` and the payment and refund checks required before activation.

## Unreleased — booking messages

- When a customer moves an appointment, the old booking no longer triggers a standalone cancellation message. The replacement confirmation and genuine cancellation notices are unchanged.

## Unreleased — staff website: no polling from a hidden tab

- A staff tab nobody can see (a background tab, a minimised window or a locked screen) no longer checks the booking rules or the inbox's opening days every minute. It checks again the moment someone looks at it, so nothing on screen is older than before. On 4 December an Inbox tab left open on a Mac overnight made about 2,100 such requests between midnight and 06:00, while the database was already struggling and shortly before it stopped answering.
- The Inbox no longer starts a second copy of the booking-rules check. It takes the daily dog cap from the salon settings the staff website has already loaded, and `bookingPolicyPollerMounts.test.ts` keeps the settings loading in one place.
- CLAUDE.md, `docs/README.md` and `docs/rollback.md` now say the encrypted database backup is daily (03:23 UTC), as `database-backup.yml` and `docs/operations.md` already did.

## Unreleased — iPhone staff Today: a calmer, safer screen

- The top of Today is one row: **back**, a **calendar tile** showing the day you're on (yellow on today), and **forward**. Tap the tile for a month view with a big **Today** button at the top, and tap any date to jump there. "Back to today", the big date heading and the date line are gone, because the tile already says the day, so the header is the same height on every day. The totals ("8 dogs · 1 gone home · £46 taken") sit under the tile with the full width.
- The salon's **dog mark** now sits at the left of the colour stripe at the top of Today and More, and the stripe shortens to fill the rest of the row. The customer screens keep the plain stripe.
- **"Didn't show" asks first.** The alert says two no-shows in 12 months put an owner on deposit and that Undo does not take them off it. Undo reverses the status but nothing switches the deposit tag back off except staff. It applies from the card's menu, from VoiceOver and from the detail sheet.
- The detail sheet opens to just under the calendar tile with everything on it: Done sits in the top row, the dog's name appears once, and the website link is a quiet footer. When an owner has no phone number it says so instead of leaving the Call button out silently.
- **Collected** dogs are a flat, quiet band instead of a raised white card, so the dogs still to do lead, and a tap opens a read-only receipt (what was taken, and how). Money still owed keeps its warning colour.
- **Cancelled** cards are less faded: their text measured 3.5:1 and 2.9:1 against 4.5:1 needed, and now clears 5:1. A test holds that floor.
- A closed or empty day no longer says the same thing four times.
- The **"Reconfirmed" button is now "Mark reconfirmed"**, on the iPhone and the website, because it read like a status, not something to press. The parity file is regenerated: four action labels changed and no status words.

## Unreleased — CI: browser tests run in the Playwright image

- The two browser-test jobs (`pr-production-smoke` on pull requests, `e2e` on `main`) now run inside Microsoft's official Playwright image instead of installing Playwright's system libraries from Ubuntu's package mirror on every run. On 24 November that mirror slowed to about 65 kB/s for an hour and a half, and the install step took 33 minutes instead of under one. A small `playwright-version` job reads the locked Playwright version so the image always matches it, including after a Dependabot upgrade. The browser cache steps are gone, as the image carries the browsers. If the version job fails, the browser jobs fail too rather than being skipped (`src/security/playwrightContainerCi.test.ts`).

## Unreleased — iPhone staff Today: two review fixes

- The iPhone More tab's **Calendar** now opens the calendar even in a fresh browser tab. The staff website still lands on Today once per tab, except for a link marked `?calendar` (`src/routing/todayLanding.ts`).
- At the largest text sizes a safety warning on a Today row wraps instead of being cut off.

## Unreleased — iPhone app: staff Today (read only)

- Staff who sign in to the iPhone app now land on **Today**: the day's dogs in appointment order with their status in words and the website's colours, safety warnings, and how long each dog has been where it is, exactly as the staff website's Today. Arrows move between days. Tap a dog for its details. A **More** tab opens the staff website for everything else. Nothing is changed from the phone yet. Plan phases S0 and S1 ([plan](docs/plans/active/2026-11-23-iphone-staff.md)).
- The Swift copy is checked against the website's own engine on a governed list of days (`staff-day-parity.json`), so a website change cannot leave the phone saying something different without a test failing.

## Unreleased — plan: the iPhone staff app

- A plan for the iPhone app's staff side ([plan](docs/plans/active/2026-11-23-iphone-staff.md)), for the owner's approval before any code: native for the salon floor (Today, status moves, check-out, staff notifications), links to the website for the desk (calendar, bookings, customers, reports, settings), in phases that each reach TestFlight, with a go/no-go after the first two.

## Unreleased — flyer visual language, step 4: emails

- The salon's emails (booking confirmed, cancelled, reminders, welcome) now arrive in the flyer's look: the blue and yellow stripe, the message on a white card on cream, a yellow "Book or manage online" button and the salon's address. The words are exactly as before, and a plain-text copy travels with every email for apps that prefer it. The staff waitlist alert gets the same look without the customer button. Details in the [plan](docs/plans/active/2026-11-22-flyer-visual-language.md).

## Unreleased — the website hero, tidied

- The homepage hero has one yellow button with "Easy peasy" handwritten beside it (the yellow tag that looked like a second button and the "quick and easy" sticker are gone), a "★ 4.9 on Google · Since 1982" line, the yellow swash under "gorgeous." only, yellow photo tape you can see on the blue, and a caption on the front photo only, so none is cut off. Details in the [plan](docs/plans/active/2026-11-22-flyer-visual-language.md).

## Unreleased — flyer visual language, step 4: the website

- smarterdog.co.uk takes on the flyer palette, keeping its bold full-width bands: the coral services and closing bands are now brand blue, the green Houndsly band a pale sky blue, and coral, teal-green and orange are gone from the site. Body text that was teal is the booking app's muted grey; every booking button is yellow.
- The flyer stripe runs across the top of every page, the homepage hero is in Poppins 900, and the handwriting is Caveat 700.
- 15 colour-contrast failures on the live site (coral headings, faded captions, yellow and coral links on Community, a white-on-green 404 button) are fixed. Details in the [plan](docs/plans/active/2026-11-22-flyer-visual-language.md).

## Unreleased — flyer visual language, step 3 follow-ups

- The yellow swash under the Bookings and Today date titles.
- The mini calendar and the week strip mark the selected day in brand blue with a ring; a full day is now charcoal instead of sky blue, so blue only ever means "selected".
- Solid cool-grey panels across the staff screens are now a warm grey wash, so they sit naturally on the cream page.
- Design-system ratchet ceilings lowered to the new counts.

## Unreleased — flyer visual language, step 3: the staff dashboard

- **Status colours are new** (staff need telling before this goes live): one hue per status in the flyer's print style. Expected is warm cream, Unconfirmed coral-orange, Confirmed and Reconfirmed periwinkle, Arrived green, Ready gold, No-show and Cancelled brick red, Collected grey. The words are unchanged and always shown.
- **Dog sizes**: Small and Medium are neutral letter chips; only Large is coloured (navy), on its chip, its calendar card's top edge and the modals that took their colour from the size. Reports charts use a light-to-dark blue scale.
- Brand blue marks the active tab and pressed chips; the flyer stripe runs across the top of every staff screen; every staff screen sits on the cream paper; staff sign-in gets the heavy hero titles and stripe; the empty Dogs and Customers directories show a mascot.
- See the [plan](docs/plans/active/2026-11-22-flyer-visual-language.md) for what is left for a follow-up.

## Unreleased — new wording on the booking confirm step

- The confirm step now says "Need to change your appointment?" and "We'll keep you in the loop!" in the owner's words (signed off 22 November 2026). The notice period comes from the salon's setting (24 hours by default) through the server, so the page never promises a deadline the system does not enforce. Under any other deadline rule, or before the server has answered, the server's own sentence shows, as before.
- A late cancellation "may mean we ask for a deposit on future bookings", matching the website Terms. Rescheduling is mentioned only when it is switched on.
- The messaging notice is new everywhere it appears (the confirm step and both sign-up/profile screens), and the booked screen's channel sentence follows it.

## Unreleased — flyer visual language, step 2: the customer portal

- The customer portal takes on the salon flyer's look ([plan](docs/plans/active/2026-11-22-flyer-visual-language.md)): the blue and yellow segmented stripe across the top of sign-in, the dashboard and every booking step; hero titles in Poppins 900; the flyer's mascot beside each service; selected dogs, services, dates and times in brand blue with a tick (yellow stays for Continue); one handwritten Caveat line on sign-in, the dashboard and the booked screen.
- "All booked in!" shows the dog's own photo in the taped polaroid when the customer has added one, with the service mascot on its corner. This needed a fix: the wizard dropped each dog's photo when it loaded them, so the screen could never show it.
- Motion is three single moves on the booked screen (the swash draws in, the polaroid settles, the mascot bounces once), all off under reduced motion. The looping floating paws are gone.
- Poppins 900 is registered under its own font name, so no existing heading changes weight. Barlow Condensed, which nothing used, is removed: 37KB out, 13KB of Poppins 900 in, so the app precaches about 24KB less.
- Staff screens are unchanged; they follow in step 3.

## Unreleased — flyer visual language: approved rules and plan

- Records the owner's approval (22 November 2026) of a visual language taken from the salon's printed flyer, for both the staff dashboard and the customer portal: the [plan](docs/plans/active/2026-11-22-flyer-visual-language.md) holds the 13 decisions, the exact values with their contrast evidence, and the four rollout steps.
- Rewrites the design-system rules that the new language contradicts ([design-system.md](docs/ux/design-system.md), [warm-colours.md](docs/ux/warm-colours.md)): brand blue for selection and the active tab, flyer motifs allowed by role, Poppins 900 hero lines, Caveat as the handwritten accent, and the one planned change to status and size colours. Each rule names the step that ships it.
- Documentation only. No code, token or screen changes.

## Unreleased — iPhone API contract and reminder push groundwork

- Documents which existing calls the iPhone app should use for customers and staff ([docs/ios-api-contract.md](docs/ios-api-contract.md)). The website is unchanged.
- Adds `device_tokens` so a signed-in person can register their own APNs token, and two edge functions (`register-device-token`, `apns-send`) that store it and can send a push. The Apple `.p8` key stays in Supabase secrets.
- Reminders can use that push instead of WhatsApp when `IOS_PUSH_ENABLED` is on, the customer has notifications on, and the app has been seen in the last 14 days. Otherwise WhatsApp, then SMS, then email, as today. The switch defaults off, so production reminders do not change until it is turned on.
- Needs migration `20261122120000` applied to staging before it is tried there. Do not apply it to production until go-live.

## Unreleased — dog photos and customer-added trusted humans in the portal

- Customers can add a photo of their dog by tapping its picture on the dashboard. Photos are shrunk and re-encoded in the browser (removing location data), stored in a private bucket limited to the dog's own folder, and removable from the dog's Edit form.
- Customers can add, edit and remove the people allowed to drop off or collect their dog, live on save (owner decision, [ADR 014](docs/architecture/decisions/014-customer-added-trusted-humans-live-on-save.md)). Contacts are stored apart from customer records and never looked up against them; staff see them marked "Added by customer" and can remove them, and a merge keeps them. Replaces the "temporarily unavailable" placeholder.
- The website's privacy policy now covers dog photos and the people customers add, including a section for someone a customer has added (what we hold, that they get no messages, how to have their details removed).
- Staff also see customer-added trusted humans in the Inbox customer panel; a failed read of that list says so, with a retry, instead of "No trusted humans". A photo save whose reply is lost is checked against the dog before its upload is deleted, and a finished upload no longer restores dog details edited while it ran. A concurrency gate proves two simultaneous additions cannot exceed the cap of six.
- Needs migrations `20261115120000` and `20261115120100` applied to production before merge.

## Unreleased — customer dashboard: next free slot, white cards, one edit pattern

- With nothing booked, the booking card shows the next free slot for the customer's dog beside "Book a groom" (the next 28 days, from the same reads and capacity rules as the wizard; nothing is shown if a read fails). Once a groom is booked, its Calendar, Reschedule and Cancel actions sit in a right-hand column from tablet width.
- Dashboard cards are white; colour stays on each card's icon square, leaving yellow for actions.
- One slogan, "Smarter grooming for a Smarter Dog.", under the greeting and in the footer (the footer said "Smarter grooming, Smarter Dog.").
- One edit pattern: a small Edit button at the top right of what it edits. My details moves its full-width "Edit details" button to the card header, and an empty email reads "Not added" instead of carrying its own "+ Add email" button.

## Unreleased — Undo on a Confirm puts the booking back to Booked

- On Today, confirming a Booked appointment that is still to come moves it on to Reconfirmed. Since staff saves started writing only the fields they name (#1192), pressing Undo cleared the confirmation but left the booking Reconfirmed. Undo now puts it back to Booked when that Confirm was what moved it on.
- If the booking has moved on between the Confirm and the Undo (the dog has arrived, say), Undo still clears the confirmation but leaves the newer status alone. The database makes that check as it saves, so this holds even when the check-in was made on another device and has not reached this one yet.

## Unreleased — Today's date and Availability share one line on phones

- On phones the Today header no longer drops Availability onto its own line: the date uses a short weekday ("Wed 18 November", or "Wed 18 Nov" on the narrowest phones) and sits beside the button, so the header is 50px shorter and the first dog card 50px higher. Screen readers still hear the full date; tablet and desktop are unchanged (N-06).

## Unreleased — three small layout fixes from the UX audit

- Sign-up: the dog step names the details still needed under the greyed-out button, and the birth year offers "Not sure" for dogs of unknown age, which switches the month off; a real year still needs its month, so a year is never dropped (N-13).
- Website FAQ: the closing "Got a question?" band leads with WhatsApp (N-14).
- Calendar: every all-clear link in the summary strip uses one calm colour, so "All sorted" is no longer red (N-22).

## Unreleased — one name each for Today and Bookings

- The staff landing screen is now "Today" in the menu, heading and browser tab (was "Daily Brief"), matching its address and keyboard shortcut. It also fits the phone menu on one line.
- Instructions that sent staff to "the diary" now say "Bookings", the menu's name for the calendar: Settings → Hours and Holidays, the Inbox booking pane and its messages (audit N-24).

## Unreleased — no-shows no longer raise the status alert on Today

- A no-show was listed in Today's red "needs its status fixed" alert as well as on its own card. Terminal statuses (Cancelled, No-show) are now left out of that alert, which keeps it for statuses nothing recognises (audit N-34).
- A day whose only booking is a no-show still shows the no-show card instead of "No bookings on this date".

## Unreleased — UX/UI audit, second pass

- Record the [11 November second-pass audit](docs/research/2026-11-11-ux-ui-audit-second-pass.md): live website and sign-in evidence, new findings and an adversarial check, building on the 10 November audit.
- Tell website visitors that booking starts with an account and a sign-up check, name the real services in link previews and widen the phone menu button.
- Point locked-out customers to WhatsApp instead of a phone call, and set honest expectations around the sign-up wait.
- Call the paying person "Customer" across the staff app (was Humans, client, human and owner), keeping "Trusted humans" for collectors, and list the four bookable services in the Terms.
- Make staff error text readable, describe held AI drafts in plain words and correct the unknown-status warning's grammar.
- Appointment operations, auth behaviour, the engine, message senders and operational colour tokens are unchanged.

## Unreleased — UX/UI audit and safe presentation fixes

- Record the [10 November UX/UI audit](docs/research/2026-11-10-ux-ui-audit.md), sample screenshots, historical rechecks and live-access limits before changing the UI.
- Align main website booking actions with the existing yellow, clarify homepage walk-ins and use UK cookie spelling.
- Name customer cancellation fields, make signup/size guidance accurate and raise appointment detail labels to 12px.
- Explain WhatsApp reply-window and delivery limits, enlarge template controls on touch, and describe the selected staff date accurately.
- Keep appointment operations, auth, approved message bodies and operational colour tokens unchanged.

## Unreleased — the Customer Portal switches now do what they say

- Settings → Customer Portal saved "Allow cancellations" and "Allow
  rescheduling" to one table while the database checked a legacy setting no
  screen writes. Switching cancellations off changed nothing for customers,
  and "Allow rescheduling" was not enforced anywhere.
- The cancel and reschedule commands now read the table Settings writes. Each
  switch governs only its own action: cancellations off leaves rescheduling
  available, and the reverse.
- A reschedule refused because the switch is off has its own code (`SDR05`)
  and its own wording in the booking wizard.
- Deadline behaviour is unchanged: the notice hours still close rescheduling
  only, and a customer can still cancel until the appointment starts.
- Migration `20261110140000` has to be applied to production by hand before
  this merges. It replaces two functions and touches no table or row. Before
  applying, check that the legacy setting and the Settings table agree, or the
  change will alter live behaviour the moment it lands.

## Unreleased — a booking with no status still gets its reminder

- A booking whose status is NULL is an ordinary booked appointment. The
  database already treats it that way. The queries that choose tomorrow's
  reminders, the nightly reminder, the manual reminder and the collection
  notice were skipping it, so that customer could get no message.
- Those queries now keep a NULL status and still leave out the same
  cancelled, no-show or completed appointments they left out before.
- If the WhatsApp reminder for that booking fails, the text chase sends too.
  Nobody else is added to a reminder or a collection notice.

## Unreleased — a delivered WhatsApp reminder is no longer chased or repeated

- On 1 November 2026 Meta reported a day-before reminder undeliverable (131026)
  and seconds later delivered and read it. The log row stayed `failed`, so the
  hourly SMS chase texted the customer and the 19:00 pass sent the WhatsApp a
  second time.
- `reminder-sms-fallback` now checks Meta's delivery status for `failed` rows
  too, and does not text a message Meta shows as delivered or read.
- New trigger `reconcile_notification_log_on_meta_delivery` puts a log row back
  to `sent` when its message leaves `failed` for `delivered` or `read`, only for
  rows the Meta failure reconciliation itself marked, and never over a resend
  that already holds the slot. Migration `20261101120000` has to be applied to
  production by hand before the next reminder run matters; no backfill is
  needed (one production row fit and a resend already blocks it).

## Unreleased — WhatsApp cancellation notices, off until the flag is switched on

- When the salon cancels (`bookings.cancellation_cause` is `salon`) and
  `CANCELLATION_WHATSAPP_ENABLED` is `true`, the customer can be told on the
  already-approved Meta template `booking_cancelled_v1` (English UK, Utility).
  Do not resubmit it. The wording apologises, so a cancellation the customer
  asked for, and any row with no cause, stays on SMS then email. The flag
  stays off until it is set, which can happen once this function is deployed.
- The WhatsApp date includes the time when the booking has one (`Monday 16
  June at 10:00am`). The text and the email keep the existing short sentence.
- If WhatsApp is unavailable or Meta rejects the send, the notice still goes
  by SMS, then email, on the same log row. `sent` is written only when that
  provider accepts. The hourly SMS chase does not text a cancellation Meta
  has already accepted.
- Reschedule cancellations are still skipped. The approved body is in
  `docs/whatsapp-templates/booking_cancelled_v1.md`.

## Unreleased — staff replies block overlapping WhatsApp AI drafts (#1063)

- Automatic WhatsApp drafting now stops before the model call when a marked
  staff reply already answered the triggering inbound message.
- If staff answer while the model is running, its result is retained only as a
  superseded audit draft; it cannot update memory, stage a booking action or
  send another reply. Guard lookup failures fail closed.
- Staff-requested **Generate reply** remains available on demand, and existing
  STOP acknowledgement and pending-booking safeguards are unchanged.

## Unreleased — CI credential isolation rollout complete (#1125)

- The production Supabase credential is now reachable only from trusted `main`
  workflows through the main-only `supabase-automation` environment; the old
  broad token is revoked and staging has its own token with no production
  authority. Pull request code is never checked out or run by the privileged job.
- Operational proof is recorded in the completed plan: cross-project 403
  isolation on both tokens, exact-head `migrations-applied` checks on real pull
  requests, and a synthetic tampering PR that stayed inert. No migration,
  application or customer-data change.

## Unreleased — Readable safety area on the day card

- The day card's safety note is now a full-width, 44px-minimum target showing up
  to two warnings in words, most important first. When they cannot all be read it
  says "Review safety instructions before handling · N alerts" instead of cutting
  words off. Card height (144px) and every original note are unchanged.
- Warnings are ordered by what staff recorded (handling restriction, behaviour,
  then softer notes); nothing is inferred, reworded or dropped.
- A delivery-failure flag beside a safety note becomes an icon so safety keeps the width.
- New `--spacing-touch-target` token (44px). The directory chip is 12px text with
  a 44px touch floor on coarse pointers and uses the shared focus outline.

## Unreleased — iPhone controls and Daily Brief hierarchy (#1142)

- Dogs/Humans search gets a full-width phone row and restores focus when cleared.
- Header and Settings save actions use shared button behaviour; yellow leads
  directory and customer booking actions. Disabled controls keep readable labels.
- Error recovery names the operation and uses wrapping, touch-sized controls.
- Daily Brief separates urgent attention from quieter totals and reduces header
  overhead, preserving card geometry, status meaning and booking behaviour.
- Customer CAPTCHA widget failures show recovery guidance; no-click promises
  are removed. The original capture cause and a normal-device challenge remain
  unverified; see the [investigation](docs/research/2026-10-27-sign-in-security-check.md).
- Current visual rules and component usage now distinguish source from old exports.
  No migration, new decoration, customer-data change or provider configuration change.

## Unreleased — customer screens load on demand (#1073)

- Sign-in no longer downloads the dashboard, booking wizard or onboarding
  screens before they are needed. Account gates and routes load their own
  screens under the existing loading indicator and chunk-error recovery.
- Local production-build measurements and their limits are recorded in
  [the loading report](docs/research/2026-10-25-customer-screen-loading.md).

## Unreleased — readable error text

- Inline form errors (`InlineError`) now set their text in the readable coral
  (`--color-brand-coral-text`, 4.6:1 on the coral wash) instead of plain coral
  (2.9:1).
- The `ErrorBanner` title is dark red (6.8:1 on the pale red panel) instead of
  the bright red (3.95:1). Panel, border, buttons, wording and behaviour are
  unchanged.
- No migration. Colour only.

## Unreleased — readable colours, focus and tap targets (#1079)

- Danger buttons (`<Button variant="danger">`, `.btn-danger` and the portal's
  `.portal-btn--danger`) fill with the darker coral so their white label passes
  AA, and hover goes deeper still (`--color-brand-coral-deep`).
- Focus outlines are a 3px charcoal ring on light surfaces and white on the
  charcoal header; meaningful selected-state borders are charcoal, not yellow.
- The portal's green and WhatsApp buttons use charcoal labels. Solid success
  badges, WhatsApp links and semantic muted text use darker shades that pass
  AA on white and cream.
- Inline links without a class, and the `Button` link variant, are underlined
  before hover; `--color-text-link` is the deep sky blue.
- An unrecognised booking status reads "Unknown: …" on its own warm tint
  instead of looking Collected.
- Safety-alert tints are chosen by meaning (`behaviour`, `caution`,
  `information`) rather than by matching a colour string.
- Under 640px the 10–11px metadata steps grow to 12px; on touch screens buttons
  get a 44px tap area.
- `--color-brand-ink` is the canonical charcoal; `--color-brand-purple` and the
  other old names keep working. The website's yellow and coral now match the
  booking app.
- No migration.

## Unreleased — PostHog mirror of the booking-wizard funnel

- The customer booking wizard can now send its existing funnel steps, blockers
  and confirm failures to PostHog as `booking_funnel_step`, for funnel charts
  and device/referrer breakdowns. `booking_funnel_events` stays the source of
  truth for the staff Funnel report.
- Off until `VITE_POSTHOG_KEY` is set in Vercel production. Cookieless, no
  customer identifiers, no autocapture or replay; see
  [docs/product-analytics.md](docs/product-analytics.md).
- No migration.

## Unreleased — a staff reply clears the AI drafts it answers (#1063, Step 1)

- When staff reply to a customer from the inbox, by typing or by approving a
  draft, the conversation's older AI drafts stop waiting for approval, so no
  one sends a second, overlapping reply later. The "needs eyes" count drops
  with them.
- STOP acknowledgements, drafts with a booking proposal still to resolve and
  drafts written after the reply are kept. The AI's own sends, templates and
  failed sends change nothing.
- No migration. Staff replies are now marked in the stored message so the
  agent can recognise them in a later step.

## 19 October 2026 — staff booking and phone inbox controls

- Explain missing booking selections beside Confirm and share the explicit
  capacity-override dialogue between the drawer and slot menu (#1003).
- Keep AI draft decisions above the composer, contain scrolling filters, enlarge
  touch controls and reduce inbox header space (#1002).
- Rechecked #1006: the client refusal-copy fix is merged, but structured database
  refusal codes remain outstanding; the issue must remain open.


## Unreleased — STOP acknowledgement after repeated lost responses (#1028 review follow-up)

- A genuine STOP whose confirmation was lost on every retry, and whose event
  staff then reset, still gets its acknowledgement draft. The agent now asks for
  the draft whenever it handles a STOP, applied now or already applied, and the
  database keeps it to one per STOP message and refuses it after a re-enable.
  No migration, and nothing is sent to the customer automatically.

## Unreleased — WhatsApp STOP acknowledgement races (#1026 review follow-up)

- A "your messages have stopped" draft can no longer be queued after staff
  have switched the number back on. The database now refuses it atomically with
  the re-enable, so it cannot occupy the staff queue or be sent by mistake.
- A STOP whose confirmation was lost on the way back to the agent still gets its
  acknowledgement draft when the agent retries, and never more than one per STOP
  message. Nothing is sent to the customer automatically.
- Needs migration `20261017120000_whatsapp_stop_ack_guards.sql` applied to
  production first (expand-only: one trigger, one partial index).

## Unreleased — honest booking refusals for account problems (#1006)

- A customer whose account is awaiting approval, whose profile is incomplete,
  whose dog's size is unconfirmed, or whose chosen dog is not on their account,
  is now told that, instead of "that slot isn't available anymore".
- Those refusals are no longer written to the turned-away-demand log, so
  report 2F stops counting them as lost bookings.
- Portal and WhatsApp Flow vocabularies stay in step. Not yet done: the booking
  RPC does not emit `DETAIL` codes for these four refusals (that needs a
  migration to a write-path function and the owner's production apply); the
  message-based recognition here is the documented fallback until then.

## Unreleased — WhatsApp opt-out follow-ups (#1016)

- Merging two customer records no longer loses a STOP: if either record
  asked on WhatsApp for messages to stop, the kept record does too, with the
  earliest STOP time.
- Staff can no longer untick WhatsApp on a record linked to a conversation
  that said STOP, even when the record's own number is different. Switch the
  number back on through the audited re-enable instead. A link still never
  switches anyone off on its own.
- A STOP is applied once per WhatsApp message. If processing a STOP fails
  part-way and is replayed later, it no longer switches WhatsApp off again
  after staff have switched it back on with the customer's permission.
- Switching a number back on clears its leftover STOP acknowledgement draft
  from the queue.

## Unreleased — cancellation notices fail closed and join the SMS safety net (#989)

- `notify-booking-cancelled` (and the dormant `notify-booking-ready`) no longer
  log a Twilio WhatsApp notice as `sent` when Twilio accepts it. Twilio's 2xx
  means queued, and the Twilio channel has no delivery receipt here, so the row
  stays `pending` with the Twilio SID and a note saying why; the existing
  pending reaper fails it after ten minutes. A Twilio rejection now records
  Twilio's own reason. The cancellation wording is stored on the row.
- `reminder-sms-fallback` chases `cancelled` notices as well as reminders and
  confirmations, claiming a `cancelled_sms_fallback` row first, and only while
  the booking is still Cancelled (a restored booking is not texted that it was
  cancelled). Migration `20261014100000` adds the trigger type to the
  `notification_log` CHECK and makes the reaper keep an `error_message` the
  sender already wrote instead of overwriting it with "send interrupted".
- The safety net now texts only a customer who has SMS switched on, has a
  phone and has not opted out of SMS: the same rule as every other SMS
  (`recipients.ts` `channelAvailableFor`). It previously checked only the
  phone and the SMS opt-out, so it could text a customer who never chose
  SMS. This applies to reminders and confirmations as well as cancellations.
- Trade-off, by design: until the cancellation moves to a Meta template, a
  customer whose Twilio WhatsApp did arrive also gets the SMS an hour later.
  The Delivery issues card says "not confirmed as delivered", in its summary
  and screen-reader label too, when every row on it is unconfirmed.
- A booking cancelled, restored and cancelled again gets one SMS, carrying the
  newest notice (two identical claims made the unique index refuse both). The
  booking's status is read again after the claim and just before the send, so
  a restore in between deletes the claim (so it never shows as a failed
  cancellation) and sends nothing.
- Resending from a booking's delivery card resends the notice an SMS fallback
  row carried (`cancelled_sms_fallback` → `cancelled`), which the resend
  function accepts; the raw fallback name was refused with a 400.

## Unreleased — legacy four-zone salon board deleted (#995)

- `src/components/views/today/board/` (eleven files, about 2,300 lines plus
  its 543-line test), the build-time legacy-board feature flag and its
  `VITE_` switch are gone. The stack has been the only
  `/today` surface since September; the flag could never be flipped in an
  incident anyway (inlined at build), so a Vercel rollback was already the
  real escape hatch. The `TodayView` chunk shrinks from 107.6 kB to 76.4 kB.
- `salonBoard.ts` keeps only what the stack still reads (zone vocabulary,
  `buildBoardTokens`, attention summary, zone counts, `tokenActions`, the
  reversal map); the drag and slot-grouping helpers went with the board.
  `NeedsAttentionSummary`, `UnknownStatusRecovery` and `EndOfDayFacts` moved
  up a level because the stack uses them.
- The page tests, which still drove the board, now exercise the stack.
  Loading state is a card-shaped skeleton instead of token ghosts.

## Unreleased — draft local database release alternative (#1024)

- Retain the working hosted production reviewer gate; this draft alternative
  is not adopted and does not recommend replacing it. The 15 October reviewer
  limitation is historical; the gate was available and used successfully by
  16 October.
- Added strict hashed release packages, read-only GitHub/source validation and a
  signed macOS user-presence credential helper with no unattended fallback.
- Shared migration engine now holds one PostgreSQL session lock across per-file
  atomic writes and final verification. Proposed separately installed attempt
  records prevent local approval replay, including reapply; the merge gate refuses
  failed/unknown local postconditions even when SQL is recorded. New production
  Actions releases additionally require successful verification of their exact run
  attempt before the migration gate passes; historical provenance stays compatible.
- Added disposable PostgreSQL failure/concurrency tests and operator setup/recovery
  documentation. Human unlock, signing/enrolment, bootstrap installation and staging
  acceptance remain outstanding; production execution and workflow retirement are
  not authorised by this implementation.

## Unreleased — Staff can switch WhatsApp back on (#1016 follow-up)

- The customer profile now leads with a notice when WhatsApp is switched off
  (rose when they said STOP, slate for any other reason) and the header
  carries a "WhatsApp stopped" / "WhatsApp off" badge. In the inbox, a thread
  whose sends are refused shows a banner in place of the 24-hour banner; it
  works on the chat’s own number, so it covers a number with no customer
  record, and points to the profile of a linked customer saved with another
  number.
- "Switch WhatsApp back on…" opens a dialog that lists everything the
  re-enable covers (the number’s first and latest STOP, and every
  switched-off record on it with its reason) before staff record how the
  customer gave permission again (at least 10 characters, sent as written).
  It sends exactly that scope; if anything changed, the number said STOP
  again, or the connection dropped, it reads the scope again and shows the
  result instead of retrying. A new STOP clears the note; a STOP it has
  already shown is never taken for a new one once a re-enable clears it. In
  the inbox, a linked customer saved with another number is named in every
  outcome, since sends in the chat stay refused for them.
- What happened is taken from the re-enable audit log, never from a record
  no longer being listed: a record also leaves a number when its phone
  changes, and stays switched off. A record is shown as back on only when an
  audit row proves it (rows for the number, or listing the record under any
  number) and it reads as switched on now; one that left and is switched off
  now is named as such, with a button to open its profile ("their number may
  have changed"), and one merged away or deleted is named as no longer on
  file, with no button. A profile whose own record is found back on, or no
  longer on file, is not called out of date. After a dropped connection the
  dialog finds its own row (who sent it, its note, exactly the records it
  sent), so a request that lands late is reported as this one, never as
  someone else’s, a scope read served just before it committed is read
  again, and one followed by a new STOP says it went through and is off
  again; it is reported as done only when nothing on the number is switched
  off now. Another re-enable is described neutrally ("has already been
  switched back on"). If the audit or the records cannot be read, nothing is
  changed on screen and staff check again.
- The profile header’s "WA" wa.me link is hidden while WhatsApp is switched
  off, so staff cannot message a stopped number from their own phone.
- The "E" shortcuts (profile edit mode, inbox "Mark complete") no longer fire
  through a dialog stacked over them.
- Depends on migration `20261014120000_whatsapp_number_opt_out` being live in
  production (#1016); adds no migration of its own.

## Unreleased — WhatsApp opt-out enforced at the send boundary (#990)

- `whatsapp-send` now looks up the recipient (by `human_id`, through the
  conversation, or by phone however it was typed) and refuses with
  `409 whatsapp_opted_out` when `humans.whatsapp_opted_out` is set, in every
  mode and for every caller. Previously only the notify-* functions honoured
  the flag, so staff template/compose sends and the agent's own modes could
  still message an opted-out customer. Staff may pass `override_opt_out` for a
  message the customer must still receive, except to a number that said STOP;
  AI-initiated and internal-secret sends cannot. Any customer record on a shared number counts, and a
  failed lookup refuses the send (503) rather than sending unchecked.
- The agent recognises a customer asking us to stop: the carrier words, and
  requests aimed at our messages such as "don't send me any more messages" or
  "I no longer want to receive messages". Salon phrases such as "unsubscribe
  me from the waiting list" are not stops. On a STOP the agent stores the
  opt-out on the number (`whatsapp_conversations.whatsapp_opted_out_at`, new)
  and on every customer record with that number, reads both back, switches
  auto-send off, sends nothing, and leaves staff one acknowledgement draft.
  Send on that draft, unedited, is the only exception, once per STOP: a
  second acknowledgement is refused (`409 stop_acknowledgement_already_sent`)
  once one has been sent since the number's current STOP, and it is refused
  (`409 stop_acknowledgement_stale`) once the STOP has been lifted. A STOP in a batch is
  handled before the batch's other messages; a redelivered STOP does not stop
  the number again after staff re-enabled it.
- Migration `20261014120000_whatsapp_number_opt_out` (apply to production
  before merge):
  - adds the number-level suppression;
  - adds `whatsapp_phone_key` and triggers that carry a STOP to any customer
    record created with, or changed to, that number. These work by number
    only, never by a conversation's link, and are serialised per number
    against concurrent writes;
  - refuses any ordinary edit that would undo a STOP (an untick, including
    after a number change; relabelling its reason; clearing the number's
    suppression; moving its conversation to another number). Re-enabling is `staff_reenable_whatsapp_number`: staff
    confirm every opted-out record on the number (shown by
    `staff_whatsapp_number_opt_out_scope`) and the latest STOP it showed,
    and record the customer's renewed
    permission, audited in the new `whatsapp_opt_out_reenables`;
  - adds a unique index allowing one pending acknowledgement per conversation.
- A refused send shows staff its reason in the inbox. Policy and detector live
  in `_shared/optOut.ts`; `whatsapp-send` is split into an `index.ts` shim and
  a tested `handler.ts`, like the agent.

## Unreleased — database backup posture and weekly encrypted dump (#986)

- New `docs/operations.md` records the production database's backup posture
  (plan tier, automated backups, PITR; a checklist the owner fills in from the
  dashboard), the restore procedure into a scratch project and a drill log.
- New `database-backup.yml` workflow: a weekly `pg_dump` of the production
  schema and data under the approval-gated `production` environment, encrypted
  on the runner with `age` to `BACKUP_AGE_PUBLIC_KEY` and kept as a 90-day
  Actions artifact. Skipped entirely until the repository variable
  `DATABASE_BACKUP_ENABLED` is `true`; nothing changes on merge.

## Unreleased — Geoapify address suggestions (#944)

- Signup and profile completion search a typed UK address using Geoapify's free
  plan, with provider/data attribution and manual entry for missing premises.
  Searches run on Find address or Enter, not on each keystroke.
- Only premises with a street and usable UK postcode can be selected. Every
  suggestion needs confirmation; changing a query clears its old selection and
  late responses cannot replace newer search/manual details.
- The existing Edge route accepts address text and legacy postcode requests.
  Its Geoapify key stays server-side, with rate limits, a bounded upstream wait
  and diagnostics that omit keys, queries, URLs and provider bodies.

## Unreleased — staff are told when a customer waits on a dog size (#963)

- The WhatsApp booking Flow now raises the same "Confirm size" to-do when it
  hides a dog from its pet picker for having no size, and tells the customer
  the team has been asked once a to-do is open for every hidden dog.
- The one-tap "Confirm Medium" button names the breed it is judging against and
  only lands while that breed is unchanged, as well as the estimate.

- A customer whose dog has no confirmed size can still not book it online, but
  staff now get one "Confirm size" to-do per dog, naming the dog, breed, owner
  and the owner's estimate. The booking wizard says "We're confirming their
  size" only when that to-do exists, and never promises online booking for a
  pregnant dog. Previously it said "message us first" and staff were not told.
- Staff can confirm the owner's estimate in one tap from the dog card. The
  write is guarded, so a size set by someone else, a new estimate or an
  archive since the card opened is never overwritten.
- Setting a size or archiving the dog ticks the to-do off; renames, breed
  corrections and owner merges keep its wording current.
- A newly added dog whose size the server derived from its breed is bookable
  straight away; it used to stay greyed out until the page was reloaded.
- Rewording an open to-do (a rename, a breed correction, an owner rename) now
  only updates the row that is open; it can no longer recreate a to-do staff
  ticked off at the same moment. `salon_todos.dog_id` also gets a full index
  behind its foreign key. Migration `20261010210000`.
- `dogs.size` remains staff-only; capacity, pricing and the booking gates are
  unchanged. Migrations `20261008120000` and `20261010210000`; see
  [`docs/dog-size-confirmation.md`](docs/dog-size-confirmation.md).

## Unreleased — booking and modal resize continuity (#964)

- Customer and staff booking drafts now have browser coverage while crossing
  the 640px, 768px, 1024px, 1280px and 1440px layout boundaries, including
  folding-phone cover and open widths.
- Routed dog and human profiles restore focus to the remounted directory
  control after their sheet or modal closes, including on mobile Safari.
- The production-build pull-request gate now runs the booking and modal
  continuity journey on mobile WebKit as well as Chromium.

## Unreleased — customer signup validation and address recovery (#942)

- Continue now identifies missing owner details and focuses the first field to
  correct, including email, policy agreement and the conditional referral text.
- Address and postcode survive Back from the dog step and signup draft
  restoration. Manual entry remains available during postcode service failures.
- Postcode provider authentication, credit, quota and malformed-response failures
  use the existing upstream-error recovery instead of reporting no addresses.
  Provider diagnostics log bounded codes without exposing the key or address.
- Password-policy failures are distinguished from confirmed breached passwords;
  breach warnings clarify that they do not mean the salon has had a breach.

## Unreleased — re-lock two internal capacity helpers

- `get_seats_used` and `has_large_dog` are internal to the capacity engine and
  were revoked from logged-in users in June 2026. The 19 September no-show
  migration re-issued them with the customer-RPC grant pattern and quietly
  re-exposed both; the Supabase advisor baseline caught it. Migration
  `20260929170000` restores the lock. No caller is affected: nothing in the app
  or edge functions calls either directly, and the functions that do run as the
  definer. Guarded by pgTAP 232 and the internal-helper section of
  `customerCapacityReadDisclosure.test.ts`.

## Unreleased — `npm run dev` runs on sample data by default (#875)

- `npm run dev` now always serves the deterministic sample data, even when
  `.env.local` holds production credentials, so a dev session can no longer read
  real customers or send them real WhatsApp, SMS or email by accident.
- `npm run dev:live` is the explicit way to connect to the project in
  `.env.local`; while connected, a red "LIVE DATA" banner names the project.
  Production builds are unchanged.
- Production edge functions no longer accept browser calls from `localhost`
  by default. A function that genuinely needs one sets its `*_ALLOWED_ORIGINS`
  secret explicitly.
- Vercel preview builds run on sample data, and the build refuses to deploy a
  preview that would connect to production, or a production build that would
  serve sample data.

## Unreleased — recover a mistaken no-show from the day stack (#876)

- No-shows remain in their appointment position on `/today` and offer a clear
  **They turned up** action. The correction restores the booking to `Booked`,
  clears the no-show reason and then offers the normal **Arrived** action.
- The action model now represents a day-stack booking with no board zone
  explicitly. This keeps the legacy board's zoned token contract intact and
  prevents a placeholder zone from granting unrelated board actions.
- Legacy `Cancelled` rows carrying a `No-show` reason get the same recovery;
  ordinary cancellations and completed bookings remain outside the stack.

## Unreleased — payment change history and operator recovery (#879)

- Production now records before/after payment
  values for every successful booking insert, payment change and deletion.
  A staff-only recovery command restores a recorded before-state with a reason,
  checks for intervening changes and appends its own evidence.
- Existing payment/reporting semantics remain unchanged. History started on
  27 September 2026; no historical repair was performed. Records currently have
  no automatic expiry; retention and authorised disposal remain a follow-up.
  See the [operator runbook](docs/payment-history.md).
- Staff can review that history inside booking details and restore the complete
  payment state from before an incorrect update. Corrections require a reason,
  stop if another payment change occurred during review, refresh the booking on
  success, and clearly state that they do not charge or refund anyone.

## Unreleased — mini invoice records the money taken, not the appointment value (#874)

- The mini invoice on `/staff/today` now writes the amount actually received
  to `paid_amount`, not the appointment's gross subtotal. On a deposit-paid
  visit the till only takes the balance, so "collected today" and the
  "collected by method" report overstated takings by the deposit. The deposit
  stays in `deposit_amount`, and the check-out chain already wrote the balance,
  so the two payment surfaces on `/today` now agree. Fixed going forward only:
  no historical rows are rewritten, though re-saving an older invoice records
  the balance.
- `buildTakingsByMethod` prices a legacy paid row with no recorded amount at
  the dog's agreed price, then the Settings price, instead of the hard-coded
  price table.

## Unreleased — changed specs run on tablet and mobile at PR time (#895)

- Run the Playwright specs a pull request changes on the `tablet` and
  `mobile` Chromium projects in `pr-production-smoke`, in a third invocation
  after the desktop and WebKit ones. A spec was only exercised on narrow
  viewports after merge, so one written against the desktop layout could pass
  its own pull request and then fail `e2e` on `main` for every merge that
  followed; #894 fixed one that had done so for seven merges. The selection
  (merge base with the base branch, deletions dropped; a Playwright config or
  e2e helper change selects every spec) lives in the merged workflow, and the
  projects come from the full matrix every branch already carries, so no
  PR-smoke config change was needed. A pull request that changes no spec sees
  no new work.
- Let `scripts/assert-playwright-pr-smoke-results.mjs` accept viewport-gated
  skips when `PR_SMOKE_ALLOW_SKIPPED=1`, set by that run only; the desktop
  and WebKit steps still fail on any skip. A guard test executes the selection
  step's script with a stubbed `git` and checks the assertion in both modes.

## Unreleased — brand reskin, steps 2, 4, 6 and 9 (#896)

- Swap the brand token values from purple/cyan to charcoal, cream and sky
  (`src/index.css`, `customer-portal.css`). Every token name is kept, status,
  size and safety colours are untouched, and `--color-sd-ink-light` is darkened
  to hold 4.5:1 on the new cream paper.
- Headings now render in Poppins, the wordmark's own face, and Barlow
  Condensed 800 is added as `--font-hero` for later hero lines. Both are
  self-hosted woff2 (latin + latin-ext) with their OFL licences. The Quicksand
  files and every hardcoded `'Quicksand'` stack are gone; display type is
  read from the `--font-display` token throughout.
- The customer portal no longer reads an unknown state as an empty one. After a
  failed fetch the dashboard withholds "nothing booked" / "no dogs yet" and the
  actions derived from them — including the phone's sticky booking bar — instead
  of inviting a duplicate booking beside an error banner. Success is tracked per
  request, so an unrelated failure cannot silence a list that loaded, and rows
  that did arrive still render. Portal and wizard gradients, polaroid stripes,
  the sticky-bar fade and the skeleton shimmer move onto the new palette.
- The marketing site under `website/` takes the same palette and Poppins
  headings. `cyanText` joins its colour system so type and links use a blue that
  clears 4.5:1 while the brighter sky stays on surfaces and tape, and the error
  boundary stops dimming its own copy with `opacity`, which had been holding its
  WhatsApp link well below the contrast floor.

## Unreleased — Daily Brief appointment stack (#891)

- Overlap future appointment cards at the bottom of the available scrollport,
  with fixed-height headers and reserved welfare-warning space.
- Animate selection and tie card separation directly to pull-to-refresh distance;
  retain readable tap targets, long-day scrolling and reduced-motion support.
- Preserve appointment actions and expose complete safety notes in the existing
  details area without changing header dimensions.

## Unreleased — mobile Inbox composer (#884)

- Keep multi-line replies and Send reachable when a phone keyboard reduces the
  visible viewport. Remove duplicate mobile thread navigation, compact the
  header and allow draft/header content to yield space to the composer.
- Correct textarea padding/border sizing and add visual-viewport clipping checks
  alongside existing draft, focus and navigation continuity tests.
- Hide the phone toolbar and nav strip while the on-screen keyboard is up and a
  text field has focus, so the conversation being replied to keeps most of its
  height instead of collapsing under chrome that cannot scroll away. Measure the
  Inbox shell before first paint so it no longer flashes at content height.
- Re-read the viewport a few times after any keyboard event, because iOS
  reports the visual viewport as the keyboard starts to move and not when it
  lands: measured once, the reply box sat exactly under the keyboard on a real
  iPhone. Re-pin the message log to the newest message as it shrinks, and keep
  the status-bar inset while the toolbar is hidden.
- Add an opt-in viewport readout (`?vvdebug=1`, staff shell only, geometry
  only) that shows — and reports to Sentry — the visual-viewport, scroll and
  composer numbers under a real phone keyboard, so the next report of the
  reply box hiding comes with figures rather than a screenshot to infer from.
  (Shipped to production in #888 on 20 September 2026. Superseded — removed
  the same day, see below.)
- Suppress iOS Safari's automatic zoom on field focus with `maximum-scale=1`,
  applied at boot on iOS only. A real iPhone zoomed ~1.18× on tapping the
  reply box despite every field computing at 16px; once zoomed, no layout
  keeps the composer above the keyboard. iOS keeps pinch-zoom regardless;
  Android, which would lose it, is untouched.
- Wrap long unbroken URLs inside WhatsApp message bubbles. A customer-portal
  link is one ~90-character word; as a flex item the bubble's minimum width was
  its min-content width, so the bubble ran off the right of a phone screen.
  `overflow-wrap: anywhere` (not `break-word`, which leaves min-content alone)
  plus `min-w-0` keep every message inside the thread.
- Remove the opt-in viewport readout and the three pieces that existed only
  for it: the `captureMessage` Sentry helper, the build-SHA `define` in the
  Vite config, and the `?vvdebug` flag. #889 fixed the iOS focus zoom the
  readout was there to measure and the salon confirmed the fix on the device,
  so nothing needed the figures any more. No effect on staff or customers:
  the overlay rendered only when the flag was set.

This changelog records meaningful completed product, architecture and operational changes from 9 August 2026 onwards. Earlier history remains available in Git and the repository's dated plans and runbooks; it has not been reconstructed as release history.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) where useful. The project does not currently publish numbered releases, so entries are grouped under `Unreleased` until a release convention is adopted.

## Unreleased

### Added

- A 90-day retention rule for measurement telemetry. `booking_funnel_events`
  and `booking_denials` rows older than 90 days are deleted daily by
  `prune_measurement_telemetry()`
  (`20260909150000_telemetry_retention_90_days.sql`), the period the
  measurement owner set on 9 September 2026 and recorded in the
  [measurement catalogue](docs/specifications/measurement-catalogue.md#privacy-and-retention),
  which now names an owner for all ten metrics (#612). The longest report
  window is 90 days, so nothing a report can read is removed.

- The marketing website (`leamonline/smarter-dog-website`) now lives under
  `website/` as an independent application, imported with its full history
  (129 commits, source `c55617b`, tree byte-identical, no squash) per
  [ADR 009](docs/architecture/decisions/009-independent-applications-in-one-repository.md)
  (#784). Root lint, test and build discovery exclude it; `website:*` npm scripts wrap
  `npm --prefix website`; `.github/workflows/website.yml` runs its checks for
  `website/**` changes and workflow edits. Existing required repository checks
  still run for website-only PRs. The Bluehost
  publisher was imported dark behind the `WEBSITE_PUBLISHER_ENABLED`
  repository variable; the
  [cutover runbook](docs/superpowers/runbooks/2026-09-07-website-publisher-cutover.md)
  was executed and the `deploy` job became the single publisher on
  9 September 2026 (first publish: run 34359840293 on the #811 merge; the
  8 September attempt on #810 had skipped `deploy` because the variable was
  not yet set). No hosting, Vercel or database change; the deployment
  secrets and gate variable moved to this repository.

- An awaiting-approval queue on Humans, with a responsive review panel for
  all dog sizes, save-for-later and save-and-approve actions. The queue is
  independent of directory search; stale or failed size saves stop approval,
  and the welcome-message outcome is shown separately (#782).

- An advisor baseline. `supabase/advisors/baseline.json` records every accepted
  Supabase security and performance advisor finding by the linter's stable
  `cache_key` (111 + 106 on 2 September 2026; refreshed to 118 + 107 on 9 September 2026 after the first scheduled audit flagged the holiday-notice, change-deadline and pending-signup RPCs, all accepted with reasons), `npm run check:advisors` diffs the
  live advisors against it through the Management API (new or escalated
  findings fail; resolved ones ask for a `--update`), and the weekly
  `check-advisors-drift` workflow runs the same diff as an alarm. The reasons
  behind each accepted category are in `docs/supabase-advisors.md`.

### Security

- Login CAPTCHA verification is now enforced on the production Supabase
  project. On 14 September 2026 the owner enabled CAPTCHA protection
  (Turnstile provider) in Authentication → Attack Protection, completing the
  owner action that PR #850 prepared for; `npm run check:captcha` reports
  `ENFORCED` (an invalid token and a missing token are both refused with HTTP
  400 before the password check). Before this the widget issued and solved
  challenges that nothing verified. The Turnstile implementation plan moves to
  `docs/plans/completed/` with a completion record; the remaining owner-side
  checks are tracked in the
  [enablement runbook](docs/superpowers/runbooks/2026-09-11-login-captcha-enablement.md#outcome).
  Verifying the token inside the phone-on-file Edge Function stays deferred
  (#852).
- Pin `search_path` on `public.slots_are_hhmm(text[])` and
  `public.deposit_reference_for(uuid, date)`, closing the last two Supabase
  security-advisor findings that were not deliberate. Both are SECURITY
  INVOKER, so this is defence in depth rather than a privilege-escalation
  fix, and behaviour is unchanged — neither body references a table, view or
  user-defined function, only `pg_catalog` built-ins. Applied to production
  before merge, per the repository's database workflow; the advisor now
  reports 111 findings rather than 113, with the `function_search_path_mutable`
  category gone entirely and nothing new appearing.
- Classify every `bookings` column that travels in a notification payload, and
  close out the data-exposure audit's only finding by rejecting its obvious
  fix. The audit flagged `resend-booking-notification`'s `select("*")`;
  acting on it surfaced that the Postgres triggers forward the identical row
  (`row_to_json(NEW)`, all 46 columns) on every status change, so narrowing the
  one manual path would have reduced exposure by almost nothing while making
  the two payload shapes diverge. What the enumeration did earn is a guard: all
  46 columns are classified, the 14 consumed ones are recomputed from the
  consuming sources so the classification cannot drift, and adding a column to
  `bookings` — or narrowing one path alone — now fails the build. No runtime
  behaviour changes; the silent forwarding of new columns is what got fixed.
- Add runtime gate tests for `calendar-ics`, completing runtime coverage of
  the feed-token family. Same serve()-shim split, handler unchanged; five Deno
  tests (no database, no network) prove the method and missing-parameter gates
  reject before any lookup — including when a token is supplied, so guessing a
  booking id reaches nothing — and that an unvalidatable token never yields an
  .ics, nor a `text/calendar` content type. Its 403 ownership gate (a customer
  token may read only that customer's booking) is documented as deliberately
  out of scope: reaching it needs a real token row and booking, the same class
  of gap as the one criterion left open on the Edge Function auth audit.
- Add runtime gate tests for `customer-phone-on-file` — the third and final
  shortlist entry, and the odd one out: a deliberately public pre-auth login
  helper whose only defences are an origin allowlist and a two-tier rate
  limit, answering at most two booleans. Same serve()-shim split, handler
  unchanged; five Deno tests (no database, no network) prove the method,
  JSON and phone-shape gates reject before anything is counted or queried,
  and pin the property that makes a public enumeration oracle safe to
  operate: the rate limiter fails CLOSED — an unreachable rate-limit store
  yields 429, never an `on_file`/`has_password` answer.
- Add runtime auth-gate tests for `calendar-feed` — a URL-borne token guards
  every customer's bookings (staff feeds include owner names), so its gate is
  the second shortlist entry. Same serve()-shim split, handler unchanged; four
  Deno tests prove the method and missing/empty-token refusals precede any
  lookup, and that an unvalidatable token — including when the token store is
  unreachable — never yields calendar data: a database outage must degrade to
  refusal, not to an open feed.
- Add runtime auth-gate tests for `apply-customer-confirm` — the
  highest-blast-radius internal-secret endpoint, whose check is the only gate
  on the autonomous booking path. `index.ts` becomes a `serve()` shim with the
  unchanged handler exported from `handler.ts` (the whatsapp-agent pattern);
  six Deno tests prove missing, wrong, near-miss and empty credentials are
  refused, and the correct one advances to body validation, all before any
  Supabase client exists — no database, no network. New functions must now be
  born in this shape (`docs/edge-function-auth.md` § Adding a function).
- Strengthen the Edge Function auth-contract guard (`check:edge-auth`) from
  substring matching to verdict-flow analysis: each required auth primitive is
  now parsed and its result must reach an if-guard that returns or throws —
  directly, through a captured variable, or through a named helper returned to
  a guarded call site. A check whose result is discarded, a guard that no
  longer exits, or a mention that survives only in a comment now fails the
  build; shapes the analysis cannot follow fail closed. `buildAllowedOrigins`
  is the declared `flowOnlyPrimitives` exception — its verdict becomes CORS
  headers, not an early exit. All 27 deployable functions pass; the audit that
  accompanied the change found no decorative check in production.

### Removed

- Remove the human merge-control attestation entirely: the publisher workflow,
  the evaluator script, its three test suites, the pull-request template block
  and every instruction to use it. **No merge gate replaces it** — `main` is
  unprotected and auto-deploys to production, so merge authority is now CI
  evidence plus the judgement of whoever merges. The runbook and design are kept,
  marked retired, because dated evidence packs link to them.

### Changed

- Two more register seams, so the only debt rows still moving the wrong way
  (Debt 7 and Debt 9) move the right way. `HumanCardModal.jsx` drops to 451
  lines: the discard / delete / archive confirms are
  `human-card/HumanCardConfirmDialogs.jsx` and the phone-only New-booking
  bar is `MobileNewBookingBar.jsx`. `BookingDetailModal.jsx` drops to 472:
  the close-attempt/Escape guard is `booking-detail/useBookingDetailClose.ts`
  and the optimistic reminder-sent flip (confirmed always wins) is
  `useReminderSentOverride.ts`. All four are pure moves with their own tests;
  the existing modal suites pass unchanged, and `debtSizeRatchet.test.ts`
  budgets drop to 465 and 485.

- Route the staff calendar-feed settings through a data hook (Debt #12
  burn-down, fourth slice): `views/settings/CalendarSettings.jsx` no longer
  imports the Supabase client. The calendar-feed implementation is now one
  client-agnostic core (`calendarFeedActions`) shared by
  `useCustomerCalendarFeed` and a new `useStaffCalendarFeed`, with each hook
  binding its own client so the two auth sessions stay separate. Same
  truthful-state improvement as the customer modal: with no client the staff
  tab shows its "Unable to generate feed URL" state instead of loading
  forever. ESLint burn-down allowlist 22 → 21.
- Route the customer calendar-feed actions through a data hook (Debt #12
  burn-down, third slice): `AddToCalendarButton.tsx` and
  `CalendarSubscribeModal.tsx` no longer import the Supabase client — token
  fetch, Edge-Function URL construction and token revocation live in a new
  `useCustomerCalendarFeed` hook. One truthful-state improvement: with no
  Supabase client the subscribe modal now shows its "Unable to generate
  calendar link" state instead of spinning forever. ESLint burn-down
  allowlist 24 → 22; the whole customer dashboard folder is now client-free.
- Route customer dog create/edit through the repository layer (Debt #12
  burn-down, second slice): `DogsSection.jsx` and `booking/AddDogInline.tsx`
  no longer import the Supabase client — both write through a new
  `useCustomerDogActions` hook over `dogsRepo`, where the snake_case↔camelCase
  mapping for `update_customer_dog` now lives (`updateForCustomer` returns a
  deliberate partial so fields the RPC doesn't return, like the pregnancy
  flag, survive an edit). `TrustedHumansSection.jsx`, which had no client
  usage left, also came off the ESLint burn-down allowlist (27 → 24). No
  behaviour change for customers.
- Route the customer dashboard's data access through the repository layer
  (Debt #12/#13 burn-down): `CustomerDashboard.jsx` and `BookingCard.jsx` no
  longer import the Supabase client or hand-build snake_case queries in JSX.
  A new `useCustomerDashboardData` hook owns dogs, the 180-day booking window,
  older pages, trusted contacts and contact-detail saves over
  `dogsRepo`/`bookingsRepo`; BookingCard cancels via
  `useCustomerBookingActions` and reads deposit bank details via
  `useCustomerDepositSettings`. Bookings now cross the boundary as app-shaped
  `CustomerBookingSummary` objects (camelCase, joined dog snapshot), so a
  Postgres column rename can no longer silently break the portal, and both
  files left the ESLint `no-restricted-imports` burn-down allowlist. No
  behaviour change for customers.
- Record every confirm click that produced no booking in the database, with a
  governed failure code (#708). The 21 unexplained confirm failures were
  reported only through `logger.error`, which reaches nothing in production
  until Sentry is enabled — while the funnel table demonstrably works there,
  being how #708 was measured in the first place. The wizard now logs a
  `confirm_failed` funnel event on every failure path, on the same session id
  as the `confirm` it explains, carrying one of six observable categories
  (`gate_rejected`, `reschedule_rule`, `slot_taken_recheck`, `network_failed`,
  `server_error`, `unknown`) plus a truncated structured diagnostic. The set is
  governed by a CHECK mirroring `CONFIRM_FAILURE_CODES`, with a test pinning
  the two; the RPC drops unrecognised values to null rather than raising. A
  confirm with neither `booked` nor `confirm_failed` remains possible and
  remains a finding — navigation away, or network loss too total to log — so
  #708's Sentry criterion stands; this narrows the residue rather than
  replacing it. Migration `20260830223000`; no booking write-path change.

- Record **why** a booking-wizard step could not be completed, on the two
  steps that lose the most people. Measured against the clean window (after
  the per-attempt session fix on 23 August), the largest two drops are both
  at the front of the wizard, before anyone sees a price or a slot:
  `started → select_dogs` and `select_dogs → select_date`. The funnel could
  say where people left but never why.

  The new `blocked_reason` is written **only** when the wizard had nothing to
  offer — no dogs on file, every dog ineligible, or a first calendar page with
  no open day. It is never written to explain someone who had a usable choice
  and left anyway, because that is not observable and inventing it would put
  guessed intent into a table people will trust. An abandoned attempt with no
  reason is itself the finding: the customer had options and still went away.

  The vocabulary is governed by a CHECK constraint mirroring
  `FUNNEL_BLOCKED_REASONS`, with a test pinning the two together, so a typo
  cannot quietly invent a fourth category. The RPC drops an unrecognised value
  to null rather than raising — this is fire-and-forget telemetry, and a stale
  client must never cost a customer their booking; the CHECK is the backstop.
  Reasons are claimed once per attempt, because the blockers are evaluated on
  render and would otherwise bury their own signal in repetition.

- Rescope B3 (#623) from *canonical capacity evaluator and reason contract* to
  **guard capacity parity across runtimes**, on the evidence of the 129-case
  measurement: the capacity semantics do not diverge, PostgreSQL was correct in
  every case including the one the engine got wrong, and the single real defect
  was a TypeScript preflight ordering bug fixed in one function. The
  authoritative evaluator, any booking-spine migration and any change to the
  database capacity architecture are now explicitly out of scope, and the parity
  harness becomes the deliverable rather than a stepping stone. Rejection-reason
  alignment moves out entirely to its own issue (#665), specified but not
  started, because it is presentation rather than correctness and the
  customer-facing wording wants a product decision. B3 is also decoupled from
  B1/B2 — that serialisation existed because the migration spine is serial, and
  the rescoped B3 carries no migration; verified against the deliverable's
  actual imports and the pre-existing tables its database half touches. B4
  remains stopped behind the `RA-001` STOP. ADR 001 is reaffirmed, not
  superseded: PostgreSQL stays the capacity authority.

- Add a default-`HOLD`, exact-SHA human merge-control attestation and operator
  runbook for pull requests while `main` lacks native GitHub protection,
  including explicit migration disposition and post-merge check monitoring.
  (Superseded — removed 18 August 2026, see above.)

### Changed

- The staff app is now a fixed-height shell rather than a scrolling document.
  `AppFrame` is a `100dvh` flex column: the banners, toolbar and nav strip are
  pinned above it, and `<main>` takes the remainder and does the scrolling. The
  document itself no longer scrolls at all.

  This replaces guesswork with arithmetic the browser already does. Nothing
  above `<main>` knew about the viewport before, so the chrome scrolled away
  with the content and any view wanting to fill the window had to measure the
  viewport in JavaScript to work out what was left. Now CSS owns height and
  `useFillViewportHeight` is reserved for the one case CSS cannot see — the
  on-screen keyboard, which shrinks the visual viewport without resizing the
  layout viewport. It moves to `src/hooks/`, its CSS variables lose their
  `--inbox-` prefix, and it watches its ancestors rather than `document.body`
  (under a fixed-height shell a wrapping toolbar takes height *from* the
  workspace instead of adding it to the page, so the body never changes size
  and the old observer would never have fired).

  The content track is raised from 1536px to 1800px, so a 1920 monitor no
  longer keeps ~260px of dead gutter down each side.

  Navigating to a different section sends the workspace back to the top;
  opening and closing a profile, or changing a filter or Reports tab, keeps
  your place. The rule keys on a new stable `sectionKeyFor()` rather than the
  section's display title, so renaming a nav item cannot quietly change
  scrolling behaviour; `sectionTitleFor()` is now derived from that key.

- The calendar reads as a schedule with two quiet margins, rather than three
  columns of equal weight. The left rail is reference furniture — a month grid
  and two read-only measurements — but it wore the same white card, border and
  lift as the day's bookings, so nothing on the page claimed to be the main
  thing. It keeps the card and loses the shadow, leaving the schedule the only
  raised surface.

  The day's status was set in 11-12px beside two buttons of equal prominence,
  so the controls row read as three controls rather than an answer followed by
  two actions. The Open/Full/Closed pill and the `7/14` count are now the
  weight of the row, and the pill sizes to its label instead of a fixed width.

  `DayHeader.jsx` is deleted. It was never mounted anywhere and survived only
  as a comment in `HumanHeader.jsx` pointing at it as a visual reference.

- Three leftovers from moving the scrollbar into `<main>`. The A-Z rail in the
  Dogs and Humans directories stuck 96px down, an offset that used to clear
  chrome which scrolled with the page and now just leaves a gap. Needs
  Attention nested its own centred, padded container inside the shell's, so
  its vertical padding doubled up. And pull-to-refresh guarded on a wrapper
  that never scrolls, so its "only pull at the top" check had never refused
  anything — a pull part-way down the schedule still triggered a refresh; it
  now asks the touched element for its nearest real scroller.

  A sweep of Daily Brief, Reports and Settings at 360x880, 700x850 and
  768x1024 found nothing else: no horizontal page overflow and no unexpected
  clipping at any of them.

- The staff calendar adapts to tablets and folding phones, and the breakpoints
  are measured rather than guessed.

  **Two seats side by side from `md` instead of `lg`.** A seat card is 291px
  wide at `lg` on a 1024 window — the width that has always shipped. At 768,
  with no sidebar yet and the 80px time column removed, two-up gives each seat
  300px, so the pair is no tighter than desktop. Between 768 and 1023 the
  schedule used to run one seat per row across a 704px column, wasting half of
  it. At 700 two-up would give 274px, narrower than anything that ships, so a
  folding phone's unfolded screen stays single-column and wins its space back
  from the chrome instead.

  **A `short:` variant for windows with little height.** The chrome costs
  125px below `lg` — a mobile toolbar and a nav strip, stacked — against 61px
  above it, where one desktop bar does both jobs. On a 620px-tall window that
  is a fifth of the screen gone before the first booking, and on a near-square
  850 it is still 15%. `short:` (52rem and under) trims the toolbar, the nav
  strip and the date row. Named rather than arbitrary, for the same reason
  `--breakpoint-wide` is.

  **One capacity card.** It was rendered twice — in the left rail and again as
  an `xl:hidden` footer — so between 1024 and 1279, where the rail was already
  visible and the footer had not yet hidden, the same card was on screen
  twice. There is now a single instance whose grid order moves it beneath the
  schedule below `lg`.

  **Touch targets.** Seven controls sat under the 44px the project's own modal
  standard requires: the "Next available" row was 294x20, and the day arrows,
  Today, Month view, Day settings, Message day and the shared `Button` were all
  36-40px. They now meet 44px under `pointer-coarse:`, so a thumb gets the
  bigger target and mouse density is untouched.

  Pinned by a new browser suite (`e2e/adaptive-layout.spec.ts`) running on six
  viewport projects, including two folding-phone shapes and a 1920 desktop —
  nothing else in the matrix was wide enough to exercise the 1800px ceiling.

- The staff calendar fills the window instead of stopping where the sidebar
  ends. `DashboardShell` used to measure the left rail with a `ResizeObserver`
  and cap the other two columns to whatever it found, so all three ended level
  with the *sidebar* — and since the rail's content (mini-calendar, capacity,
  revenue) is shorter than a desktop window, the day's schedule was trimmed to
  match it and everything below was dead space. On a 1920x1080 window the
  schedule clipped part-way through the 11:00 row with roughly a third of the
  screen empty.

  Nothing is measured now. The shell is a fixed-height flex column, so the
  browser already knows what is left after the chrome; `h-full` inherits it
  and each of the three columns scrolls its own overflow. The left rail
  becomes a scroller like the other two rather than the thing that dictates
  everyone else's height, so a short window scrolls the rail instead of
  shortening the schedule. The sticky positioning went too — nothing scrolls
  underneath those columns any more.

  #834's guarantee is kept and is why every height utility is `lg:`-scoped:
  below that breakpoint the left column is `display:none` and measures 0, and
  a constraint derived from it outlived its layout and clipped the grid on
  phones. There is no longer any measurement to go stale and no max-height at
  any width.

- The chrome bars' full-bleed margins read a single `--app-gutter` token
  instead of hard-coding `-mx-4 sm:-mx-6` against a frame padded
  `px-4 sm:px-6 md:px-8`. Five components carried that duplicate, and from
  `md` up every one of them was 8px narrower than the frame it was meant to
  span.

### Fixed

- Staff home-screen app launches at `/staff/` now have an explicit booking-shell route, preventing the public website’s 404 page from opening instead.

- Staff account settings now explain how to request a password reset through the protected sign-in flow, replacing the button that could not supply a CAPTCHA token (#851).

- Customer dashboard shows all upcoming appointments and every dog in each booking group, with per-dog services, times and outstanding deposits. Change and cancellation confirmations name the affected dogs (#854).

- Stop the capacity and revenue measurements running out of their cards on the
  staff calendar. Both rail cards laid a metric out as one flex row — label
  `truncate` on the left, value and caption `shrink-0` on the right — inside a
  grid track of 240px at `xl` and 220px at `lg`. A caption like "36 of 56 seats
  booked this week", set in 11px uppercase with letter-spacing, is wider than
  the 208px/188px that leaves, and because the right-hand cluster refused to
  shrink the label collapsed to "T…" while the cluster overflowed the card.

  The two near-identical `CapacityBar` and `RevenueBar` copies are now one
  presentational `MetricBar` primitive (`src/components/ui/MetricBar.jsx`) that
  stacks the row: label and figure, then the track, then the caption on its own
  line in sentence case. The caption wraps rather than truncating — it is the
  measurement itself, not decoration. `MetricBar` owns layout only; capacity
  keeps its open/closed state and `utilisationColor`, revenue keeps its loading
  skeleton and its own colour scale, and capacity figures still come from
  `src/engine/utilisation.js`.

  The same inversion is corrected in three Reports charts
  (`CapacityPreventedReport`, `FunnelReport`, `CollectedByMethodReport`), where
  a fixed-width label was `shrink-0` and the figure beside it was not — so the
  expendable text held its ground and squeezed the bar while the number itself
  could clip. The label may now yield and truncate; the figure is protected and
  set in `tabular-nums`.

- Keep the staff Inbox and calendar usable across a changing viewport
  ([#834](https://github.com/leamonline/Smarter-dog-bookings/issues/834)).
  Four separate ways an open session came apart when the window changed size:

  - The Inbox pushed a history entry so the hardware Back button could step
    back through the stacked panes, then popped it from an effect cleanup.
    That cleanup ran on every crossing of the 767px breakpoint **and on
    unmount**, so `history.back()` fired for reasons the staff member had
    nothing to do with. On a phone with a thread open it made every other nav
    item unreachable — tapping Dogs bounced straight back into the Inbox,
    losing the reply being typed. The entry is now consumed only by a
    deliberate Back, and the listener that answers it no longer comes and goes
    with the breakpoint.
  - The booking/customer context kept its focus trap at `wide` (90rem), where
    it is not an overlay at all but the workspace grid's permanently docked
    third column — so a keyboard user was held inside a pane they could see
    straight past. Containment and Escape-to-dismiss now follow the overlay,
    releasing when it docks and returning when the window narrows.
  - The Inbox reserved 72px at the bottom on phones for a fixed navigation bar
    that no longer exists (the staff mobile nav is a strip under the top
    chrome), and rounded short windows up to a 360px minimum they could not
    honour — pushing the composer out of a pane that clips its own overflow.
    It now measures what is genuinely available, and re-measures when the
    chrome above it changes height without a window resize (a banner
    appearing, the toolbar wrapping).
  - The calendar mirrored its left sidebar's measured height onto the schedule
    and workflow columns as an inline `max-height`. Inline styles apply at
    every width, but the sidebar exists only from `lg` up and reports zero when
    hidden, so the last desktop measurement went on capping the schedule in the
    single-column phone layout. The cap is now published as a custom property
    applied by an `lg:`-scoped utility, so it cannot outlive the layout that
    produced it.

  Covered by focused component regressions and a new `viewport-continuity`
  Playwright spec, which the pull-request gate runs on desktop Chromium and on
  mobile WebKit alongside the smoke journeys.

- Repair mis-encoded characters in production's `validate_booking_capacity()`.
  Seven sequences were double-encoded — UTF-8 decoded as Latin-1 at some point
  in that function's hand-apply history — of which **three are `raise
  exception` messages that reach callers**, so any surface showing the raw
  database message showed `â` where an em dash belonged. No committed
  migration has ever contained the corruption: it entered through a manual
  production apply, and the repository has always held the correct text —
  `035_capacity_behaviour.test.sql` already asserts the clean string with
  `throws_ok`. Proven text-only rather than asserted: production's body,
  once both sequences are normalised, hashes identically to the definition
  local-from-migrations and staging both carry (`2aaa6590…`, 13086
  characters on all three). The migration derives the repair from the
  deployed definition by character substitution instead of retyping the
  348-line body, so "no logic change" is a property of the mechanism, not a
  promise, and it refuses rather than guesses on any unrecognised sequence or
  drifted body. Client behaviour is unchanged either way — `mapDenialReason()`
  matches on substrings that never span the corrupted character, and the
  wizard maps on `error.code`. No stored `booking_denials` row was affected,
  and this was the only affected function in the database.

- Stop the booking wizard offering a slot pair the database refuses
  ([#664](https://github.com/leamonline/Smarter-dog-bookings/issues/664)). Two
  large dogs booked together could be offered the 08:30 drop-off, and the
  capacity trigger then rejected the write — a journey that dead-ended after
  the interface said yes. The rule was not missing: `findGroupedSlots()`
  already checked every placement through `canBookSlot()`. It validated them
  **incrementally against a partial day**, while the large-dog conditional is
  **directional** — booking 09:00 inspects 08:30, but booking 08:30 does not
  inspect 09:00 — so placing the pair 09:00-first passed step by step and
  produced a finished allocation that was invalid. PostgreSQL never had the
  problem, because its trigger evaluates the whole day on every insert. The fix
  re-checks each completed allocation as a whole, reusing the existing rules, so
  it can only remove offers the database would have rejected; no rule, policy or
  schema changes. Applied to the browser engine and its Deno mirror, with the
  trigger untouched. Found and proven closed by the parity harness, and pinned
  by a regression test asserting the general property rather than the one slot
  pair.

### Testing

- Close the three coverage gaps the rescoped B3 named, taking the capacity
  parity harness from 129 cases to **162** — blocked seats against large dogs,
  and grouped allocation onto blocked-seat, extra-slot and mixed-size days.
  **All 162 agree.** A hypothesis went in and came out wrong, which is the
  useful part: the two runtimes reach the blocked-seat answer by different
  routes — PostgreSQL subtracts blocked seats generically *before* the
  large-dog branch, while the engine floors a slot at two seats and handles
  large-dog rules in a separate pass — and since #664 was an ordering defect,
  a 12:30 large dog against one blocked seat looked like a strong candidate for
  divergence. It is not; the arithmetic agrees throughout. One asymmetry did
  surface and belongs to #665 rather than here: with **both** seats blocked,
  PostgreSQL refuses from `validate_booking_calendar()` while the engine
  refuses on capacity — same verdict, different gate, so the reason space spans
  all three `BEFORE INSERT` gates.
- Add `scripts/generate-capacity-parity-cases.ts`, so the pgTAP half of the
  harness is generated rather than hand-written. It takes the engine's answer
  from `src/engine/capacity.ts` and **observes** PostgreSQL's by attempting the
  insert in a rolled-back transaction, so a `throws_ok` records what the
  database actually did instead of what anyone assumed; it reports a divergence
  rather than quietly encoding one. The file's own comments already said
  "regenerate the SQL" with nothing in the repository able to do it.

- Add a cross-runtime capacity parity harness and measure the divergence
  between the browser engine and PostgreSQL — the one leg of the three-way
  capacity duplication nothing had ever compared. 43 scenarios yield **129
  cases**: 26 single-booking verdicts that must match, and 15 grouped
  multi-dog scenarios yielding 103 cases where the question is stronger and
  directional — *every allocation `findGroupedSlots()` offers must be one the
  database accepts*. Coverage spans per-slot seats, the 2-2-1 window,
  large-dog seat cost and adjacency, early close, blocked seats, extra slots,
  the daily cap, and grouped allocation across all three dog sizes onto empty,
  partly-full, cap-constrained and block-constrained days.

  The deeper coverage earned its keep immediately: it found the ordering defect
  fixed above, which 17 scenarios had missed. **All 129 cases now agree** —
  26/26 singles and 101/101 grouped offers. It also produced a correction worth
  recording: an apparent second divergence (the engine offering nothing for five
  small dogs while the database would accept 2+2+1) was **not** a defect.
  Grouped booking is a documented 1–4 dog journey and the wizard enforces it, so
  a customer cannot select a fifth; the fixture was asking a question the
  product forbids, and the database has no concept of a booking group to compare
  against. It was replaced with the real four-dog boundary.

  An empty divergence register remains, so a future disagreement has to be
  recorded deliberately rather than absorbed silently. Immediate slots and staff
  overrides are excluded with reasons stated. Measurement, limits and what it
  means for #623 are in
  `docs/research/2026-08-19-capacity-parity-measurement.md`.
- Refactor the local PostgreSQL concurrency gates around one guarded,
  reusable real-session driver with tracked client PIDs and portable bounded
  TERM-to-KILL cleanup, while preserving the accepted WhatsApp and capacity
  race scenarios.
- Add focused PostgreSQL capacity behaviour coverage and genuine local
  same-slot and daily-cap race gates, preserving PostgreSQL as the final
  booking authority.

### Documentation

- Close out the two stale active plans whose issues completed on 10 August
  2026: the issue #614 shared PostgreSQL concurrency-driver follow-up
  (delivered by PRs #629 and #632) and the issue #618 hosted Supabase target
  guard (delivered by PR #628). Both files move from `docs/plans/active/` to
  `docs/plans/completed/` unrewritten, gaining a completion record with exact
  head and merge SHAs, the database-gate runs that first failed and then
  passed, and a fresh re-verification against current `main`. The only
  remaining active plan is the issue #603 programme plan.

- Add a `SessionStart` hook that provisions the local database-test stack for
  Claude Code on the web: Node 24 on `PATH` (the container defaults to 22, so
  `npm ci` fails on `engines.node` before doing anything useful), npm
  dependencies, the Docker daemon, the Supabase CLI, and a pre-pull of the
  Postgres and `pg_prove` images. Without it a fresh web container cannot run
  `supabase/tests/*.test.sql` at all — pgTAP ships inside the Supabase Postgres
  image rather than as a host package — so an agent had to fall back to a hosted
  project, which is slower, less reproducible and touches a shared environment.
  The CLI is installed from npm because the agent proxy returns 403 for
  `api.github.com`, making the usual release-tarball route unavailable.
  The daemon step also clears a stale `containerd` left by an earlier session —
  `dockerd` finds the orphan, cannot use it and times out — and retries once.
  It deliberately does **not** start `containerd` itself: this sandbox drops
  `cap_sys_resource`, so a shell-started `containerd` makes every container fail
  with `error setting rlimit type 7: operation not permitted`. Verified both
  ways; the comment in the hook says so, because the tidier-looking version is
  the broken one.

- Establish a repository project-memory system with a North Star, dependency-aware roadmap, product requirements, current architecture, decision records, planning standard, agent guidance, reusable prompt library and GitHub contribution templates.

## Scheduled holiday notices (pending release)

Settings → Holidays can schedule advance and away notices while closing the actual diary dates atomically. Existing appointments are flagged for rearrangement. Customers see verified reopening dates in date selection; the website card is delivered through its existing repository. No holiday is activated by deployment. Follow-up: a reopening date that is a normal open weekday no longer needs a diary row first, and the Holidays screen uses the standard staff buttons, alerts and a fuller preview.
