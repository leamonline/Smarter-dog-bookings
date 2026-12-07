# Setting up the independent encrypted backup copy

Status: Checklist for the owner (AE-07). **Nothing here has been done**: no account, bucket, token or secret exists.
Issues: [#986](https://github.com/leamonline/Smarter-dog-bookings/issues/986), [#1352](https://github.com/leamonline/Smarter-dog-bookings/issues/1352)
Context: [operations](../operations.md#independent-encrypted-copy-prepared-not-enabled), [feasibility note](../research/2026-11-30-ae-07-backup-feasibility.md#3-independent-encrypted-destination-proposal-only).

The backup workflow already contains an optional last step that copies only the
encrypted `*.tar.gz.age` files to an S3-compatible bucket and checks the stored
size. It stays inert until the owner completes the steps below. Cloudflare R2 is the
proposal; Backblaze B2 works with the same step.

## Before creating anything (check, because I could not)

- [ ] R2 free allowance still covers about 0.3 GB for 90 daily dumps plus weekly-sized Storage archives, and what happens if it is exceeded (a card on file may be required).
- [ ] Bucket locks (retention rules) are available on your plan. They are the only protection against a leaked token deleting or overwriting copies, because R2 has no write-only token.
- [ ] Decide the retention: the GitHub copies last 90 days; matching that is the simple choice.

## Owner steps (about 20 minutes)

1. Create the Cloudflare account and an R2 bucket, private, in a region you are happy with (the data is encrypted but is still a customer-data backup).
2. Add a **bucket lock** retention rule on the whole bucket for the retention above, and a **lifecycle rule** that expires objects after it.
3. Create an API token **scoped to this one bucket** with *Object Read & Write*. Never an account-wide or admin token.
4. Add four secrets to **both** GitHub environments, `production` and `production-scheduled-backup`, never at repository level:
   `OFFSITE_S3_ENDPOINT` (`https://<account-id>.r2.cloudflarestorage.com`), `OFFSITE_S3_BUCKET`, `OFFSITE_S3_ACCESS_KEY_ID`, `OFFSITE_S3_SECRET_ACCESS_KEY`.
   Enter them yourself in GitHub. Do not paste them into chat, a file or a shell history.
5. Run **Encrypted database backup** by hand once (it needs the `production` reviewer), then set repository variable `OFFSITE_BACKUP_ENABLED` to `true` **only after** that run succeeds. If the step fails with a missing secret, the error names which one.

## Verify (record on #986)

- [ ] The run's summary shows an "Independent copy" row for the database and the Storage archive, each with "size verified".
- [ ] The bucket lists `database/…tar.gz.age` and `storage/…tar.gz.age` with the same byte sizes as the GitHub artifacts.
- [ ] The backup watchdog still reports healthy.
- [ ] Try deleting one object with the same token: it must be refused by the bucket lock. If it succeeds, the lock is not working; fix that before relying on the copy.
- [ ] In the next restore drill, restore from the off-site copy instead of the GitHub artifact at least once, so the copy is proven readable.

## Rotating or removing it

Rotate the token by creating a new one, replacing the two secret pairs together, then revoking the old token. To stop copying, set `OFFSITE_BACKUP_ENABLED` to anything but `true`; existing copies stay until their lifecycle rule expires them.

## Costs and limits to record

Record the actual monthly cost (expected £0 on the free allowance) and the storage used after the first week on #986, so a quiet overrun is noticed.
