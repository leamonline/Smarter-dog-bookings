# AE-03.2: Job mechanism comparison and synthetic pilot plan

**Status:** Evidence and plan for [ADR 017](../architecture/decisions/017-postgresql-native-durable-job-mechanism.md) (Proposed). Authorises nothing.
**Issue:** [#1348](https://github.com/leamonline/Smarter-dog-bookings/issues/1348)
**Inputs:** [AE-03.1 inventory](2026-11-30-ae-03-background-job-inventory.md), Supabase documentation read on 30 November 2026.

## 1. Comparison

Evidence labels: **Confirmed** (read in this repository), **Documented** (Supabase documentation), **Unverified** (not checked against this project).

| Criterion | A. Status quo plus sweepers | B. Job and attempt tables | C. `pgmq` | D. External broker |
|---|---|---|---|---|
| Records that work was owed, atomically with the write | No. Each sweeper infers it from business tables | Yes (Rule 1) | Yes, by enqueueing in the transaction | Only with an outbox table, so B plus a broker |
| Retries work that never reached a provider | Per-path code | Yes, lease expiry and back-off | Yes, **Documented**: visibility timeout hides a message, then it reappears | Yes |
| Keeps `unknown` as a terminal, non-retried state | Already true in the senders | Native: it is a state | Not native. Needs a table beside the queue; a message that times out reappears and would be retried | Not native |
| Per-attempt history | None | Append-only attempt table | Archive table, no attempt detail | Broker-specific |
| New infrastructure | None | None (existing `pg_cron`, `pg_net`) | Extension to enable. Supabase documents it; enablement on this project **Unverified** | New service and a second place for customer data |
| Fits the existing `notification_log` claim | Unchanged | Complements it; the index stays as the last guard | Complements it | Complements it |
| Cost to build | Four bespoke sweepers | Two tables, a worker, a sweeper, tests | Smaller queue code, but the ledger and `unknown` handling are still needed | Highest |
| Main risk | The same silent loss, found later | A wrong claim or fencing protocol | Visibility-timeout retry of an ambiguous send | Violates ADR 016's "boring option first" |

What the evidence supports:

- **Confirmed:** no job, attempt or claim table exists (inventory, headline 1). The claim row is created inside the receiving function (headline 2). The WhatsApp agent has no re-driver for `pending` events (headline 5).
- **Documented:** `pg_net` stores HTTP responses in `net._http_response`, and Supabase's own pattern for reliable background work pairs `pgmq` visibility timeouts with `pg_net` and an Edge Function. That shows the platform expects a queue beside `pg_net` for retries, which supports the principle, not the choice between B and C.
- **Inference:** B suits this system better than C because the central rule here is "never retry an ambiguous send", and a visibility timeout retries by design. C remains a sound fallback for the dispatch half.
- **Unverified:** `pg_net` request retention and queueing behaviour on this project; Edge Function maximum runtime; whether `pgmq` can be enabled.

Production counts of stuck rows do not appear in this table on purpose. Zero today would not show the failure mode is absent, and non-zero would only size it. See ADR 017.

## 2. Read-only verification queries

Run only through **technically enforced read-only access**, or hand to the owner to run. They return counts and catalogue facts, no customer rows. This thread has no such access, so it has not run them and has not used a write-capable connector. The Supabase connector available here is not shown to be read-only, so it was not used.

Paste into a read-only SQL session (for example a database role with `SELECT` only, or a session opened with `default_transaction_read_only = on`).

```sql
-- 1. Live cron jobs: compare with inventory section B (16 jobs expected).
select jobid, jobname, schedule, active
from cron.job
order by jobname;

-- 2. Live triggers that call out: compare with inventory section A.
select t.tgname, t.tgrelid::regclass as on_table, t.tgenabled, p.proname
from pg_trigger t
join pg_proc p on p.oid = t.tgfoid
where not t.tgisinternal
  and (t.tgname ~ '(notify|fire|slack|staff_push)' or p.proname ~ '(notify|fire_whatsapp|slack)')
order by t.tgname;

-- 3. Hand-hardened functions: read back the real definitions (they may differ from migrations).
select p.proname, pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'notify_on_booking_insert', 'notify_on_booking_cancelled', 'notify_on_booking_ready',
    'notify_waitlist_joined_trigger', 'fire_whatsapp_agent', 'notify_staff_booking_event',
    'notify_staff_inbound_message', 'notify_staff_signup_review', 'notify_staff_waitlist_joined',
    'notify_slack_booking_event'
  )
order by p.proname;

-- 4. pg_net settings and the age of its response history.
select name, setting from pg_settings where name like 'pg_net.%';
select count(*) as responses, min(created) as oldest, max(created) as newest
from net._http_response;

-- 5. Stuck WhatsApp events (counts only).
select processing_status, count(*) as events, min(received_at) as oldest
from public.whatsapp_events
where signature_valid = true
  and processing_status = 'pending'
  and received_at < now() - interval '1 hour'
group by processing_status;

-- 6. How far back cron failure history reaches.
select count(*) as runs, min(start_time) as oldest,
       count(*) filter (where status = 'failed') as failed
from cron.job_run_details;
```

Results go on #1348 as counts and dates only. Query 3 returns function source, which contains no customer data but does contain table and secret **names**; post it in the issue only after checking it holds no secret values (the functions read secrets from Vault at run time, so none are expected).

## 3. Synthetic pilot plan (T5, WhatsApp agent path)

Nothing here is approved. It is the plan the owner is asked to approve before any schema work.

**Scope:** local tiers only, synthetic events, mock providers. No production, no staging deployment, no customer data, no real Meta, Twilio, Anthropic or Slack calls.

| Step | Work | Output | Pass condition |
|---|---|---|---|
| 0 | Audit `whatsapp-agent/handler.ts` and its callees; list every external effect and whether it is naturally idempotent | Table in this note | Every effect has an idempotency key or is marked unsafe and handled as `unknown` |
| 0b | Find the real Edge Function maximum runtime and the agent's worst case from existing logs and docs | Lease length proposal | A lease strictly longer than both |
| 1 | Establish whether the local stack plus `supabase functions serve` can run in CI with `pg_net` | Yes or no, with a minimal workflow | The dispatch hop reaches a local function |
| 2 | Draft schema and claim functions in a throwaway local database, not a migration | SQL in the pilot branch only | Applies cleanly to a local stack |
| 3 | pgTAP and concurrency tests: two concurrent claimers get one job; lease expiry with an injected clock; stale completion rejected; enqueue fault injection leaves the booking committed and the job queued; enqueue failure aborts the booking | Test results | All pass, repeatedly |
| 4 | Deno tests with fake providers: step ledger skips finished steps, stops at a started step, moves to `unknown` | Test results | No second provider call in any crash position |
| 5 | Crash matrix: kill the worker before claim, after claim, between steps, after the provider call, before finalise | Matrix with outcome per position | Never a duplicate send; ambiguous positions end in `unknown` |
| 6 | Shadow design and cutover rehearsal: race the legacy call against the worker on the same event | Result | Exactly one winner in every run |
| 7 | Report: comparison with option C on the same tests, effort, and remaining unverified items | Update to this note | Owner decision on schema approval |

**Abort criteria:** any duplicate provider call in step 5 that cannot be closed by the ledger; an enqueue that can fail for a reason unrelated to the booking write; a claim protocol that needs more than the existing extensions.

**Approvals still required afterwards, none requested now:** a schema migration through the target-verified workflow; production shadow mode; any change to `whatsapp-agent`; deploying functions to staging, if that route is preferred.

## 4. What changed from the first draft

- The recommendation no longer says "check production counts first and skip if zero".
- The contradiction between atomic enqueue and never failing the booking is resolved by separating enqueue from dispatch and stating the trade-off openly.
- The pilot moved from "one job type behind a flag" to a synthetic local pilot first.
