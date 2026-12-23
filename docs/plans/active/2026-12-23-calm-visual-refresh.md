# Calm visual refresh

Status: Active (step 1 live; step 2, homepage and services, in review)
Issue: [#1593](https://github.com/leamonline/Smarter-dog-bookings/issues/1593)
Base: `main` at `3e8295c`
Last verified: 2026-12-23
Owners: `src/calm-look.css`, `src/hooks/useCalmLook.js`, `src/components/ui/**`, `src/components/dev/DesignReference.jsx`, `docs/ux/**`, `website/src/index.css`, `website/src/components/**`
Dependencies: #1537 overlaps staff check-out (step 5). None for step 1
Related requirements: `REQ-A11Y-001`
Related ADRs: [ADR 009](../../architecture/decisions/009-independent-applications-in-one-repository.md)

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
   ("equally bold") of the [flyer visual language](2026-11-22-flyer-visual-language.md),
   and tones down its motifs.
2. **Keep the blue** (`#2A62A8`) for links and selection, beside booking yellow.
3. **Poppins headings, system body text.** Replaces Montserrat for body text.
4. **No visible phone number.** The portal dashboard and Support page offer
   "Message us on WhatsApp" only.

Unchanged: status, safety and dog-size colours; the paper background; no dark
theme; no purple; WCAG AA contrast; the approval step for new customers;
message-only contact; the deposit rule; the four calendar states.

## Current behaviour

Every screen uses the tokens in `src/index.css`. Live screens change only when
they call `useCalmLook()`. In the booking app nothing calls it yet except the
development reference. The website mirrors the values in `website/src/index.css`.

## Desired behaviour

Each screen group moves over in its own reviewed pull request. When all have
moved, the calm values are folded into `@theme`, and the opt-in layer is deleted.

## Scope

One pull request per step, stopping for owner review after each.

1. Design system: tokens, the new shared pieces and a reference page. Merged in #1595.
2. Homepage and services, including the opening calendar and guide prices by size.
3. Booking wizard.
4. Customer dashboard, next appointment first.
5. Staff Today and check-out.
6. Inbox, FAQ, Terms and Support.

## Non-goals

Database, booking rules, messaging, payments, the iPhone app, and the owner's
wording in the Terms.

## Relevant code

- `src/calm-look.css`: every calm value, scoped to `<html data-look="calm">`.
- `src/hooks/useCalmLook.js`: turns it on while a screen is mounted.
- `src/components/ui/`: `SegmentedControl`, `ListGroup`/`ListRow`, `Sheet`,
  `ListSkeleton` and `Button size="lg"` are new.
- `src/customer-portal.css`: names Montserrat directly in several rules, so step 3
  must move those to `var(--font-sans)`.
- `website/`: a separate application. Step 2 mirrors the values there; nothing is
  shared at code level.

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

- The opening calendar sits under the hero and shows five weeks at a time across
  the 180 days the diary publishes. A dot, a plus, a barred ring, stripes or no
  tile marks each state, so none relies on colour.
- "Fully booked" comes from `is_fully_booked` in `get_public_open_days`, which was
  already public and means the day is at the salon's daily limit. No counts or
  times are shown, and new customers still need approval before they see any.
- The closure line comes from the verified holiday notice, or else from the next
  normally-open day the diary has closed within 28 days. It needs a reopening day.
- Guide prices for each size mirror `PRICING` in `src/constants/salon.ts`. Change
  both together.
- The bank-holiday popup appears only when the diary agrees with all three days it
  names. It ignored the diary before, so it could promise the wrong Christmas hours.
- System body text, the header, the footer and the loss of the grain overlay
  reach every website page. The other pages' layouts wait for step 6.

## Security/privacy considerations

None. The reference page is development-only and uses invented names.

## Testing

- `src/designTokens.a11y.test.ts`: calm contrast on white and paper, and that no
  calm rule applies without the attribute.
- `src/components/ui/calmPrimitives.component.test.jsx`: the new pieces and hook.
- `website/src/constants/calmTokens.test.js`: the same contrast on the website.
- `website/src/components/OpenDaysCalendar.test.jsx`: every calendar state, its
  loading and unavailable messages, and keyboard use.
- Before and after screenshots of the staff screens for step 1; of each changed
  screen at 390px, folded, unfolded and desktop for later steps.

## Rollout and rollback

Merging deploys. Step 1 has no visible effect. Any later step is undone for its
screens by removing the hook call, except step 2: the website has no hook, so
revert its pull request.

## Acceptance criteria

- The owner has approved the reference page before any screen changes.
- Each step passes the repository bar and an accessibility check.
- The opt-in layer is gone at the end.

## Open questions

- None for step 2 beyond the owner's review.
