# Quarterly recovery drill and backup key custody

Status: Proposed (AE-07, 30 November 2026). Not yet exercised.
Issues: [#986](https://github.com/leamonline/Smarter-dog-bookings/issues/986), [#1352](https://github.com/leamonline/Smarter-dog-bookings/issues/1352)

This extends the [database recovery drill](database-recovery-drill.md), which holds
the step-by-step hosted procedure, and [operations](../operations.md), which holds
the backup posture. It adds the recurring cadence, the first drill from a
**scheduled** backup, the timing needed to state an RTO, and key redundancy.
It authorises nothing: each gate below is an owner decision.

## Objectives (proposed, subject to measurement)

RPO 24 hours and RTO 4 hours. See the feasibility note (`docs/research/2026-11-30-ae-07-backup-feasibility.md`, PR 1360)
for why neither is yet proven.

## Gates (owner approval, recorded on #986 before each drill)

1. Download and decrypt one named scheduled artifact pair (database and Storage from the same run).
2. Load real customer data into **one named disposable project**, and delete it afterwards.
3. A project slot: both Free-plan slots are in use (production and staging). Either a staged, approved pause of staging (as on 27 Oct) or an approved paid slot.
4. The owner runs the decryption step. The private key is never given to a coding agent, CI or GitHub.

## Cadence

First drill: the earliest scheduled artifact available after approval. Then quarterly
(January, April, July, October) and after any change to the dump contents, the
workflow, the encryption key or the destination. A drill missed by 14 days is an open
risk on #986.

## Drill checklist

Follow the existing runbook, then record each line in the evidence table below.

**Before:** confirm the target ref is neither production (`nlzhllhkigmsvrzduefz`) nor
staging (`btjnxvgkpdbfrrqxvkfj`) and holds no data; confirm Postgres 17.

**Isolation (no real messages, no production integrations).** Before data loads on the
restored copy: disable every outbound trigger path; confirm no `pg_net` or cron
extension, no deployed Edge Functions and no copied provider credentials (WhatsApp, SMS,
email, Slack, push); revoke copied sessions and ban copied accounts. After load, confirm
WhatsApp message counts and outbound queues are unchanged. Use synthetic accounts for
sign-in tests.

**Integrity and function:**

| Area | Check |
|---|---|
| Database | Row totals of every COPY table match the artifact manifest; foreign keys have no orphans |
| Authentication | User and identity counts match; a synthetic user signs in; customer and staff JWTs see only what RLS allows |
| Storage | Bucket configuration and every object re-downloaded with matching SHA-256; private buckets deny anonymous access |
| Permissions | Anonymous denied; customer sees only own records; staff sees all |
| Booking workflow | Capacity trigger accepts legal rows and rejects the third with `Slot is full`; a synthetic booking, reschedule and cancellation succeed in a rolled-back transaction |
| Consistency | Storage object metadata rows match restored files (matched pair from one run) |

## Timing for the RTO

Record wall-clock minutes for each stage. Measured so far: about 12 minutes for decrypt to final check (27 Oct).

| Stage | Minutes |
|---|---|
| Find artifact, download both | |
| Decrypt and verify digests | |
| Provision a replacement project | |
| Restore schema and data | |
| Restore Storage files | |
| Redeploy Edge Functions and set secrets | |
| Re-point web, iOS and webhooks (dry run on staging config, not live) | |
| Dashboard-only settings | |
| Verification checks above | |
| **Total** | |

Total over four hours means the RTO cannot be met on the Free plan; say so on #986
rather than adjusting the target.

## Evidence record

Add a row to the drill log in [operations](../operations.md) and attach an aggregate
record like [2026-10-27-recovery-drill-evidence.json](../research/2026-10-27-recovery-drill-evidence.json).
No customer values, no credential values, no key material.

## Key custody and redundancy

**Today:** one `age` private key held offline by the owner. Losing it makes every
backup unreadable. This is the single point of failure that matters most.

**Rules:** the private key is never uploaded to GitHub, never given to a cloud or
coding agent, never used in CI, and never stored in the repository, `.env*` or a shared drive.

**Proposed redundancy (needs owner decision and a small workflow change):** add a
**second, independent age recipient**. age encrypts to several recipients, and either
private key then decrypts every new backup, so there is no need to copy a private key
anywhere.

1. On an offline machine, the owner generates a second key pair with `age-keygen`.
2. Store the two private keys in different places: for example the existing password-manager entry and a printed copy in a different physical location (a safe, or a sealed envelope with a trusted person). One person-or-place failure must not lose both.
3. Only the public lines go into the backup environments, both in `BACKUP_AGE_PUBLIC_KEY` of **both** environments (`production` and `production-scheduled-backup`). The workflow accepts one or two recipients, rejects malformed or duplicate values before production is touched, and encrypts to all of them. Until the owner adds the second line, behaviour is unchanged.
4. Older artifacts stay readable only by the first key, so keep it until the last artifact encrypted to it has expired (90 days).

**Recovery test (quarterly, owner only):** decrypt the newest artifact with each private key
separately, list the tarball and compare the digests with `manifest.txt`, on the owner's own
machine. Record only the date, artifact name and pass or fail.

**If a key is suspected leaked:** generate a new pair, replace the public key in both
environments at once, and treat artifacts still encrypted to the old key as exposed
(they are downloadable from a public repository; see the feasibility note).
