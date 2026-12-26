Status: Active
Issue: PR #1537
Base: claude/square-terminal-llh1au at fa7667236a2c380d642e9382b1d2e080be49c12d
Last verified: 2026-12-21
Owners: Square Terminal adapter and webhook handlers
Dependencies: #1536
Related requirements: [Staff checkout](../../square-terminal.md)
Related ADRs: None

### Goal
Rehearse a single synthetic card sale without risking a second collection.

### Why
A checkout can time out after reaching the reader. A request amount alone cannot establish how much the customer paid.

### Current behaviour
At the base revision, both checkout polling and signed events forwarded requested money to the settlement RPC. Cancel could close a pending attempt without a Square ID. Four offline regressions reproduced these risks. The [migration receipt](../../migrations.md) records a prior staging apply. Current hosted configuration remains unverified.

### Desired behaviour
Keep ambiguous attempts open. Settle once from a completed GBP Payment linked to the checkout.

### Scope
Square Terminal requests and signed Terminal events in the deposit webhook.

### Non-goals
Live charging, production migration, changes to booking policy and live customer data.

### Relevant code
See `supabase/functions/_shared/squareTerminal.ts`, `square-terminal/handler.ts` and `square-deposit-webhook/handler.ts` under the same functions directory.

### Architecture
Both callers verify Payment evidence before invoking the existing record RPC. The database remains the sole settlement writer.

### Data/database changes
`20261222020000_square_terminal_payment_hold.sql` (on staging since 23 December 2026) holds other payments while an attempt is open or `CANCELED` (`TIMED_OUT`), enforces `bookings -> square_terminal_checkouts` lock ordering, protects `cancelled:` / `expired:` error markers and keeps all three settlement guards from `20261221210000`. `20261224100000_square_terminal_staff_check.sql` replaces its ten-minute auto-expiry with a staff confirmation: from ten minutes after `created_at`, and for a Ready for collection booking only then, the hold ends when staff say they checked the Terminal.

### API changes
Unverified completion returns a retriable 503 to Square. A failed status read leaves the staff attempt open. `square-terminal` returns additive `cancelReason`, `expired`, and `holdExpiresAt` fields, includes every unconfirmed `TIMED_OUT` or open attempt in `open`, adds `checked` for the staff confirmation, and lets `status` (**Check again**) re-query Square on `TIMED_OUT` and `expired:` rows.

### UI changes
Add a dedicated timed-out / expired state (never claiming "Nothing was taken.") with **Check again**, offering **Not paid on the Terminal** from ten minutes after sending, on every screen.

### Security/privacy considerations
Use sandbox credentials, isolated staff fixtures and signed webhook requests. Never log access tokens or buyer details.

### Dependencies
Both handlers must run the same verified revision and the seller token must permit Payment reads.

### Risks
A timed-out checkout can still transition to `COMPLETED` while the reader is finishing payment; holding until staff confirm, from ten minutes after `created_at`, covers that window, and the confirmation works without Square so an outage cannot strand the till (a late `COMPLETED` after that is recorded as `already_paid` for manual Square refund). A mismatched Payment or multiple payment IDs require reconciliation. Keep live activation blocked pending evidence.

### Migration/rollout
Follow the [sandbox sequence and recovery procedure](../../square-terminal.md#staging-rehearsal-for-1537). Preserve the existing staging-applied migrations (`20261218120000`, `20261221210000`, `20261222020000`) and history.

### Implementation sequence
Reproduce with fixtures, verify Payment identity and total in both callers, protect pending and `TIMED_OUT` attempts until staff confirm, then rehearse with approval.

### Testing
Run `deno test --allow-env supabase/functions/{_shared/squareTerminal,square-terminal/handler,square-deposit-webhook/handler}.test.ts` and the Edge type check. Require database tests (including pgTAP `296` and `scripts/verify-square-terminal-concurrency.sh`) and the web and iOS checks on the PR head.

### Observability
Record synthetic attempt status, settlement count, GBP amount, webhook retry result and revision. Confirm no live requests.

### Documentation updates
Keep the rehearsal and recovery instructions in the Terminal runbook.

### Definition of done
The successful case settles once. Ambiguous cases and `TIMED_OUT` attempts keep the hold until reconciliation or a staff confirmation (never claiming "Nothing was taken."), `BUYER_CANCELED` and `SELLER_CANCELED` remain unpaid and release immediately, confirmed attempts release every screen without deadlocking late completion, and the existing deposit flow still works.

### Open questions
Does the sandbox seller return the linked checkout ID on the Payment, and do second-screen cash/card presses stay blocked throughout active and `TIMED_OUT` holds until staff confirm? Verify on staging before any production decision (note `.github/workflows/staging-square-terminal.yml` on `main` pins the earlier SHA and must be updated deliberately before re-rehearsing).

### PR #1606 recovery checks

Keep starts disabled. Return all unresolved attempts in a single snapshot, prefer the
bound open checkout for cancellation and check the remaining bound IDs on refresh
by staff. Carry the refund warning separately from the hold. Verify the recovery
RPCs with pgTAP 296, exercise cancellation with synthetic Square answers and test
web and Swift recovery before merging. Hosted migration and activation remain separate.

### Follow-up to cf4dee14

Expose each outstanding duplicate in staff Today even without a hold. Record
staff confirmation of an external refund per checkout and keep the original
outcome. Prevent stale provider reads from reversing a cancellation request.
Exercise the RPCs in local PostgreSQL and the Edge, web and Swift clients with
synthetic answers. No hosted migration, payment activation or deployment.
