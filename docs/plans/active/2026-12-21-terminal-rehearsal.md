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
No additional SQL. The existing service-only RPC falls back to the requested amount when given a completion without a total. Keep that path unreachable from both callers.

### API changes
Unverified completion returns a retriable 503 to Square. A failed status read leaves the staff attempt open.

### UI changes
No layout or copy changes. Verify the existing pending and check-again states.

### Security/privacy considerations
Use sandbox credentials, isolated staff fixtures and signed webhook requests. Never log access tokens or buyer details.

### Dependencies
Both handlers must run the same verified revision and the seller token must permit Payment reads.

### Risks
A second staff session may offer another tender. A mismatched Payment or multiple payment IDs require reconciliation. Keep live activation blocked pending evidence.

### Migration/rollout
Follow the [sandbox sequence and recovery procedure](../../square-terminal.md#staging-rehearsal-for-1537). Preserve the existing migration and history.

### Implementation sequence
Reproduce with fixtures, verify Payment identity and total in both callers, protect pending attempts, then rehearse with approval.

### Testing
Run `deno test --allow-env supabase/functions/{_shared/squareTerminal,square-terminal/handler,square-deposit-webhook/handler}.test.ts` and the Edge type check. Require database tests and the web and iOS checks on the PR head.

### Observability
Record synthetic attempt status, settlement count, GBP amount, webhook retry result and revision. Confirm no live requests.

### Documentation updates
Keep the rehearsal and recovery instructions in the Terminal runbook.

### Definition of done
The successful case settles once. Ambiguous cases stay open, confirmed cancellations remain unpaid, and the existing deposit flow still works.

### Open questions
Does the sandbox seller return the linked checkout ID on the Payment, and can another staff session record a competing tender? Verify on staging before any production decision.
