Status: Active (decision accepted 2026-12-07; implementation in review)
Issue: [#1429](https://github.com/leamonline/Smarter-dog-bookings/issues/1429)
Base: `claude/laughing-ride-yexqnv` at `500b978`
Last verified: 2026-12-14
Owners: `src/components/ui/DayCard.jsx`, `src/components/views/today/stack/StackCard.jsx`
Dependencies: None
Related requirements: None
Related ADRs: None

# Day card: a red safety flag and a safety bubble

## Goal

A dog with a safety note (bites, reactive, muzzle, pregnant and so on) is
spotted faster on `/today`. The strip shows a red flag next to the safety words,
and the lifted card opens with a "safety bubble" listing every note on its own
line. Nothing else on the card changes: same 128px height, same single tap
target, same words, same accessible name.

## Implementation update, 14 December 2026

The wallet now sizes strips to their contents with a 72px minimum and wraps
long lines. Preserve this behaviour in place of the original fixed-height
assumption below. Grouped cards use `HouseholdCard.jsx` for their strips
and share the expanded safety list. Both paths use the same flag.

## Why

The design system carried a `DayStackCard` proposal whose safety notes sat
behind a red flag with a pop-up bubble. When the app shipped its own `DayCard`
the proposal was archived (design system, `archived/components/DayStackCard`),
but the flag idea was asked for and is worth keeping: in a long stack, the
safety words on line 2 are bold but take the card's ink colour, so a "Bites"
card looks much like a card without one at a glance across the room.

## Current behaviour

Verified in code at `500b978`:

- **Strip, line 2:** `DayCard.jsx` leads line 2 with `data-stack-safety`: a 12px
  `AlertTriangle` and the first note in bold, in `var(--card-ink)` (the status
  ink), then "+N" for any more. Line 2 truncates from the end so the surname
  goes before the warning.
- **Accessible name:** the strip's name begins with its visible words in order,
  then adds "Safety note:" and every note in full (`DayCard.jsx`, `spoken`).
- **Lifted view:** `StackCard.jsx` renders a coral panel
  (`bg-brand-coral-light`, `text-brand-coral-text`) reading "Safety note:" and
  all notes joined by commas, first in the full view.
- **Ordering:** `orderSafetyFacts` (`src/engine/safetyOrder.ts`) decides which
  note leads.

Two documented decisions constrain any change:

1. `docs/today-command-centre.md`, "The safety note is words, not an icon" and
   the accessibility contract: the strip is the card's **only** control, and
   there is **no hover-only information**. A separate 44px safety button
   (`SafetySummary`) was removed for this reason, and the board before it was
   criticised for a triangle with a `title` tooltip that "reaches neither a
   touch user nor a screen reader — and this is welfare information".
2. `docs/plans/active/2026-11-22-flyer-visual-language.md`, non-goals: "No
   change to the safety colours (`SafetyAlertChip` and day-card safety words)."

## What this proposes, and what it deliberately does not

The archived design put the notes **behind** a flag that opened a bubble on
hover, focus or click. Built literally in the app, that would:

- put a second button inside the strip's `<button>`, which is invalid HTML and
  breaks the single-tap-target contract;
- make hover the quickest way to read the notes, which wet hands on a touch
  screen do not have;
- float a bubble that the next card in the stack would overlap or clip;
- bring back the `SafetySummary` button and the tooltip pattern the app
  removed on purpose.

So this proposal keeps the words exactly where they are and adds the flag and
bubble **around** them:

1. **Red flag on the strip.** Replace the 12px `AlertTriangle` before the first
   note with a filled 14px Lucide `Flag` in `color-brand-coral-text`. The words
   stay bold in the card's ink. The flag is `aria-hidden`; the spoken name is
   unchanged. It is not a button.
2. **Safety bubble in the lifted view.** Restyle the existing coral panel as a
   speech bubble: the same coral wash and text, a 1px coral border, a small tail
   at top left pointing up at the strip's flag, the flag again beside the
   heading "Safety", then **one note per line** in the `orderSafetyFacts`
   order, instead of one comma-joined sentence. Lifting the card (the one tap
   the strip already has) is what opens the bubble.

```
Strip (closed):
  09:30  Nell ·························· £42 due  [Ready]
  ⚑ Bites / Nips +1 · Cocker spaniel · Full Groom · Raman ···· waiting 50 min
  └ red flag, words still in card ink

Lifted view, first block:
  ┌─◤──────────────────────────┐
  │ ⚑ Safety                    │
  │ Bites / Nips                │
  │ Pregnant                    │
  └─────────────────────────────┘
```

## Colour check

`color-brand-coral-text` (#B83A4F) as a non-text icon needs 3:1 against the
card. Against every status tint in `src/constants/statusPalette.ts` it measures
4.21:1 (No-show) to 5.22:1 (Unknown), so it passes everywhere. The words are
**not** turned red: as text they would fall below 4.5:1 on Unconfirmed (4.38),
Reconfirmed (4.47) and No-show (4.21). On a No-show card the flag is red on a
brick tint: it still passes, but it stands out less there.

## Scope

- `src/components/ui/DayCard.jsx`: swap the line-2 icon.
- `src/components/views/today/stack/StackCard.jsx`: the lifted-view panel's
  markup (a heading and a list) and classes.
- `src/components/views/today/stack/dayStack.css`: the bubble tail (one
  pseudo-element), if Tailwind cannot express it cleanly.
- Tests and docs listed below.

## Non-goals

- No hover or click pop-up on the strip, and no new button anywhere on a
  closed card.
- No change to the 128px card height, the truncation order, "+N", the spoken
  name, `orderSafetyFacts`, statuses, `tokenActions` or any data.
- No change to `SafetyAlertChip` or safety colours elsewhere.
- No iPhone change (`ios/`); the iPhone staff view can follow separately if
  this lands.

## UI changes

- **States:** no safety notes: nothing changes. One note: flag, note. Several:
  flag, first note, "+N" on the strip; every note listed in the bubble.
- **Accessibility:** the flag is decorative; meaning stays in the words and in
  the strip's accessible name, which is unchanged (so voice control and axe's
  label-in-name check are unaffected). The bubble is a heading plus a list, so a
  screen reader announces "Safety, list, 2 items".
- **Reduced motion:** nothing animates.
- **Responsive:** the flag is 2px wider than the triangle; check that line 2 on
  a 320px phone still truncates from the end.

## Dependencies

The product decision was accepted on 2026-12-07 (see Open questions). There are no open pull requests touching `DayCard`
or the stack at the time of writing.

## Risks

- **Red as a new strip hue.** The command-centre rule says urgency is weight,
  never a new hue. A safety flag is not urgency, but it is still a second hue
  on every flagged strip. Low risk, but it is the main design trade-off.
- **Flag fatigue.** If most dogs carry a note, the flag stops standing out.
  Check how many of a normal day's dogs carry one before building.
- **Visual drift from the iPhone app** until it follows.

## Migration/rollout

Frontend only; no database, Edge Function or flag. Ships with the next
production deploy after merge; rolled back with a Vercel instant rollback.

## Implementation sequence

One small pull request:

1. `DayCard.jsx`: `AlertTriangle` → `Flag` (filled, 14px, coral-text,
   `aria-hidden`). Update `DayCard.component.test.jsx` to assert the flag's
   presence and that the safety words and spoken name are unchanged.
2. `StackCard.jsx`: render the panel as a heading and a `<ul>`, one `<li>` per
   fact, with the bubble classes. Update `dayStack.component.test.jsx`
   ("the safety note") for the list.
3. Update `docs/today-command-centre.md` (strip diagram, the "words, not an
   icon" paragraph, the full-view description) and the flyer plan's safety
   colour non-goal, noting this exception.
4. Update the design system's `DayCard` card to match.

## Testing

`npm run lint`, `npm run check:docs`, `npm run typecheck`, `npm run test`
(the two component suites above plus the full suite), `npm run build`, and the
day-stack Playwright specs on mobile and desktop. A manual check on a phone in
the salon's lighting is worth more than any of these for the "does it stand
out" question.

## Observability

None needed: no data or behaviour change.

## Documentation updates

`docs/today-command-centre.md` and the flyer visual-language plan, as in step 3.

## Definition of done

- A flagged dog's strip shows the red flag before its safety words; an
  unflagged strip is unchanged.
- The lifted view opens with the bubble listing every note, one per line.
- Card height, truncation order and accessible name are unchanged, proven by
  the existing tests still passing alongside the new assertions.
- CI green; docs updated.

## Open questions

1. ~~Accept a red safety flag as an exception to "no change to the safety
   colours"?~~ **Decided 2026-12-07: accepted** by the salon, for this day-card
   flag only. `SafetyAlertChip` and other safety colours are unchanged.
2. Checked 14 December. The aggregate for the preceding four weeks showed
   safety notes on about 7% of completed dog visits, using the current alerts
   and pregnancy marker. The flag should remain distinctive.
3. Should "Pregnant" get its own glyph rather than sharing the flag? Not
   proposed here.
