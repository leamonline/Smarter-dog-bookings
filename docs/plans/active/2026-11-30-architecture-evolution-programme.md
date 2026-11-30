# Architecture Evolution Programme (AE)

- Status: Active. Owner decisions of 30 Nov 2026 recorded in the [decision log](#decision-log)
- Issue: [#1344](https://github.com/leamonline/Smarter-dog-bookings/issues/1344)
- Base: `main@76505a002d3a32dde6ae4b74502814b04c4070d4`
- Last verified: 30 November 2026
- Owners: programme sequencing and gates; each workstream issue names its own paths
- Dependencies: none for AE-00; later workstreams listed below
- Related requirements: [requirements](../../product/requirements.md)
- Related ADRs: [ADR 016](../../architecture/decisions/016-architecture-evolution-programme.md) (accepted in principle), ADR 017 (Proposed, in #1358), ADR 001, 003, 004, 006

This file is the canonical programme roadmap: order, gates, owner decisions
and the resumable checkpoint. **One writer:** only the programme-coordination
session edits this file. Workstream sessions record progress on their own
issue and research note, and the coordinator copies the result here, so
parallel PRs never conflict on it. Live status, assignees and blockers live on the GitHub issues.
Evidence lives in the [AE-00 discovery](../../research/2026-11-30-ae-00-architecture-discovery.md).

## Goal

A secure, resilient, maintainable modular monolith with durable background
processing, reached through small verified pull requests, with no loss of
current behaviour. Scope covers every application in the repository: the
booking SPA, the iPhone app and the marketing website
([overview](../../architecture/overview.md#applications-in-this-repository)).

## Non-goals

- Reopening the #603 Tranche B `STOP` (#607, #610, #604/#609). That needs its own recorded GO.
- New infrastructure (message brokers, microservices, a second database) unless an ADR beats the PostgreSQL-native option.
- Any product-policy, capacity-rule or customer-communication change.
- Any production write, migration application, credential or permission change without the named owner approval.

## Workstreams and order

| ID | Issue | First deliverable (autonomous) | Needs owner approval before |
|---|---|---|---|
| AE-00 | [#1345](https://github.com/leamonline/Smarter-dog-bookings/issues/1345) | Discovery, this plan, ADR 016, claim protocol | — |
| AE-09 | [#1354](https://github.com/leamonline/Smarter-dog-bookings/issues/1354) | Claim protocol and gates (in the AE-00 PR) | Project scope or board changes |
| AE-06 | [#1351](https://github.com/leamonline/Smarter-dog-bookings/issues/1351) | Expected-refusal logging; Edge error-reporting design | New Sentry project, DSN or token (#994) |
| AE-01 | [#1346](https://github.com/leamonline/Smarter-dog-bookings/issues/1346) | SECURITY DEFINER caller classification | Any grant/RLS migration; credential changes (#1324) |
| AE-03 | [#1348](https://github.com/leamonline/Smarter-dog-bookings/issues/1348) | Async side-effect inventory | Job mechanism ADR and any schema |
| AE-02 | [#1347](https://github.com/leamonline/Smarter-dog-bookings/issues/1347) | Client-only rule inventory | Any trigger/RPC change; substrate decision |
| AE-05 | [#1350](https://github.com/leamonline/Smarter-dog-bookings/issues/1350) | RPC and Edge contract inventory | RPC signature changes |
| AE-04 | [#1349](https://github.com/leamonline/Smarter-dog-bookings/issues/1349) | Module map | Boundary ADR; large moves |
| AE-07 | [#1352](https://github.com/leamonline/Smarter-dog-bookings/issues/1352) | Read-only verification of Supabase-managed backups, scheduled coverage, retention and restore readiness (brought forward, 30 Nov) | Enabling backups, restores or plan changes (#986) |
| AE-08 | [#1353](https://github.com/leamonline/Smarter-dog-bookings/issues/1353) | Index finding classification; plan hygiene | Index migrations; feature deletion |

**Authorised now (owner, 30 Nov 2026):** AE-01 read-only privilege
classification, security review and isolation assessment; AE-06
expected-refusal logging and server-side observability design; AE-07
read-only backup and recovery verification; AE-03.1 inventory. Advisor
warnings are findings to verify, not confirmed vulnerabilities. The weekly
GitHub backup workflow is running (scheduled successes 1 to 29 Nov 2026);
AE-07 verifies its coverage, Supabase-managed backups and restore readiness.

**Why this order.** AE-06 first makes every later change observable. AE-01
research is read-only and closes the widest exposure. AE-03 depends on the
AE-06 correlation id and the AE-01 grant model. AE-02 and AE-05 share the
migration and RPC spine, so they run serially with AE-03. AE-04 moves code
only after contracts are typed, to avoid moving files twice. AE-07 and AE-08
run alongside whenever their paths are free.

**Parallel lanes.** Research and inventory packages can run concurrently.
Anything touching `supabase/migrations/`, `database.types.ts`, `rpc.ts`,
shared hooks or `supabase/config.toml` is one writer at a time across the
whole programme (see [work claims](../../project-management.md#work-claims)).

## Verification gates

Every AE pull request passes the gates that apply. A gate not run is recorded
as not run, never as passed.

| Gate | Requirement | Evidence |
|---|---|---|
| G0 Scope | Issue with acceptance criteria; claim posted; no overlapping claim or open PR | Claim comment link |
| G1 Design | ADR for a new pattern or boundary; owner approval for high-risk surfaces (RLS, auth, capacity, booking RPCs, background delivery) | ADR link or approval comment |
| G2 Checks | `check:docs`, `lint`, `typecheck`, `check:migrations`, `test`, `build`; plus `check:edge-types`, Deno tests, `test:db` where applicable | Command output at head SHA |
| G3 Compatibility | Old and new web, iOS and Edge clients safe against old and new schema, or expand/contract split across PRs (iOS releases lag merges); migration rehearsed on staging, then applied to production before dependent code merges (ADR 006) | Compatibility note; staging run link; `migrations-applied` check |
| G4 Recovery | Rollback or roll-forward path named for each layer touched ([rollback.md](../../rollback.md)) | PR section |
| G5 Release | Post-deploy observation of the changed behaviour (Sentry, logs or a synthetic check), no customer data | Linked evidence |
| G6 Close-out | Issue updated; checkpoint below updated; docs changed with behaviour | Commit link |

## Test environments

| Environment | What it has | Use it for | Cannot do |
|---|---|---|---|
| CI local Supabase (`db-tests.yml`, `supabase/setup-cli`) | Full schema from migrations, pgTAP, concurrency tests; disposable | Schema behaviour, RLS, grants, triggers, races | Hosted-only behaviour: `pg_net` to deployed functions, Vault secrets, hosted cron, provider calls |
| Staging project (`btjnxvgkpdbfrrqxvkfj`) | Schema rehearsal through `staging-apply-migrations.yml` (dispatch from `main`; commit on `main` or open PR head); no data, no Edge Functions | Migration rehearsal before production (G3) | Integration tests of Edge Functions, cron or `pg_net`; previews use sample data, not staging |
| Production | Live data | Nothing in this programme without separate authorisation | — |

The owner decision of 28 Sep 2026 stands: staging is a migration-rehearsal
target only. **Gap:** nothing hosted can run an Edge Function, cron or
`pg_net` integration test. AE-03.3 (the job pilot) and any AE-06 Edge
reporting change need one. The AE-03.2 ADR must say how the pilot is proven:
deploying named functions to staging (an infrastructure change needing
approval), a local `supabase functions serve` harness in CI, or a
dark-launched production flag. Until then, those changes stop at G3.

## Workstream entry and exit

- **Entry:** owner approval recorded on the workstream issue for anything past its first autonomous deliverable.
- **Exit:** the issue's "Done when" holds, with evidence at a named SHA.
- A workstream may be deferred with a reason; deferral is recorded on its issue and here.

## Risks

| Risk | Control |
|---|---|
| Duplicating #603 or audit work | Every issue lists what it reuses; check the discovery note first |
| Collision with heavy feature development | G0 overlap check; shared-surface single writer |
| A job mechanism duplicates sends | ADR 003 and `unknown`-never-retries carry over; pilot one low-risk job behind a flag |
| Privilege revocation breaks a caller | Classify callers first; revoke in small migrations with pgTAP coverage |
| Documentation sprawl | One plan, one discovery note, issues for status; update rather than add |

## Decision log

Owner decisions. Each binds future work until the owner changes it. None
authorises a production migration, deployment, credential change, live-data
restore, paid subscription or customer-facing communication.

### 30 November 2026 (morning)

- ADR 016 accepted in principle. A generic PostgreSQL-native job mechanism is acceptable in principle; its design needs its own ADR.
- AE-01, AE-06 and AE-07 investigations and the AE-03.1 inventory authorised. AE-07 brought forward.

### 30 November 2026 (second round)

**General.** Read-only production access must be technically enforced, not
instruction-enforced. The earlier AE-01 production catalogue reads were
accepted once because no customer records were read and nothing was written;
that sets no precedent for write-capable connectors. If enforced read-only
access is unavailable, give the owner the exact queries to run.

**AE-01 (#1346).**
- Prepare (not apply) a narrow migration removing unnecessary table privileges, including `TRUNCATE`, `TRIGGER` and `REFERENCES`, with a default-privilege review, dependency analysis, pgTAP tests and recovery instructions.
- Telemetry ownership and unbounded-input findings become separate small work packages.
- Source classification of the 97 SECURITY DEFINER functions is not proof of behavioural security. Prioritise negative authorisation tests for the highest-risk functions.
- Close the credential-isolation gap under #1324.

**AE-06 (#1351).**
- Reuse the existing Sentry project with a `runtime=edge` tag, subject to separate secret and deployment approval.
- Build shared structured logging, validated correlation ids, a strict telemetry field allowlist, privacy redaction and a daily heartbeat. Monitoring runs seven days a week.
- Before PR #1359 is finalised: SQLSTATE `23505` must not be downgraded wholesale. Only explicitly recognised constraints and operations are expected refusals; any other unique violation stays reportable.

**AE-03 (#1348).**
- The six read-only verification queries may run only through technically enforced read-only access; otherwise hand them to the owner. Never use the write-capable connector.
- ADR 017 must be amended before final acceptance: reconcile atomic job persistence with "enqueue never affects the originating transaction"; protect the whole WhatsApp chain against duplicates, including provider calls; define lease expiry, fencing, crash recovery, ambiguous outcomes, idempotency and reconciliation; never auto-retry an unknown provider outcome; do not treat zero stuck jobs as evidence against durability; define cutover and rollback without losing or duplicating in-flight jobs; reconcile integration testing with a staging project that has no Edge Functions.
- Then an evidence-backed comparison and a synthetic pilot plan, before any schema or implementation approval.

**AE-07 (#1352).**
- Options C and D together. Prefer daily encrypted database backups if they fit existing costs and limits.
- Alerts for failed, skipped, incomplete and missing backups.
- An initial end-to-end restore drill from scheduled database and Storage artefacts (non-production target), then quarterly drills.
- Propose independent encrypted backup storage and redundant offline key custody. The private decryption key stays outside cloud agents and CI.
- Targets: 24-hour recovery point, 4-hour recovery time, subject to measured feasibility. Stay on Supabase Free for now.

## Checkpoint

Updated 30 November 2026 by the programme-coordination session.

| Workstream | Issue | State | PR | Next |
|---|---|---|---|---|
| AE-00 | #1345 | Done | #1355 merged `dc037df` | — |
| AE-01 | #1346 | Classification drafted; no confirmed vulnerability | #1357 (draft) | Drop its edit to this file, merge `main`, then prepare the privilege migration and negative authorisation tests as new PRs |
| AE-03 | #1348 | Inventory, job-mechanism comparison and pilot plan merged; ADR 017 Proposed | #1358 merged `34e5fa2` | Amend ADR 017 per the decision log before final acceptance; read-only checks only via enforced read-only access |
| AE-06 | #1351 | Refusal logging fix and design drafted; CI green at `1a0e839` | #1359 (draft) | Narrow the `23505` handling, then structured logging work packages |
| AE-07 | #1352 | Verification merged | #1356 merged `8dd7508` | Daily backups, alerts, restore-drill plan, key custody proposal |
| AE-09 | #1354 | Claim protocol live | #1355 | Single-writer rule for this file (this change) |

**Evidence.** #1355 CI at head `78640ea`: all required checks passed. #1358 merged
without editing this file. #1357 had a merge conflict on this file, so its
Actions checks had not run. #1359 is clean and
green.
