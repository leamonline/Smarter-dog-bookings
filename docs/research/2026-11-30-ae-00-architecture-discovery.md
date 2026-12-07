# AE-00 architecture discovery

**Status:** Research. Findings and a backlog, not a decision.
**Issue:** [#1345](https://github.com/leamonline/Smarter-dog-bookings/issues/1345) (epic [#1344](https://github.com/leamonline/Smarter-dog-bookings/issues/1344))
**Base:** `main@76505a002d3a32dde6ae4b74502814b04c4070d4`
**Observed:** 30 November 2026
**Method:** repository reading and counts at the base SHA; GitHub issue/PR listing; the committed advisor baseline; one read-only Sentry issue search. No production query, write or configuration change.

Read this instead of re-auditing. Re-verify only the rows a task depends on,
because counts drift with every merge.

## Summary

The system is already a modular monolith in shape (one SPA, one Supabase
project, Deno Edge Functions, PostgreSQL as authority) with strong release
controls and agent governance. The programme should **extend** that, not
replace it. The real gaps are:

1. **Background work is mostly fire-and-forget.** Side effects leave the
   database through `pg_net`; only notifications have a partial durable record
   (`notification_log` with `pending`/`sent`/`failed` and a stale-row reaper).
   Other paths have no claim, attempt record or retry (AE-03).
2. **Database privileges need verification.** The advisor baseline flags 94
   executable SECURITY DEFINER functions. These are warnings, not confirmed
   vulnerabilities: practical exposure depends on each function's own checks
   (AE-01).
3. **Server-side failures are invisible.** Sentry covers only the browser
   (AE-06).
4. **Restore readiness is not yet proven.** The weekly `database-backup.yml`
   is running (corrected 30 Nov 2026, see AE-07). Supabase-managed backups and
   a restore from a scheduled dump still need verifying (AE-07).
5. **Large shared files and hand-written RPC wrappers** concentrate change
   risk (AE-04, AE-05).

## Applications in scope

The booking SPA (`src/`), the SwiftUI iPhone app (`ios/`, Xcode Cloud) and the
marketing website (`website/`, React 19 + Vite 8 with prerendering, **not
Astro**). See the [overview](../architecture/overview.md#applications-in-this-repository).
The iPhone app repeats booking rules outside the parity harness and ships on
Apple's schedule, which matters for AE-02 and AE-05.

## What already exists (reuse, do not rebuild)

| Area | Existing mechanism | Evidence |
|---|---|---|
| Agent instructions | `AGENTS.md` (tool-neutral), `CLAUDE.md`, `.agents/` (Antigravity hooks, skills), `.claude/` hooks, `.mcp.json` read-only production | Files at base SHA |
| Planning and handover | `.agent/PLANS.md` plan standard with a replaceable `## Checkpoint` | [.agent/PLANS.md](../../.agent/PLANS.md#checkpoint-and-recovery) |
| Execution model | Labels, status workflow, task intake and recovery, merge procedure | [project-management.md](../project-management.md) |
| Decisions | ADR 001–015 | [ADR index](../architecture/decisions/README.md) |
| Prior programme | #603 convergence; Tranche A complete; Tranche B **STOP** since 15 Aug 2026 | [ROADMAP.md](../../ROADMAP.md) |
| Prior audit | 12 Oct 2026 end-to-end audit; quick-win initiative #985 at 21/23 | [audit](2026-10-12-end-to-end-audit.md) |
| Release gates | Required checks `build`, `coverage`, `agent-tests`, `pr-production-smoke`, `migrations-applied`; types-drift gate (#1342) | [project-management.md](../project-management.md#branch-controls-and-merge-gate) |
| Capacity parity | One fixture list read by browser↔Deno and browser↔PostgreSQL harnesses | `src/engine/capacityParityFixtures.ts` |
| Send outcomes | `accepted` / `rejected` / `unknown`, never auto-retry `unknown` | [send-outcomes.md](../send-outcomes.md) |

## Size at the base SHA

| Measure | Count |
|---|---|
| Migrations | 266 |
| Edge Functions (excluding `_shared`) | 31 |
| `_shared` modules | 95 |
| `src/` non-test `.js/.jsx` / `.ts/.tsx` | 356 / 262 |
| Test files (`src/`, `supabase/`) | 705 |
| pgTAP files | 96 |
| Commits on `main` since 20 Nov 2026 | 164 |

Active development is heavy (iOS staff app, closed-day handling, P0/P1 audit
fixes on 29 Nov). One PR is open: #1251 (Square deposits, switched off). Any
AE implementation must check for overlap with live branches before claiming.

## Findings by workstream

Each row is the evidence behind a work package on the named issue.

### AE-01 Security and environment isolation — [#1346](https://github.com/leamonline/Smarter-dog-bookings/issues/1346)

- **Confirmed:** [advisor baseline](../../supabase/advisors/baseline.json) (23 Oct 2026) holds 89 `authenticated_security_definer_function_executable` and 5 `anon_security_definer_function_executable` warnings, 30 `rls_enabled_no_policy` (INFO) and `auth_leaked_password_protection` (WARN).
- **Confirmed:** #1324 owns cross-agent hook verification and credential isolation; it is open with five staged parts.
- **Confirmed:** the staging project has no data or functions; full staging was declined on 28 Sep 2026 ([plan](../plans/completed/2026-09-28-non-production-isolation.md)).
- **Open from audit:** revoking `anon` table privileges (T9) awaits a read-only grant check.

### AE-02 Authoritative business logic — [#1347](https://github.com/leamonline/Smarter-dog-bookings/issues/1347)

- **Confirmed:** capacity runs in three runtimes with a governed parity list; Aug 2026 measurement found no semantic divergence ([evidence](2026-08-19-capacity-parity-measurement.md)).
- **Confirmed fixed since the audit:** settings authority (audit C2) by `20261110140000_portal_switches_read_typed_settings.sql`.
- **In progress:** lost-update protection, #1194, migration `20261128123000_staff_booking_revision.sql`.
- **Gap:** the iOS app now implements booking rules outside the parity harness.
- **Owner decision outstanding:** horizon for the dormant visit substrate (audit §12 item 6).

### AE-03 Durable background processing — [#1348](https://github.com/leamonline/Smarter-dog-bookings/issues/1348)

- **Confirmed:** 17 migrations call `net.http_post` (booking-status notifications, waitlist, WhatsApp agent, reminders, staff push, Slack alerts, pipeline health).
- **Confirmed:** cron jobs `daily-booking-reminder`, `prune_abandoned_signups_daily`, `prune_measurement_telemetry_daily`, `prune_slack_alerts_daily`, `suggest_conversation_closures_daily`, plus the Slack sweep and summary.
- **Confirmed:** `notification_log` (migration `20260403160647`) gives notifications a `pending` row, a later `sent`/`failed` update and a stale-row reaper ([overview](../architecture/overview.md#asynchronous-work-and-delivery-semantics)).
- **Not found:** a generic job, attempt or claim table (search for `claimed_at`, `attempt_count`, `next_attempt`, `pgmq`, `outbox` found none). A negative search is not proof of absence.
- **Inference:** a dropped `pg_net` request or a crashed function loses the work silently; recovery depends on staff noticing.
- **Constraint:** the #603 roadmap says Tranche B "does not require … a generic queue". A generic job mechanism is a new architectural decision (ADR 016 proposes the direction; AE-03.2 decides the design).

### AE-04 Modular architecture — [#1349](https://github.com/leamonline/Smarter-dog-bookings/issues/1349)

- **Confirmed:** largest non-generated files: `BookingWizard.tsx` 1,384 lines, `bookingPolicyProjectionGuards.ts` 1,365, `rpc.ts` 1,337, `engine/today.ts` 1,192, `useBookings.ts` 975, `NewBookingModal.jsx` 904.
- **Confirmed:** `checkJs: false`; 356 untyped JavaScript files.
- **Reuse:** [debt register](../../TECHNICAL-DEBT-REGISTER.md) god-file and seam analysis.

### AE-05 Shared API contracts — [#1350](https://github.com/leamonline/Smarter-dog-bookings/issues/1350)

- **Confirmed:** `database.types.ts` is generated and now drift-gated (#1342).
- **Confirmed:** RPC wrappers in `rpc.ts` are hand-written; constants and capacity are copied into `supabase/functions/_shared/` and the Swift app.
- **Reuse:** [iOS API contract](../ios-api-contract.md), DETAIL reason-code contract test.

### AE-06 Observability — [#1351](https://github.com/leamonline/Smarter-dog-bookings/issues/1351)

- **Confirmed:** no file under `supabase/functions/` references Sentry.
- **Observed (Sentry, 30 days to 30 Nov 2026):** all unresolved issues are in the browser project. The most frequent are a service-worker `Rejected` (17), `conversation-detail-timeout` (13), `AbortError` fetch timeouts (11) and `Failed to fetch` to Supabase (6+2); `booking_not_cancellable` (4) is an expected refusal logged as an error. Events still arrive from `smarterdog.vercel.app`.
- **Open:** #994 release tagging and source maps.

### AE-07 Resilience — [#1352](https://github.com/leamonline/Smarter-dog-bookings/issues/1352)

- **Corrected 30 Nov 2026:** the first draft of this note said `database-backup.yml` was off. It is gated by `DATABASE_BACKUP_ENABLED`, and that gate is evidently on: GitHub Actions shows successful scheduled Sunday runs on 1, 8, 15, 22 and 29 Nov 2026 (plus manual runs on 19 and 27 Oct). The AE-07 thread (PR #1356) reports database and Storage coverage with 90-day artefact retention. #986 is still open.
- **Not checked:** Supabase-managed backups, point-in-time recovery, plan tier and retention. AE-07.1 verifies these read-only.
- **Confirmed:** rollback for three layers documented ([rollback.md](../rollback.md)); recovery drill evidence dated 27 Oct 2026.
- **Confirmed:** `fetchWithTimeout` fail-closed Edge invoker merged 29 Nov 2026; no equivalent shared client retry policy found.

### AE-08 Performance and simplification — [#1353](https://github.com/leamonline/Smarter-dog-bookings/issues/1353)

- **Confirmed:** advisor baseline holds 64 `unindexed_foreign_keys` and 50 `unused_index` (INFO).
- **Confirmed:** 26 plans in `docs/plans/active/`; several describe merged work.

### AE-09 Governance — [#1354](https://github.com/leamonline/Smarter-dog-bookings/issues/1354)

- **Confirmed:** no explicit work-claim protocol before this change.
- **Confirmed:** issues carry a Status field (for example #1324 shows `Backlog`), so a Project or issue-field workflow is in use, but `docs/project-management.md` records the Project as not inspected. Inspecting it needs `read:project` scope, which this session did not request.
- **Confirmed:** OpenCode and Codex read `AGENTS.md`; Antigravity reads `.agents/`; Claude Code reads `CLAUDE.md`. No new per-agent file is needed.

## Owner decisions that block implementation

Decisions 1 to 3 were taken on 30 November 2026: [ADR 016](../architecture/decisions/016-architecture-evolution-programme.md) accepted in
principle; AE-01, AE-06 and AE-07 investigations start; a generic job
mechanism is acceptable in principle, subject to its own ADR.

4. Horizon for the dormant visit substrate (AE-02.2, carried from the 12 Oct audit).
5. Close #986 once AE-07 has verified a restore, and enable leaked-password protection (AE-01.3).
6. How hosted integration tests run, given staging is rehearsal-only (see the plan's test environments).

## Limits

- No live schema, grant or log query was run; advisor counts are the 23 Oct baseline.
- The GitHub Project board was not read.
- Vercel environment separation was not re-inspected; the completed isolation plan is the latest evidence.
- Staging capabilities come from repository documents and workflows, not a live read.
