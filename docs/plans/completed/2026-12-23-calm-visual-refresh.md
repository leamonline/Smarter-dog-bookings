# Calm visual refresh

Status: Completed
Issue: [#1593](https://github.com/leamonline/Smarter-dog-bookings/issues/1593)
Base: `main` at `3e8295c`
Last verified: 2026-12-26
Owners: `src/components/ui/**`, `docs/ux/**`
Dependencies: None. #1537 (Square Terminal), which step 5 builds on, has merged
Related requirements: `REQ-A11Y-001`
Related ADRs: [ADR 009](../../architecture/decisions/009-independent-applications-in-one-repository.md)

> **Completion note, 26 December 2026.** The usability steps are live in the existing
> look. The calm styling from step 1 was not adopted and has been removed: the files,
> components and tests named below as part of it no longer exist. Current rules are in
> [design decisions](../../ux/design-decisions.md) and the
> [design system](../../ux/design-system.md). The rest of this plan is kept as written.

## Goal

The website, customer portal and staff dashboard look and feel quieter, clearer
and more precise, while a returning customer still recognises the salon at once.

## Why

An audit on 22 December 2026 found that the screens carry more decoration,
weights and sizes than they need, and that similar controls behave differently
from one screen to the next. The owner asked for a calmer, more polished finish,
not a rebrand.

## Approved decisions

Settled by the owner on 23 December 2026.

1. **Calm the flyer look.** The same black logo, booking yellow, dog photos and
   Poppins, with far fewer bands, dividers and stickers. Replaces decision 1
   ("equally bold") of the [flyer visual language](../active/2026-11-22-flyer-visual-language.md),
   and tones down its motifs.
2. **Keep the blue** (`#2A62A8`) for links and selection, beside booking yellow.
3. **Poppins headings, system body text.** Replaces Montserrat for body text.
4. **No visible phone number.** The portal dashboard and Support page offer
   "Message us on WhatsApp" only.

**The website keeps its flyer look.** On 23 December 2026 the owner compared a calm
homepage and services page with the live ones and preferred the live design. So
decisions 1 and 3 no longer apply to `website/`: its bands, polaroids, dividers,
stickers and Montserrat stay. The owner then chose to keep the booking
app's current look too, so steps 3 to 6 improve how its screens work rather than
moving them to the calm values.

Unchanged: status, safety and dog-size colours; the paper background; no dark
theme; no purple; WCAG AA contrast; the approval step for new customers;
message-only contact; the deposit rule; the four calendar states.

## Current behaviour

Every screen uses the tokens in `src/index.css`. Live screens change only when
they call `useCalmLook()`. Nothing calls it except the development reference.

## Desired behaviour

Each screen group improves in its own reviewed pull request, in its current look.

## Scope

One pull request per step, stopping for owner review after each.

1. Design system: tokens, the new shared pieces and a reference page. Merged in #1595.
2. Homepage and services, in their existing look: a clearer opening strip, a
   closure line and guide prices by size. Merged in #1596.
3. Booking wizard, in its existing look: fewer taps and no dead ends. Merged in #1599.
4. Customer dashboard, in its existing look: next appointment first.
   Merged in #1600.
5. Staff Today and check-out, in their existing look.
6. Inbox, FAQ, Terms and Support.

## Non-goals

Database, booking rules, messaging, payments, the iPhone app, and the owner's
wording in the Terms.

## Relevant code

- `src/calm-look.css`: every calm value, scoped to `<html data-look="calm">`.
- `src/hooks/useCalmLook.js`: turns it on while a screen is mounted.
- `src/components/ui/`: `SegmentedControl`, `ListGroup`/`ListRow`, `Sheet`,
  `ListSkeleton` and `Button size="lg"` are new.
- `src/customer-portal.css`: the customer portal's own look, kept as it is.
- `website/`: a separate application that keeps its own look; nothing is shared at
  code level.

## Architecture

The attribute sits on `<html>` because dialogs and toasts render outside a
page's own tree, and because a token that refers to another token is resolved
where it is declared. The hook counts its users so a route change cannot drop
the look between two screens.

The staff shell stays mounted around every view, so its header changes with the
view inside it. Step 5 should decide whether to move the whole staff app at once.

## Data/database changes

None.

## API changes

None.

## UI changes

| | Today | Calm |
|---|---|---|
| Body font | Montserrat | the device's own |
| Text sizes | 12, 13, 14, 15, 16, 18, 20, 24, 28, 30 | 13, 15, 17, 22, 28, 34 |
| Weights | up to 900 | 400, 500, 600 |
| Greys | cool blue-grey | warm |
| Corners (field, tile, card, sheet) | 10, 12, 16, 24 | 12, 14, 20, 28 |
| Motion | 80, 180, 280ms | 150, 200, 300ms, with a settled spring |
| Buttons | rise under the pointer | press in |

### Step 2: homepage and services

- The two-week strip adds "Fully booked", from `is_fully_booked` in
  `get_public_open_days`, which was already public. It means the day is at the
  salon's daily limit; no counts or times are shown. At the owner's request the
  strip uses three colours (green open, yellow fully booked, charcoal closed) and
  each day carries its state as a word.
- The closure line comes from the verified holiday notice, or else from the next
  normally-open day the diary has closed within 28 days. It needs a reopening day.
- Every grooming price reads "From £…", at the owner's request. Each size's price
  mirrors `PRICING` in `src/constants/salon.ts`. Change
  both together.
- The bank-holiday popup appears only when the diary agrees with all three days it
  names. It ignored the diary before, so it could promise the wrong Christmas hours.
- The footer logo is white. It was black on near-black.
- At the owner's request `/services` wears the service icons as stickers on their
  boxes and in the hero. Choosing a dog size lights up its price on every service;
  all prices stay on show. The hero stickers can be dragged with a mouse, which is
  decoration only. Reduced motion shows everything still.

### Step 3: booking wizard

The look, the five steps, the write path and the funnel events are unchanged.

- A customer's only dog is ticked for them when it can be booked. They still press
  Choose services. The tick alone is not saved as an unfinished booking.
- When this month has only closed days left, the calendar opens on the next one and
  says why. A month with a full day stays, because its waitlist is a real choice.
  Telemetry counts the first month shown, so a skipped one is not logged as a block.
- Below 1024px the chosen date stays on screen with the button it belongs to.
- Edit links on Review return to Review. Changing a service keeps the time, because
  capacity depends on size and never on service; confirm still re-checks the slot.
  Changing dogs or date clears the time and walks the remaining steps.
- Review adds Edit time, and Add or change dogs (not for a reschedule).
- A failed time check offers Try again. The selected dog's name was white on pale blue.

### Step 4: customer dashboard

The look, the cancel path and every write are unchanged. Behaviour is in
[FLOW-02](../../product/user-flows.md).

- The next card leads with how soon the groom is. Arrival instructions appear once.
- Reschedule is offered only while the server would accept it.
- On the day the card follows the dog, and a finished groom moves to the past.
- Book another groom sits under the appointments at every size. Before this, a
  tablet or computer had no way to book again until the first groom was over.
- WhatsApp is the only contact shown. The phone number and email are gone
  (approved decision 4).
- My dogs comes before My details, and cards sit two across from 640px.
- The empty state has one yellow button. A failed calendar download says so.

### Step 5: staff Today and check-out

The look, the day's order, every status move and every write are unchanged.
Behaviour is in [today-command-centre.md](../../today-command-centre.md).

- The waitlist is one line until pressed, so the dogs start higher up the page.
- Beside the queue, the open booking uses the full height of its column and its
  payment buttons stay in view. Messages no longer cover it.
- A changed amount is no longer lost without asking when staff choose another
  dog beside the queue, or when two dogs from one home share a card.
- A card on the Terminal no longer triggers "nothing has been saved yet", which
  was untrue. The closed card says where the payment is, and messages name the dog.
- A deposit already paid is shown, and an unknown payment is said plainly.
- Message colours are darker, so their white text passes AA. This is shared by
  every staff screen.

### Step 6: staff Inbox

Presentation and wording only. Sending, approval, STOP, permissions and data
are unchanged.

- How long a customer has waited now shows on phones and the Duo, beside the
  row's status. It was hidden below 48rem.
- A folded-away AI draft has a tinted strip that starts with the suggested words.
- Wording no longer promises what is not so: a template does not reopen free
  replies until the customer responds, there is no "AI auto" selector, and a
  loading error does not say when it will clear.
- Send no longer looks ready on the unfolded Duo or iPad when there is nothing to send.
- Errors are announced, rejection reasons are labelled, and the booking
  suggestion and retry buttons are 44px. Purple is gone from avatars and links.

### Step 7: website FAQ

- Questions are grouped (Booking, Your dog, Your visit) and use the browser's
  own open and close control, so they work before JavaScript loads, say whether
  they are open, and never cut an answer short at large text sizes.
- The page and the data given to search engines come from one list,
  `website/src/content/faqs.js`. They used to differ.
- New questions explain, positively, why an account comes first and why contact
  is by message, and state the cancellation and £10 deposit rule from
  [ADR 015](../../architecture/decisions/015-same-day-cancellation-is-a-no-show.md).

### Step 8: website Terms

- The owner's wording is unchanged. Only the layout around it moved.
- Twelve separate cards became one continuous document with a contents list:
  beside the text on wide screens, folded above it on smaller ones.
- Each section has its own link, so a message can point to one policy, such as
  `/terms#cancellations-no-shows`.

### Step 9: website Support page

- The two ways to reach us come first, as a WhatsApp button and an email link.
  The phone number is no longer shown, as decided above; WhatsApp still opens
  the right chat.
- Help with the app, account and privacy follow as one document, then hours
  and address. The wording is unchanged apart from the shorter heading and the
  note that there is no phone line.

### Step 10: design decisions note

- [design-decisions.md](../../ux/design-decisions.md) keeps the owner's choices and
  reasons in one place, so they outlast this plan.

## Security/privacy considerations

None. The reference page is development-only and uses invented names.

## Testing

- `src/designTokens.a11y.test.ts`: calm contrast on white and paper, and that no
  calm rule applies without the attribute.
- `src/components/ui/calmPrimitives.component.test.jsx`: the new pieces and hook.
- Before and after screenshots of the staff screens for step 1; of each changed
  screen at 390px, folded, unfolded and desktop for later steps.

## Rollout and rollback

Merging deploys. Step 1 has no visible effect. Any later step is undone for its
screens by removing the hook call.

## Acceptance criteria

- The owner has approved the reference page before any screen changes.
- Each step passes the repository bar and an accessibility check.
- The opt-in layer is gone at the end.

## Open questions

- None. The owner chose to remove the calm layer from step 1.
