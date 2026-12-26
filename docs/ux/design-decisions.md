# Design decisions: what the owner chose, and why

Status: Active
Last verified: 2026-12-26 against `main@bc1d2c2`
Scope: The marketing website, the customer portal and the staff dashboard. The
iPhone app follows its own rules ([ios/README.md](../../ios/README.md)).

Read this before changing how anything looks. It records the owner's choices from
the December 2026 visual and usability work ([#1593](https://github.com/leamonline/Smarter-dog-bookings/issues/1593)).
Exact values and component rules live in [design-system.md](design-system.md).

**The short version:** keep the flyer look, and make it clearer. When something
feels wrong, fix the order, the wording or the number of taps before the style.

## Fixed rules

Only the owner changes these.

| Rule | What it means in practice |
|---|---|
| No dark theme | One light look everywhere. |
| No purple | The website's `plum` and the app's `brand-purple` tokens are old names for charcoal. Confirmed bookings are periwinkle, an [approved status colour](../plans/active/2026-11-22-flyer-visual-language.md). `src/noPurple.test.ts` holds this for the app. |
| Charcoal base, WCAG AA contrast | Check it with an accessibility scan, not by eye. |
| New customers are approved before they see times | Explain it as care for the dog, never as a barrier. |
| Contact is by message only | WhatsApp or email. Do not write the phone number out or offer a call. Tests hold this on the guide pages and the booking unavailable page. |
| The £10 deposit follows two missed appointments in 12 months | It comes off the cost of the groom. Cancelling on the day counts as missed ([ADR 015](../architecture/decisions/015-same-day-cancellation-is-a-no-show.md)). |
| The Terms are the owner's words | Layout can change freely. Wording needs their approval. |
| Status, size and safety colours are frozen | They carry meaning staff rely on. |

## Choices and reasons

### Keep the flyer look

A calmer restyle was built and shown on the homepage and services page. The owner
compared it with the live site and preferred the live one, then chose to keep the
booking app's look too. So the bands, polaroids, dividers, stickers and Montserrat
stay on the website, and the app keeps the look it had. **Do not propose the
calm restyle again** unless the owner asks. ([#1596](https://github.com/leamonline/Smarter-dog-bookings/pull/1596))

### Opening days: green, yellow, charcoal

Green is open, yellow is fully booked, charcoal is closed. The owner asked for the
three to be clear at a glance, and for open to be green. Each day also says
"Open", "Full", "Closed" or "Holiday", so nobody has to rely on colour. That green
is used nowhere else on the website. If the diary cannot be read, the strip says so and never
guesses. ([#1596](https://github.com/leamonline/Smarter-dog-bookings/pull/1596))

### Prices say "From"

The owner asked for this to be very clear. On the website every grooming price
reads "From £…". The services page shows all three sizes, and picking a size
highlights a price without hiding the others. Walk-in services are a flat £10.
Anal gland expression is not part of a Full Groom: it is an extra £10.
([#1596](https://github.com/leamonline/Smarter-dog-bookings/pull/1596), [#1610](https://github.com/leamonline/Smarter-dog-bookings/pull/1610))

### Services is the page with the wow factor

The service icons are stickers there, at the owner's request. Movement is
decoration: every price and sticker still shows with JavaScript off, and nothing
animates under reduced motion. ([#1596](https://github.com/leamonline/Smarter-dog-bookings/pull/1596))

### Explain the rules kindly, in one place

The FAQ says why an account comes first and why contact is by message. The page
and the data given to search engines come from one list, so they cannot disagree.
([#1605](https://github.com/leamonline/Smarter-dog-bookings/pull/1605))

### Long pages are documents, not cards

Terms and Support were stacks of matching cards that hid what people came for.
Terms is now one document with a contents list, and every section has its own link
to send to a customer. Support starts with how to reach us.
([#1607](https://github.com/leamonline/Smarter-dog-bookings/pull/1607), [#1608](https://github.com/leamonline/Smarter-dog-bookings/pull/1608))

### Booking: fewer taps, no dead ends

Do for the customer what has only one answer, such as ticking their only dog, but
never confirm for them. Going back keeps what is still true: a new service keeps
the time, a new dog or date does not. If something fails, offer Try again.
([#1599](https://github.com/leamonline/Smarter-dog-bookings/pull/1599))

### Customer dashboard: the next groom first

The next appointment leads, with how soon it is. Offer only what the server will
accept, and when it no longer will, say why and link to WhatsApp.
([#1600](https://github.com/leamonline/Smarter-dog-bookings/pull/1600))

### Staff screens: the dog in front of you

The queue and the payment buttons matter most, so waiting lists fold to one line
and nothing covers the open booking. Never lose a typed amount without asking, and
never say something about a payment or message that is not true.
([#1602](https://github.com/leamonline/Smarter-dog-bookings/pull/1602), [#1603](https://github.com/leamonline/Smarter-dog-bookings/pull/1603), [#1604](https://github.com/leamonline/Smarter-dog-bookings/pull/1604))

## Before you change how something looks

1. Keep to the fixed rules. If one is in the way, ask the owner.
2. Change one screen or page per pull request, as a draft for the owner to review.
3. Look at it at 320px, 390px, on a folded and an unfolded phone, at 1280px, and
   at 390px with 200% text.
4. Run an accessibility scan, and use it with a keyboard and with reduced motion.
5. Where there are two good options, show the owner both and recommend one.

## Where the product does not match yet

Found on 26 December 2026. None is approved for change.

- **The number is still written out** in the privacy notice
  (`PrivacyPolicyPage.jsx`) and in `website/public/llms.txt`, which AI assistants read.
- **Some messages still invite a call**, though there is no phone line: the email
  reminder (`src/lib/reminders/templates.js`), the message when a large dog cannot
  have a time (`src/engine/denials.ts`), and the database's message when it is too
  late to book online (the wizard shows its own wording instead; changing the
  original needs a migration).

## Open question

**The unused calm styling.** `src/calm-look.css`, `useCalmLook()`, `SegmentedControl`,
`ListGroup`, `ListRow`, `Sheet` and `ListSkeleton` were built for the restyle that
was not chosen. Only the development reference page uses them. Recommendation:
remove them, so nobody mistakes them for the current look. The owner has not
decided.
