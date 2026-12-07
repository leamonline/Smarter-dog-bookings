# ADR 017: PostgreSQL-native durable job mechanism

Status: **Proposed**, amended 30 November 2026. Not accepted. No schema change, migration or code is authorised by this record.
Date: 2026-11-30
Depends on: [ADR 016](016-architecture-evolution-programme.md) (direction accepted in principle; this mechanism needs its own acceptance), [ADR 003](003-separate-operation-success-from-notification-delivery.md)
Issue: [#1348](https://github.com/leamonline/Smarter-dog-bookings/issues/1348) (AE-03.2)
Evidence: [AE-03.1 inventory](../../research/2026-11-30-ae-03-background-job-inventory.md), [comparison and synthetic pilot plan](../../research/2026-11-30-ae-03-job-mechanism-comparison-and-pilot-plan.md)

## Owner direction (30 November 2026)

A PostgreSQL-native job mechanism is acceptable in principle. Before final
acceptance this ADR must resolve the atomicity contradiction, protect the whole
WhatsApp chain from duplicates, define lease, fencing, recovery, ambiguity,
idempotency and reconciliation, never retry an `unknown` provider outcome, not
treat "no stuck jobs today" as proof the mechanism is unneeded, define cutover
and rollback, and reconcile testing with staging having no Edge Functions. The
owner also asked for an evidence-backed comparison and a synthetic pilot plan
before any schema or implementation approval. Both are in the linked note.

## Context

The inventory found 9 live trigger functions and 10 `pg_cron` HTTP jobs that
leave the database through `pg_net`, which has no retry and no record of intent.
Duplicate sending is largely solved: Edge Functions reserve a `notification_log`
row under a partial unique index, and `docs/send-outcomes.md` forbids retrying an
`unknown` provider outcome. What is missing is a record that work was **owed**,
written in the same transaction as the business change.

Four paths lose an obligation silently: booking confirmed (T1), booking
cancelled (T2), waitlist joined (T4) and the inbound WhatsApp agent run (T5).
The rest are advisory, self-healing or internal. The #603 Tranche B `STOP` is
unchanged and #610 is not reopened.

## Decision (proposed)

Adopt **Option B**: a small job table and an append-only attempt table inside
PostgreSQL, claimed with leases, dispatched by the existing `pg_cron` and
`pg_net`, with the rules below. Pilot on T5 only, on synthetic data, then decide
on T1, T2 and T4 separately. Options A, C and D are compared in the linked note.

Whether the counts of stuck rows in production are zero or not does **not**
decide this. Absence of observed loss is weak evidence against a failure mode
that exists by construction: `pg_net` has no retry, the claim row is created
only after a request arrives, and a rare event can sit outside any short
observation window. The production counts size the risk and set the pilot
baseline. They are not a go or no-go test. The case rests on the design gap, the
cost of one silent loss (a customer never told, or an inbound message never
answered), and the small size of the change.

## Rule 1: the atomicity contradiction

Two requirements pull against each other: the job must be written atomically with
the business change, and notification plumbing must never roll back a booking.
They are reconciled by separating **enqueue** from **dispatch**.

- **Enqueue** is one plain `INSERT` into a table we own, in the originating
  transaction. It makes no network call, reads no Vault secret and calls no
  function. It uses `ON CONFLICT (job_key) DO NOTHING`, so a replay cannot raise
  a unique violation. Its failure modes are then the same as those of the booking
  write itself (disk, lock timeout, a bug), not the plumbing failures that
  motivated the guard in `20260916120000`.
- **The enqueue is not wrapped in an exception handler.** A swallowed enqueue
  failure would recreate today's silent loss. A failed enqueue aborts the
  transaction, because without the job the transaction would commit an owed
  message nobody recorded.
- **Dispatch** (the `pg_net` call, Vault read, URL lookup) happens **after** commit
  from a separate `pg_cron` worker, never inside the booking transaction. Its
  failures cannot affect any booking, and they are retried, because the job row
  already exists.
- The existing `exception when others` guards on the old direct `pg_net` call
  stay until a path is cut over, then are removed from that path.

Conditions that make this safe, each a pgTAP test: the enqueue function has no
side effects beyond one insert; a fault-injected failure of dispatch leaves the
booking committed and the job queued; a failure of the insert itself is
demonstrated to need the same conditions as a failed booking insert; the job
table has no foreign keys that can fail independently of the booking; and
`statement_timeout` and lock behaviour are measured under the capacity trigger's
advisory locks, because T1 sits in the booking write path.

If the owner prefers that no booking may ever fail because of the job table, the
alternative is a savepoint-wrapped enqueue with a counter and warning. That
reintroduces silent loss, so it is not recommended and is not the basis of this ADR.

## Rule 2: lease, fencing and crash recovery

Job states: `queued`, `leased`, `succeeded`, `failed_retryable` (returns to
`queued` after back-off), `failed_final`, `unknown`, and the reconciliation
outcomes `reconciled_sent`, `reconciled_not_sent`, `reconciled_manual`.

- **Claim** is one statement: `UPDATE ... SET state='leased', attempt_no=attempt_no+1,
  lease_expires_at=now()+lease WHERE id = (SELECT id ... FOR UPDATE SKIP LOCKED LIMIT 1)
  RETURNING id, attempt_no`. `attempt_no` is the **fencing token**.
- **Every write by a worker is conditional** on `state='leased' AND attempt_no = $token`.
  A worker whose lease expired and was superseded finds its completion rejected,
  and that rejection is itself recorded as an attempt event.
- **Lease length** is the function's maximum runtime plus margin. The Edge Function
  limit and the agent's real worst-case duration are **Unverified** and are pilot
  step 0. The dispatch hop's 15 s `pg_net` timeout is not the lease.
- **Crash recovery:** a `pg_cron` sweeper looks at expired leases. If the job has
  no external step in flight it returns to `queued` and records `lease_expired`.
  If a step was started and not finished, it goes to `unknown`, never to `queued`
  (Rule 4).
- **Dead letter:** past the retry budget a job becomes `failed_final` and raises a
  staff to-do, not only a log line. Budget and back-off are set in the pilot.

A database fence cannot stop an external call already sent. That is why Rule 3
records intent before every external call.

## Rule 3: idempotency and the whole WhatsApp chain

The chain for T5 is: Meta delivers to `whatsapp-webhook`, which writes
`whatsapp_events`; a trigger dispatches `whatsapp-agent`; the agent reads
conversation state, calls the model, may create or update customer records,
may draft or send a reply through `whatsapp-send`, and may record an opt-out,
all with downstream provider calls. Protection must cover every step, not only
the first.

- **Job key** is `whatsapp_events.id` (one job per event), unique.
- **Step ledger.** Each externally visible step the agent takes writes a row
  `(job_id, step_name, step_key, state)` with `state='started'` **before** the
  call and `finished` or `failed` after, with a unique constraint on
  `(job_id, step_name, step_key)`. A retry of a job skips finished steps and
  stops at a started-but-unfinished one.
- **Per-step idempotency keys** are derived from the job key, not from time:
  draft creation keyed by event, opt-out through the existing once-per-Meta-message
  `apply_whatsapp_stop`, human-record creation by the existing idempotency check,
  and sends through `whatsapp-send`'s existing `notification_log` claim.
- **Model calls** are repeatable (they cost money, not customers). Their results
  are stored against the step so a retry does not call again once finished.
- **Autonomous booking and auto-send** stay off by default behind their gates, and
  booking-touching intents never auto-send. The job mechanism does not loosen any
  of those gates.
- **Status of the event row** (`pending`, `processed`, `ignored`, `failed`) stays the
  agent's own record. The job row records dispatch; the event row records outcome.
  Neither replaces the other.
- **Pilot step 0** is done in [the effects audit](../../research/2026-12-04-ae-03-whatsapp-agent-effects-audit.md), with gaps listed there. The existing read-then-act check on event status is **not** race-safe; the job claim replaces it.
- **The inbound-message unique insert is a duplicate guard, not a progress marker.** It happens early, so a run that dies after it leaves a stored message with no draft, and any later run sees `duplicate: true` and marks the event `ignored`. A retry must therefore use the step ledger and never read `duplicate: true` as "already handled". The booking-entry guard (a 3-minute time window) is likewise not a key and must be replaced by one before retries exist.

## Rule 4: ambiguous outcomes and reconciliation

- An `unknown` outcome (network failure or timeout after a request may have left,
  5xx, unreadable or id-less 2xx) moves the job to `unknown` and **is never retried
  automatically**, by the worker, the sweeper or a Retry button. This is ADR 003 and
  `docs/send-outcomes.md`, unchanged.
- Only work that **provably never reached a provider** may be retried: a failed
  dispatch hop with no step started, a claim never made, a lease expired with no
  step in flight.
- **Reconciliation** is evidence-based and staff-visible. A job in `unknown` is
  resolved to `reconciled_sent` only on positive evidence (a provider status
  webhook carrying our message identifier, or a record in the inbox), to
  `reconciled_not_sent` only by a staff decision that records who and why, and
  never by the absence of evidence. Until resolved it blocks resend.
- Reconciliation is a new reviewed attempt, never a re-run of the earlier one.

## Rule 5: cutover and rollback without losing or duplicating jobs

Expand and contract, one path at a time, each phase its own pull request and
approval (ADR 006). No phase is authorised by this ADR.

1. **Expand:** add the tables and functions; nothing uses them.
2. **Shadow:** the trigger also writes a job row; **no worker dispatches and no
   effects change**. Compare job rows with actual event processing. This is the only
   hosted proof of trigger, cron and Vault behaviour, and needs separate approval
   (see Testing).
3. **Cut over:** a per-path flag `dispatch_mode` of `legacy` or `job`. In both modes
   the agent's **first action** is to claim the job for its event. The legacy
   `pg_net` call and the new worker therefore race on the same claim, and only one
   wins. Events that have no job row (created before shadow) take the legacy path
   unchanged.
4. **Contract:** after a soak with no unexplained difference, remove the old
   direct dispatch for that path. A later pull request.

**Rollback** is setting the flag to `legacy`. In-flight `leased` jobs finish or
expire normally. `queued` jobs are re-fired through the legacy call, which is safe
because it claims first. Job rows are never deleted or dropped during rollback, so
nothing is lost, and the claim means nothing is processed twice.

## Rule 6: testing and the absence of Edge Functions in staging

Staging has no data and no Edge Functions (decision of 28 September 2026, which
stands). Each claim therefore has a proving tier that exists today:

| Tier | Proves | Where |
|---|---|---|
| pgTAP and concurrency tests | Table, claim, fencing, lease expiry with an injected clock, two concurrent claimers, enqueue atomicity, fault injection | CI local Supabase (`db-tests.yml`) |
| Deno handler tests with fake providers | Step ledger, skip-finished, stop-at-started, `unknown` handling | Existing `__tests__` pattern |
| Local end-to-end | The real `pg_net` hop to a locally served function with a mock provider | Local Supabase stack plus `supabase functions serve`; whether it runs in CI is **Unverified** and is pilot step 1 |
| Staging | Migration rehearsal only (G3) | `staging-apply-migrations.yml` |
| Production shadow | Hosted `pg_net`, Vault and cron behaviour, without effects | Needs separate owner approval. The alternative, deploying named functions to staging, is an infrastructure change and is **not** requested |

The synthetic pilot uses synthetic events in the first three tiers only.

## Options considered

Summary only; evidence is in the linked note.

| | Option | Verdict |
|---|---|---|
| A | Status quo plus per-path sweepers | Rejected as the primary route: each sweeper re-implements "what was owed" from business tables, which a job row records directly |
| B | Job and attempt tables, leased, dispatched by `pg_cron` and `pg_net` | **Proposed** |
| C | `pgmq` | Documented by Supabase, with visibility timeouts; still needs a step ledger and an `unknown` state beside it. Enablement on this project is **Unverified**. Held as the fallback if B's claim protocol proves harder than expected |
| D | External broker | Out of scope under ADR 016 unless a measured need appears |

## Consequences

- Four silent-loss paths gain a durable record; advisory paths stay best-effort, recorded in the inventory.
- A failed enqueue can fail a booking. That is deliberate and bounded by Rule 1's tests; the owner should confirm it.
- Dispatch still crosses `pg_net`, so a lost request is retried rather than prevented.
- BST and GMT cron pairs could later collapse to one job. Not part of this decision.
- More to own: two tables, a worker, a sweeper, and concurrency tests.

## Not decided here

- Table shape, lease length, retry budget, back-off, retention of job and attempt rows.
- Whether the worker is SQL, an Edge Function or both.
- Any change to #610 or reschedule notifications.

## Evidence required before this becomes Accepted

1. Production read-only results for the six checks, run through technically enforced read-only access or by the owner (queries in the pilot plan). They size the risk; they do not decide it.
2. The pilot step 0 audit of `whatsapp-agent` effects.
3. A passing synthetic pilot in the local tiers, with the results recorded on #1348.
4. The owner's recorded decision on #1348, including Rule 1's enqueue-can-fail-the-booking trade-off.

## Recovery

This ADR changes nothing. If a pilot is later accepted, rollback is Rule 5. The
job tables are additive and can stay in place (database rollout per
[ADR 006](006-manual-target-verified-database-rollout.md)).
