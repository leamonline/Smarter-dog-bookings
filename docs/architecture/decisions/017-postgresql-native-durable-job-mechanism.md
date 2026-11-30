# ADR 017: PostgreSQL-native durable job mechanism

Status: **Proposed**, 30 November 2026. Not accepted. No schema change, migration or code is authorised by this record.
Date: 2026-11-30
Depends on: [ADR 016](016-architecture-evolution-programme.md) (direction approved in principle by the owner; this mechanism needs its own acceptance), [ADR 003](003-separate-operation-success-from-notification-delivery.md)
Issue: [#1348](https://github.com/leamonline/Smarter-dog-bookings/issues/1348) (AE-03.2)
Evidence: [AE-03.1 inventory](../../research/2026-11-30-ae-03-background-job-inventory.md)

## Context

The inventory found 9 live trigger functions and 10 `pg_cron` HTTP jobs that leave
the database through `pg_net`, which has no retry and no record of intent. The
duplicate-send side is already solved: Edge Functions claim a `notification_log`
row under a partial unique index, and `docs/send-outcomes.md` forbids retrying an
`unknown` provider outcome. What is missing is the other half: a record that work
was **owed**, created in the same transaction as the business write.

Only four paths lose an obligation silently: booking confirmed (T1), booking
cancelled (T2), waitlist joined (T4) and the inbound WhatsApp agent run (T5).
Everything else is advisory, self-healing or purely internal.

The #603 roadmap said Tranche B "does not require a generic queue". That was a
scoping statement about reschedule automation, not a prohibition. The owner has
since accepted a generic PostgreSQL-native mechanism in principle, subject to
this ADR. The Tranche B `STOP` is unchanged.

## Options

| | Option | Gain | Cost |
|---|---|---|---|
| A | **Status quo plus hardening.** Keep `pg_net`; add a sweeper that finds bookings with no confirmation row and re-fires | No new table or extension | The sweeper must infer "owed" from business tables for every path, which is the logic a job row would hold directly. Four bespoke sweepers |
| B | **One small table, `background_jobs`, written by the trigger in the originating transaction**, claimed with `FOR UPDATE SKIP LOCKED`, dispatched by the existing `pg_cron` plus `pg_net`, with an append-only `background_job_attempts` table | Obligation survives a lost HTTP call; one pattern; no new infrastructure; uses extensions already installed | New schema, a dispatcher to write and a claim protocol to get right. A DB-resident dispatcher still depends on `pg_net` for the hop to the function |
| C | **`pgmq`** (Postgres queue extension) | Visibility timeout and archive built in | New extension to enable and learn; weaker fit for per-attempt history and the `unknown` state; availability on this project **Unverified** |
| D | External broker or hosted queue | Mature retry features | New infrastructure and a second place for customer data. ADR 016 rules it out unless a measured need appears |

## Recommendation (proposal only)

**Option A first, then B only if A's sweepers prove to duplicate job logic.** In
order:

1. Run the production read-only checks listed in the inventory. If no
   `whatsapp_events` row is stuck `pending` and no confirmation is missing, the
   gap is real in code but zero in practice, and a pilot may not be justified.
2. If it is real, pilot **Option B on the WhatsApp agent path (T5) only**. It has
   no provider send of its own at the dispatch hop, so it cannot cause a customer
   duplicate, and it is the only path with a permanent loss mode.
3. Extend to T1, T2 and T4 only after the pilot shows the claim protocol is sound.
   These touch customer messages, so each needs its own claim and sign-off.

Option B is preferred over C because per-attempt history and an explicit
`unknown` state are requirements here, and `pgmq` would still need a table beside it.

## Rules any mechanism must follow

1. **Enqueue in the originating transaction.** A rolled-back booking leaves no job; a committed one always does. This replaces the swallowed `pg_net` call, not the guard: enqueue itself must not be able to fail the booking.
2. **Retry only work that has not reached a provider.** A job whose last attempt ended `unknown` (ADR 003) moves to reconciliation, never to automatic retry.
3. **Attempts are append-only.** The job row holds state; each claim and outcome is a new attempt row.
4. **Claims are leased.** A worker that dies releases its job when the lease expires, and the expiry is recorded as an attempt.
5. **The existing `notification_log` unique index stays.** It remains the last line of defence against a duplicate send.
6. **Failures are visible.** A job past its retry budget raises a staff to-do or the daily health line, not a log line.
7. **No customer data in job payloads beyond identifiers.** Functions re-read what they need, as the Slack path already does.
8. **Feature-flagged and per path.** Each path moves behind its own flag, with a documented way back to the current trigger.

## Consequences

- The four silent-loss paths gain a record; advisory paths stay best-effort, with that recorded in the inventory.
- Dispatch still crosses `pg_net`, so a lost request is retried by the dispatcher, not prevented.
- BST/GMT cron pairs could later collapse to one job with a timezone-aware dispatcher. That is a possible simplification, not part of this decision.
- Adds a table pair, a dispatcher and a claim protocol to own, and tests for concurrency (two workers, lease expiry, duplicate enqueue).

## Not decided here

- Table shape, lease length, retry budget and back-off.
- Whether the dispatcher is SQL, an Edge Function or both.
- Any change to #610 or reschedule notifications.

## Acceptance evidence required before this becomes Accepted

- Production read-only results for the six checks in the inventory, recorded on #1348.
- A written comparison of Option A and B for T5 using real counts.
- The owner's recorded decision on #1348, per ADR 016's gate.

## Recovery

This ADR changes nothing. If a pilot is later accepted, rollback is dropping the
flag so the original trigger resumes; the job tables are additive and can be left
in place (database rollout per [ADR 006](006-manual-target-verified-database-rollout.md)).
