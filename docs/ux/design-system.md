# Current design-system rules

Status: Active
Last verified: 2026-12-23
Scope: Shared staff controls, customer action semantics and exported-kit guidance

## Source of truth

Current components, `src/index.css` and `src/customer-portal.css` describe what
renders. This page, [buttons](buttons.md), [radius/elevation](radius-and-elevation.md)
and the [modal standard](../modal-standard.md) describe the intended rules.
Dated screenshots and exported token snapshots are evidence of their recorded
revision, not current production or a complete component API catalogue.
The October critique bundle combined older `main@c9c81be` token metadata with
a working-tree snapshot: do not assign it one invented immutable revision.

## Calm visual refresh, in progress

On 23 December 2026 the owner approved a [calmer version](../plans/active/2026-12-23-calm-visual-refresh.md)
of this identity. Screens move over one pull request at a time by calling
`useCalmLook()`, which applies `src/calm-look.css`. A screen that has not moved
follows the rest of this page. On one that has:

- Poppins 600 is for titles. All other text is the device's own font.
- Use only the named text sizes: `text-caption` (13px), `text-body` (15px),
  `text-title` (17px), `text-xl` (22px), `text-display` (28px), `text-3xl` (34px).
- Leave out the segmented stripe, swash, stickers and handwriting unless the plan
  keeps one for that screen.
- Choose one of two to five short options with `SegmentedControl`; show rows with
  `ListGroup` and `ListRow`; give a short task a `Sheet`. The lead action on a
  customer screen is `<Button size="lg">`.
- Icons come from Lucide only: 18px in buttons, 24px in rows.

See it all by running `npm run dev` and opening `/staff/dev/ui`.

## One identity, distinct surfaces

Use charcoal ink, warm paper, sky blue and sun yellow, taken from the salon's
printed flyer. On 22 November 2026 the owner approved the
[flyer visual language](../plans/active/2026-11-22-flyer-visual-language.md),
which brings the flyer's character into both the staff dashboard and the
customer portal at the same level of boldness. The marketing website uses the
same values in its own palette file (`website/src/constants/colors.js`) since
step 4. It rolls out in steps; where a
rule below names a step, today's rendering holds until that step ships, and the
plan holds the exact values.

Staff navigation stays light; a charcoal-header description in an old export is
not authority to repaint it. Keep staff and portal CSS separate. Every page sits
on warm paper with white rounded cards (`--color-surface-page`, the staff
calendar included since step 3).

Montserrat is body/UI and Poppins is headings; staff page titles stay Poppins
700. Hero lines (sign-in, step titles, confirmations, true empty and done
states) use Poppins 900 through `font-hero` with `font-black`: on the customer
portal since step 2, on staff screens from step 3. It is registered as its own
family, `Poppins Black`, so headings already set to 800 or 900 keep the 700 face
they were designed with. Barlow Condensed is gone. Caveat 700 is
the handwritten accent: at most one short line per hero screen, in blue or ink,
never carrying a name, date, price or instruction. The Quicksand descriptions
are historical.

Flyer motifs are allowed by role, and each has a place it never goes:

- The segmented stripe frames public screens. Staff navigation uses a single thin blue line.
- The yellow swash underlines a page or step title, or sits behind one or two
  words on a hero moment. Never behind a figure staff act on, never shaped like
  a button.
- Service mascots appear beside their bookable service and on true empty or done
  states. Never as decoration on a failed or filtered result.
- A taped polaroid frames a dog's own photo where it is the hero. Never in lists.

Calendar rows, day-stack strips, inbox threads and side panels carry no
decoration. No checkerboard anywhere. No branded loading effects: skeletons stay
neutral and still. Motion is limited to hero moments (the swash drawing in, a
polaroid settling, one mascot bounce) and is removed under
`prefers-reduced-motion`.

## Actions and controls

- Yellow is the lead-action colour in staff and customer products, including
  booking confirmation, and means only "press this". Charcoal is strong
  secondary. Success and WhatsApp keep their existing green meanings.
