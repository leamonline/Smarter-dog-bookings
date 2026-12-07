# Server-side observability design (AE-06)

**Status:** Direction approved by the owner on 30 November 2026: reuse the existing
Sentry project with `runtime=edge` tagging. Each step still needs its own PR, and
any production secret or deployment needs separate approval. Nothing past step 0
is implemented.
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

### 3. Report faults to Sentry from the server (approved: existing project)

Server faults go to the **existing** Sentry project, tagged `runtime=edge`, through a `captureFault()` wrapper that fires only for `level=error && expected !== true`. `SENTRY_DSN_EDGE` is an Edge secret. Setting that secret and deploying are separate approvals, not covered by approving the design.

Required properties:

- **Strict field allowlist.** Only named scalar fields (counts, row ids, reason codes, function name) can be sent. Unknown fields are dropped, not redacted after the fact.
- **Validated correlation id.** An inbound `x-request-id` is accepted only if it matches a strict pattern (for example a UUID); otherwise a fresh one is generated, so a caller cannot inject arbitrary text into logs.
- **Redaction** ported from `src/lib/sentry.js`, applied as a second layer behind the allowlist.

### 4. Release and source-map tagging (#994)

Tag server events with the git SHA (`GIT_SHA` set by the existing Edge deploy workflow). Browser source maps are a separate, already-open item.

### 5. Detect silence, not just errors

The past failure here was a reporter that never sent anything. Each function family sends a heartbeat, and a **daily** check fails if none arrived. It runs **seven days a week**: the salon is open Monday to Wednesday, but scheduled reminders, sweeps and inbound messages do not stop, so a quiet-day exemption would hide exactly the outages that matter.

## Status of step 3

The reporter code (`_shared/captureFault.ts`, wired into the shared logger) is **dormant until `SENTRY_DSN_EDGE` is set**. Merging it deploys code that sends nothing. It reports only unhandled error-level lines, posts the logger's already-allowlisted fields over Sentry's HTTP envelope API (no SDK), accepts only an `https` `*.sentry.io` DSN, and never throws or blocks beyond a 3-second timeout. Setting the secret, and the daily heartbeat check, remain separate approvals.

## Status of step 4

The heartbeat code is **dormant until `SENTRY_DSN_EDGE` is set**, like the reporter. `sendHeartbeat()` in `_shared/captureFault.ts` posts one Sentry cron check-in (monitor slug `edge-notify-booking-reminder-daily`, fixed in code) when a scheduled `notify-booking-reminder` run reaches its work, including the closed-day and nothing-to-send outcomes, so the check-in means "the job ran", not "reminders were sent". The job is already scheduled by cron every day of the week, so this adds **no new production schedule**. Staff-triggered single-booking sends and the London-hour skip do not check in. What remains for the owner: set the secret, then create a Sentry cron monitor for that slug with a daily schedule (seven days a week) and a grace margin, and route its alert.

## Rollout in small PRs

| Step | Change | Needs approval |
|---|---|---|
| 0 (done in this PR) | Browser: expected refusals logged as `warn` | No |
| 1 | `_shared/log.ts` and tests; adopt in 2 pilot functions (`reminder-send`, `whatsapp-send`) | No |
| 2 | Request id propagation between functions | No (no schema) |
| 3 | `captureFault()` + `SENTRY_DSN_EDGE` | **Yes: production secret and deployment** |
| 4 | Daily heartbeat check, seven days a week | Yes if it needs a new production schedule |
| 5 | Adopt across the remaining functions | No |

## Verification per step

Unit tests for the redaction and the refusal/fault split; a function-level test that a refusal path emits `warn` and a fault emits `error`; for step 3, one deliberate synthetic fault in a non-production function, observed in Sentry, with no customer data. Rollback is removing the wrapper; behaviour of the functions themselves does not change.

## Not in scope

New Sentry projects or DSNs, production configuration, schema changes (columns for request ids belong to AE-03), and alert routing.
