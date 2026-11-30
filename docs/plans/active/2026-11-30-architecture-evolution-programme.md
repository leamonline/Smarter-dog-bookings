# Architecture Evolution Programme (AE)

- Status: Active. ADR 016 accepted in principle (30 Nov 2026); AE-01, AE-06 and AE-07 investigations authorised; AE-03 inventory authorised (no schema)
- Issue: [#1344](https://github.com/leamonline/Smarter-dog-bookings/issues/1344)
- Base: `main@76505a002d3a32dde6ae4b74502814b04c4070d4`
- Last verified: 30 November 2026
- Owners: programme sequencing and gates; each workstream issue names its own paths
- Dependencies: none for AE-00; later workstreams listed below
- Related requirements: [requirements](../../product/requirements.md)
- Related ADRs: [ADR 016](../../architecture/decisions/016-architecture-evolution-programme.md) (Proposed), ADR 001, 003, 004, 006

This file is the canonical programme roadmap: order, gates and the resumable
checkpoint. Live status, assignees and blockers live on the GitHub issues.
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

## Checkpoint

- **Revision:** AE-00 PR [#1355](https://github.com/leamonline/Smarter-dog-bookings/pull/1355), branch `claude/project-thread-uz5n5j`, base `main@76505a0`. Writer: Claude Code, AE-00 only.
- **Evidence:** discovery note done; issues #1344 to #1354 under label `programme:ae`. CI on the first head `96c0fe0` (30 Nov 2026) passed: `build`, `coverage`, `agent-tests`, `pr-production-smoke`, `migrations-applied`, `release-tool-tests`, `combined-build`, `playwright-version`, `auth-core`, Xcode Cloud iOS build, Vercel preview; `e2e` skipped as designed for pull requests. The PR records the final head.
- **Correction:** the weekly `database-backup.yml` is running, not off (verified from Actions run history, 30 Nov 2026; detail in AE-07 PR #1356).
- **Decisions:** ADR 016 accepted in principle; job mechanism needs its own ADR; #603 Tranche B `STOP` unchanged.
- **Next:** separate sessions claim AE-01 (#1346), AE-06 (#1351), AE-07 (#1352) and AE-03.1 (#1348) under the [work-claim protocol](../../project-management.md#work-claims). Each keeps its own checkpoint on its issue.
- **AE-03 (Claude Code, claim on #1348):** inventory in [docs/research/2026-11-30-ae-03-background-job-inventory.md](../../research/2026-11-30-ae-03-background-job-inventory.md); [ADR 017](../../architecture/decisions/017-postgresql-native-durable-job-mechanism.md) amended per the owner's 30 Nov decisions (still Proposed), with a [comparison and synthetic pilot plan](../../research/2026-11-30-ae-03-job-mechanism-comparison-and-pilot-plan.md). Production not read; the six verification queries await read-only execution by the owner or an enforced read-only session. No schema or job code until ADR 017 is accepted. Next: pilot step 0 (audit of `whatsapp-agent` effects) is docs-only and can start.