- Brand blue (`--color-brand-cyan`) is the brand partner: links, the active tab,
  and the ring and tick on a selected item, over the sky tint: the portal since
  step 2, staff screens since step 3 (`--color-border-accent`, the toolbar's
  active tab, `ToggleChip`'s default pressed tone). A tick, `aria-pressed` or
  `aria-current` stays, so colour is never the only signal. The brighter flyer blue
  (`--color-brand-cyan-light`) is decoration only and never text.
- Safety colours are frozen. Status and dog-size colours changed once, in step 3,
  to the approved values in the plan: one hue per status
  (`src/constants/statusPalette.ts`), Confirmed in periwinkle so it never reads
  as selected, and only Large dogs coloured, navy (`SizeDot`, `SIZE_THEME`, the
  calendar card's top edge). They are frozen again from here. The status word
  and the size letter are always shown. Reports charts tell sizes apart with an
  ordered blue scale instead.
- Use `Button` and `IconButton`. `PageHeaderAction` delegates to `Button`, defaults
  to `strong`, and accepts `variant="primary"` for a screen's lead. Buttons are
  pills; inputs and segmented-control frames use 10px `radius-control`.
- Use `Field` with `Input`, `Textarea` or `Select`: these exist. Field connects
  label/hint/error. `PageHeaderSearch` composes Input and IconButton, retains its
  accessible name and input ref, and returns focus to search after clearing.
- Dogs/Customers put view/key/Add controls in the first phone row and search in a
  full-width second row. Count remains available to assistive technology and
  appears visually at wide widths. Directory footer counts remain unchanged.
- Use the shared charcoal focus recipe, with white focus on dark surfaces.
  Yellow is not a focus indicator. Disabled controls use a readable neutral
  fill/text pair instead of fading the entire control.
- Coarse-pointer targets are at least 44 by 44px. Useful text never drops below
  12px; micro and caption are 12px at every width. Shared staff inputs use 16px
  on coarse pointers and 13px on fine pointers; portal inputs stay 16px.
- Do not copy old raw-button modal examples. Use shared controls inside the
  shell. Existing shell geometry is an encapsulated exception to the general
  radius/shadow scale, pending a separate pixel-preserving token migration.

## Staff navigation

Keep Today, Bookings, Dogs, Customers and Inbox in that order. Show pending
approvals on Customers and conversations awaiting reply on Inbox. Display counts above
99 as 99+ and announce the full count. Use the pinned bottom bar below 600px,
a second header row on unfolded screens and narrower tablets, and a single
row from 1120px when space permits.

The initials button opens Reports, Needs Attention, Settings, shortcuts and
account actions. New offers booking, customer, dog and message creation.
On larger screens the split button also opens a booking directly.

## Inbox list and thread

Keep the page heading **Inbox** and the segments **Open N**, **Awaiting
reply N** and **Done**. Use one Filters menu for the optional open queues and selection.
Keep the failure shortcut alongside search, Filters and New message on phones.
Give each row a separate 44px overflow target. Keep compact rows at least
56px high except on short phones below 600 × 720 CSS pixels (44px).
See [Inbox triage](../product/user-flows.md#inbox-triage) for queue semantics.

Show how long a customer has waited beside the row's status at every width, in
salon working time ("Waiting 18m", with "working time" for screen readers).
When the AI draft is folded away, its strip is tinted and starts with the
suggested words. Say only what a control on the screen can do: a held draft
"waits for you", and a template does not reopen free replies until the customer
responds. Keep purple out of names, avatars and links.

Use one pane below 600 CSS pixels, on a coarse-pointer cover below 520px
layout height, on coarse-pointer portrait screens below 48rem, or with less
than 560px left after navigation, gutters and reported safe insets. This
keeps the reply full width on narrow unfolded portrait screens. Otherwise
split the list and thread, reserving at least 224px for the list and 336px
for replies. At 626px in split with standard gutters the list is 240px.
At 1280px it is 300px.
Only the single pane needs a thread Back button. The keyboard can give a
focused field more space without changing this navigation decision.

In narrow split, show the channel, More actions and a 44px one-line View
appointment button when a visit exists. Keep Draft reply separate from Send.

Below 600px, put Send beside the reply field when no Draft reply button is
present. Opening review hides the toolbar below 704px tall and the bottom
navigation below 608px tall to fit the conversation and proposed reply.
Keep Back, More actions, risk warnings
and explicit approval available. Keep the staff reply intact while editing
a suggestion.

In the installed web app, keep the ordinary safe rectangle for browser
tabs, a single reported edge, narrow layouts and the on-screen keyboard.
In a landscape split Inbox with large top and right insets, put the toolbar
beside the status area. Keep the conversation controls inset and extend
messages and replies to the right below the corner. Keep dialogs within
the safe rectangle. Verify the result on the installed app, since browser
tests simulate the insets and cannot measure the iOS status controls.

## Inbox customer panel

Show the current chat channel beside contact details. Offer Call and Email
only when the corresponding detail exists. Keep WhatsApp inside the Inbox.
Group each active dog’s breed, size, safety alerts and grooming notes together.
Staff can tap the full note to add or edit it, then save or cancel in place.
Customer notes use the same controls. Retain the draft if saving fails.
Scroll the appointment suggestion with customer details. In narrow history
rows, place the date above the dog and service so both remain readable
beside the booking status.

In portrait or below 48rem, open the panel as a sheet over the workspace.
In landscape from 48rem, replace the list with the panel and keep the thread
visible beside it. Keep the existing vertical navigation where height permits.
Return focus to the trigger on dismissal. The permanent third column starts
at 90rem.

Offer a private review below an incoming grooming request or safety concern.
Keep the original message and reply separate. Ask staff to check the dog,
edit the wording and choose a named appointment or all future visits.
Use a flag, coral surface and explicit label for standing welfare alerts.
Only **Approve & save** creates a record. Dismiss leaves the record unchanged.
Undo removes the individual entry. Existing notes stay intact.

## Touch keyboards

While staff search the Inbox or write a reply, give the visible viewport to
the conversation and list. Hide the main navigation only while the keyboard
is up. Keep warnings visible. In split view, place Send beside the reply and
keep the channel and reply window above both. Restore navigation on dismissal.

While customers edit My details, keep the mobile booking bar out of the way.
Use full-width rows for the name, address and contact preference.
Restore the bar after editing only when bookings have loaded successfully.
Also hide it while the page's own booking button is in view, so there is never
a second copy of the same action on screen.

## Calendar navigation

On phones and tablets the staff week strip gives all seven days a full row.
Previous week and Next week keep the weekday. Month opens the grid and Back
to week preserves the selection. The date header moves a single day at a time.

In the customer wizard, keep the selected date beside the next action while
browsing other date pages. Show selected date returns to its page without
changing the choice. When the time step has a valid selection, show the date
and drop-off time above the mobile buttons. These are selections pending
confirmation. Availability checks still govern Continue.

In the portal, offer calendar sync once below upcoming appointments, including
the first booking. Keep individual calendar downloads with each appointment.
In the staff month grid, the month picker and arrows only change the month in
view. Selecting a day changes the diary date.

On the public homepage, use the measured mobile booking bar height for footer
clearance, cookie preferences and the scroll-to-top control.

## Feedback and copy

Hero lines may carry the flyer's wit ("Come scruffy. Leave gorgeous.", "All
groomed."). Everything else stays plain: labels, buttons, instructions, errors and
anything with a consequence.

Staff copy is calm and specific: name what failed, then the recovery action.
ErrorBanner's generic fallback is only for an unknown operation; supply a title
and operation-specific retry label at real call sites. Retry and dismiss use
shared controls and wrap on narrow screens. Do not promise input preservation
unless the caller actually preserves it. A failure to send is not proof of
non-delivery: do not introduce automatic resends or claim nothing was sent.

Loading, failure and successfully empty results are separate states. Skeletons
remain neutral and follow the destination layout; the old ceiling-grid claim
is not the current implementation. Where a shape could be read as a result
(charts, figures, money) use `LoadingBlock`, `SkeletonChart` or `SkeletonKpiRow`:
flat, still blocks with the word “Loading” in them and no bars or values. An
empty message, a zero or a default total may appear only once every request it
depends on has finished. A background refresh keeps the last known answer on
screen and sets `aria-busy`. A profile that is not ready uses `ProfileLoading`
or `ProfileUnavailable`, in the profile's own dialog frame. EmptyState defaults to no icon (`null`).
Prefer text or the existing silhouette where justified; do not add emoji merely
to decorate an empty result. From steps 2 and 3 a true empty or done state may
show a service mascot instead of the silhouette, under the same conditions. “Nothing booked. Blue skies.” belongs only to a
confirmed empty result, never a failed request or a narrowed search.
`EmptyState` takes `mark="dog"` (the salon silhouette, decorative) only for a true
"nothing here yet"; a search or filter with no matches gets plain words and a
"Clear search" action, so it never suggests the salon has no work. Save and
confirm failures say what failed, say what is still on screen, and where the
result is unknown (a booking, a client) tell staff to check before trying again.

`SafetyAlertChip` accepts `items` and `className`, not a semantic tone, and
keeps its frozen colours. On the day card the safety note is words at the start
of the strip's second line (`DayCard`): the most important warning, then "+N"
for the rest, ordered by `orderSafetyFacts` (`src/engine/safetyOrder.ts`):
handling restrictions such as Pregnant first, then the recorded behaviour
warnings, then free text nobody categorised, then the softer caution and
information notes. Order comes only from the tone staff recorded; nothing is
inferred from age, breed or a diagnosis, and no warning is reworded or dropped.
A filled 14px flag in `text-brand-coral-text` marks the warning. Keep the
words in the card ink for contrast. The decorative flag has no interaction
or tooltip. Every warning is in the strip's accessible name. Lifting the
card reveals a coral Safety bubble with an ordered sequence of list items,
one per warning. Grouped visits name the dog in each heading. Customer directory
cards still use `SafetyAlertChip`.

Dogs Directory cards (`DogDirectoryCard`) split into the dog on the left and the
owner on the right. Each half is three 18px lines and one action row, so the two
sides sit level and all cards share one height. The size is one blue-grey letter,
with the word in its tooltip and for screen readers. A press
anywhere opens the profile, but the dog's name is the only profile button: the
card is never itself a button or link, because it holds a phone link, Message and
the alert triangle. That triangle (`SafetyAlertPopover`) is solid coral for
"High-risk alert" and outlined mustard for "Take care", from `safetyLevel`
(`src/engine/safetyOrder.ts`): `behaviour` warnings and free text are high risk,
`caution` and `information` are take care. Hover, focus, click or tap lists every
warning in words. Columns follow the grid's own width, not the screen's.

`ToggleChip` is the on/off pill (a filter, an add-on, a channel): a real button with
`aria-pressed`, a tick when pressed so colour is never the only signal, and the
44px touch floor. For one choice from several use a segmented control. `MenuItem`
is one row of a `role="menu"`: a real `role="menuitem"` button, with a `danger`
tone for the single destructive row. The menu still owns opening, Escape and
placement. The `menusAndToggles` ratchet counts the hand-written ones left.

## Today screen hierarchy

Keep the selected date and availability action first; below 640px they share one line, with a short weekday date ("Wed 18 November", "Wed 18 Nov" below 360px) so neither wraps nor truncates, while the date button's accessible name keeps the full date. Previous-day and next-day arrows flank the date; with them in the row, phones show "Wed 18 Nov", 640–767px "Wed 18 November" and 768px up the full date, and below 400px the Availability button drops its clock icon so the line still fits at 360px. Back to today appears on the attention line only while another date is showing. Keep actionable attention
segments prominent and separate from the labelled Day totals group. Put salon
open/closed state, online availability status, day shape and the till total
("£84 taken", never "collected", which belongs to the dogs that have gone home) in
that quieter group; none is removed or available only through an accessible name,
with one exception: on a closed day the online status is not repeated, because a
closed salon always means online booking is closed (the database refuses every
customer booking on a closed date), and the Availability button's name keeps it.
"Salon closed" is neutral muted ink, not alarm red. An empty day drops the
"Everything's on track" reassurance and lets the empty state speak: the next open
day on a closed day, Manage availability on an open today, and what needs a
person (chats awaiting reply, approvals, the Later notes opened). The page sits on the
warm paper painted on the scroll area, so it reaches the same edges as the
full-bleed header; grey text on that paper uses `text-ink-muted` (5.1:1), never
`slate-500` (4.2:1) or lighter.
Over-capacity and unknown-status/deposit warnings remain visible before the dog
stack. Preserve count calculations, status labels, chronology and highlight
behaviour. Since November 2026 every DayCard is 128px — a 72px strip and a
56px read-only face — and the stack overlaps them by exactly the strip
(`stackLayout.ts`). Anything staff must read without lifting a card belongs in
that 72px strip, in its two lines: time, name, balance and status pill; then
safety, delivery problem, breed · service · surname and the timing ("1 hr 50
min late", "waiting 25 min", "On the way"). Nothing essential goes in the face,
which only the last card shows. The circle at the start is a picture, never a
button. The dog's next step is a labelled 44px `data-day-step` button on the
right, filled in the card's ink so it cannot be mistaken for the outlined status
pill, and its accessible name starts with the words it shows.

## Security check

Do not promise a challenge needs no clicks: an interactive prompt may appear.
Widget failure clears the token and supplies truthful guidance, success clears
the error and expiry removes the success message. CAPTCHA remains fail-closed;
a visitor holding a valid OTP can still verify when resend CAPTCHA is unavailable.
See the [capture investigation](../research/2026-10-27-sign-in-security-check.md).

## Keep it current

Run `npm run check:design-system` and lower ceilings only when the measured
counts fall. There are six ratchets. Usage cards should document real props,
keyboard/touch behaviour and limits, not only a category label. Regenerate
screenshots during the next actual design sync; do not mark an export synced
merely to silence drift reporting.
