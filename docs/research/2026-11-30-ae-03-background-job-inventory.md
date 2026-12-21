# AE-03.1: Background job and outbound side-effect inventory

**Status:** Read-only inventory, committed source only
**Issue:** [#1348](https://github.com/leamonline/Smarter-dog-bookings/issues/1348) (AE-03.1)
**Read against:** branch base `96c0fe0` (AE-00 PR #1355 head), `main@76505a0`
**Production verified:** **No.** Nothing here was read from the live database. See [Verification still needed](#verification-still-needed).

## December dispatch paths

This supplement covers four paths added after the original inventory. It
uses committed source at `e49abbe2` on 21 December 2026. The November counts
and classifications below describe the earlier revision. No live scheduler,
provider account or production row was inspected.

### Two-minute recovery jobs

Both [staff rescheduling](../../supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql#L444)
and [emergency invitations](../../supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql#L156)
schedule a check every two minutes. Each checks its own private table for
pending work or reserved and sending attempts older than two minutes. The
[authenticated dispatcher](../../supabase/functions/notify-booking-confirmed/index.ts#L54)
selects the worker by payload. A wake-up asks the worker to look for work.
It does not authorise a second provider send.

| Worker | Delivery and recovery |
|---|---|
| [Staff reschedule](../../supabase/functions/whatsapp-send/staffReschedule.ts) | The operation and attempt identify the claim. The sender captures a Meta or Twilio receipt. A confirmed unsent WhatsApp attempt may switch to eligible SMS through the database fallback action. Uncertain delivery goes to review. |
| [Emergency rebooking](../../supabase/functions/emergency-rebooking-notify/dispatch.ts) | Recovery checks the feature switch. The delivery RPC reserves the invitation, marks provider work started and records acceptance. Confirmed non-delivery can use the eligible SMS fallback once. Staff reconcile ambiguous attempts. |

### Waitlist offers

The [waitlist schedule](../../supabase/migrations/20261216100000_customer_waitlist.sql#L207)
looks every two minutes for future entries with requested services and no
offer deadline. The [worker](../../supabase/functions/waitlist-offers/index.ts#L173)
claims through `offer_waitlist_entry` before choosing WhatsApp, email or SMS.
The final update matches only a pending delivery. Rejection or missing
configuration expires the hold immediately. An ambiguous send keeps the
hold. A crash after claim can leave the delivery pending with a non-null
deadline, outside the schedule's selection. Reconcile the receipt before
considering a resend.

### Square deposit refunds

The [refund trigger](../../supabase/migrations/20261212153400_square_deposit_payments.sql#L431)
queues `square-deposit-refund` when a completed, forfeited or pending payment
becomes refund due. A dispatch error raises a warning and preserves the booking
change. The [refund worker](../../supabase/functions/_shared/squareDepositRefund.ts)
uses the key returned by the database. A network failure keeps that key.
A confirmed failure or rejection permits a new key. Returning from refund
pending to refund due does not fire the trigger again. Check outstanding
refunds against Square before recovery. This path is independent of staff
Terminal checkout.

Before changing retries, exercise a crash between claim and provider call,
a lost response after acceptance and a failed receipt write. For each path
check the persisted state, whether a second worker can claim it and whether
staff can reconcile the result. Use synthetic fixtures and capture no customer
or provider identifiers.

## Why this exists

AE-00 found that side effects leave the database through `pg_net` with no
durable record. This note lists every one of them, says what each does when it
fails, and sorts them into three groups: already safe, safe enough to accept as
best-effort, and genuinely at risk of silent loss. It changes nothing. The
#603 Tranche B `STOP` on reschedule automation is untouched.

## Evidence labels

- **Confirmed** means read in committed code or migrations at the SHA above.
- **Inference** means a reasonable reading that no code or test proves.
- **Unverified** means it depends on production state or provider behaviour not checked here.

## Headline findings

1. **Confirmed: there is no job, attempt or claim table.** Durability comes from
   one pattern repeated in many Edge Functions: insert a `notification_log` row
   as `pending`, guarded by a partial unique index, then send. That gives
   duplicate protection, not delivery protection.
2. **Confirmed: the claim is created inside the receiving function.** If the
   `pg_net` request never arrives, no row exists. Nothing then records that a
   confirmation, cancellation notice, waitlist reply or agent run was owed.
   The stuck-`pending` reaper and the daily pipeline-health line only see rows
   that exist. This is the central gap.
3. **Confirmed: the 17 migrations that call `net.http_post` resolve to 9 live
   trigger functions and 10 `pg_cron` HTTP jobs** (one more trigger function,
   `notify_on_booking_ready`, has no trigger attached). The "17" is a count of
   migration files, not of call sites.
4. **Confirmed: reminders are the one trigger-free path that self-heals.** The
   19:00 London catch-up pass re-runs the same idempotent query, so a lost 15:00
   request is repaired four hours later for the next-day bookings it covers.
5. **Confirmed: the WhatsApp agent has no re-driver.** A `whatsapp_events` row
   left `pending` (lost dispatch, or a crash between claim and finalise) is never
   picked up again. Only rows marked `failed` are surfaced, in
   `AgentFailuresCard` and the daily health line.
6. **Confirmed: the sending rule is already right and must survive any redesign.**
   [`docs/send-outcomes.md`](../send-outcomes.md) says an `unknown` provider
   outcome is never retried automatically, because the message may have gone.
   Any retry mechanism may only re-dispatch work that has not reached a provider.

## How a failure surfaces today

| Layer | What it catches | What it misses |
|---|---|---|
| Trigger guard (`exception when others`) | Plumbing errors cannot roll back the booking write | The failure itself: swallowed silently (staff push, Slack) or logged as a Postgres `WARNING` (customer paths, since `20260916120000`) |
| `pg_net` response table | HTTP 4xx/5xx and transport errors, counted by `pipeline_health_counts` | Anything older than the table's retention (**Unverified**: pg_net's documented default is about six hours); requests that never queued |
| `notification_log` unique index | Duplicate sends per booking, trigger type and recipient | Absent rows |
| Stuck-`pending` reaper (`*/15`) | Marks rows `failed` after 10 minutes; never retries | Rows that were never created |
| Daily health line (06:00 and 07:00 UTC) | Counts of failed or stuck notifications, failed events, failed cron runs, `pg_net` errors | Individual cases, and anything outside the counted tables |

## A. Database triggers that call out

All use `pg_net` (`net.http_post`), authenticate with the Vault webhook secret
(`get_webhook_secret()`) and resolve the project URL through `get_supabase_url()`.
`pg_net` queues the request and returns at once. It has no retry. Whether the
calling transaction commits first is a `pg_net` property, **Unverified** here.

| # | Trigger function | Fires on | Target | Failure inside the database | Failure downstream | Duplicate protection | Loss window |
|---|---|---|---|---|---|---|---|
| T1 | `notify_on_booking_insert` | `bookings` insert | `notify-booking-confirmed` | Guarded, `WARNING` | Function writes `pending` then sends; failure becomes `failed`, then the SMS fallback path | Unique index (booking, type, human) while `pending` or `sent` | **Silent**: customer never told, no row |
| T2 | `notify_on_booking_cancelled` | `bookings` status change | `notify-booking-cancelled` | Guarded, `WARNING` | As T1, with SMS then email fallback | As T1 | **Silent**, as T1 |
| T3 | `notify_on_booking_ready` | **No trigger attached** (since `20260526171449`) | `notify-booking-ready` | Guarded | n/a | n/a | Dormant. Candidate for removal, a separate decision |
| T4 | `notify_waitlist_joined_trigger` | `waitlist_entries` insert | `notify-waitlist-joined` | Guarded, `WARNING` | Function-level claim | Claim row | **Silent** |
| T5 | `fire_whatsapp_agent` | `whatsapp_events` insert where `signature_valid` and `pending` | `whatsapp-agent`, 15 s timeout | Whole body guarded, `WARNING` | Agent marks event `processed`, `ignored` or `failed` | Agent re-reads status and returns `already <status>` | **Silent and permanent**: row stays `pending` |
| T6 | `notify_staff_booking_event` | `booking_events` insert | `notify-staff` (Web Push) | Guarded, silent | Dedupe claim in `notification_log` | `idx_notification_log_staff_dedupe` | Silent; push is advisory, the calendar is authoritative |
| T7 | `notify_staff_inbound_message` | `whatsapp_messages` insert | `notify-staff` | Guarded, silent | As T6 | As T6 | Silent; message is still in the inbox |
| T8 | `notify_staff_signup_review` | `salon_todos` insert | `notify-staff` | Guarded, silent | As T6 | As T6 | Silent; the to-do still exists |
| T9 | `notify_staff_waitlist_joined` | `waitlist_entries` insert | `notify-staff` | Guarded, silent | As T6 | As T6 | Silent; the entry still exists |
| T10 | `notify_slack_booking_event` | `booking_events` insert (created, rescheduled, cancelled only) | `slack-alerts` (#salon-today) | Guarded, silent | Claim plus posting window and kill switch | Claim row | Silent; the 5-minute sweep re-derives some alerts, event alerts are not replayed |

Source: latest definitions in `20260916120000_guard_outbound_notification_triggers.sql`,
`20260627130000_staff_push_trigger_guard.sql` and
`20260916090000_slack_alerts_triggers_and_cron.sql`. That migration's header
records that several functions were hardened directly on production and never
in a migration, so the committed text is **not** a complete authority.

## B. Scheduled jobs (`pg_cron`)

| # | Job name | Schedule (UTC) | What it does | Failure behaviour |
|---|---|---|---|---|
| C1 | `daily-booking-reminder-1400-utc` | `0 14 * * *` | HTTP to `notify-booking-reminder`, `at_hour_uk 15` | Function skips unless London hour is 15. Idempotent per booking and recipient. Covered by C3/C4 later that day |
| C2 | `daily-booking-reminder-1500-utc` | `0 15 * * *` | Same, other half of the BST/GMT pair | As C1 |
| C3 | `daily-booking-reminder-late-1800-utc` | `0 18 * * *` | Catch-up pass, `at_hour_uk 19` | Idempotent; sends only to those not yet reminded |
| C4 | `daily-booking-reminder-late-1900-utc` | `0 19 * * *` | Other half of the pair | As C3. **Self-healing, but only within the same day** |
| C5 | `reminder-sms-fallback-hourly` | `15 * * * *` | HTTP to `reminder-sms-fallback`: SMS for undelivered WhatsApp | Claim per row; `unknown` outcomes are not retried (tests: `unknownOutcome`, `delivered-despite-failed-log`) |
| C6 | `slack-alerts-sweep` | `*/5 7-15 * * 1-3` | HTTP to `slack-alerts` (no-shows, dogs left in Ready, unanswered messages, queued out-of-hours alerts) | Next tick repeats; alert claim prevents repeats |
| C7 | `slack-alerts-summary-0715-utc` | `15 7 * * 1-3` | Morning summary | One half of a BST/GMT pair; a lost call means no summary that day |
| C8 | `slack-alerts-summary-0815-utc` | `15 8 * * 1-3` | Morning summary, other half | As C7 |
| C9 | `slack-alerts-pipeline-health-0600-utc` | `0 6 * * *` | Daily ops line (counts) | A lost call means no health line, which is itself unmonitored |
| C10 | `slack-alerts-pipeline-health-0700-utc` | `0 7 * * *` | Other half | As C9 |
| C11 | `notification-pending-reaper` | `*/15 * * * *` | SQL: `pending` older than 10 minutes becomes `failed` | Pure SQL; failure appears in `cron.job_run_details` only |
| C12 | `deposit-auto-release` | `20 * * * *` | SQL: `run_legacy_deposit_auto_release()`; returns 0 once the booking-policy runtime is `active` | As C11. Money-adjacent: check before any change |
| C13 | `suggest_conversation_closures_daily` | `0 3 * * *` | SQL: flags quiet conversations (for example a confirmed booking plus 7 days of silence) as suggested for closure | As C11 |
| C14 | `prune_abandoned_signups_daily` | `15 3 * * *` | SQL: deletes abandoned signup shells and their orphaned auth users | As C11. Deletes data: review before any retry design |
| C15 | `prune_measurement_telemetry_daily` | `25 3 * * *` | SQL: 90-day retention | As C11 |
| C16 | `prune_slack_alerts_daily` | `30 3 * * *` | SQL: prunes alert claims | As C11 |

C1–C10 are the ten HTTP cron jobs; C11–C16 never leave the database. Failed
runs of all of them are counted daily by `pipeline_health_counts`
(`cron_failed`), which says that something failed, not which job.

The BST/GMT pairs (C1/C2, C3/C4, C7/C8, C9/C10) deliberately run twice a day
and let the function judge London time. That is a timezone workaround, not a
retry, and a durable scheduler would remove the need for it.

## C. Scheduled work outside the database

| Workflow | Schedule | Purpose | Note |
|---|---|---|---|
| `check-migrations-drift.yml` | daily 07:17 UTC | Compares repository and production migration history | Detects, does not repair |
| `check-advisors-drift.yml` | Mondays 06:20 UTC | Diffs Supabase advisors against the baseline | Detects only |
| `database-backup.yml` | Sundays 03:23 UTC | Encrypted `pg_dump` | Running (verified from Actions history by AE-07, see PR #1356). Owned by AE-07, not assessed here |

## D. Edge Functions that send, and how each guards a duplicate

| Function | Origin | Provider calls | Claim and duplicate guard | On provider failure |
|---|---|---|---|---|
| `notify-booking-confirmed` | T1 | Meta template, Twilio SMS, SendGrid email (through `whatsapp-send` and `sms-send`) | `notification_log` insert, `23505` means skip | Row `failed`; SMS fallback |
| `notify-booking-cancelled` | T2 | As above | Claim row | Fallback chain; an unknown provider outcome is not resubmitted (see the handler comments and `docs/send-outcomes.md`) |
| `notify-booking-reminder` | C1–C4, staff | As above | Unique index, per recipient | Row `failed`; C5 chases WhatsApp |
| `reminder-send` | Staff UI | As above | `(booking_id, trigger_type)` index | `unknown` is not retried |
| `reminder-sms-fallback` | C5 | Twilio SMS | Claim per row | `unknown` is not retried |
| `notify-waitlist-joined` | T4 | WhatsApp, SMS, email | Claim row | Row `failed` |
| `notify-customer-welcome` | Staff approval | WhatsApp, SMS, email | Pre-check plus claim | Falls through channels |
| `notify-staff` | T6–T9 | Web Push endpoints | Dedupe index | Silent |
| `slack-alerts` | T10, C6–C10, AI functions | Slack incoming webhook | Claim, kill switch, window | Retry only on the next sweep |
| `whatsapp-agent` | T5 | Anthropic, Meta | Event status check | Marks `failed`; no re-driver for `pending` |
| `whatsapp-send`, `sms-send` | Staff UI, other functions | Meta Cloud API, Twilio | One request, one provider call, no internal retry | `accepted` / `rejected` / `unknown` |
| `broadcast-message` | Staff UI | WhatsApp or SMS | Idempotency claim | Per-recipient result |
| `apns-send`, `register-device-token` | iOS app | APNs | Device token table | No database trigger calls it. `docs/app-inbox.md` leaves that to the push work |
| `whatsapp-webhook`, `twilio-status` | Meta and Twilio (inbound) | None | Raw event stored first | Providers retry on non-2xx, which is the one **external** retry in the system (**Unverified** for exact schedules) |

## Classification proposed for AE-03

This is a recommendation for the AE-03.2 ADR. It is not a decision.

| Class | Meaning | Paths |
|---|---|---|
| **Needs a durable record** | A lost call silently loses an obligation to a customer or an inbound message | T1, T2, T4, T5 |
| **Accept as best-effort, record the acceptance** | Advisory only; the authoritative data survives | T6–T10, C7–C10, T3 (dormant) |
| **Already safe enough** | Self-healing or purely internal and observable | C1–C4 (catch-up pass), C5, C6, C11–C16 |
| **Never auto-retried** | Provider-facing sends with `unknown` outcome | Every provider call in section D |

If this classification is accepted, "done" for AE-03 reduces to four paths and
one rule, not twenty call sites.

## Verification still needed

None of these needs customer data. The exact queries are in the
[comparison and pilot plan](2026-11-30-ae-03-job-mechanism-comparison-and-pilot-plan.md#2-read-only-verification-queries).
They must run through technically enforced read-only access or be run by the owner;
this thread has neither and did not use a write-capable connector.

1. List live jobs: `select jobid, jobname, schedule, active from cron.job order by jobname;`. Compare with section B.
2. List live triggers: `select tgname, tgrelid::regclass, tgenabled from pg_trigger where not tgisinternal and tgname ~ '(notify|fire|slack|staff_push)';`. Confirm T1–T10, including that T3 is detached.
3. Read back each guarded function with `pg_get_functiondef`, because history records hand-applied hardening.
4. Show `pg_net` retention (`show pg_net.ttl;` if present) and the oldest row in `net._http_response`.
5. Count `whatsapp_events` where `processing_status = 'pending'` and `received_at < now() - interval '1 hour'`. Counts only. A non-zero result confirms finding 5 in practice.
6. Confirm `cron.job_run_details` retention, since `cron_failed` is only as long as that history.

Until these are run, section A and B describe what the repository intends, not
what production does.

## Out of scope

- Any schema change, job table, `pgmq` or other mechanism: AE-03.2 (ADR 017, Proposed) must be accepted first.
- Reschedule notification automation: #603 Tranche B `STOP` stays in force; #610 is not reopened.
- Backup and restore: AE-07.
- Privilege review of these `SECURITY DEFINER` functions: AE-01.
- Server-side error reporting for these paths: AE-06.
