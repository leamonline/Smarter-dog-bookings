# AE-07.1 Backup and restore readiness verification

**Date:** 30 November 2026 · **Issue:** [#1352](https://github.com/leamonline/Smarter-dog-bookings/issues/1352) (AE-07), [#986](https://github.com/leamonline/Smarter-dog-bookings/issues/986) · **Base:** `76505a0`
**Method:** read-only. No setting changed, no restore run, no artifact downloaded, no production query made.

## Summary

Production has **no Supabase-managed backup of its own** (Free plan: no daily backups, no PITR). It does have a **working scheduled encrypted backup**: five consecutive Sunday runs have succeeded, each producing a database artifact and a Storage artifact. One full hosted restore drill has passed. The AE-00 note's "backup workflow is off" is **wrong** and is corrected here.

## Findings

| # | Question | Finding | Evidence | Status |
|---|---|---|---|---|
| 1 | Supabase plan | Free, organisation `igfmzgmalwntolwhavoa` | Supabase MCP `get_organization` today returned `plan: free`, `tier_free` | Verified today |
| 2 | Managed daily backups / PITR | None. Both are paid-tier features. | Inferred from plan; `docs/operations.md` records the Management API reading of 19 Oct. The backup settings page was not read today. | Reasoned, not re-read |
| 3 | Scheduled backup enabled | Yes. `DATABASE_BACKUP_ENABLED=true` since 19 Oct. | Runs below. The variable itself cannot be read through this session's proxy; enablement is inferred from the runs not being skipped. | Verified by effect |
| 4 | Scheduled runs succeeding | Five in a row: 1, 8, 15, 22, 29 Nov (all `event=schedule`, `main`, success) | Latest [46220638549](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/46220638549), zero failed steps | Verified |
| 5 | Coverage | Database dump (`public`, `smarter_dog_private`, plus `auth` and `storage` data) and, since #1144, Storage object bytes | Latest run has `database-backup-production-2026-11-29-…` (3.57 MB) and `storage-backup-production-2026-11-29-…` (13.56 MB), both unexpired | Verified |
| 6 | Retention | 90 days on both artifacts (latest expires 27 Feb 2027) | Artifact metadata; `retention-days: 90` in workflow | Verified |
| 7 | Restore proven | Full hosted drill passed 27 Oct against a disposable project, using the 19 Oct artifact. Counts, accounts, RLS, capacity trigger and file bytes checked. | `docs/operations.md`, `docs/research/2026-10-27-recovery-drill-evidence.json` | Verified by prior record; not re-run |
| 8 | Reusable procedure | `docs/runbooks/database-recovery-drill.md` | Exists on `main` | Present |

## Residual risks

1. **Recovery point is up to about 7 days.** Weekly dump, no PITR. A bad write on a Wednesday afternoon could lose up to a week of bookings and messages. Worst case before the next Sunday run.
2. **Scheduled artifacts have not been restored.** The drill used a manual 19 Oct artifact. The 27 Oct scheduled artifact was decrypted and digest-checked only. No November artifact has been decrypted at all.
3. **Single offline key.** Loss of the age private key makes every artifact unreadable. Custody beyond the owner is not documented.
4. **Storage backup is not in the drill's scheduled path.** Its restore was proven from a one-off archive, not a scheduled one.
5. **Same-platform dependency.** Backups live in GitHub artifacts. A GitHub account problem would remove them. Nothing is copied elsewhere.
6. **Stale docs.** `docs/operations.md` still says the scheduled workflow "remains database-only" until #1144 merges; #1144 merged on 27 Oct and the workflow now archives Storage. The AE-00 note and the #1352 body also still say the workflow is disabled.
7. **Not checked:** whether any failure alerting exists for the backup workflow. Nobody is notified if a Sunday run fails except via GitHub's default workflow emails (unverified).

## Options for the owner (none taken)

- **A. Accept the weekly recovery point.** Cost nothing; small salon, Mon–Wed bookings. Recommended only if a lost week is tolerable.
- **B. Upgrade to Supabase Pro** for managed daily backups (7-day retention), keeping the weekly dump as the independent copy. Paid change; needs owner approval.
- **C. Add a second weekday dump** (for example Wednesday evening) using the existing workflow. Free, but the schedule change goes through normal review.
- **D. Add failure alerting** (Slack or email on a failed backup run) and a quarterly restore drill from a scheduled artifact. Free.

Recommendation: D now, C if the owner wants a shorter recovery point, B only if a paid plan is already wanted. These are decisions, not changes made here.

## Recovery strategy for this PR

Documentation only. Revert the commit.
