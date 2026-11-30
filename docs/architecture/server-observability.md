# Server-side observability design (AE-06)

**Status:** Proposal for owner review. Nothing here is implemented. It needs no
new infrastructure to start, but step 3 needs a Sentry decision (see Gates).
**Evidence date:** 30 November 2026, base `main@76505a0`.
**Tracks:** [#1351](https://github.com/leamonline/Smarter-dog-bookings/issues/1351), programme plan AE-06.

## Problem

Sentry covers the browser only. No file under `supabase/functions/` references
Sentry, so a server failure is visible only if someone reads the Supabase
function logs. That matters most for the paths that touch customers: reminders,
confirmations, WhatsApp/SMS sends, the booking agent and push alerts.

Facts checked in the repository:

- 40 `serve` entry points under `supabase/functions/`; 16 `index.ts` files call `console.error`.
- Nothing carries a request or correlation id across a function, its callers and the database rows it writes.
- Some failure state is already durable in Postgres: `notification_log` (pending/failed), `whatsapp_events.processing_status`, `booking_events`, `booking_funnel_events` and `booking_denials`. A daily counts-only health line already goes to Slack ([`pipelineHealth.ts`](../../supabase/functions/_shared/pipelineHealth.ts)).
- Expected refusals are now separated from faults in the browser by [`expectedRefusal.ts`](../../src/engine/expectedRefusal.ts). The server needs the same distinction before it reports anything, or it will inherit the noise.

## Principles

1. **PostgreSQL stays the record of what happened.** Logs and Sentry are for noticing and diagnosing, not for business truth.
2. **Refusals are not errors.** A gate saying no is logged at `warn` with a reason code; only faults page anyone.
3. **No customer data in telemetry.** The same rule as the Slack alerts: names, phones, addresses and message bodies never leave the function. Reuse the browser redaction rules rather than inventing new ones.
4. **Smallest thing that works.** Extend what exists before adding services.

## Proposed design

### 1. One shared logger for Edge Functions (no new infrastructure)

Add `supabase/functions/_shared/log.ts` exposing `log.info | warn | error(event, fields)`:

- Emits one JSON line per call to stdout/stderr, which Supabase function logs already capture.
- Fixed envelope: `ts`, `level`, `fn` (function name), `event` (stable snake_case), `request_id`, `outcome`, `code`, plus whitelisted scalar fields (counts, ids of rows, reason codes).
- Strings pass through a redaction step ported from `src/lib/sentry.js` so a stray phone number or email cannot be logged.
- `expected: true` for refusals (opt-out honoured, closed day, capacity, `booking_not_cancellable`); these log at `warn`.

### 2. A request id that survives the whole chain

Generate (or accept `x-request-id` from the caller) at the top of each function, include it in every log line and in outbound calls between functions, and store it on the durable rows we already write (`notification_log`, `whatsapp_events`). Where a column is missing, that is a schema change and belongs behind AE-03's approved job design, not this package.

### 3. Report faults to Sentry from the server (needs a decision)

Options, in order of preference:

| Option | Cost | Trade-off |
|---|---|---|
| A. Server events into the **existing** Sentry project, tagged `runtime=edge` | No new project | Mixes browser and server issues; separated by tag and alert rules |
| B. A separate Sentry project and DSN | Needs approval (#994) | Cleaner alerting and quota, but a new secret to manage |
| C. Logs only, plus the existing Slack health line | None | No grouping, no alerting on a single failure |

**Recommendation: A**, via a `captureFault()` wrapper that only fires for `level=error && expected !== true`. It uses the Deno Sentry SDK or the plain HTTP envelope API with `SENTRY_DSN_EDGE` as an Edge secret. Both A and B need a secret set in Supabase, so neither is started without owner approval.

### 4. Release and source-map tagging (#994)

Tag server events with the git SHA (`GIT_SHA` set by the existing Edge deploy workflow). Browser source maps are a separate, already-open item.

### 5. Detect silence, not just errors

The past failure here was a reporter that never sent anything. Mirror `check:sentry`: a scheduled check that fails if no server heartbeat has arrived in 24 hours, so a misconfigured DSN cannot hide again.

## Rollout in small PRs

| Step | Change | Needs approval |
|---|---|---|
| 0 (done in this PR) | Browser: expected refusals logged as `warn` | No |
| 1 | `_shared/log.ts` and tests; adopt in 2 pilot functions (`reminder-send`, `whatsapp-send`) | No |
| 2 | Request id propagation between functions | No (no schema) |
| 3 | `captureFault()` + `SENTRY_DSN_EDGE` | **Yes: secret, and A vs B** |
| 4 | Heartbeat check | Yes if it uses a new schedule |
| 5 | Adopt across the remaining functions | No |

## Verification per step

Unit tests for the redaction and the refusal/fault split; a function-level test that a refusal path emits `warn` and a fault emits `error`; for step 3, one deliberate synthetic fault in a non-production function, observed in Sentry, with no customer data. Rollback is removing the wrapper; behaviour of the functions themselves does not change.

## Open questions for the owner

- Option A or B for server events?
- Is a 24-hour silence window right, given the salon is open Monday to Wednesday only?

## Not in scope

New Sentry projects or DSNs, production configuration, schema changes (columns for request ids belong to AE-03), and alert routing.
