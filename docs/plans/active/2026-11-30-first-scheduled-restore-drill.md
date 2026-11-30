# First restore drill from a scheduled backup

Status: Prepared, **not started**. Waiting on the owner approvals below.
Issues: [#986](https://github.com/leamonline/Smarter-dog-bookings/issues/986), [#1352](https://github.com/leamonline/Smarter-dog-bookings/issues/1352)
Procedure: [backup-drill-and-key-custody](../../runbooks/backup-drill-and-key-custody.md) and [database-recovery-drill](../../runbooks/database-recovery-drill.md). This page only fixes the target, the approvals and the evidence for the first run.

## Why this drill

The 27 October drill restored a **manual** artifact. No **scheduled** artifact has been restored, and the Storage archive has been restored only from a one-off. This drill proves a real scheduled pair and times every stage for the RTO.

## Artifacts to use (read from the Actions API on 30 November, nothing downloaded)

| Item | Value |
|---|---|
| Source run | [46220638549](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/46220638549), `event=schedule`, 29 Nov 2026 |
| Database artifact | `database-backup-production-2026-11-29-run46220638549`, 3,573,246 bytes, expires 27 Feb 2027 |
| Storage artifact | `storage-backup-production-2026-11-29-run46220638549`, 13,562,455 bytes, expires 27 Feb 2027 |

Prefer the newest scheduled pair at the time of the drill; these stay valid until 27 February.

## Current state of the target slot (read-only, 30 November)

The organisation has exactly two projects, production (`nlzhllhkigmsvrzduefz`) and staging (`btjnxvgkpdbfrrqxvkfj`), both active. A Free organisation holds two, so a third needs one of the routes below.

## Approvals required (the owner answers each; none is assumed)

1. **Slot.** Choose one: **(a)** pause staging for the drill and resume it afterwards, as on 27 October (recommended: free, proven); **(b)** a short-lived paid project, which needs a quote and separate approval; **(c)** defer the drill.
2. **Customer data.** Permission to load the 29 Nov backup, which holds real customer data, into **one** named disposable project, and to delete that project afterwards.
3. **Decryption.** The owner runs the decryption on their own machine with their offline key. I will never ask for the key, its contents or its path, and it never goes to GitHub, CI or an agent. If the owner prefers, they hand me only the decrypted files into a private temporary directory they delete afterwards; that route is theirs to choose.
4. **Outbound isolation.** Confirmation that no copied credential or integration may be configured on the scratch project.

## Steps

1. Record the start time and the exact scratch project ref once created; refuse production, staging and any project holding data.
2. Follow the runbook checklist for isolation, integrity, authentication, Storage, permissions and booking checks.
3. Fill the timing table in the runbook, including the stages the 27 October drill did not time (downloads, provisioning, Edge Functions and secrets, re-pointing, dashboard settings).
4. Delete the scratch project and any plaintext; confirm staging is `ACTIVE_HEALTHY`.
5. Add a drill-log row and an aggregate evidence record with no customer values, then update #986 and #1352.

## Pass criteria

- Every COPY table total matches the artifact manifest; zero orphan foreign keys.
- Auth user and identity counts match; a synthetic user signs in; customer and staff permissions behave as in production.
- Every Storage object re-downloads with a matching SHA-256.
- No outbound message was sent and no production integration was reached.
- Total elapsed time recorded. Over four hours means the RTO is not met on the Free plan, and the result says so.

## Not covered here

Restoring into production, re-pointing the live apps, or any change to production. Each needs its own authorised plan after a passed drill.
