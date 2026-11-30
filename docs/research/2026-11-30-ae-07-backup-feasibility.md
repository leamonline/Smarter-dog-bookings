# AE-07 backup frequency, cost and recovery objectives

**Date:** 30 November 2026 · **Issues:** [#1352](https://github.com/leamonline/Smarter-dog-bookings/issues/1352), [#986](https://github.com/leamonline/Smarter-dog-bookings/issues/986)
**Status:** Proposal. Nothing here changes a schedule, a secret, a subscription or production. Each change below needs the approval named against it.
**Builds on:** [verification of 30 November](2026-11-30-ae-07-backup-recovery-verification.md)

Owner direction (30 Nov): keep Supabase Free; target RPO 24 hours and RTO 4 hours, subject to measured feasibility; no paid infrastructure without separate approval.

## 1. Daily database backup: feasible at no extra cost

| Input | Measured value | Source |
|---|---|---|
| Repository visibility | **Public** | `gh api repos/…` → `private: false` |
| Run time | about 2.5 minutes | Runs of 1–29 Nov, start to finish |
| Database artifact | 3.0 MB (1 Nov) to 3.6 MB (29 Nov), growing about 0.15 MB a week | Run artifacts |
| Storage artifact | 13.3 to 13.6 MB, near flat | Run artifacts |
| Artifacts held today | 570 listed, 86 MB unexpired | Artifacts API |

- **Actions minutes.** GitHub documents standard runners as free for public repositories, so 30 runs a month at 2.5 minutes is about 75 minutes at no charge. If the repository ever goes private, the same use is about 4% of the 2,000-minute Free allowance.
- **Artifact storage.** 90 days of daily database dumps is roughly 90 × 3.6 MB ≈ 325 MB. Public repositories are not metered for this. A private repository on the Free plan has a 500 MB limit, which daily database plus weekly Storage (about 175 MB) would approach.
- **Supabase.** A daily dump reads the database for a couple of minutes at 03:23 UTC, when the salon is closed. Compressed output is 3.6 MB, so egress is trivial against the Free plan's allowance. Storage data at 13.6 MB a day is about 0.4 GB a month, also small.

**Conclusion:** daily is viable now at no cost. That is a verified calculation of sizes and a reading of GitHub's published terms; I have not read the billing page.

**Schedule drift matters more than cost.** Scheduled runs are not punctual. The 03:23 UTC cron started at 03:28 to 03:30 on the last three Sundays, but at 10:35 and 10:39 on 8 and 1 Nov and 08:34 on 25 Oct, up to about 7 hours late. A "daily" cron can therefore leave a recovery point of roughly 31 hours in the worst observed case. 24 hours is the typical result, not a guarantee. Alert thresholds must allow for this (section 5).

**Approval needed:** changing the cron from weekly to daily is a change to the production backup schedule, so it waits for owner approval. It is a one-line change and I recommend doing it after the alerting in section 5 has merged, so that failures of a daily run are noticed.

## 2. Storage backup frequency

- Usage is small: 2 buckets, 19 objects, 13.4 MB (27 Oct drill record); the archive has grown about 0.3 MB since.
- Object *metadata* rows are in the database dump, so a database restored from Monday's dump and Storage restored from the previous Sunday can disagree (rows pointing at missing files, or files with no rows). The 27 Oct restore re-checked every object digest, so mismatches are detectable.
- At this size a daily Storage archive costs about 14 MB a day and under a minute of run time. Consistency is better when the two archives come from the same run.

**Recommendation:** run Storage daily in the same job as the database, so every restore point is a matched pair. Revisit if the bucket exceeds about 500 MB or the run exceeds 10 minutes. Same approval as section 1.

## 3. Independent encrypted destination (proposal only)

Today the only off-database copy is GitHub artifacts, in a **public** repository. The files are `age`-encrypted, so the exposure is metadata (names, sizes, dates) and any future weakness in the encryption. GitHub states that artifacts in public repositories are downloadable by signed-in users; I have not tested this here. Confidentiality therefore rests wholly on the key. A second, private location is worth having for resilience and for this reason.

| Option | Free allowance (check current terms before use) | Notes |
|---|---|---|
| **A. Cloudflare R2** (recommended) | 10 GB-month storage, no egress fees | Owner already uses Cloudflare. **Correction (30 Nov, checked against Cloudflare's documentation):** R2 has no write-only token. The smallest object-level token is bucket-scoped *Object Read & Write*, which can also overwrite and delete objects in that bucket. Contain a leaked token with an R2 bucket lock (retention rule), which protects objects from deletion or overwrite for a set period, plus a lifecycle rule to expire old copies. Free-tier size and bucket-lock availability on the Free plan are not verified here; check current terms before creating the account. About 0.3 GB for 90 days of daily dumps. |
| B. Backblaze B2 | 10 GB | Independent vendor; object lock supported. |
| C. Owner-held pull from a local machine | None | No new service, but depends on a machine being on. |

Encryption stays on the runner with the existing public key, so the destination only ever sees ciphertext. This adds a secret (write-only token) to the backup environment and one upload step. **Needs separate approval** as new infrastructure and a new secret; I will not create the account or token.

## 4. Recovery objectives

| Objective | Target | Feasibility |
|---|---|---|
| RPO 24 h | Daily dump | Achievable typically; up to about 31 h worst observed, see section 1. Cannot be better than daily without PITR (paid). |
| RTO 4 h | Restore to a working service | **Not yet measurable.** |

What is measured: about 12 minutes from decryption to the final permission check in the 27 Oct drill into a disposable project, excluding download, provisioning and cleanup.

What is unmeasured and likely to dominate the 4 hours:
- Creating a replacement production project (a Free organisation holds two projects, both in use; a replacement needs a freed slot or a separately approved paid project).
- Re-pointing the web app, the iOS app and webhooks (Meta, Twilio) at a new project URL and keys, redeploying Edge Functions and re-setting every secret.
- Redoing dashboard-only settings (auth providers, redirect URLs, leaked-password protection).
- A decision to restore into production at all, which needs its own approval ([operations.md](../operations.md#restoring-into-a-scratch-project)).

The drill in the next step should time these end to end on a disposable project and then state RTO as a measured figure, or say it cannot be met on Free.

## 5. Alerting design (next PR)

Goal: tell the owner when a scheduled backup **fails, is skipped, is incomplete or does not run**, using only GitHub, with no new secrets or services.

- **Watchdog workflow**, scheduled daily, read-only. It looks at the latest `schedule` run of the backup workflow and fails if: there is none within the threshold; the conclusion is not success; the job was skipped; or either artifact is missing, expired or under 50% of the previous run's size.
- **Threshold:** newest successful scheduled run older than 36 hours once daily is live (30 hours would false-alarm on the observed delays); 8 days while the schedule is still weekly.
- **Delivery:** the watchdog opens or updates one labelled issue (`backup-alert`) and fails its own run, so GitHub emails the repository owner. A missing run is caught because the watchdog is independent of the thing it watches.
- **Not covered:** the watchdog's own absence. GitHub disables scheduled workflows after 60 days without repository activity, which is not a near-term risk. A Slack or email channel can be added later; Slack alerts already exist for salon operations but I will not add a secret without approval.

## 6. Requirement coverage

| # | Requirement | Where |
|---|---|---|
| 1 | Daily feasibility | Section 1 (viable, approval to apply) |
| 2 | Storage frequency | Section 2 |
| 3 | Alerts | Section 5, next PR |
| 4 | First drill on a scheduled backup, then quarterly | Follow-up PR: drill plan from the 29 Nov scheduled artifacts. Needs approval for real customer data and a freed project slot. |
| 5 | Independent destination | Section 3 (proposal) |
| 6 | Key redundancy | Follow-up PR: procedure only; I will not access the key |
| 7 | RPO and RTO | Section 4 |
| 8–9 | Integrity checks and outbound isolation | Reuse the 27 Oct drill checks in the drill plan |
| 10 | Correct stale AE-00 findings | Pending in PR #1355, coordinated on the issue |

## Residual risks

- Public repository holding encrypted customer-data artifacts (section 3).
- Key loss or single-holder custody.
- Worst-case recovery point about 31 hours even when daily.
- RTO unproven until a full drill is timed.
