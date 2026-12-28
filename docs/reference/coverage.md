# Coverage ledger

Base `main@de8de6a27b6645972e872fdccaaa4c2b88587d87` · 28 December 2026 · **5,815 rows** · ordered static analysis. No hosted checks.

The unit is a declaration or binding, not a unique business feature. An export from two modules has two rows. ENV includes shell locals and test references to avoid losing names. SWITCH includes Boolean state as well as policy. RPC includes private and trigger functions. A link is a locator, not a claim of activation.

## Rebuild

From a clean checkout of the pinned commit with the lockfile dependencies installed, save the Python block in [Inventory source](inventory.md) outside the checkout and run `python3 ../scan.py > ../rows.tsv`. Use Node 24 and Python 3.9 or later. It uses `git ls-tree -r --name-only`, reads tracked source only, runs the TypeScript compiler in memory, then emits tab-separated ID, name and path. No database or environment credentials are required.

The migration pass splits statements outside literals, folds replacements, drops, renames and named schedules, and expands the OAuth table arrays. Catalogue-dependent policies are inferred. Dynamic SQL, inherited permissions, additional platform objects and runtime dispatch require separate verification.

| Set | Count | First ID |
|---|---:|---|
| [AGENT](#agent) | 7 | AGENT0001 |
| [BUCKET](#bucket) | 3 | BUCKET0001 |
| [CI](#ci) | 15 | CI0001 |
| [CRON](#cron) | 19 | CRON0001 |
| [EDGE](#edge) | 39 | EDGE0001 |
| [ENV](#env) | 408 | ENV0001 |
| [EXPORT](#export) | 2178 | EXPORT0001 |
| [FLAG](#flag) | 46 | FLAG0001 |
| [FLOW](#flow) | 13 | FLOW0001 |
| [HTTP](#http) | 4 | HTTP0001 |
| [INDEX](#index) | 185 | INDEX0001 |
| [IOSFUNC](#iosfunc) | 571 | IOSFUNC0001 |
| [LAUNCH](#launch) | 13 | LAUNCH0001 |
| [MIGRATION](#migration) | 296 | MIGRATION0001 |
| [NPM](#npm) | 72 | NPM0001 |
| [PAGE](#page) | 18 | PAGE0001 |
| [PGTAP](#pgtap) | 124 | PGTAP0001 |
| [POLICY](#policy) | 143 | POLICY0001 |
| [PROMPT](#prompt) | 12 | PROMPT0001 |
| [REALTIME](#realtime) | 11 | REALTIME0001 |
| [ROUTE](#route) | 27 | ROUTE0001 |
| [ROUTING](#routing) | 78 | ROUTING0001 |
| [RPC](#rpc) | 370 | RPC0001 |
| [SCRIPT](#script) | 106 | SCRIPT0001 |
| [SETTING](#setting) | 12 | SETTING0001 |
| [SHARED](#shared) | 68 | SHARED0001 |
| [SWIFT](#swift) | 40 | SWIFT0001 |
| [SWIFTUI](#swiftui) | 114 | SWIFTUI0001 |
| [SWITCH](#switch) | 56 | SWITCH0001 |
| [TABLE](#table) | 100 | TABLE0001 |
| [TOOL](#tool) | 16 | TOOL0001 |
| [TRIGGER](#trigger) | 134 | TRIGGER0001 |
| [UI](#ui) | 514 | UI0001 |
| [VIEW](#view) | 3 | VIEW0001 |

## AGENT

| ID | Name or binding | Location |
|---|---|---|
| AGENT0001 | `.agents/hooks.json` | Pending · `.agents/hooks.json` |
| AGENT0002 | `.agents/skills/smarter-dog-booking-change/SKILL.md` | Pending · `.agents/skills/smarter-dog-booking-change/SKILL.md` |
| AGENT0003 | `.agents/skills/smarter-dog-codebase-memory/SKILL.md` | Pending · `.agents/skills/smarter-dog-codebase-memory/SKILL.md` |
| AGENT0004 | `.agents/skills/smarter-dog-release-review/SKILL.md` | Pending · `.agents/skills/smarter-dog-release-review/SKILL.md` |
| AGENT0005 | `.agents/skills/smarter-dog-release/SKILL.md` | Pending · `.agents/skills/smarter-dog-release/SKILL.md` |
| AGENT0006 | `.claude/skills/smarter-dog-release/SKILL.md` | Pending · `.claude/skills/smarter-dog-release/SKILL.md` |
| AGENT0007 | `.codex/hooks.json` | Pending · `.codex/hooks.json` |

## BUCKET

| ID | Name or binding | Location |
|---|---|---|
| BUCKET0001 | `dog-photos` | Pending · `supabase/migrations/20261115120000_customer_dog_photos.sql` |
| BUCKET0002 | `groom-photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| BUCKET0003 | `whatsapp-media` | Pending · `supabase/migrations/20260711120000_whatsapp_inbound_media.sql` |

## CI

| ID | Name or binding | Location |
|---|---|---|
| CI0001 | `backup-watchdog.yml` | Pending · `.github/workflows/backup-watchdog.yml` |
| CI0002 | `check-advisors-drift.yml` | Pending · `.github/workflows/check-advisors-drift.yml` |
| CI0003 | `check-migrations-applied.yml` | Pending · `.github/workflows/check-migrations-applied.yml` |
| CI0004 | `check-migrations-drift.yml` | Pending · `.github/workflows/check-migrations-drift.yml` |
| CI0005 | `ci.yml` | Pending · `.github/workflows/ci.yml` |
| CI0006 | `customer-journeys.yml` | Pending · `.github/workflows/customer-journeys.yml` |
| CI0007 | `database-backup.yml` | Pending · `.github/workflows/database-backup.yml` |
| CI0008 | `db-tests.yml` | Pending · `.github/workflows/db-tests.yml` |
| CI0009 | `deploy-edge-functions.yml` | Pending · `.github/workflows/deploy-edge-functions.yml` |
| CI0010 | `ios-auth.yml` | Pending · `.github/workflows/ios-auth.yml` |
| CI0011 | `production-apply-migrations.yml` | Pending · `.github/workflows/production-apply-migrations.yml` |
| CI0012 | `staging-apply-migrations.yml` | Pending · `.github/workflows/staging-apply-migrations.yml` |
| CI0013 | `staging-square-terminal.yml` | Pending · `.github/workflows/staging-square-terminal.yml` |
| CI0014 | `verify-supabase-credential-isolation.yml` | Pending · `.github/workflows/verify-supabase-credential-isolation.yml` |
| CI0015 | `website.yml` | Pending · `.github/workflows/website.yml` |

## CRON

| ID | Name or binding | Location |
|---|---|---|
| CRON0001 | `daily-booking-reminder-1400-utc` | Pending · `supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql` |
| CRON0002 | `daily-booking-reminder-1500-utc` | Pending · `supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql` |
| CRON0003 | `daily-booking-reminder-late-1800-utc` | Pending · `supabase/migrations/20260906120000_late_reminder_pass.sql` |
| CRON0004 | `daily-booking-reminder-late-1900-utc` | Pending · `supabase/migrations/20260906120000_late_reminder_pass.sql` |
| CRON0005 | `deposit-auto-release` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| CRON0006 | `emergency-rebooking-notification-recovery` | Pending · `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql` |
| CRON0007 | `notification-pending-reaper` | Pending · `supabase/migrations/20261014100000_cancelled_sms_fallback.sql` |
| CRON0008 | `prune_abandoned_signups_daily` | Pending · `supabase/migrations/20260609160000_prune_abandoned_signups.sql` |
| CRON0009 | `prune_measurement_telemetry_daily` | Pending · `supabase/migrations/20260909150000_telemetry_retention_90_days.sql` |
| CRON0010 | `prune_slack_alerts_daily` | Pending · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql` |
| CRON0011 | `reminder-sms-fallback-hourly` | Pending · `supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql` |
| CRON0012 | `slack-alerts-pipeline-health-0600-utc` | Pending · `supabase/migrations/20261020110000_pipeline_health_line.sql` |
| CRON0013 | `slack-alerts-pipeline-health-0700-utc` | Pending · `supabase/migrations/20261020110000_pipeline_health_line.sql` |
| CRON0014 | `slack-alerts-summary-0715-utc` | Pending · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql` |
| CRON0015 | `slack-alerts-summary-0815-utc` | Pending · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql` |
| CRON0016 | `slack-alerts-sweep` | Pending · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql` |
| CRON0017 | `staff-reschedule-notification-recovery` | Pending · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql` |
| CRON0018 | `suggest_conversation_closures_daily` | Pending · `supabase/migrations/20260520200000_inbox_closure_model.sql` |
| CRON0019 | `waitlist-offers` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |

## EDGE

| ID | Name or binding | Location |
|---|---|---|
| EDGE0001 | `apns-send` | Pending · `supabase/functions/apns-send/index.ts` |
| EDGE0002 | `apply-customer-confirm` | Pending · `supabase/functions/apply-customer-confirm/index.ts` |
| EDGE0003 | `broadcast-message` | Pending · `supabase/functions/broadcast-message/index.ts` |
| EDGE0004 | `calendar-feed` | Pending · `supabase/functions/calendar-feed/index.ts` |
| EDGE0005 | `calendar-ics` | Pending · `supabase/functions/calendar-ics/index.ts` |
| EDGE0006 | `customer-phone-on-file` | Pending · `supabase/functions/customer-phone-on-file/index.ts` |
| EDGE0007 | `dashboard-summary` | Pending · `supabase/functions/dashboard-summary/index.ts` |
| EDGE0008 | `emergency-rebooking-invite` | Pending · `supabase/functions/emergency-rebooking-invite/index.ts` |
| EDGE0009 | `emergency-rebooking-notify` | Pending · `supabase/functions/emergency-rebooking-notify/index.ts` |
| EDGE0010 | `notify-booking-cancelled` | Pending · `supabase/functions/notify-booking-cancelled/index.ts` |
| EDGE0011 | `notify-booking-confirmed` | Pending · `supabase/functions/notify-booking-confirmed/index.ts` |
| EDGE0012 | `notify-booking-reminder` | Pending · `supabase/functions/notify-booking-reminder/index.ts` |
| EDGE0013 | `notify-customer-welcome` | Pending · `supabase/functions/notify-customer-welcome/index.ts` |
| EDGE0014 | `notify-staff` | Pending · `supabase/functions/notify-staff/index.ts` |
| EDGE0015 | `notify-waitlist-joined` | Pending · `supabase/functions/notify-waitlist-joined/index.ts` |
| EDGE0016 | `postcode-lookup` | Pending · `supabase/functions/postcode-lookup/index.ts` |
| EDGE0017 | `register-device-token` | Pending · `supabase/functions/register-device-token/index.ts` |
| EDGE0018 | `reminder-send` | Pending · `supabase/functions/reminder-send/index.ts` |
| EDGE0019 | `reminder-sms-fallback` | Pending · `supabase/functions/reminder-sms-fallback/index.ts` |
| EDGE0020 | `resend-booking-notification` | Pending · `supabase/functions/resend-booking-notification/index.ts` |
| EDGE0021 | `slack-alerts` | Pending · `supabase/functions/slack-alerts/index.ts` |
| EDGE0022 | `sms-send` | Pending · `supabase/functions/sms-send/index.ts` |
| EDGE0023 | `square-deposit-charge` | Pending · `supabase/functions/square-deposit-charge/index.ts` |
| EDGE0024 | `square-deposit-refund` | Pending · `supabase/functions/square-deposit-refund/index.ts` |
| EDGE0025 | `square-deposit-staff` | Pending · `supabase/functions/square-deposit-staff/index.ts` |
| EDGE0026 | `square-deposit-webhook` | Pending · `supabase/functions/square-deposit-webhook/index.ts` |
| EDGE0027 | `square-terminal` | Pending · `supabase/functions/square-terminal/index.ts` |
| EDGE0028 | `staff-invite` | Pending · `supabase/functions/staff-invite/index.ts` |
| EDGE0029 | `twilio-status` | Pending · `supabase/functions/twilio-status/index.ts` |
| EDGE0030 | `waitlist-offers` | Pending · `supabase/functions/waitlist-offers/index.ts` |
| EDGE0031 | `whatsapp-admin` | Pending · `supabase/functions/whatsapp-admin/index.ts` |
| EDGE0032 | `whatsapp-agent` | Pending · `supabase/functions/whatsapp-agent/index.ts` |
| EDGE0033 | `whatsapp-flow-endpoint` | Pending · `supabase/functions/whatsapp-flow-endpoint/index.ts` |
| EDGE0034 | `whatsapp-generate-reply` | Pending · `supabase/functions/whatsapp-generate-reply/index.ts` |
| EDGE0035 | `whatsapp-media` | Pending · `supabase/functions/whatsapp-media/index.ts` |
| EDGE0036 | `whatsapp-register` | Pending · `supabase/functions/whatsapp-register/index.ts` |
| EDGE0037 | `whatsapp-send` | Pending · `supabase/functions/whatsapp-send/index.ts` |
| EDGE0038 | `whatsapp-update-notes` | Pending · `supabase/functions/whatsapp-update-notes/index.ts` |
| EDGE0039 | `whatsapp-webhook` | Pending · `supabase/functions/whatsapp-webhook/index.ts` |

## ENV

| ID | Name or binding | Location |
|---|---|---|
| ENV0001 | `A1_S1_PID` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0002 | `A1_S2_PID` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0003 | `A2_S1_PID` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0004 | `A2_S2_PID` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0005 | `ACTIVE_COUNT` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0006 | `ACTOR` | Pending · `.github/workflows/database-backup.yml` |
| ENV0007 | `ADDED_FILES` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0008 | `AFTER_OUTCOME` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0009 | `AFTER_SHA` | Pending · `.github/workflows/deploy-edge-functions.yml` |
| ENV0010 | `AGENT` | Pending · `scripts/guard-supabase-hook.sh` |
| ENV0011 | `AGENT_CALLBACK_SECRET` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| ENV0012 | `AI_ASSISTANT_ENABLED` | Pending · `scripts/whatsapp-eval/capture.ts` |
| ENV0013 | `AI_AUTONOMOUS_BOOKING_ENABLED` | Pending · `scripts/whatsapp-eval/capture.ts` |
| ENV0014 | `AI_AUTO_SEND_LOW_RISK` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| ENV0015 | `AI_BOOKING_DAILY_CAP` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| ENV0016 | `AI_KNOWN_CUSTOMER_REVIEW_DRAFTS` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| ENV0017 | `ALLOWED_PROJECT` | Pending · `.github/workflows/verify-supabase-credential-isolation.yml` |
| ENV0018 | `ANALYZE` | Pending · `website/vite.config.js` |
| ENV0019 | `ANTHROPIC_API_KEY` | Pending · `scripts/whatsapp-eval/compare.mjs` |
| ENV0020 | `APNS_BUNDLE_ID` | Pending · `supabase/functions/apns-send/handler.ts` |
| ENV0021 | `APNS_KEY_ID` | Pending · `supabase/functions/apns-send/handler.ts` |
| ENV0022 | `APNS_PRIVATE_KEY` | Pending · `supabase/functions/apns-send/handler.ts` |
| ENV0023 | `APNS_TEAM_ID` | Pending · `supabase/functions/apns-send/handler.ts` |
| ENV0024 | `APPLY_CONFIRM_INTERNAL_SECRET` | Pending · `supabase/functions/apply-customer-confirm/handler.ts` |
| ENV0025 | `APPLY_OUTCOME` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0026 | `ARTIFACT_NAME` | Pending · `.github/workflows/database-backup.yml` |
| ENV0027 | `ATTEMPT_A1` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0028 | `ATTEMPT_A2` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0029 | `ATTEMPT_B` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0030 | `BACKUP_AGE_PUBLIC_KEY` | Pending · `.github/workflows/database-backup.yml` |
| ENV0031 | `BACKUP_MAX_AGE_HOURS` | Pending · `.github/workflows/backup-watchdog.yml` |
| ENV0032 | `BASE_REF` | Pending · `.github/workflows/ci.yml` |
| ENV0033 | `BASE_SHA` | Pending · `scripts/release/migration-source.mjs` |
| ENV0034 | `BASHPID` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0035 | `BASH_SOURCE` | Pending · `.claude/hooks/guard-supabase-apply-migration.sh` |
| ENV0036 | `BEFORE_SHA` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0037 | `BOOKING_A1` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0038 | `BOOKING_A2` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0039 | `BOOKING_B` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0040 | `BOOKING_CANCEL_TRIGGER_MODE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0041 | `BOOKING_INSERT_TRIGGER_MODE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0042 | `BROADCAST_ENABLED` | Pending · `supabase/functions/broadcast-message/index.ts` |
| ENV0043 | `BROADCAST_MESSAGE_ENABLED` | Pending · `supabase/functions/broadcast-message/index.ts` |
| ENV0044 | `BROWSER_SHA` | Pending · `.github/workflows/ci.yml` |
| ENV0045 | `B_S1_PID` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0046 | `B_S2_PID` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0047 | `B_S3_PID` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0048 | `CALL_SQL` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0049 | `CANCELLATION_WHATSAPP_ENABLED` | Pending · `src/constants/whatsappTemplates.js` |
| ENV0050 | `CANDIDATE` | Pending · `.github/workflows/staging-square-terminal.yml` |
| ENV0051 | `CAPACITY_CONCURRENCY_TIMEOUT_SECONDS` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0052 | `CHANGED_FUNCTIONS` | Pending · `.github/workflows/deploy-edge-functions.yml` |
| ENV0053 | `CHECK_ID` | Pending · `scripts/release/migration-check.mjs` |
| ENV0054 | `CI` | Pending · `playwright.bootprobe.config.ts` |
| ENV0055 | `CI_PRIMARY_REPOSITORY_PATH` | Pending · `ci_scripts/ci_post_clone.sh` |
| ENV0056 | `CI_WORKFLOW` | Pending · `ci_scripts/ci_post_clone.sh` |
| ENV0057 | `CLAUDE_CODE_REMOTE` | Pending · `.claude/hooks/session-start.sh` |
| ENV0058 | `CLAUDE_ENV_FILE` | Pending · `.claude/hooks/session-start.sh` |
| ENV0059 | `CLAUDE_MODEL` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| ENV0060 | `CLAUDE_PROJECT_DIR` | Pending · `.claude/hooks/session-start.sh` |
| ENV0061 | `CLIENT_ID` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0062 | `CONCURRENCY_ACTIVE_SESSION_COUNT` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0063 | `CONCURRENCY_DELAY_SECONDS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0064 | `CONCURRENCY_LOCAL_STACK_CONFIRMED` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0065 | `CONCURRENCY_POLL_ATTEMPTS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0066 | `CONCURRENCY_POLL_INTERVAL` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0067 | `CONCURRENCY_PSQL` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0068 | `CONCURRENCY_PSQL_BIN` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0069 | `CONCURRENCY_QUOTED_APPLICATION_NAMES` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0070 | `CONCURRENCY_REAPED_PSQL_PIDS` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0071 | `CONCURRENCY_RPC_TIMEOUT_SECONDS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0072 | `CONCURRENCY_SESSION_PID` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0073 | `CONCURRENCY_SUPABASE_BIN` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0074 | `CONCURRENCY_TERM_GRACE_SECONDS` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0075 | `CONCURRENCY_TRACKED_PSQL_PIDS` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0076 | `CONCURRENCY_WATCHDOG_PID` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0077 | `CONFIG_ID` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0078 | `CONFIRM` | Pending · `.github/workflows/staging-square-terminal.yml` |
| ENV0079 | `CONFIRM_PRODUCTION_REF` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0080 | `CONFIRM_STAGING_REF` | Pending · `.github/workflows/staging-apply-migrations.yml` |
| ENV0081 | `CONF_A` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0082 | `CONF_B` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0083 | `CONTENTION_PROVED` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0084 | `CONTROLLER_CLIENT_PID` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0085 | `CUSTOMER_E2E_STACK_DIR` | Pending · `scripts/customer-e2e/localStack.mjs` |
| ENV0086 | `CUSTOMER_E2E_STUB_PHONE_CHECK` | Pending · `e2e-customer/support/portal.ts` |
| ENV0087 | `CUSTOMER_PORTAL_URL` | Pending · `supabase/functions/_shared/email.ts` |
| ENV0088 | `DATABASE_BACKUP_ENABLED` | Pending · `.github/workflows/database-backup.yml` |
| ENV0089 | `DATABASE_URL` | Pending · `scripts/verify-whatsapp-memory-concurrency.sh` |
| ENV0090 | `DATA_DUMP_SCHEMAS` | Pending · `.github/workflows/database-backup.yml` |
| ENV0091 | `DB_SETUP_STARTED` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0092 | `DELAY_SECONDS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0093 | `DELETED_FILES` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0094 | `DENO_PREFIX` | Pending · `.claude/hooks/session-start.sh` |
| ENV0095 | `DEV` | Pending · `src/App.jsx` |
| ENV0096 | `DIR` | Pending · `.claude/hooks/session-start.sh` |
| ENV0097 | `DOG` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0098 | `DOG_A` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0099 | `DOG_B` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0100 | `DUMP_OUTCOME` | Pending · `.github/workflows/database-backup.yml` |
| ENV0101 | `EMAIL_FROM` | Pending · `supabase/functions/_shared/email.ts` |
| ENV0102 | `EMERGENCY_REBOOKING_ENABLED` | Pending · `supabase/functions/emergency-rebooking-invite/handler.ts` |
| ENV0103 | `EMERGENCY_REBOOKING_META_TEMPLATE_ID` | Pending · `supabase/functions/emergency-rebooking-notify/handler.ts` |
| ENV0104 | `EMERGENCY_REBOOKING_NOTIFICATION_ROUTE` | Pending · `supabase/functions/emergency-rebooking-notify/handler.ts` |
| ENV0105 | `EMERGENCY_REBOOKING_PSQL_BIN` | Pending · `scripts/verify-emergency-rebooking-concurrency.py` |
| ENV0106 | `EVENT_NAME` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0107 | `EXPECTED_PROJECT_REF` | Pending · `scripts/apply-hosted-migrations.sh` |
| ENV0108 | `EXPECTED_SHA` | Pending · `.github/workflows/ci.yml` |
| ENV0109 | `EXPECTED_STAGING_PROJECT_REF` | Pending · `scripts/run-hosted-pgtap.sh` |
| ENV0110 | `FAIL` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0111 | `FIRST_APP` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0112 | `FIRST_OUT` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0113 | `FIRST_PID` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0114 | `FIRST_READY` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0115 | `FIRST_RESULT` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0116 | `FIRST_STATE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0117 | `FIRST_STATUS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0118 | `FIXTURE_COLLISIONS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0119 | `FIXTURE_DOG` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0120 | `FIXTURE_HUMAN` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0121 | `FIXTURE_REMAINS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0122 | `FIXTURE_USER` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0123 | `FLOW_ENDPOINT_URI` | Pending · `scripts/test-flow-endpoint.mjs` |
| ENV0124 | `FLOW_PASSPHRASE` | Pending · `scripts/generate-flow-keys.mjs` |
| ENV0125 | `FLOW_PRIVATE_KEY` | Pending · `supabase/functions/whatsapp-flow-endpoint/index.ts` |
| ENV0126 | `FLOW_PRIVATE_KEY_B64` | Pending · `supabase/functions/whatsapp-flow-endpoint/index.ts` |
| ENV0127 | `FLOW_TOKEN` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0128 | `FORBIDDEN_PROJECT` | Pending · `.github/workflows/verify-supabase-credential-isolation.yml` |
| ENV0129 | `GEOAPIFY_API_KEY` | Pending · `supabase/functions/postcode-lookup/index.ts` |
| ENV0130 | `GH_TOKEN` | Pending · `scripts/production-ref-provenance.sh` |
| ENV0131 | `GITHUB_ACTOR` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0132 | `GITHUB_ENV` | Pending · `.github/workflows/database-backup.yml` |
| ENV0133 | `GITHUB_EVENT_NAME` | Pending · `scripts/release/migration-check.mjs` |
| ENV0134 | `GITHUB_EVENT_PATH` | Pending · `scripts/release/migration-check.mjs` |
| ENV0135 | `GITHUB_OUTPUT` | Pending · `.github/workflows/backup-watchdog.yml` |
| ENV0136 | `GITHUB_REF` | Pending · `.github/workflows/database-backup.yml` |
| ENV0137 | `GITHUB_REPOSITORY` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0138 | `GITHUB_RUN_ATTEMPT` | Pending · `scripts/release/engine.mjs` |
| ENV0139 | `GITHUB_RUN_ID` | Pending · `.github/workflows/backup-watchdog.yml` |
| ENV0140 | `GITHUB_SERVER_URL` | Pending · `.github/workflows/database-backup.yml` |
| ENV0141 | `GITHUB_SHA` | Pending · `.github/workflows/database-backup.yml` |
| ENV0142 | `GITHUB_STEP_SUMMARY` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0143 | `GITHUB_TOKEN` | Pending · `scripts/operations/backup_freshness.py` |
| ENV0144 | `GITHUB_WORKSPACE` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0145 | `GIT_SHA` | Pending · `supabase/functions/_shared/captureFault.ts` |
| ENV0146 | `HASH_A` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0147 | `HASH_B` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0148 | `HEAD_SHA` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0149 | `HOLIDAY_PSQL_BIN` | Pending · `scripts/verify-holiday-concurrency.py` |
| ENV0150 | `HOME` | Pending · `.claude/hooks/guard-supabase-apply-migration.sh` |
| ENV0151 | `HOSTED_MIGRATION_TARGET` | Pending · `scripts/apply-hosted-migrations.sh` |
| ENV0152 | `HUMAN` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0153 | `HUMAN_A` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0154 | `HUMAN_B` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0155 | `IFS` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0156 | `IMAGE_VERSION` | Pending · `.github/workflows/ci.yml` |
| ENV0157 | `INTERNAL_BOOKING_TESTER` | Pending · `ios/SmarterDog/Info.plist` |
| ENV0158 | `IOS_DEPOSITS_ENABLED` | Pending · `supabase/functions/_shared/squareClient.ts` |
| ENV0159 | `IOS_PUSH_ENABLED` | Pending · `ios/SmarterDog/CustomerFeature.swift` |
| ENV0160 | `IOS_TESTER_SHA256` | Pending · `ci_scripts/ci_post_clone.sh` |
| ENV0161 | `JOB_STATUS` | Pending · `.github/workflows/database-backup.yml` |
| ENV0162 | `LEDGER_PROVENANCE` | Pending · `scripts/apply-hosted-migrations.sh` |
| ENV0163 | `LINK_OUTCOME` | Pending · `.github/workflows/database-backup.yml` |
| ENV0164 | `LIVE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0165 | `LIVE_IDS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0166 | `LOAD_ENV_LOCAL_TEST_A` | Pending · `src/security/loadEnvLocal.test.ts` |
| ENV0167 | `LOAD_ENV_LOCAL_TEST_B` | Pending · `src/security/loadEnvLocal.test.ts` |
| ENV0168 | `LOAD_ENV_LOCAL_TEST_C` | Pending · `src/security/loadEnvLocal.test.ts` |
| ENV0169 | `LOAD_ENV_LOCAL_TEST_EXISTING` | Pending · `src/security/loadEnvLocal.test.ts` |
| ENV0170 | `MAIN_SHA` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0171 | `MCP_CUSTOMER_AUTH_ENABLED` | Pending · `mcp/booking.ts` |
| ENV0172 | `MCP_CUSTOMER_ENABLED` | Pending · `mcp/booking.ts` |
| ENV0173 | `MCP_OAUTH_CLIENT_ID` | Pending · `mcp/consentPage.ts` |
| ENV0174 | `MCP_PUBLIC_ORIGIN` | Pending · `mcp/oauth.ts` |
| ENV0175 | `MCP_STAFF_ENABLED` | Pending · `mcp/booking.ts` |
| ENV0176 | `MEMBERSHIP_CALL_SQL` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0177 | `MEMBERSHIP_CONTENTION_PROVED` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0178 | `MEMBERSHIP_FIRST_READY` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0179 | `MEMBERSHIP_FIRST_STATE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0180 | `MEMBERSHIP_FLOW_TOKEN` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0181 | `MEMBERSHIP_GROUP` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0182 | `MEMBERSHIP_PHANTOM_BOOKING` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0183 | `MEMBERSHIP_PHANTOM_DOG` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0184 | `MEMBERSHIP_PHANTOM_LIVE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0185 | `MEMBERSHIP_RESCHEDULE_APP` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0186 | `MEMBERSHIP_RESCHEDULE_OUT` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0187 | `MEMBERSHIP_RESCHEDULE_PID` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0188 | `MEMBERSHIP_RESCHEDULE_STATUS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0189 | `MEMBERSHIP_SOURCE_BOOKING` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0190 | `MEMBERSHIP_SOURCE_DOG` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0191 | `MEMBERSHIP_SOURCE_LIVE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0192 | `MEMBERSHIP_STAFF_APP` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0193 | `MEMBERSHIP_STAFF_OUT` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0194 | `MEMBERSHIP_STAFF_PID` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0195 | `MEMBERSHIP_STAFF_SQL` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0196 | `MEMBERSHIP_STAFF_STATE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0197 | `MEMBERSHIP_STAFF_STATUS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0198 | `META_ACCESS_TOKEN` | Pending · `scripts/publish-flow.mjs` |
| ENV0199 | `META_APP_SECRET` | Pending · `supabase/functions/whatsapp-flow-endpoint/index.ts` |
| ENV0200 | `META_GRAPH_VERSION` | Pending · `scripts/publish-flow.mjs` |
| ENV0201 | `META_PHONE_NUMBER_ID` | Pending · `supabase/functions/waitlist-offers/index.ts` |
| ENV0202 | `META_WABA_ID` | Pending · `supabase/functions/whatsapp-admin/index.ts` |
| ENV0203 | `META_WEBHOOK_VERIFY_TOKEN` | Pending · `supabase/functions/whatsapp-webhook/index.ts` |
| ENV0204 | `MIGRATIONS` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0205 | `MIGRATIONS_BASE_REF` | Pending · `scripts/check-migrations.mjs` |
| ENV0206 | `MIGRATION_REF` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0207 | `MIGRATION_SOURCE_DIR` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0208 | `MODE` | Pending · `src/lib/buildFreshness.ts` |
| ENV0209 | `MODIFIED_FILES` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0210 | `NET_QUEUE_AFTER` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0211 | `NET_QUEUE_BEFORE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0212 | `NET_RESPONSE_AFTER` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0213 | `NET_RESPONSE_BEFORE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0214 | `NODE24_BIN` | Pending · `.claude/hooks/session-start.sh` |
| ENV0215 | `NODE_BIN` | Pending · `scripts/guard-supabase-hook.sh` |
| ENV0216 | `NVM_DIR` | Pending · `.claude/hooks/session-start.sh` |
| ENV0217 | `NVM_SH` | Pending · `.claude/hooks/session-start.sh` |
| ENV0218 | `OFFSITE_BACKUP_ENABLED` | Pending · `.github/workflows/database-backup.yml` |
| ENV0219 | `OFFSITE_S3_ACCESS_KEY_ID` | Pending · `.github/workflows/database-backup.yml` |
| ENV0220 | `OFFSITE_S3_BUCKET` | Pending · `.github/workflows/database-backup.yml` |
| ENV0221 | `OFFSITE_S3_ENDPOINT` | Pending · `.github/workflows/database-backup.yml` |
| ENV0222 | `OFFSITE_S3_SECRET_ACCESS_KEY` | Pending · `.github/workflows/database-backup.yml` |
| ENV0223 | `ORIGINAL_BOOKING` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0224 | `ORIGINAL_GROUP` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0225 | `ORIGINAL_LIVE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0226 | `OUT_DIR` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0227 | `OVERLAY_OUTCOME` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0228 | `PATH` | Pending · `.claude/hooks/guard-supabase-apply-migration.sh` |
| ENV0229 | `PAUSED_CRON_JOBS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0230 | `PGAPPNAME` | Pending · `scripts/verify-emergency-rebooking-concurrency.py` |
| ENV0231 | `PGCONNECT_TIMEOUT` | Pending · `scripts/verify-emergency-rebooking-concurrency.py` |
| ENV0232 | `PGDATABASE` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0233 | `PGHOST` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0234 | `PGHOSTADDR` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0235 | `PGOPTIONS` | Pending · `scripts/verify-emergency-rebooking-concurrency.py` |
| ENV0236 | `PGPASSWORD` | Pending · `scripts/apply-hosted-migrations.sh` |
| ENV0237 | `PGPORT` | Pending · `scripts/apply-hosted-migrations.sh` |
| ENV0238 | `PGSERVICE` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0239 | `PGSERVICEFILE` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0240 | `PGSYSCONFDIR` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0241 | `PGURL` | Pending · `scripts/generate-capacity-parity-cases.ts` |
| ENV0242 | `PGUSER` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0243 | `PG_IMAGE` | Pending · `.claude/hooks/session-start.sh` |
| ENV0244 | `PID_A` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0245 | `PID_B` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0246 | `PIPESTATUS` | Pending · `.github/workflows/backup-watchdog.yml` |
| ENV0247 | `PLAINTEXT_DIR` | Pending · `.github/workflows/database-backup.yml` |
| ENV0248 | `PLAYWRIGHT_BASE_URL` | Pending · `playwright.config.ts` |
| ENV0249 | `PLAYWRIGHT_BOOTPROBE_BASE_URL` | Pending · `playwright.bootprobe.config.ts` |
| ENV0250 | `PLAYWRIGHT_BOOTPROBE_PORT` | Pending · `playwright.bootprobe.config.ts` |
| ENV0251 | `PLAYWRIGHT_CHROMIUM_EXECUTABLE` | Pending · `playwright.bootprobe.config.ts` |
| ENV0252 | `PLAYWRIGHT_PORT` | Pending · `playwright.config.ts` |
| ENV0253 | `PLAYWRIGHT_PR_SMOKE` | Pending · `playwright.config.ts` |
| ENV0254 | `PLAYWRIGHT_SKIP_BUILD` | Pending · `playwright.config.ts` |
| ENV0255 | `POLL_ATTEMPTS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0256 | `POLL_INTERVAL` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0257 | `POSTCONDITION_SQL` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0258 | `PREFLIGHT_OUTCOME` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0259 | `PROBE_CASE` | Pending · `scripts/release/migration-security.test.mjs` |
| ENV0260 | `PROBE_PATH` | Pending · `scripts/generate-capacity-parity-cases.ts` |
| ENV0261 | `PROD` | Pending · `src/App.jsx` |
| ENV0262 | `PRODUCTION_PROJECT_REF` | Pending · `.github/workflows/database-backup.yml` |
| ENV0263 | `PRODUCTION_SUPABASE_ACCESS_TOKEN` | Pending · `.github/workflows/database-backup.yml` |
| ENV0264 | `PR_AUTHOR_TYPE` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0265 | `PR_HEAD_REPO` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0266 | `PR_NUMBER` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0267 | `PR_SMOKE_ALLOW_SKIPPED` | Pending · `scripts/assert-playwright-pr-smoke-results.mjs` |
| ENV0268 | `PSQL` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0269 | `PSQL_BIN` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0270 | `PW_CHROMIUM_PATH` | Pending · `scripts/check-icons.mjs` |
| ENV0271 | `RC_A` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0272 | `RC_B` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0273 | `REAPPLY_MIGRATIONS` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0274 | `RECEIPTS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0275 | `RELEASE_RESULT` | Pending · `.github/workflows/ci.yml` |
| ENV0276 | `RELEASE_SIGNING_IDENTITY` | Pending · `scripts/release/build-helper.sh` |
| ENV0277 | `RELEASE_TEAM_ID` | Pending · `scripts/release/build-helper.sh` |
| ENV0278 | `RELEASE_TEST_PG_BIN` | Pending · `scripts/release/database.test.mjs` |
| ENV0279 | `REPO_ROOT` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0280 | `RESEND_API_KEY` | Pending · `supabase/functions/_shared/email.ts` |
| ENV0281 | `RESTORED_TRIGGER_MODES` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0282 | `RPC_TIMEOUT_SECONDS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0283 | `RUNNER_TEMP` | Pending · `.github/workflows/backup-watchdog.yml` |
| ENV0284 | `RUN_ATTEMPT` | Pending · `.github/workflows/database-backup.yml` |
| ENV0285 | `RUN_DIR` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0286 | `RUN_TOKEN` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0287 | `SALON_ALERT_EMAIL` | Pending · `supabase/functions/notify-waitlist-joined/handler.ts` |
| ENV0288 | `SB_PREFIX` | Pending · `.claude/hooks/session-start.sh` |
| ENV0289 | `SCHEMA_DUMP_SCHEMAS` | Pending · `.github/workflows/database-backup.yml` |
| ENV0290 | `SCRIPT_DIR` | Pending · `.claude/hooks/guard-supabase-apply-migration.sh` |
| ENV0291 | `SECOND_APP` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0292 | `SECOND_OUT` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0293 | `SECOND_PID` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0294 | `SECOND_RESULT` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0295 | `SECOND_STATE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0296 | `SECOND_STATUS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0297 | `SEND_INTERNAL_SECRET` | Pending · `scripts/send-flow.mjs` |
| ENV0298 | `SENTRY_AUTH_TOKEN` | Pending · `.env.example` |
| ENV0299 | `SENTRY_DSN_EDGE` | Pending · `supabase/functions/_shared/captureFault.ts` |
| ENV0300 | `SENTRY_ENVIRONMENT` | Pending · `supabase/functions/_shared/captureFault.ts` |
| ENV0301 | `SENTRY_ORG` | Pending · `.env.example` |
| ENV0302 | `SENTRY_PROJECT` | Pending · `.env.example` |
| ENV0303 | `SENTRY_URL` | Pending · `vite.sentry.js` |
| ENV0304 | `SHARED_GUARD` | Pending · `scripts/guard-supabase-hook.sh` |
| ENV0305 | `SKIP_BUILDS` | Pending · `.github/workflows/ci.yml` |
| ENV0306 | `SLACK_ALERTS_DRY_RUN` | Pending · `supabase/functions/slack-alerts/index.ts` |
| ENV0307 | `SLACK_ALERTS_ENABLED` | Pending · `supabase/functions/slack-alerts/index.ts` |
| ENV0308 | `SLACK_ALERTS_TRIGGER_MODE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0309 | `SLACK_OPS_WEBHOOK` | Pending · `supabase/functions/slack-alerts/index.ts` |
| ENV0310 | `SLACK_SALON_TODAY_WEBHOOK` | Pending · `supabase/functions/slack-alerts/index.ts` |
| ENV0311 | `SOURCE_DATE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0312 | `SOURCE_SHA` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0313 | `SPECS` | Pending · `.github/workflows/ci.yml` |
| ENV0314 | `SQUARE_ACCESS_TOKEN` | Pending · `.github/workflows/staging-square-terminal.yml` |
| ENV0315 | `SQUARE_ENVIRONMENT` | Pending · `scripts/square-terminal-sandbox.mjs` |
| ENV0316 | `SQUARE_LOCATION_ID` | Pending · `supabase/functions/_shared/squareClient.ts` |
| ENV0317 | `SQUARE_SANDBOX_ACCESS_TOKEN` | Pending · `.github/workflows/staging-square-terminal.yml` |
| ENV0318 | `SQUARE_TERMINAL_DEVICE_ID` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| ENV0319 | `SQUARE_TERMINAL_ENABLED` | Pending · `.github/workflows/staging-square-terminal.yml` |
| ENV0320 | `SQUARE_WEBHOOK_NOTIFICATION_URL` | Pending · `supabase/functions/square-deposit-webhook/handler.ts` |
| ENV0321 | `SQUARE_WEBHOOK_SIGNATURE_KEY` | Pending · `supabase/functions/square-deposit-webhook/handler.ts` |
| ENV0322 | `STAFF_APNS_ENABLED` | Pending · `supabase/functions/notify-staff/handler.ts` |
| ENV0323 | `STAFF_PUSH_ENABLED` | Pending · `scripts/generate-vapid-keys.mjs` |
| ENV0324 | `STAFF_PUSH_TRIGGER_MODE` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0325 | `STAFF_RESCHEDULE_META_TEMPLATE_ID` | Pending · `supabase/functions/notify-booking-confirmed/index.ts` |
| ENV0326 | `STAFF_RESCHEDULE_NOTIFICATION_ROUTE` | Pending · `supabase/functions/notify-booking-confirmed/index.ts` |
| ENV0327 | `STAGING_PROJECT_REF` | Pending · `.github/workflows/database-backup.yml` |
| ENV0328 | `STAGING_STAFF_PASSWORD` | Pending · `ios/SmarterDog/LiveBookingDebug.swift` |
| ENV0329 | `STAGING_SUPABASE_ACCESS_TOKEN` | Pending · `.github/workflows/staging-apply-migrations.yml` |
| ENV0330 | `STAGING_TEST_EMAIL` | Pending · `ios/SmarterDog/LiveBookingDebug.swift` |
| ENV0331 | `STAGING_TEST_PASSWORD` | Pending · `ios/SmarterDog/LiveBookingDebug.swift` |
| ENV0332 | `STAGING_TOKEN` | Pending · `.github/workflows/staging-square-terminal.yml` |
| ENV0333 | `STORAGE_OUTCOME` | Pending · `.github/workflows/database-backup.yml` |
| ENV0334 | `STORED_IDS` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0335 | `SUPABASE_ACCESS_TOKEN` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0336 | `SUPABASE_ANON_KEY` | Pending · `supabase/functions/broadcast-message/index.ts` |
| ENV0337 | `SUPABASE_AUTOMATION_TOKEN` | Pending · `.github/workflows/check-advisors-drift.yml` |
| ENV0338 | `SUPABASE_BIN` | Pending · `scripts/postgres-concurrency-driver.sh` |
| ENV0339 | `SUPABASE_DB_PASSWORD` | Pending · `scripts/release/local-release.mjs` |
| ENV0340 | `SUPABASE_PROJECT_REF` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0341 | `SUPABASE_PUBLISHABLE_KEY` | Pending · `ci_scripts/ci_post_clone.sh` |
| ENV0342 | `SUPABASE_SERVICE_ROLE_KEY` | Pending · `scripts/seed-first-owner.mjs` |
| ENV0343 | `SUPABASE_URL` | Pending · `ci_scripts/ci_post_clone.sh` |
| ENV0344 | `SUPERVISOR` | Pending · `.claude/hooks/guard-supabase-apply-migration.sh` |
| ENV0345 | `TARGET` | Pending · `.github/workflows/staging-square-terminal.yml` |
| ENV0346 | `TARGET_DATE` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0347 | `TARGET_NAME` | Pending · `SmarterDog.xcodeproj/project.pbxproj` |
| ENV0348 | `TARGET_PROJECT_REF` | Pending · `scripts/apply-hosted-migrations.sh` |
| ENV0349 | `TMPDIR` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| ENV0350 | `TMP_ROOT` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| ENV0351 | `TOKEN` | Pending · `.github/workflows/verify-supabase-credential-isolation.yml` |
| ENV0352 | `TRIGGERING_ACTOR` | Pending · `.github/workflows/production-apply-migrations.yml` |
| ENV0353 | `TRUSTED_CONTACTS_PSQL_BIN` | Pending · `scripts/verify-trusted-contacts-concurrency.py` |
| ENV0354 | `TRUSTED_SHA` | Pending · `.github/workflows/check-migrations-applied.yml` |
| ENV0355 | `TURNSTILE_SITE_KEY` | Pending · `ios/Config/Config.xcconfig` |
| ENV0356 | `TWILIO_ACCOUNT_SID` | Pending · `supabase/functions/_shared/twilio.ts` |
| ENV0357 | `TWILIO_API_KEY` | Pending · `supabase/functions/_shared/twilio.ts` |
| ENV0358 | `TWILIO_API_SECRET` | Pending · `supabase/functions/_shared/twilio.ts` |
| ENV0359 | `TWILIO_AUTH_TOKEN` | Pending · `supabase/functions/_shared/twilio.ts` |
| ENV0360 | `TWILIO_MESSAGING_SERVICE_SID` | Pending · `supabase/functions/_shared/twilio.ts` |
| ENV0361 | `TWILIO_SMS_FROM` | Pending · `supabase/functions/_shared/twilio.ts` |
| ENV0362 | `TWILIO_STATUS_CALLBACK_URL` | Pending · `supabase/functions/_shared/twilio.ts` |
| ENV0363 | `TWILIO_WHATSAPP_FROM` | Pending · `supabase/functions/_shared/twilio.ts` |
| ENV0364 | `TZ` | Pending · `src/components/modals/WaitlistModal.component.test.jsx` |
| ENV0365 | `UPDATE_IOS_CAPACITY_FIXTURES` | Pending · `src/engine/capacityParityFixtures.ios.test.ts` |
| ENV0366 | `UPDATE_IOS_SERVICE_PRICES` | Pending · `src/security/iosBookingServices.test.ts` |
| ENV0367 | `UPDATE_IOS_STAFF_DAY_FIXTURES` | Pending · `src/engine/staffDayParity.ios.test.ts` |
| ENV0368 | `USER_A` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0369 | `USER_B` | Pending · `scripts/verify-mcp-concurrency.sh` |
| ENV0370 | `VAPID_PRIVATE_KEY` | Pending · `supabase/functions/notify-staff/handler.ts` |
| ENV0371 | `VAPID_PUBLIC_KEY` | Pending · `supabase/functions/notify-staff/handler.ts` |
| ENV0372 | `VAPID_SUBJECT` | Pending · `supabase/functions/notify-staff/handler.ts` |
| ENV0373 | `VERCEL_DEPLOYMENT_ID` | Pending · `vite.config.js` |
| ENV0374 | `VERCEL_ENV` | Pending · `mcp/booking.ts` |
| ENV0375 | `VERCEL_GIT_COMMIT_SHA` | Pending · `vite.config.js` |
| ENV0376 | `VERIFICATION_STATUS` | Pending · `scripts/release/migration-check.mjs` |
| ENV0377 | `VITE_APP_INBOX_ENABLED` | Pending · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx` |
| ENV0378 | `VITE_BUILD_ID` | Pending · `src/lib/buildFreshness.ts` |
| ENV0379 | `VITE_E2E_BOOKING_POLICY_RPC` | Pending · `playwright.config.ts` |
| ENV0380 | `VITE_E2E_PENDING_SIGNUPS` | Pending · `playwright.config.ts` |
| ENV0381 | `VITE_EMAILJS_PUBLIC_KEY` | Pending · `website/.env.example` |
| ENV0382 | `VITE_EMAILJS_SERVICE_ID` | Pending · `website/.env.example` |
| ENV0383 | `VITE_EMAILJS_TEMPLATE_ID` | Pending · `website/.env.example` |
| ENV0384 | `VITE_EMERGENCY_REBOOKING_ENABLED` | Pending · `src/lib/emergencyRebookingFlag.ts` |
| ENV0385 | `VITE_FORCE_OFFLINE` | Pending · `mcp/booking.ts` |
| ENV0386 | `VITE_GA_MEASUREMENT_ID` | Pending · `website/src/utils/analytics.js` |
| ENV0387 | `VITE_POSTHOG_HOST` | Pending · `src/lib/analytics.ts` |
| ENV0388 | `VITE_POSTHOG_KEY` | Pending · `playwright.customer.config.ts` |
| ENV0389 | `VITE_SENTRY_DSN` | Pending · `playwright.customer.config.ts` |
| ENV0390 | `VITE_SENTRY_ENVIRONMENT` | Pending · `src/lib/sentry.js` |
| ENV0391 | `VITE_SENTRY_RELEASE` | Pending · `src/lib/sentry.js` |
| ENV0392 | `VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED` | Pending · `src/supabase/staffRescheduleNotification.ts` |
| ENV0393 | `VITE_STAFF_SAMPLE_PREVIEW` | Pending · `src/App.jsx` |
| ENV0394 | `VITE_SUPABASE_ANON_KEY` | Pending · `mcp/booking.ts` |
| ENV0395 | `VITE_SUPABASE_PUBLISHABLE_KEY` | Pending · `.github/workflows/website.yml` |
| ENV0396 | `VITE_SUPABASE_URL` | Pending · `.github/workflows/website.yml` |
| ENV0397 | `VITE_TURNSTILE_SITE_KEY` | Pending · `playwright.customer.config.ts` |
| ENV0398 | `VITE_VAPID_PUBLIC_KEY` | Pending · `scripts/generate-vapid-keys.mjs` |
| ENV0399 | `WAITLIST_OFFERS_ENABLED` | Pending · `supabase/functions/waitlist-offers/index.ts` |
| ENV0400 | `WAITLIST_WHATSAPP_TEMPLATE` | Pending · `supabase/functions/waitlist-offers/index.ts` |
| ENV0401 | `WEBHOOK_SECRET` | Pending · `supabase/functions/_shared/aiCreditAlert.ts` |
| ENV0402 | `WEBSITE_PUBLISHER_ENABLED` | Pending · `src/security/websiteWorkflowIsolation.test.ts` |
| ENV0403 | `WHATSAPP_BOOKING_FLOW_ID` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| ENV0404 | `WHATSAPP_BOOK_ENTRY_ENABLED` | Pending · `scripts/whatsapp-eval/capture.ts` |
| ENV0405 | `WHATSAPP_MANAGE_BOOKING_ENABLED` | Pending · `scripts/whatsapp-eval/capture.ts` |
| ENV0406 | `WHATSAPP_SEND_URL` | Pending · `scripts/send-flow.mjs` |
| ENV0407 | `WORKTREE_STATE` | Pending · `scripts/verify-capacity-concurrency.sh` |
| ENV0408 | `WORK_DIR` | Pending · `scripts/verify-square-terminal-concurrency.sh` |

## EXPORT

| ID | Name or binding | Location |
|---|---|---|
| EXPORT0001 | `api/mcp/customer.ts / default` | Pending · `api/mcp/customer.ts` |
| EXPORT0002 | `api/mcp/staff.ts / default` | Pending · `api/mcp/staff.ts` |
| EXPORT0003 | `api/oauth-consent.ts / default` | Pending · `api/oauth-consent.ts` |
| EXPORT0004 | `api/oauth-protected-resource.ts / default` | Pending · `api/oauth-protected-resource.ts` |
| EXPORT0005 | `mcp/availability.ts / buildAddonCatalogue` | Pending · `mcp/availability.ts` |
| EXPORT0006 | `mcp/availability.ts / computeAvailableDropOffs` | Pending · `mcp/availability.ts` |
| EXPORT0007 | `mcp/availability.ts / computeCanonicalActionHash` | Pending · `mcp/availability.ts` |
| EXPORT0008 | `mcp/availability.ts / computeDepositSummary` | Pending · `mcp/availability.ts` |
| EXPORT0009 | `mcp/availability.ts / dogBookingBlockReason` | Pending · `mcp/availability.ts` |
| EXPORT0010 | `mcp/availability.ts / eligibleServicesForDog` | Pending · `mcp/availability.ts` |
| EXPORT0011 | `mcp/availability.ts / isConfirmedDogSize` | Pending · `mcp/availability.ts` |
| EXPORT0012 | `mcp/availability.ts / londonTodayIso` | Pending · `mcp/availability.ts` |
| EXPORT0013 | `mcp/booking.ts / bookingHandler` | Pending · `mcp/booking.ts` |
| EXPORT0014 | `mcp/consentPage.ts / consentPageHandler` | Pending · `mcp/consentPage.ts` |
| EXPORT0015 | `mcp/consentPage.ts / renderConsentPage` | Pending · `mcp/consentPage.ts` |
| EXPORT0016 | `mcp/customerTools.ts / registerCustomerAuthenticatedTools` | Pending · `mcp/customerTools.ts` |
| EXPORT0017 | `mcp/oauth.ts / buildProtectedResourceMetadata` | Pending · `mcp/oauth.ts` |
| EXPORT0018 | `mcp/oauth.ts / buildWwwAuthenticateHeader` | Pending · `mcp/oauth.ts` |
| EXPORT0019 | `mcp/oauth.ts / clearJwksCache` | Pending · `mcp/oauth.ts` |
| EXPORT0020 | `mcp/oauth.ts / protectedResourceHandler` | Pending · `mcp/oauth.ts` |
| EXPORT0021 | `mcp/oauth.ts / resolvePublicOrigin` | Pending · `mcp/oauth.ts` |
| EXPORT0022 | `mcp/oauth.ts / resolveSupabaseConfig` | Pending · `mcp/oauth.ts` |
| EXPORT0023 | `mcp/oauth.ts / verifyOAuthBearerToken` | Pending · `mcp/oauth.ts` |
| EXPORT0024 | `mcp/widget.ts / registerBookingWidget` | Pending · `mcp/widget.ts` |
| EXPORT0025 | `mcp/widget.ts / renderBookingWidgetHtml` | Pending · `mcp/widget.ts` |
| EXPORT0026 | `scripts/lib/combined-output.mjs / disallowsEverything` | Pending · `scripts/lib/combined-output.mjs` |
| EXPORT0027 | `scripts/lib/combined-output.mjs / findCollisions` | Pending · `scripts/lib/combined-output.mjs` |
| EXPORT0028 | `scripts/lib/combined-output.mjs / mergeRobots` | Pending · `scripts/lib/combined-output.mjs` |
| EXPORT0029 | `scripts/lib/load-env-local.mjs / loadEnvLocal` | Pending · `scripts/lib/load-env-local.mjs` |
| EXPORT0030 | `scripts/lib/png-compare.mjs / comparePixels` | Pending · `scripts/lib/png-compare.mjs` |
| EXPORT0031 | `scripts/lib/png-compare.mjs / decodePng` | Pending · `scripts/lib/png-compare.mjs` |
| EXPORT0032 | `scripts/lib/preview-guard.mjs / combinedBuildEnvironment` | Pending · `scripts/lib/preview-guard.mjs` |
| EXPORT0033 | `scripts/lib/preview-guard.mjs / isHostedSamplePreview` | Pending · `scripts/lib/preview-guard.mjs` |
| EXPORT0034 | `scripts/lib/preview-guard.mjs / previewDataGuard` | Pending · `scripts/lib/preview-guard.mjs` |
| EXPORT0035 | `src/App.jsx / default` | Pending · `src/App.jsx` |
| EXPORT0036 | `src/CustomerApp.jsx / default` | Pending · `src/CustomerApp.jsx` |
| EXPORT0037 | `src/components/CustomerUnavailablePage.jsx / CustomerUnavailablePage` | Pending · `src/components/CustomerUnavailablePage.jsx` |
| EXPORT0038 | `src/components/StaffCare.jsx / CareList` | Pending · `src/components/StaffCare.jsx` |
| EXPORT0039 | `src/components/StaffCare.jsx / StaffCare` | Pending · `src/components/StaffCare.jsx` |
| EXPORT0040 | `src/components/StaffMisconfiguredPage.jsx / StaffMisconfiguredPage` | Pending · `src/components/StaffMisconfiguredPage.jsx` |
| EXPORT0041 | `src/components/StaffSearch.tsx / StaffSearch` | Pending · `src/components/StaffSearch.tsx` |
| EXPORT0042 | `src/components/auth/CustomerLoginPage.jsx / CustomerLoginPage` | Pending · `src/components/auth/CustomerLoginPage.jsx` |
| EXPORT0043 | `src/components/auth/DogSilhouetteScatter.jsx / DogSilhouetteScatter` | Pending · `src/components/auth/DogSilhouetteScatter.jsx` |
| EXPORT0044 | `src/components/auth/LoginPage.jsx / LoginPage` | Pending · `src/components/auth/LoginPage.jsx` |
| EXPORT0045 | `src/components/auth/ResetPasswordPage.jsx / ResetPasswordPage` | Pending · `src/components/auth/ResetPasswordPage.jsx` |
| EXPORT0046 | `src/components/auth/routeGuards.js / getCustomerAuthRouteState` | Pending · `src/components/auth/routeGuards.js` |
| EXPORT0047 | `src/components/auth/routeGuards.js / getSafeRedirectPath` | Pending · `src/components/auth/routeGuards.js` |
| EXPORT0048 | `src/components/auth/routeGuards.js / getStaffAuthRouteState` | Pending · `src/components/auth/routeGuards.js` |
| EXPORT0049 | `src/components/booking/BlockedSeatCell.jsx / BlockedSeatCell` | Pending · `src/components/booking/BlockedSeatCell.jsx` |
| EXPORT0050 | `src/components/booking/BookingCardNew.jsx / BookingCardNew` | Pending · `src/components/booking/BookingCardNew.jsx` |
| EXPORT0051 | `src/components/booking/CapacityOverrideDialog.jsx / CapacityOverrideDialog` | Pending · `src/components/booking/CapacityOverrideDialog.jsx` |
| EXPORT0052 | `src/components/booking/ClosureCard.jsx / ClosureCard` | Pending · `src/components/booking/ClosureCard.jsx` |
| EXPORT0053 | `src/components/booking/GhostSeat.jsx / GhostSeat` | Pending · `src/components/booking/GhostSeat.jsx` |
| EXPORT0054 | `src/components/booking/NeedsAttentionFrame.jsx / NeedsAttentionFrame` | Pending · `src/components/booking/NeedsAttentionFrame.jsx` |
| EXPORT0055 | `src/components/booking/RearrangeFrame.jsx / RearrangeFrame` | Pending · `src/components/booking/RearrangeFrame.jsx` |
| EXPORT0056 | `src/components/booking/SlotGrid.jsx / SlotGrid` | Pending · `src/components/booking/SlotGrid.jsx` |
| EXPORT0057 | `src/components/booking/SlotRowMenu.jsx / SlotRowMenu` | Pending · `src/components/booking/SlotRowMenu.jsx` |
| EXPORT0058 | `src/components/booking/SlotRowMenu.jsx / computePlacement` | Pending · `src/components/booking/SlotRowMenu.jsx` |
| EXPORT0059 | `src/components/customer/AddToCalendarButton.tsx / AddToCalendarButton` | Pending · `src/components/customer/AddToCalendarButton.tsx` |
| EXPORT0060 | `src/components/customer/AppointmentsSection.jsx / AppointmentsSection` | Pending · `src/components/customer/AppointmentsSection.jsx` |
| EXPORT0061 | `src/components/customer/BookingCard.jsx / BookingCard` | Pending · `src/components/customer/BookingCard.jsx` |
| EXPORT0062 | `src/components/customer/CalendarSubscribeModal.tsx / CalendarSubscribeModal` | Pending · `src/components/customer/CalendarSubscribeModal.tsx` |
| EXPORT0063 | `src/components/customer/CustomerDashboard.jsx / CustomerDashboard` | Pending · `src/components/customer/CustomerDashboard.jsx` |
| EXPORT0064 | `src/components/customer/DepositHoldInstructions.tsx / DepositHoldInstructions` | Pending · `src/components/customer/DepositHoldInstructions.tsx` |
| EXPORT0065 | `src/components/customer/DepositHoldInstructions.tsx / DepositNotices` | Pending · `src/components/customer/DepositHoldInstructions.tsx` |
| EXPORT0066 | `src/components/customer/DogsSection.jsx / DogsSection` | Pending · `src/components/customer/DogsSection.jsx` |
| EXPORT0067 | `src/components/customer/MyDetailsCard.jsx / MyDetailsCard` | Pending · `src/components/customer/MyDetailsCard.jsx` |
| EXPORT0068 | `src/components/customer/TrustedHumansSection.jsx / TrustedHumansSection` | Pending · `src/components/customer/TrustedHumansSection.jsx` |
| EXPORT0069 | `src/components/customer/booking/AddDogInline.tsx / AddDogInline` | Pending · `src/components/customer/booking/AddDogInline.tsx` |
| EXPORT0070 | `src/components/customer/booking/BookedScreen.tsx / BookedScreen` | Pending · `src/components/customer/booking/BookedScreen.tsx` |
| EXPORT0071 | `src/components/customer/booking/BookingConfirmation.tsx / BookingConfirmation` | Pending · `src/components/customer/booking/BookingConfirmation.tsx` |
| EXPORT0072 | `src/components/customer/booking/BookingRecovery.tsx / BookingRecovery` | Pending · `src/components/customer/booking/BookingRecovery.tsx` |
| EXPORT0073 | `src/components/customer/booking/BookingSummarySidebar.tsx / BookingSummarySidebar` | Pending · `src/components/customer/booking/BookingSummarySidebar.tsx` |
| EXPORT0074 | `src/components/customer/booking/BookingTerminalScreen.tsx / BookingTerminalScreen` | Pending · `src/components/customer/booking/BookingTerminalScreen.tsx` |
| EXPORT0075 | `src/components/customer/booking/BookingWizard.tsx / BookingWizard` | Pending · `src/components/customer/booking/BookingWizard.tsx` |
| EXPORT0076 | `src/components/customer/booking/CustomerWaitlist.tsx / CustomerWaitlist` | Pending · `src/components/customer/booking/CustomerWaitlist.tsx` |
| EXPORT0077 | `src/components/customer/booking/CustomerWaitlist.tsx / WaitlistDialog` | Pending · `src/components/customer/booking/CustomerWaitlist.tsx` |
| EXPORT0078 | `src/components/customer/booking/DateSelection.tsx / DateSelection` | Pending · `src/components/customer/booking/DateSelection.tsx` |
| EXPORT0079 | `src/components/customer/booking/DateSelection.tsx / isContinueDisabled` | Pending · `src/components/customer/booking/DateSelection.tsx` |
| EXPORT0080 | `src/components/customer/booking/DogSelection.tsx / DogSelection` | Pending · `src/components/customer/booking/DogSelection.tsx` |
| EXPORT0081 | `src/components/customer/booking/MobileBookingEstimate.tsx / MobileBookingEstimate` | Pending · `src/components/customer/booking/MobileBookingEstimate.tsx` |
| EXPORT0082 | `src/components/customer/booking/NoticeScreens.tsx / InvalidRescheduleScreen` | Pending · `src/components/customer/booking/NoticeScreens.tsx` |
| EXPORT0083 | `src/components/customer/booking/NoticeScreens.tsx / RequestSentScreen` | Pending · `src/components/customer/booking/NoticeScreens.tsx` |
| EXPORT0084 | `src/components/customer/booking/NoticeScreens.tsx / WaitlistScreen` | Pending · `src/components/customer/booking/NoticeScreens.tsx` |
| EXPORT0085 | `src/components/customer/booking/RepeatBookingNotice.tsx / RepeatBookingNotice` | Pending · `src/components/customer/booking/RepeatBookingNotice.tsx` |
| EXPORT0086 | `src/components/customer/booking/SavedBookingReceipt.tsx / SavedBookingReceipt` | Pending · `src/components/customer/booking/SavedBookingReceipt.tsx` |
| EXPORT0087 | `src/components/customer/booking/ServiceSelection.tsx / ServiceSelection` | Pending · `src/components/customer/booking/ServiceSelection.tsx` |
| EXPORT0088 | `src/components/customer/booking/SlotSelection.tsx / SlotSelection` | Pending · `src/components/customer/booking/SlotSelection.tsx` |
| EXPORT0089 | `src/components/customer/booking/SuccessShell.tsx / BackToDashboardButton` | Pending · `src/components/customer/booking/SuccessShell.tsx` |
| EXPORT0090 | `src/components/customer/booking/SuccessShell.tsx / SuccessShell` | Pending · `src/components/customer/booking/SuccessShell.tsx` |
| EXPORT0091 | `src/components/customer/booking/TerminalNotice.tsx / TerminalNotice` | Pending · `src/components/customer/booking/TerminalNotice.tsx` |
| EXPORT0092 | `src/components/customer/booking/WizardTick.tsx / WizardTick` | Pending · `src/components/customer/booking/WizardTick.tsx` |
| EXPORT0093 | `src/components/customer/booking/formatSlot.ts / formatSlot` | Pending · `src/components/customer/booking/formatSlot.ts` |
| EXPORT0094 | `src/components/customer/dashboardConstants.js / cardAnim` | Pending · `src/components/customer/dashboardConstants.js` |
| EXPORT0095 | `src/components/customer/dashboardConstants.js / formatDate` | Pending · `src/components/customer/dashboardConstants.js` |
| EXPORT0096 | `src/components/customer/dashboardConstants.js / formatSlot` | Pending · `src/components/customer/dashboardConstants.js` |
| EXPORT0097 | `src/components/customer/groupUpcomingBookings.ts / groupUpcomingBookings` | Pending · `src/components/customer/groupUpcomingBookings.ts` |
| EXPORT0098 | `src/components/customer/onboarding/AddressPicker.jsx / AddressPicker` | Pending · `src/components/customer/onboarding/AddressPicker.jsx` |
| EXPORT0099 | `src/components/customer/onboarding/JoinThePackOnboarding.jsx / JoinThePackOnboarding` | Pending · `src/components/customer/onboarding/JoinThePackOnboarding.jsx` |
| EXPORT0100 | `src/components/customer/onboarding/JoinThePackWelcome.jsx / JoinThePackWelcome` | Pending · `src/components/customer/onboarding/JoinThePackWelcome.jsx` |
| EXPORT0101 | `src/components/customer/onboarding/PendingApprovalGate.jsx / PendingApprovalGate` | Pending · `src/components/customer/onboarding/PendingApprovalGate.jsx` |
| EXPORT0102 | `src/components/customer/onboarding/ProfileGate.jsx / ProfileGate` | Pending · `src/components/customer/onboarding/ProfileGate.jsx` |
| EXPORT0103 | `src/components/customer/onboarding/SetPasswordGate.jsx / SetPasswordGate` | Pending · `src/components/customer/onboarding/SetPasswordGate.jsx` |
| EXPORT0104 | `src/components/customer/rebook/EmergencyRebookPage.jsx / EmergencyRebookPage` | Pending · `src/components/customer/rebook/EmergencyRebookPage.jsx` |
| EXPORT0105 | `src/components/dashboard/AgentFailuresCard.jsx / AgentFailuresCard` | Pending · `src/components/dashboard/AgentFailuresCard.jsx` |
| EXPORT0106 | `src/components/dashboard/BookingGridControls.jsx / BookingGridControls` | Pending · `src/components/dashboard/BookingGridControls.jsx` |
| EXPORT0107 | `src/components/dashboard/BookingHistoryCard.jsx / BookingHistoryCard` | Pending · `src/components/dashboard/BookingHistoryCard.jsx` |
| EXPORT0108 | `src/components/dashboard/BookingMainPanel.jsx / BookingMainPanel` | Pending · `src/components/dashboard/BookingMainPanel.jsx` |
| EXPORT0109 | `src/components/dashboard/CapacityCard.jsx / CapacityCard` | Pending · `src/components/dashboard/CapacityCard.jsx` |
| EXPORT0110 | `src/components/dashboard/DashboardShell.jsx / DashboardShell` | Pending · `src/components/dashboard/DashboardShell.jsx` |
| EXPORT0111 | `src/components/dashboard/DaySettingsDrawer.jsx / DaySettingsDrawer` | Pending · `src/components/dashboard/DaySettingsDrawer.jsx` |
| EXPORT0112 | `src/components/dashboard/DeliveryFailuresCard.jsx / DeliveryFailuresCard` | Pending · `src/components/dashboard/DeliveryFailuresCard.jsx` |
| EXPORT0113 | `src/components/dashboard/EmptyDayPanel.jsx / EmptyDayPanel` | Pending · `src/components/dashboard/EmptyDayPanel.jsx` |
| EXPORT0114 | `src/components/dashboard/LeftSidebar.jsx / LeftSidebar` | Pending · `src/components/dashboard/LeftSidebar.jsx` |
| EXPORT0115 | `src/components/dashboard/MiniCalendarCard.jsx / MiniCalendarCard` | Pending · `src/components/dashboard/MiniCalendarCard.jsx` |
| EXPORT0116 | `src/components/dashboard/OverviewDrawer.jsx / OverviewDrawer` | Pending · `src/components/dashboard/OverviewDrawer.jsx` |
| EXPORT0117 | `src/components/dashboard/RightRailCalmRow.jsx / RightRailCalmRow` | Pending · `src/components/dashboard/RightRailCalmRow.jsx` |
| EXPORT0118 | `src/components/dashboard/RightRailCard.jsx / RightRailCard` | Pending · `src/components/dashboard/RightRailCard.jsx` |
| EXPORT0119 | `src/components/dashboard/RightWorkflowSidebar.jsx / RightWorkflowSidebar` | Pending · `src/components/dashboard/RightWorkflowSidebar.jsx` |
| EXPORT0120 | `src/components/dashboard/SidebarCard.jsx / SidebarCard` | Pending · `src/components/dashboard/SidebarCard.jsx` |
| EXPORT0121 | `src/components/dashboard/SidebarCard.jsx / SidebarGroup` | Pending · `src/components/dashboard/SidebarCard.jsx` |
| EXPORT0122 | `src/components/dashboard/StaffRescheduleReviews.tsx / StaffRescheduleReviews` | Pending · `src/components/dashboard/StaffRescheduleReviews.tsx` |
| EXPORT0123 | `src/components/dashboard/TodoListCard.jsx / TodoListCard` | Pending · `src/components/dashboard/TodoListCard.jsx` |
| EXPORT0124 | `src/components/dashboard/TomorrowRemindersCard.jsx / TomorrowRemindersCard` | Pending · `src/components/dashboard/TomorrowRemindersCard.jsx` |
| EXPORT0125 | `src/components/dashboard/UtilityTabs.jsx / UtilityTabs` | Pending · `src/components/dashboard/UtilityTabs.jsx` |
| EXPORT0126 | `src/components/dashboard/WaitlistCard.jsx / WaitlistCard` | Pending · `src/components/dashboard/WaitlistCard.jsx` |
| EXPORT0127 | `src/components/dashboard/WeekOverviewCard.jsx / WeekOverviewCard` | Pending · `src/components/dashboard/WeekOverviewCard.jsx` |
| EXPORT0128 | `src/components/dashboard/WeeklyRevenueCard.jsx / WeeklyRevenueCard` | Pending · `src/components/dashboard/WeeklyRevenueCard.jsx` |
| EXPORT0129 | `src/components/dashboard/WhatsAppInboxCard.jsx / WhatsAppInboxCard` | Pending · `src/components/dashboard/WhatsAppInboxCard.jsx` |
| EXPORT0130 | `src/components/dashboard/WorkflowStatusStrip.jsx / WorkflowStatusStrip` | Pending · `src/components/dashboard/WorkflowStatusStrip.jsx` |
| EXPORT0131 | `src/components/dashboard/tone/inbox.ts / resolveInboxTone` | Pending · `src/components/dashboard/tone/inbox.ts` |
| EXPORT0132 | `src/components/dashboard/tone/reminders.ts / resolveRemindersTone` | Pending · `src/components/dashboard/tone/reminders.ts` |
| EXPORT0133 | `src/components/dashboard/tone/todos.ts / resolveTodosTone` | Pending · `src/components/dashboard/tone/todos.ts` |
| EXPORT0134 | `src/components/dashboard/tone/waitlist.ts / resolveWaitlistTone` | Pending · `src/components/dashboard/tone/waitlist.ts` |
| EXPORT0135 | `src/components/decor/index.jsx / DogSilhouette` | Pending · `src/components/decor/index.jsx` |
| EXPORT0136 | `src/components/decor/index.jsx / FloatingDecor` | Pending · `src/components/decor/index.jsx` |
| EXPORT0137 | `src/components/dev/BookingWizardShellPreview.jsx / BookingWizardShellPreview` | Pending · `src/components/dev/BookingWizardShellPreview.jsx` |
| EXPORT0138 | `src/components/dev/ComposePreview.jsx / ComposePreview` | Pending · `src/components/dev/ComposePreview.jsx` |
| EXPORT0139 | `src/components/dev/CustomerDashboardCardsPreview.jsx / CustomerDashboardCardsPreview` | Pending · `src/components/dev/CustomerDashboardCardsPreview.jsx` |
| EXPORT0140 | `src/components/dev/DevConnectionBanner.jsx / DevConnectionBanner` | Pending · `src/components/dev/DevConnectionBanner.jsx` |
| EXPORT0141 | `src/components/dev/NewClientPreview.jsx / NewClientPreview` | Pending · `src/components/dev/NewClientPreview.jsx` |
| EXPORT0142 | `src/components/dev/RightRailPreview.jsx / RightRailPreview` | Pending · `src/components/dev/RightRailPreview.jsx` |
| EXPORT0143 | `src/components/dev/UiKitchenSink.jsx / UiKitchenSink` | Pending · `src/components/dev/UiKitchenSink.jsx` |
| EXPORT0144 | `src/components/emergency/EmergencyClosureDashboardStage.jsx / EmergencyClosureDashboardStage` | Pending · `src/components/emergency/EmergencyClosureDashboardStage.jsx` |
| EXPORT0145 | `src/components/emergency/EmergencyClosureSetupStages.jsx / EmergencyClosureSetupStages` | Pending · `src/components/emergency/EmergencyClosureSetupStages.jsx` |
| EXPORT0146 | `src/components/emergency/EmergencyRebookingModal.jsx / EmergencyRebookingModal` | Pending · `src/components/emergency/EmergencyRebookingModal.jsx` |
| EXPORT0147 | `src/components/icons/index.jsx / IconBlock` | Pending · `src/components/icons/index.jsx` |
| EXPORT0148 | `src/components/icons/index.jsx / IconCamera` | Pending · `src/components/icons/index.jsx` |
| EXPORT0149 | `src/components/icons/index.jsx / IconEdit` | Pending · `src/components/icons/index.jsx` |
| EXPORT0150 | `src/components/icons/index.jsx / IconGallery` | Pending · `src/components/icons/index.jsx` |
| EXPORT0151 | `src/components/icons/index.jsx / IconMessage` | Pending · `src/components/icons/index.jsx` |
| EXPORT0152 | `src/components/icons/index.jsx / IconReopen` | Pending · `src/components/icons/index.jsx` |
| EXPORT0153 | `src/components/icons/index.jsx / IconSearch` | Pending · `src/components/icons/index.jsx` |
| EXPORT0154 | `src/components/icons/index.jsx / IconTick` | Pending · `src/components/icons/index.jsx` |
| EXPORT0155 | `src/components/layout/AppContextRow.jsx / AppContextRow` | Pending · `src/components/layout/AppContextRow.jsx` |
| EXPORT0156 | `src/components/layout/AppToolbar.jsx / AppToolbar` | Pending · `src/components/layout/AppToolbar.jsx` |
| EXPORT0157 | `src/components/layout/CalendarTabs.jsx / CalendarTabs` | Pending · `src/components/layout/CalendarTabs.jsx` |
| EXPORT0158 | `src/components/layout/ClosedDayView.jsx / ClosedDayView` | Pending · `src/components/layout/ClosedDayView.jsx` |
| EXPORT0159 | `src/components/layout/DayTab.jsx / DayTab` | Pending · `src/components/layout/DayTab.jsx` |
| EXPORT0160 | `src/components/layout/DayTab.jsx / WaitlistCountBadge` | Pending · `src/components/layout/DayTab.jsx` |
| EXPORT0161 | `src/components/layout/DayTab.jsx / dayCircleStyle` | Pending · `src/components/layout/DayTab.jsx` |
| EXPORT0162 | `src/components/layout/DayTab.jsx / startOfDay` | Pending · `src/components/layout/DayTab.jsx` |
| EXPORT0163 | `src/components/layout/MobileNavStrip.jsx / MobileNavStrip` | Pending · `src/components/layout/MobileNavStrip.jsx` |
| EXPORT0164 | `src/components/layout/MobileNavStrip.jsx / PrimaryNavigation` | Pending · `src/components/layout/MobileNavStrip.jsx` |
| EXPORT0165 | `src/components/layout/StaffModals.jsx / StaffModals` | Pending · `src/components/layout/StaffModals.jsx` |
| EXPORT0166 | `src/components/layout/StaffRoutes.jsx / StaffRoutes` | Pending · `src/components/layout/StaffRoutes.jsx` |
| EXPORT0167 | `src/components/layout/WeekCalendarView.jsx / WeekCalendarView` | Pending · `src/components/layout/WeekCalendarView.jsx` |
| EXPORT0168 | `src/components/layout/navConfig.jsx / navLabelFor` | Pending · `src/components/layout/navConfig.jsx` |
| EXPORT0169 | `src/components/layout/navConfig.jsx / navTargetFor` | Pending · `src/components/layout/navConfig.jsx` |
| EXPORT0170 | `src/components/layout/navConfig.jsx / sectionKeyFor` | Pending · `src/components/layout/navConfig.jsx` |
| EXPORT0171 | `src/components/layout/navConfig.jsx / sectionScrollsInShell` | Pending · `src/components/layout/navConfig.jsx` |
| EXPORT0172 | `src/components/layout/navConfig.jsx / sectionSurfaceClass` | Pending · `src/components/layout/navConfig.jsx` |
| EXPORT0173 | `src/components/layout/navConfig.jsx / sectionTitleFor` | Pending · `src/components/layout/navConfig.jsx` |
| EXPORT0174 | `src/components/modals/AddDogModal.jsx / AddDogModal` | Pending · `src/components/modals/AddDogModal.jsx` |
| EXPORT0175 | `src/components/modals/AddHumanModal.jsx / AddHumanModal` | Pending · `src/components/modals/AddHumanModal.jsx` |
| EXPORT0176 | `src/components/modals/BookingDetailModal.jsx / BookingDetailModal` | Pending · `src/components/modals/BookingDetailModal.jsx` |
| EXPORT0177 | `src/components/modals/ChainBookingModal.jsx / ChainBookingModal` | Pending · `src/components/modals/ChainBookingModal.jsx` |
| EXPORT0178 | `src/components/modals/CloseTimesDialog.jsx / CloseTimesDialog` | Pending · `src/components/modals/CloseTimesDialog.jsx` |
| EXPORT0179 | `src/components/modals/ConfirmDeleteModal.jsx / ConfirmDeleteModal` | Pending · `src/components/modals/ConfirmDeleteModal.jsx` |
| EXPORT0180 | `src/components/modals/ConfirmDialog.jsx / ConfirmDialog` | Pending · `src/components/modals/ConfirmDialog.jsx` |
| EXPORT0181 | `src/components/modals/DatePickerModal.jsx / DatePickerModal` | Pending · `src/components/modals/DatePickerModal.jsx` |
| EXPORT0182 | `src/components/modals/DogCardModal.jsx / DogCardModal` | Pending · `src/components/modals/DogCardModal.jsx` |
| EXPORT0183 | `src/components/modals/FreedSpaceWaitlistPrompt.jsx / FreedSpaceWaitlistPrompt` | Pending · `src/components/modals/FreedSpaceWaitlistPrompt.jsx` |
| EXPORT0184 | `src/components/modals/HumanCardModal.jsx / HumanCardModal` | Pending · `src/components/modals/HumanCardModal.jsx` |
| EXPORT0185 | `src/components/modals/NewBookingModal.jsx / NewBookingModal` | Pending · `src/components/modals/NewBookingModal.jsx` |
| EXPORT0186 | `src/components/modals/PhotoGalleryModal.jsx / PhotoGalleryModal` | Pending · `src/components/modals/PhotoGalleryModal.jsx` |
| EXPORT0187 | `src/components/modals/PhotoLightbox.jsx / PhotoLightbox` | Pending · `src/components/modals/PhotoLightbox.jsx` |
| EXPORT0188 | `src/components/modals/PhotoUploadModal.jsx / PhotoUploadModal` | Pending · `src/components/modals/PhotoUploadModal.jsx` |
| EXPORT0189 | `src/components/modals/RecurringBookingModal.jsx / RecurringBookingModal` | Pending · `src/components/modals/RecurringBookingModal.jsx` |
| EXPORT0190 | `src/components/modals/RemindersModal.jsx / RemindersModal` | Pending · `src/components/modals/RemindersModal.jsx` |
| EXPORT0191 | `src/components/modals/RescheduleModal.jsx / RescheduleModal` | Pending · `src/components/modals/RescheduleModal.jsx` |
| EXPORT0192 | `src/components/modals/TodoModal.jsx / ClosureRearrangementTodo` | Pending · `src/components/modals/TodoModal.jsx` |
| EXPORT0193 | `src/components/modals/TodoModal.jsx / RescheduleRequestTodo` | Pending · `src/components/modals/TodoModal.jsx` |
| EXPORT0194 | `src/components/modals/TodoModal.jsx / TodoModal` | Pending · `src/components/modals/TodoModal.jsx` |
| EXPORT0195 | `src/components/modals/TodoModal.jsx / UnavailableTypedTodo` | Pending · `src/components/modals/TodoModal.jsx` |
| EXPORT0196 | `src/components/modals/WaitlistModal.jsx / WaitlistModal` | Pending · `src/components/modals/WaitlistModal.jsx` |
| EXPORT0197 | `src/components/modals/booking-detail/AppointmentDetailsCard.jsx / AppointmentDetailsCard` | Pending · `src/components/modals/booking-detail/AppointmentDetailsCard.jsx` |
| EXPORT0198 | `src/components/modals/booking-detail/BookingActions.jsx / BookingActions` | Pending · `src/components/modals/booking-detail/BookingActions.jsx` |
| EXPORT0199 | `src/components/modals/booking-detail/BookingAlerts.jsx / BookingAlerts` | Pending · `src/components/modals/booking-detail/BookingAlerts.jsx` |
| EXPORT0200 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / BookingDetailOverlays` | Pending · `src/components/modals/booking-detail/BookingDetailOverlays.jsx` |
| EXPORT0201 | `src/components/modals/booking-detail/BookingHeader.jsx / BookingHeader` | Pending · `src/components/modals/booking-detail/BookingHeader.jsx` |
| EXPORT0202 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / BookingMetaFooters` | Pending · `src/components/modals/booking-detail/BookingMetaFooters.jsx` |
| EXPORT0203 | `src/components/modals/booking-detail/BookingReminderModal.jsx / BookingReminderModal` | Pending · `src/components/modals/booking-detail/BookingReminderModal.jsx` |
| EXPORT0204 | `src/components/modals/booking-detail/BookingStatusBar.jsx / BookingStatusBar` | Pending · `src/components/modals/booking-detail/BookingStatusBar.jsx` |
| EXPORT0205 | `src/components/modals/booking-detail/DeliveryFailureCard.jsx / DeliveryFailureCard` | Pending · `src/components/modals/booking-detail/DeliveryFailureCard.jsx` |
| EXPORT0206 | `src/components/modals/booking-detail/DepositSection.jsx / DepositSection` | Pending · `src/components/modals/booking-detail/DepositSection.jsx` |
| EXPORT0207 | `src/components/modals/booking-detail/ExitConfirmDialog.jsx / ExitConfirmDialog` | Pending · `src/components/modals/booking-detail/ExitConfirmDialog.jsx` |
| EXPORT0208 | `src/components/modals/booking-detail/PaymentHistoryPanel.jsx / PaymentHistoryPanel` | Pending · `src/components/modals/booking-detail/PaymentHistoryPanel.jsx` |
| EXPORT0209 | `src/components/modals/booking-detail/PaymentStateSection.jsx / PaymentStateSection` | Pending · `src/components/modals/booking-detail/PaymentStateSection.jsx` |
| EXPORT0210 | `src/components/modals/booking-detail/PickupPersonField.jsx / PickupPersonField` | Pending · `src/components/modals/booking-detail/PickupPersonField.jsx` |
| EXPORT0211 | `src/components/modals/booking-detail/ReminderCard.jsx / ReminderCard` | Pending · `src/components/modals/booking-detail/ReminderCard.jsx` |
| EXPORT0212 | `src/components/modals/booking-detail/ServicesAddonsCard.jsx / ServicesAddonsCard` | Pending · `src/components/modals/booking-detail/ServicesAddonsCard.jsx` |
| EXPORT0213 | `src/components/modals/booking-detail/ServicesPaymentCard.jsx / ServicesPaymentCard` | Pending · `src/components/modals/booking-detail/ServicesPaymentCard.jsx` |
| EXPORT0214 | `src/components/modals/booking-detail/resolveEditDay.ts / bookingPricingDate` | Pending · `src/components/modals/booking-detail/resolveEditDay.ts` |
| EXPORT0215 | `src/components/modals/booking-detail/resolveEditDay.ts / resolveEditDay` | Pending · `src/components/modals/booking-detail/resolveEditDay.ts` |
| EXPORT0216 | `src/components/modals/booking-detail/shared.jsx / CardRow` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| EXPORT0217 | `src/components/modals/booking-detail/shared.jsx / DetailRow` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| EXPORT0218 | `src/components/modals/booking-detail/shared.jsx / FinanceLabel` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| EXPORT0219 | `src/components/modals/booking-detail/shared.jsx / LogisticsLabel` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| EXPORT0220 | `src/components/modals/booking-detail/shared.jsx / Row` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| EXPORT0221 | `src/components/modals/booking-detail/shared.jsx / SectionCard` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| EXPORT0222 | `src/components/modals/booking-detail/useBookingDetailAutosave.ts / useBookingDetailAutosave` | Pending · `src/components/modals/booking-detail/useBookingDetailAutosave.ts` |
| EXPORT0223 | `src/components/modals/booking-detail/useBookingDetailClose.ts / useBookingDetailClose` | Pending · `src/components/modals/booking-detail/useBookingDetailClose.ts` |
| EXPORT0224 | `src/components/modals/booking-detail/useReminderSentOverride.ts / applyReminderSentOverride` | Pending · `src/components/modals/booking-detail/useReminderSentOverride.ts` |
| EXPORT0225 | `src/components/modals/booking-detail/useReminderSentOverride.ts / useReminderSentOverride` | Pending · `src/components/modals/booking-detail/useReminderSentOverride.ts` |
| EXPORT0226 | `src/components/modals/collection-notice/CollectionNoticeModal.jsx / CollectionNoticeModal` | Pending · `src/components/modals/collection-notice/CollectionNoticeModal.jsx` |
| EXPORT0227 | `src/components/modals/day-closure/BroadcastMessageModal.jsx / BroadcastMessageModal` | Pending · `src/components/modals/day-closure/BroadcastMessageModal.jsx` |
| EXPORT0228 | `src/components/modals/dog-card/ConfirmReportedSize.jsx / ConfirmReportedSize` | Pending · `src/components/modals/dog-card/ConfirmReportedSize.jsx` |
| EXPORT0229 | `src/components/modals/dog-card/DogCardActions.jsx / DogCardActions` | Pending · `src/components/modals/dog-card/DogCardActions.jsx` |
| EXPORT0230 | `src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardLoading` | Pending · `src/components/modals/dog-card/DogCardFallbacks.jsx` |
| EXPORT0231 | `src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardNotFound` | Pending · `src/components/modals/dog-card/DogCardFallbacks.jsx` |
| EXPORT0232 | `src/components/modals/dog-card/DogCardHeader.jsx / DogCardHeader` | Pending · `src/components/modals/dog-card/DogCardHeader.jsx` |
| EXPORT0233 | `src/components/modals/dog-card/DogChainBooking.jsx / DogChainBooking` | Pending · `src/components/modals/dog-card/DogChainBooking.jsx` |
| EXPORT0234 | `src/components/modals/dog-card/DogChainBooking.jsx / findLastBooking` | Pending · `src/components/modals/dog-card/DogChainBooking.jsx` |
| EXPORT0235 | `src/components/modals/dog-card/DogDetailsSection.jsx / DogDetailsSection` | Pending · `src/components/modals/dog-card/DogDetailsSection.jsx` |
| EXPORT0236 | `src/components/modals/dog-card/DogPhotoGallery.jsx / DogPhotoGallery` | Pending · `src/components/modals/dog-card/DogPhotoGallery.jsx` |
| EXPORT0237 | `src/components/modals/dog-card/DogProfile.jsx / AboutDog` | Pending · `src/components/modals/dog-card/DogProfile.jsx` |
| EXPORT0238 | `src/components/modals/dog-card/DogProfile.jsx / DogProfile` | Pending · `src/components/modals/dog-card/DogProfile.jsx` |
| EXPORT0239 | `src/components/modals/dog-card/DogProfile.jsx / HandlingAlerts` | Pending · `src/components/modals/dog-card/DogProfile.jsx` |
| EXPORT0240 | `src/components/modals/dog-card/GroomingHistory.jsx / GroomingHistory` | Pending · `src/components/modals/dog-card/GroomingHistory.jsx` |
| EXPORT0241 | `src/components/modals/dog-card/LastGroomPhoto.jsx / LastGroomPhoto` | Pending · `src/components/modals/dog-card/LastGroomPhoto.jsx` |
| EXPORT0242 | `src/components/modals/dog-card/helpers.js / calcAge` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0243 | `src/components/modals/dog-card/helpers.js / formatBookingDate` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0244 | `src/components/modals/dog-card/helpers.js / isGroomed` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0245 | `src/components/modals/dog-card/helpers.js / normalisePhoneDigits` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0246 | `src/components/modals/dog-card/helpers.js / profileVisits` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0247 | `src/components/modals/dog-card/helpers.js / serviceName` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0248 | `src/components/modals/dog-card/helpers.js / telLink` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0249 | `src/components/modals/dog-card/helpers.js / titleCase` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0250 | `src/components/modals/dog-card/helpers.js / validateContactPhone` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0251 | `src/components/modals/dog-card/helpers.js / waLink` | Pending · `src/components/modals/dog-card/helpers.js` |
| EXPORT0252 | `src/components/modals/dog-card/index.js / ConfirmReportedSize` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0253 | `src/components/modals/dog-card/index.js / DogCardActions` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0254 | `src/components/modals/dog-card/index.js / DogCardHeader` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0255 | `src/components/modals/dog-card/index.js / DogCardLoading` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0256 | `src/components/modals/dog-card/index.js / DogCardNotFound` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0257 | `src/components/modals/dog-card/index.js / DogChainBooking` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0258 | `src/components/modals/dog-card/index.js / DogDetailsSection` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0259 | `src/components/modals/dog-card/index.js / DogPhotoGallery` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0260 | `src/components/modals/dog-card/index.js / GroomingHistory` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0261 | `src/components/modals/dog-card/index.js / calcAge` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0262 | `src/components/modals/dog-card/index.js / findLastBooking` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0263 | `src/components/modals/dog-card/index.js / telLink` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0264 | `src/components/modals/dog-card/index.js / titleCase` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0265 | `src/components/modals/dog-card/index.js / useDogEditForm` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0266 | `src/components/modals/dog-card/index.js / useResolvedDog` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0267 | `src/components/modals/dog-card/index.js / waLink` | Pending · `src/components/modals/dog-card/index.js` |
| EXPORT0268 | `src/components/modals/dog-card/returnWindow.ts / returnWindow` | Pending · `src/components/modals/dog-card/returnWindow.ts` |
| EXPORT0269 | `src/components/modals/dog-card/useDogEditForm.js / useDogEditForm` | Pending · `src/components/modals/dog-card/useDogEditForm.js` |
| EXPORT0270 | `src/components/modals/dog-card/useGroomingHistory.js / useGroomingHistory` | Pending · `src/components/modals/dog-card/useGroomingHistory.js` |
| EXPORT0271 | `src/components/modals/dog-card/useResolvedDog.js / useResolvedDog` | Pending · `src/components/modals/dog-card/useResolvedDog.js` |
| EXPORT0272 | `src/components/modals/human-card/AiMessagingPanel.jsx / AiMessagingPanel` | Pending · `src/components/modals/human-card/AiMessagingPanel.jsx` |
| EXPORT0273 | `src/components/modals/human-card/AtAGlanceStrip.jsx / AtAGlanceStrip` | Pending · `src/components/modals/human-card/AtAGlanceStrip.jsx` |
| EXPORT0274 | `src/components/modals/human-card/BookingRulesPanel.jsx / BookingRulesPanel` | Pending · `src/components/modals/human-card/BookingRulesPanel.jsx` |
| EXPORT0275 | `src/components/modals/human-card/CancellationHistoryPanel.tsx / CancellationHistoryPanel` | Pending · `src/components/modals/human-card/CancellationHistoryPanel.tsx` |
| EXPORT0276 | `src/components/modals/human-card/ContactPanel.jsx / ContactPanel` | Pending · `src/components/modals/human-card/ContactPanel.jsx` |
| EXPORT0277 | `src/components/modals/human-card/DogPill.jsx / DogPill` | Pending · `src/components/modals/human-card/DogPill.jsx` |
| EXPORT0278 | `src/components/modals/human-card/DogsPanel.jsx / DogsPanel` | Pending · `src/components/modals/human-card/DogsPanel.jsx` |
| EXPORT0279 | `src/components/modals/human-card/HumanBookingHistory.jsx / HumanBookingHistory` | Pending · `src/components/modals/human-card/HumanBookingHistory.jsx` |
| EXPORT0280 | `src/components/modals/human-card/HumanCardConfirmDialogs.jsx / HumanCardConfirmDialogs` | Pending · `src/components/modals/human-card/HumanCardConfirmDialogs.jsx` |
| EXPORT0281 | `src/components/modals/human-card/HumanCardFallbacks.jsx / HumanCardPending` | Pending · `src/components/modals/human-card/HumanCardFallbacks.jsx` |
| EXPORT0282 | `src/components/modals/human-card/HumanEditFooter.jsx / HumanEditFooter` | Pending · `src/components/modals/human-card/HumanEditFooter.jsx` |
| EXPORT0283 | `src/components/modals/human-card/HumanEventTimeline.jsx / HumanEventTimeline` | Pending · `src/components/modals/human-card/HumanEventTimeline.jsx` |
| EXPORT0284 | `src/components/modals/human-card/HumanHeader.jsx / HumanHeader` | Pending · `src/components/modals/human-card/HumanHeader.jsx` |
| EXPORT0285 | `src/components/modals/human-card/LinkDogActions.jsx / LinkDogActions` | Pending · `src/components/modals/human-card/LinkDogActions.jsx` |
| EXPORT0286 | `src/components/modals/human-card/MergeHumanDialog.jsx / MergeHumanDialog` | Pending · `src/components/modals/human-card/MergeHumanDialog.jsx` |
| EXPORT0287 | `src/components/modals/human-card/MobileNewBookingBar.jsx / MobileNewBookingBar` | Pending · `src/components/modals/human-card/MobileNewBookingBar.jsx` |
| EXPORT0288 | `src/components/modals/human-card/NoShowHistoryPanel.tsx / NoShowHistoryPanel` | Pending · `src/components/modals/human-card/NoShowHistoryPanel.tsx` |
| EXPORT0289 | `src/components/modals/human-card/NotesPanel.jsx / NotesPanel` | Pending · `src/components/modals/human-card/NotesPanel.jsx` |
| EXPORT0290 | `src/components/modals/human-card/PreferredContactPanel.jsx / PreferredContactPanel` | Pending · `src/components/modals/human-card/PreferredContactPanel.jsx` |
| EXPORT0291 | `src/components/modals/human-card/RejectSignupDialog.jsx / RejectSignupDialog` | Pending · `src/components/modals/human-card/RejectSignupDialog.jsx` |
| EXPORT0292 | `src/components/modals/human-card/SignupLinkDialogs.jsx / ClaimSignupDialog` | Pending · `src/components/modals/human-card/SignupLinkDialogs.jsx` |
| EXPORT0293 | `src/components/modals/human-card/SignupLinkDialogs.jsx / PhoneLinkSignupDialog` | Pending · `src/components/modals/human-card/SignupLinkDialogs.jsx` |
| EXPORT0294 | `src/components/modals/human-card/SignupLinkDialogs.jsx / SignupLinkDialogs` | Pending · `src/components/modals/human-card/SignupLinkDialogs.jsx` |
| EXPORT0295 | `src/components/modals/human-card/SocialMediaPanel.jsx / SocialMediaPanel` | Pending · `src/components/modals/human-card/SocialMediaPanel.jsx` |
| EXPORT0296 | `src/components/modals/human-card/WhatsAppStopNotice.jsx / WhatsAppStopNotice` | Pending · `src/components/modals/human-card/WhatsAppStopNotice.jsx` |
| EXPORT0297 | `src/components/modals/human-card/index.js / AiMessagingPanel` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0298 | `src/components/modals/human-card/index.js / AtAGlanceStrip` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0299 | `src/components/modals/human-card/index.js / BookingRulesPanel` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0300 | `src/components/modals/human-card/index.js / ContactPanel` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0301 | `src/components/modals/human-card/index.js / DogPill` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0302 | `src/components/modals/human-card/index.js / DogsPanel` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0303 | `src/components/modals/human-card/index.js / HumanBookingHistory` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0304 | `src/components/modals/human-card/index.js / HumanCardConfirmDialogs` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0305 | `src/components/modals/human-card/index.js / HumanCardPending` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0306 | `src/components/modals/human-card/index.js / HumanEditFooter` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0307 | `src/components/modals/human-card/index.js / HumanEventTimeline` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0308 | `src/components/modals/human-card/index.js / HumanHeader` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0309 | `src/components/modals/human-card/index.js / LinkDogActions` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0310 | `src/components/modals/human-card/index.js / MergeHumanDialog` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0311 | `src/components/modals/human-card/index.js / MobileNewBookingBar` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0312 | `src/components/modals/human-card/index.js / NotesPanel` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0313 | `src/components/modals/human-card/index.js / PanelShell` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0314 | `src/components/modals/human-card/index.js / PreferredContactPanel` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0315 | `src/components/modals/human-card/index.js / RejectSignupDialog` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0316 | `src/components/modals/human-card/index.js / SignupLinkDialogs` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0317 | `src/components/modals/human-card/index.js / SocialMediaPanel` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0318 | `src/components/modals/human-card/index.js / TrustedHumansPanel` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0319 | `src/components/modals/human-card/index.js / WhatsAppStopNotice` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0320 | `src/components/modals/human-card/index.js / useHumanCardActions` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0321 | `src/components/modals/human-card/index.js / useHumanDraft` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0322 | `src/components/modals/human-card/index.js / useHumanLoadStates` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0323 | `src/components/modals/human-card/index.js / useHumanRemoval` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0324 | `src/components/modals/human-card/index.js / usePendingSignupLink` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0325 | `src/components/modals/human-card/index.js / useResolvedHuman` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0326 | `src/components/modals/human-card/index.js / useTrustedOwnerLinks` | Pending · `src/components/modals/human-card/index.js` |
| EXPORT0327 | `src/components/modals/human-card/useHumanCardActions.js / useHumanCardActions` | Pending · `src/components/modals/human-card/useHumanCardActions.js` |
| EXPORT0328 | `src/components/modals/human-card/useHumanDraft.js / useHumanDraft` | Pending · `src/components/modals/human-card/useHumanDraft.js` |
| EXPORT0329 | `src/components/modals/human-card/useHumanLoadStates.ts / useHumanLoadStates` | Pending · `src/components/modals/human-card/useHumanLoadStates.ts` |
| EXPORT0330 | `src/components/modals/human-card/useHumanRemoval.js / useHumanRemoval` | Pending · `src/components/modals/human-card/useHumanRemoval.js` |
| EXPORT0331 | `src/components/modals/human-card/usePendingSignupLink.js / usePendingSignupLink` | Pending · `src/components/modals/human-card/usePendingSignupLink.js` |
| EXPORT0332 | `src/components/modals/human-card/useResolvedHuman.js / useResolvedHuman` | Pending · `src/components/modals/human-card/useResolvedHuman.js` |
| EXPORT0333 | `src/components/modals/human-card/useTrustedOwnerLinks.js / useTrustedOwnerLinks` | Pending · `src/components/modals/human-card/useTrustedOwnerLinks.js` |
| EXPORT0334 | `src/components/modals/new-booking/AvailabilityCalendar.jsx / AvailabilityCalendar` | Pending · `src/components/modals/new-booking/AvailabilityCalendar.jsx` |
| EXPORT0335 | `src/components/modals/new-booking/BookingActions.jsx / BookingActions` | Pending · `src/components/modals/new-booking/BookingActions.jsx` |
| EXPORT0336 | `src/components/modals/new-booking/BookingConfirmationSection.jsx / BookingConfirmationSection` | Pending · `src/components/modals/new-booking/BookingConfirmationSection.jsx` |
| EXPORT0337 | `src/components/modals/new-booking/BookingFormFields.jsx / BookingFormFields` | Pending · `src/components/modals/new-booking/BookingFormFields.jsx` |
| EXPORT0338 | `src/components/modals/new-booking/BookingReceipt.jsx / BookingReceipt` | Pending · `src/components/modals/new-booking/BookingReceipt.jsx` |
| EXPORT0339 | `src/components/modals/new-booking/DogSearchSection.jsx / DogSearchSection` | Pending · `src/components/modals/new-booking/DogSearchSection.jsx` |
| EXPORT0340 | `src/components/modals/new-booking/NotifyRecipientsDialog.jsx / NotifyRecipientsDialog` | Pending · `src/components/modals/new-booking/NotifyRecipientsDialog.jsx` |
| EXPORT0341 | `src/components/modals/new-booking/TimeSlotPicker.jsx / TimeSlotPicker` | Pending · `src/components/modals/new-booking/TimeSlotPicker.jsx` |
| EXPORT0342 | `src/components/modals/new-booking/helpers.js / buildSearchEntries` | Pending · `src/components/modals/new-booking/helpers.js` |
| EXPORT0343 | `src/components/modals/new-booking/helpers.js / isDateOpen` | Pending · `src/components/modals/new-booking/helpers.js` |
| EXPORT0344 | `src/components/modals/new-booking/helpers.js / titleCase` | Pending · `src/components/modals/new-booking/helpers.js` |
| EXPORT0345 | `src/components/modals/new-booking/nextAppointment.ts / nextAppointment` | Pending · `src/components/modals/new-booking/nextAppointment.ts` |
| EXPORT0346 | `src/components/modals/new-client/NewClientWizard.jsx / NewClientWizard` | Pending · `src/components/modals/new-client/NewClientWizard.jsx` |
| EXPORT0347 | `src/components/modals/new-client/ServiceAddonsPicker.jsx / ServiceAddonsPicker` | Pending · `src/components/modals/new-client/ServiceAddonsPicker.jsx` |
| EXPORT0348 | `src/components/modals/new-client/StepCustomer.jsx / StepCustomer` | Pending · `src/components/modals/new-client/StepCustomer.jsx` |
| EXPORT0349 | `src/components/modals/new-client/StepDogs.jsx / StepDogs` | Pending · `src/components/modals/new-client/StepDogs.jsx` |
| EXPORT0350 | `src/components/modals/new-client/StepFirstBooking.jsx / StepFirstBooking` | Pending · `src/components/modals/new-client/StepFirstBooking.jsx` |
| EXPORT0351 | `src/components/modals/new-client/buildWizardBookings.js / buildWizardBookings` | Pending · `src/components/modals/new-client/buildWizardBookings.js` |
| EXPORT0352 | `src/components/modals/new-client/commitNewClient.js / commitNewClient` | Pending · `src/components/modals/new-client/commitNewClient.js` |
| EXPORT0353 | `src/components/modals/new-client/index.js / NewClientWizard` | Pending · `src/components/modals/new-client/index.js` |
| EXPORT0354 | `src/components/modals/new-client/wizardValidation.js / bookedDogs` | Pending · `src/components/modals/new-client/wizardValidation.js` |
| EXPORT0355 | `src/components/modals/new-client/wizardValidation.js / canAdvanceCustomer` | Pending · `src/components/modals/new-client/wizardValidation.js` |
| EXPORT0356 | `src/components/modals/new-client/wizardValidation.js / canAdvanceDogs` | Pending · `src/components/modals/new-client/wizardValidation.js` |
| EXPORT0357 | `src/components/modals/new-client/wizardValidation.js / canConfirm` | Pending · `src/components/modals/new-client/wizardValidation.js` |
| EXPORT0358 | `src/components/modals/send-reminder/EmailComposer.jsx / EmailComposer` | Pending · `src/components/modals/send-reminder/EmailComposer.jsx` |
| EXPORT0359 | `src/components/modals/send-reminder/SendReminderModal.jsx / SendReminderModal` | Pending · `src/components/modals/send-reminder/SendReminderModal.jsx` |
| EXPORT0360 | `src/components/modals/send-reminder/SmsComposer.jsx / SmsComposer` | Pending · `src/components/modals/send-reminder/SmsComposer.jsx` |
| EXPORT0361 | `src/components/modals/send-reminder/WhatsAppComposer.jsx / WhatsAppComposer` | Pending · `src/components/modals/send-reminder/WhatsAppComposer.jsx` |
| EXPORT0362 | `src/components/modals/send-reminder/bookingToReminderRow.js / bookingToReminderRow` | Pending · `src/components/modals/send-reminder/bookingToReminderRow.js` |
| EXPORT0363 | `src/components/modals/send-reminder/channelAvailability.js / computeAvailability` | Pending · `src/components/modals/send-reminder/channelAvailability.js` |
| EXPORT0364 | `src/components/modals/shared/TrustedHumansPanel.jsx / TrustedHumansPanel` | Pending · `src/components/modals/shared/TrustedHumansPanel.jsx` |
| EXPORT0365 | `src/components/modals/shell/HeaderIconButton.jsx / HeaderIconButton` | Pending · `src/components/modals/shell/HeaderIconButton.jsx` |
| EXPORT0366 | `src/components/modals/shell/OverflowMenu.jsx / OverflowMenu` | Pending · `src/components/modals/shell/OverflowMenu.jsx` |
| EXPORT0367 | `src/components/modals/shell/PanelShell.jsx / PanelShell` | Pending · `src/components/modals/shell/PanelShell.jsx` |
| EXPORT0368 | `src/components/modals/shell/alertTints.js / alertTint` | Pending · `src/components/modals/shell/alertTints.js` |
| EXPORT0369 | `src/components/modals/shell/index.js / HeaderIconButton` | Pending · `src/components/modals/shell/index.js` |
| EXPORT0370 | `src/components/modals/shell/index.js / OverflowMenu` | Pending · `src/components/modals/shell/index.js` |
| EXPORT0371 | `src/components/modals/shell/index.js / PanelShell` | Pending · `src/components/modals/shell/index.js` |
| EXPORT0372 | `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx / ReenableMovedRecords` | Pending · `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx` |
| EXPORT0373 | `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx / movedRecords` | Pending · `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx` |
| EXPORT0374 | `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx / ReenableScopeList` | Pending · `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx` |
| EXPORT0375 | `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx / ReenableWhatsAppDialog` | Pending · `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx` |
| EXPORT0376 | `src/components/modals/whatsapp-reenable/useReenableDialogFocus.js / useReenableDialogFocus` | Pending · `src/components/modals/whatsapp-reenable/useReenableDialogFocus.js` |
| EXPORT0377 | `src/components/shared/BreedCombobox.jsx / BreedCombobox` | Pending · `src/components/shared/BreedCombobox.jsx` |
| EXPORT0378 | `src/components/shared/ConfirmDialog.jsx / ConfirmDialog` | Pending · `src/components/shared/ConfirmDialog.jsx` |
| EXPORT0379 | `src/components/shared/DrawerShell.tsx / DrawerShell` | Pending · `src/components/shared/DrawerShell.tsx` |
| EXPORT0380 | `src/components/shared/PullToRefresh.jsx / PullToRefresh` | Pending · `src/components/shared/PullToRefresh.jsx` |
| EXPORT0381 | `src/components/shared/PullToRefresh.jsx / usePullToRefresh` | Pending · `src/components/shared/PullToRefresh.jsx` |
| EXPORT0382 | `src/components/shared/SkeletonCard.jsx / SkeletonCard` | Pending · `src/components/shared/SkeletonCard.jsx` |
| EXPORT0383 | `src/components/shared/StaffDogPhoto.jsx / StaffDogPhoto` | Pending · `src/components/shared/StaffDogPhoto.jsx` |
| EXPORT0384 | `src/components/shared/useReschedulePrompt.jsx / useReschedulePrompt` | Pending · `src/components/shared/useReschedulePrompt.jsx` |
| EXPORT0385 | `src/components/ui/AccessibleModal.tsx / AccessibleModal` | Pending · `src/components/ui/AccessibleModal.tsx` |
| EXPORT0386 | `src/components/ui/Badge.jsx / Badge` | Pending · `src/components/ui/Badge.jsx` |
| EXPORT0387 | `src/components/ui/BookingStatusBadge.tsx / BookingStatusBadge` | Pending · `src/components/ui/BookingStatusBadge.tsx` |
| EXPORT0388 | `src/components/ui/BookingStatusBadge.tsx / resolveDayStatus` | Pending · `src/components/ui/BookingStatusBadge.tsx` |
| EXPORT0389 | `src/components/ui/BrandStripe.jsx / BrandStripe` | Pending · `src/components/ui/BrandStripe.jsx` |
| EXPORT0390 | `src/components/ui/Card.jsx / CardStripe` | Pending · `src/components/ui/Card.jsx` |
| EXPORT0391 | `src/components/ui/DayCard.jsx / DayCard` | Pending · `src/components/ui/DayCard.jsx` |
| EXPORT0392 | `src/components/ui/EmptyState.jsx / EmptyState` | Pending · `src/components/ui/EmptyState.jsx` |
| EXPORT0393 | `src/components/ui/ErrorBanner.jsx / ErrorBanner` | Pending · `src/components/ui/ErrorBanner.jsx` |
| EXPORT0394 | `src/components/ui/ErrorBoundary.jsx / ErrorBoundary.componentDidCatch` | Pending · `src/components/ui/ErrorBoundary.jsx` |
| EXPORT0395 | `src/components/ui/ErrorBoundary.jsx / ErrorBoundary.getDerivedStateFromError` | Pending · `src/components/ui/ErrorBoundary.jsx` |
| EXPORT0396 | `src/components/ui/ErrorBoundary.jsx / ErrorBoundary.render` | Pending · `src/components/ui/ErrorBoundary.jsx` |
| EXPORT0397 | `src/components/ui/Field.jsx / Field` | Pending · `src/components/ui/Field.jsx` |
| EXPORT0398 | `src/components/ui/Field.jsx / useControlProps` | Pending · `src/components/ui/Field.jsx` |
| EXPORT0399 | `src/components/ui/InlineError.jsx / InlineError` | Pending · `src/components/ui/InlineError.jsx` |
| EXPORT0400 | `src/components/ui/LoadingSpinner.jsx / LoadingSpinner` | Pending · `src/components/ui/LoadingSpinner.jsx` |
| EXPORT0401 | `src/components/ui/MetricBar.jsx / MetricBar` | Pending · `src/components/ui/MetricBar.jsx` |
| EXPORT0402 | `src/components/ui/ModalShell.jsx / ModalShell` | Pending · `src/components/ui/ModalShell.jsx` |
| EXPORT0403 | `src/components/ui/NetworkOfflineBanner.jsx / NetworkOfflineBanner` | Pending · `src/components/ui/NetworkOfflineBanner.jsx` |
| EXPORT0404 | `src/components/ui/OfflineDemoBanner.jsx / OfflineDemoBanner` | Pending · `src/components/ui/OfflineDemoBanner.jsx` |
| EXPORT0405 | `src/components/ui/PageHeader.jsx / PageHeader` | Pending · `src/components/ui/PageHeader.jsx` |
| EXPORT0406 | `src/components/ui/PageHeader.jsx / PageHeaderPill` | Pending · `src/components/ui/PageHeader.jsx` |
| EXPORT0407 | `src/components/ui/PageHeader.jsx / PageHeaderSegmented` | Pending · `src/components/ui/PageHeader.jsx` |
| EXPORT0408 | `src/components/ui/PageShell.jsx / AppFrame` | Pending · `src/components/ui/PageShell.jsx` |
| EXPORT0409 | `src/components/ui/PageShell.jsx / CenteredScreen` | Pending · `src/components/ui/PageShell.jsx` |
| EXPORT0410 | `src/components/ui/PageShell.jsx / PortalCard` | Pending · `src/components/ui/PageShell.jsx` |
| EXPORT0411 | `src/components/ui/ProfileStates.jsx / ProfileLoading` | Pending · `src/components/ui/ProfileStates.jsx` |
| EXPORT0412 | `src/components/ui/ProfileStates.jsx / ProfileUnavailable` | Pending · `src/components/ui/ProfileStates.jsx` |
| EXPORT0413 | `src/components/ui/SafetyAlertChip.jsx / SafetyAlertChip` | Pending · `src/components/ui/SafetyAlertChip.jsx` |
| EXPORT0414 | `src/components/ui/ScribbleUnderline.jsx / ScribbleUnderline` | Pending · `src/components/ui/ScribbleUnderline.jsx` |
| EXPORT0415 | `src/components/ui/SectionLabel.jsx / SectionLabel` | Pending · `src/components/ui/SectionLabel.jsx` |
| EXPORT0416 | `src/components/ui/ServiceMascot.jsx / ServiceMascot` | Pending · `src/components/ui/ServiceMascot.jsx` |
| EXPORT0417 | `src/components/ui/SizeDot.jsx / SizeDot` | Pending · `src/components/ui/SizeDot.jsx` |
| EXPORT0418 | `src/components/ui/SizeTag.jsx / SizeTag` | Pending · `src/components/ui/SizeTag.jsx` |
| EXPORT0419 | `src/components/ui/Skeleton.jsx / CardGridSkeleton` | Pending · `src/components/ui/Skeleton.jsx` |
| EXPORT0420 | `src/components/ui/Skeleton.jsx / LoadingBlock` | Pending · `src/components/ui/Skeleton.jsx` |
| EXPORT0421 | `src/components/ui/Skeleton.jsx / SkeletonBlock` | Pending · `src/components/ui/Skeleton.jsx` |
| EXPORT0422 | `src/components/ui/Skeleton.jsx / SkeletonChart` | Pending · `src/components/ui/Skeleton.jsx` |
| EXPORT0423 | `src/components/ui/Skeleton.jsx / SkeletonCircle` | Pending · `src/components/ui/Skeleton.jsx` |
| EXPORT0424 | `src/components/ui/Skeleton.jsx / SkeletonKpiRow` | Pending · `src/components/ui/Skeleton.jsx` |
| EXPORT0425 | `src/components/ui/Skeleton.jsx / SkeletonText` | Pending · `src/components/ui/Skeleton.jsx` |
| EXPORT0426 | `src/components/ui/Skeleton.jsx / ThreadSkeleton` | Pending · `src/components/ui/Skeleton.jsx` |
| EXPORT0427 | `src/components/ui/Spinner.jsx / Spinner` | Pending · `src/components/ui/Spinner.jsx` |
| EXPORT0428 | `src/components/ui/StackPile.jsx / StackPile` | Pending · `src/components/ui/StackPile.jsx` |
| EXPORT0429 | `src/components/ui/StatusPill.jsx / StatusPill` | Pending · `src/components/ui/StatusPill.jsx` |
| EXPORT0430 | `src/components/ui/formControl.js / controlClassName` | Pending · `src/components/ui/formControl.js` |
| EXPORT0431 | `src/components/ui/index.js / AccessibleModal` | Pending · `src/components/ui/index.js` |
| EXPORT0432 | `src/components/ui/index.js / Badge` | Pending · `src/components/ui/index.js` |
| EXPORT0433 | `src/components/ui/index.js / BookingStatusBadge` | Pending · `src/components/ui/index.js` |
| EXPORT0434 | `src/components/ui/index.js / BrandStripe` | Pending · `src/components/ui/index.js` |
| EXPORT0435 | `src/components/ui/index.js / CardGridSkeleton` | Pending · `src/components/ui/index.js` |
| EXPORT0436 | `src/components/ui/index.js / CardStripe` | Pending · `src/components/ui/index.js` |
| EXPORT0437 | `src/components/ui/index.js / DayCard` | Pending · `src/components/ui/index.js` |
| EXPORT0438 | `src/components/ui/index.js / EmptyState` | Pending · `src/components/ui/index.js` |
| EXPORT0439 | `src/components/ui/index.js / ErrorBanner` | Pending · `src/components/ui/index.js` |
| EXPORT0440 | `src/components/ui/index.js / Field` | Pending · `src/components/ui/index.js` |
| EXPORT0441 | `src/components/ui/index.js / InlineError` | Pending · `src/components/ui/index.js` |
| EXPORT0442 | `src/components/ui/index.js / LoadingBlock` | Pending · `src/components/ui/index.js` |
| EXPORT0443 | `src/components/ui/index.js / LoadingSpinner` | Pending · `src/components/ui/index.js` |
| EXPORT0444 | `src/components/ui/index.js / MetricBar` | Pending · `src/components/ui/index.js` |
| EXPORT0445 | `src/components/ui/index.js / ModalShell` | Pending · `src/components/ui/index.js` |
| EXPORT0446 | `src/components/ui/index.js / PageHeader` | Pending · `src/components/ui/index.js` |
| EXPORT0447 | `src/components/ui/index.js / PageHeaderPill` | Pending · `src/components/ui/index.js` |
| EXPORT0448 | `src/components/ui/index.js / PageHeaderSegmented` | Pending · `src/components/ui/index.js` |
| EXPORT0449 | `src/components/ui/index.js / ProfileLoading` | Pending · `src/components/ui/index.js` |
| EXPORT0450 | `src/components/ui/index.js / ProfileUnavailable` | Pending · `src/components/ui/index.js` |
| EXPORT0451 | `src/components/ui/index.js / SafetyAlertChip` | Pending · `src/components/ui/index.js` |
| EXPORT0452 | `src/components/ui/index.js / ScribbleUnderline` | Pending · `src/components/ui/index.js` |
| EXPORT0453 | `src/components/ui/index.js / SectionLabel` | Pending · `src/components/ui/index.js` |
| EXPORT0454 | `src/components/ui/index.js / ServiceMascot` | Pending · `src/components/ui/index.js` |
| EXPORT0455 | `src/components/ui/index.js / SizeDot` | Pending · `src/components/ui/index.js` |
| EXPORT0456 | `src/components/ui/index.js / SizeTag` | Pending · `src/components/ui/index.js` |
| EXPORT0457 | `src/components/ui/index.js / SkeletonBlock` | Pending · `src/components/ui/index.js` |
| EXPORT0458 | `src/components/ui/index.js / SkeletonChart` | Pending · `src/components/ui/index.js` |
| EXPORT0459 | `src/components/ui/index.js / SkeletonCircle` | Pending · `src/components/ui/index.js` |
| EXPORT0460 | `src/components/ui/index.js / SkeletonKpiRow` | Pending · `src/components/ui/index.js` |
| EXPORT0461 | `src/components/ui/index.js / SkeletonText` | Pending · `src/components/ui/index.js` |
| EXPORT0462 | `src/components/ui/index.js / Spinner` | Pending · `src/components/ui/index.js` |
| EXPORT0463 | `src/components/ui/index.js / StackPile` | Pending · `src/components/ui/index.js` |
| EXPORT0464 | `src/components/ui/index.js / StatusPill` | Pending · `src/components/ui/index.js` |
| EXPORT0465 | `src/components/ui/index.js / ThreadSkeleton` | Pending · `src/components/ui/index.js` |
| EXPORT0466 | `src/components/ui/index.js / resolveDayStatus` | Pending · `src/components/ui/index.js` |
| EXPORT0467 | `src/components/views/DogsView.jsx / DogsView` | Pending · `src/components/views/DogsView.jsx` |
| EXPORT0468 | `src/components/views/DogsView.jsx / isIncompleteDogProfile` | Pending · `src/components/views/DogsView.jsx` |
| EXPORT0469 | `src/components/views/HumansView.jsx / HumansView` | Pending · `src/components/views/HumansView.jsx` |
| EXPORT0470 | `src/components/views/NeedsAttentionView.jsx / NeedsAttentionContent` | Pending · `src/components/views/NeedsAttentionView.jsx` |
| EXPORT0471 | `src/components/views/NeedsAttentionView.jsx / NeedsAttentionView` | Pending · `src/components/views/NeedsAttentionView.jsx` |
| EXPORT0472 | `src/components/views/SettingsView.jsx / SettingsView` | Pending · `src/components/views/SettingsView.jsx` |
| EXPORT0473 | `src/components/views/TodayView.jsx / TodayView` | Pending · `src/components/views/TodayView.jsx` |
| EXPORT0474 | `src/components/views/booking-workspace/BookingActionsPane.jsx / BookingActionsPane` | Pending · `src/components/views/booking-workspace/BookingActionsPane.jsx` |
| EXPORT0475 | `src/components/views/booking-workspace/BookingPane.jsx / BookingPane` | Pending · `src/components/views/booking-workspace/BookingPane.jsx` |
| EXPORT0476 | `src/components/views/booking-workspace/BookingPane.jsx / DraftOffer` | Pending · `src/components/views/booking-workspace/BookingPane.jsx` |
| EXPORT0477 | `src/components/views/booking-workspace/BookingPane.jsx / formatDate` | Pending · `src/components/views/booking-workspace/BookingPane.jsx` |
| EXPORT0478 | `src/components/views/booking-workspace/BookingPane.jsx / parseDate` | Pending · `src/components/views/booking-workspace/BookingPane.jsx` |
| EXPORT0479 | `src/components/views/booking-workspace/DogServicePicker.jsx / DogServicePicker` | Pending · `src/components/views/booking-workspace/DogServicePicker.jsx` |
| EXPORT0480 | `src/components/views/booking-workspace/bookingComposerModel.js / availableServicesFor` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0481 | `src/components/views/booking-workspace/bookingComposerModel.js / buildOfferText` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0482 | `src/components/views/booking-workspace/bookingComposerModel.js / defaultServiceFor` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0483 | `src/components/views/booking-workspace/bookingComposerModel.js / isDogSelectable` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0484 | `src/components/views/booking-workspace/bookingComposerModel.js / joinNames` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0485 | `src/components/views/booking-workspace/bookingComposerModel.js / offerSlotKey` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0486 | `src/components/views/booking-workspace/bookingComposerModel.js / seatOccupancy` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0487 | `src/components/views/booking-workspace/bookingComposerModel.js / toggleBookSlot` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0488 | `src/components/views/booking-workspace/bookingComposerModel.js / toggleOfferSlot` | Pending · `src/components/views/booking-workspace/bookingComposerModel.js` |
| EXPORT0489 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / buildActiveRequestQueue` | Pending · `src/components/views/booking-workspace/bookingWorkspaceModel.js` |
| EXPORT0490 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / buildBookingRequest` | Pending · `src/components/views/booking-workspace/bookingWorkspaceModel.js` |
| EXPORT0491 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / formatRequestAge` | Pending · `src/components/views/booking-workspace/bookingWorkspaceModel.js` |
| EXPORT0492 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / isActiveAppointmentRequest` | Pending · `src/components/views/booking-workspace/bookingWorkspaceModel.js` |
| EXPORT0493 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / mergedRequestState` | Pending · `src/components/views/booking-workspace/bookingWorkspaceModel.js` |
| EXPORT0494 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / requestStatus` | Pending · `src/components/views/booking-workspace/bookingWorkspaceModel.js` |
| EXPORT0495 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / slotChoiceKey` | Pending · `src/components/views/booking-workspace/bookingWorkspaceModel.js` |
| EXPORT0496 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / toggleDraftSlot` | Pending · `src/components/views/booking-workspace/bookingWorkspaceModel.js` |
| EXPORT0497 | `src/components/views/booking-workspace/slotFit.ts / describeDayAvailability` | Pending · `src/components/views/booking-workspace/slotFit.ts` |
| EXPORT0498 | `src/components/views/booking-workspace/slotFit.ts / findNextAvailableDate` | Pending · `src/components/views/booking-workspace/slotFit.ts` |
| EXPORT0499 | `src/components/views/booking-workspace/upcomingBookings.ts / isUpcomingBooking` | Pending · `src/components/views/booking-workspace/upcomingBookings.ts` |
| EXPORT0500 | `src/components/views/booking-workspace/upcomingBookings.ts / selectUpcomingBookings` | Pending · `src/components/views/booking-workspace/upcomingBookings.ts` |
| EXPORT0501 | `src/components/views/booking-workspace/upcomingBookings.ts / structuredRequestDates` | Pending · `src/components/views/booking-workspace/upcomingBookings.ts` |
| EXPORT0502 | `src/components/views/booking-workspace/useBookingComposer.js / useBookingComposer` | Pending · `src/components/views/booking-workspace/useBookingComposer.js` |
| EXPORT0503 | `src/components/views/directory/AlphabetRail.jsx / AlphabetRail` | Pending · `src/components/views/directory/AlphabetRail.jsx` |
| EXPORT0504 | `src/components/views/directory/DirectoryHeaderKey.jsx / DirectoryHeaderKey` | Pending · `src/components/views/directory/DirectoryHeaderKey.jsx` |
| EXPORT0505 | `src/components/views/directory/DogDirectoryCard.jsx / DogDirectoryCard` | Pending · `src/components/views/directory/DogDirectoryCard.jsx` |
| EXPORT0506 | `src/components/views/directory/IdentityMarker.jsx / DogSizeMark` | Pending · `src/components/views/directory/IdentityMarker.jsx` |
| EXPORT0507 | `src/components/views/directory/IdentityMarker.jsx / HumanInitials` | Pending · `src/components/views/directory/IdentityMarker.jsx` |
| EXPORT0508 | `src/components/views/directory/IdentityMarker.jsx / ProfileArrow` | Pending · `src/components/views/directory/IdentityMarker.jsx` |
| EXPORT0509 | `src/components/views/directory/SafetyAlertPopover.jsx / SafetyAlertPopover` | Pending · `src/components/views/directory/SafetyAlertPopover.jsx` |
| EXPORT0510 | `src/components/views/humans/SignupApprovalQueue.tsx / SignupApprovalQueue` | Pending · `src/components/views/humans/SignupApprovalQueue.tsx` |
| EXPORT0511 | `src/components/views/humans/SignupDecline.tsx / DeclineConfirm` | Pending · `src/components/views/humans/SignupDecline.tsx` |
| EXPORT0512 | `src/components/views/humans/SignupDecline.tsx / DeclineOutcome` | Pending · `src/components/views/humans/SignupDecline.tsx` |
| EXPORT0513 | `src/components/views/humans/SignupReviewPanel.tsx / SignupReviewPanel` | Pending · `src/components/views/humans/SignupReviewPanel.tsx` |
| EXPORT0514 | `src/components/views/inbox/InboxView.jsx / InboxView` | Pending · `src/components/views/inbox/InboxView.jsx` |
| EXPORT0515 | `src/components/views/inbox/InitialsAvatar.jsx / InitialsAvatar` | Pending · `src/components/views/inbox/InitialsAvatar.jsx` |
| EXPORT0516 | `src/components/views/inbox/MarkCompleteButton.jsx / MarkCompleteButton` | Pending · `src/components/views/inbox/MarkCompleteButton.jsx` |
| EXPORT0517 | `src/components/views/inbox/RiskPill.jsx / RiskPill` | Pending · `src/components/views/inbox/RiskPill.jsx` |
| EXPORT0518 | `src/components/views/inbox/StatusPill.jsx / StatusPill` | Pending · `src/components/views/inbox/StatusPill.jsx` |
| EXPORT0519 | `src/components/views/inbox/appointment/AppointmentSummary.jsx / AppointmentSummary` | Pending · `src/components/views/inbox/appointment/AppointmentSummary.jsx` |
| EXPORT0520 | `src/components/views/inbox/appointment/AppointmentSummary.jsx / AppointmentSummaryLine` | Pending · `src/components/views/inbox/appointment/AppointmentSummary.jsx` |
| EXPORT0521 | `src/components/views/inbox/appointment/appointmentDate.ts / appointmentDayLabel` | Pending · `src/components/views/inbox/appointment/appointmentDate.ts` |
| EXPORT0522 | `src/components/views/inbox/appointment/appointmentDate.ts / appointmentHeading` | Pending · `src/components/views/inbox/appointment/appointmentDate.ts` |
| EXPORT0523 | `src/components/views/inbox/appointment/appointmentDate.ts / appointmentOneLine` | Pending · `src/components/views/inbox/appointment/appointmentDate.ts` |
| EXPORT0524 | `src/components/views/inbox/appointment/appointmentDate.ts / dogServiceLine` | Pending · `src/components/views/inbox/appointment/appointmentDate.ts` |
| EXPORT0525 | `src/components/views/inbox/appointment/appointmentDate.ts / nextAppointment` | Pending · `src/components/views/inbox/appointment/appointmentDate.ts` |
| EXPORT0526 | `src/components/views/inbox/appointment/appointmentDate.ts / serviceLabel` | Pending · `src/components/views/inbox/appointment/appointmentDate.ts` |
| EXPORT0527 | `src/components/views/inbox/appointment/appointmentDate.ts / timeAgo` | Pending · `src/components/views/inbox/appointment/appointmentDate.ts` |
| EXPORT0528 | `src/components/views/inbox/appointment/appointmentEntry.ts / appointmentEntryLayout` | Pending · `src/components/views/inbox/appointment/appointmentEntry.ts` |
| EXPORT0529 | `src/components/views/inbox/compose-new/ComposeNewModal.jsx / ComposeNewModal` | Pending · `src/components/views/inbox/compose-new/ComposeNewModal.jsx` |
| EXPORT0530 | `src/components/views/inbox/conversation-list/ConversationListItem.jsx / ConversationListItem` | Pending · `src/components/views/inbox/conversation-list/ConversationListItem.jsx` |
| EXPORT0531 | `src/components/views/inbox/conversation-list/useLongPress.js / useLongPress` | Pending · `src/components/views/inbox/conversation-list/useLongPress.js` |
| EXPORT0532 | `src/components/views/inbox/customer-context/CustomerContextPanel.jsx / CustomerContextPanel` | Pending · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx` |
| EXPORT0533 | `src/components/views/inbox/customer-context/DogSummaryCard.jsx / DogSummaryCard` | Pending · `src/components/views/inbox/customer-context/DogSummaryCard.jsx` |
| EXPORT0534 | `src/components/views/inbox/customer-context/GroomTimeline.jsx / GroomTimeline` | Pending · `src/components/views/inbox/customer-context/GroomTimeline.jsx` |
| EXPORT0535 | `src/components/views/inbox/customer-context/TrustedHumansChips.jsx / TrustedHumansChips` | Pending · `src/components/views/inbox/customer-context/TrustedHumansChips.jsx` |
| EXPORT0536 | `src/components/views/inbox/customer-context/panelText.ts / formatAddress` | Pending · `src/components/views/inbox/customer-context/panelText.ts` |
| EXPORT0537 | `src/components/views/inbox/customer-context/panelText.ts / panelSubtitle` | Pending · `src/components/views/inbox/customer-context/panelText.ts` |
| EXPORT0538 | `src/components/views/inbox/describeSendFailure.ts / describeSendFailure` | Pending · `src/components/views/inbox/describeSendFailure.ts` |
| EXPORT0539 | `src/components/views/inbox/helpers.js / confidenceLabel` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0540 | `src/components/views/inbox/helpers.js / displayName` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0541 | `src/components/views/inbox/helpers.js / findOpenWindowConversation` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0542 | `src/components/views/inbox/helpers.js / formatConversationalDate` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0543 | `src/components/views/inbox/helpers.js / formatDayToken` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0544 | `src/components/views/inbox/helpers.js / formatShortDate` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0545 | `src/components/views/inbox/helpers.js / formatTime` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0546 | `src/components/views/inbox/helpers.js / formatWhen` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0547 | `src/components/views/inbox/helpers.js / freeRepliesFor` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0548 | `src/components/views/inbox/helpers.js / inboxWindowBadge` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0549 | `src/components/views/inbox/helpers.js / intentLabel` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0550 | `src/components/views/inbox/helpers.js / isWindowClosingSoon` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0551 | `src/components/views/inbox/helpers.js / isWindowOpen` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0552 | `src/components/views/inbox/helpers.js / serviceLabel` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0553 | `src/components/views/inbox/helpers.js / windowCountdown` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0554 | `src/components/views/inbox/helpers.js / windowRemainingMs` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0555 | `src/components/views/inbox/helpers.js / windowTimeLeft` | Pending · `src/components/views/inbox/helpers.js` |
| EXPORT0556 | `src/components/views/inbox/hooks/customerContextSummary.js / buildCustomerSummary` | Pending · `src/components/views/inbox/hooks/customerContextSummary.js` |
| EXPORT0557 | `src/components/views/inbox/hooks/customerContextSummary.js / formatBookingDate` | Pending · `src/components/views/inbox/hooks/customerContextSummary.js` |
| EXPORT0558 | `src/components/views/inbox/hooks/customerContextSummary.js / telLink` | Pending · `src/components/views/inbox/hooks/customerContextSummary.js` |
| EXPORT0559 | `src/components/views/inbox/hooks/customerContextSummary.js / waMeLink` | Pending · `src/components/views/inbox/hooks/customerContextSummary.js` |
| EXPORT0560 | `src/components/views/inbox/hooks/groomTimeline.ts / buildGroomTimeline` | Pending · `src/components/views/inbox/hooks/groomTimeline.ts` |
| EXPORT0561 | `src/components/views/inbox/hooks/groomTimeline.ts / daysBetween` | Pending · `src/components/views/inbox/hooks/groomTimeline.ts` |
| EXPORT0562 | `src/components/views/inbox/hooks/groomTimeline.ts / hasPastGroom` | Pending · `src/components/views/inbox/hooks/groomTimeline.ts` |
| EXPORT0563 | `src/components/views/inbox/hooks/groomTimeline.ts / relativeDayLabel` | Pending · `src/components/views/inbox/hooks/groomTimeline.ts` |
| EXPORT0564 | `src/components/views/inbox/hooks/slotCapacityPreview.js / classifyProposedBooking` | Pending · `src/components/views/inbox/hooks/slotCapacityPreview.js` |
| EXPORT0565 | `src/components/views/inbox/hooks/slotCapacityPreview.js / summariseExistingBookings` | Pending · `src/components/views/inbox/hooks/slotCapacityPreview.js` |
| EXPORT0566 | `src/components/views/inbox/hooks/useCustomerContext.js / useCustomerContext` | Pending · `src/components/views/inbox/hooks/useCustomerContext.js` |
| EXPORT0567 | `src/components/views/inbox/hooks/useInboxMessageSearch.js / useInboxMessageSearch` | Pending · `src/components/views/inbox/hooks/useInboxMessageSearch.js` |
| EXPORT0568 | `src/components/views/inbox/hooks/useSlotCapacityPreview.js / useSlotCapacityPreview` | Pending · `src/components/views/inbox/hooks/useSlotCapacityPreview.js` |
| EXPORT0569 | `src/components/views/inbox/thread/BookingActionPanel.jsx / BookingActionPanel` | Pending · `src/components/views/inbox/thread/BookingActionPanel.jsx` |
| EXPORT0570 | `src/components/views/inbox/thread/BookingCapacityPreview.jsx / BookingCapacityPreview` | Pending · `src/components/views/inbox/thread/BookingCapacityPreview.jsx` |
| EXPORT0571 | `src/components/views/inbox/thread/BookingCreatedCard.jsx / BookingCreatedCard` | Pending · `src/components/views/inbox/thread/BookingCreatedCard.jsx` |
| EXPORT0572 | `src/components/views/inbox/thread/CareReview.jsx / CareReview` | Pending · `src/components/views/inbox/thread/CareReview.jsx` |
| EXPORT0573 | `src/components/views/inbox/thread/ComposePanel.jsx / ComposePanel` | Pending · `src/components/views/inbox/thread/ComposePanel.jsx` |
| EXPORT0574 | `src/components/views/inbox/thread/DraftPanel.jsx / DraftPanel` | Pending · `src/components/views/inbox/thread/DraftPanel.jsx` |
| EXPORT0575 | `src/components/views/inbox/thread/FlowBookingCard.jsx / FlowBookingCard` | Pending · `src/components/views/inbox/thread/FlowBookingCard.jsx` |
| EXPORT0576 | `src/components/views/inbox/thread/GenerateReplyButton.jsx / GenerateReplyButton` | Pending · `src/components/views/inbox/thread/GenerateReplyButton.jsx` |
| EXPORT0577 | `src/components/views/inbox/thread/InboundMediaAudio.jsx / InboundMediaAudio` | Pending · `src/components/views/inbox/thread/InboundMediaAudio.jsx` |
| EXPORT0578 | `src/components/views/inbox/thread/InboundMediaImage.jsx / InboundMediaImage` | Pending · `src/components/views/inbox/thread/InboundMediaImage.jsx` |
| EXPORT0579 | `src/components/views/inbox/thread/InboundMediaLoader.jsx / InboundMediaLoader` | Pending · `src/components/views/inbox/thread/InboundMediaLoader.jsx` |
| EXPORT0580 | `src/components/views/inbox/thread/InboundMediaVideo.jsx / InboundMediaVideo` | Pending · `src/components/views/inbox/thread/InboundMediaVideo.jsx` |
| EXPORT0581 | `src/components/views/inbox/thread/MediaChip.jsx / MediaChip` | Pending · `src/components/views/inbox/thread/MediaChip.jsx` |
| EXPORT0582 | `src/components/views/inbox/thread/MessageBubble.jsx / MessageBubble` | Pending · `src/components/views/inbox/thread/MessageBubble.jsx` |
| EXPORT0583 | `src/components/views/inbox/thread/NumberStoppedBanner.jsx / NumberStoppedBanner` | Pending · `src/components/views/inbox/thread/NumberStoppedBanner.jsx` |
| EXPORT0584 | `src/components/views/inbox/thread/NumberStoppedBanner.jsx / isThreadWhatsappStopped` | Pending · `src/components/views/inbox/thread/NumberStoppedBanner.jsx` |
| EXPORT0585 | `src/components/views/inbox/thread/ReactionLine.jsx / ReactionLine` | Pending · `src/components/views/inbox/thread/ReactionLine.jsx` |
| EXPORT0586 | `src/components/views/inbox/thread/StaffBookedNote.jsx / StaffBookedNote` | Pending · `src/components/views/inbox/thread/StaffBookedNote.jsx` |
| EXPORT0587 | `src/components/views/inbox/thread/StoredInboundMedia.jsx / StoredInboundMedia` | Pending · `src/components/views/inbox/thread/StoredInboundMedia.jsx` |
| EXPORT0588 | `src/components/views/inbox/thread/StoredInboundMedia.jsx / isShowableMime` | Pending · `src/components/views/inbox/thread/StoredInboundMedia.jsx` |
| EXPORT0589 | `src/components/views/inbox/thread/TemplatePicker.jsx / TemplatePicker` | Pending · `src/components/views/inbox/thread/TemplatePicker.jsx` |
| EXPORT0590 | `src/components/views/inbox/thread/UnstoredInboundMedia.jsx / UnstoredInboundMedia` | Pending · `src/components/views/inbox/thread/UnstoredInboundMedia.jsx` |
| EXPORT0591 | `src/components/views/inbox/thread/WhyHeldExplainer.jsx / WhyHeldExplainer` | Pending · `src/components/views/inbox/thread/WhyHeldExplainer.jsx` |
| EXPORT0592 | `src/components/views/inbox/thread/WhyHeldExplainer.jsx / whyHeld` | Pending · `src/components/views/inbox/thread/WhyHeldExplainer.jsx` |
| EXPORT0593 | `src/components/views/inbox/thread/WindowClosedBanner.jsx / WindowClosedBanner` | Pending · `src/components/views/inbox/thread/WindowClosedBanner.jsx` |
| EXPORT0594 | `src/components/views/inbox/thread/careSuggestion.ts / suggestCare` | Pending · `src/components/views/inbox/thread/careSuggestion.ts` |
| EXPORT0595 | `src/components/views/inbox/thread/careSuggestion.ts / suggestedDog` | Pending · `src/components/views/inbox/thread/careSuggestion.ts` |
| EXPORT0596 | `src/components/views/inbox/thread/groupThreadReactions.ts / groupThreadReactions` | Pending · `src/components/views/inbox/thread/groupThreadReactions.ts` |
| EXPORT0597 | `src/components/views/inbox/thread/mediaLoad.ts / canLoadInboundMedia` | Pending · `src/components/views/inbox/thread/mediaLoad.ts` |
| EXPORT0598 | `src/components/views/inbox/thread/mediaLoad.ts / msUntilLoadOffered` | Pending · `src/components/views/inbox/thread/mediaLoad.ts` |
| EXPORT0599 | `src/components/views/inbox/thread/messageContent.ts / isReminderConfirm` | Pending · `src/components/views/inbox/thread/messageContent.ts` |
| EXPORT0600 | `src/components/views/inbox/thread/messageContent.ts / mediaPresentation` | Pending · `src/components/views/inbox/thread/messageContent.ts` |
| EXPORT0601 | `src/components/views/inbox/thread/messageContent.ts / parseMessageContent` | Pending · `src/components/views/inbox/thread/messageContent.ts` |
| EXPORT0602 | `src/components/views/inbox/thread/messageContent.ts / presentTemplate` | Pending · `src/components/views/inbox/thread/messageContent.ts` |
| EXPORT0603 | `src/components/views/inbox/thread/messageContent.ts / previewMessageText` | Pending · `src/components/views/inbox/thread/messageContent.ts` |
| EXPORT0604 | `src/components/views/inbox/thread/messageContent.ts / textForSmsRetry` | Pending · `src/components/views/inbox/thread/messageContent.ts` |
| EXPORT0605 | `src/components/views/inbox/thread/staffBookingNotes.ts / staffBookingNoteText` | Pending · `src/components/views/inbox/thread/staffBookingNotes.ts` |
| EXPORT0606 | `src/components/views/inbox/thread/staffBookingNotes.ts / staffBookingNotes` | Pending · `src/components/views/inbox/thread/staffBookingNotes.ts` |
| EXPORT0607 | `src/components/views/inbox/thread/whyHeld.js / whyHeld` | Pending · `src/components/views/inbox/thread/whyHeld.js` |
| EXPORT0608 | `src/components/views/inbox/workspace/BookingCustomerPane.jsx / BookingCustomerPane` | Pending · `src/components/views/inbox/workspace/BookingCustomerPane.jsx` |
| EXPORT0609 | `src/components/views/inbox/workspace/ConversationPane.jsx / ConversationPane` | Pending · `src/components/views/inbox/workspace/ConversationPane.jsx` |
| EXPORT0610 | `src/components/views/inbox/workspace/InboxMenu.jsx / InboxMenu` | Pending · `src/components/views/inbox/workspace/InboxMenu.jsx` |
| EXPORT0611 | `src/components/views/inbox/workspace/InboxWorkspaceController.jsx / InboxView` | Pending · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx` |
| EXPORT0612 | `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx / InboxWorkspaceShell` | Pending · `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx` |
| EXPORT0613 | `src/components/views/inbox/workspace/SelectionSummary.jsx / SelectionSummary` | Pending · `src/components/views/inbox/workspace/SelectionSummary.jsx` |
| EXPORT0614 | `src/components/views/inbox/workspace/ThreadPane.jsx / ThreadPane` | Pending · `src/components/views/inbox/workspace/ThreadPane.jsx` |
| EXPORT0615 | `src/components/views/inbox/workspace/dockedRail.ts / isRailDocked` | Pending · `src/components/views/inbox/workspace/dockedRail.ts` |
| EXPORT0616 | `src/components/views/inbox/workspace/dockedRail.ts / useRailDocked` | Pending · `src/components/views/inbox/workspace/dockedRail.ts` |
| EXPORT0617 | `src/components/views/inbox/workspace/inboxListGrouping.ts / conversationActivityAt` | Pending · `src/components/views/inbox/workspace/inboxListGrouping.ts` |
| EXPORT0618 | `src/components/views/inbox/workspace/inboxListGrouping.ts / dayGroupFor` | Pending · `src/components/views/inbox/workspace/inboxListGrouping.ts` |
| EXPORT0619 | `src/components/views/inbox/workspace/inboxListGrouping.ts / groupConversationsByDay` | Pending · `src/components/views/inbox/workspace/inboxListGrouping.ts` |
| EXPORT0620 | `src/components/views/inbox/workspace/inboxListGrouping.ts / previewPrefix` | Pending · `src/components/views/inbox/workspace/inboxListGrouping.ts` |
| EXPORT0621 | `src/components/views/inbox/workspace/inboxListGrouping.ts / rowTimeLabel` | Pending · `src/components/views/inbox/workspace/inboxListGrouping.ts` |
| EXPORT0622 | `src/components/views/inbox/workspace/inboxListGrouping.ts / sortByLastMessage` | Pending · `src/components/views/inbox/workspace/inboxListGrouping.ts` |
| EXPORT0623 | `src/components/views/inbox/workspace/inboxListGrouping.ts / threadDayLabel` | Pending · `src/components/views/inbox/workspace/inboxListGrouping.ts` |
| EXPORT0624 | `src/components/views/inbox/workspace/inboxListModel.ts / countInboxFilters` | Pending · `src/components/views/inbox/workspace/inboxListModel.ts` |
| EXPORT0625 | `src/components/views/inbox/workspace/inboxListModel.ts / countOpenModes` | Pending · `src/components/views/inbox/workspace/inboxListModel.ts` |
| EXPORT0626 | `src/components/views/inbox/workspace/inboxListModel.ts / filterInboxConversations` | Pending · `src/components/views/inbox/workspace/inboxListModel.ts` |
| EXPORT0627 | `src/components/views/inbox/workspace/inboxListModel.ts / parseInboxListFilter` | Pending · `src/components/views/inbox/workspace/inboxListModel.ts` |
| EXPORT0628 | `src/components/views/inbox/workspace/inboxListModel.ts / searchInboxConversations` | Pending · `src/components/views/inbox/workspace/inboxListModel.ts` |
| EXPORT0629 | `src/components/views/inbox/workspace/inboxListModel.ts / splitByClosed` | Pending · `src/components/views/inbox/workspace/inboxListModel.ts` |
| EXPORT0630 | `src/components/views/inbox/workspace/inboxListModel.ts / summariseInboxList` | Pending · `src/components/views/inbox/workspace/inboxListModel.ts` |
| EXPORT0631 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / appendSlotOffer` | Pending · `src/components/views/inbox/workspace/inboxWorkspaceModel.js` |
| EXPORT0632 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / buildDiaryDates` | Pending · `src/components/views/inbox/workspace/inboxWorkspaceModel.js` |
| EXPORT0633 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / formatSlotOffer` | Pending · `src/components/views/inbox/workspace/inboxWorkspaceModel.js` |
| EXPORT0634 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / getConversationPresentation` | Pending · `src/components/views/inbox/workspace/inboxWorkspaceModel.js` |
| EXPORT0635 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / getConversationRowStatus` | Pending · `src/components/views/inbox/workspace/inboxWorkspaceModel.js` |
| EXPORT0636 | `src/components/views/inbox/workspace/selectionModel.ts / selectedChatsLabel` | Pending · `src/components/views/inbox/workspace/selectionModel.ts` |
| EXPORT0637 | `src/components/views/inbox/workspace/selectionModel.ts / selectedHeading` | Pending · `src/components/views/inbox/workspace/selectionModel.ts` |
| EXPORT0638 | `src/components/views/inbox/workspace/selectionModel.ts / selectedNames` | Pending · `src/components/views/inbox/workspace/selectionModel.ts` |
| EXPORT0639 | `src/components/views/inbox/workspace/selectionModel.ts / selectionActionLabel` | Pending · `src/components/views/inbox/workspace/selectionModel.ts` |
| EXPORT0640 | `src/components/views/inbox/workspace/selectionModel.ts / selectionExplainer` | Pending · `src/components/views/inbox/workspace/selectionModel.ts` |
| EXPORT0641 | `src/components/views/inbox/workspace/smsRetryDispatch.ts / dispatchSmsRetry` | Pending · `src/components/views/inbox/workspace/smsRetryDispatch.ts` |
| EXPORT0642 | `src/components/views/inbox/workspace/smsRetryDispatch.ts / smsRetryArgs` | Pending · `src/components/views/inbox/workspace/smsRetryDispatch.ts` |
| EXPORT0643 | `src/components/views/inbox/workspace/useInboxActionHandlers.ts / useInboxActionHandlers` | Pending · `src/components/views/inbox/workspace/useInboxActionHandlers.ts` |
| EXPORT0644 | `src/components/views/inbox/workspace/useInboxDeepLinks.ts / useInboxDeepLinks` | Pending · `src/components/views/inbox/workspace/useInboxDeepLinks.ts` |
| EXPORT0645 | `src/components/views/inbox/workspace/useInboxListState.ts / useInboxListState` | Pending · `src/components/views/inbox/workspace/useInboxListState.ts` |
| EXPORT0646 | `src/components/views/inbox/workspace/useInboxWorkspaceState.js / useInboxWorkspaceState` | Pending · `src/components/views/inbox/workspace/useInboxWorkspaceState.js` |
| EXPORT0647 | `src/components/views/inbox/workspace/useOutboundCompose.ts / useOutboundCompose` | Pending · `src/components/views/inbox/workspace/useOutboundCompose.ts` |
| EXPORT0648 | `src/components/views/reports/BookingHealth.jsx / BookingHealth` | Pending · `src/components/views/reports/BookingHealth.jsx` |
| EXPORT0649 | `src/components/views/reports/CapacityPreventedReport.jsx / CapacityPreventedReport` | Pending · `src/components/views/reports/CapacityPreventedReport.jsx` |
| EXPORT0650 | `src/components/views/reports/CashUpView.jsx / CashUpView` | Pending · `src/components/views/reports/CashUpView.jsx` |
| EXPORT0651 | `src/components/views/reports/CollectedByMethodReport.jsx / CollectedByMethodReport` | Pending · `src/components/views/reports/CollectedByMethodReport.jsx` |
| EXPORT0652 | `src/components/views/reports/CustomerRanking.jsx / CustomerRanking` | Pending · `src/components/views/reports/CustomerRanking.jsx` |
| EXPORT0653 | `src/components/views/reports/DemandPattern.jsx / DemandPattern` | Pending · `src/components/views/reports/DemandPattern.jsx` |
| EXPORT0654 | `src/components/views/reports/FunnelReport.jsx / FunnelReport` | Pending · `src/components/views/reports/FunnelReport.jsx` |
| EXPORT0655 | `src/components/views/reports/KeyInsights.jsx / KeyInsights` | Pending · `src/components/views/reports/KeyInsights.jsx` |
| EXPORT0656 | `src/components/views/reports/OutcomesReport.jsx / OutcomesReport` | Pending · `src/components/views/reports/OutcomesReport.jsx` |
| EXPORT0657 | `src/components/views/reports/ReportWidgets.jsx / DetailedReportsDisclosure` | Pending · `src/components/views/reports/ReportWidgets.jsx` |
| EXPORT0658 | `src/components/views/reports/ReportWidgets.jsx / Kpi` | Pending · `src/components/views/reports/ReportWidgets.jsx` |
| EXPORT0659 | `src/components/views/reports/ReportWidgets.jsx / Section` | Pending · `src/components/views/reports/ReportWidgets.jsx` |
| EXPORT0660 | `src/components/views/reports/ReportWidgets.jsx / Trend` | Pending · `src/components/views/reports/ReportWidgets.jsx` |
| EXPORT0661 | `src/components/views/reports/ReportsBacklog.jsx / ReportsBacklog` | Pending · `src/components/views/reports/ReportsBacklog.jsx` |
| EXPORT0662 | `src/components/views/reports/ReportsInsightsView.jsx / ReportsInsightsView` | Pending · `src/components/views/reports/ReportsInsightsView.jsx` |
| EXPORT0663 | `src/components/views/reports/ReportsLayout.jsx / ReportsLayout` | Pending · `src/components/views/reports/ReportsLayout.jsx` |
| EXPORT0664 | `src/components/views/reports/RetentionReport.jsx / RetentionReport` | Pending · `src/components/views/reports/RetentionReport.jsx` |
| EXPORT0665 | `src/components/views/reports/RevenueTrend.jsx / RevenueTrend` | Pending · `src/components/views/reports/RevenueTrend.jsx` |
| EXPORT0666 | `src/components/views/reports/ServiceMix.jsx / ServiceMix` | Pending · `src/components/views/reports/ServiceMix.jsx` |
| EXPORT0667 | `src/components/views/reports/ServiceValueReport.jsx / ServiceValueReport` | Pending · `src/components/views/reports/ServiceValueReport.jsx` |
| EXPORT0668 | `src/components/views/reports/SlotFillReport.jsx / SlotFillReport` | Pending · `src/components/views/reports/SlotFillReport.jsx` |
| EXPORT0669 | `src/components/views/reports/SourceMixReport.jsx / SourceMixReport` | Pending · `src/components/views/reports/SourceMixReport.jsx` |
| EXPORT0670 | `src/components/views/reports/WeeklyCashUp.jsx / WeeklyCashUp` | Pending · `src/components/views/reports/WeeklyCashUp.jsx` |
| EXPORT0671 | `src/components/views/reports/useWeeklyCashUp.js / useWeeklyCashUp` | Pending · `src/components/views/reports/useWeeklyCashUp.js` |
| EXPORT0672 | `src/components/views/settings/AccountSettings.jsx / AccountSettings` | Pending · `src/components/views/settings/AccountSettings.jsx` |
| EXPORT0673 | `src/components/views/settings/AiWhatsAppSettings.jsx / AiWhatsAppSettings` | Pending · `src/components/views/settings/AiWhatsAppSettings.jsx` |
| EXPORT0674 | `src/components/views/settings/BookingRulesSettings.jsx / BookingRulesSettings` | Pending · `src/components/views/settings/BookingRulesSettings.jsx` |
| EXPORT0675 | `src/components/views/settings/BusinessSettings.jsx / BusinessSettings` | Pending · `src/components/views/settings/BusinessSettings.jsx` |
| EXPORT0676 | `src/components/views/settings/CalendarSettings.jsx / CalendarSettings` | Pending · `src/components/views/settings/CalendarSettings.jsx` |
| EXPORT0677 | `src/components/views/settings/CapacitySettings.jsx / CapacitySettings` | Pending · `src/components/views/settings/CapacitySettings.jsx` |
| EXPORT0678 | `src/components/views/settings/CustomerPortalSettings.jsx / CustomerPortalSettings` | Pending · `src/components/views/settings/CustomerPortalSettings.jsx` |
| EXPORT0679 | `src/components/views/settings/DeviceNotifications.jsx / DeviceNotifications` | Pending · `src/components/views/settings/DeviceNotifications.jsx` |
| EXPORT0680 | `src/components/views/settings/HolidaySettings.tsx / HolidaySettings` | Pending · `src/components/views/settings/HolidaySettings.tsx` |
| EXPORT0681 | `src/components/views/settings/HoursSettings.jsx / HoursSettings` | Pending · `src/components/views/settings/HoursSettings.jsx` |
| EXPORT0682 | `src/components/views/settings/NotificationSettings.jsx / NotificationSettings` | Pending · `src/components/views/settings/NotificationSettings.jsx` |
| EXPORT0683 | `src/components/views/settings/PricingSettings.jsx / PricingSettings` | Pending · `src/components/views/settings/PricingSettings.jsx` |
| EXPORT0684 | `src/components/views/settings/TeamSettings.jsx / TeamSettings` | Pending · `src/components/views/settings/TeamSettings.jsx` |
| EXPORT0685 | `src/components/views/settings/shared.jsx / Card` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0686 | `src/components/views/settings/shared.jsx / CardBody` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0687 | `src/components/views/settings/shared.jsx / CardHead` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0688 | `src/components/views/settings/shared.jsx / InlineField` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0689 | `src/components/views/settings/shared.jsx / ReadOnlyNotice` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0690 | `src/components/views/settings/shared.jsx / SaveButton` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0691 | `src/components/views/settings/shared.jsx / SaveStatus` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0692 | `src/components/views/settings/shared.jsx / SettingRow` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0693 | `src/components/views/settings/shared.jsx / Toggle` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0694 | `src/components/views/settings/shared.jsx / isValidEmail` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0695 | `src/components/views/settings/shared.jsx / useAutosaveStatus` | Pending · `src/components/views/settings/shared.jsx` |
| EXPORT0696 | `src/components/views/today/AvailabilityModal.jsx / AvailabilityModal` | Pending · `src/components/views/today/AvailabilityModal.jsx` |
| EXPORT0697 | `src/components/views/today/AwaitingDepositsCard.jsx / AwaitingDepositsCard` | Pending · `src/components/views/today/AwaitingDepositsCard.jsx` |
| EXPORT0698 | `src/components/views/today/ClosingChecklist.jsx / ClosingChecklist` | Pending · `src/components/views/today/ClosingChecklist.jsx` |
| EXPORT0699 | `src/components/views/today/EndOfDayFacts.jsx / EndOfDayFacts` | Pending · `src/components/views/today/EndOfDayFacts.jsx` |
| EXPORT0700 | `src/components/views/today/MiniInvoiceModal.jsx / MiniInvoiceModal` | Pending · `src/components/views/today/MiniInvoiceModal.jsx` |
| EXPORT0701 | `src/components/views/today/MissingSizeNotice.jsx / MissingSizeNotice` | Pending · `src/components/views/today/MissingSizeNotice.jsx` |
| EXPORT0702 | `src/components/views/today/NeedsAttentionSummary.jsx / NeedsAttentionSummary` | Pending · `src/components/views/today/NeedsAttentionSummary.jsx` |
| EXPORT0703 | `src/components/views/today/TodayEmptyState.jsx / TodayEmptyState` | Pending · `src/components/views/today/TodayEmptyState.jsx` |
| EXPORT0704 | `src/components/views/today/TodayEmptyState.jsx / describeDay` | Pending · `src/components/views/today/TodayEmptyState.jsx` |
| EXPORT0705 | `src/components/views/today/TodayHeader.jsx / TodayHeader` | Pending · `src/components/views/today/TodayHeader.jsx` |
| EXPORT0706 | `src/components/views/today/UnknownStatusRecovery.jsx / UnknownStatusRecovery` | Pending · `src/components/views/today/UnknownStatusRecovery.jsx` |
| EXPORT0707 | `src/components/views/today/WaitlistStrip.jsx / WaitlistStrip` | Pending · `src/components/views/today/WaitlistStrip.jsx` |
| EXPORT0708 | `src/components/views/today/dayOverview.ts / dayOverview` | Pending · `src/components/views/today/dayOverview.ts` |
| EXPORT0709 | `src/components/views/today/parts.jsx / Chip` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0710 | `src/components/views/today/parts.jsx / PaymentState` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0711 | `src/components/views/today/parts.jsx / PrimaryButton` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0712 | `src/components/views/today/parts.jsx / SecondaryButton` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0713 | `src/components/views/today/parts.jsx / TertiaryLink` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0714 | `src/components/views/today/parts.jsx / confirmationLabel` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0715 | `src/components/views/today/parts.jsx / dogCountLabel` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0716 | `src/components/views/today/parts.jsx / firstName` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0717 | `src/components/views/today/parts.jsx / formatLondonTime` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0718 | `src/components/views/today/parts.jsx / formatMoney` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0719 | `src/components/views/today/parts.jsx / serviceLabel` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0720 | `src/components/views/today/parts.jsx / telephoneHref` | Pending · `src/components/views/today/parts.jsx` |
| EXPORT0721 | `src/components/views/today/stack/CheckoutChain.jsx / CheckoutChain` | Pending · `src/components/views/today/stack/CheckoutChain.jsx` |
| EXPORT0722 | `src/components/views/today/stack/CollectedSummary.jsx / CollectedSummary` | Pending · `src/components/views/today/stack/CollectedSummary.jsx` |
| EXPORT0723 | `src/components/views/today/stack/DayStack.jsx / DayStack` | Pending · `src/components/views/today/stack/DayStack.jsx` |
| EXPORT0724 | `src/components/views/today/stack/HouseholdCard.jsx / HouseholdCard` | Pending · `src/components/views/today/stack/HouseholdCard.jsx` |
| EXPORT0725 | `src/components/views/today/stack/PriceField.jsx / PriceField` | Pending · `src/components/views/today/stack/PriceField.jsx` |
| EXPORT0726 | `src/components/views/today/stack/StackActions.jsx / StackActions` | Pending · `src/components/views/today/stack/StackActions.jsx` |
| EXPORT0727 | `src/components/views/today/stack/StackCard.jsx / DetailRow` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| EXPORT0728 | `src/components/views/today/stack/StackCard.jsx / SafetyNote` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| EXPORT0729 | `src/components/views/today/stack/StackCard.jsx / StackCard` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| EXPORT0730 | `src/components/views/today/stack/StackCard.jsx / cardDogName` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| EXPORT0731 | `src/components/views/today/stack/StackCard.jsx / cardMark` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| EXPORT0732 | `src/components/views/today/stack/StackCard.jsx / dogSafetyFacts` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| EXPORT0733 | `src/components/views/today/stack/StackCard.jsx / markState` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| EXPORT0734 | `src/components/views/today/stack/StackCard.jsx / useUndeliveredNotice` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| EXPORT0735 | `src/components/views/today/stack/householdArrivals.ts / groupArrivals` | Pending · `src/components/views/today/stack/householdArrivals.ts` |
| EXPORT0736 | `src/components/views/today/stack/stackLayout.ts / stackLayout` | Pending · `src/components/views/today/stack/stackLayout.ts` |
| EXPORT0737 | `src/components/views/today/stack/terminalContext.js / useSquareTerminalContext` | Pending · `src/components/views/today/stack/terminalContext.js` |
| EXPORT0738 | `src/components/views/today/stack/undeliveredNotice.ts / undeliveredNotice` | Pending · `src/components/views/today/stack/undeliveredNotice.ts` |
| EXPORT0739 | `src/components/views/today/stack/useReducedMotion.js / useReducedMotion` | Pending · `src/components/views/today/stack/useReducedMotion.js` |
| EXPORT0740 | `src/components/views/today/stack/useStackGeometry.js / measureLiftFrame` | Pending · `src/components/views/today/stack/useStackGeometry.js` |
| EXPORT0741 | `src/components/views/today/stack/useStackGeometry.js / useSplitPane` | Pending · `src/components/views/today/stack/useStackGeometry.js` |
| EXPORT0742 | `src/components/views/today/stack/useStackGeometry.js / useStripHeights` | Pending · `src/components/views/today/stack/useStackGeometry.js` |
| EXPORT0743 | `src/components/views/today/useBookingActions.ts / useBookingActions` | Pending · `src/components/views/today/useBookingActions.ts` |
| EXPORT0744 | `src/constants/breeds.ts / getSizeForBreed` | Pending · `src/constants/breeds.ts` |
| EXPORT0745 | `src/constants/index.ts / bookedOrNullStatusOr` | Pending · `src/constants/index.ts` |
| EXPORT0746 | `src/constants/index.ts / createDefaultBookingRules` | Pending · `src/constants/index.ts` |
| EXPORT0747 | `src/constants/index.ts / createDefaultSalonConfig` | Pending · `src/constants/index.ts` |
| EXPORT0748 | `src/constants/index.ts / createDefaultSalonSettings` | Pending · `src/constants/index.ts` |
| EXPORT0749 | `src/constants/index.ts / depositForDogsPence` | Pending · `src/constants/index.ts` |
| EXPORT0750 | `src/constants/index.ts / getSizeForBreed` | Pending · `src/constants/index.ts` |
| EXPORT0751 | `src/constants/index.ts / getStatusDisplay` | Pending · `src/constants/index.ts` |
| EXPORT0752 | `src/constants/index.ts / isActiveBooking` | Pending · `src/constants/index.ts` |
| EXPORT0753 | `src/constants/index.ts / isNoShowReason` | Pending · `src/constants/index.ts` |
| EXPORT0754 | `src/constants/index.ts / isStackVisibleStatus` | Pending · `src/constants/index.ts` |
| EXPORT0755 | `src/constants/index.ts / isTerminalStatus` | Pending · `src/constants/index.ts` |
| EXPORT0756 | `src/constants/index.ts / keepingNullStatusOr` | Pending · `src/constants/index.ts` |
| EXPORT0757 | `src/constants/index.ts / mergeSalonSettings` | Pending · `src/constants/index.ts` |
| EXPORT0758 | `src/constants/index.ts / nextStatus` | Pending · `src/constants/index.ts` |
| EXPORT0759 | `src/constants/index.ts / occupyingStatusOr` | Pending · `src/constants/index.ts` |
| EXPORT0760 | `src/constants/salon.ts / bookedOrNullStatusOr` | Pending · `src/constants/salon.ts` |
| EXPORT0761 | `src/constants/salon.ts / depositForDogsPence` | Pending · `src/constants/salon.ts` |
| EXPORT0762 | `src/constants/salon.ts / getAddonPrice` | Pending · `src/constants/salon.ts` |
| EXPORT0763 | `src/constants/salon.ts / getAddonsTotal` | Pending · `src/constants/salon.ts` |
| EXPORT0764 | `src/constants/salon.ts / getStatusDisplay` | Pending · `src/constants/salon.ts` |
| EXPORT0765 | `src/constants/salon.ts / isActiveBooking` | Pending · `src/constants/salon.ts` |
| EXPORT0766 | `src/constants/salon.ts / isNoShowReason` | Pending · `src/constants/salon.ts` |
| EXPORT0767 | `src/constants/salon.ts / isStackVisibleStatus` | Pending · `src/constants/salon.ts` |
| EXPORT0768 | `src/constants/salon.ts / isTerminalStatus` | Pending · `src/constants/salon.ts` |
| EXPORT0769 | `src/constants/salon.ts / keepingNullStatusOr` | Pending · `src/constants/salon.ts` |
| EXPORT0770 | `src/constants/salon.ts / nextStatus` | Pending · `src/constants/salon.ts` |
| EXPORT0771 | `src/constants/salon.ts / occupyingStatusOr` | Pending · `src/constants/salon.ts` |
| EXPORT0772 | `src/constants/salon.ts / paymentMethodLabel` | Pending · `src/constants/salon.ts` |
| EXPORT0773 | `src/constants/salonSettings.ts / createDefaultBookingRules` | Pending · `src/constants/salonSettings.ts` |
| EXPORT0774 | `src/constants/salonSettings.ts / createDefaultSalonConfig` | Pending · `src/constants/salonSettings.ts` |
| EXPORT0775 | `src/constants/salonSettings.ts / createDefaultSalonSettings` | Pending · `src/constants/salonSettings.ts` |
| EXPORT0776 | `src/constants/salonSettings.ts / mergeSalonSettings` | Pending · `src/constants/salonSettings.ts` |
| EXPORT0777 | `src/constants/whatsappTemplates.js / buildTemplateParams` | Pending · `src/constants/whatsappTemplates.js` |
| EXPORT0778 | `src/contexts/SalonContext.tsx / SalonProvider` | Pending · `src/contexts/SalonContext.tsx` |
| EXPORT0779 | `src/contexts/SalonContext.tsx / useSalon` | Pending · `src/contexts/SalonContext.tsx` |
| EXPORT0780 | `src/contexts/SalonContext.tsx / useSalonPricing` | Pending · `src/contexts/SalonContext.tsx` |
| EXPORT0781 | `src/contexts/ToastContext.jsx / ToastProvider` | Pending · `src/contexts/ToastContext.jsx` |
| EXPORT0782 | `src/contexts/ToastContext.jsx / useToast` | Pending · `src/contexts/ToastContext.jsx` |
| EXPORT0783 | `src/data/sampleWaitlist.ts / sampleWaitlistEntries` | Pending · `src/data/sampleWaitlist.ts` |
| EXPORT0784 | `src/designSystemHealth/ratchets.ts / belowFloor` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0785 | `src/designSystemHealth/ratchets.ts / countColourLiterals` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0786 | `src/designSystemHealth/ratchets.ts / countHandRolledDialogs` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0787 | `src/designSystemHealth/ratchets.ts / countMenusAndToggles` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0788 | `src/designSystemHealth/ratchets.ts / countOffScale` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0789 | `src/designSystemHealth/ratchets.ts / countRawButtons` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0790 | `src/designSystemHealth/ratchets.ts / countRawFormControls` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0791 | `src/designSystemHealth/ratchets.ts / lowerCeilingsInSource` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0792 | `src/designSystemHealth/ratchets.ts / measureColourLiterals` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0793 | `src/designSystemHealth/ratchets.ts / measureHandRolledDialogs` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0794 | `src/designSystemHealth/ratchets.ts / measureMenusAndToggles` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0795 | `src/designSystemHealth/ratchets.ts / measureOffScale` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0796 | `src/designSystemHealth/ratchets.ts / measureRawButtons` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0797 | `src/designSystemHealth/ratchets.ts / measureRawFormControls` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0798 | `src/designSystemHealth/ratchets.ts / measureSmallText` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0799 | `src/designSystemHealth/ratchets.ts / namedSizeStragglers` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0800 | `src/designSystemHealth/ratchets.ts / openingTag` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0801 | `src/designSystemHealth/ratchets.ts / sourceFiles` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0802 | `src/designSystemHealth/ratchets.ts / topFiles` | Pending · `src/designSystemHealth/ratchets.ts` |
| EXPORT0803 | `src/engine/awaitingReply.ts / awaitingReplyCutoff` | Pending · `src/engine/awaitingReply.ts` |
| EXPORT0804 | `src/engine/awaitingReply.ts / customerWroteLast` | Pending · `src/engine/awaitingReply.ts` |
| EXPORT0805 | `src/engine/awaitingReply.ts / isAwaitingReply` | Pending · `src/engine/awaitingReply.ts` |
| EXPORT0806 | `src/engine/bookingConfirmation.ts / confirmationChoiceAvailable` | Pending · `src/engine/bookingConfirmation.ts` |
| EXPORT0807 | `src/engine/bookingConfirmation.ts / confirmationOutcome` | Pending · `src/engine/bookingConfirmation.ts` |
| EXPORT0808 | `src/engine/bookingConfirmation.ts / confirmationServiceLabel` | Pending · `src/engine/bookingConfirmation.ts` |
| EXPORT0809 | `src/engine/bookingConfirmation.ts / preferredConfirmationService` | Pending · `src/engine/bookingConfirmation.ts` |
| EXPORT0810 | `src/engine/bookingCreator.ts / bookedLine` | Pending · `src/engine/bookingCreator.ts` |
| EXPORT0811 | `src/engine/bookingPolicy.ts / actionRefusalCopy` | Pending · `src/engine/bookingPolicy.ts` |
| EXPORT0812 | `src/engine/bookingPolicy.ts / countableIncidents` | Pending · `src/engine/bookingPolicy.ts` |
| EXPORT0813 | `src/engine/bookingPolicy.ts / depositLabel` | Pending · `src/engine/bookingPolicy.ts` |
| EXPORT0814 | `src/engine/bookingPolicy.ts / incidentsInRollingYear` | Pending · `src/engine/bookingPolicy.ts` |
| EXPORT0815 | `src/engine/bookingPolicy.ts / isDepositCheckDue` | Pending · `src/engine/bookingPolicy.ts` |
| EXPORT0816 | `src/engine/bookingPolicy.ts / remainingReschedulesLabel` | Pending · `src/engine/bookingPolicy.ts` |
| EXPORT0817 | `src/engine/bookingPolicy.ts / visitStatusView` | Pending · `src/engine/bookingPolicy.ts` |
| EXPORT0818 | `src/engine/bookingReceipt.ts / buildTerminalSummary` | Pending · `src/engine/bookingReceipt.ts` |
| EXPORT0819 | `src/engine/bookingReceipt.ts / pickHero` | Pending · `src/engine/bookingReceipt.ts` |
| EXPORT0820 | `src/engine/bookingReceipt.ts / receiptChangeGuidance` | Pending · `src/engine/bookingReceipt.ts` |
| EXPORT0821 | `src/engine/bookingReceipt.ts / restoredBooking` | Pending · `src/engine/bookingReceipt.ts` |
| EXPORT0822 | `src/engine/bookingReceipt.ts / terminalKind` | Pending · `src/engine/bookingReceipt.ts` |
| EXPORT0823 | `src/engine/bookingRecovery.ts / captureBooking` | Pending · `src/engine/bookingRecovery.ts` |
| EXPORT0824 | `src/engine/bookingRecovery.ts / completeBookingIds` | Pending · `src/engine/bookingRecovery.ts` |
| EXPORT0825 | `src/engine/bookingRecovery.ts / knownBookingRefusal` | Pending · `src/engine/bookingRecovery.ts` |
| EXPORT0826 | `src/engine/bookingRecovery.ts / pendingBooking` | Pending · `src/engine/bookingRecovery.ts` |
| EXPORT0827 | `src/engine/bookingRecovery.ts / recoverBooking` | Pending · `src/engine/bookingRecovery.ts` |
| EXPORT0828 | `src/engine/bookingRules.ts / buildMarkPaidPatch` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0829 | `src/engine/bookingRules.ts / computeBookingPricing` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0830 | `src/engine/bookingRules.ts / getAllowedServicesForSize` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0831 | `src/engine/bookingRules.ts / getDogByIdOrName` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0832 | `src/engine/bookingRules.ts / getHumanByIdOrName` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0833 | `src/engine/bookingRules.ts / getServicePriceAmount` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0834 | `src/engine/bookingRules.ts / getServicePriceLabel` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0835 | `src/engine/bookingRules.ts / isCountableBooking` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0836 | `src/engine/bookingRules.ts / isServiceSupportedForSize` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0837 | `src/engine/bookingRules.ts / looksLikeUuid` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0838 | `src/engine/bookingRules.ts / normalizeServiceForSize` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0839 | `src/engine/bookingRules.ts / resolveBookingDisplay` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0840 | `src/engine/bookingRules.ts / resolveServicePricePence` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0841 | `src/engine/bookingRules.ts / toLocalDateStr` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0842 | `src/engine/bookingRules.ts / validateDepositAmount` | Pending · `src/engine/bookingRules.ts` |
| EXPORT0843 | `src/engine/capacity.ts / canBookSlot` | Pending · `src/engine/capacity.ts` |
| EXPORT0844 | `src/engine/capacity.ts / computeSlotCapacities` | Pending · `src/engine/capacity.ts` |
| EXPORT0845 | `src/engine/capacity.ts / findGroupedSlots` | Pending · `src/engine/capacity.ts` |
| EXPORT0846 | `src/engine/capacity.ts / getBookableSeatCount` | Pending · `src/engine/capacity.ts` |
| EXPORT0847 | `src/engine/capacity.ts / getMaxSeatsForSlot` | Pending · `src/engine/capacity.ts` |
| EXPORT0848 | `src/engine/capacity.ts / getSeatStatesForSlot` | Pending · `src/engine/capacity.ts` |
| EXPORT0849 | `src/engine/capacity.ts / getSeatsNeeded` | Pending · `src/engine/capacity.ts` |
| EXPORT0850 | `src/engine/capacity.ts / getSeatsUsed` | Pending · `src/engine/capacity.ts` |
| EXPORT0851 | `src/engine/capacity.ts / getSeatsUsedMap` | Pending · `src/engine/capacity.ts` |
| EXPORT0852 | `src/engine/capacity.ts / hasLargeDog` | Pending · `src/engine/capacity.ts` |
| EXPORT0853 | `src/engine/capacity.ts / isCapacityRejection` | Pending · `src/engine/capacity.ts` |
| EXPORT0854 | `src/engine/capacity.ts / isEarlyCloseActive` | Pending · `src/engine/capacity.ts` |
| EXPORT0855 | `src/engine/capacityParityFixtures.ts / capFor` | Pending · `src/engine/capacityParityFixtures.ts` |
| EXPORT0856 | `src/engine/cashup.ts / buildWeeklyCashUp` | Pending · `src/engine/cashup.ts` |
| EXPORT0857 | `src/engine/changeDeadline.ts / deadlineAnchorSlot` | Pending · `src/engine/changeDeadline.ts` |
| EXPORT0858 | `src/engine/closedDay.ts / bookingsNeedingRearranging` | Pending · `src/engine/closedDay.ts` |
| EXPORT0859 | `src/engine/closedDay.ts / needsRearranging` | Pending · `src/engine/closedDay.ts` |
| EXPORT0860 | `src/engine/closedDay.ts / rearrangeSummary` | Pending · `src/engine/closedDay.ts` |
| EXPORT0861 | `src/engine/closures.ts / applyClosure` | Pending · `src/engine/closures.ts` |
| EXPORT0862 | `src/engine/closures.ts / bookingsInClosure` | Pending · `src/engine/closures.ts` |
| EXPORT0863 | `src/engine/closures.ts / buildCalendarRows` | Pending · `src/engine/closures.ts` |
| EXPORT0864 | `src/engine/closures.ts / closureForSlot` | Pending · `src/engine/closures.ts` |
| EXPORT0865 | `src/engine/closures.ts / closureLabel` | Pending · `src/engine/closures.ts` |
| EXPORT0866 | `src/engine/closures.ts / closureRangeLabel` | Pending · `src/engine/closures.ts` |
| EXPORT0867 | `src/engine/closures.ts / endTimeOptions` | Pending · `src/engine/closures.ts` |
| EXPORT0868 | `src/engine/closures.ts / isSlotClosed` | Pending · `src/engine/closures.ts` |
| EXPORT0869 | `src/engine/closures.ts / releaseClosure` | Pending · `src/engine/closures.ts` |
| EXPORT0870 | `src/engine/closures.ts / sanitiseClosures` | Pending · `src/engine/closures.ts` |
| EXPORT0871 | `src/engine/closures.ts / slotsCoveredBy` | Pending · `src/engine/closures.ts` |
| EXPORT0872 | `src/engine/closures.ts / validateClosure` | Pending · `src/engine/closures.ts` |
| EXPORT0873 | `src/engine/collectionNotice.ts / blocksCollectionNotice` | Pending · `src/engine/collectionNotice.ts` |
| EXPORT0874 | `src/engine/collectionNotice.ts / collectionNoticeReadiness` | Pending · `src/engine/collectionNotice.ts` |
| EXPORT0875 | `src/engine/collectionNotice.ts / collectionNoticeRoute` | Pending · `src/engine/collectionNotice.ts` |
| EXPORT0876 | `src/engine/collectionNotice.ts / releasesHeldNotice` | Pending · `src/engine/collectionNotice.ts` |
| EXPORT0877 | `src/engine/confirmFailure.ts / categoriseConfirmFailure` | Pending · `src/engine/confirmFailure.ts` |
| EXPORT0878 | `src/engine/confirmFailure.ts / confirmErrorMessage` | Pending · `src/engine/confirmFailure.ts` |
| EXPORT0879 | `src/engine/customerAppointments.ts / appointmentCountdown` | Pending · `src/engine/customerAppointments.ts` |
| EXPORT0880 | `src/engine/customerAppointments.ts / daysBetween` | Pending · `src/engine/customerAppointments.ts` |
| EXPORT0881 | `src/engine/customerAppointments.ts / isAwaited` | Pending · `src/engine/customerAppointments.ts` |
| EXPORT0882 | `src/engine/customerAppointments.ts / onlineMove` | Pending · `src/engine/customerAppointments.ts` |
| EXPORT0883 | `src/engine/customerAppointments.ts / recheckDelay` | Pending · `src/engine/customerAppointments.ts` |
| EXPORT0884 | `src/engine/customerAppointments.ts / splitAppointments` | Pending · `src/engine/customerAppointments.ts` |
| EXPORT0885 | `src/engine/customerAppointments.ts / timeSince` | Pending · `src/engine/customerAppointments.ts` |
| EXPORT0886 | `src/engine/customerAppointments.ts / visitStage` | Pending · `src/engine/customerAppointments.ts` |
| EXPORT0887 | `src/engine/customerName.ts / greetingName` | Pending · `src/engine/customerName.ts` |
| EXPORT0888 | `src/engine/customerName.ts / isPlaceholderName` | Pending · `src/engine/customerName.ts` |
| EXPORT0889 | `src/engine/customerName.ts / realFirstName` | Pending · `src/engine/customerName.ts` |
| EXPORT0890 | `src/engine/dailyBrief.ts / buildDailyBriefBoard` | Pending · `src/engine/dailyBrief.ts` |
| EXPORT0891 | `src/engine/dailyBrief.ts / buildDailyBriefFeed` | Pending · `src/engine/dailyBrief.ts` |
| EXPORT0892 | `src/engine/dailyBrief.ts / buildJourneyActions` | Pending · `src/engine/dailyBrief.ts` |
| EXPORT0893 | `src/engine/dailyBrief.ts / buildMiniInvoicePatch` | Pending · `src/engine/dailyBrief.ts` |
| EXPORT0894 | `src/engine/dailyBrief.ts / paymentVisual` | Pending · `src/engine/dailyBrief.ts` |
| EXPORT0895 | `src/engine/dailyBrief.ts / requiresCareSkipConfirmation` | Pending · `src/engine/dailyBrief.ts` |
| EXPORT0896 | `src/engine/dayStack.ts / adjustCheckoutAmount` | Pending · `src/engine/dayStack.ts` |
| EXPORT0897 | `src/engine/dayStack.ts / buildCollectedRows` | Pending · `src/engine/dayStack.ts` |
| EXPORT0898 | `src/engine/dayStack.ts / buildDayStack` | Pending · `src/engine/dayStack.ts` |
| EXPORT0899 | `src/engine/dayStack.ts / checkoutAmount` | Pending · `src/engine/dayStack.ts` |
| EXPORT0900 | `src/engine/dayStack.ts / checkoutAmountNote` | Pending · `src/engine/dayStack.ts` |
| EXPORT0901 | `src/engine/dayStack.ts / checkoutChain` | Pending · `src/engine/dayStack.ts` |
| EXPORT0902 | `src/engine/dayStack.ts / isTakeableAmount` | Pending · `src/engine/dayStack.ts` |
| EXPORT0903 | `src/engine/dayStack.ts / money` | Pending · `src/engine/dayStack.ts` |
| EXPORT0904 | `src/engine/dayStack.ts / nextCheckoutStep` | Pending · `src/engine/dayStack.ts` |
| EXPORT0905 | `src/engine/dayStack.ts / ownerSurname` | Pending · `src/engine/dayStack.ts` |
| EXPORT0906 | `src/engine/dayStack.ts / parseCheckoutAmount` | Pending · `src/engine/dayStack.ts` |
| EXPORT0907 | `src/engine/dayStack.ts / selectCollected` | Pending · `src/engine/dayStack.ts` |
| EXPORT0908 | `src/engine/dayStack.ts / stackConfirmation` | Pending · `src/engine/dayStack.ts` |
| EXPORT0909 | `src/engine/denials.ts / computeDenialStats` | Pending · `src/engine/denials.ts` |
| EXPORT0910 | `src/engine/denials.ts / friendlyDenialMessage` | Pending · `src/engine/denials.ts` |
| EXPORT0911 | `src/engine/denials.ts / isAccountRefusal` | Pending · `src/engine/denials.ts` |
| EXPORT0912 | `src/engine/denials.ts / mapDenialReason` | Pending · `src/engine/denials.ts` |
| EXPORT0913 | `src/engine/depositOutcome.ts / squareDepositOutcome` | Pending · `src/engine/depositOutcome.ts` |
| EXPORT0914 | `src/engine/deposits.ts / buildAwaitingDeposits` | Pending · `src/engine/deposits.ts` |
| EXPORT0915 | `src/engine/deposits.ts / depositDueByMs` | Pending · `src/engine/deposits.ts` |
| EXPORT0916 | `src/engine/deposits.ts / formatDepositDeadline` | Pending · `src/engine/deposits.ts` |
| EXPORT0917 | `src/engine/deposits.ts / isAwaitingDeposit` | Pending · `src/engine/deposits.ts` |
| EXPORT0918 | `src/engine/deposits.ts / isDepositReference` | Pending · `src/engine/deposits.ts` |
| EXPORT0919 | `src/engine/deposits.ts / outstandingDeposits` | Pending · `src/engine/deposits.ts` |
| EXPORT0920 | `src/engine/deposits.ts / partitionSlotsForHuman` | Pending · `src/engine/deposits.ts` |
| EXPORT0921 | `src/engine/emergencyRebooking.ts / activateDemoEmergencyClosure` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0922 | `src/engine/emergencyRebooking.ts / approveDemoEmergencyNotifications` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0923 | `src/engine/emergencyRebooking.ts / computeEligibleSlotsForVisit` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0924 | `src/engine/emergencyRebooking.ts / demoRetryOrReconcileNotification` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0925 | `src/engine/emergencyRebooking.ts / demoStaffMarkManualAssistance` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0926 | `src/engine/emergencyRebooking.ts / demoStaffRebookVisit` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0927 | `src/engine/emergencyRebooking.ts / demoStaffResolveVisit` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0928 | `src/engine/emergencyRebooking.ts / formatDateUk` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0929 | `src/engine/emergencyRebooking.ts / formatEmergencyReason` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0930 | `src/engine/emergencyRebooking.ts / getDemoEmergencyClosureDashboard` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0931 | `src/engine/emergencyRebooking.ts / listDemoEmergencyClosures` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0932 | `src/engine/emergencyRebooking.ts / previewDemoEmergencyClosure` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0933 | `src/engine/emergencyRebooking.ts / resetDemoEmergencyRebookingStore` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0934 | `src/engine/emergencyRebooking.ts / resolveDemoCustomerInvitation` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0935 | `src/engine/emergencyRebooking.ts / submitDemoCustomerChoice` | Pending · `src/engine/emergencyRebooking.ts` |
| EXPORT0936 | `src/engine/estimatedTotal.ts / estimatedTotalPounds` | Pending · `src/engine/estimatedTotal.ts` |
| EXPORT0937 | `src/engine/expectedRefusal.ts / isExpectedRefusal` | Pending · `src/engine/expectedRefusal.ts` |
| EXPORT0938 | `src/engine/flowSessionSummary.ts / bookingReference` | Pending · `src/engine/flowSessionSummary.ts` |
| EXPORT0939 | `src/engine/flowSessionSummary.ts / dropOffLabel` | Pending · `src/engine/flowSessionSummary.ts` |
| EXPORT0940 | `src/engine/flowSessionSummary.ts / flowSummariesForThread` | Pending · `src/engine/flowSessionSummary.ts` |
| EXPORT0941 | `src/engine/flowSessionSummary.ts / shortDateLabel` | Pending · `src/engine/flowSessionSummary.ts` |
| EXPORT0942 | `src/engine/flowSessionSummary.ts / summariseFlowSession` | Pending · `src/engine/flowSessionSummary.ts` |
| EXPORT0943 | `src/engine/funnel.ts / computeFunnelStats` | Pending · `src/engine/funnel.ts` |
| EXPORT0944 | `src/engine/funnelBlockers.ts / dateStepBlocker` | Pending · `src/engine/funnelBlockers.ts` |
| EXPORT0945 | `src/engine/funnelBlockers.ts / dogStepBlocker` | Pending · `src/engine/funnelBlockers.ts` |
| EXPORT0946 | `src/engine/funnelBlockers.ts / isSelectableDog` | Pending · `src/engine/funnelBlockers.ts` |
| EXPORT0947 | `src/engine/holidayNotice.ts / formatHolidayDate` | Pending · `src/engine/holidayNotice.ts` |
| EXPORT0948 | `src/engine/holidayNotice.ts / holidayCopy` | Pending · `src/engine/holidayNotice.ts` |
| EXPORT0949 | `src/engine/holidayNotice.ts / isHolidayDate` | Pending · `src/engine/holidayNotice.ts` |
| EXPORT0950 | `src/engine/holidayNotice.ts / londonDate` | Pending · `src/engine/holidayNotice.ts` |
| EXPORT0951 | `src/engine/holidayNotice.ts / scheduleHolidayNotices` | Pending · `src/engine/holidayNotice.ts` |
| EXPORT0952 | `src/engine/immediateBooking.ts / allocationIsImmediate` | Pending · `src/engine/immediateBooking.ts` |
| EXPORT0953 | `src/engine/immediateBooking.ts / isBeforeImmediateCutoff` | Pending · `src/engine/immediateBooking.ts` |
| EXPORT0954 | `src/engine/lifecycleStamps.ts / applyLifecycleStamps` | Pending · `src/engine/lifecycleStamps.ts` |
| EXPORT0955 | `src/engine/londonTime.ts / londonDateStr` | Pending · `src/engine/londonTime.ts` |
| EXPORT0956 | `src/engine/londonTime.ts / londonNowParts` | Pending · `src/engine/londonTime.ts` |
| EXPORT0957 | `src/engine/londonTime.ts / londonOffsetMs` | Pending · `src/engine/londonTime.ts` |
| EXPORT0958 | `src/engine/londonTime.ts / londonWallClockToUtcMs` | Pending · `src/engine/londonTime.ts` |
| EXPORT0959 | `src/engine/measurementWindow.ts / measurementWindow` | Pending · `src/engine/measurementWindow.ts` |
| EXPORT0960 | `src/engine/needsAttention.ts / ageLabel` | Pending · `src/engine/needsAttention.ts` |
| EXPORT0961 | `src/engine/needsAttention.ts / attentionDetail` | Pending · `src/engine/needsAttention.ts` |
| EXPORT0962 | `src/engine/needsAttention.ts / buildNeedsAttention` | Pending · `src/engine/needsAttention.ts` |
| EXPORT0963 | `src/engine/needsAttention.ts / classifyNeedsAttention` | Pending · `src/engine/needsAttention.ts` |
| EXPORT0964 | `src/engine/needsAttention.ts / daysBetweenDateStrings` | Pending · `src/engine/needsAttention.ts` |
| EXPORT0965 | `src/engine/nextAvailableSlot.ts / findNextAvailableSlot` | Pending · `src/engine/nextAvailableSlot.ts` |
| EXPORT0966 | `src/engine/nextAvailableSlot.ts / isOnlineBookableDog` | Pending · `src/engine/nextAvailableSlot.ts` |
| EXPORT0967 | `src/engine/occupancy.ts / excludeCancelled` | Pending · `src/engine/occupancy.ts` |
| EXPORT0968 | `src/engine/onTheWay.ts / detectOnTheWay` | Pending · `src/engine/onTheWay.ts` |
| EXPORT0969 | `src/engine/onTheWay.ts / latestOnTheWaySignal` | Pending · `src/engine/onTheWay.ts` |
| EXPORT0970 | `src/engine/pricing.ts / computeRevenue` | Pending · `src/engine/pricing.ts` |
| EXPORT0971 | `src/engine/rebookDraft.ts / rebookDraft` | Pending · `src/engine/rebookDraft.ts` |
| EXPORT0972 | `src/engine/reminderFailure.ts / applyReminderFailures` | Pending · `src/engine/reminderFailure.ts` |
| EXPORT0973 | `src/engine/reminderFailure.ts / failedReminderBookingIds` | Pending · `src/engine/reminderFailure.ts` |
| EXPORT0974 | `src/engine/repeatBooking.ts / initialRepeatMode` | Pending · `src/engine/repeatBooking.ts` |
| EXPORT0975 | `src/engine/repeatBooking.ts / lastVisitEntries` | Pending · `src/engine/repeatBooking.ts` |
| EXPORT0976 | `src/engine/repeatBooking.ts / readRepeatEntries` | Pending · `src/engine/repeatBooking.ts` |
| EXPORT0977 | `src/engine/repeatBooking.ts / repeatLandingStep` | Pending · `src/engine/repeatBooking.ts` |
| EXPORT0978 | `src/engine/repeatBooking.ts / resolveRepeatSeed` | Pending · `src/engine/repeatBooking.ts` |
| EXPORT0979 | `src/engine/replyConfirmation.ts / applyChatConfirmations` | Pending · `src/engine/replyConfirmation.ts` |
| EXPORT0980 | `src/engine/replyConfirmation.ts / detectReplyConfirmation` | Pending · `src/engine/replyConfirmation.ts` |
| EXPORT0981 | `src/engine/replyConfirmation.ts / hasConfirmationBlocker` | Pending · `src/engine/replyConfirmation.ts` |
| EXPORT0982 | `src/engine/replyConfirmation.ts / latestReplyConfirmation` | Pending · `src/engine/replyConfirmation.ts` |
| EXPORT0983 | `src/engine/reportsAnalytics.ts / actualGroomMinutes` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0984 | `src/engine/reportsAnalytics.ts / attributionRole` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0985 | `src/engine/reportsAnalytics.ts / computeCollectedByMethod` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0986 | `src/engine/reportsAnalytics.ts / computeOutcomes` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0987 | `src/engine/reportsAnalytics.ts / computeRetentionCandidates` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0988 | `src/engine/reportsAnalytics.ts / computeServiceValue` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0989 | `src/engine/reportsAnalytics.ts / computeSlotFill` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0990 | `src/engine/reportsAnalytics.ts / computeSlotLevers` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0991 | `src/engine/reportsAnalytics.ts / computeSourceMix` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0992 | `src/engine/reportsAnalytics.ts / isLateCancellation` | Pending · `src/engine/reportsAnalytics.ts` |
| EXPORT0993 | `src/engine/safetyOrder.ts / orderSafetyFacts` | Pending · `src/engine/safetyOrder.ts` |
| EXPORT0994 | `src/engine/safetyOrder.ts / safetyLevel` | Pending · `src/engine/safetyOrder.ts` |
| EXPORT0995 | `src/engine/salonBoard.ts / buildAttentionSummary` | Pending · `src/engine/salonBoard.ts` |
| EXPORT0996 | `src/engine/salonBoard.ts / buildBoardTokens` | Pending · `src/engine/salonBoard.ts` |
| EXPORT0997 | `src/engine/salonBoard.ts / buildZoneCounts` | Pending · `src/engine/salonBoard.ts` |
| EXPORT0998 | `src/engine/salonBoard.ts / reverseStatusFor` | Pending · `src/engine/salonBoard.ts` |
| EXPORT0999 | `src/engine/salonBoard.ts / tokenActions` | Pending · `src/engine/salonBoard.ts` |
| EXPORT1000 | `src/engine/salonBoard.ts / zoneForStatus` | Pending · `src/engine/salonBoard.ts` |
| EXPORT1001 | `src/engine/signupDecline.ts / declineTextBlock` | Pending · `src/engine/signupDecline.ts` |
| EXPORT1002 | `src/engine/signupDecline.ts / declineTextOutcome` | Pending · `src/engine/signupDecline.ts` |
| EXPORT1003 | `src/engine/signupDecline.ts / defaultDeclineText` | Pending · `src/engine/signupDecline.ts` |
| EXPORT1004 | `src/engine/slotGrid.ts / buildSlotGrid` | Pending · `src/engine/slotGrid.ts` |
| EXPORT1005 | `src/engine/squareTerminal.ts / applyTerminalCancelReply` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1006 | `src/engine/squareTerminal.ts / applyTerminalReply` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1007 | `src/engine/squareTerminal.ts / asFollowUp` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1008 | `src/engine/squareTerminal.ts / canConfirmTerminalChecked` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1009 | `src/engine/squareTerminal.ts / isTerminalAttemptOpen` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1010 | `src/engine/squareTerminal.ts / newTerminalAttempt` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1011 | `src/engine/squareTerminal.ts / readOpenTerminalAttempts` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1012 | `src/engine/squareTerminal.ts / readTerminalCheck` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1013 | `src/engine/squareTerminal.ts / readTerminalLookup` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1014 | `src/engine/squareTerminal.ts / readTerminalReply` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1015 | `src/engine/squareTerminal.ts / shouldPollTerminal` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1016 | `src/engine/squareTerminal.ts / terminalHeadline` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1017 | `src/engine/squareTerminal.ts / terminalRefusalText` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1018 | `src/engine/squareTerminal.ts / terminalStripNote` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1019 | `src/engine/squareTerminal.ts / toPence` | Pending · `src/engine/squareTerminal.ts` |
| EXPORT1020 | `src/engine/today.ts / buildArrivalsBySlot` | Pending · `src/engine/today.ts` |
| EXPORT1021 | `src/engine/today.ts / buildAvailabilityView` | Pending · `src/engine/today.ts` |
| EXPORT1022 | `src/engine/today.ts / buildCollectionQueue` | Pending · `src/engine/today.ts` |
| EXPORT1023 | `src/engine/today.ts / buildDaySummary` | Pending · `src/engine/today.ts` |
| EXPORT1024 | `src/engine/today.ts / buildFutureDayFeed` | Pending · `src/engine/today.ts` |
| EXPORT1025 | `src/engine/today.ts / buildImmediateAttention` | Pending · `src/engine/today.ts` |
| EXPORT1026 | `src/engine/today.ts / buildInSalonList` | Pending · `src/engine/today.ts` |
| EXPORT1027 | `src/engine/today.ts / buildNowCounts` | Pending · `src/engine/today.ts` |
| EXPORT1028 | `src/engine/today.ts / buildPaymentsList` | Pending · `src/engine/today.ts` |
| EXPORT1029 | `src/engine/today.ts / buildSlotOpportunities` | Pending · `src/engine/today.ts` |
| EXPORT1030 | `src/engine/today.ts / buildTakingsByMethod` | Pending · `src/engine/today.ts` |
| EXPORT1031 | `src/engine/today.ts / buildTodayFeed` | Pending · `src/engine/today.ts` |
| EXPORT1032 | `src/engine/today.ts / collectionWaitMinutes` | Pending · `src/engine/today.ts` |
| EXPORT1033 | `src/engine/today.ts / countDogsPerOwner` | Pending · `src/engine/today.ts` |
| EXPORT1034 | `src/engine/today.ts / dedupeConcernSections` | Pending · `src/engine/today.ts` |
| EXPORT1035 | `src/engine/today.ts / entryOpStatus` | Pending · `src/engine/today.ts` |
| EXPORT1036 | `src/engine/today.ts / formatDuration` | Pending · `src/engine/today.ts` |
| EXPORT1037 | `src/engine/today.ts / groupFeedBySlot` | Pending · `src/engine/today.ts` |
| EXPORT1038 | `src/engine/today.ts / isGroupSettled` | Pending · `src/engine/today.ts` |
| EXPORT1039 | `src/engine/today.ts / isLateArrival` | Pending · `src/engine/today.ts` |
| EXPORT1040 | `src/engine/today.ts / isPaymentOutstanding` | Pending · `src/engine/today.ts` |
| EXPORT1041 | `src/engine/today.ts / liveFocusContext` | Pending · `src/engine/today.ts` |
| EXPORT1042 | `src/engine/today.ts / londonDateStr` | Pending · `src/engine/today.ts` |
| EXPORT1043 | `src/engine/today.ts / londonNowParts` | Pending · `src/engine/today.ts` |
| EXPORT1044 | `src/engine/today.ts / londonOffsetMs` | Pending · `src/engine/today.ts` |
| EXPORT1045 | `src/engine/today.ts / londonWallClockToUtcMs` | Pending · `src/engine/today.ts` |
| EXPORT1046 | `src/engine/today.ts / minutesOverdue` | Pending · `src/engine/today.ts` |
| EXPORT1047 | `src/engine/today.ts / minutesPastSlotStart` | Pending · `src/engine/today.ts` |
| EXPORT1048 | `src/engine/today.ts / minutesUntilSlot` | Pending · `src/engine/today.ts` |
| EXPORT1049 | `src/engine/today.ts / needsConfirmation` | Pending · `src/engine/today.ts` |
| EXPORT1050 | `src/engine/today.ts / paymentState` | Pending · `src/engine/today.ts` |
| EXPORT1051 | `src/engine/today.ts / selectDogsMissingSize` | Pending · `src/engine/today.ts` |
| EXPORT1052 | `src/engine/today.ts / selectLiveFocus` | Pending · `src/engine/today.ts` |
| EXPORT1053 | `src/engine/today.ts / splitArrivalGroups` | Pending · `src/engine/today.ts` |
| EXPORT1054 | `src/engine/today.ts / statusRank` | Pending · `src/engine/today.ts` |
| EXPORT1055 | `src/engine/today.ts / timeInSalonMinutes` | Pending · `src/engine/today.ts` |
| EXPORT1056 | `src/engine/utilisation.ts / capacityRatio` | Pending · `src/engine/utilisation.ts` |
| EXPORT1057 | `src/engine/utilisation.ts / computeDayCapacity` | Pending · `src/engine/utilisation.ts` |
| EXPORT1058 | `src/engine/utilisation.ts / computeFillRate` | Pending · `src/engine/utilisation.ts` |
| EXPORT1059 | `src/engine/utilisation.ts / computeWeekCapacity` | Pending · `src/engine/utilisation.ts` |
| EXPORT1060 | `src/engine/utilisation.ts / currentSlotIndex` | Pending · `src/engine/utilisation.ts` |
| EXPORT1061 | `src/engine/utilisation.ts / findNextAvailable` | Pending · `src/engine/utilisation.ts` |
| EXPORT1062 | `src/engine/utilisation.ts / slotToMinutes` | Pending · `src/engine/utilisation.ts` |
| EXPORT1063 | `src/engine/utilisation.ts / utilisationColor` | Pending · `src/engine/utilisation.ts` |
| EXPORT1064 | `src/engine/utilisation.ts / utilisationLabel` | Pending · `src/engine/utilisation.ts` |
| EXPORT1065 | `src/engine/utils.ts / formatFullDate` | Pending · `src/engine/utils.ts` |
| EXPORT1066 | `src/engine/utils.ts / generateTimeOptions` | Pending · `src/engine/utils.ts` |
| EXPORT1067 | `src/engine/utils.ts / getDefaultOpenForDate` | Pending · `src/engine/utils.ts` |
| EXPORT1068 | `src/engine/utils.ts / getDefaultPickupTime` | Pending · `src/engine/utils.ts` |
| EXPORT1069 | `src/engine/utils.ts / isDateOpen` | Pending · `src/engine/utils.ts` |
| EXPORT1070 | `src/engine/waitlistDisplay.ts / liveOfferLabel` | Pending · `src/engine/waitlistDisplay.ts` |
| EXPORT1071 | `src/engine/waitlistDisplay.ts / preferenceFitsSlot` | Pending · `src/engine/waitlistDisplay.ts` |
| EXPORT1072 | `src/engine/waitlistDisplay.ts / upcomingWaitlistDays` | Pending · `src/engine/waitlistDisplay.ts` |
| EXPORT1073 | `src/engine/waitlistDisplay.ts / waitlistPersonId` | Pending · `src/engine/waitlistDisplay.ts` |
| EXPORT1074 | `src/engine/waitlistDisplay.ts / waitlistPersonName` | Pending · `src/engine/waitlistDisplay.ts` |
| EXPORT1075 | `src/engine/whatsappReenable.ts / attributeCleared` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1076 | `src/engine/whatsappReenable.ts / auditReadSince` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1077 | `src/engine/whatsappReenable.ts / classifyReenableError` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1078 | `src/engine/whatsappReenable.ts / conversationWhatsappStop` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1079 | `src/engine/whatsappReenable.ts / diffScopes` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1080 | `src/engine/whatsappReenable.ts / findOurRow` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1081 | `src/engine/whatsappReenable.ts / formatOptOutTime` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1082 | `src/engine/whatsappReenable.ts / goneRecordsMessage` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1083 | `src/engine/whatsappReenable.ts / hasScopeChanges` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1084 | `src/engine/whatsappReenable.ts / isNewerStop` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1085 | `src/engine/whatsappReenable.ts / isPermissionNoteLongEnough` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1086 | `src/engine/whatsappReenable.ts / isSameNumber` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1087 | `src/engine/whatsappReenable.ts / isScopeEmpty` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1088 | `src/engine/whatsappReenable.ts / isStrictlyLater` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1089 | `src/engine/whatsappReenable.ts / joinNames` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1090 | `src/engine/whatsappReenable.ts / leftNumberMessage` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1091 | `src/engine/whatsappReenable.ts / optOutReasonLabel` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1092 | `src/engine/whatsappReenable.ts / optOutTimeLabel` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1093 | `src/engine/whatsappReenable.ts / profileButtonLabel` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1094 | `src/engine/whatsappReenable.ts / recordDisplayName` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1095 | `src/engine/whatsappReenable.ts / scopePredatesRow` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1096 | `src/engine/whatsappReenable.ts / unconfirmedRecordsMessage` | Pending · `src/engine/whatsappReenable.ts` |
| EXPORT1097 | `src/engine/wizardDraft.ts / bookingDraftKey` | Pending · `src/engine/wizardDraft.ts` |
| EXPORT1098 | `src/engine/wizardDraft.ts / draftHasDogs` | Pending · `src/engine/wizardDraft.ts` |
| EXPORT1099 | `src/engine/wizardEntry.ts / isApprovalRequired` | Pending · `src/engine/wizardEntry.ts` |
| EXPORT1100 | `src/engine/wizardEntry.ts / parseRescheduleSource` | Pending · `src/engine/wizardEntry.ts` |
| EXPORT1101 | `src/engine/wizardEntry.ts / readRepeatRequest` | Pending · `src/engine/wizardEntry.ts` |
| EXPORT1102 | `src/engine/wizardEntry.ts / readSuggestedSlot` | Pending · `src/engine/wizardEntry.ts` |
| EXPORT1103 | `src/engine/wizardSelection.ts / toggleDogSelection` | Pending · `src/engine/wizardSelection.ts` |
| EXPORT1104 | `src/engine/workingHoursSince.ts / workingHoursSince` | Pending · `src/engine/workingHoursSince.ts` |
| EXPORT1105 | `src/hooks/customerBooking/useBookingDraftAutosave.ts / useBookingDraftAutosave` | Pending · `src/hooks/customerBooking/useBookingDraftAutosave.ts` |
| EXPORT1106 | `src/hooks/customerBooking/useChangeDeadlinePreview.ts / useChangeDeadlinePreview` | Pending · `src/hooks/customerBooking/useChangeDeadlinePreview.ts` |
| EXPORT1107 | `src/hooks/customerBooking/useCustomerDogs.ts / useCustomerDogs` | Pending · `src/hooks/customerBooking/useCustomerDogs.ts` |
| EXPORT1108 | `src/hooks/customerBooking/useDepositRequirement.ts / useDepositRequirement` | Pending · `src/hooks/customerBooking/useDepositRequirement.ts` |
| EXPORT1109 | `src/hooks/customerBooking/usePortalPolicy.ts / usePortalPolicy` | Pending · `src/hooks/customerBooking/usePortalPolicy.ts` |
| EXPORT1110 | `src/hooks/customerBooking/usePreselectOnlyDog.ts / usePreselectOnlyDog` | Pending · `src/hooks/customerBooking/usePreselectOnlyDog.ts` |
| EXPORT1111 | `src/hooks/customerBooking/useRepeatBooking.ts / useRepeatBooking` | Pending · `src/hooks/customerBooking/useRepeatBooking.ts` |
| EXPORT1112 | `src/hooks/customerBooking/useWizardTelemetry.ts / useWizardTelemetry` | Pending · `src/hooks/customerBooking/useWizardTelemetry.ts` |
| EXPORT1113 | `src/hooks/useAutosave.ts / useAutosave` | Pending · `src/hooks/useAutosave.ts` |
| EXPORT1114 | `src/hooks/useBookingActions.ts / useBookingActions` | Pending · `src/hooks/useBookingActions.ts` |
| EXPORT1115 | `src/hooks/useBookingDeepLink.ts / useBookingDeepLink` | Pending · `src/hooks/useBookingDeepLink.ts` |
| EXPORT1116 | `src/hooks/useBookingEditState.ts / useBookingEditState` | Pending · `src/hooks/useBookingEditState.ts` |
| EXPORT1117 | `src/hooks/useBookingSave.ts / useBookingSave` | Pending · `src/hooks/useBookingSave.ts` |
| EXPORT1118 | `src/hooks/useBookingSession.ts / useBookingSession` | Pending · `src/hooks/useBookingSession.ts` |
| EXPORT1119 | `src/hooks/useDenialsData.ts / useDenialsData` | Pending · `src/hooks/useDenialsData.ts` |
| EXPORT1120 | `src/hooks/useDialogViewport.js / useDialogViewport` | Pending · `src/hooks/useDialogViewport.js` |
| EXPORT1121 | `src/hooks/useDirectoryWarmup.ts / useDirectoryWarmup` | Pending · `src/hooks/useDirectoryWarmup.ts` |
| EXPORT1122 | `src/hooks/useDocumentTitle.js / useDocumentTitle` | Pending · `src/hooks/useDocumentTitle.js` |
| EXPORT1123 | `src/hooks/useDraftPersistence.ts / useDraftPersistence` | Pending · `src/hooks/useDraftPersistence.ts` |
| EXPORT1124 | `src/hooks/useFillViewportHeight.js / useFillViewportHeight` | Pending · `src/hooks/useFillViewportHeight.js` |
| EXPORT1125 | `src/hooks/useFunnelData.ts / useFunnelData` | Pending · `src/hooks/useFunnelData.ts` |
| EXPORT1126 | `src/hooks/useGroomPhotos.ts / useGroomPhotos` | Pending · `src/hooks/useGroomPhotos.ts` |
| EXPORT1127 | `src/hooks/useKeyboardOpen.js / isTextEntryElement` | Pending · `src/hooks/useKeyboardOpen.js` |
| EXPORT1128 | `src/hooks/useKeyboardOpen.js / useKeyboardOpen` | Pending · `src/hooks/useKeyboardOpen.js` |
| EXPORT1129 | `src/hooks/useKeyboardShortcuts.ts / useKeyboardShortcuts` | Pending · `src/hooks/useKeyboardShortcuts.ts` |
| EXPORT1130 | `src/hooks/useMainScrollReset.js / useMainScrollReset` | Pending · `src/hooks/useMainScrollReset.js` |
| EXPORT1131 | `src/hooks/useMediaQuery.ts / useMediaQuery` | Pending · `src/hooks/useMediaQuery.ts` |
| EXPORT1132 | `src/hooks/useModalState.ts / useModalState` | Pending · `src/hooks/useModalState.ts` |
| EXPORT1133 | `src/hooks/useNeedsAttention.ts / useNeedsAttention` | Pending · `src/hooks/useNeedsAttention.ts` |
| EXPORT1134 | `src/hooks/useNextOpenDayBrief.ts / fetchNextOpenDayBrief` | Pending · `src/hooks/useNextOpenDayBrief.ts` |
| EXPORT1135 | `src/hooks/useNextOpenDayBrief.ts / resolveNextOpenDay` | Pending · `src/hooks/useNextOpenDayBrief.ts` |
| EXPORT1136 | `src/hooks/useNextOpenDayBrief.ts / useNextOpenDayBrief` | Pending · `src/hooks/useNextOpenDayBrief.ts` |
| EXPORT1137 | `src/hooks/useOfflineState.ts / useOfflineState` | Pending · `src/hooks/useOfflineState.ts` |
| EXPORT1138 | `src/hooks/useOnScreen.ts / useOnScreen` | Pending · `src/hooks/useOnScreen.ts` |
| EXPORT1139 | `src/hooks/useOnTheWaySignals.ts / useOnTheWaySignals` | Pending · `src/hooks/useOnTheWaySignals.ts` |
| EXPORT1140 | `src/hooks/useOnlineStatus.ts / useOnlineStatus` | Pending · `src/hooks/useOnlineStatus.ts` |
| EXPORT1141 | `src/hooks/useProfileRouting.ts / useProfileRouting` | Pending · `src/hooks/useProfileRouting.ts` |
| EXPORT1142 | `src/hooks/useReplyConfirmations.ts / useReplyConfirmations` | Pending · `src/hooks/useReplyConfirmations.ts` |
| EXPORT1143 | `src/hooks/useReportsData.ts / buildChartLabels` | Pending · `src/hooks/useReportsData.ts` |
| EXPORT1144 | `src/hooks/useReportsData.ts / buildReportInsights` | Pending · `src/hooks/useReportsData.ts` |
| EXPORT1145 | `src/hooks/useReportsData.ts / buildReportSourceFromSalon` | Pending · `src/hooks/useReportsData.ts` |
| EXPORT1146 | `src/hooks/useReportsData.ts / computeReportStats` | Pending · `src/hooks/useReportsData.ts` |
| EXPORT1147 | `src/hooks/useReportsData.ts / fmtLabel` | Pending · `src/hooks/useReportsData.ts` |
| EXPORT1148 | `src/hooks/useReportsData.ts / fmtSlot` | Pending · `src/hooks/useReportsData.ts` |
| EXPORT1149 | `src/hooks/useReportsData.ts / useReportsData` | Pending · `src/hooks/useReportsData.ts` |
| EXPORT1150 | `src/hooks/useRetentionData.ts / useRetentionData` | Pending · `src/hooks/useRetentionData.ts` |
| EXPORT1151 | `src/hooks/useSlotAvailability.ts / useSlotAvailability` | Pending · `src/hooks/useSlotAvailability.ts` |
| EXPORT1152 | `src/hooks/useSlotDragAndDrop.ts / useSlotDragAndDrop` | Pending · `src/hooks/useSlotDragAndDrop.ts` |
| EXPORT1153 | `src/hooks/useStaffAppData.ts / useStaffAppData` | Pending · `src/hooks/useStaffAppData.ts` |
| EXPORT1154 | `src/hooks/useStaffPush.ts / useStaffPush` | Pending · `src/hooks/useStaffPush.ts` |
| EXPORT1155 | `src/hooks/useStaffRescheduleNotice.ts / notifyStaffReschedule` | Pending · `src/hooks/useStaffRescheduleNotice.ts` |
| EXPORT1156 | `src/hooks/useStaffRescheduleNotice.ts / useStaffRescheduleNotice` | Pending · `src/hooks/useStaffRescheduleNotice.ts` |
| EXPORT1157 | `src/hooks/useStaffRescheduleReviewQueue.ts / saveStaffRescheduleReview` | Pending · `src/hooks/useStaffRescheduleReviewQueue.ts` |
| EXPORT1158 | `src/hooks/useStaffRescheduleReviewQueue.ts / staffRescheduleNotificationsEnabled` | Pending · `src/hooks/useStaffRescheduleReviewQueue.ts` |
| EXPORT1159 | `src/hooks/useStaffRescheduleReviewQueue.ts / useStaffRescheduleReviewQueue` | Pending · `src/hooks/useStaffRescheduleReviewQueue.ts` |
| EXPORT1160 | `src/hooks/useStaffSearch.ts / useStaffRecents` | Pending · `src/hooks/useStaffSearch.ts` |
| EXPORT1161 | `src/hooks/useStaffSearch.ts / useStaffSearch` | Pending · `src/hooks/useStaffSearch.ts` |
| EXPORT1162 | `src/hooks/useUnpaidFortnight.ts / addDaysStr` | Pending · `src/hooks/useUnpaidFortnight.ts` |
| EXPORT1163 | `src/hooks/useUnpaidFortnight.ts / fetchUnpaidFortnightCount` | Pending · `src/hooks/useUnpaidFortnight.ts` |
| EXPORT1164 | `src/hooks/useUnpaidFortnight.ts / useUnpaidFortnight` | Pending · `src/hooks/useUnpaidFortnight.ts` |
| EXPORT1165 | `src/hooks/useVisualViewportFrame.js / shouldPinToVisualViewport` | Pending · `src/hooks/useVisualViewportFrame.js` |
| EXPORT1166 | `src/hooks/useVisualViewportFrame.js / useVisualViewportFrame` | Pending · `src/hooks/useVisualViewportFrame.js` |
| EXPORT1167 | `src/hooks/useWaitlistCandidates.ts / buildWaitlistCandidates` | Pending · `src/hooks/useWaitlistCandidates.ts` |
| EXPORT1168 | `src/hooks/useWaitlistCandidates.ts / useWaitlistCandidates` | Pending · `src/hooks/useWaitlistCandidates.ts` |
| EXPORT1169 | `src/hooks/useWeekNav.ts / mondayIndexedDayOfWeek` | Pending · `src/hooks/useWeekNav.ts` |
| EXPORT1170 | `src/hooks/useWeekNav.ts / useWeekNav` | Pending · `src/hooks/useWeekNav.ts` |
| EXPORT1171 | `src/hooks/viewportSettle.js / scheduleSettled` | Pending · `src/hooks/viewportSettle.js` |
| EXPORT1172 | `src/hooks/waitlistIntents.ts / announceFreedSpace` | Pending · `src/hooks/waitlistIntents.ts` |
| EXPORT1173 | `src/hooks/waitlistIntents.ts / consumeDiaryWaitlistRequest` | Pending · `src/hooks/waitlistIntents.ts` |
| EXPORT1174 | `src/hooks/waitlistIntents.ts / onFreedSpace` | Pending · `src/hooks/waitlistIntents.ts` |
| EXPORT1175 | `src/hooks/waitlistIntents.ts / requestDiaryWaitlist` | Pending · `src/hooks/waitlistIntents.ts` |
| EXPORT1176 | `src/lib/analytics.ts / buildPostHogConfig` | Pending · `src/lib/analytics.ts` |
| EXPORT1177 | `src/lib/analytics.ts / isAnalyticsEnabled` | Pending · `src/lib/analytics.ts` |
| EXPORT1178 | `src/lib/analytics.ts / mirrorIfLogged` | Pending · `src/lib/analytics.ts` |
| EXPORT1179 | `src/lib/analytics.ts / resetAnalyticsForTests` | Pending · `src/lib/analytics.ts` |
| EXPORT1180 | `src/lib/analytics.ts / scrubEvent` | Pending · `src/lib/analytics.ts` |
| EXPORT1181 | `src/lib/analytics.ts / scrubUrl` | Pending · `src/lib/analytics.ts` |
| EXPORT1182 | `src/lib/analytics.ts / trackFunnelStep` | Pending · `src/lib/analytics.ts` |
| EXPORT1183 | `src/lib/appInboxFlag.ts / isAppInboxEnabled` | Pending · `src/lib/appInboxFlag.ts` |
| EXPORT1184 | `src/lib/bookingEventFormat.js / eventSentence` | Pending · `src/lib/bookingEventFormat.js` |
| EXPORT1185 | `src/lib/bookingEventFormat.js / formatRelative` | Pending · `src/lib/bookingEventFormat.js` |
| EXPORT1186 | `src/lib/buildFreshness.ts / fetchDeployedBuildId` | Pending · `src/lib/buildFreshness.ts` |
| EXPORT1187 | `src/lib/buildFreshness.ts / installBuildFreshnessCheck` | Pending · `src/lib/buildFreshness.ts` |
| EXPORT1188 | `src/lib/buildFreshness.ts / isLegacyScope` | Pending · `src/lib/buildFreshness.ts` |
| EXPORT1189 | `src/lib/buildFreshness.ts / removeLegacyServiceWorkers` | Pending · `src/lib/buildFreshness.ts` |
| EXPORT1190 | `src/lib/buildFreshness.ts / shouldReloadForBuild` | Pending · `src/lib/buildFreshness.ts` |
| EXPORT1191 | `src/lib/chunkReload.js / handleStaleChunkError` | Pending · `src/lib/chunkReload.js` |
| EXPORT1192 | `src/lib/chunkReload.js / installChunkReloadHandler` | Pending · `src/lib/chunkReload.js` |
| EXPORT1193 | `src/lib/chunkReload.js / isChunkReloadPending` | Pending · `src/lib/chunkReload.js` |
| EXPORT1194 | `src/lib/chunkReload.js / isLazyImportShadow` | Pending · `src/lib/chunkReload.js` |
| EXPORT1195 | `src/lib/chunkReload.js / isStaleChunkError` | Pending · `src/lib/chunkReload.js` |
| EXPORT1196 | `src/lib/chunkReload.js / reloadFreshDocument` | Pending · `src/lib/chunkReload.js` |
| EXPORT1197 | `src/lib/chunkReload.js / resetChunkReloadForTests` | Pending · `src/lib/chunkReload.js` |
| EXPORT1198 | `src/lib/chunkReload.js / staleChunkReloadAllowed` | Pending · `src/lib/chunkReload.js` |
| EXPORT1199 | `src/lib/dogPhoto.ts / friendlyDogPhotoError` | Pending · `src/lib/dogPhoto.ts` |
| EXPORT1200 | `src/lib/dogPhoto.ts / prepareDogPhoto` | Pending · `src/lib/dogPhoto.ts` |
| EXPORT1201 | `src/lib/dogPhoto.ts / targetSize` | Pending · `src/lib/dogPhoto.ts` |
| EXPORT1202 | `src/lib/dogPhotoName.ts / newDogPhotoObjectName` | Pending · `src/lib/dogPhotoName.ts` |
| EXPORT1203 | `src/lib/dogPhotoName.ts / randomUuid` | Pending · `src/lib/dogPhotoName.ts` |
| EXPORT1204 | `src/lib/emergencyRebookingFlag.ts / isEmergencyRebookingEnabled` | Pending · `src/lib/emergencyRebookingFlag.ts` |
| EXPORT1205 | `src/lib/formatSlotTime.js / formatSlotTime` | Pending · `src/lib/formatSlotTime.js` |
| EXPORT1206 | `src/lib/funnelSession.ts / claimFunnelBlocker` | Pending · `src/lib/funnelSession.ts` |
| EXPORT1207 | `src/lib/funnelSession.ts / claimFunnelStep` | Pending · `src/lib/funnelSession.ts` |
| EXPORT1208 | `src/lib/funnelSession.ts / clearFunnelSession` | Pending · `src/lib/funnelSession.ts` |
| EXPORT1209 | `src/lib/funnelSession.ts / getOrCreateFunnelSession` | Pending · `src/lib/funnelSession.ts` |
| EXPORT1210 | `src/lib/iosFocusZoom.js / isIOS` | Pending · `src/lib/iosFocusZoom.js` |
| EXPORT1211 | `src/lib/iosFocusZoom.js / suppressIOSFocusZoom` | Pending · `src/lib/iosFocusZoom.js` |
| EXPORT1212 | `src/lib/logger.ts / logger.error` | Pending · `src/lib/logger.ts` |
| EXPORT1213 | `src/lib/logger.ts / logger.info` | Pending · `src/lib/logger.ts` |
| EXPORT1214 | `src/lib/logger.ts / logger.warn` | Pending · `src/lib/logger.ts` |
| EXPORT1215 | `src/lib/push/urlBase64.ts / urlBase64ToUint8Array` | Pending · `src/lib/push/urlBase64.ts` |
| EXPORT1216 | `src/lib/randomUuid.ts / randomUuid` | Pending · `src/lib/randomUuid.ts` |
| EXPORT1217 | `src/lib/readMeasurementPages.ts / readMeasurementPages` | Pending · `src/lib/readMeasurementPages.ts` |
| EXPORT1218 | `src/lib/reminders/templates.js / buildWhatsAppReminderParams` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1219 | `src/lib/reminders/templates.js / formatDateShort` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1220 | `src/lib/reminders/templates.js / formatDateWhen` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1221 | `src/lib/reminders/templates.js / formatTime` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1222 | `src/lib/reminders/templates.js / getReminderTemplate` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1223 | `src/lib/reminders/templates.js / joinNames` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1224 | `src/lib/reminders/templates.js / renderEmailReminder` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1225 | `src/lib/reminders/templates.js / renderSmsCollectionNotice` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1226 | `src/lib/reminders/templates.js / renderSmsReminder` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1227 | `src/lib/reminders/templates.js / renderWhatsAppReminderPreview` | Pending · `src/lib/reminders/templates.js` |
| EXPORT1228 | `src/lib/sentry.js / captureException` | Pending · `src/lib/sentry.js` |
| EXPORT1229 | `src/lib/sentry.js / initSentry` | Pending · `src/lib/sentry.js` |
| EXPORT1230 | `src/lib/sentry.js / registerChunkReloadNoiseFilter` | Pending · `src/lib/sentry.js` |
| EXPORT1231 | `src/lib/sentry.js / sentryBeforeSend` | Pending · `src/lib/sentry.js` |
| EXPORT1232 | `src/lib/sentry.js / tagMount` | Pending · `src/lib/sentry.js` |
| EXPORT1233 | `src/lib/sms/segments.js / isGsm7Char` | Pending · `src/lib/sms/segments.js` |
| EXPORT1234 | `src/lib/sms/segments.js / smsSegmentInfo` | Pending · `src/lib/sms/segments.js` |
| EXPORT1235 | `src/lib/storage.ts / safeGet` | Pending · `src/lib/storage.ts` |
| EXPORT1236 | `src/lib/storage.ts / safeRemove` | Pending · `src/lib/storage.ts` |
| EXPORT1237 | `src/lib/storage.ts / safeSet` | Pending · `src/lib/storage.ts` |
| EXPORT1238 | `src/lib/turnstile.ts / getTurnstileErrorMessage` | Pending · `src/lib/turnstile.ts` |
| EXPORT1239 | `src/lib/turnstile.ts / isCaptchaRejection` | Pending · `src/lib/turnstile.ts` |
| EXPORT1240 | `src/lib/turnstile.ts / resolveTurnstileConfig` | Pending · `src/lib/turnstile.ts` |
| EXPORT1241 | `src/lib/whatsapp/unansweredRequest.ts / isRequestText` | Pending · `src/lib/whatsapp/unansweredRequest.ts` |
| EXPORT1242 | `src/lib/whatsapp/unansweredRequest.ts / unansweredRequestSince` | Pending · `src/lib/whatsapp/unansweredRequest.ts` |
| EXPORT1243 | `src/routing/documentTitle.ts / documentTitleFor` | Pending · `src/routing/documentTitle.ts` |
| EXPORT1244 | `src/routing/documentTitle.ts / normaliseTitlePath` | Pending · `src/routing/documentTitle.ts` |
| EXPORT1245 | `src/routing/entrypoints.ts / resolveLegacyRedirect` | Pending · `src/routing/entrypoints.ts` |
| EXPORT1246 | `src/routing/entrypoints.ts / resolveMount` | Pending · `src/routing/entrypoints.ts` |
| EXPORT1247 | `src/routing/todayLanding.ts / landsOnToday` | Pending · `src/routing/todayLanding.ts` |
| EXPORT1248 | `src/supabase/appInbox.ts / appThreadId` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1249 | `src/supabase/appInbox.ts / applyUnifiedInbox` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1250 | `src/supabase/appInbox.ts / channelMarkerLabel` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1251 | `src/supabase/appInbox.ts / isAppThreadId` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1252 | `src/supabase/appInbox.ts / parseAppThreadId` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1253 | `src/supabase/appInbox.ts / plainAppSendError` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1254 | `src/supabase/appInbox.ts / replyChannelForMessages` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1255 | `src/supabase/appInbox.ts / sendAppReplyWithClient` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1256 | `src/supabase/appInbox.ts / toInboxMessage` | Pending · `src/supabase/appInbox.ts` |
| EXPORT1257 | `src/supabase/bookingVisitReceipt.ts / assertCreditAllocation` | Pending · `src/supabase/bookingVisitReceipt.ts` |
| EXPORT1258 | `src/supabase/bookingVisitReceipt.ts / decodeCustomerCreditRefundReceipt` | Pending · `src/supabase/bookingVisitReceipt.ts` |
| EXPORT1259 | `src/supabase/bookingVisitReceipt.ts / decodeCustomerVisitReceipt` | Pending · `src/supabase/bookingVisitReceipt.ts` |
| EXPORT1260 | `src/supabase/bootPrefetch.js / _resetBootPrefetchForTests` | Pending · `src/supabase/bootPrefetch.js` |
| EXPORT1261 | `src/supabase/bootPrefetch.js / computeBootWeekRange` | Pending · `src/supabase/bootPrefetch.js` |
| EXPORT1262 | `src/supabase/bootPrefetch.js / primeBootPrefetch` | Pending · `src/supabase/bootPrefetch.js` |
| EXPORT1263 | `src/supabase/bootPrefetch.js / takeBootPrefetch` | Pending · `src/supabase/bootPrefetch.js` |
| EXPORT1264 | `src/supabase/customerBookingRules.ts / changeAppointmentCopy` | Pending · `src/supabase/customerBookingRules.ts` |
| EXPORT1265 | `src/supabase/customerBookingRules.ts / parseChangeDeadlinePreview` | Pending · `src/supabase/customerBookingRules.ts` |
| EXPORT1266 | `src/supabase/customerBookingRules.ts / parseCustomerBookingHorizonDays` | Pending · `src/supabase/customerBookingRules.ts` |
| EXPORT1267 | `src/supabase/customerBookingRules.ts / parseCustomerPortalPolicy` | Pending · `src/supabase/customerBookingRules.ts` |
| EXPORT1268 | `src/supabase/customerBookingRules.ts / resolveChangeDeadlinePreview` | Pending · `src/supabase/customerBookingRules.ts` |
| EXPORT1269 | `src/supabase/customerBookingRules.ts / resolveCustomerBookingHorizonDays` | Pending · `src/supabase/customerBookingRules.ts` |
| EXPORT1270 | `src/supabase/customerBookingRules.ts / resolveCustomerPortalPolicy` | Pending · `src/supabase/customerBookingRules.ts` |
| EXPORT1271 | `src/supabase/customerClient.ts / customerReadyFor` | Pending · `src/supabase/customerClient.ts` |
| EXPORT1272 | `src/supabase/customerReadError.ts / customerReadError` | Pending · `src/supabase/customerReadError.ts` |
| EXPORT1273 | `src/supabase/customerSession.ts / createCustomerSession` | Pending · `src/supabase/customerSession.ts` |
| EXPORT1274 | `src/supabase/devConnection.ts / devConnectedProjectRef` | Pending · `src/supabase/devConnection.ts` |
| EXPORT1275 | `src/supabase/holidays.ts / loadHolidays` | Pending · `src/supabase/holidays.ts` |
| EXPORT1276 | `src/supabase/holidays.ts / saveHoliday` | Pending · `src/supabase/holidays.ts` |
| EXPORT1277 | `src/supabase/hooks/calendarFeedActions.ts / createCalendarFeedActions` | Pending · `src/supabase/hooks/calendarFeedActions.ts` |
| EXPORT1278 | `src/supabase/hooks/dogs/helpers.ts / buildDirectoryDogEntry` | Pending · `src/supabase/hooks/dogs/helpers.ts` |
| EXPORT1279 | `src/supabase/hooks/dogs/useDogLookups.ts / useDogLookups` | Pending · `src/supabase/hooks/dogs/useDogLookups.ts` |
| EXPORT1280 | `src/supabase/hooks/dogs/useDogMutations.ts / useDogMutations` | Pending · `src/supabase/hooks/dogs/useDogMutations.ts` |
| EXPORT1281 | `src/supabase/hooks/dogs/useDogsDirectory.ts / useDogsDirectory` | Pending · `src/supabase/hooks/dogs/useDogsDirectory.ts` |
| EXPORT1282 | `src/supabase/hooks/e2eFixtureCounts.ts / e2eFixtureCount` | Pending · `src/supabase/hooks/e2eFixtureCounts.ts` |
| EXPORT1283 | `src/supabase/hooks/groupRemindersByCustomer.ts / groupRemindersByCustomer` | Pending · `src/supabase/hooks/groupRemindersByCustomer.ts` |
| EXPORT1284 | `src/supabase/hooks/humans/helpers.ts / buildHumanMapEntry` | Pending · `src/supabase/hooks/humans/helpers.ts` |
| EXPORT1285 | `src/supabase/hooks/humans/helpers.ts / fullNameFromRow` | Pending · `src/supabase/hooks/humans/helpers.ts` |
| EXPORT1286 | `src/supabase/hooks/humans/helpers.ts / humanEntryToRow` | Pending · `src/supabase/hooks/humans/helpers.ts` |
| EXPORT1287 | `src/supabase/hooks/humans/helpers.ts / isRawHumanCacheRow` | Pending · `src/supabase/hooks/humans/helpers.ts` |
| EXPORT1288 | `src/supabase/hooks/humans/helpers.ts / whatsappOptOutFromRow` | Pending · `src/supabase/hooks/humans/helpers.ts` |
| EXPORT1289 | `src/supabase/hooks/humans/phoneTaken.ts / isHumanPhoneTakenError` | Pending · `src/supabase/hooks/humans/phoneTaken.ts` |
| EXPORT1290 | `src/supabase/hooks/humans/phoneTaken.ts / isPhoneUniqueViolation` | Pending · `src/supabase/hooks/humans/phoneTaken.ts` |
| EXPORT1291 | `src/supabase/hooks/humans/useHumanLifecycle.ts / useHumanLifecycle` | Pending · `src/supabase/hooks/humans/useHumanLifecycle.ts` |
| EXPORT1292 | `src/supabase/hooks/humans/useHumanLookups.ts / useHumanLookups` | Pending · `src/supabase/hooks/humans/useHumanLookups.ts` |
| EXPORT1293 | `src/supabase/hooks/humans/useHumanMutations.ts / useHumanMutations` | Pending · `src/supabase/hooks/humans/useHumanMutations.ts` |
| EXPORT1294 | `src/supabase/hooks/humans/useHumansData.ts / useHumansData` | Pending · `src/supabase/hooks/humans/useHumansData.ts` |
| EXPORT1295 | `src/supabase/hooks/humans/useHumansSearch.ts / useHumansSearch` | Pending · `src/supabase/hooks/humans/useHumansSearch.ts` |
| EXPORT1296 | `src/supabase/hooks/humans/useSignupApprovalQueue.ts / useSignupApprovalQueue` | Pending · `src/supabase/hooks/humans/useSignupApprovalQueue.ts` |
| EXPORT1297 | `src/supabase/hooks/humans/useSignupDecline.ts / useSignupDecline` | Pending · `src/supabase/hooks/humans/useSignupDecline.ts` |
| EXPORT1298 | `src/supabase/hooks/humans/useSignupReview.ts / useSignupReview` | Pending · `src/supabase/hooks/humans/useSignupReview.ts` |
| EXPORT1299 | `src/supabase/hooks/humans/useTrustedContacts.ts / fetchTrustedContactsForHuman` | Pending · `src/supabase/hooks/humans/useTrustedContacts.ts` |
| EXPORT1300 | `src/supabase/hooks/humans/useTrustedContacts.ts / fetchTrustedOwnerIdsForHuman` | Pending · `src/supabase/hooks/humans/useTrustedContacts.ts` |
| EXPORT1301 | `src/supabase/hooks/humans/useTrustedContacts.ts / useTrustedContacts` | Pending · `src/supabase/hooks/humans/useTrustedContacts.ts` |
| EXPORT1302 | `src/supabase/hooks/inbox/helpers.ts / invokeWithSessionRetry` | Pending · `src/supabase/hooks/inbox/helpers.ts` |
| EXPORT1303 | `src/supabase/hooks/inbox/helpers.ts / parseSupabaseFunctionError` | Pending · `src/supabase/hooks/inbox/helpers.ts` |
| EXPORT1304 | `src/supabase/hooks/inbox/inboxFetchers.ts / fetchConversationDetail` | Pending · `src/supabase/hooks/inbox/inboxFetchers.ts` |
| EXPORT1305 | `src/supabase/hooks/inbox/inboxFetchers.ts / fetchConversationsList` | Pending · `src/supabase/hooks/inbox/inboxFetchers.ts` |
| EXPORT1306 | `src/supabase/hooks/inbox/inboxListHelpers.ts / filterAttachedActions` | Pending · `src/supabase/hooks/inbox/inboxListHelpers.ts` |
| EXPORT1307 | `src/supabase/hooks/inbox/inboxListHelpers.ts / getSelectedConversationForSend` | Pending · `src/supabase/hooks/inbox/inboxListHelpers.ts` |
| EXPORT1308 | `src/supabase/hooks/inbox/inboxListHelpers.ts / latestMessagesChronological` | Pending · `src/supabase/hooks/inbox/inboxListHelpers.ts` |
| EXPORT1309 | `src/supabase/hooks/inbox/inboxListHelpers.ts / mergeFailedMessageFlags` | Pending · `src/supabase/hooks/inbox/inboxListHelpers.ts` |
| EXPORT1310 | `src/supabase/hooks/inbox/useAIModeControls.ts / useAIModeControls` | Pending · `src/supabase/hooks/inbox/useAIModeControls.ts` |
| EXPORT1311 | `src/supabase/hooks/inbox/useBookingActionDecisions.ts / useBookingActionDecisions` | Pending · `src/supabase/hooks/inbox/useBookingActionDecisions.ts` |
| EXPORT1312 | `src/supabase/hooks/inbox/useConversationLifecycle.ts / useConversationLifecycle` | Pending · `src/supabase/hooks/inbox/useConversationLifecycle.ts` |
| EXPORT1313 | `src/supabase/hooks/inbox/useConversationNotes.ts / useConversationNotes` | Pending · `src/supabase/hooks/inbox/useConversationNotes.ts` |
| EXPORT1314 | `src/supabase/hooks/inbox/useDraftActions.ts / useDraftActions` | Pending · `src/supabase/hooks/inbox/useDraftActions.ts` |
| EXPORT1315 | `src/supabase/hooks/inbox/useOutboundSender.ts / useOutboundSender` | Pending · `src/supabase/hooks/inbox/useOutboundSender.ts` |
| EXPORT1316 | `src/supabase/hooks/signedStorageUrl.ts / createSignedUrlHook` | Pending · `src/supabase/hooks/signedStorageUrl.ts` |
| EXPORT1317 | `src/supabase/hooks/staffInboxNotes.ts / saveInboxNotes` | Pending · `src/supabase/hooks/staffInboxNotes.ts` |
| EXPORT1318 | `src/supabase/hooks/useAgentFailures.ts / shapeAgentFailures` | Pending · `src/supabase/hooks/useAgentFailures.ts` |
| EXPORT1319 | `src/supabase/hooks/useAgentFailures.ts / useAgentFailures` | Pending · `src/supabase/hooks/useAgentFailures.ts` |
| EXPORT1320 | `src/supabase/hooks/useAppInboxOverlay.ts / staffReplyNote` | Pending · `src/supabase/hooks/useAppInboxOverlay.ts` |
| EXPORT1321 | `src/supabase/hooks/useAppInboxOverlay.ts / useAppInboxOverlay` | Pending · `src/supabase/hooks/useAppInboxOverlay.ts` |
| EXPORT1322 | `src/supabase/hooks/useAuth.ts / useAuth` | Pending · `src/supabase/hooks/useAuth.ts` |
| EXPORT1323 | `src/supabase/hooks/useAwaitingReply.ts / useAwaitingReply` | Pending · `src/supabase/hooks/useAwaitingReply.ts` |
| EXPORT1324 | `src/supabase/hooks/useBookingConfirmation.ts / useBookingConfirmation` | Pending · `src/supabase/hooks/useBookingConfirmation.ts` |
| EXPORT1325 | `src/supabase/hooks/useBookingConfirmation.ts / useConfirmationContact` | Pending · `src/supabase/hooks/useBookingConfirmation.ts` |
| EXPORT1326 | `src/supabase/hooks/useBookingEvents.ts / useBookingEvents` | Pending · `src/supabase/hooks/useBookingEvents.ts` |
| EXPORT1327 | `src/supabase/hooks/useBookingPaymentHistory.ts / useBookingPaymentHistory` | Pending · `src/supabase/hooks/useBookingPaymentHistory.ts` |
| EXPORT1328 | `src/supabase/hooks/useBookingPolicyRuntime.ts / useBookingPolicyRuntime` | Pending · `src/supabase/hooks/useBookingPolicyRuntime.ts` |
| EXPORT1329 | `src/supabase/hooks/useBookings.ts / columnsToWrite` | Pending · `src/supabase/hooks/useBookings.ts` |
| EXPORT1330 | `src/supabase/hooks/useBookings.ts / groupBookingsByDate` | Pending · `src/supabase/hooks/useBookings.ts` |
| EXPORT1331 | `src/supabase/hooks/useBookings.ts / useBookings` | Pending · `src/supabase/hooks/useBookings.ts` |
| EXPORT1332 | `src/supabase/hooks/useCustomerAddedContacts.ts / useCustomerAddedContacts` | Pending · `src/supabase/hooks/useCustomerAddedContacts.ts` |
| EXPORT1333 | `src/supabase/hooks/useCustomerAuth.ts / useCustomerAuth` | Pending · `src/supabase/hooks/useCustomerAuth.ts` |
| EXPORT1334 | `src/supabase/hooks/useCustomerAvailability.ts / blockedSeatChunks` | Pending · `src/supabase/hooks/useCustomerAvailability.ts` |
| EXPORT1335 | `src/supabase/hooks/useCustomerAvailability.ts / loadBookingRules` | Pending · `src/supabase/hooks/useCustomerAvailability.ts` |
| EXPORT1336 | `src/supabase/hooks/useCustomerAvailability.ts / loadDayAvailability` | Pending · `src/supabase/hooks/useCustomerAvailability.ts` |
| EXPORT1337 | `src/supabase/hooks/useCustomerAvailability.ts / loadImmediateSlots` | Pending · `src/supabase/hooks/useCustomerAvailability.ts` |
| EXPORT1338 | `src/supabase/hooks/useCustomerAvailability.ts / loadPageAvailability` | Pending · `src/supabase/hooks/useCustomerAvailability.ts` |
| EXPORT1339 | `src/supabase/hooks/useCustomerAvailability.ts / useCustomerAvailability` | Pending · `src/supabase/hooks/useCustomerAvailability.ts` |
| EXPORT1340 | `src/supabase/hooks/useCustomerBookingActions.ts / useCustomerBookingActions` | Pending · `src/supabase/hooks/useCustomerBookingActions.ts` |
| EXPORT1341 | `src/supabase/hooks/useCustomerBookingWizard.ts / loadConfirmAvailability` | Pending · `src/supabase/hooks/useCustomerBookingWizard.ts` |
| EXPORT1342 | `src/supabase/hooks/useCustomerBookingWizard.ts / useCustomerBookingWizard` | Pending · `src/supabase/hooks/useCustomerBookingWizard.ts` |
| EXPORT1343 | `src/supabase/hooks/useCustomerCalendarFeed.ts / useCustomerCalendarFeed` | Pending · `src/supabase/hooks/useCustomerCalendarFeed.ts` |
| EXPORT1344 | `src/supabase/hooks/useCustomerDashboardData.ts / useCustomerDashboardData` | Pending · `src/supabase/hooks/useCustomerDashboardData.ts` |
| EXPORT1345 | `src/supabase/hooks/useCustomerDogActions.ts / useCustomerDogActions` | Pending · `src/supabase/hooks/useCustomerDogActions.ts` |
| EXPORT1346 | `src/supabase/hooks/useCustomerDogPhoto.ts / useCustomerDogPhoto` | Pending · `src/supabase/hooks/useCustomerDogPhoto.ts` |
| EXPORT1347 | `src/supabase/hooks/useCustomerDogPhoto.ts / useDogPhotoUrl` | Pending · `src/supabase/hooks/useCustomerDogPhoto.ts` |
| EXPORT1348 | `src/supabase/hooks/useCustomerEmergencyRebooking.ts / useCustomerEmergencyRebooking` | Pending · `src/supabase/hooks/useCustomerEmergencyRebooking.ts` |
| EXPORT1349 | `src/supabase/hooks/useCustomerOnboardingActions.ts / completeProfile` | Pending · `src/supabase/hooks/useCustomerOnboardingActions.ts` |
| EXPORT1350 | `src/supabase/hooks/useCustomerOnboardingActions.ts / lookupAddress` | Pending · `src/supabase/hooks/useCustomerOnboardingActions.ts` |
| EXPORT1351 | `src/supabase/hooks/useCustomerOnboardingActions.ts / lookupPostcode` | Pending · `src/supabase/hooks/useCustomerOnboardingActions.ts` |
| EXPORT1352 | `src/supabase/hooks/useCustomerOnboardingActions.ts / setPassword` | Pending · `src/supabase/hooks/useCustomerOnboardingActions.ts` |
| EXPORT1353 | `src/supabase/hooks/useCustomerOnboardingActions.ts / submitSignup` | Pending · `src/supabase/hooks/useCustomerOnboardingActions.ts` |
| EXPORT1354 | `src/supabase/hooks/useCustomerOnboardingActions.ts / useCustomerOnboardingActions` | Pending · `src/supabase/hooks/useCustomerOnboardingActions.ts` |
| EXPORT1355 | `src/supabase/hooks/useCustomerProfileGate.ts / useCustomerProfileGate` | Pending · `src/supabase/hooks/useCustomerProfileGate.ts` |
| EXPORT1356 | `src/supabase/hooks/useCustomerSignupGate.ts / useCustomerSignupGate` | Pending · `src/supabase/hooks/useCustomerSignupGate.ts` |
| EXPORT1357 | `src/supabase/hooks/useCustomerWaitlist.ts / useCustomerWaitlist` | Pending · `src/supabase/hooks/useCustomerWaitlist.ts` |
| EXPORT1358 | `src/supabase/hooks/useDaySettings.ts / useDaySettings` | Pending · `src/supabase/hooks/useDaySettings.ts` |
| EXPORT1359 | `src/supabase/hooks/useDeliveryFailures.ts / applyDismissals` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1360 | `src/supabase/hooks/useDeliveryFailures.ts / applyMetaVerdicts` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1361 | `src/supabase/hooks/useDeliveryFailures.ts / baseTrigger` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1362 | `src/supabase/hooks/useDeliveryFailures.ts / deliveryIsUncertain` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1363 | `src/supabase/hooks/useDeliveryFailures.ts / isUnknownOutcomeLogMessage` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1364 | `src/supabase/hooks/useDeliveryFailures.ts / liveFailuresByBooking` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1365 | `src/supabase/hooks/useDeliveryFailures.ts / metaVerdictReason` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1366 | `src/supabase/hooks/useDeliveryFailures.ts / triggerLabel` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1367 | `src/supabase/hooks/useDeliveryFailures.ts / uncertainCancellation` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1368 | `src/supabase/hooks/useDeliveryFailures.ts / unreachableHumanIds` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1369 | `src/supabase/hooks/useDeliveryFailures.ts / useBookingDeliveryFailure` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1370 | `src/supabase/hooks/useDeliveryFailures.ts / useDeliveryFailures` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1371 | `src/supabase/hooks/useDeliveryFailures.ts / useLiveFailuresByBooking` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1372 | `src/supabase/hooks/useDeliveryFailures.ts / useUnreachableHumans` | Pending · `src/supabase/hooks/useDeliveryFailures.ts` |
| EXPORT1373 | `src/supabase/hooks/useDepositSettings.ts / useCustomerDepositSettings` | Pending · `src/supabase/hooks/useDepositSettings.ts` |
| EXPORT1374 | `src/supabase/hooks/useDepositSettings.ts / useDepositSettings` | Pending · `src/supabase/hooks/useDepositSettings.ts` |
| EXPORT1375 | `src/supabase/hooks/useDogs.ts / useDogs` | Pending · `src/supabase/hooks/useDogs.ts` |
| EXPORT1376 | `src/supabase/hooks/useEmergencyRebooking.ts / useEmergencyRebooking` | Pending · `src/supabase/hooks/useEmergencyRebooking.ts` |
| EXPORT1377 | `src/supabase/hooks/useGroupBookings.ts / useGroupBookings` | Pending · `src/supabase/hooks/useGroupBookings.ts` |
| EXPORT1378 | `src/supabase/hooks/useHolidayNotices.ts / holidayCopy` | Pending · `src/supabase/hooks/useHolidayNotices.ts` |
| EXPORT1379 | `src/supabase/hooks/useHolidayNotices.ts / isHolidayDate` | Pending · `src/supabase/hooks/useHolidayNotices.ts` |
| EXPORT1380 | `src/supabase/hooks/useHolidayNotices.ts / londonDate` | Pending · `src/supabase/hooks/useHolidayNotices.ts` |
| EXPORT1381 | `src/supabase/hooks/useHolidayNotices.ts / useHolidayNotices` | Pending · `src/supabase/hooks/useHolidayNotices.ts` |
| EXPORT1382 | `src/supabase/hooks/useHumans.ts / useHumans` | Pending · `src/supabase/hooks/useHumans.ts` |
| EXPORT1383 | `src/supabase/hooks/useInboundMediaLoader.ts / inboundMediaFailure` | Pending · `src/supabase/hooks/useInboundMediaLoader.ts` |
| EXPORT1384 | `src/supabase/hooks/useInboundMediaLoader.ts / useInboundMediaLoader` | Pending · `src/supabase/hooks/useInboundMediaLoader.ts` |
| EXPORT1385 | `src/supabase/hooks/useInboxDiaryData.ts / useInboxDiaryData` | Pending · `src/supabase/hooks/useInboxDiaryData.ts` |
| EXPORT1386 | `src/supabase/hooks/useInboxWaitingTimes.ts / useInboxWaitingTimes` | Pending · `src/supabase/hooks/useInboxWaitingTimes.ts` |
| EXPORT1387 | `src/supabase/hooks/useMonthBookings.ts / groupByDate` | Pending · `src/supabase/hooks/useMonthBookings.ts` |
| EXPORT1388 | `src/supabase/hooks/useMonthBookings.ts / useMonthBookings` | Pending · `src/supabase/hooks/useMonthBookings.ts` |
| EXPORT1389 | `src/supabase/hooks/useMonthDaySettings.ts / useMonthDaySettings` | Pending · `src/supabase/hooks/useMonthDaySettings.ts` |
| EXPORT1390 | `src/supabase/hooks/useNextAvailableSlot.ts / nextSlotWindow` | Pending · `src/supabase/hooks/useNextAvailableSlot.ts` |
| EXPORT1391 | `src/supabase/hooks/useNextAvailableSlot.ts / useNextAvailableSlot` | Pending · `src/supabase/hooks/useNextAvailableSlot.ts` |
| EXPORT1392 | `src/supabase/hooks/useOnlineMove.ts / useOnlineMove` | Pending · `src/supabase/hooks/useOnlineMove.ts` |
| EXPORT1393 | `src/supabase/hooks/useOwnerBookingEvents.ts / useOwnerBookingEvents` | Pending · `src/supabase/hooks/useOwnerBookingEvents.ts` |
| EXPORT1394 | `src/supabase/hooks/usePendingSignupsCount.ts / usePendingSignupsCount` | Pending · `src/supabase/hooks/usePendingSignupsCount.ts` |
| EXPORT1395 | `src/supabase/hooks/useSalonConfig.ts / useSalonConfig` | Pending · `src/supabase/hooks/useSalonConfig.ts` |
| EXPORT1396 | `src/supabase/hooks/useSignedMediaUrl.ts / useSignedMediaUrl` | Pending · `src/supabase/hooks/useSignedMediaUrl.ts` |
| EXPORT1397 | `src/supabase/hooks/useSquareTerminal.ts / invokeSquareTerminal` | Pending · `src/supabase/hooks/useSquareTerminal.ts` |
| EXPORT1398 | `src/supabase/hooks/useSquareTerminal.ts / useSquareTerminal` | Pending · `src/supabase/hooks/useSquareTerminal.ts` |
| EXPORT1399 | `src/supabase/hooks/useStaffAuthActions.ts / useStaffAuthActions` | Pending · `src/supabase/hooks/useStaffAuthActions.ts` |
| EXPORT1400 | `src/supabase/hooks/useStaffAvailability.ts / loadDayOccupancy` | Pending · `src/supabase/hooks/useStaffAvailability.ts` |
| EXPORT1401 | `src/supabase/hooks/useStaffAvailability.ts / useStaffAvailability` | Pending · `src/supabase/hooks/useStaffAvailability.ts` |
| EXPORT1402 | `src/supabase/hooks/useStaffCalendarFeed.ts / useStaffCalendarFeed` | Pending · `src/supabase/hooks/useStaffCalendarFeed.ts` |
| EXPORT1403 | `src/supabase/hooks/useStaffContacts.ts / useStaffContacts` | Pending · `src/supabase/hooks/useStaffContacts.ts` |
| EXPORT1404 | `src/supabase/hooks/useStaffDogCare.ts / approveCare` | Pending · `src/supabase/hooks/useStaffDogCare.ts` |
| EXPORT1405 | `src/supabase/hooks/useStaffDogCare.ts / careFor` | Pending · `src/supabase/hooks/useStaffDogCare.ts` |
| EXPORT1406 | `src/supabase/hooks/useStaffDogCare.ts / removeCare` | Pending · `src/supabase/hooks/useStaffDogCare.ts` |
| EXPORT1407 | `src/supabase/hooks/useStaffDogCare.ts / useStaffDogCare` | Pending · `src/supabase/hooks/useStaffDogCare.ts` |
| EXPORT1408 | `src/supabase/hooks/useStaffDogPhoto.ts / useStaffDogPhotoUrl` | Pending · `src/supabase/hooks/useStaffDogPhoto.ts` |
| EXPORT1409 | `src/supabase/hooks/useStaffDogPhotoUpload.ts / useStaffDogPhotoUpload` | Pending · `src/supabase/hooks/useStaffDogPhotoUpload.ts` |
| EXPORT1410 | `src/supabase/hooks/useStaffInboxReads.ts / loadCustomerContext` | Pending · `src/supabase/hooks/useStaffInboxReads.ts` |
| EXPORT1411 | `src/supabase/hooks/useStaffInboxReads.ts / useStaffInboxReads` | Pending · `src/supabase/hooks/useStaffInboxReads.ts` |
| EXPORT1412 | `src/supabase/hooks/useStaffMessaging.ts / broadcastMessage` | Pending · `src/supabase/hooks/useStaffMessaging.ts` |
| EXPORT1413 | `src/supabase/hooks/useStaffMessaging.ts / resendBookingNotification` | Pending · `src/supabase/hooks/useStaffMessaging.ts` |
| EXPORT1414 | `src/supabase/hooks/useStaffMessaging.ts / sendBookingReminder` | Pending · `src/supabase/hooks/useStaffMessaging.ts` |
| EXPORT1415 | `src/supabase/hooks/useStaffMessaging.ts / sendReminder` | Pending · `src/supabase/hooks/useStaffMessaging.ts` |
| EXPORT1416 | `src/supabase/hooks/useStaffMessaging.ts / sendSmsTemplate` | Pending · `src/supabase/hooks/useStaffMessaging.ts` |
| EXPORT1417 | `src/supabase/hooks/useStaffMessaging.ts / sendWhatsAppTemplate` | Pending · `src/supabase/hooks/useStaffMessaging.ts` |
| EXPORT1418 | `src/supabase/hooks/useStaffMessaging.ts / useStaffMessaging` | Pending · `src/supabase/hooks/useStaffMessaging.ts` |
| EXPORT1419 | `src/supabase/hooks/useStaffName.ts / useStaffName` | Pending · `src/supabase/hooks/useStaffName.ts` |
| EXPORT1420 | `src/supabase/hooks/useStaffTeam.ts / isTeamBackendAvailable` | Pending · `src/supabase/hooks/useStaffTeam.ts` |
| EXPORT1421 | `src/supabase/hooks/useStaffTeam.ts / useStaffTeam` | Pending · `src/supabase/hooks/useStaffTeam.ts` |
| EXPORT1422 | `src/supabase/hooks/useStaffWeekSnapshot.ts / loadWeekSnapshot` | Pending · `src/supabase/hooks/useStaffWeekSnapshot.ts` |
| EXPORT1423 | `src/supabase/hooks/useStaffWeekSnapshot.ts / useStaffWeekSnapshot` | Pending · `src/supabase/hooks/useStaffWeekSnapshot.ts` |
| EXPORT1424 | `src/supabase/hooks/useTodos.ts / useTodos` | Pending · `src/supabase/hooks/useTodos.ts` |
| EXPORT1425 | `src/supabase/hooks/useTomorrowReminders.ts / buildReminderSentMap` | Pending · `src/supabase/hooks/useTomorrowReminders.ts` |
| EXPORT1426 | `src/supabase/hooks/useTomorrowReminders.ts / selectTomorrowReminderBookings` | Pending · `src/supabase/hooks/useTomorrowReminders.ts` |
| EXPORT1427 | `src/supabase/hooks/useTomorrowReminders.ts / useTomorrowReminders` | Pending · `src/supabase/hooks/useTomorrowReminders.ts` |
| EXPORT1428 | `src/supabase/hooks/useWaitlist.ts / useWaitlist` | Pending · `src/supabase/hooks/useWaitlist.ts` |
| EXPORT1429 | `src/supabase/hooks/useWaitlistUpcoming.ts / refreshWaitlistUpcoming` | Pending · `src/supabase/hooks/useWaitlistUpcoming.ts` |
| EXPORT1430 | `src/supabase/hooks/useWaitlistUpcoming.ts / useWaitlistCountsByDate` | Pending · `src/supabase/hooks/useWaitlistUpcoming.ts` |
| EXPORT1431 | `src/supabase/hooks/useWaitlistUpcoming.ts / useWaitlistUpcoming` | Pending · `src/supabase/hooks/useWaitlistUpcoming.ts` |
| EXPORT1432 | `src/supabase/hooks/useWaitlistUpcoming.ts / waitlistCountsByDate` | Pending · `src/supabase/hooks/useWaitlistUpcoming.ts` |
| EXPORT1433 | `src/supabase/hooks/useWhatsAppFlowSessions.ts / useWhatsAppFlowSessions` | Pending · `src/supabase/hooks/useWhatsAppFlowSessions.ts` |
| EXPORT1434 | `src/supabase/hooks/useWhatsAppInbox.ts / filterAttachedActions` | Pending · `src/supabase/hooks/useWhatsAppInbox.ts` |
| EXPORT1435 | `src/supabase/hooks/useWhatsAppInbox.ts / getSelectedConversationForSend` | Pending · `src/supabase/hooks/useWhatsAppInbox.ts` |
| EXPORT1436 | `src/supabase/hooks/useWhatsAppInbox.ts / latestMessagesChronological` | Pending · `src/supabase/hooks/useWhatsAppInbox.ts` |
| EXPORT1437 | `src/supabase/hooks/useWhatsAppInbox.ts / mergeFailedMessageFlags` | Pending · `src/supabase/hooks/useWhatsAppInbox.ts` |
| EXPORT1438 | `src/supabase/hooks/useWhatsAppInbox.ts / useWhatsAppInbox` | Pending · `src/supabase/hooks/useWhatsAppInbox.ts` |
| EXPORT1439 | `src/supabase/hooks/useWhatsAppSummary.ts / useWhatsAppSummary` | Pending · `src/supabase/hooks/useWhatsAppSummary.ts` |
| EXPORT1440 | `src/supabase/hooks/useWhatsappNumberReenable.ts / useWhatsappNumberReenable` | Pending · `src/supabase/hooks/useWhatsappNumberReenable.ts` |
| EXPORT1441 | `src/supabase/pagination.ts / fetchAllPostgrestPages` | Pending · `src/supabase/pagination.ts` |
| EXPORT1442 | `src/supabase/queries/bootQueries.js / fetchBookingsWeek` | Pending · `src/supabase/queries/bootQueries.js` |
| EXPORT1443 | `src/supabase/queries/bootQueries.js / fetchDaySettingsWeek` | Pending · `src/supabase/queries/bootQueries.js` |
| EXPORT1444 | `src/supabase/queries/bootQueries.js / fetchSalonConfigRow` | Pending · `src/supabase/queries/bootQueries.js` |
| EXPORT1445 | `src/supabase/realtimeChannels.ts / uniqueChannelName` | Pending · `src/supabase/realtimeChannels.ts` |
| EXPORT1446 | `src/supabase/refreshOnResume.js / isAppHidden` | Pending · `src/supabase/refreshOnResume.js` |
| EXPORT1447 | `src/supabase/refreshOnResume.js / registerResume` | Pending · `src/supabase/refreshOnResume.js` |
| EXPORT1448 | `src/supabase/repositories/accountRepo.ts / isAccountBackendAvailable` | Pending · `src/supabase/repositories/accountRepo.ts` |
| EXPORT1449 | `src/supabase/repositories/accountRepo.ts / updateAccountEmail` | Pending · `src/supabase/repositories/accountRepo.ts` |
| EXPORT1450 | `src/supabase/repositories/accountRepo.ts / updateStaffProfile` | Pending · `src/supabase/repositories/accountRepo.ts` |
| EXPORT1451 | `src/supabase/repositories/aiMessagingRepo.ts / getAiWhatsAppSetting` | Pending · `src/supabase/repositories/aiMessagingRepo.ts` |
| EXPORT1452 | `src/supabase/repositories/aiMessagingRepo.ts / isAiMessagingBackendAvailable` | Pending · `src/supabase/repositories/aiMessagingRepo.ts` |
| EXPORT1453 | `src/supabase/repositories/aiMessagingRepo.ts / setAiWhatsAppEnabled` | Pending · `src/supabase/repositories/aiMessagingRepo.ts` |
| EXPORT1454 | `src/supabase/repositories/bookingConfirmationRepo.ts / fetchConfirmationContact` | Pending · `src/supabase/repositories/bookingConfirmationRepo.ts` |
| EXPORT1455 | `src/supabase/repositories/bookingConfirmationRepo.ts / fetchConfirmationSnapshot` | Pending · `src/supabase/repositories/bookingConfirmationRepo.ts` |
| EXPORT1456 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isCustomerBookingVisit` | Pending · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` |
| EXPORT1457 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isNonEmptyString` | Pending · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` |
| EXPORT1458 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isRecord` | Pending · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` |
| EXPORT1459 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isStaffBookingPolicyAttention` | Pending · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` |
| EXPORT1460 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isStaffBookingVisit` | Pending · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` |
| EXPORT1461 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isUuid` | Pending · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` |
| EXPORT1462 | `src/supabase/repositories/bookingPolicyRepo.ts / getStaffBookingVisit` | Pending · `src/supabase/repositories/bookingPolicyRepo.ts` |
| EXPORT1463 | `src/supabase/repositories/bookingPolicyRepo.ts / listCustomerBookingVisits` | Pending · `src/supabase/repositories/bookingPolicyRepo.ts` |
| EXPORT1464 | `src/supabase/repositories/bookingPolicyRepo.ts / listStaffBookingPolicyAttention` | Pending · `src/supabase/repositories/bookingPolicyRepo.ts` |
| EXPORT1465 | `src/supabase/repositories/bookingsRepo.ts / cancelCustomerBooking` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1466 | `src/supabase/repositories/bookingsRepo.ts / createMany` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1467 | `src/supabase/repositories/bookingsRepo.ts / getDepositSettings` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1468 | `src/supabase/repositories/bookingsRepo.ts / hasCustomerBookingsBefore` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1469 | `src/supabase/repositories/bookingsRepo.ts / joinWaitlist` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1470 | `src/supabase/repositories/bookingsRepo.ts / listBlockedSeats` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1471 | `src/supabase/repositories/bookingsRepo.ts / listCustomerBookings` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1472 | `src/supabase/repositories/bookingsRepo.ts / listDepositStamps` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1473 | `src/supabase/repositories/bookingsRepo.ts / listImmediateSlots` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1474 | `src/supabase/repositories/bookingsRepo.ts / listOlderCustomerBookings` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1475 | `src/supabase/repositories/bookingsRepo.ts / listOnDateForCapacity` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1476 | `src/supabase/repositories/bookingsRepo.ts / listOwnerBookingsOnDate` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1477 | `src/supabase/repositories/bookingsRepo.ts / listRangeForCapacity` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1478 | `src/supabase/repositories/bookingsRepo.ts / listRecentPastForOwner` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1479 | `src/supabase/repositories/bookingsRepo.ts / listRecoveryDay` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1480 | `src/supabase/repositories/bookingsRepo.ts / listSeatsOnDate` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1481 | `src/supabase/repositories/bookingsRepo.ts / listServicesForBookings` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1482 | `src/supabase/repositories/bookingsRepo.ts / listUpcomingForOwner` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1483 | `src/supabase/repositories/bookingsRepo.ts / requestCustomerOverrideReschedule` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1484 | `src/supabase/repositories/bookingsRepo.ts / rescheduleCustomerBooking` | Pending · `src/supabase/repositories/bookingsRepo.ts` |
| EXPORT1485 | `src/supabase/repositories/cancellationHistoryRepo.ts / getCancellationHistory` | Pending · `src/supabase/repositories/cancellationHistoryRepo.ts` |
| EXPORT1486 | `src/supabase/repositories/cancellationHistoryRepo.ts / waiveCancellation` | Pending · `src/supabase/repositories/cancellationHistoryRepo.ts` |
| EXPORT1487 | `src/supabase/repositories/dogsRepo.ts / createForHuman` | Pending · `src/supabase/repositories/dogsRepo.ts` |
| EXPORT1488 | `src/supabase/repositories/dogsRepo.ts / getDogPhotoPath` | Pending · `src/supabase/repositories/dogsRepo.ts` |
| EXPORT1489 | `src/supabase/repositories/dogsRepo.ts / listCashUpDogs` | Pending · `src/supabase/repositories/dogsRepo.ts` |
| EXPORT1490 | `src/supabase/repositories/dogsRepo.ts / listCustomerContextDogs` | Pending · `src/supabase/repositories/dogsRepo.ts` |
| EXPORT1491 | `src/supabase/repositories/dogsRepo.ts / listForHuman` | Pending · `src/supabase/repositories/dogsRepo.ts` |
| EXPORT1492 | `src/supabase/repositories/dogsRepo.ts / requestSizeCheck` | Pending · `src/supabase/repositories/dogsRepo.ts` |
| EXPORT1493 | `src/supabase/repositories/dogsRepo.ts / updateForCustomer` | Pending · `src/supabase/repositories/dogsRepo.ts` |
| EXPORT1494 | `src/supabase/repositories/emergencyRebookingRepo.ts / activateEmergencyClosure` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1495 | `src/supabase/repositories/emergencyRebookingRepo.ts / dispatchEmergencyNotifications` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1496 | `src/supabase/repositories/emergencyRebookingRepo.ts / getEmergencyClosureDashboard` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1497 | `src/supabase/repositories/emergencyRebookingRepo.ts / listEmergencyClosures` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1498 | `src/supabase/repositories/emergencyRebookingRepo.ts / previewEmergencyClosure` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1499 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffApproveEmergencyNotifications` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1500 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffEmergencyRebookVisit` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1501 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffMarkEmergencyVisitManualAssistance` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1502 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffResolveEmergencyVisit` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1503 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffRetryOrReconcileEmergencyNotification` | Pending · `src/supabase/repositories/emergencyRebookingRepo.ts` |
| EXPORT1504 | `src/supabase/repositories/humansRepo.ts / findHumanByPhone` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1505 | `src/supabase/repositories/humansRepo.ts / getBookingRules` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1506 | `src/supabase/repositories/humansRepo.ts / getContactCard` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1507 | `src/supabase/repositories/humansRepo.ts / getCustomerContextProfile` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1508 | `src/supabase/repositories/humansRepo.ts / getHumanById` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1509 | `src/supabase/repositories/humansRepo.ts / getReminderContact` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1510 | `src/supabase/repositories/humansRepo.ts / listCashUpHumans` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1511 | `src/supabase/repositories/humansRepo.ts / listContactCards` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1512 | `src/supabase/repositories/humansRepo.ts / listTrustedContactLinks` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1513 | `src/supabase/repositories/humansRepo.ts / listTrustedContactsWithNames` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1514 | `src/supabase/repositories/humansRepo.ts / mergeHumanSearchHits` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1515 | `src/supabase/repositories/humansRepo.ts / searchHumansAndDogs` | Pending · `src/supabase/repositories/humansRepo.ts` |
| EXPORT1516 | `src/supabase/repositories/inboxWorkingSchedule.ts / fetchInboxWorkingSchedule` | Pending · `src/supabase/repositories/inboxWorkingSchedule.ts` |
| EXPORT1517 | `src/supabase/repositories/noShowHistoryRepo.ts / getNoShowHistory` | Pending · `src/supabase/repositories/noShowHistoryRepo.ts` |
| EXPORT1518 | `src/supabase/repositories/signupApprovalRepo.ts / getSignupReview` | Pending · `src/supabase/repositories/signupApprovalRepo.ts` |
| EXPORT1519 | `src/supabase/repositories/signupApprovalRepo.ts / isSignupDeclined` | Pending · `src/supabase/repositories/signupApprovalRepo.ts` |
| EXPORT1520 | `src/supabase/repositories/signupApprovalRepo.ts / listPendingSignups` | Pending · `src/supabase/repositories/signupApprovalRepo.ts` |
| EXPORT1521 | `src/supabase/repositories/signupApprovalRepo.ts / restoreDeclinedSignup` | Pending · `src/supabase/repositories/signupApprovalRepo.ts` |
| EXPORT1522 | `src/supabase/repositories/signupApprovalRepo.ts / saveSignupDogSize` | Pending · `src/supabase/repositories/signupApprovalRepo.ts` |
| EXPORT1523 | `src/supabase/repositories/staffDogCareRepo.ts / deleteCare` | Pending · `src/supabase/repositories/staffDogCareRepo.ts` |
| EXPORT1524 | `src/supabase/repositories/staffDogCareRepo.ts / insertCare` | Pending · `src/supabase/repositories/staffDogCareRepo.ts` |
| EXPORT1525 | `src/supabase/repositories/staffDogCareRepo.ts / readCare` | Pending · `src/supabase/repositories/staffDogCareRepo.ts` |
| EXPORT1526 | `src/supabase/repositories/staffPushRepo.ts / dbRowToPrefs` | Pending · `src/supabase/repositories/staffPushRepo.ts` |
| EXPORT1527 | `src/supabase/repositories/staffPushRepo.ts / deleteSubscriptionByEndpoint` | Pending · `src/supabase/repositories/staffPushRepo.ts` |
| EXPORT1528 | `src/supabase/repositories/staffPushRepo.ts / getPrefs` | Pending · `src/supabase/repositories/staffPushRepo.ts` |
| EXPORT1529 | `src/supabase/repositories/staffPushRepo.ts / prefsToDbRow` | Pending · `src/supabase/repositories/staffPushRepo.ts` |
| EXPORT1530 | `src/supabase/repositories/staffPushRepo.ts / saveSubscription` | Pending · `src/supabase/repositories/staffPushRepo.ts` |
| EXPORT1531 | `src/supabase/repositories/staffPushRepo.ts / upsertPrefs` | Pending · `src/supabase/repositories/staffPushRepo.ts` |
| EXPORT1532 | `src/supabase/repositories/staffSearchRepo.ts / bookingDate` | Pending · `src/supabase/repositories/staffSearchRepo.ts` |
| EXPORT1533 | `src/supabase/repositories/staffSearchRepo.ts / canSearchDirectory` | Pending · `src/supabase/repositories/staffSearchRepo.ts` |
| EXPORT1534 | `src/supabase/repositories/staffSearchRepo.ts / matchesSearch` | Pending · `src/supabase/repositories/staffSearchRepo.ts` |
| EXPORT1535 | `src/supabase/repositories/staffSearchRepo.ts / readStaffSearch` | Pending · `src/supabase/repositories/staffSearchRepo.ts` |
| EXPORT1536 | `src/supabase/repositories/staffSearchRepo.ts / readWaitlistCandidates` | Pending · `src/supabase/repositories/staffSearchRepo.ts` |
| EXPORT1537 | `src/supabase/repositories/staffTeamRepo.ts / listStaffTeam` | Pending · `src/supabase/repositories/staffTeamRepo.ts` |
| EXPORT1538 | `src/supabase/repositories/staffTeamRepo.ts / toStaffMember` | Pending · `src/supabase/repositories/staffTeamRepo.ts` |
| EXPORT1539 | `src/supabase/repositories/trustedContactsRepo.ts / listCustomerAddedContacts` | Pending · `src/supabase/repositories/trustedContactsRepo.ts` |
| EXPORT1540 | `src/supabase/repositories/trustedContactsRepo.ts / removeCustomerAddedContact` | Pending · `src/supabase/repositories/trustedContactsRepo.ts` |
| EXPORT1541 | `src/supabase/repositories/whatsappOptOutRepo.ts / getNumberOptOutScope` | Pending · `src/supabase/repositories/whatsappOptOutRepo.ts` |
| EXPORT1542 | `src/supabase/repositories/whatsappOptOutRepo.ts / getSignedInUserId` | Pending · `src/supabase/repositories/whatsappOptOutRepo.ts` |
| EXPORT1543 | `src/supabase/repositories/whatsappOptOutRepo.ts / getWhatsappOptOutNow` | Pending · `src/supabase/repositories/whatsappOptOutRepo.ts` |
| EXPORT1544 | `src/supabase/repositories/whatsappOptOutRepo.ts / listNumberReenables` | Pending · `src/supabase/repositories/whatsappOptOutRepo.ts` |
| EXPORT1545 | `src/supabase/repositories/whatsappOptOutRepo.ts / reenableNumber` | Pending · `src/supabase/repositories/whatsappOptOutRepo.ts` |
| EXPORT1546 | `src/supabase/repositories/whatsappRepo.ts / escapeLike` | Pending · `src/supabase/repositories/whatsappRepo.ts` |
| EXPORT1547 | `src/supabase/repositories/whatsappRepo.ts / searchMessageConversationIds` | Pending · `src/supabase/repositories/whatsappRepo.ts` |
| EXPORT1548 | `src/supabase/rpc.ts / applyWhatsappBookingAction` | Pending · `src/supabase/rpc.ts` |
| EXPORT1549 | `src/supabase/rpc.ts / approveBookingVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1550 | `src/supabase/rpc.ts / approveCustomerSignup` | Pending · `src/supabase/rpc.ts` |
| EXPORT1551 | `src/supabase/rpc.ts / cancelCustomerBooking` | Pending · `src/supabase/rpc.ts` |
| EXPORT1552 | `src/supabase/rpc.ts / cancelCustomerBookingVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1553 | `src/supabase/rpc.ts / cancelCustomerCreditRefund` | Pending · `src/supabase/rpc.ts` |
| EXPORT1554 | `src/supabase/rpc.ts / cancelStaffBookingVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1555 | `src/supabase/rpc.ts / closeDayWithRearrangementTasks` | Pending · `src/supabase/rpc.ts` |
| EXPORT1556 | `src/supabase/rpc.ts / completeClosureRearrangementTask` | Pending · `src/supabase/rpc.ts` |
| EXPORT1557 | `src/supabase/rpc.ts / completeCustomerProfile` | Pending · `src/supabase/rpc.ts` |
| EXPORT1558 | `src/supabase/rpc.ts / createCustomerBookingGroup` | Pending · `src/supabase/rpc.ts` |
| EXPORT1559 | `src/supabase/rpc.ts / createCustomerDog` | Pending · `src/supabase/rpc.ts` |
| EXPORT1560 | `src/supabase/rpc.ts / createPendingCustomer` | Pending · `src/supabase/rpc.ts` |
| EXPORT1561 | `src/supabase/rpc.ts / createStaffBookingFromConversation` | Pending · `src/supabase/rpc.ts` |
| EXPORT1562 | `src/supabase/rpc.ts / createStaffBookingGroup` | Pending · `src/supabase/rpc.ts` |
| EXPORT1563 | `src/supabase/rpc.ts / createStaffBookingVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1564 | `src/supabase/rpc.ts / decideBookingChangeRequest` | Pending · `src/supabase/rpc.ts` |
| EXPORT1565 | `src/supabase/rpc.ts / decideCustomerOverrideRescheduleRequest` | Pending · `src/supabase/rpc.ts` |
| EXPORT1566 | `src/supabase/rpc.ts / declineBookingVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1567 | `src/supabase/rpc.ts / getBlockedSeats` | Pending · `src/supabase/rpc.ts` |
| EXPORT1568 | `src/supabase/rpc.ts / getBookingPolicyRuntimeStatus` | Pending · `src/supabase/rpc.ts` |
| EXPORT1569 | `src/supabase/rpc.ts / getBookingRules` | Pending · `src/supabase/rpc.ts` |
| EXPORT1570 | `src/supabase/rpc.ts / getBookingVisitBackfillReview` | Pending · `src/supabase/rpc.ts` |
| EXPORT1571 | `src/supabase/rpc.ts / getCustomerBookingRules` | Pending · `src/supabase/rpc.ts` |
| EXPORT1572 | `src/supabase/rpc.ts / getCustomerBookingVisitCapabilities` | Pending · `src/supabase/rpc.ts` |
| EXPORT1573 | `src/supabase/rpc.ts / getCustomerChangeDeadlinePreview` | Pending · `src/supabase/rpc.ts` |
| EXPORT1574 | `src/supabase/rpc.ts / getCustomerCreditBalance` | Pending · `src/supabase/rpc.ts` |
| EXPORT1575 | `src/supabase/rpc.ts / getDogGroomingIntervals` | Pending · `src/supabase/rpc.ts` |
| EXPORT1576 | `src/supabase/rpc.ts / getImmediateSlots` | Pending · `src/supabase/rpc.ts` |
| EXPORT1577 | `src/supabase/rpc.ts / getOccupancyRange` | Pending · `src/supabase/rpc.ts` |
| EXPORT1578 | `src/supabase/rpc.ts / getOpenDays` | Pending · `src/supabase/rpc.ts` |
| EXPORT1579 | `src/supabase/rpc.ts / getOrCreateCalendarFeedToken` | Pending · `src/supabase/rpc.ts` |
| EXPORT1580 | `src/supabase/rpc.ts / getSlotOccupancy` | Pending · `src/supabase/rpc.ts` |
| EXPORT1581 | `src/supabase/rpc.ts / getStaffCustomerCreditBalance` | Pending · `src/supabase/rpc.ts` |
| EXPORT1582 | `src/supabase/rpc.ts / getWhatsappNumberOptOutScope` | Pending · `src/supabase/rpc.ts` |
| EXPORT1583 | `src/supabase/rpc.ts / linkCustomerToHuman` | Pending · `src/supabase/rpc.ts` |
| EXPORT1584 | `src/supabase/rpc.ts / linkPendingSignup` | Pending · `src/supabase/rpc.ts` |
| EXPORT1585 | `src/supabase/rpc.ts / listCustomerTrustedContacts` | Pending · `src/supabase/rpc.ts` |
| EXPORT1586 | `src/supabase/rpc.ts / listCustomerTrustedHumans` | Pending · `src/supabase/rpc.ts` |
| EXPORT1587 | `src/supabase/rpc.ts / listStaffUnifiedInbox` | Pending · `src/supabase/rpc.ts` |
| EXPORT1588 | `src/supabase/rpc.ts / listStaffUnifiedThread` | Pending · `src/supabase/rpc.ts` |
| EXPORT1589 | `src/supabase/rpc.ts / logBookingDenial` | Pending · `src/supabase/rpc.ts` |
| EXPORT1590 | `src/supabase/rpc.ts / logFunnelEvent` | Pending · `src/supabase/rpc.ts` |
| EXPORT1591 | `src/supabase/rpc.ts / markAppMessagesRead` | Pending · `src/supabase/rpc.ts` |
| EXPORT1592 | `src/supabase/rpc.ts / markBookingVisitNoShow` | Pending · `src/supabase/rpc.ts` |
| EXPORT1593 | `src/supabase/rpc.ts / markWhatsappConversationRead` | Pending · `src/supabase/rpc.ts` |
| EXPORT1594 | `src/supabase/rpc.ts / mergeHumans` | Pending · `src/supabase/rpc.ts` |
| EXPORT1595 | `src/supabase/rpc.ts / previewCustomerCancelVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1596 | `src/supabase/rpc.ts / recordBookingIncident` | Pending · `src/supabase/rpc.ts` |
| EXPORT1597 | `src/supabase/rpc.ts / recordCustomerBookingContact` | Pending · `src/supabase/rpc.ts` |
| EXPORT1598 | `src/supabase/rpc.ts / recordVisitDepositOutcome` | Pending · `src/supabase/rpc.ts` |
| EXPORT1599 | `src/supabase/rpc.ts / reenableWhatsappNumber` | Pending · `src/supabase/rpc.ts` |
| EXPORT1600 | `src/supabase/rpc.ts / rejectCustomerSignup` | Pending · `src/supabase/rpc.ts` |
| EXPORT1601 | `src/supabase/rpc.ts / removeCustomerTrustedContact` | Pending · `src/supabase/rpc.ts` |
| EXPORT1602 | `src/supabase/rpc.ts / replaceTrustedContacts` | Pending · `src/supabase/rpc.ts` |
| EXPORT1603 | `src/supabase/rpc.ts / requestCustomerCreditRefund` | Pending · `src/supabase/rpc.ts` |
| EXPORT1604 | `src/supabase/rpc.ts / requestCustomerOverrideReschedule` | Pending · `src/supabase/rpc.ts` |
| EXPORT1605 | `src/supabase/rpc.ts / rescheduleCustomerBooking` | Pending · `src/supabase/rpc.ts` |
| EXPORT1606 | `src/supabase/rpc.ts / rescheduleStaffBookingVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1607 | `src/supabase/rpc.ts / resolveVisitDepositMoney` | Pending · `src/supabase/rpc.ts` |
| EXPORT1608 | `src/supabase/rpc.ts / revokeCalendarFeedToken` | Pending · `src/supabase/rpc.ts` |
| EXPORT1609 | `src/supabase/rpc.ts / saveCustomerTrustedContact` | Pending · `src/supabase/rpc.ts` |
| EXPORT1610 | `src/supabase/rpc.ts / searchDogsDirectory` | Pending · `src/supabase/rpc.ts` |
| EXPORT1611 | `src/supabase/rpc.ts / searchHumansDirectory` | Pending · `src/supabase/rpc.ts` |
| EXPORT1612 | `src/supabase/rpc.ts / sendAppMessage` | Pending · `src/supabase/rpc.ts` |
| EXPORT1613 | `src/supabase/rpc.ts / setBookingIncidentWaiver` | Pending · `src/supabase/rpc.ts` |
| EXPORT1614 | `src/supabase/rpc.ts / setCustomerDepositOverride` | Pending · `src/supabase/rpc.ts` |
| EXPORT1615 | `src/supabase/rpc.ts / setCustomerDogPhoto` | Pending · `src/supabase/rpc.ts` |
| EXPORT1616 | `src/supabase/rpc.ts / settleBookingRefundDue` | Pending · `src/supabase/rpc.ts` |
| EXPORT1617 | `src/supabase/rpc.ts / submitCustomerSignup` | Pending · `src/supabase/rpc.ts` |
| EXPORT1618 | `src/supabase/rpc.ts / updateBookingRules` | Pending · `src/supabase/rpc.ts` |
| EXPORT1619 | `src/supabase/rpc.ts / updateCustomerContactDetails` | Pending · `src/supabase/rpc.ts` |
| EXPORT1620 | `src/supabase/rpc.ts / updateCustomerDog` | Pending · `src/supabase/rpc.ts` |
| EXPORT1621 | `src/supabase/rpc.ts / updateStaffBookingVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1622 | `src/supabase/rpc.ts / waiveVisitDepositRequirement` | Pending · `src/supabase/rpc.ts` |
| EXPORT1623 | `src/supabase/rpc.ts / withdrawCustomerBookingChangeRequest` | Pending · `src/supabase/rpc.ts` |
| EXPORT1624 | `src/supabase/rpc.ts / withdrawCustomerBookingVisit` | Pending · `src/supabase/rpc.ts` |
| EXPORT1625 | `src/supabase/staffRescheduleNotification.ts / dispatchStaffRescheduleNotification` | Pending · `src/supabase/staffRescheduleNotification.ts` |
| EXPORT1626 | `src/supabase/staffRescheduleNotification.ts / saveStaffRescheduleEdit` | Pending · `src/supabase/staffRescheduleNotification.ts` |
| EXPORT1627 | `src/supabase/staffRescheduleNotification.ts / saveStaffRescheduleNotification` | Pending · `src/supabase/staffRescheduleNotification.ts` |
| EXPORT1628 | `src/supabase/staffRescheduleNotification.ts / staffRescheduleNotificationsEnabled` | Pending · `src/supabase/staffRescheduleNotification.ts` |
| EXPORT1629 | `src/supabase/staffRescheduleReconciliation.ts / listStaffRescheduleReviews` | Pending · `src/supabase/staffRescheduleReconciliation.ts` |
| EXPORT1630 | `src/supabase/staffRescheduleReconciliation.ts / saveStaffRescheduleReview` | Pending · `src/supabase/staffRescheduleReconciliation.ts` |
| EXPORT1631 | `src/supabase/transforms.ts / appConfigToDb` | Pending · `src/supabase/transforms.ts` |
| EXPORT1632 | `src/supabase/transforms.ts / buildDogsById` | Pending · `src/supabase/transforms.ts` |
| EXPORT1633 | `src/supabase/transforms.ts / buildHumansById` | Pending · `src/supabase/transforms.ts` |
| EXPORT1634 | `src/supabase/transforms.ts / dbBookingPolicyRuntimeToApp` | Pending · `src/supabase/transforms.ts` |
| EXPORT1635 | `src/supabase/transforms.ts / dbBookingRulesToApp` | Pending · `src/supabase/transforms.ts` |
| EXPORT1636 | `src/supabase/transforms.ts / dbBookingsToArray` | Pending · `src/supabase/transforms.ts` |
| EXPORT1637 | `src/supabase/transforms.ts / dbConfigToApp` | Pending · `src/supabase/transforms.ts` |
| EXPORT1638 | `src/supabase/transforms.ts / dbDogsToMap` | Pending · `src/supabase/transforms.ts` |
| EXPORT1639 | `src/supabase/transforms.ts / dbHumansToMap` | Pending · `src/supabase/transforms.ts` |
| EXPORT1640 | `src/supabase/transforms.ts / dogPhotoPathOf` | Pending · `src/supabase/transforms.ts` |
| EXPORT1641 | `src/supabase/transforms.ts / findDogByIdOrName` | Pending · `src/supabase/transforms.ts` |
| EXPORT1642 | `src/supabase/transforms.ts / findHumanByIdOrName` | Pending · `src/supabase/transforms.ts` |
| EXPORT1643 | `src/supabase/transforms.ts / toDateStr` | Pending · `src/supabase/transforms.ts` |
| EXPORT1644 | `src/utils/directorySearch.ts / filterDogsForDirectory` | Pending · `src/utils/directorySearch.ts` |
| EXPORT1645 | `src/utils/directorySearch.ts / filterHumansForDirectory` | Pending · `src/utils/directorySearch.ts` |
| EXPORT1646 | `src/utils/directorySearch.ts / getDogsForHuman` | Pending · `src/utils/directorySearch.ts` |
| EXPORT1647 | `src/utils/formatOwnerLabel.js / formatOwnerLabel` | Pending · `src/utils/formatOwnerLabel.js` |
| EXPORT1648 | `src/utils/formatOwnerLabel.js / looksLikeUuid` | Pending · `src/utils/formatOwnerLabel.js` |
| EXPORT1649 | `src/utils/friendlyError.ts / friendlySaveError` | Pending · `src/utils/friendlyError.ts` |
| EXPORT1650 | `src/utils/friendlyError.ts / isNetworkError` | Pending · `src/utils/friendlyError.ts` |
| EXPORT1651 | `src/utils/imageResize.js / resizeImage` | Pending · `src/utils/imageResize.js` |
| EXPORT1652 | `src/utils/intl.js / formatDelta` | Pending · `src/utils/intl.js` |
| EXPORT1653 | `src/utils/intl.js / intlPlural` | Pending · `src/utils/intl.js` |
| EXPORT1654 | `src/utils/intl.js / pluralCount` | Pending · `src/utils/intl.js` |
| EXPORT1655 | `src/utils/money.ts / formatGBP` | Pending · `src/utils/money.ts` |
| EXPORT1656 | `src/utils/money.ts / parseGBPInput` | Pending · `src/utils/money.ts` |
| EXPORT1657 | `src/utils/money.ts / penceToPounds` | Pending · `src/utils/money.ts` |
| EXPORT1658 | `src/utils/money.ts / poundsToPence` | Pending · `src/utils/money.ts` |
| EXPORT1659 | `src/utils/money.ts / pricePenceFromTableValue` | Pending · `src/utils/money.ts` |
| EXPORT1660 | `src/utils/parseBookingHintsFromMessage.js / parseBookingHintsFromMessage` | Pending · `src/utils/parseBookingHintsFromMessage.js` |
| EXPORT1661 | `src/utils/passphrase.ts / generatePassphrase` | Pending · `src/utils/passphrase.ts` |
| EXPORT1662 | `src/utils/phone.js / formatPhoneForDisplay` | Pending · `src/utils/phone.js` |
| EXPORT1663 | `src/utils/phone.js / normalisePhoneDigits` | Pending · `src/utils/phone.js` |
| EXPORT1664 | `src/utils/phone.js / normaliseUkMobile` | Pending · `src/utils/phone.js` |
| EXPORT1665 | `src/utils/phone.js / stripFormatChars` | Pending · `src/utils/phone.js` |
| EXPORT1666 | `src/utils/phone.js / telLink` | Pending · `src/utils/phone.js` |
| EXPORT1667 | `src/utils/phone.js / telLinkOrNull` | Pending · `src/utils/phone.js` |
| EXPORT1668 | `src/utils/phone.js / validateContactPhone` | Pending · `src/utils/phone.js` |
| EXPORT1669 | `src/utils/phone.js / waLink` | Pending · `src/utils/phone.js` |
| EXPORT1670 | `src/utils/phone.js / waMeLink` | Pending · `src/utils/phone.js` |
| EXPORT1671 | `src/utils/pwnedPassword.ts / hasPwnedWeakPasswordReason` | Pending · `src/utils/pwnedPassword.ts` |
| EXPORT1672 | `src/utils/pwnedPassword.ts / isPasswordPwned` | Pending · `src/utils/pwnedPassword.ts` |
| EXPORT1673 | `src/utils/sanitiseFieldValue.ts / sanitiseFieldValue` | Pending · `src/utils/sanitiseFieldValue.ts` |
| EXPORT1674 | `src/utils/signupOutcome.ts / claimsExistingFromSignupResult` | Pending · `src/utils/signupOutcome.ts` |
| EXPORT1675 | `src/utils/signupOutcome.ts / signupSavedToast` | Pending · `src/utils/signupOutcome.ts` |
| EXPORT1676 | `src/utils/text.ts / formatDateStr` | Pending · `src/utils/text.ts` |
| EXPORT1677 | `src/utils/text.ts / isRealPersonName` | Pending · `src/utils/text.ts` |
| EXPORT1678 | `src/utils/text.ts / normaliseSurname` | Pending · `src/utils/text.ts` |
| EXPORT1679 | `src/utils/text.ts / titleCase` | Pending · `src/utils/text.ts` |
| EXPORT1680 | `supabase/functions/_shared/agentContext.ts / addCalendarDays` | Pending · `supabase/functions/_shared/agentContext.ts` |
| EXPORT1681 | `supabase/functions/_shared/agentContext.ts / agentCalendar` | Pending · `supabase/functions/_shared/agentContext.ts` |
| EXPORT1682 | `supabase/functions/_shared/agentContext.ts / bookEntryOutcome` | Pending · `supabase/functions/_shared/agentContext.ts` |
| EXPORT1683 | `supabase/functions/_shared/agentContext.ts / contextHorizon` | Pending · `supabase/functions/_shared/agentContext.ts` |
| EXPORT1684 | `supabase/functions/_shared/agentDogMemory.ts / mergeDogMemory` | Pending · `supabase/functions/_shared/agentDogMemory.ts` |
| EXPORT1685 | `supabase/functions/_shared/agentDogMemory.ts / parseDogMemory` | Pending · `supabase/functions/_shared/agentDogMemory.ts` |
| EXPORT1686 | `supabase/functions/_shared/agentHelpers.ts / isPositiveConfirm` | Pending · `supabase/functions/_shared/agentHelpers.ts` |
| EXPORT1687 | `supabase/functions/_shared/agentRisk.ts / canAutoBook` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1688 | `supabase/functions/_shared/agentRisk.ts / canAutoSend` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1689 | `supabase/functions/_shared/agentRisk.ts / classifyRisk` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1690 | `supabase/functions/_shared/agentRisk.ts / extractMissingFields` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1691 | `supabase/functions/_shared/agentRisk.ts / fallbackReplyForIntent` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1692 | `supabase/functions/_shared/agentRisk.ts / guessIntentFromText` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1693 | `supabase/functions/_shared/agentRisk.ts / humanNeededKind` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1694 | `supabase/functions/_shared/agentRisk.ts / isCancellationSpaceRequest` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1695 | `supabase/functions/_shared/agentRisk.ts / isChasing` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1696 | `supabase/functions/_shared/agentRisk.ts / isOutOfHoursRequest` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1697 | `supabase/functions/_shared/agentRisk.ts / isPortalTrouble` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1698 | `supabase/functions/_shared/agentRisk.ts / isServiceRecovery` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1699 | `supabase/functions/_shared/agentRisk.ts / isWalkInService` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1700 | `supabase/functions/_shared/agentRisk.ts / mergeAgentState` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1701 | `supabase/functions/_shared/agentRisk.ts / requiresHandoff` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1702 | `supabase/functions/_shared/agentRisk.ts / validateAppointmentTime` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1703 | `supabase/functions/_shared/agentRisk.ts / validateOpeningDay` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| EXPORT1704 | `supabase/functions/_shared/agentStateConcurrency.ts / rebaseAgentPatch` | Pending · `supabase/functions/_shared/agentStateConcurrency.ts` |
| EXPORT1705 | `supabase/functions/_shared/aiCreditAlert.ts / isCreditExhausted` | Pending · `supabase/functions/_shared/aiCreditAlert.ts` |
| EXPORT1706 | `supabase/functions/_shared/aiCreditAlert.ts / reportAiCreditExhausted` | Pending · `supabase/functions/_shared/aiCreditAlert.ts` |
| EXPORT1707 | `supabase/functions/_shared/aiMessagingGate.ts / decideAiMessagingSend` | Pending · `supabase/functions/_shared/aiMessagingGate.ts` |
| EXPORT1708 | `supabase/functions/_shared/apns.ts / apnsHost` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1709 | `supabase/functions/_shared/apns.ts / buildApnsJwt` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1710 | `supabase/functions/_shared/apns.ts / classifyApnsResponse` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1711 | `supabase/functions/_shared/apns.ts / normaliseApnsEnvironment` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1712 | `supabase/functions/_shared/apns.ts / normaliseApnsToken` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1713 | `supabase/functions/_shared/apns.ts / normaliseBundleId` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1714 | `supabase/functions/_shared/apns.ts / normalisePem` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1715 | `supabase/functions/_shared/apns.ts / resetApnsTokenCacheForTests` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1716 | `supabase/functions/_shared/apns.ts / sendApnsAlert` | Pending · `supabase/functions/_shared/apns.ts` |
| EXPORT1717 | `supabase/functions/_shared/apnsChannel.ts / apnsTokenIsFresh` | Pending · `supabase/functions/_shared/apnsChannel.ts` |
| EXPORT1718 | `supabase/functions/_shared/apnsChannel.ts / freshApnsTokens` | Pending · `supabase/functions/_shared/apnsChannel.ts` |
| EXPORT1719 | `supabase/functions/_shared/apnsChannel.ts / iosPushEnabled` | Pending · `supabase/functions/_shared/apnsChannel.ts` |
| EXPORT1720 | `supabase/functions/_shared/authManifest.ts / authFor` | Pending · `supabase/functions/_shared/authManifest.ts` |
| EXPORT1721 | `supabase/functions/_shared/authManifest.ts / edgeFunctionNames` | Pending · `supabase/functions/_shared/authManifest.ts` |
| EXPORT1722 | `supabase/functions/_shared/authManifest.ts / familyFor` | Pending · `supabase/functions/_shared/authManifest.ts` |
| EXPORT1723 | `supabase/functions/_shared/authManifest.ts / functionsInFamily` | Pending · `supabase/functions/_shared/authManifest.ts` |
| EXPORT1724 | `supabase/functions/_shared/awaitingReply.ts / awaitingReplyCutoff` | Pending · `supabase/functions/_shared/awaitingReply.ts` |
| EXPORT1725 | `supabase/functions/_shared/awaitingReply.ts / customerWroteLast` | Pending · `supabase/functions/_shared/awaitingReply.ts` |
| EXPORT1726 | `supabase/functions/_shared/awaitingReply.ts / isAwaitingReply` | Pending · `supabase/functions/_shared/awaitingReply.ts` |
| EXPORT1727 | `supabase/functions/_shared/bookingEntry.ts / bookingEntryInteractive` | Pending · `supabase/functions/_shared/bookingEntry.ts` |
| EXPORT1728 | `supabase/functions/_shared/broadcast.ts / buildRepByHuman` | Pending · `supabase/functions/_shared/broadcast.ts` |
| EXPORT1729 | `supabase/functions/_shared/broadcast.ts / pickChannelWaSms` | Pending · `supabase/functions/_shared/broadcast.ts` |
| EXPORT1730 | `supabase/functions/_shared/broadcast.ts / renderMessage` | Pending · `supabase/functions/_shared/broadcast.ts` |
| EXPORT1731 | `supabase/functions/_shared/calendar-auth.ts / validateFeedToken` | Pending · `supabase/functions/_shared/calendar-auth.ts` |
| EXPORT1732 | `supabase/functions/_shared/capacity.ts / canBookSlot` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1733 | `supabase/functions/_shared/capacity.ts / computeSlotCapacities` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1734 | `supabase/functions/_shared/capacity.ts / findGroupedSlots` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1735 | `supabase/functions/_shared/capacity.ts / getBookableSeatCount` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1736 | `supabase/functions/_shared/capacity.ts / getMaxSeatsForSlot` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1737 | `supabase/functions/_shared/capacity.ts / getSeatStatesForSlot` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1738 | `supabase/functions/_shared/capacity.ts / getSeatsNeeded` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1739 | `supabase/functions/_shared/capacity.ts / getSeatsUsed` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1740 | `supabase/functions/_shared/capacity.ts / getSeatsUsedMap` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1741 | `supabase/functions/_shared/capacity.ts / hasLargeDog` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1742 | `supabase/functions/_shared/capacity.ts / isEarlyCloseActive` | Pending · `supabase/functions/_shared/capacity.ts` |
| EXPORT1743 | `supabase/functions/_shared/captureFault.ts / buildEnvelope` | Pending · `supabase/functions/_shared/captureFault.ts` |
| EXPORT1744 | `supabase/functions/_shared/captureFault.ts / buildHeartbeatEnvelope` | Pending · `supabase/functions/_shared/captureFault.ts` |
| EXPORT1745 | `supabase/functions/_shared/captureFault.ts / captureFault` | Pending · `supabase/functions/_shared/captureFault.ts` |
| EXPORT1746 | `supabase/functions/_shared/captureFault.ts / parseDsn` | Pending · `supabase/functions/_shared/captureFault.ts` |
| EXPORT1747 | `supabase/functions/_shared/captureFault.ts / sendHeartbeat` | Pending · `supabase/functions/_shared/captureFault.ts` |
| EXPORT1748 | `supabase/functions/_shared/captureFault.ts / shouldReport` | Pending · `supabase/functions/_shared/captureFault.ts` |
| EXPORT1749 | `supabase/functions/_shared/channelPolicy.ts / blockReason` | Pending · `supabase/functions/_shared/channelPolicy.ts` |
| EXPORT1750 | `supabase/functions/_shared/channelPolicy.ts / blockText` | Pending · `supabase/functions/_shared/channelPolicy.ts` |
| EXPORT1751 | `supabase/functions/_shared/channelPolicy.ts / canSendMarketing` | Pending · `supabase/functions/_shared/channelPolicy.ts` |
| EXPORT1752 | `supabase/functions/_shared/channelPolicy.ts / isSmsCapableNumber` | Pending · `supabase/functions/_shared/channelPolicy.ts` |
| EXPORT1753 | `supabase/functions/_shared/channelPolicy.ts / operationalChannelAvailable` | Pending · `supabase/functions/_shared/channelPolicy.ts` |
| EXPORT1754 | `supabase/functions/_shared/closedDay.ts / isDayClosed` | Pending · `supabase/functions/_shared/closedDay.ts` |
| EXPORT1755 | `supabase/functions/_shared/collectionFallback.ts / chaseFailedCollectionNotice` | Pending · `supabase/functions/_shared/collectionFallback.ts` |
| EXPORT1756 | `supabase/functions/_shared/collectionFallback.ts / collectionSmsText` | Pending · `supabase/functions/_shared/collectionFallback.ts` |
| EXPORT1757 | `supabase/functions/_shared/collectionFallback.ts / planCollectionFallback` | Pending · `supabase/functions/_shared/collectionFallback.ts` |
| EXPORT1758 | `supabase/functions/_shared/confirmButtons.ts / buildConfirmButtonsMetaBody` | Pending · `supabase/functions/_shared/confirmButtons.ts` |
| EXPORT1759 | `supabase/functions/_shared/confirmButtons.ts / runConfirmButtons` | Pending · `supabase/functions/_shared/confirmButtons.ts` |
| EXPORT1760 | `supabase/functions/_shared/confirmButtons.ts / toMetaTo` | Pending · `supabase/functions/_shared/confirmButtons.ts` |
| EXPORT1761 | `supabase/functions/_shared/confirmButtons.ts / validateConfirmButtonsBody` | Pending · `supabase/functions/_shared/confirmButtons.ts` |
| EXPORT1762 | `supabase/functions/_shared/confirmButtons.ts / yesLabelFor` | Pending · `supabase/functions/_shared/confirmButtons.ts` |
| EXPORT1763 | `supabase/functions/_shared/cors.ts / buildAllowedOrigins` | Pending · `supabase/functions/_shared/cors.ts` |
| EXPORT1764 | `supabase/functions/_shared/cors.ts / buildCorsHeaders` | Pending · `supabase/functions/_shared/cors.ts` |
| EXPORT1765 | `supabase/functions/_shared/customerName.ts / greetingName` | Pending · `supabase/functions/_shared/customerName.ts` |
| EXPORT1766 | `supabase/functions/_shared/customerName.ts / isPlaceholderName` | Pending · `supabase/functions/_shared/customerName.ts` |
| EXPORT1767 | `supabase/functions/_shared/customerName.ts / realFirstName` | Pending · `supabase/functions/_shared/customerName.ts` |
| EXPORT1768 | `supabase/functions/_shared/deliveryStatus.ts / metaFailureSummary` | Pending · `supabase/functions/_shared/deliveryStatus.ts` |
| EXPORT1769 | `supabase/functions/_shared/deliveryStatus.ts / notificationLogPatchForStatus` | Pending · `supabase/functions/_shared/deliveryStatus.ts` |
| EXPORT1770 | `supabase/functions/_shared/deliveryStatus.ts / shouldAdvanceWhatsAppStatus` | Pending · `supabase/functions/_shared/deliveryStatus.ts` |
| EXPORT1771 | `supabase/functions/_shared/denialCopy.ts / canRetryAnotherTime` | Pending · `supabase/functions/_shared/denialCopy.ts` |
| EXPORT1772 | `supabase/functions/_shared/denialCopy.ts / friendlyDenialMessage` | Pending · `supabase/functions/_shared/denialCopy.ts` |
| EXPORT1773 | `supabase/functions/_shared/denialCopy.ts / mapDenialReason` | Pending · `supabase/functions/_shared/denialCopy.ts` |
| EXPORT1774 | `supabase/functions/_shared/deviceTokens.ts / loadDeviceTokensForHuman` | Pending · `supabase/functions/_shared/deviceTokens.ts` |
| EXPORT1775 | `supabase/functions/_shared/deviceTokens.ts / sendableDeviceTokens` | Pending · `supabase/functions/_shared/deviceTokens.ts` |
| EXPORT1776 | `supabase/functions/_shared/email.ts / emailParts` | Pending · `supabase/functions/_shared/email.ts` |
| EXPORT1777 | `supabase/functions/_shared/email.ts / sendEmail` | Pending · `supabase/functions/_shared/email.ts` |
| EXPORT1778 | `supabase/functions/_shared/email.ts / sendEmailDetailed` | Pending · `supabase/functions/_shared/email.ts` |
| EXPORT1779 | `supabase/functions/_shared/emailHtml.ts / escapeHtml` | Pending · `supabase/functions/_shared/emailHtml.ts` |
| EXPORT1780 | `supabase/functions/_shared/emailHtml.ts / portalUrlFrom` | Pending · `supabase/functions/_shared/emailHtml.ts` |
| EXPORT1781 | `supabase/functions/_shared/emailHtml.ts / renderEmailHtml` | Pending · `supabase/functions/_shared/emailHtml.ts` |
| EXPORT1782 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / emergencyAttemptHooks` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1783 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / emergencyStatusAction` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1784 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / generateInvitationToken` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1785 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / hashInvitationToken` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1786 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / isEmergencyAttempt` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1787 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / isInvitationToken` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1788 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / isValidEmergencyAttempt` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1789 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / isValidEmergencySmsAttempt` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1790 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / rebookLink` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1791 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / redactInvitationLinks` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| EXPORT1792 | `supabase/functions/_shared/flowBooking.ts / addDays` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1793 | `supabase/functions/_shared/flowBooking.ts / addonOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1794 | `supabase/functions/_shared/flowBooking.ts / allocationIsImmediate` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1795 | `supabase/functions/_shared/flowBooking.ts / availableDateOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1796 | `supabase/functions/_shared/flowBooking.ts / availableGroupDateOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1797 | `supabase/functions/_shared/flowBooking.ts / availableSlotOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1798 | `supabase/functions/_shared/flowBooking.ts / bookingGroupSummary` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1799 | `supabase/functions/_shared/flowBooking.ts / bookingRef` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1800 | `supabase/functions/_shared/flowBooking.ts / bookingSummary` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1801 | `supabase/functions/_shared/flowBooking.ts / confirmBooking` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1802 | `supabase/functions/_shared/flowBooking.ts / confirmGroupBooking` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1803 | `supabase/functions/_shared/flowBooking.ts / formatDateLong` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1804 | `supabase/functions/_shared/flowBooking.ts / groupAllocations` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1805 | `supabase/functions/_shared/flowBooking.ts / groupSlotOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1806 | `supabase/functions/_shared/flowBooking.ts / isBookableOnline` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1807 | `supabase/functions/_shared/flowBooking.ts / listPetOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1808 | `supabase/functions/_shared/flowBooking.ts / petOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1809 | `supabase/functions/_shared/flowBooking.ts / sanitizeDayOverrides` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1810 | `supabase/functions/_shared/flowBooking.ts / serviceName` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1811 | `supabase/functions/_shared/flowBooking.ts / serviceOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1812 | `supabase/functions/_shared/flowBooking.ts / slotOptions` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1813 | `supabase/functions/_shared/flowBooking.ts / toDateStr` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| EXPORT1814 | `supabase/functions/_shared/flowCrypto.ts / decryptFlowRequest` | Pending · `supabase/functions/_shared/flowCrypto.ts` |
| EXPORT1815 | `supabase/functions/_shared/flowCrypto.ts / encryptFlowResponse` | Pending · `supabase/functions/_shared/flowCrypto.ts` |
| EXPORT1816 | `supabase/functions/_shared/flowCrypto.ts / verifyFlowSignature` | Pending · `supabase/functions/_shared/flowCrypto.ts` |
| EXPORT1817 | `supabase/functions/_shared/flowMessage.ts / buildFlowMetaBody` | Pending · `supabase/functions/_shared/flowMessage.ts` |
| EXPORT1818 | `supabase/functions/_shared/flowMessage.ts / validateFlowMessageParams` | Pending · `supabase/functions/_shared/flowMessage.ts` |
| EXPORT1819 | `supabase/functions/_shared/format.ts / formatDateLong` | Pending · `supabase/functions/_shared/format.ts` |
| EXPORT1820 | `supabase/functions/_shared/format.ts / formatDateShort` | Pending · `supabase/functions/_shared/format.ts` |
| EXPORT1821 | `supabase/functions/_shared/format.ts / formatTime` | Pending · `supabase/functions/_shared/format.ts` |
| EXPORT1822 | `supabase/functions/_shared/format.ts / joinNames` | Pending · `supabase/functions/_shared/format.ts` |
| EXPORT1823 | `supabase/functions/_shared/format.ts / sanitise` | Pending · `supabase/functions/_shared/format.ts` |
| EXPORT1824 | `supabase/functions/_shared/http.ts / fetchWithTimeout` | Pending · `supabase/functions/_shared/http.ts` |
| EXPORT1825 | `supabase/functions/_shared/ics-generator.ts / addMinutesToSlot` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| EXPORT1826 | `supabase/functions/_shared/ics-generator.ts / escapeIcsText` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| EXPORT1827 | `supabase/functions/_shared/ics-generator.ts / foldLine` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| EXPORT1828 | `supabase/functions/_shared/ics-generator.ts / formatIcsDateTime` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| EXPORT1829 | `supabase/functions/_shared/ics-generator.ts / formatIcsUtcTimestamp` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| EXPORT1830 | `supabase/functions/_shared/ics-generator.ts / generateVEvent` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| EXPORT1831 | `supabase/functions/_shared/ics-generator.ts / mapStatus` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| EXPORT1832 | `supabase/functions/_shared/ics-generator.ts / wrapCalendar` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| EXPORT1833 | `supabase/functions/_shared/inboundMessage.ts / extractInboundMedia` | Pending · `supabase/functions/_shared/inboundMessage.ts` |
| EXPORT1834 | `supabase/functions/_shared/inboundMessage.ts / extractMessageText` | Pending · `supabase/functions/_shared/inboundMessage.ts` |
| EXPORT1835 | `supabase/functions/_shared/inboundMessage.ts / flowCompletionRef` | Pending · `supabase/functions/_shared/inboundMessage.ts` |
| EXPORT1836 | `supabase/functions/_shared/inboundMessage.ts / isFlowCompletion` | Pending · `supabase/functions/_shared/inboundMessage.ts` |
| EXPORT1837 | `supabase/functions/_shared/inboundMessage.ts / mediaFileExtension` | Pending · `supabase/functions/_shared/inboundMessage.ts` |
| EXPORT1838 | `supabase/functions/_shared/inboundMessage.ts / mediaTooLargeToStore` | Pending · `supabase/functions/_shared/inboundMessage.ts` |
| EXPORT1839 | `supabase/functions/_shared/inboundMessage.ts / reactionFields` | Pending · `supabase/functions/_shared/inboundMessage.ts` |
| EXPORT1840 | `supabase/functions/_shared/internalInvoker.ts / createInternalInvoker` | Pending · `supabase/functions/_shared/internalInvoker.ts` |
| EXPORT1841 | `supabase/functions/_shared/log.ts / buildLine` | Pending · `supabase/functions/_shared/log.ts` |
| EXPORT1842 | `supabase/functions/_shared/log.ts / createLogger` | Pending · `supabase/functions/_shared/log.ts` |
| EXPORT1843 | `supabase/functions/_shared/log.ts / isRequestId` | Pending · `supabase/functions/_shared/log.ts` |
| EXPORT1844 | `supabase/functions/_shared/log.ts / redact` | Pending · `supabase/functions/_shared/log.ts` |
| EXPORT1845 | `supabase/functions/_shared/log.ts / resolveRequestId` | Pending · `supabase/functions/_shared/log.ts` |
| EXPORT1846 | `supabase/functions/_shared/manageBooking.ts / buildRescheduleInitialState` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1847 | `supabase/functions/_shared/manageBooking.ts / formatVisitWhen` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1848 | `supabase/functions/_shared/manageBooking.ts / groupUpcomingBookings` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1849 | `supabase/functions/_shared/manageBooking.ts / isInsideManageCutoff` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1850 | `supabase/functions/_shared/manageBooking.ts / isManageActionBlocked` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1851 | `supabase/functions/_shared/manageBooking.ts / joinNames` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1852 | `supabase/functions/_shared/manageBooking.ts / manageRowId` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1853 | `supabase/functions/_shared/manageBooking.ts / parseManageRowId` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1854 | `supabase/functions/_shared/manageBooking.ts / salonToday` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1855 | `supabase/functions/_shared/manageBooking.ts / serviceName` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1856 | `supabase/functions/_shared/manageBooking.ts / summariseVisit` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1857 | `supabase/functions/_shared/manageBooking.ts / visitStartInstant` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| EXPORT1858 | `supabase/functions/_shared/optOut.ts / decideOptOutSend` | Pending · `supabase/functions/_shared/optOut.ts` |
| EXPORT1859 | `supabase/functions/_shared/optOut.ts / isOptOutRequest` | Pending · `supabase/functions/_shared/optOut.ts` |
| EXPORT1860 | `supabase/functions/_shared/optOut.ts / phoneMatchKey` | Pending · `supabase/functions/_shared/optOut.ts` |
| EXPORT1861 | `supabase/functions/_shared/optOut.ts / phoneMatchPattern` | Pending · `supabase/functions/_shared/optOut.ts` |
| EXPORT1862 | `supabase/functions/_shared/optOut.ts / ukNationalDigits` | Pending · `supabase/functions/_shared/optOut.ts` |
| EXPORT1863 | `supabase/functions/_shared/optOut.ts / ukPhoneMatchPattern` | Pending · `supabase/functions/_shared/optOut.ts` |
| EXPORT1864 | `supabase/functions/_shared/pipelineHealth.ts / buildPipelineHealthLine` | Pending · `supabase/functions/_shared/pipelineHealth.ts` |
| EXPORT1865 | `supabase/functions/_shared/pipelineHealth.ts / parsePipelineHealthCounts` | Pending · `supabase/functions/_shared/pipelineHealth.ts` |
| EXPORT1866 | `supabase/functions/_shared/pipelineHealth.ts / pipelineHealthIsClean` | Pending · `supabase/functions/_shared/pipelineHealth.ts` |
| EXPORT1867 | `supabase/functions/_shared/recipients.ts / bookingCancellationSkipReason` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1868 | `supabase/functions/_shared/recipients.ts / bookingConfirmationSkipReason` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1869 | `supabase/functions/_shared/recipients.ts / channelAvailableFor` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1870 | `supabase/functions/_shared/recipients.ts / fetchHumansByIds` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1871 | `supabase/functions/_shared/recipients.ts / pickChannel` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1872 | `supabase/functions/_shared/recipients.ts / recipientIdsForBooking` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1873 | `supabase/functions/_shared/recipients.ts / reportStaffRescheduleReplacement` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1874 | `supabase/functions/_shared/recipients.ts / resolveConfirmationChannel` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1875 | `supabase/functions/_shared/recipients.ts / staffRescheduleReplacementWarning` | Pending · `supabase/functions/_shared/recipients.ts` |
| EXPORT1876 | `supabase/functions/_shared/reminderConfirmation.ts / detectReplyConfirmation` | Pending · `supabase/functions/_shared/reminderConfirmation.ts` |
| EXPORT1877 | `supabase/functions/_shared/reminderConfirmation.ts / hasConfirmationBlocker` | Pending · `supabase/functions/_shared/reminderConfirmation.ts` |
| EXPORT1878 | `supabase/functions/_shared/reminderConfirmation.ts / latestReplyConfirmation` | Pending · `supabase/functions/_shared/reminderConfirmation.ts` |
| EXPORT1879 | `supabase/functions/_shared/reminderPush.ts / interpretApnsSend` | Pending · `supabase/functions/_shared/reminderPush.ts` |
| EXPORT1880 | `supabase/functions/_shared/reminderPush.ts / postApnsSend` | Pending · `supabase/functions/_shared/reminderPush.ts` |
| EXPORT1881 | `supabase/functions/_shared/reminderPush.ts / reminderPushBody` | Pending · `supabase/functions/_shared/reminderPush.ts` |
| EXPORT1882 | `supabase/functions/_shared/reminderPush.ts / reminderPushBookingId` | Pending · `supabase/functions/_shared/reminderPush.ts` |
| EXPORT1883 | `supabase/functions/_shared/reminderPush.ts / reminderPushConfirmTarget` | Pending · `supabase/functions/_shared/reminderPush.ts` |
| EXPORT1884 | `supabase/functions/_shared/salonConstants.ts / bookedOrNullStatusOr` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1885 | `supabase/functions/_shared/salonConstants.ts / buildSlotGrid` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1886 | `supabase/functions/_shared/salonConstants.ts / isActiveBooking` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1887 | `supabase/functions/_shared/salonConstants.ts / isServiceAllowedForSize` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1888 | `supabase/functions/_shared/salonConstants.ts / keepingNullStatusOr` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1889 | `supabase/functions/_shared/salonConstants.ts / occupyingStatusOr` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1890 | `supabase/functions/_shared/salonConstants.ts / priceLabel` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1891 | `supabase/functions/_shared/salonConstants.ts / priceString` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1892 | `supabase/functions/_shared/salonConstants.ts / slotLabel` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| EXPORT1893 | `supabase/functions/_shared/sendIdentity.ts / checkSendIdentity` | Pending · `supabase/functions/_shared/sendIdentity.ts` |
| EXPORT1894 | `supabase/functions/_shared/sendIdentity.ts / observeSendIdentity` | Pending · `supabase/functions/_shared/sendIdentity.ts` |
| EXPORT1895 | `supabase/functions/_shared/sendOutcome.ts / classifyProviderResponse` | Pending · `supabase/functions/_shared/sendOutcome.ts` |
| EXPORT1896 | `supabase/functions/_shared/sendOutcome.ts / failedSendMayHaveGone` | Pending · `supabase/functions/_shared/sendOutcome.ts` |
| EXPORT1897 | `supabase/functions/_shared/sendOutcome.ts / isUnknownOutcomeBody` | Pending · `supabase/functions/_shared/sendOutcome.ts` |
| EXPORT1898 | `supabase/functions/_shared/sendOutcome.ts / isUnknownOutcomeLogMessage` | Pending · `supabase/functions/_shared/sendOutcome.ts` |
| EXPORT1899 | `supabase/functions/_shared/sendOutcome.ts / sendCallMayHaveGone` | Pending · `supabase/functions/_shared/sendOutcome.ts` |
| EXPORT1900 | `supabase/functions/_shared/sendOutcome.ts / unknownOutcomeLogMessage` | Pending · `supabase/functions/_shared/sendOutcome.ts` |
| EXPORT1901 | `supabase/functions/_shared/slackAlertWindow.ts / decidePosting` | Pending · `supabase/functions/_shared/slackAlertWindow.ts` |
| EXPORT1902 | `supabase/functions/_shared/slackAlertWindow.ts / isQueuedAlertStale` | Pending · `supabase/functions/_shared/slackAlertWindow.ts` |
| EXPORT1903 | `supabase/functions/_shared/slackAlertWindow.ts / isWithinPostingWindow` | Pending · `supabase/functions/_shared/slackAlertWindow.ts` |
| EXPORT1904 | `supabase/functions/_shared/slackAlertWindow.ts / londonDatePlus` | Pending · `supabase/functions/_shared/slackAlertWindow.ts` |
| EXPORT1905 | `supabase/functions/_shared/slackAlertWindow.ts / londonWallClock` | Pending · `supabase/functions/_shared/slackAlertWindow.ts` |
| EXPORT1906 | `supabase/functions/_shared/slackAlertWindow.ts / qualifiesForImmediatePost` | Pending · `supabase/functions/_shared/slackAlertWindow.ts` |
| EXPORT1907 | `supabase/functions/_shared/slackMessage.ts / alertBookingDate` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1908 | `supabase/functions/_shared/slackMessage.ts / alertBookingId` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1909 | `supabase/functions/_shared/slackMessage.ts / alertConversationId` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1910 | `supabase/functions/_shared/slackMessage.ts / bookingLink` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1911 | `supabase/functions/_shared/slackMessage.ts / buildAlertBody` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1912 | `supabase/functions/_shared/slackMessage.ts / buildAlertText` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1913 | `supabase/functions/_shared/slackMessage.ts / buildDedupeKey` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1914 | `supabase/functions/_shared/slackMessage.ts / conversationLink` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1915 | `supabase/functions/_shared/slackMessage.ts / describeDog` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1916 | `supabase/functions/_shared/slackMessage.ts / summaryShape` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| EXPORT1917 | `supabase/functions/_shared/smsDelivery.ts / applySmsStatus` | Pending · `supabase/functions/_shared/smsDelivery.ts` |
| EXPORT1918 | `supabase/functions/_shared/smsDelivery.ts / classifyTwilioStatus` | Pending · `supabase/functions/_shared/smsDelivery.ts` |
| EXPORT1919 | `supabase/functions/_shared/smsDelivery.ts / describeTwilioError` | Pending · `supabase/functions/_shared/smsDelivery.ts` |
| EXPORT1920 | `supabase/functions/_shared/smsDelivery.ts / essentialKind` | Pending · `supabase/functions/_shared/smsDelivery.ts` |
| EXPORT1921 | `supabase/functions/_shared/smsDelivery.ts / shouldApplyStatus` | Pending · `supabase/functions/_shared/smsDelivery.ts` |
| EXPORT1922 | `supabase/functions/_shared/smsDelivery.ts / smsFailureLine` | Pending · `supabase/functions/_shared/smsDelivery.ts` |
| EXPORT1923 | `supabase/functions/_shared/smsStop.ts / isRecipientUnsubscribed` | Pending · `supabase/functions/_shared/smsStop.ts` |
| EXPORT1924 | `supabase/functions/_shared/smsStop.ts / isSmsOptedOutOnNumber` | Pending · `supabase/functions/_shared/smsStop.ts` |
| EXPORT1925 | `supabase/functions/_shared/smsStop.ts / recordSmsStop` | Pending · `supabase/functions/_shared/smsStop.ts` |
| EXPORT1926 | `supabase/functions/_shared/squareClient.ts / createSquarePayment` | Pending · `supabase/functions/_shared/squareClient.ts` |
| EXPORT1927 | `supabase/functions/_shared/squareClient.ts / depositsEnabled` | Pending · `supabase/functions/_shared/squareClient.ts` |
| EXPORT1928 | `supabase/functions/_shared/squareClient.ts / refundSquarePayment` | Pending · `supabase/functions/_shared/squareClient.ts` |
| EXPORT1929 | `supabase/functions/_shared/squareClient.ts / squareApiBase` | Pending · `supabase/functions/_shared/squareClient.ts` |
| EXPORT1930 | `supabase/functions/_shared/squareClient.ts / squareConfigured` | Pending · `supabase/functions/_shared/squareClient.ts` |
| EXPORT1931 | `supabase/functions/_shared/squareDepositRefund.ts / executeDepositRefund` | Pending · `supabase/functions/_shared/squareDepositRefund.ts` |
| EXPORT1932 | `supabase/functions/_shared/squareSignature.ts / computeSquareSignature` | Pending · `supabase/functions/_shared/squareSignature.ts` |
| EXPORT1933 | `supabase/functions/_shared/squareSignature.ts / isValidSquareSignature` | Pending · `supabase/functions/_shared/squareSignature.ts` |
| EXPORT1934 | `supabase/functions/_shared/squareTerminal.ts / cancelReasonFromError` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1935 | `supabase/functions/_shared/squareTerminal.ts / cancelTerminalCheckout` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1936 | `supabase/functions/_shared/squareTerminal.ts / createTerminalCheckout` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1937 | `supabase/functions/_shared/squareTerminal.ts / formatCancelError` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1938 | `supabase/functions/_shared/squareTerminal.ts / getTerminalCheckout` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1939 | `supabase/functions/_shared/squareTerminal.ts / isExpiredAttempt` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1940 | `supabase/functions/_shared/squareTerminal.ts / isTimedOutAttempt` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1941 | `supabase/functions/_shared/squareTerminal.ts / terminalConfigured` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1942 | `supabase/functions/_shared/squareTerminal.ts / terminalDeviceId` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1943 | `supabase/functions/_shared/squareTerminal.ts / terminalEnabled` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1944 | `supabase/functions/_shared/squareTerminal.ts / verifiedTerminalPayment` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| EXPORT1945 | `supabase/functions/_shared/staffCollectionClaim.ts / withStaffCollectionClaim` | Pending · `supabase/functions/_shared/staffCollectionClaim.ts` |
| EXPORT1946 | `supabase/functions/_shared/staffFollowUp.ts / customerDisplayName` | Pending · `supabase/functions/_shared/staffFollowUp.ts` |
| EXPORT1947 | `supabase/functions/_shared/staffFollowUp.ts / followUpTodoText` | Pending · `supabase/functions/_shared/staffFollowUp.ts` |
| EXPORT1948 | `supabase/functions/_shared/staffFollowUp.ts / isStopReason` | Pending · `supabase/functions/_shared/staffFollowUp.ts` |
| EXPORT1949 | `supabase/functions/_shared/staffFollowUp.ts / raiseFollowUpTodo` | Pending · `supabase/functions/_shared/staffFollowUp.ts` |
| EXPORT1950 | `supabase/functions/_shared/staffPush.ts / buildStaffApnsMessage` | Pending · `supabase/functions/_shared/staffPush.ts` |
| EXPORT1951 | `supabase/functions/_shared/staffPush.ts / buildStaffPushMessage` | Pending · `supabase/functions/_shared/staffPush.ts` |
| EXPORT1952 | `supabase/functions/_shared/staffPush.ts / isStaffEventType` | Pending · `supabase/functions/_shared/staffPush.ts` |
| EXPORT1953 | `supabase/functions/_shared/staffPush.ts / reconcilePushDeliveries` | Pending · `supabase/functions/_shared/staffPush.ts` |
| EXPORT1954 | `supabase/functions/_shared/staffPush.ts / selectApnsRecipients` | Pending · `supabase/functions/_shared/staffPush.ts` |
| EXPORT1955 | `supabase/functions/_shared/staffPush.ts / selectRecipients` | Pending · `supabase/functions/_shared/staffPush.ts` |
| EXPORT1956 | `supabase/functions/_shared/templates.ts / mapMetaStatus` | Pending · `supabase/functions/_shared/templates.ts` |
| EXPORT1957 | `supabase/functions/_shared/templates.ts / mapTemplateStatusEvent` | Pending · `supabase/functions/_shared/templates.ts` |
| EXPORT1958 | `supabase/functions/_shared/templates.ts / normaliseCategory` | Pending · `supabase/functions/_shared/templates.ts` |
| EXPORT1959 | `supabase/functions/_shared/templates.ts / normaliseTemplateLanguage` | Pending · `supabase/functions/_shared/templates.ts` |
| EXPORT1960 | `supabase/functions/_shared/templates.ts / parseTemplateStatusEvent` | Pending · `supabase/functions/_shared/templates.ts` |
| EXPORT1961 | `supabase/functions/_shared/testSupport/statefulDb.ts / fake` | Pending · `supabase/functions/_shared/testSupport/statefulDb.ts` |
| EXPORT1962 | `supabase/functions/_shared/twilio.ts / normaliseUkPhone` | Pending · `supabase/functions/_shared/twilio.ts` |
| EXPORT1963 | `supabase/functions/_shared/twilio.ts / sendSms` | Pending · `supabase/functions/_shared/twilio.ts` |
| EXPORT1964 | `supabase/functions/_shared/twilio.ts / sendSmsBoolean` | Pending · `supabase/functions/_shared/twilio.ts` |
| EXPORT1965 | `supabase/functions/_shared/twilio.ts / sendWhatsApp` | Pending · `supabase/functions/_shared/twilio.ts` |
| EXPORT1966 | `supabase/functions/_shared/twilio.ts / sendWhatsAppBoolean` | Pending · `supabase/functions/_shared/twilio.ts` |
| EXPORT1967 | `supabase/functions/_shared/twilioDelivery.ts / isDeliveryUnconfirmed` | Pending · `supabase/functions/_shared/twilioDelivery.ts` |
| EXPORT1968 | `supabase/functions/_shared/twilioDelivery.ts / notificationLogPatchForTwilioWhatsApp` | Pending · `supabase/functions/_shared/twilioDelivery.ts` |
| EXPORT1969 | `supabase/functions/_shared/twilioSignature.ts / computeTwilioSignature` | Pending · `supabase/functions/_shared/twilioSignature.ts` |
| EXPORT1970 | `supabase/functions/_shared/twilioSignature.ts / isValidTwilioSignature` | Pending · `supabase/functions/_shared/twilioSignature.ts` |
| EXPORT1971 | `supabase/functions/_shared/webhook-auth.ts / isAuthorizedWebhook` | Pending · `supabase/functions/_shared/webhook-auth.ts` |
| EXPORT1972 | `supabase/functions/_shared/webhook-auth.ts / timingSafeEqualHeader` | Pending · `supabase/functions/_shared/webhook-auth.ts` |
| EXPORT1973 | `supabase/functions/_shared/webpush.ts / base64UrlToUint8Array` | Pending · `supabase/functions/_shared/webpush.ts` |
| EXPORT1974 | `supabase/functions/_shared/webpush.ts / buildVapidJwt` | Pending · `supabase/functions/_shared/webpush.ts` |
| EXPORT1975 | `supabase/functions/_shared/webpush.ts / encryptPayload` | Pending · `supabase/functions/_shared/webpush.ts` |
| EXPORT1976 | `supabase/functions/_shared/webpush.ts / sendWebPush` | Pending · `supabase/functions/_shared/webpush.ts` |
| EXPORT1977 | `supabase/functions/_shared/webpush.ts / uint8ArrayToBase64Url` | Pending · `supabase/functions/_shared/webpush.ts` |
| EXPORT1978 | `supabase/functions/_shared/whatsappMedia.ts / fetchAndStoreInboundMedia` | Pending · `supabase/functions/_shared/whatsappMedia.ts` |
| EXPORT1979 | `supabase/functions/apns-send/handler.ts / createApnsSendHandler` | Pending · `supabase/functions/apns-send/handler.ts` |
| EXPORT1980 | `supabase/functions/apns-send/handler.ts / handleApnsSend` | Pending · `supabase/functions/apns-send/handler.ts` |
| EXPORT1981 | `supabase/functions/apns-send/handler.ts / parseApnsSendBody` | Pending · `supabase/functions/apns-send/handler.ts` |
| EXPORT1982 | `supabase/functions/apply-customer-confirm/handler.ts / handleApplyCustomerConfirm` | Pending · `supabase/functions/apply-customer-confirm/handler.ts` |
| EXPORT1983 | `supabase/functions/calendar-feed/handler.ts / handleCalendarFeed` | Pending · `supabase/functions/calendar-feed/handler.ts` |
| EXPORT1984 | `supabase/functions/calendar-ics/handler.ts / handleCalendarIcs` | Pending · `supabase/functions/calendar-ics/handler.ts` |
| EXPORT1985 | `supabase/functions/customer-phone-on-file/handler.ts / handleCustomerPhoneOnFile` | Pending · `supabase/functions/customer-phone-on-file/handler.ts` |
| EXPORT1986 | `supabase/functions/emergency-rebooking-invite/handler.ts / createEmergencyRebookingInviteHandler` | Pending · `supabase/functions/emergency-rebooking-invite/handler.ts` |
| EXPORT1987 | `supabase/functions/emergency-rebooking-invite/handler.ts / handleEmergencyRebookingInvite` | Pending · `supabase/functions/emergency-rebooking-invite/handler.ts` |
| EXPORT1988 | `supabase/functions/emergency-rebooking-invite/handler.ts / hashInvitationToken` | Pending · `supabase/functions/emergency-rebooking-invite/handler.ts` |
| EXPORT1989 | `supabase/functions/emergency-rebooking-invite/handler.ts / verifyEmergencyInvitationToken` | Pending · `supabase/functions/emergency-rebooking-invite/handler.ts` |
| EXPORT1990 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / drainEmergencyClosure` | Pending · `supabase/functions/emergency-rebooking-notify/dispatch.ts` |
| EXPORT1991 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / invitationSmsText` | Pending · `supabase/functions/emergency-rebooking-notify/dispatch.ts` |
| EXPORT1992 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / invitationTemplateParams` | Pending · `supabase/functions/emergency-rebooking-notify/dispatch.ts` |
| EXPORT1993 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / recoverEmergencyInvitations` | Pending · `supabase/functions/emergency-rebooking-notify/dispatch.ts` |
| EXPORT1994 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / whatsappTemplateReady` | Pending · `supabase/functions/emergency-rebooking-notify/dispatch.ts` |
| EXPORT1995 | `supabase/functions/emergency-rebooking-notify/handler.ts / createEmergencyNotifyHandler` | Pending · `supabase/functions/emergency-rebooking-notify/handler.ts` |
| EXPORT1996 | `supabase/functions/emergency-rebooking-notify/handler.ts / handleEmergencyRebookingNotify` | Pending · `supabase/functions/emergency-rebooking-notify/handler.ts` |
| EXPORT1997 | `supabase/functions/notify-booking-cancelled/handler.ts / cancellationAppointmentWhen` | Pending · `supabase/functions/notify-booking-cancelled/handler.ts` |
| EXPORT1998 | `supabase/functions/notify-booking-cancelled/handler.ts / cancellationCause` | Pending · `supabase/functions/notify-booking-cancelled/handler.ts` |
| EXPORT1999 | `supabase/functions/notify-booking-cancelled/handler.ts / cancellationNotice` | Pending · `supabase/functions/notify-booking-cancelled/handler.ts` |
| EXPORT2000 | `supabase/functions/notify-booking-cancelled/handler.ts / cancellationWhatsAppEnabled` | Pending · `supabase/functions/notify-booking-cancelled/handler.ts` |
| EXPORT2001 | `supabase/functions/notify-booking-cancelled/handler.ts / handleBookingCancelled` | Pending · `supabase/functions/notify-booking-cancelled/handler.ts` |
| EXPORT2002 | `supabase/functions/notify-booking-cancelled/handler.ts / isSalonCancellation` | Pending · `supabase/functions/notify-booking-cancelled/handler.ts` |
| EXPORT2003 | `supabase/functions/notify-staff/handler.ts / createNotifyStaffHandler` | Pending · `supabase/functions/notify-staff/handler.ts` |
| EXPORT2004 | `supabase/functions/notify-staff/handler.ts / handleNotifyStaff` | Pending · `supabase/functions/notify-staff/handler.ts` |
| EXPORT2005 | `supabase/functions/notify-waitlist-joined/handler.ts / handleWaitlistJoined` | Pending · `supabase/functions/notify-waitlist-joined/handler.ts` |
| EXPORT2006 | `supabase/functions/postcode-lookup/input.ts / normalisePostcode` | Pending · `supabase/functions/postcode-lookup/input.ts` |
| EXPORT2007 | `supabase/functions/postcode-lookup/input.ts / parseLookupInput` | Pending · `supabase/functions/postcode-lookup/input.ts` |
| EXPORT2008 | `supabase/functions/postcode-lookup/provider.ts / lookupAddresses` | Pending · `supabase/functions/postcode-lookup/provider.ts` |
| EXPORT2009 | `supabase/functions/postcode-lookup/provider.ts / providerErrorCode` | Pending · `supabase/functions/postcode-lookup/provider.ts` |
| EXPORT2010 | `supabase/functions/register-device-token/handler.ts / createRegisterDeviceTokenHandler` | Pending · `supabase/functions/register-device-token/handler.ts` |
| EXPORT2011 | `supabase/functions/register-device-token/handler.ts / handleRegisterDeviceToken` | Pending · `supabase/functions/register-device-token/handler.ts` |
| EXPORT2012 | `supabase/functions/register-device-token/handler.ts / parseRegisterBody` | Pending · `supabase/functions/register-device-token/handler.ts` |
| EXPORT2013 | `supabase/functions/reminder-sms-fallback/handler.ts / handleSmsFallback` | Pending · `supabase/functions/reminder-sms-fallback/handler.ts` |
| EXPORT2014 | `supabase/functions/reminder-sms-fallback/handler.ts / noticeStillRelevant` | Pending · `supabase/functions/reminder-sms-fallback/handler.ts` |
| EXPORT2015 | `supabase/functions/reminder-sms-fallback/handler.ts / smsGroupKey` | Pending · `supabase/functions/reminder-sms-fallback/handler.ts` |
| EXPORT2016 | `supabase/functions/sms-send/handler.ts / handleSendRequest` | Pending · `supabase/functions/sms-send/handler.ts` |
| EXPORT2017 | `supabase/functions/square-deposit-charge/handler.ts / createSquareDepositChargeHandler` | Pending · `supabase/functions/square-deposit-charge/handler.ts` |
| EXPORT2018 | `supabase/functions/square-deposit-charge/handler.ts / handleSquareDepositCharge` | Pending · `supabase/functions/square-deposit-charge/handler.ts` |
| EXPORT2019 | `supabase/functions/square-deposit-charge/handler.ts / validateChargeBody` | Pending · `supabase/functions/square-deposit-charge/handler.ts` |
| EXPORT2020 | `supabase/functions/square-deposit-refund/handler.ts / createSquareDepositRefundHandler` | Pending · `supabase/functions/square-deposit-refund/handler.ts` |
| EXPORT2021 | `supabase/functions/square-deposit-refund/handler.ts / handleSquareDepositRefund` | Pending · `supabase/functions/square-deposit-refund/handler.ts` |
| EXPORT2022 | `supabase/functions/square-deposit-staff/handler.ts / createSquareDepositStaffHandler` | Pending · `supabase/functions/square-deposit-staff/handler.ts` |
| EXPORT2023 | `supabase/functions/square-deposit-staff/handler.ts / handleSquareDepositStaff` | Pending · `supabase/functions/square-deposit-staff/handler.ts` |
| EXPORT2024 | `supabase/functions/square-deposit-staff/handler.ts / validateStaffBody` | Pending · `supabase/functions/square-deposit-staff/handler.ts` |
| EXPORT2025 | `supabase/functions/square-deposit-webhook/handler.ts / createSquareDepositWebhookHandler` | Pending · `supabase/functions/square-deposit-webhook/handler.ts` |
| EXPORT2026 | `supabase/functions/square-deposit-webhook/handler.ts / handleSquareDepositWebhook` | Pending · `supabase/functions/square-deposit-webhook/handler.ts` |
| EXPORT2027 | `supabase/functions/square-terminal/handler.ts / createSquareTerminalHandler` | Pending · `supabase/functions/square-terminal/handler.ts` |
| EXPORT2028 | `supabase/functions/square-terminal/handler.ts / handleSquareTerminal` | Pending · `supabase/functions/square-terminal/handler.ts` |
| EXPORT2029 | `supabase/functions/square-terminal/handler.ts / validateTerminalBody` | Pending · `supabase/functions/square-terminal/handler.ts` |
| EXPORT2030 | `supabase/functions/staff-invite/handler.ts / createStaffInviteHandler` | Pending · `supabase/functions/staff-invite/handler.ts` |
| EXPORT2031 | `supabase/functions/staff-invite/handler.ts / handleStaffInvite` | Pending · `supabase/functions/staff-invite/handler.ts` |
| EXPORT2032 | `supabase/functions/staff-invite/handler.ts / validateInviteInput` | Pending · `supabase/functions/staff-invite/handler.ts` |
| EXPORT2033 | `supabase/functions/twilio-status/handler.ts / handleTwilioStatus` | Pending · `supabase/functions/twilio-status/handler.ts` |
| EXPORT2034 | `supabase/functions/whatsapp-agent/handler.ts / handleAgentRequest` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| EXPORT2035 | `supabase/functions/whatsapp-agent/handler.ts / parseExtractedState` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| EXPORT2036 | `supabase/functions/whatsapp-flow-endpoint/clientError.ts / clientErrorNotice` | Pending · `supabase/functions/whatsapp-flow-endpoint/clientError.ts` |
| EXPORT2037 | `supabase/functions/whatsapp-flow-endpoint/db.ts / cancelOldBookingForReschedule` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2038 | `supabase/functions/whatsapp-flow-endpoint/db.ts / completeSession` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2039 | `supabase/functions/whatsapp-flow-endpoint/db.ts / createServiceClient` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2040 | `supabase/functions/whatsapp-flow-endpoint/db.ts / failSession` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2041 | `supabase/functions/whatsapp-flow-endpoint/db.ts / getActiveOwnedBookings` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2042 | `supabase/functions/whatsapp-flow-endpoint/db.ts / loadCommittedRescheduleReceipt` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2043 | `supabase/functions/whatsapp-flow-endpoint/db.ts / loadSession` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2044 | `supabase/functions/whatsapp-flow-endpoint/db.ts / makeFlowDb` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2045 | `supabase/functions/whatsapp-flow-endpoint/db.ts / saveSession` | Pending · `supabase/functions/whatsapp-flow-endpoint/db.ts` |
| EXPORT2046 | `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts / gateFlowSession` | Pending · `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts` |
| EXPORT2047 | `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts / handleRescheduleConfirm` | Pending · `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts` |
| EXPORT2048 | `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts / reviewedBookingSnapshotsEqual` | Pending · `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts` |
| EXPORT2049 | `supabase/functions/whatsapp-send/confirmationCompletes.ts / completeConversationAfterConfirmation` | Pending · `supabase/functions/whatsapp-send/confirmationCompletes.ts` |
| EXPORT2050 | `supabase/functions/whatsapp-send/handler.ts / handleSendRequest` | Pending · `supabase/functions/whatsapp-send/handler.ts` |
| EXPORT2051 | `supabase/functions/whatsapp-send/staffReschedule.ts / dispatchStaffReschedule` | Pending · `supabase/functions/whatsapp-send/staffReschedule.ts` |
| EXPORT2052 | `supabase/functions/whatsapp-send/staffReschedule.ts / recoverStaffReschedules` | Pending · `supabase/functions/whatsapp-send/staffReschedule.ts` |
| EXPORT2053 | `supabase/functions/whatsapp-send/staffReschedule.ts / rescheduleSmsText` | Pending · `supabase/functions/whatsapp-send/staffReschedule.ts` |
| EXPORT2054 | `supabase/functions/whatsapp-send/staffReschedule.ts / rescheduleTemplateParams` | Pending · `supabase/functions/whatsapp-send/staffReschedule.ts` |
| EXPORT2055 | `website/src/App.jsx / MarketingApp` | Pending · `website/src/App.jsx` |
| EXPORT2056 | `website/src/App.jsx / default` | Pending · `website/src/App.jsx` |
| EXPORT2057 | `website/src/components/BackgroundSticker.jsx / default` | Pending · `website/src/components/BackgroundSticker.jsx` |
| EXPORT2058 | `website/src/components/BrandIcons.jsx / BrushIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2059 | `website/src/components/BrandIcons.jsx / CalendarCycleIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2060 | `website/src/components/BrandIcons.jsx / ChecklistIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2061 | `website/src/components/BrandIcons.jsx / DogWalkIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2062 | `website/src/components/BrandIcons.jsx / MapPinTrailIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2063 | `website/src/components/BrandIcons.jsx / ParkingIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2064 | `website/src/components/BrandIcons.jsx / PetShopIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2065 | `website/src/components/BrandIcons.jsx / PetSitterIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2066 | `website/src/components/BrandIcons.jsx / RouteClockIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2067 | `website/src/components/BrandIcons.jsx / VetIcon` | Pending · `website/src/components/BrandIcons.jsx` |
| EXPORT2068 | `website/src/components/CookieConsent.jsx / default` | Pending · `website/src/components/CookieConsent.jsx` |
| EXPORT2069 | `website/src/components/DogSilhouette.jsx / default` | Pending · `website/src/components/DogSilhouette.jsx` |
| EXPORT2070 | `website/src/components/ErrorBoundary.jsx / default.componentDidCatch` | Pending · `website/src/components/ErrorBoundary.jsx` |
| EXPORT2071 | `website/src/components/ErrorBoundary.jsx / default.getDerivedStateFromError` | Pending · `website/src/components/ErrorBoundary.jsx` |
| EXPORT2072 | `website/src/components/ErrorBoundary.jsx / default.render` | Pending · `website/src/components/ErrorBoundary.jsx` |
| EXPORT2073 | `website/src/components/ExternalRedirect.jsx / default` | Pending · `website/src/components/ExternalRedirect.jsx` |
| EXPORT2074 | `website/src/components/FadeIn.jsx / default` | Pending · `website/src/components/FadeIn.jsx` |
| EXPORT2075 | `website/src/components/GoogleReviews.jsx / default` | Pending · `website/src/components/GoogleReviews.jsx` |
| EXPORT2076 | `website/src/components/GuideLinks.jsx / default` | Pending · `website/src/components/GuideLinks.jsx` |
| EXPORT2077 | `website/src/components/HolidayNoticeCard.jsx / default` | Pending · `website/src/components/HolidayNoticeCard.jsx` |
| EXPORT2078 | `website/src/components/LandingPopup.jsx / default` | Pending · `website/src/components/LandingPopup.jsx` |
| EXPORT2079 | `website/src/components/MagneticButton.jsx / default` | Pending · `website/src/components/MagneticButton.jsx` |
| EXPORT2080 | `website/src/components/MobileQuickActions.jsx / default` | Pending · `website/src/components/MobileQuickActions.jsx` |
| EXPORT2081 | `website/src/components/OpenDaysCalendar.jsx / default` | Pending · `website/src/components/OpenDaysCalendar.jsx` |
| EXPORT2082 | `website/src/components/ParallaxSection.jsx / default` | Pending · `website/src/components/ParallaxSection.jsx` |
| EXPORT2083 | `website/src/components/PawPrint.jsx / default` | Pending · `website/src/components/PawPrint.jsx` |
| EXPORT2084 | `website/src/components/PolaroidImage.jsx / default` | Pending · `website/src/components/PolaroidImage.jsx` |
| EXPORT2085 | `website/src/components/ProcessTimeline.jsx / default` | Pending · `website/src/components/ProcessTimeline.jsx` |
| EXPORT2086 | `website/src/components/ResponsiveImage.jsx / default` | Pending · `website/src/components/ResponsiveImage.jsx` |
| EXPORT2087 | `website/src/components/ScrollRestoration.jsx / default` | Pending · `website/src/components/ScrollRestoration.jsx` |
| EXPORT2088 | `website/src/components/ScrollToTop.jsx / default` | Pending · `website/src/components/ScrollToTop.jsx` |
| EXPORT2089 | `website/src/components/SectionDivider.jsx / default` | Pending · `website/src/components/SectionDivider.jsx` |
| EXPORT2090 | `website/src/components/ServiceCard.jsx / SizeGuide` | Pending · `website/src/components/ServiceCard.jsx` |
| EXPORT2091 | `website/src/components/ServiceCard.jsx / SizePrices` | Pending · `website/src/components/ServiceCard.jsx` |
| EXPORT2092 | `website/src/components/ServiceCard.jsx / default` | Pending · `website/src/components/ServiceCard.jsx` |
| EXPORT2093 | `website/src/components/ServiceIcons.jsx / BathtubIcon` | Pending · `website/src/components/ServiceIcons.jsx` |
| EXPORT2094 | `website/src/components/ServiceIcons.jsx / DogBrushIcon` | Pending · `website/src/components/ServiceIcons.jsx` |
| EXPORT2095 | `website/src/components/ServiceIcons.jsx / EarIcon` | Pending · `website/src/components/ServiceIcons.jsx` |
| EXPORT2096 | `website/src/components/ServiceIcons.jsx / GlandIcon` | Pending · `website/src/components/ServiceIcons.jsx` |
| EXPORT2097 | `website/src/components/ServiceIcons.jsx / NailIcon` | Pending · `website/src/components/ServiceIcons.jsx` |
| EXPORT2098 | `website/src/components/ServiceIcons.jsx / PuppyIcon` | Pending · `website/src/components/ServiceIcons.jsx` |
| EXPORT2099 | `website/src/components/ServiceIcons.jsx / ScissorsIcon` | Pending · `website/src/components/ServiceIcons.jsx` |
| EXPORT2100 | `website/src/components/SmarterDogHomepage.jsx / default` | Pending · `website/src/components/SmarterDogHomepage.jsx` |
| EXPORT2101 | `website/src/components/pages/CommunityPage.jsx / default` | Pending · `website/src/components/pages/CommunityPage.jsx` |
| EXPORT2102 | `website/src/components/pages/FAQPage.jsx / default` | Pending · `website/src/components/pages/FAQPage.jsx` |
| EXPORT2103 | `website/src/components/pages/MattedCoatPolicyPage.jsx / default` | Pending · `website/src/components/pages/MattedCoatPolicyPage.jsx` |
| EXPORT2104 | `website/src/components/pages/NeedGuide.jsx / SalonFactsNote` | Pending · `website/src/components/pages/NeedGuide.jsx` |
| EXPORT2105 | `website/src/components/pages/NeedGuide.jsx / default` | Pending · `website/src/components/pages/NeedGuide.jsx` |
| EXPORT2106 | `website/src/components/pages/NotFoundPage.jsx / default` | Pending · `website/src/components/pages/NotFoundPage.jsx` |
| EXPORT2107 | `website/src/components/pages/OurApproachPage.jsx / default` | Pending · `website/src/components/pages/OurApproachPage.jsx` |
| EXPORT2108 | `website/src/components/pages/PrivacyPolicyPage.jsx / default` | Pending · `website/src/components/pages/PrivacyPolicyPage.jsx` |
| EXPORT2109 | `website/src/components/pages/ServicesPage.jsx / default` | Pending · `website/src/components/pages/ServicesPage.jsx` |
| EXPORT2110 | `website/src/components/pages/SupportPage.jsx / default` | Pending · `website/src/components/pages/SupportPage.jsx` |
| EXPORT2111 | `website/src/components/pages/TermsPage.jsx / default` | Pending · `website/src/components/pages/TermsPage.jsx` |
| EXPORT2112 | `website/src/components/sections/AIConciergeSection.jsx / default` | Pending · `website/src/components/sections/AIConciergeSection.jsx` |
| EXPORT2113 | `website/src/components/sections/AftercareGuidesSection.jsx / default` | Pending · `website/src/components/sections/AftercareGuidesSection.jsx` |
| EXPORT2114 | `website/src/components/sections/CTASection.jsx / default` | Pending · `website/src/components/sections/CTASection.jsx` |
| EXPORT2115 | `website/src/components/sections/FooterSection.jsx / default` | Pending · `website/src/components/sections/FooterSection.jsx` |
| EXPORT2116 | `website/src/components/sections/GallerySection.jsx / default` | Pending · `website/src/components/sections/GallerySection.jsx` |
| EXPORT2117 | `website/src/components/sections/HeroSection.jsx / default` | Pending · `website/src/components/sections/HeroSection.jsx` |
| EXPORT2118 | `website/src/components/sections/HoundslySection.jsx / default` | Pending · `website/src/components/sections/HoundslySection.jsx` |
| EXPORT2119 | `website/src/components/sections/LocationCredibilitySection.jsx / default` | Pending · `website/src/components/sections/LocationCredibilitySection.jsx` |
| EXPORT2120 | `website/src/components/sections/Navigation.jsx / BrandStripe` | Pending · `website/src/components/sections/Navigation.jsx` |
| EXPORT2121 | `website/src/components/sections/Navigation.jsx / default` | Pending · `website/src/components/sections/Navigation.jsx` |
| EXPORT2122 | `website/src/components/sections/ServicesSection.jsx / default` | Pending · `website/src/components/sections/ServicesSection.jsx` |
| EXPORT2123 | `website/src/components/sections/TestimonialsSection.jsx / default` | Pending · `website/src/components/sections/TestimonialsSection.jsx` |
| EXPORT2124 | `website/src/components/sections/TrustSection.jsx / default` | Pending · `website/src/components/sections/TrustSection.jsx` |
| EXPORT2125 | `website/src/constants/salonFacts.js / formatTime12h` | Pending · `website/src/constants/salonFacts.js` |
| EXPORT2126 | `website/src/constants/salonFacts.js / toWhatsAppDigits` | Pending · `website/src/constants/salonFacts.js` |
| EXPORT2127 | `website/src/constants/salonFacts.js / whatsAppUrl` | Pending · `website/src/constants/salonFacts.js` |
| EXPORT2128 | `website/src/content/faqs.js / faqGroups` | Pending · `website/src/content/faqs.js` |
| EXPORT2129 | `website/src/content/linkLabel.js / linkLabelFor` | Pending · `website/src/content/linkLabel.js` |
| EXPORT2130 | `website/src/entry-server.jsx / render` | Pending · `website/src/entry-server.jsx` |
| EXPORT2131 | `website/src/hooks/useDocumentTitle.js / default` | Pending · `website/src/hooks/useDocumentTitle.js` |
| EXPORT2132 | `website/src/hooks/useDocumentTitle.js / useDocumentTitle` | Pending · `website/src/hooks/useDocumentTitle.js` |
| EXPORT2133 | `website/src/hooks/useFocusTrap.js / useFocusTrap` | Pending · `website/src/hooks/useFocusTrap.js` |
| EXPORT2134 | `website/src/hooks/useHolidayNotices.js / default` | Pending · `website/src/hooks/useHolidayNotices.js` |
| EXPORT2135 | `website/src/hooks/useHolidayNotices.js / useHolidayNoticeStatus` | Pending · `website/src/hooks/useHolidayNotices.js` |
| EXPORT2136 | `website/src/hooks/useHolidayNotices.js / useHolidayNotices` | Pending · `website/src/hooks/useHolidayNotices.js` |
| EXPORT2137 | `website/src/hooks/useOpenDays.js / default` | Pending · `website/src/hooks/useOpenDays.js` |
| EXPORT2138 | `website/src/hooks/useOpenDays.js / useOpenDays` | Pending · `website/src/hooks/useOpenDays.js` |
| EXPORT2139 | `website/src/hooks/usePageTracking.js / default` | Pending · `website/src/hooks/usePageTracking.js` |
| EXPORT2140 | `website/src/hooks/usePageTracking.js / usePageTracking` | Pending · `website/src/hooks/usePageTracking.js` |
| EXPORT2141 | `website/src/hooks/usePrefersReducedMotion.js / default` | Pending · `website/src/hooks/usePrefersReducedMotion.js` |
| EXPORT2142 | `website/src/hooks/useRouteSeo.js / default` | Pending · `website/src/hooks/useRouteSeo.js` |
| EXPORT2143 | `website/src/hooks/useRouteSeo.js / useRouteSeo` | Pending · `website/src/hooks/useRouteSeo.js` |
| EXPORT2144 | `website/src/hooks/useSalonFacts.js / default` | Pending · `website/src/hooks/useSalonFacts.js` |
| EXPORT2145 | `website/src/hooks/useSalonFacts.js / useSalonFacts` | Pending · `website/src/hooks/useSalonFacts.js` |
| EXPORT2146 | `website/src/seo/documentTitle.js / formatDocumentTitle` | Pending · `website/src/seo/documentTitle.js` |
| EXPORT2147 | `website/src/seo/publicSeo.js / canonicalPath` | Pending · `website/src/seo/publicSeo.js` |
| EXPORT2148 | `website/src/seo/publicSeo.js / faqSchemaFor` | Pending · `website/src/seo/publicSeo.js` |
| EXPORT2149 | `website/src/seo/publicSeo.js / routeSeoFor` | Pending · `website/src/seo/publicSeo.js` |
| EXPORT2150 | `website/src/seo/publicSeo.js / salonFaqGroups` | Pending · `website/src/seo/publicSeo.js` |
| EXPORT2151 | `website/src/seo/publicSeo.js / stampHtml` | Pending · `website/src/seo/publicSeo.js` |
| EXPORT2152 | `website/src/utils/analytics.js / initializeAnalytics` | Pending · `website/src/utils/analytics.js` |
| EXPORT2153 | `website/src/utils/analytics.js / trackEvent` | Pending · `website/src/utils/analytics.js` |
| EXPORT2154 | `website/src/utils/analytics.js / trackPageView` | Pending · `website/src/utils/analytics.js` |
| EXPORT2155 | `website/src/utils/bankHolidayWindow.js / bankHolidayMondayInWindow` | Pending · `website/src/utils/bankHolidayWindow.js` |
| EXPORT2156 | `website/src/utils/bankHolidayWindow.js / fetchBankHolidayEvents` | Pending · `website/src/utils/bankHolidayWindow.js` |
| EXPORT2157 | `website/src/utils/bankHolidayWindow.js / isInBankHolidayWindow` | Pending · `website/src/utils/bankHolidayWindow.js` |
| EXPORT2158 | `website/src/utils/booking.js / goToBooking` | Pending · `website/src/utils/booking.js` |
| EXPORT2159 | `website/src/utils/holidayNotice.js / closureLine` | Pending · `website/src/utils/holidayNotice.js` |
| EXPORT2160 | `website/src/utils/holidayNotice.js / formatHolidayDate` | Pending · `website/src/utils/holidayNotice.js` |
| EXPORT2161 | `website/src/utils/holidayNotice.js / holidayCopy` | Pending · `website/src/utils/holidayNotice.js` |
| EXPORT2162 | `website/src/utils/holidayNotice.js / isHolidayDate` | Pending · `website/src/utils/holidayNotice.js` |
| EXPORT2163 | `website/src/utils/holidayNotice.js / londonDate` | Pending · `website/src/utils/holidayNotice.js` |
| EXPORT2164 | `website/src/utils/holidayNotice.js / scheduleHolidayNotices` | Pending · `website/src/utils/holidayNotice.js` |
| EXPORT2165 | `website/src/utils/openDays.js / addDays` | Pending · `website/src/utils/openDays.js` |
| EXPORT2166 | `website/src/utils/openDays.js / buildFullDays` | Pending · `website/src/utils/openDays.js` |
| EXPORT2167 | `website/src/utils/openDays.js / buildOverridesMap` | Pending · `website/src/utils/openDays.js` |
| EXPORT2168 | `website/src/utils/openDays.js / dayState` | Pending · `website/src/utils/openDays.js` |
| EXPORT2169 | `website/src/utils/openDays.js / defaultIsOpen` | Pending · `website/src/utils/openDays.js` |
| EXPORT2170 | `website/src/utils/openDays.js / fromDateKey` | Pending · `website/src/utils/openDays.js` |
| EXPORT2171 | `website/src/utils/openDays.js / nextClosure` | Pending · `website/src/utils/openDays.js` |
| EXPORT2172 | `website/src/utils/openDays.js / nextDaysFrom` | Pending · `website/src/utils/openDays.js` |
| EXPORT2173 | `website/src/utils/openDays.js / planOpenDaysStrip` | Pending · `website/src/utils/openDays.js` |
| EXPORT2174 | `website/src/utils/openDays.js / toDateKey` | Pending · `website/src/utils/openDays.js` |
| EXPORT2175 | `website/src/utils/phone.js / normalisePhoneE164UK` | Pending · `website/src/utils/phone.js` |
| EXPORT2176 | `website/src/utils/phone.js / normalisePhoneLocalUK` | Pending · `website/src/utils/phone.js` |
| EXPORT2177 | `website/src/utils/validation.js / validateEmail` | Pending · `website/src/utils/validation.js` |
| EXPORT2178 | `website/src/utils/validation.js / validatePhone` | Pending · `website/src/utils/validation.js` |

## FLAG

| ID | Name or binding | Location |
|---|---|---|
| FLAG0001 | `AI_ASSISTANT_ENABLED` | Pending · `scripts/whatsapp-eval/capture.ts` |
| FLAG0002 | `AI_AUTONOMOUS_BOOKING_ENABLED` | Pending · `scripts/whatsapp-eval/capture.ts` |
| FLAG0003 | `AI_AUTO_SEND_LOW_RISK` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| FLAG0004 | `AI_KNOWN_CUSTOMER_REVIEW_DRAFTS` | Pending · `supabase/functions/whatsapp-agent/handler.ts` |
| FLAG0005 | `BROADCAST_ENABLED` | Pending · `supabase/functions/broadcast-message/index.ts` |
| FLAG0006 | `BROADCAST_MESSAGE_ENABLED` | Pending · `supabase/functions/broadcast-message/index.ts` |
| FLAG0007 | `CANCELLATION_WHATSAPP_ENABLED` | Pending · `src/constants/whatsappTemplates.js` |
| FLAG0008 | `DATABASE_BACKUP_ENABLED` | Pending · `.github/workflows/database-backup.yml` |
| FLAG0009 | `EMERGENCY_REBOOKING_ENABLED` | Pending · `supabase/functions/emergency-rebooking-invite/handler.ts` |
| FLAG0010 | `IOS_DEPOSITS_ENABLED` | Pending · `supabase/functions/_shared/squareClient.ts` |
| FLAG0011 | `IOS_PUSH_ENABLED` | Pending · `ios/SmarterDog/CustomerFeature.swift` |
| FLAG0012 | `MCP_CUSTOMER_AUTH_ENABLED` | Pending · `mcp/booking.ts` |
| FLAG0013 | `MCP_CUSTOMER_ENABLED` | Pending · `mcp/booking.ts` |
| FLAG0014 | `MCP_STAFF_ENABLED` | Pending · `mcp/booking.ts` |
| FLAG0015 | `OFFSITE_BACKUP_ENABLED` | Pending · `.github/workflows/database-backup.yml` |
| FLAG0016 | `SLACK_ALERTS_DRY_RUN` | Pending · `supabase/functions/slack-alerts/index.ts` |
| FLAG0017 | `SLACK_ALERTS_ENABLED` | Pending · `supabase/functions/slack-alerts/index.ts` |
| FLAG0018 | `SQUARE_TERMINAL_ENABLED` | Pending · `.github/workflows/staging-square-terminal.yml` |
| FLAG0019 | `STAFF_APNS_ENABLED` | Pending · `supabase/functions/notify-staff/handler.ts` |
| FLAG0020 | `STAFF_PUSH_ENABLED` | Pending · `scripts/generate-vapid-keys.mjs` |
| FLAG0021 | `VITE_APP_INBOX_ENABLED` | Pending · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx` |
| FLAG0022 | `VITE_BUILD_ID` | Pending · `src/lib/buildFreshness.ts` |
| FLAG0023 | `VITE_E2E_BOOKING_POLICY_RPC` | Pending · `playwright.config.ts` |
| FLAG0024 | `VITE_E2E_PENDING_SIGNUPS` | Pending · `playwright.config.ts` |
| FLAG0025 | `VITE_EMAILJS_PUBLIC_KEY` | Pending · `website/.env.example` |
| FLAG0026 | `VITE_EMAILJS_SERVICE_ID` | Pending · `website/.env.example` |
| FLAG0027 | `VITE_EMAILJS_TEMPLATE_ID` | Pending · `website/.env.example` |
| FLAG0028 | `VITE_EMERGENCY_REBOOKING_ENABLED` | Pending · `src/lib/emergencyRebookingFlag.ts` |
| FLAG0029 | `VITE_FORCE_OFFLINE` | Pending · `mcp/booking.ts` |
| FLAG0030 | `VITE_GA_MEASUREMENT_ID` | Pending · `website/src/utils/analytics.js` |
| FLAG0031 | `VITE_POSTHOG_HOST` | Pending · `src/lib/analytics.ts` |
| FLAG0032 | `VITE_POSTHOG_KEY` | Pending · `playwright.customer.config.ts` |
| FLAG0033 | `VITE_SENTRY_DSN` | Pending · `playwright.customer.config.ts` |
| FLAG0034 | `VITE_SENTRY_ENVIRONMENT` | Pending · `src/lib/sentry.js` |
| FLAG0035 | `VITE_SENTRY_RELEASE` | Pending · `src/lib/sentry.js` |
| FLAG0036 | `VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED` | Pending · `src/supabase/staffRescheduleNotification.ts` |
| FLAG0037 | `VITE_STAFF_SAMPLE_PREVIEW` | Pending · `src/App.jsx` |
| FLAG0038 | `VITE_SUPABASE_ANON_KEY` | Pending · `mcp/booking.ts` |
| FLAG0039 | `VITE_SUPABASE_PUBLISHABLE_KEY` | Pending · `.github/workflows/website.yml` |
| FLAG0040 | `VITE_SUPABASE_URL` | Pending · `.github/workflows/website.yml` |
| FLAG0041 | `VITE_TURNSTILE_SITE_KEY` | Pending · `playwright.customer.config.ts` |
| FLAG0042 | `VITE_VAPID_PUBLIC_KEY` | Pending · `scripts/generate-vapid-keys.mjs` |
| FLAG0043 | `WAITLIST_OFFERS_ENABLED` | Pending · `supabase/functions/waitlist-offers/index.ts` |
| FLAG0044 | `WEBSITE_PUBLISHER_ENABLED` | Pending · `src/security/websiteWorkflowIsolation.test.ts` |
| FLAG0045 | `WHATSAPP_BOOK_ENTRY_ENABLED` | Pending · `scripts/whatsapp-eval/capture.ts` |
| FLAG0046 | `WHATSAPP_MANAGE_BOOKING_ENABLED` | Pending · `scripts/whatsapp-eval/capture.ts` |

## FLOW

| ID | Name or binding | Location |
|---|---|---|
| FLOW0001 | `BOOKING_FAILED` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0002 | `CONFIRM` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0003 | `DOG_A` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0004 | `DOG_B` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0005 | `DOG_C` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0006 | `DOG_D` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0007 | `NO_PETS` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0008 | `SELECT_DATE` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0009 | `SELECT_PET` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0010 | `SELECT_TIME` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0011 | `SELECT_TIME_RETRY` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0012 | `SUCCESS` | Pending · `whatsapp-flows/appointment-booking.json` |
| FLOW0013 | `WELCOME` | Pending · `whatsapp-flows/appointment-booking.json` |

## HTTP

| ID | Name or binding | Location |
|---|---|---|
| HTTP0001 | `/api/mcp/customer` | Pending · `api/mcp/customer.ts` |
| HTTP0002 | `/api/mcp/staff` | Pending · `api/mcp/staff.ts` |
| HTTP0003 | `/api/oauth-consent` | Pending · `api/oauth-consent.ts` |
| HTTP0004 | `/api/oauth-protected-resource` | Pending · `api/oauth-protected-resource.ts` |

## INDEX

| ID | Name or binding | Location |
|---|---|---|
| INDEX0001 | `public.app_messages_conversation_created_idx` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| INDEX0002 | `public.app_messages_customer_unread_idx` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| INDEX0003 | `public.app_messages_staff_unread_idx` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| INDEX0004 | `public.booking_capacity_audit_booking_id_idx` | Pending · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql` |
| INDEX0005 | `public.booking_capacity_audit_created_at_idx` | Pending · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql` |
| INDEX0006 | `public.booking_change_destinations_request_revision_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0007 | `public.booking_change_one_held_destination` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0008 | `public.booking_change_requests_one_open_per_visit` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0009 | `public.booking_change_requests_pending_staff_queue_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0010 | `public.booking_change_requests_proposed_received_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0011 | `public.booking_change_requests_source_received_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0012 | `public.booking_change_requests_target_booking_idx` | Pending · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql` |
| INDEX0013 | `public.booking_change_reviews_customer_idx` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| INDEX0014 | `public.booking_deposit_money_recon_one_open` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0015 | `public.booking_deposit_money_recon_open_idx` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| INDEX0016 | `public.booking_deposit_recon_visit_time_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0017 | `public.booking_deposit_transfer_one_active_source` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0018 | `public.booking_deposit_transfer_one_source_per_destination` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0019 | `public.booking_deposit_transfer_one_use_per_satisfaction` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0020 | `public.booking_events_visit_id_idx` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| INDEX0021 | `public.booking_events_visit_outcome_unique` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| INDEX0022 | `public.booking_financial_ledger_human_kind_idx` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0023 | `public.booking_financial_ledger_one_refund_settlement` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0024 | `public.booking_financial_ledger_refund_due_idx` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| INDEX0025 | `public.booking_financial_ledger_refund_due_time_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0026 | `public.booking_financial_ledger_related_visit_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0027 | `public.booking_financial_ledger_settles_idx` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| INDEX0028 | `public.booking_financial_ledger_visit_idx` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0029 | `public.booking_incident_audit_incident_time_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0030 | `public.booking_late_deposit_one_open` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0031 | `public.booking_payment_history_booking_id_idx` | Pending · `supabase/migrations/20260927160000_booking_payment_history.sql` |
| INDEX0032 | `public.booking_policy_audit_visit_idx` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0033 | `public.booking_policy_incidents_human_date_idx` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0034 | `public.booking_service_prepay_recon_open_idx` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| INDEX0035 | `public.booking_service_prepayment_one_open` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0036 | `public.booking_service_recon_visit_time_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0037 | `public.booking_visit_deposits_awaiting_idx` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| INDEX0038 | `public.booking_visit_deposits_v1_reference_unique` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0039 | `public.booking_visit_service_payments_visit_revision_idx` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0040 | `public.booking_visits_active_confirmed_date_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0041 | `public.booking_visits_date_lifecycle_idx` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| INDEX0042 | `public.booking_visits_human_date_idx` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| INDEX0043 | `public.booking_visits_human_lifecycle_date_idx` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| INDEX0044 | `public.booking_visits_legacy_compat_identity` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| INDEX0045 | `public.booking_visits_lineage_revision` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| INDEX0046 | `public.booking_visits_one_active_lineage` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| INDEX0047 | `public.booking_visits_one_cancellation_continuation` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| INDEX0048 | `public.booking_visits_one_replacement` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| INDEX0049 | `public.booking_visits_staff_approval_queue_idx` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| INDEX0050 | `public.bookings_no_duplicate_dog_per_slot` | Pending · `supabase/migrations/20260919090000_expand_booking_statuses.sql` |
| INDEX0051 | `public.bookings_one_active_per_dog_slot` | Pending · `supabase/migrations/20260919090000_expand_booking_statuses.sql` |
| INDEX0052 | `public.bookings_one_dog_per_visit` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| INDEX0053 | `public.bookings_status_idx` | Pending · `supabase/migrations/20260507132300_performance_indexes.sql` |
| INDEX0054 | `public.bookings_visit_id_idx` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| INDEX0055 | `public.cancellation_recipient_claim` | Pending · `supabase/migrations/20261213120000_cancellation_retry_claims.sql` |
| INDEX0056 | `public.customer_booking_rule_overrides_one_current` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| INDEX0057 | `public.customer_cancellation_receipts_lookup_idx` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| INDEX0058 | `public.customer_trusted_contacts_owner_idx` | Pending · `supabase/migrations/20261115120100_customer_trusted_contacts.sql` |
| INDEX0059 | `public.deposit_payments_booking_id` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| INDEX0060 | `public.deposit_payments_one_live_per_booking` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| INDEX0061 | `public.deposit_payments_refund_idempotency_key` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| INDEX0062 | `public.deposit_payments_square_payment_id` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| INDEX0063 | `public.deposit_payments_square_refund_id` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| INDEX0064 | `public.device_tokens_apns_token_key` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| INDEX0065 | `public.device_tokens_user_id_idx` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| INDEX0066 | `public.emergency_closure_events_closure_time_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0067 | `public.emergency_closure_reservations_closure_pos_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0068 | `public.emergency_closure_reservations_one_active_date` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0069 | `public.emergency_closure_visits_closure_resolution_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0070 | `public.emergency_closure_visits_human_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0071 | `public.emergency_closure_visits_original_visit_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0072 | `public.emergency_closures_one_active_per_date` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0073 | `public.emergency_closures_status_date_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0074 | `public.emergency_rebooking_claims_lookup_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0075 | `public.emergency_rebooking_notification_attempts_notif_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0076 | `public.emergency_rebooking_notifications_closure_state_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0077 | `public.emergency_rebooking_notifications_provider_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0078 | `public.emergency_rebooking_one_active_invite_per_recipient` | Pending · `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql` |
| INDEX0079 | `public.emergency_rebooking_one_active_invite_per_visit` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0080 | `public.emergency_rebooking_rate_limits_bucket_idx` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| INDEX0081 | `public.humans_customer_user_id_idx` | Pending · `supabase/migrations/20260507132300_performance_indexes.sql` |
| INDEX0082 | `public.humans_phone_normalised_idx` | Pending · `supabase/migrations/20261004120000_reconcile_humans_with_prod.sql` |
| INDEX0083 | `public.humans_phone_unique` | Pending · `supabase/migrations/20261004120000_reconcile_humans_with_prod.sql` |
| INDEX0084 | `public.idx_ai_action_audit_conversation` | Pending · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql` |
| INDEX0085 | `public.idx_ai_action_audit_created` | Pending · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql` |
| INDEX0086 | `public.idx_ai_action_audit_outcome` | Pending · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql` |
| INDEX0087 | `public.idx_booking_denials_created` | Pending · `supabase/migrations/20260702181000_booking_denials.sql` |
| INDEX0088 | `public.idx_booking_denials_date` | Pending · `supabase/migrations/20260702181000_booking_denials.sql` |
| INDEX0089 | `public.idx_booking_denials_human_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0090 | `public.idx_booking_events_booking_id` | Pending · `supabase/migrations/20260520250000_booking_events.sql` |
| INDEX0091 | `public.idx_booking_events_occurred_at` | Pending · `supabase/migrations/20260520250000_booking_events.sql` |
| INDEX0092 | `public.idx_booking_funnel_created` | Pending · `supabase/migrations/20260704120000_booking_funnel_events.sql` |
| INDEX0093 | `public.idx_booking_funnel_events_human_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0094 | `public.idx_booking_funnel_session` | Pending · `supabase/migrations/20260704120000_booking_funnel_events.sql` |
| INDEX0095 | `public.idx_bookings_date` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| INDEX0096 | `public.idx_bookings_deposit_awaiting` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| INDEX0097 | `public.idx_bookings_dog_id` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| INDEX0098 | `public.idx_bookings_group_id` | Pending · `supabase/migrations/20260401142945_phase2_booking.sql` |
| INDEX0099 | `public.idx_bookings_pickup_by_id` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| INDEX0100 | `public.idx_bookings_staff_capacity_override_by` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0101 | `public.idx_bookings_whatsapp_conversation` | Pending · `supabase/migrations/20260513140000_link_bookings_to_whatsapp.sql` |
| INDEX0102 | `public.idx_bookings_whatsapp_message_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0103 | `public.idx_calendar_feed_human` | Pending · `supabase/migrations/20260414022635_calendar_feed_tokens.sql` |
| INDEX0104 | `public.idx_calendar_feed_staff` | Pending · `supabase/migrations/20260414022635_calendar_feed_tokens.sql` |
| INDEX0105 | `public.idx_calendar_feed_token` | Pending · `supabase/migrations/20260414022635_calendar_feed_tokens.sql` |
| INDEX0106 | `public.idx_customer_phone_lookup_attempts_ip_time` | Pending · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql` |
| INDEX0107 | `public.idx_data_access_log_created` | Pending · `supabase/migrations/20260413140454_security_hardening.sql` |
| INDEX0108 | `public.idx_data_access_log_staff` | Pending · `supabase/migrations/20260413140454_security_hardening.sql` |
| INDEX0109 | `public.idx_dogs_active` | Pending · `supabase/migrations/20260608145000_dogs_archived_at.sql` |
| INDEX0110 | `public.idx_dogs_human_id` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| INDEX0111 | `public.idx_groom_photos_booking_id` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| INDEX0112 | `public.idx_groom_photos_dog_id` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| INDEX0113 | `public.idx_human_trusted_contacts_trusted_id` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| INDEX0114 | `public.idx_humans_active` | Pending · `supabase/migrations/20260608130000_humans_archived_at.sql` |
| INDEX0115 | `public.idx_humans_customer_user_id` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| INDEX0116 | `public.idx_humans_phone_unique_whatsapp_ai` | Pending · `supabase/migrations/20260512160000_whatsapp_ai_humans_phone_unique.sql` |
| INDEX0117 | `public.idx_humans_preferred_channel` | Pending · `supabase/migrations/20260520210000_messaging_channel.sql` |
| INDEX0118 | `public.idx_notification_log_booking` | Pending · `supabase/migrations/20260403160647_notification_log.sql` |
| INDEX0119 | `public.idx_notification_log_human` | Pending · `supabase/migrations/20260403160647_notification_log.sql` |
| INDEX0120 | `public.idx_notification_log_idempotent` | Pending · `supabase/migrations/20261213120000_cancellation_retry_claims.sql` |
| INDEX0121 | `public.idx_notification_log_staff_dedupe` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| INDEX0122 | `public.idx_notification_log_status` | Pending · `supabase/migrations/20260403160647_notification_log.sql` |
| INDEX0123 | `public.idx_retention_marks_created_by` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0124 | `public.idx_retention_marks_dog` | Pending · `supabase/migrations/20260702182000_retention_marks.sql` |
| INDEX0125 | `public.idx_salon_todos_booking_visit_id` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| INDEX0126 | `public.idx_salon_todos_human_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0127 | `public.idx_salon_todos_open_closure_date` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| INDEX0128 | `public.idx_slack_alerts_created_at` | Pending · `supabase/migrations/20260915120000_slack_alerts_ledger.sql` |
| INDEX0129 | `public.idx_slack_alerts_key` | Pending · `supabase/migrations/20260915120000_slack_alerts_ledger.sql` |
| INDEX0130 | `public.idx_slack_alerts_queued` | Pending · `supabase/migrations/20260915120000_slack_alerts_ledger.sql` |
| INDEX0131 | `public.idx_staff_push_subscriptions_user` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| INDEX0132 | `public.idx_waitlist_entries_human_id` | Pending · `supabase/migrations/20260422081058_performance_advisors.sql` |
| INDEX0133 | `public.idx_whatsapp_ai_action_audit_draft_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0134 | `public.idx_whatsapp_booking_actions_applied_booking_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0135 | `public.idx_whatsapp_booking_actions_awaiting_confirm` | Pending · `supabase/migrations/20260512140000_whatsapp_autonomous_booking.sql` |
| INDEX0136 | `public.idx_whatsapp_booking_actions_confirm_msg` | Pending · `supabase/migrations/20260512140000_whatsapp_autonomous_booking.sql` |
| INDEX0137 | `public.idx_whatsapp_booking_actions_conversation` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0138 | `public.idx_whatsapp_booking_actions_decided_by` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0139 | `public.idx_whatsapp_booking_actions_draft_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0140 | `public.idx_whatsapp_booking_actions_pending` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0141 | `public.idx_whatsapp_booking_actions_target` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0142 | `public.idx_whatsapp_conversations_closed_at` | Pending · `supabase/migrations/20260520200000_inbox_closure_model.sql` |
| INDEX0143 | `public.idx_whatsapp_conversations_closed_by` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0144 | `public.idx_whatsapp_conversations_closure_suggested` | Pending · `supabase/migrations/20260520200000_inbox_closure_model.sql` |
| INDEX0145 | `public.idx_whatsapp_conversations_human` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0146 | `public.idx_whatsapp_conversations_last_inbound` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0147 | `public.idx_whatsapp_conversations_state` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0148 | `public.idx_whatsapp_drafts_conversation` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0149 | `public.idx_whatsapp_drafts_decided_by` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0150 | `public.idx_whatsapp_drafts_handoff` | Pending · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql` |
| INDEX0151 | `public.idx_whatsapp_drafts_high_risk` | Pending · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql` |
| INDEX0152 | `public.idx_whatsapp_drafts_pending` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0153 | `public.idx_whatsapp_drafts_trigger_message_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0154 | `public.idx_whatsapp_events_meta_msg` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0155 | `public.idx_whatsapp_events_phone` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0156 | `public.idx_whatsapp_events_received` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0157 | `public.idx_whatsapp_events_status` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0158 | `public.idx_whatsapp_flow_sessions_booking_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0159 | `public.idx_whatsapp_flow_sessions_expires` | Pending · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql` |
| INDEX0160 | `public.idx_whatsapp_flow_sessions_human_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0161 | `public.idx_whatsapp_flow_sessions_phone` | Pending · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql` |
| INDEX0162 | `public.idx_whatsapp_messages_conversation` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0163 | `public.idx_whatsapp_messages_event_id` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| INDEX0164 | `public.idx_whatsapp_messages_meta_msg` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0165 | `public.idx_whatsapp_messages_status` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0166 | `public.idx_whatsapp_templates_name` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0167 | `public.idx_whatsapp_templates_status` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| INDEX0168 | `public.late_cancellation_history_customer_time` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| INDEX0169 | `public.salon_todos_dog_id_idx` | Pending · `supabase/migrations/20261010210000_dog_size_check_refresh.sql` |
| INDEX0170 | `public.salon_todos_one_booking_change_request` | Pending · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql` |
| INDEX0171 | `public.salon_todos_one_closure_visit_date` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| INDEX0172 | `public.salon_todos_one_open_per_dog` | Pending · `supabase/migrations/20261008120000_dog_size_check_todo.sql` |
| INDEX0173 | `public.square_terminal_checkouts_booking` | Pending · `supabase/migrations/20261218120000_square_terminal_checkouts.sql` |
| INDEX0174 | `public.square_terminal_checkouts_one_open` | Pending · `supabase/migrations/20261218120000_square_terminal_checkouts.sql` |
| INDEX0175 | `public.staff_dog_care_booking` | Pending · `supabase/migrations/20261216220000_staff_dog_care.sql` |
| INDEX0176 | `public.staff_reschedule_delivery_review_queue` | Pending · `supabase/migrations/20261211111932_staff_reschedule_reconciliation.sql` |
| INDEX0177 | `public.staff_reschedule_sms_attempts` | Pending · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql` |
| INDEX0178 | `public.waitlist_by_day` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| INDEX0179 | `public.whatsapp_conversations_phone_channel_key` | Pending · `supabase/migrations/20260520210000_messaging_channel.sql` |
| INDEX0180 | `public.whatsapp_drafts_one_opt_out_ack_per_stop` | Pending · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql` |
| INDEX0181 | `public.whatsapp_drafts_one_pending_opt_out_ack` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| INDEX0182 | `public.whatsapp_manage_sessions_expires_idx` | Pending · `supabase/migrations/20260619130000_whatsapp_manage_booking.sql` |
| INDEX0183 | `public.whatsapp_manage_sessions_human_status_idx` | Pending · `supabase/migrations/20260619130000_whatsapp_manage_booking.sql` |
| INDEX0184 | `public.whatsapp_messages_in_reply_to_idx` | Pending · `supabase/migrations/20260601120000_whatsapp_reaction_fields.sql` |
| INDEX0185 | `public.whatsapp_stop_applications_conversation_id_idx` | Pending · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql` |

## IOSFUNC

| ID | Name or binding | Location |
|---|---|---|
| IOSFUNC0001 | `ios/SmarterDog/AdaptiveScreen.swift / adaptiveScreen(paired:) @1` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| IOSFUNC0002 | `ios/SmarterDog/AdaptiveScreen.swift / adaptiveScreen(paired:) @2` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| IOSFUNC0003 | `ios/SmarterDog/AdaptiveScreen.swift / body(content:) @1` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| IOSFUNC0004 | `ios/SmarterDog/AppBookingSwitch.swift / appBookingEnabled() @1` | Pending · `ios/SmarterDog/AppBookingSwitch.swift` |
| IOSFUNC0005 | `ios/SmarterDog/AppBookingSwitch.swift / refresh() @1` | Pending · `ios/SmarterDog/AppBookingSwitch.swift` |
| IOSFUNC0006 | `ios/SmarterDog/AppFont.swift / appHeading(_:) @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0007 | `ios/SmarterDog/AppFont.swift / appHero() @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0008 | `ios/SmarterDog/AppFont.swift / caveatBold(relativeTo:size:) @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0009 | `ios/SmarterDog/AppFont.swift / heading(_:) @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0010 | `ios/SmarterDog/AppFont.swift / poppinsBlack(relativeTo:size:) @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0011 | `ios/SmarterDog/AppFont.swift / poppinsBold(relativeTo:size:) @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0012 | `ios/SmarterDog/AppFont.swift / poppinsSemiBold(relativeTo:size:) @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0013 | `ios/SmarterDog/AppFont.swift / registerBundledFonts() @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0014 | `ios/SmarterDog/AppFont.swift / text(_:) @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0015 | `ios/SmarterDog/AppFont.swift / tracking(for:) @1` | Pending · `ios/SmarterDog/AppFont.swift` |
| IOSFUNC0016 | `ios/SmarterDog/AppMetrics.swift / appCardShadow() @1` | Pending · `ios/SmarterDog/AppMetrics.swift` |
| IOSFUNC0017 | `ios/SmarterDog/AppMetrics.swift / appControlChrome(focused:) @1` | Pending · `ios/SmarterDog/AppMetrics.swift` |
| IOSFUNC0018 | `ios/SmarterDog/AppMetrics.swift / body(content:) @1` | Pending · `ios/SmarterDog/AppMetrics.swift` |
| IOSFUNC0019 | `ios/SmarterDog/AppMetrics.swift / body(content:) @2` | Pending · `ios/SmarterDog/AppMetrics.swift` |
| IOSFUNC0020 | `ios/SmarterDog/AppPushDelegate.swift / application(_:didFailToRegisterForRemoteNotificationsWithError:) @3` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0021 | `ios/SmarterDog/AppPushDelegate.swift / application(_:didFinishLaunchingWithOptions:) @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0022 | `ios/SmarterDog/AppPushDelegate.swift / application(_:didRegisterForRemoteNotificationsWithDeviceToken:) @2` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0023 | `ios/SmarterDog/AppPushDelegate.swift / disableCustomerPush() @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0024 | `ios/SmarterDog/AppPushDelegate.swift / endCustomerPushSession() @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0025 | `ios/SmarterDog/AppPushDelegate.swift / refreshCustomerPush() @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0026 | `ios/SmarterDog/AppPushDelegate.swift / registerWithApple() @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0027 | `ios/SmarterDog/AppPushDelegate.swift / requestCustomerPermission() @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0028 | `ios/SmarterDog/AppPushDelegate.swift / requestPermissionAndRegister() @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0029 | `ios/SmarterDog/AppPushDelegate.swift / syncAuthorizationAndRegisterIfAllowed() @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0030 | `ios/SmarterDog/AppPushDelegate.swift / userNotificationCenter(_:didReceive:) @2` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0031 | `ios/SmarterDog/AppPushDelegate.swift / userNotificationCenter(_:willPresent:) @1` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| IOSFUNC0032 | `ios/SmarterDog/AuthModels.swift / hasRealName(name:surname:) @1` | Pending · `ios/SmarterDog/AuthModels.swift` |
| IOSFUNC0033 | `ios/SmarterDog/AuthModels.swift / joined(name:surname:fallback:) @1` | Pending · `ios/SmarterDog/AuthModels.swift` |
| IOSFUNC0034 | `ios/SmarterDog/AuthModels.swift / request(using:) @1` | Pending · `ios/SmarterDog/AuthModels.swift` |
| IOSFUNC0035 | `ios/SmarterDog/AuthService.swift / checkPhone(_:) @1` | Pending · `ios/SmarterDog/AuthService.swift` |
| IOSFUNC0036 | `ios/SmarterDog/AuthService.swift / refreshAccount() @1` | Pending · `ios/SmarterDog/AuthService.swift` |
| IOSFUNC0037 | `ios/SmarterDog/AuthService.swift / sendCode(captchaToken:) @1` | Pending · `ios/SmarterDog/AuthService.swift` |
| IOSFUNC0038 | `ios/SmarterDog/AuthService.swift / signInStaff(email:password:captchaToken:) @1` | Pending · `ios/SmarterDog/AuthService.swift` |
| IOSFUNC0039 | `ios/SmarterDog/AuthService.swift / signInWithPassword(_:captchaToken:) @1` | Pending · `ios/SmarterDog/AuthService.swift` |
| IOSFUNC0040 | `ios/SmarterDog/AuthService.swift / signOut() @1` | Pending · `ios/SmarterDog/AuthService.swift` |
| IOSFUNC0041 | `ios/SmarterDog/AuthService.swift / verifyCode(_:) @1` | Pending · `ios/SmarterDog/AuthService.swift` |
| IOSFUNC0042 | `ios/SmarterDog/BookGroomView.swift / apply(to:) @1` | Pending · `ios/SmarterDog/BookGroomView.swift` |
| IOSFUNC0043 | `ios/SmarterDog/BookGroomView.swift / named(_:) @1` | Pending · `ios/SmarterDog/BookGroomView.swift` |
| IOSFUNC0044 | `ios/SmarterDog/BookGroomView.swift / samplePreset(_:) @1` | Pending · `ios/SmarterDog/BookGroomView.swift` |
| IOSFUNC0045 | `ios/SmarterDog/BookingAvailability.swift / blockedSeats(on:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0046 | `ios/SmarterDog/BookingAvailability.swift / bookings(on:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0047 | `ios/SmarterDog/BookingAvailability.swift / chunks(from:to:days:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0048 | `ios/SmarterDog/BookingAvailability.swift / flaggedSlots(rows:on:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0049 | `ios/SmarterDog/BookingAvailability.swift / grid(extras:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0050 | `ios/SmarterDog/BookingAvailability.swift / isOpen(_:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0051 | `ios/SmarterDog/BookingAvailability.swift / isOpenByDefault(_:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0052 | `ios/SmarterDog/BookingAvailability.swift / lastMinute(rows:dogs:calendar:) @2` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0053 | `ios/SmarterDog/BookingAvailability.swift / lastMinute(rows:size:calendar:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0054 | `ios/SmarterDog/BookingAvailability.swift / options(for:dogs:calendar:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0055 | `ios/SmarterDog/BookingAvailability.swift / options(for:size:calendar:) @2` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0056 | `ios/SmarterDog/BookingAvailability.swift / page(_:index:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0057 | `ios/SmarterDog/BookingAvailability.swift / pageCount(of:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0058 | `ios/SmarterDog/BookingAvailability.swift / readRange(page:dates:today:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0059 | `ios/SmarterDog/BookingAvailability.swift / state(of:dogs:calendar:) @2` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0060 | `ios/SmarterDog/BookingAvailability.swift / state(of:size:calendar:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0061 | `ios/SmarterDog/BookingAvailability.swift / weekStart(_:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0062 | `ios/SmarterDog/BookingAvailability.swift / weeks(_:) @1` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| IOSFUNC0063 | `ios/SmarterDog/BookingCancel.swift / canCancel(visit:allowCancellations:now:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0064 | `ios/SmarterDog/BookingCancel.swift / earliestStart(of:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0065 | `ios/SmarterDog/BookingCancel.swift / fitting(_:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0066 | `ios/SmarterDog/BookingCancel.swift / isTimestamp(_:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0067 | `ios/SmarterDog/BookingCancel.swift / isUUID(_:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0068 | `ios/SmarterDog/BookingCancel.swift / isValid(for:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0069 | `ios/SmarterDog/BookingCancel.swift / outcome(_:reread:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0070 | `ios/SmarterDog/BookingCancel.swift / refusal(code:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0071 | `ios/SmarterDog/BookingCancel.swift / sendResult(status:body:bookingId:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0072 | `ios/SmarterDog/BookingCancel.swift / text(choice:other:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0073 | `ios/SmarterDog/BookingCancel.swift / visit(of:in:) @1` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| IOSFUNC0074 | `ios/SmarterDog/BookingConfirm.swift / endpoint(base:path:) @1` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| IOSFUNC0075 | `ios/SmarterDog/BookingConfirm.swift / from(_:) @1` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| IOSFUNC0076 | `ios/SmarterDog/BookingConfirm.swift / from(rows:expected:) @2` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| IOSFUNC0077 | `ios/SmarterDog/BookingConfirm.swift / isStaging(_:) @1` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| IOSFUNC0078 | `ios/SmarterDog/BookingConfirm.swift / neverLeftThePhone(_:) @1` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| IOSFUNC0079 | `ios/SmarterDog/BookingConfirm.swift / recover(_:request:sentAt:) @1` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| IOSFUNC0080 | `ios/SmarterDog/BookingConfirm.swift / refusal(message:details:) @1` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| IOSFUNC0081 | `ios/SmarterDog/BookingConfirm.swift / sendResult(status:body:) @1` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| IOSFUNC0082 | `ios/SmarterDog/BookingFlowModel.swift / advanceToSummary() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0083 | `ios/SmarterDog/BookingFlowModel.swift / back() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0084 | `ios/SmarterDog/BookingFlowModel.swift / checkOutcome() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0085 | `ios/SmarterDog/BookingFlowModel.swift / confirm() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0086 | `ios/SmarterDog/BookingFlowModel.swift / createBooking(_:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0087 | `ios/SmarterDog/BookingFlowModel.swift / createBooking(_:) @2` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0088 | `ios/SmarterDog/BookingFlowModel.swift / findBookings(date:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0089 | `ios/SmarterDog/BookingFlowModel.swift / findBookings(date:) @2` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0090 | `ios/SmarterDog/BookingFlowModel.swift / loadBookings(ids:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0091 | `ios/SmarterDog/BookingFlowModel.swift / loadBookings(ids:) @2` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0092 | `ios/SmarterDog/BookingFlowModel.swift / loadCalendar(from:to:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0093 | `ios/SmarterDog/BookingFlowModel.swift / loadDateStep() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0094 | `ios/SmarterDog/BookingFlowModel.swift / loadDogs() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0095 | `ios/SmarterDog/BookingFlowModel.swift / loadDogs() @2` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0096 | `ios/SmarterDog/BookingFlowModel.swift / loadLastMinuteSlots() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0097 | `ios/SmarterDog/BookingFlowModel.swift / loadRules() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0098 | `ios/SmarterDog/BookingFlowModel.swift / loadTimes() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0099 | `ios/SmarterDog/BookingFlowModel.swift / move(_:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0100 | `ios/SmarterDog/BookingFlowModel.swift / next() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0101 | `ios/SmarterDog/BookingFlowModel.swift / offeredServices(for:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0102 | `ios/SmarterDog/BookingFlowModel.swift / priceLine(for:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0103 | `ios/SmarterDog/BookingFlowModel.swift / priceLine(for:dogId:) @2` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0104 | `ios/SmarterDog/BookingFlowModel.swift / reschedule(_:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0105 | `ios/SmarterDog/BookingFlowModel.swift / reschedule(_:) @2` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0106 | `ios/SmarterDog/BookingFlowModel.swift / select(date:) @4` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0107 | `ios/SmarterDog/BookingFlowModel.swift / select(dog:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0108 | `ios/SmarterDog/BookingFlowModel.swift / select(service:) @2` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0109 | `ios/SmarterDog/BookingFlowModel.swift / select(service:for:) @3` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0110 | `ios/SmarterDog/BookingFlowModel.swift / select(time:) @5` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0111 | `ios/SmarterDog/BookingFlowModel.swift / selectLastMinute() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0112 | `ios/SmarterDog/BookingFlowModel.swift / selectedService(for:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0113 | `ios/SmarterDog/BookingFlowModel.swift / showDatePage(_:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0114 | `ios/SmarterDog/BookingFlowModel.swift / startAnother() @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0115 | `ios/SmarterDog/BookingFlowModel.swift / toggle(dog:) @1` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| IOSFUNC0116 | `ios/SmarterDog/BookingFlowView.swift / choiceHighlight(selected:) @1` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| IOSFUNC0117 | `ios/SmarterDog/BookingFlowView.swift / loadCalendar(from:to:) @1` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| IOSFUNC0118 | `ios/SmarterDog/BookingFlowView.swift / loadDogs() @1` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| IOSFUNC0119 | `ios/SmarterDog/BookingFlowView.swift / loadLastMinuteSlots() @1` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| IOSFUNC0120 | `ios/SmarterDog/BookingFlowView.swift / loadRules() @1` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| IOSFUNC0121 | `ios/SmarterDog/BookingFlowView.swift / makeBody(configuration:) @1` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| IOSFUNC0122 | `ios/SmarterDog/BookingModels.swift / customerMessage(message:details:) @1` | Pending · `ios/SmarterDog/BookingModels.swift` |
| IOSFUNC0123 | `ios/SmarterDog/BookingModels.swift / dates(now:horizonDays:) @1` | Pending · `ios/SmarterDog/BookingModels.swift` |
| IOSFUNC0124 | `ios/SmarterDog/BookingModels.swift / displayName(for:) @1` | Pending · `ios/SmarterDog/BookingModels.swift` |
| IOSFUNC0125 | `ios/SmarterDog/BookingModels.swift / fromDatabase(_:) @1` | Pending · `ios/SmarterDog/BookingModels.swift` |
| IOSFUNC0126 | `ios/SmarterDog/BookingModels.swift / isOffered(forSize:) @1` | Pending · `ios/SmarterDog/BookingModels.swift` |
| IOSFUNC0127 | `ios/SmarterDog/BookingModels.swift / make(date:choices:gridSlots:) @1` | Pending · `ios/SmarterDog/BookingModels.swift` |
| IOSFUNC0128 | `ios/SmarterDog/BookingModels.swift / parse(_:) @1` | Pending · `ios/SmarterDog/BookingModels.swift` |
| IOSFUNC0129 | `ios/SmarterDog/BookingModels.swift / reason(message:details:) @1` | Pending · `ios/SmarterDog/BookingModels.swift` |
| IOSFUNC0130 | `ios/SmarterDog/BookingReminder.swift / bookingId(in:) @1` | Pending · `ios/SmarterDog/BookingReminder.swift` |
| IOSFUNC0131 | `ios/SmarterDog/BookingReminder.swift / customerMessage(code:serverMessage:) @1` | Pending · `ios/SmarterDog/BookingReminder.swift` |
| IOSFUNC0132 | `ios/SmarterDog/BookingReminder.swift / isQuietFailure(_:) @1` | Pending · `ios/SmarterDog/BookingReminder.swift` |
| IOSFUNC0133 | `ios/SmarterDog/BookingServices.swift / formatPounds(_:) @1` | Pending · `ios/SmarterDog/BookingServices.swift` |
| IOSFUNC0134 | `ios/SmarterDog/BookingServices.swift / offered(for:) @1` | Pending · `ios/SmarterDog/BookingServices.swift` |
| IOSFUNC0135 | `ios/SmarterDog/BookingServices.swift / priceLabel(for:) @1` | Pending · `ios/SmarterDog/BookingServices.swift` |
| IOSFUNC0136 | `ios/SmarterDog/BookingServices.swift / priceLine(for:) @1` | Pending · `ios/SmarterDog/BookingServices.swift` |
| IOSFUNC0137 | `ios/SmarterDog/BookingServices.swift / pricePence(for:) @1` | Pending · `ios/SmarterDog/BookingServices.swift` |
| IOSFUNC0138 | `ios/SmarterDog/BookingTimes.swift / arrangements(date:dogs:calendar:lastMinuteRows:isLastMinute:) @1` | Pending · `ios/SmarterDog/BookingTimes.swift` |
| IOSFUNC0139 | `ios/SmarterDog/BookingTimes.swift / groups(_:) @1` | Pending · `ios/SmarterDog/BookingTimes.swift` |
| IOSFUNC0140 | `ios/SmarterDog/BookingTimes.swift / hour(_:) @1` | Pending · `ios/SmarterDog/BookingTimes.swift` |
| IOSFUNC0141 | `ios/SmarterDog/BookingTimes.swift / label(_:) @1` | Pending · `ios/SmarterDog/BookingTimes.swift` |
| IOSFUNC0142 | `ios/SmarterDog/BookingTimes.swift / offered(date:size:calendar:lastMinuteRows:isLastMinute:) @1` | Pending · `ios/SmarterDog/BookingTimes.swift` |
| IOSFUNC0143 | `ios/SmarterDog/BookingWizard.swift / back() @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0144 | `ios/SmarterDog/BookingWizard.swift / choose(allocation:offered:) @6` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0145 | `ios/SmarterDog/BookingWizard.swift / choose(date:window:) @4` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0146 | `ios/SmarterDog/BookingWizard.swift / choose(dog:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0147 | `ios/SmarterDog/BookingWizard.swift / choose(service:) @2` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0148 | `ios/SmarterDog/BookingWizard.swift / choose(service:for:) @3` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0149 | `ios/SmarterDog/BookingWizard.swift / choose(time:offered:) @5` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0150 | `ios/SmarterDog/BookingWizard.swift / clearDate() @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0151 | `ios/SmarterDog/BookingWizard.swift / clearTime() @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0152 | `ios/SmarterDog/BookingWizard.swift / go(to:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0153 | `ios/SmarterDog/BookingWizard.swift / isComplete(_:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0154 | `ios/SmarterDog/BookingWizard.swift / make(from:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0155 | `ios/SmarterDog/BookingWizard.swift / names(_:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0156 | `ios/SmarterDog/BookingWizard.swift / next() @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0157 | `ios/SmarterDog/BookingWizard.swift / remove(dogId:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0158 | `ios/SmarterDog/BookingWizard.swift / request(gridSlots:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0159 | `ios/SmarterDog/BookingWizard.swift / setAddOn(_:on:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0160 | `ios/SmarterDog/BookingWizard.swift / setAddOn(_:on:for:) @2` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0161 | `ios/SmarterDog/BookingWizard.swift / toggle(dog:) @1` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| IOSFUNC0162 | `ios/SmarterDog/CalendarEventSheet.swift / eventEditViewController(_:didCompleteWith:) @1` | Pending · `ios/SmarterDog/CalendarEventSheet.swift` |
| IOSFUNC0163 | `ios/SmarterDog/CalendarEventSheet.swift / makeCoordinator() @1` | Pending · `ios/SmarterDog/CalendarEventSheet.swift` |
| IOSFUNC0164 | `ios/SmarterDog/CalendarEventSheet.swift / makeUIViewController(context:) @1` | Pending · `ios/SmarterDog/CalendarEventSheet.swift` |
| IOSFUNC0165 | `ios/SmarterDog/CalendarEventSheet.swift / updateUIViewController(_:context:) @1` | Pending · `ios/SmarterDog/CalendarEventSheet.swift` |
| IOSFUNC0166 | `ios/SmarterDog/CancelFlowModel.swift / cancelBooking(_:) @1` | Pending · `ios/SmarterDog/CancelFlowModel.swift` |
| IOSFUNC0167 | `ios/SmarterDog/CancelFlowModel.swift / checkAgain() @1` | Pending · `ios/SmarterDog/CancelFlowModel.swift` |
| IOSFUNC0168 | `ios/SmarterDog/CancelFlowModel.swift / reloadBooking(id:) @1` | Pending · `ios/SmarterDog/CancelFlowModel.swift` |
| IOSFUNC0169 | `ios/SmarterDog/CancelFlowModel.swift / send() @1` | Pending · `ios/SmarterDog/CancelFlowModel.swift` |
| IOSFUNC0170 | `ios/SmarterDog/CapacityEngine.swift / add(_:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0171 | `ios/SmarterDog/CapacityEngine.swift / bookableSeatCount(_:slot:activeSlots:overrides:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0172 | `ios/SmarterDog/CapacityEngine.swift / canBookSlot(_:slot:size:activeSlots:overrides:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0173 | `ios/SmarterDog/CapacityEngine.swift / capacities(_:activeSlots:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0174 | `ios/SmarterDog/CapacityEngine.swift / groupedAllocations(dogs:bookings:activeSlots:overrides:dailyCap:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0175 | `ios/SmarterDog/CapacityEngine.swift / hasLargeDog(_:slot:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0176 | `ios/SmarterDog/CapacityEngine.swift / holdsTogether(_:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0177 | `ios/SmarterDog/CapacityEngine.swift / index(_:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0178 | `ios/SmarterDog/CapacityEngine.swift / isDouble(_:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0179 | `ios/SmarterDog/CapacityEngine.swift / isEarlyCloseActive(_:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0180 | `ios/SmarterDog/CapacityEngine.swift / isTaken(_:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0181 | `ios/SmarterDog/CapacityEngine.swift / maxSeats(slotIndex:seats:activeSlots:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0182 | `ios/SmarterDog/CapacityEngine.swift / no(_:needsApproval:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0183 | `ios/SmarterDog/CapacityEngine.swift / offeredSlots(size:bookings:activeSlots:overrides:dailyCap:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0184 | `ios/SmarterDog/CapacityEngine.swift / record(_:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0185 | `ios/SmarterDog/CapacityEngine.swift / seatStates(_:slot:activeSlots:overrides:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0186 | `ios/SmarterDog/CapacityEngine.swift / seatsNeeded(_:slot:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0187 | `ios/SmarterDog/CapacityEngine.swift / seatsUsed(_:slot:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0188 | `ios/SmarterDog/CapacityEngine.swift / walk(_:_:_:) @1` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| IOSFUNC0189 | `ios/SmarterDog/CustomerFeature.swift / bookable(_:) @1` | Pending · `ios/SmarterDog/CustomerFeature.swift` |
| IOSFUNC0190 | `ios/SmarterDog/CustomerFeature.swift / isNailTrim(_:) @1` | Pending · `ios/SmarterDog/CustomerFeature.swift` |
| IOSFUNC0191 | `ios/SmarterDog/CustomerPush.swift / didReceiveDeviceToken(_:) @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0192 | `ios/SmarterDog/CustomerPush.swift / permissionBecame(_:) @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0193 | `ios/SmarterDog/CustomerPush.swift / refresh(permission:) @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0194 | `ios/SmarterDog/CustomerPush.swift / refresh(permission:registerWithApple:) @2` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0195 | `ios/SmarterDog/CustomerPush.swift / setSessionActive(_:) @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0196 | `ios/SmarterDog/CustomerPush.swift / setWanted(_:requestPermission:) @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0197 | `ios/SmarterDog/CustomerPush.swift / signOut() @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0198 | `ios/SmarterDog/CustomerPush.swift / signOut() @2` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0199 | `ios/SmarterDog/CustomerPush.swift / tokenArrived(_:sessionActive:) @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0200 | `ios/SmarterDog/CustomerPush.swift / turnOff() @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0201 | `ios/SmarterDog/CustomerPush.swift / turnOn() @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0202 | `ios/SmarterDog/CustomerPush.swift / uploadFinished(enabled:succeeded:) @1` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| IOSFUNC0203 | `ios/SmarterDog/CustomerV2.swift / body(content:) @1` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| IOSFUNC0204 | `ios/SmarterDog/CustomerV2.swift / custom(_:size:relativeTo:) @1` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| IOSFUNC0205 | `ios/SmarterDog/CustomerV2.swift / install() @1` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| IOSFUNC0206 | `ios/SmarterDog/CustomerV2.swift / kind(for:) @1` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| IOSFUNC0207 | `ios/SmarterDog/CustomerV2.swift / makeBody(configuration:) @1` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| IOSFUNC0208 | `ios/SmarterDog/CustomerV2.swift / path(in:) @1` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| IOSFUNC0209 | `ios/SmarterDog/CustomerV2.swift / v2Card() @1` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| IOSFUNC0210 | `ios/SmarterDog/CustomerV2.swift / v2Shadow(lift:) @1` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| IOSFUNC0211 | `ios/SmarterDog/DepositCardForm.swift / collectToken() @1` | Pending · `ios/SmarterDog/DepositCardForm.swift` |
| IOSFUNC0212 | `ios/SmarterDog/DepositCardForm.swift / makeDepositCardTokenProvider() @1` | Pending · `ios/SmarterDog/DepositCardForm.swift` |
| IOSFUNC0213 | `ios/SmarterDog/DepositPayment.swift / charge(bookingId:sourceId:) @1` | Pending · `ios/SmarterDog/DepositPayment.swift` |
| IOSFUNC0214 | `ios/SmarterDog/DepositPayment.swift / collectToken() @1` | Pending · `ios/SmarterDog/DepositPayment.swift` |
| IOSFUNC0215 | `ios/SmarterDog/DepositPayment.swift / isOffered(isDebugBuild:arguments:) @1` | Pending · `ios/SmarterDog/DepositPayment.swift` |
| IOSFUNC0216 | `ios/SmarterDog/DepositPayment.swift / outcome(status:body:) @1` | Pending · `ios/SmarterDog/DepositPayment.swift` |
| IOSFUNC0217 | `ios/SmarterDog/DepositPayment.swift / pay() @1` | Pending · `ios/SmarterDog/DepositPayment.swift` |
| IOSFUNC0218 | `ios/SmarterDog/DogPhotoClient.swift / image(at:) @1` | Pending · `ios/SmarterDog/DogPhotoClient.swift` |
| IOSFUNC0219 | `ios/SmarterDog/DogPhotoClient.swift / replace(dogId:imageData:previousPath:) @1` | Pending · `ios/SmarterDog/DogPhotoClient.swift` |
| IOSFUNC0220 | `ios/SmarterDog/DogsModels.swift / addDog(_:humanId:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0221 | `ios/SmarterDog/DogsModels.swift / birthdayToSend(original:hasBirthday:picked:edited:calendar:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0222 | `ios/SmarterDog/DogsModels.swift / clipped(_:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0223 | `ios/SmarterDog/DogsModels.swift / counter(_:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0224 | `ios/SmarterDog/DogsModels.swift / date(fromISO:calendar:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0225 | `ios/SmarterDog/DogsModels.swift / isMonthOnly(_:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0226 | `ios/SmarterDog/DogsModels.swift / isoDate(_:calendar:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0227 | `ios/SmarterDog/DogsModels.swift / items(from:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0228 | `ios/SmarterDog/DogsModels.swift / loadDogs() @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0229 | `ios/SmarterDog/DogsModels.swift / ownHumanId() @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0230 | `ios/SmarterDog/DogsModels.swift / problem(_:today:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0231 | `ios/SmarterDog/DogsModels.swift / saveGroomPreferences(dogId:text:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0232 | `ios/SmarterDog/DogsModels.swift / saveGroomPreferences(dogId:text:) @2` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0233 | `ios/SmarterDog/DogsModels.swift / script(sex:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0234 | `ios/SmarterDog/DogsModels.swift / sectionTitle(sex:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0235 | `ios/SmarterDog/DogsModels.swift / updateDog(id:_:) @1` | Pending · `ios/SmarterDog/DogsModels.swift` |
| IOSFUNC0236 | `ios/SmarterDog/DogsView.swift / load() @1` | Pending · `ios/SmarterDog/DogsView.swift` |
| IOSFUNC0237 | `ios/SmarterDog/DogsView.swift / save(_:editing:) @1` | Pending · `ios/SmarterDog/DogsView.swift` |
| IOSFUNC0238 | `ios/SmarterDog/HomeModels.swift / assetName(forService:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0239 | `ios/SmarterDog/HomeModels.swift / cancelTarget(for:in:names:now:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0240 | `ios/SmarterDog/HomeModels.swift / dateText(_:withYear:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0241 | `ios/SmarterDog/HomeModels.swift / dayMonth(_:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0242 | `ios/SmarterDog/HomeModels.swift / dogSize(_:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0243 | `ios/SmarterDog/HomeModels.swift / dogs(from:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0244 | `ios/SmarterDog/HomeModels.swift / effectiveStatus(_:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0245 | `ios/SmarterDog/HomeModels.swift / guidePrice(service:sizeLetter:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0246 | `ios/SmarterDog/HomeModels.swift / interval(dateISO:slot:offsetMinutes:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0247 | `ios/SmarterDog/HomeModels.swift / isoDate(_:in:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0248 | `ios/SmarterDog/HomeModels.swift / loadHome() @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0249 | `ios/SmarterDog/HomeModels.swift / loadPickupOffsetMinutes() @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0250 | `ios/SmarterDog/HomeModels.swift / loadPickupOffsetMinutes() @2` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0251 | `ios/SmarterDog/HomeModels.swift / londonDate(_:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0252 | `ios/SmarterDog/HomeModels.swift / pastVisits(from:dogs:now:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0253 | `ios/SmarterDog/HomeModels.swift / readyClock(slot:offsetMinutes:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0254 | `ios/SmarterDog/HomeModels.swift / sizeLetter(_:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0255 | `ios/SmarterDog/HomeModels.swift / snapshot(bookings:dogs:now:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0256 | `ios/SmarterDog/HomeModels.swift / timeText(_:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0257 | `ios/SmarterDog/HomeModels.swift / upcoming(from:dogs:now:) @1` | Pending · `ios/SmarterDog/HomeModels.swift` |
| IOSFUNC0258 | `ios/SmarterDog/HomeView.swift / cardSurface() @1` | Pending · `ios/SmarterDog/HomeView.swift` |
| IOSFUNC0259 | `ios/SmarterDog/HomeView.swift / load() @1` | Pending · `ios/SmarterDog/HomeView.swift` |
| IOSFUNC0260 | `ios/SmarterDog/MessengerClient.swift / changes() @1` | Pending · `ios/SmarterDog/MessengerClient.swift` |
| IOSFUNC0261 | `ios/SmarterDog/MessengerClient.swift / changes() @2` | Pending · `ios/SmarterDog/MessengerClient.swift` |
| IOSFUNC0262 | `ios/SmarterDog/MessengerClient.swift / loadThread() @1` | Pending · `ios/SmarterDog/MessengerClient.swift` |
| IOSFUNC0263 | `ios/SmarterDog/MessengerClient.swift / loadThread() @2` | Pending · `ios/SmarterDog/MessengerClient.swift` |
| IOSFUNC0264 | `ios/SmarterDog/MessengerClient.swift / send(_:) @1` | Pending · `ios/SmarterDog/MessengerClient.swift` |
| IOSFUNC0265 | `ios/SmarterDog/MessengerClient.swift / send(_:) @2` | Pending · `ios/SmarterDog/MessengerClient.swift` |
| IOSFUNC0266 | `ios/SmarterDog/PhoneNumber.swift / nationalDisplay(from:) @1` | Pending · `ios/SmarterDog/PhoneNumber.swift` |
| IOSFUNC0267 | `ios/SmarterDog/PhoneNumber.swift / normalisePhoneDigits(_:) @1` | Pending · `ios/SmarterDog/PhoneNumber.swift` |
| IOSFUNC0268 | `ios/SmarterDog/PhoneNumber.swift / normaliseUKMobile(_:) @1` | Pending · `ios/SmarterDog/PhoneNumber.swift` |
| IOSFUNC0269 | `ios/SmarterDog/RescheduleFlow.swift / call(target:dateISO:slot:canBook:gridSlots:) @1` | Pending · `ios/SmarterDog/RescheduleFlow.swift` |
| IOSFUNC0270 | `ios/SmarterDog/RescheduleFlow.swift / rescheduleTarget() @1` | Pending · `ios/SmarterDog/RescheduleFlow.swift` |
| IOSFUNC0271 | `ios/SmarterDog/SampleCancellationClient.swift / cancelBooking(_:) @1` | Pending · `ios/SmarterDog/SampleCancellationClient.swift` |
| IOSFUNC0272 | `ios/SmarterDog/SampleCancellationClient.swift / date(daysAhead:) @1` | Pending · `ios/SmarterDog/SampleCancellationClient.swift` |
| IOSFUNC0273 | `ios/SmarterDog/SampleCancellationClient.swift / loadHome() @1` | Pending · `ios/SmarterDog/SampleCancellationClient.swift` |
| IOSFUNC0274 | `ios/SmarterDog/SampleCancellationClient.swift / reloadBooking(id:) @1` | Pending · `ios/SmarterDog/SampleCancellationClient.swift` |
| IOSFUNC0275 | `ios/SmarterDog/SecurityCheckView.swift / dismantleUIView(_:coordinator:) @1` | Pending · `ios/SmarterDog/SecurityCheckView.swift` |
| IOSFUNC0276 | `ios/SmarterDog/SecurityCheckView.swift / html(siteKey:) @1` | Pending · `ios/SmarterDog/SecurityCheckView.swift` |
| IOSFUNC0277 | `ios/SmarterDog/SecurityCheckView.swift / makeCoordinator() @1` | Pending · `ios/SmarterDog/SecurityCheckView.swift` |
| IOSFUNC0278 | `ios/SmarterDog/SecurityCheckView.swift / makeUIView(context:) @1` | Pending · `ios/SmarterDog/SecurityCheckView.swift` |
| IOSFUNC0279 | `ios/SmarterDog/SecurityCheckView.swift / updateUIView(_:context:) @1` | Pending · `ios/SmarterDog/SecurityCheckView.swift` |
| IOSFUNC0280 | `ios/SmarterDog/SecurityCheckView.swift / userContentController(_:didReceive:) @1` | Pending · `ios/SmarterDog/SecurityCheckView.swift` |
| IOSFUNC0281 | `ios/SmarterDog/SessionClient.swift / classifySalonFailure(code:message:httpStatus:) @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0282 | `ios/SmarterDog/SessionClient.swift / linkHuman() @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0283 | `ios/SmarterDog/SessionClient.swift / phoneOnFile(_:) @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0284 | `ios/SmarterDog/SessionClient.swift / sendCode(phone:captchaToken:) @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0285 | `ios/SmarterDog/SessionClient.swift / signIn(email:password:captchaToken:) @2` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0286 | `ios/SmarterDog/SessionClient.swift / signIn(phone:password:captchaToken:) @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0287 | `ios/SmarterDog/SessionClient.swift / signInFailureMessage(_:wrongSecret:) @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0288 | `ios/SmarterDog/SessionClient.swift / signOut() @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0289 | `ios/SmarterDog/SessionClient.swift / signupState(humanId:) @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0290 | `ios/SmarterDog/SessionClient.swift / staffProfile(userId:) @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0291 | `ios/SmarterDog/SessionClient.swift / verifyCode(phone:code:) @1` | Pending · `ios/SmarterDog/SessionClient.swift` |
| IOSFUNC0292 | `ios/SmarterDog/SignInView.swift / makeBody(configuration:) @1` | Pending · `ios/SmarterDog/SignInView.swift` |
| IOSFUNC0293 | `ios/SmarterDog/SmarterDogApp.swift / ago(_:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0294 | `ios/SmarterDog/SmarterDogApp.swift / argument(after:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0295 | `ios/SmarterDog/SmarterDogApp.swift / booking(_:_:_:_:dog:checkedIn:ready:completed:reminder:confirmedVia:notes:cancelReason:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0296 | `ios/SmarterDog/SmarterDogApp.swift / createBooking(_:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0297 | `ios/SmarterDog/SmarterDogApp.swift / loadBookings(ids:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0298 | `ios/SmarterDog/SmarterDogApp.swift / loadCalendar(from:to:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0299 | `ios/SmarterDog/SmarterDogApp.swift / loadCalendar(from:to:) @2` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0300 | `ios/SmarterDog/SmarterDogApp.swift / loadDay(_:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0301 | `ios/SmarterDog/SmarterDogApp.swift / loadDogs() @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0302 | `ios/SmarterDog/SmarterDogApp.swift / loadDogs() @2` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0303 | `ios/SmarterDog/SmarterDogApp.swift / loadHome() @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0304 | `ios/SmarterDog/SmarterDogApp.swift / loadLastMinuteSlots() @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0305 | `ios/SmarterDog/SmarterDogApp.swift / loadLastMinuteSlots() @2` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0306 | `ios/SmarterDog/SmarterDogApp.swift / loadRules() @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0307 | `ios/SmarterDog/SmarterDogApp.swift / loadRules() @2` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0308 | `ios/SmarterDog/SmarterDogApp.swift / loadWeek(_:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0309 | `ios/SmarterDog/SmarterDogApp.swift / updateBooking(_:) @1` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| IOSFUNC0310 | `ios/SmarterDog/StaffCheckout.swift / addonsTotal(_:on:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0311 | `ios/SmarterDog/StaffCheckout.swift / adjust(_:by:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0312 | `ios/SmarterDog/StaffCheckout.swift / allDigits(_:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0313 | `ios/SmarterDog/StaffCheckout.swift / amountNote(amountDue:amount:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0314 | `ios/SmarterDog/StaffCheckout.swift / buildTakings(bookings:configPricing:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0315 | `ios/SmarterDog/StaffCheckout.swift / chain(step:amountDue:amount:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0316 | `ios/SmarterDog/StaffCheckout.swift / checkoutPlan(for:method:amountTaken:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0317 | `ios/SmarterDog/StaffCheckout.swift / collectedRows(bookings:date:configPricing:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0318 | `ios/SmarterDog/StaffCheckout.swift / computePricing(for:configPricing:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0319 | `ios/SmarterDog/StaffCheckout.swift / displayLabel(for:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0320 | `ios/SmarterDog/StaffCheckout.swift / isTakeable(_:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0321 | `ios/SmarterDog/StaffCheckout.swift / money(_:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0322 | `ios/SmarterDog/StaffCheckout.swift / nextStep(buttonId:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0323 | `ios/SmarterDog/StaffCheckout.swift / normalizeServiceForSize(_:size:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0324 | `ios/SmarterDog/StaffCheckout.swift / parseAmount(_:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0325 | `ios/SmarterDog/StaffCheckout.swift / priceSummary(usualPrice:depositPaid:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0326 | `ios/SmarterDog/StaffCheckout.swift / resolveServicePricePence(serviceId:size:configPricing:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0327 | `ios/SmarterDog/StaffCheckout.swift / takeAmount(amountDue:amount:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0328 | `ios/SmarterDog/StaffCheckout.swift / toPence(_:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0329 | `ios/SmarterDog/StaffCheckout.swift / undoAction(before:persisted:takingPayment:) @1` | Pending · `ios/SmarterDog/StaffCheckout.swift` |
| IOSFUNC0330 | `ios/SmarterDog/StaffCollectionNotice.swift / attempt(for:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0331 | `ios/SmarterDog/StaffCollectionNotice.swift / blocksCollectionNotice(status:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0332 | `ios/SmarterDog/StaffCollectionNotice.swift / chooseSendMessage() @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0333 | `ios/SmarterDog/StaffCollectionNotice.swift / formatPhoneForDisplay(_:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0334 | `ios/SmarterDog/StaffCollectionNotice.swift / formattedDogNames(_:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0335 | `ios/SmarterDog/StaffCollectionNotice.swift / heldMessage(readyDogNames:waitingDogNames:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0336 | `ios/SmarterDog/StaffCollectionNotice.swift / isSmsCapableNumber(_:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0337 | `ios/SmarterDog/StaffCollectionNotice.swift / isValidMinutes(_:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0338 | `ios/SmarterDog/StaffCollectionNotice.swift / joinNames(_:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0339 | `ios/SmarterDog/StaffCollectionNotice.swift / loadContacts() @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0340 | `ios/SmarterDog/StaffCollectionNotice.swift / pushUnique(_:_:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0341 | `ios/SmarterDog/StaffCollectionNotice.swift / readiness(bookings:ownerId:currentBookingId:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0342 | `ios/SmarterDog/StaffCollectionNotice.swift / releasesHeldNotice(beforeStatus:afterStatus:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0343 | `ios/SmarterDog/StaffCollectionNotice.swift / result(status:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0344 | `ios/SmarterDog/StaffCollectionNotice.swift / route(for:whatsappUnreachable:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0345 | `ios/SmarterDog/StaffCollectionNotice.swift / routeNote(_:phone:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0346 | `ios/SmarterDog/StaffCollectionNotice.swift / send(to:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0347 | `ios/SmarterDog/StaffCollectionNotice.swift / set(_:for:recipient:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0348 | `ios/SmarterDog/StaffCollectionNotice.swift / smsText(dogNames:minutes:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0349 | `ios/SmarterDog/StaffCollectionNotice.swift / state(for:recipient:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0350 | `ios/SmarterDog/StaffCollectionNotice.swift / titleCase(_:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0351 | `ios/SmarterDog/StaffCollectionNotice.swift / unreachableRecipients(in:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0352 | `ios/SmarterDog/StaffCollectionNotice.swift / whatsappPreview(dogNames:minutes:) @1` | Pending · `ios/SmarterDog/StaffCollectionNotice.swift` |
| IOSFUNC0353 | `ios/SmarterDog/StaffDayActions.swift / encode(to:) @1` | Pending · `ios/SmarterDog/StaffDayActions.swift` |
| IOSFUNC0354 | `ios/SmarterDog/StaffDayActions.swift / friendlyError(raw:fallback:) @1` | Pending · `ios/SmarterDog/StaffDayActions.swift` |
| IOSFUNC0355 | `ios/SmarterDog/StaffDayActions.swift / isoTimestamp(_:) @1` | Pending · `ios/SmarterDog/StaffDayActions.swift` |
| IOSFUNC0356 | `ios/SmarterDog/StaffDayActions.swift / legalActions(for:) @1` | Pending · `ios/SmarterDog/StaffDayActions.swift` |
| IOSFUNC0357 | `ios/SmarterDog/StaffDayActions.swift / plan(action:for:now:) @1` | Pending · `ios/SmarterDog/StaffDayActions.swift` |
| IOSFUNC0358 | `ios/SmarterDog/StaffDayActions.swift / reverseStatus(for:previousStatus:) @1` | Pending · `ios/SmarterDog/StaffDayActions.swift` |
| IOSFUNC0359 | `ios/SmarterDog/StaffDayActions.swift / undoAction(for:before:persisted:) @1` | Pending · `ios/SmarterDog/StaffDayActions.swift` |
| IOSFUNC0360 | `ios/SmarterDog/StaffDayModels.swift / accessibilityLabel(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0361 | `ios/SmarterDog/StaffDayModels.swift / bookings(from:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0362 | `ios/SmarterDog/StaffDayModels.swift / callURL(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0363 | `ios/SmarterDog/StaffDayModels.swift / dateText(_:short:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0364 | `ios/SmarterDog/StaffDayModels.swift / detailLine(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0365 | `ios/SmarterDog/StaffDayModels.swift / dogName(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0366 | `ios/SmarterDog/StaffDayModels.swift / hasLiveFailedReminder(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0367 | `ios/SmarterDog/StaffDayModels.swift / headerDateText(_:isToday:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0368 | `ios/SmarterDog/StaffDayModels.swift / isOpen(date:setting:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0369 | `ios/SmarterDog/StaffDayModels.swift / iso(fromPickerDate:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0370 | `ios/SmarterDog/StaffDayModels.swift / pickerDate(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0371 | `ios/SmarterDog/StaffDayModels.swift / reminderState(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0372 | `ios/SmarterDog/StaffDayModels.swift / safetySummary(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0373 | `ios/SmarterDog/StaffDayModels.swift / shift(_:days:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0374 | `ios/SmarterDog/StaffDayModels.swift / snapshot(read:date:now:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0375 | `ios/SmarterDog/StaffDayModels.swift / tileParts(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0376 | `ios/SmarterDog/StaffDayModels.swift / timeText(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0377 | `ios/SmarterDog/StaffDayModels.swift / totals(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0378 | `ios/SmarterDog/StaffDayModels.swift / weekday(_:) @1` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| IOSFUNC0379 | `ios/SmarterDog/StaffDayStack.swift / build(bookings:date:now:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0380 | `ios/SmarterDog/StaffDayStack.swift / cancelledRows(bookings:date:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0381 | `ios/SmarterDog/StaffDayStack.swift / formatDuration(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0382 | `ios/SmarterDog/StaffDayStack.swift / isConfirmedNoShow(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0383 | `ios/SmarterDog/StaffDayStack.swift / isCountable(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0384 | `ios/SmarterDog/StaffDayStack.swift / isNoShowReason(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0385 | `ios/SmarterDog/StaffDayStack.swift / isUnconfirmed(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0386 | `ios/SmarterDog/StaffDayStack.swift / londonClock(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0387 | `ios/SmarterDog/StaffDayStack.swift / londonDate(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0388 | `ios/SmarterDog/StaffDayStack.swift / minutesSince(_:now:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0389 | `ios/SmarterDog/StaffDayStack.swift / needsConfirmation(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0390 | `ios/SmarterDog/StaffDayStack.swift / number(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0391 | `ios/SmarterDog/StaffDayStack.swift / orderSafetyFacts(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0392 | `ios/SmarterDog/StaffDayStack.swift / ownerSurname(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0393 | `ios/SmarterDog/StaffDayStack.swift / parseTimestamp(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0394 | `ios/SmarterDog/StaffDayStack.swift / rank(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0395 | `ios/SmarterDog/StaffDayStack.swift / rank(_:) @2` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0396 | `ios/SmarterDog/StaffDayStack.swift / serviceLabel(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0397 | `ios/SmarterDog/StaffDayStack.swift / slotMinutes(_:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0398 | `ios/SmarterDog/StaffDayStack.swift / stage(of:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0399 | `ios/SmarterDog/StaffDayStack.swift / subtitle(breed:service:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0400 | `ios/SmarterDog/StaffDayStack.swift / tone(for:) @1` | Pending · `ios/SmarterDog/StaffDayStack.swift` |
| IOSFUNC0401 | `ios/SmarterDog/StaffDiary.swift / accessibilityLabel(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0402 | `ios/SmarterDog/StaffDiary.swift / applying(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0403 | `ios/SmarterDog/StaffDiary.swift / closureText(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0404 | `ios/SmarterDog/StaffDiary.swift / covers(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0405 | `ios/SmarterDog/StaffDiary.swift / day(week:date:now:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0406 | `ios/SmarterDog/StaffDiary.swift / dayRead(for:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0407 | `ios/SmarterDog/StaffDiary.swift / groupText(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0408 | `ios/SmarterDog/StaffDiary.swift / item(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0409 | `ios/SmarterDog/StaffDiary.swift / monday(of:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0410 | `ios/SmarterDog/StaffDiary.swift / seatOverrides(for:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0411 | `ios/SmarterDog/StaffDiary.swift / seatText(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0412 | `ios/SmarterDog/StaffDiary.swift / setting(for:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0413 | `ios/SmarterDog/StaffDiary.swift / strip(monday:week:now:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0414 | `ios/SmarterDog/StaffDiary.swift / summary(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0415 | `ios/SmarterDog/StaffDiary.swift / weekDates(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0416 | `ios/SmarterDog/StaffDiary.swift / weekTitle(_:) @1` | Pending · `ios/SmarterDog/StaffDiary.swift` |
| IOSFUNC0417 | `ios/SmarterDog/StaffDiaryModel.swift / listenForRealtimeUpdates(coalesceWindow:) @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0418 | `ios/SmarterDog/StaffDiaryModel.swift / load() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0419 | `ios/SmarterDog/StaffDiaryModel.swift / loadWeek(_:) @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0420 | `ios/SmarterDog/StaffDiaryModel.swift / prepareActions() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0421 | `ios/SmarterDog/StaffDiaryModel.swift / refreshQuietly() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0422 | `ios/SmarterDog/StaffDiaryModel.swift / row(id:) @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0423 | `ios/SmarterDog/StaffDiaryModel.swift / show(_:) @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0424 | `ios/SmarterDog/StaffDiaryModel.swift / showNextDay() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0425 | `ios/SmarterDog/StaffDiaryModel.swift / showNextWeek() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0426 | `ios/SmarterDog/StaffDiaryModel.swift / showPreviousDay() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0427 | `ios/SmarterDog/StaffDiaryModel.swift / showPreviousWeek() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0428 | `ios/SmarterDog/StaffDiaryModel.swift / showToday() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0429 | `ios/SmarterDog/StaffDiaryModel.swift / tick() @1` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| IOSFUNC0430 | `ios/SmarterDog/StaffDiaryView.swift / accessibilityLabel(_:) @1` | Pending · `ios/SmarterDog/StaffDiaryView.swift` |
| IOSFUNC0431 | `ios/SmarterDog/StaffDiaryView.swift / sizeText(_:) @1` | Pending · `ios/SmarterDog/StaffDiaryView.swift` |
| IOSFUNC0432 | `ios/SmarterDog/StaffDiaryView.swift / trailingFact(_:) @1` | Pending · `ios/SmarterDog/StaffDiaryView.swift` |
| IOSFUNC0433 | `ios/SmarterDog/StaffPush.swift / activateStaffSession(bundleId:environment:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0434 | `ios/SmarterDog/StaffPush.swift / consumePendingDestination() @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0435 | `ios/SmarterDog/StaffPush.swift / didReceiveDeviceToken(_:bundleId:environment:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0436 | `ios/SmarterDog/StaffPush.swift / disableOnSignOut(bundleId:environment:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0437 | `ios/SmarterDog/StaffPush.swift / handleNotificationTap(userInfo:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0438 | `ios/SmarterDog/StaffPush.swift / hexToken(from:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0439 | `ios/SmarterDog/StaffPush.swift / registerDevice(_:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0440 | `ios/SmarterDog/StaffPush.swift / route(from:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0441 | `ios/SmarterDog/StaffPush.swift / sessionAction(for:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0442 | `ios/SmarterDog/StaffPush.swift / settle(on:bundleId:environment:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0443 | `ios/SmarterDog/StaffPush.swift / updateAuthorizationState(_:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0444 | `ios/SmarterDog/StaffPush.swift / validISODate(_:) @1` | Pending · `ios/SmarterDog/StaffPush.swift` |
| IOSFUNC0445 | `ios/SmarterDog/StaffStatusPalette.swift / resolve(status:cancelReason:confirmation:) @1` | Pending · `ios/SmarterDog/StaffStatusPalette.swift` |
| IOSFUNC0446 | `ios/SmarterDog/StaffStatusPalette.swift / rgb(_:) @1` | Pending · `ios/SmarterDog/StaffStatusPalette.swift` |
| IOSFUNC0447 | `ios/SmarterDog/StaffStatusPalette.swift / tone(_:) @1` | Pending · `ios/SmarterDog/StaffStatusPalette.swift` |
| IOSFUNC0448 | `ios/SmarterDog/StaffStatusPalette.swift / unknown(_:) @1` | Pending · `ios/SmarterDog/StaffStatusPalette.swift` |
| IOSFUNC0449 | `ios/SmarterDog/StaffTerminal.swift / apply(_:to:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0450 | `ios/SmarterDog/StaffTerminal.swift / apply(_:to:now:) @2` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0451 | `ios/SmarterDog/StaffTerminal.swift / applyCancel(_:to:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0452 | `ios/SmarterDog/StaffTerminal.swift / canConfirmChecked(holdExpiresAt:expired:now:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0453 | `ios/SmarterDog/StaffTerminal.swift / cancel(checkoutId:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0454 | `ios/SmarterDog/StaffTerminal.swift / check(status:body:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0455 | `ios/SmarterDog/StaffTerminal.swift / confirmChecked(checkoutId:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0456 | `ios/SmarterDog/StaffTerminal.swift / find(bookingId:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0457 | `ios/SmarterDog/StaffTerminal.swift / followUp(_:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0458 | `ios/SmarterDog/StaffTerminal.swift / isEnabled() @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0459 | `ios/SmarterDog/StaffTerminal.swift / lookup(status:body:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0460 | `ios/SmarterDog/StaffTerminal.swift / openPayments() @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0461 | `ios/SmarterDog/StaffTerminal.swift / openPayments(status:body:) @2` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0462 | `ios/SmarterDog/StaffTerminal.swift / parseISO8601(_:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0463 | `ios/SmarterDog/StaffTerminal.swift / pence(_:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0464 | `ios/SmarterDog/StaffTerminal.swift / refusalText(_:status:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0465 | `ios/SmarterDog/StaffTerminal.swift / reply(status:body:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0466 | `ios/SmarterDog/StaffTerminal.swift / start(bookingId:amountPence:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0467 | `ios/SmarterDog/StaffTerminal.swift / status(checkoutId:) @1` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| IOSFUNC0468 | `ios/SmarterDog/StaffTodayLayout.swift / circleAction(for:canWrite:) @1` | Pending · `ios/SmarterDog/StaffTodayLayout.swift` |
| IOSFUNC0469 | `ios/SmarterDog/StaffTodayLayout.swift / circleLabel(_:dogName:) @1` | Pending · `ios/SmarterDog/StaffTodayLayout.swift` |
| IOSFUNC0470 | `ios/SmarterDog/StaffTodayLayout.swift / mark(for:) @1` | Pending · `ios/SmarterDog/StaffTodayLayout.swift` |
| IOSFUNC0471 | `ios/SmarterDog/StaffTodayLayout.swift / statusLine(_:) @1` | Pending · `ios/SmarterDog/StaffTodayLayout.swift` |
| IOSFUNC0472 | `ios/SmarterDog/StaffTodayLayout.swift / summary(_:) @1` | Pending · `ios/SmarterDog/StaffTodayLayout.swift` |
| IOSFUNC0473 | `ios/SmarterDog/StaffTodayLayout.swift / title(_:isToday:) @1` | Pending · `ios/SmarterDog/StaffTodayLayout.swift` |
| IOSFUNC0474 | `ios/SmarterDog/StaffTodayLayout.swift / toGo(_:) @1` | Pending · `ios/SmarterDog/StaffTodayLayout.swift` |
| IOSFUNC0475 | `ios/SmarterDog/StaffTodayModel.swift / adopt(_:for:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0476 | `ios/SmarterDog/StaffTodayModel.swift / cancelTerminal(bookingId:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0477 | `ios/SmarterDog/StaffTodayModel.swift / checkTerminal() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0478 | `ios/SmarterDog/StaffTodayModel.swift / checkTerminalAgain(bookingId:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0479 | `ios/SmarterDog/StaffTodayModel.swift / confirmTerminalChecked(bookingId:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0480 | `ios/SmarterDog/StaffTodayModel.swift / dismissBanner() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0481 | `ios/SmarterDog/StaffTodayModel.swift / dismissTerminal(bookingId:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0482 | `ios/SmarterDog/StaffTodayModel.swift / isBusy(_:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0483 | `ios/SmarterDog/StaffTodayModel.swift / listenForRealtimeUpdates(coalesceWindow:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0484 | `ios/SmarterDog/StaffTodayModel.swift / load() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0485 | `ios/SmarterDog/StaffTodayModel.swift / loadCollectionRecipients(ownerId:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0486 | `ios/SmarterDog/StaffTodayModel.swift / loadCollectionRecipients(ownerId:) @2` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0487 | `ios/SmarterDog/StaffTodayModel.swift / loadDay(_:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0488 | `ios/SmarterDog/StaffTodayModel.swift / observeBookings() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0489 | `ios/SmarterDog/StaffTodayModel.swift / observeBookings() @2` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0490 | `ios/SmarterDog/StaffTodayModel.swift / perform(_:on:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0491 | `ios/SmarterDog/StaffTodayModel.swift / performCheckout(on:method:amountTaken:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0492 | `ios/SmarterDog/StaffTodayModel.swift / performUndo(_:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0493 | `ios/SmarterDog/StaffTodayModel.swift / refreshQuietly() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0494 | `ios/SmarterDog/StaffTodayModel.swift / refreshTerminal() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0495 | `ios/SmarterDog/StaffTodayModel.swift / retry(_:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0496 | `ios/SmarterDog/StaffTodayModel.swift / row(id:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0497 | `ios/SmarterDog/StaffTodayModel.swift / sendCollectionNotice(_:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0498 | `ios/SmarterDog/StaffTodayModel.swift / sendCollectionNotice(_:) @2` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0499 | `ios/SmarterDog/StaffTodayModel.swift / sendToTerminal(_:amount:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0500 | `ios/SmarterDog/StaffTodayModel.swift / show(_:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0501 | `ios/SmarterDog/StaffTodayModel.swift / showDate(_:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0502 | `ios/SmarterDog/StaffTodayModel.swift / showNextDay() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0503 | `ios/SmarterDog/StaffTodayModel.swift / showPreviousDay() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0504 | `ios/SmarterDog/StaffTodayModel.swift / showToday() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0505 | `ios/SmarterDog/StaffTodayModel.swift / takeCollectionPrompt() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0506 | `ios/SmarterDog/StaffTodayModel.swift / terminalAttempt(for:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0507 | `ios/SmarterDog/StaffTodayModel.swift / tick() @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0508 | `ios/SmarterDog/StaffTodayModel.swift / updateBooking(_:) @1` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0509 | `ios/SmarterDog/StaffTodayModel.swift / updateBooking(_:) @2` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| IOSFUNC0510 | `ios/SmarterDog/StaffTodayView.swift / attach() @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0511 | `ios/SmarterDog/StaffTodayView.swift / didntShowAlert(for:isPresented:confirm:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0512 | `ios/SmarterDog/StaffTodayView.swift / fieldText(_:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0513 | `ios/SmarterDog/StaffTodayView.swift / forwardingTarget(for:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0514 | `ios/SmarterDog/StaffTodayView.swift / leaveCheckoutAlert(for:isPresented:leave:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0515 | `ios/SmarterDog/StaffTodayView.swift / makeBody(configuration:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0516 | `ios/SmarterDog/StaffTodayView.swift / makeBody(configuration:) @2` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0517 | `ios/SmarterDog/StaffTodayView.swift / makeUIViewController(context:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0518 | `ios/SmarterDog/StaffTodayView.swift / presentationControllerDidAttemptToDismiss(_:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0519 | `ios/SmarterDog/StaffTodayView.swift / presentationControllerDidDismiss(_:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0520 | `ios/SmarterDog/StaffTodayView.swift / presentationControllerShouldDismiss(_:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0521 | `ios/SmarterDog/StaffTodayView.swift / presentationControllerWillDismiss(_:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0522 | `ios/SmarterDog/StaffTodayView.swift / responds(to:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0523 | `ios/SmarterDog/StaffTodayView.swift / staffSheetDetents(_:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0524 | `ios/SmarterDog/StaffTodayView.swift / updateUIViewController(_:context:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0525 | `ios/SmarterDog/StaffTodayView.swift / viewWillAppear(_:) @1` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| IOSFUNC0526 | `ios/SmarterDog/SupabaseBookingClient.swift / appBookingEnabled() @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0527 | `ios/SmarterDog/SupabaseBookingClient.swift / cancelBooking(_:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0528 | `ios/SmarterDog/SupabaseBookingClient.swift / confirmBooking(id:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0529 | `ios/SmarterDog/SupabaseBookingClient.swift / createBooking(_:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0530 | `ios/SmarterDog/SupabaseBookingClient.swift / findBookings(date:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0531 | `ios/SmarterDog/SupabaseBookingClient.swift / loadBookings(ids:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0532 | `ios/SmarterDog/SupabaseBookingClient.swift / loadCalendar(from:to:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0533 | `ios/SmarterDog/SupabaseBookingClient.swift / loadDogs() @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0534 | `ios/SmarterDog/SupabaseBookingClient.swift / loadLastMinuteSlots() @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0535 | `ios/SmarterDog/SupabaseBookingClient.swift / loadRules() @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0536 | `ios/SmarterDog/SupabaseBookingClient.swift / read(from:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0537 | `ios/SmarterDog/SupabaseBookingClient.swift / reloadBooking(id:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0538 | `ios/SmarterDog/SupabaseBookingClient.swift / reschedule(_:) @1` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| IOSFUNC0539 | `ios/SmarterDog/SupabaseDepositClient.swift / charge(bookingId:sourceId:) @1` | Pending · `ios/SmarterDog/SupabaseDepositClient.swift` |
| IOSFUNC0540 | `ios/SmarterDog/SupabaseDogsClient.swift / addDog(_:humanId:) @1` | Pending · `ios/SmarterDog/SupabaseDogsClient.swift` |
| IOSFUNC0541 | `ios/SmarterDog/SupabaseDogsClient.swift / loadDogs() @1` | Pending · `ios/SmarterDog/SupabaseDogsClient.swift` |
| IOSFUNC0542 | `ios/SmarterDog/SupabaseDogsClient.swift / ownHumanId() @1` | Pending · `ios/SmarterDog/SupabaseDogsClient.swift` |
| IOSFUNC0543 | `ios/SmarterDog/SupabaseDogsClient.swift / saveGroomPreferences(dogId:text:) @1` | Pending · `ios/SmarterDog/SupabaseDogsClient.swift` |
| IOSFUNC0544 | `ios/SmarterDog/SupabaseDogsClient.swift / updateDog(id:_:) @1` | Pending · `ios/SmarterDog/SupabaseDogsClient.swift` |
| IOSFUNC0545 | `ios/SmarterDog/SupabaseHomeClient.swift / loadHome() @1` | Pending · `ios/SmarterDog/SupabaseHomeClient.swift` |
| IOSFUNC0546 | `ios/SmarterDog/SupabaseHomeClient.swift / loadPickupOffsetMinutes() @1` | Pending · `ios/SmarterDog/SupabaseHomeClient.swift` |
| IOSFUNC0547 | `ios/SmarterDog/SupabasePushClient.swift / registerDevice(_:) @1` | Pending · `ios/SmarterDog/SupabasePushClient.swift` |
| IOSFUNC0548 | `ios/SmarterDog/SupabaseSessionClient.swift / connected() @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0549 | `ios/SmarterDog/SupabaseSessionClient.swift / linkHuman() @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0550 | `ios/SmarterDog/SupabaseSessionClient.swift / make() @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0551 | `ios/SmarterDog/SupabaseSessionClient.swift / phoneOnFile(_:) @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0552 | `ios/SmarterDog/SupabaseSessionClient.swift / sendCode(phone:captchaToken:) @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0553 | `ios/SmarterDog/SupabaseSessionClient.swift / signIn(email:password:captchaToken:) @2` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0554 | `ios/SmarterDog/SupabaseSessionClient.swift / signIn(phone:password:captchaToken:) @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0555 | `ios/SmarterDog/SupabaseSessionClient.swift / signOut() @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0556 | `ios/SmarterDog/SupabaseSessionClient.swift / signupState(humanId:) @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0557 | `ios/SmarterDog/SupabaseSessionClient.swift / staffProfile(userId:) @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0558 | `ios/SmarterDog/SupabaseSessionClient.swift / verifyCode(phone:code:) @1` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| IOSFUNC0559 | `ios/SmarterDog/SupabaseStaffDayClient.swift / cancel(checkoutId:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0560 | `ios/SmarterDog/SupabaseStaffDayClient.swift / confirmChecked(checkoutId:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0561 | `ios/SmarterDog/SupabaseStaffDayClient.swift / find(bookingId:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0562 | `ios/SmarterDog/SupabaseStaffDayClient.swift / isEnabled() @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0563 | `ios/SmarterDog/SupabaseStaffDayClient.swift / loadCollectionRecipients(ownerId:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0564 | `ios/SmarterDog/SupabaseStaffDayClient.swift / loadDay(_:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0565 | `ios/SmarterDog/SupabaseStaffDayClient.swift / observeBookings() @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0566 | `ios/SmarterDog/SupabaseStaffDayClient.swift / openPayments() @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0567 | `ios/SmarterDog/SupabaseStaffDayClient.swift / sendCollectionNotice(_:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0568 | `ios/SmarterDog/SupabaseStaffDayClient.swift / start(bookingId:amountPence:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0569 | `ios/SmarterDog/SupabaseStaffDayClient.swift / status(checkoutId:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0570 | `ios/SmarterDog/SupabaseStaffDayClient.swift / updateBooking(_:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| IOSFUNC0571 | `ios/SmarterDog/SupabaseStaffDiaryClient.swift / loadWeek(_:) @1` | Pending · `ios/SmarterDog/SupabaseStaffDiaryClient.swift` |

## LAUNCH

| ID | Name or binding | Location |
|---|---|---|
| LAUNCH0001 | `-liveBooking` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0002 | `-liveStaffToday` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0003 | `-sampleBookGroom` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0004 | `-sampleBooked` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0005 | `-sampleBookedGroup` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0006 | `-sampleBooking` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0007 | `-sampleCancellation` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0008 | `-sampleHome` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0009 | `-samplePreset` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0010 | `-sampleStaffDiary` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0011 | `-sampleStaffToday` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| LAUNCH0012 | `-sandboxDeclined` | Pending · `ios/SmarterDog/DepositCardForm.swift` |
| LAUNCH0013 | `-sandboxDeposits` | Pending · `ios/SmarterDog/DepositPayment.swift` |

## MIGRATION

| ID | Name or binding | Location |
|---|---|---|
| MIGRATION0001 | `20260330095121_initial_schema` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| MIGRATION0002 | `20260330095135_auth_staff_profiles` | Pending · `supabase/migrations/20260330095135_auth_staff_profiles.sql` |
| MIGRATION0003 | `20260330095217_phase5_schema` | Pending · `supabase/migrations/20260330095217_phase5_schema.sql` |
| MIGRATION0004 | `20260330095231_rls_policies` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| MIGRATION0005 | `20260330095239_restrict_role_escalation` | Pending · `supabase/migrations/20260330095239_restrict_role_escalation.sql` |
| MIGRATION0006 | `20260331083432_capacity_trigger` | Pending · `supabase/migrations/20260331083432_capacity_trigger.sql` |
| MIGRATION0007 | `20260401142945_phase2_booking` | Pending · `supabase/migrations/20260401142945_phase2_booking.sql` |
| MIGRATION0008 | `20260403160647_notification_log` | Pending · `supabase/migrations/20260403160647_notification_log.sql` |
| MIGRATION0009 | `20260403161032_staff_profile_phone` | Pending · `supabase/migrations/20260403161032_staff_profile_phone.sql` |
| MIGRATION0010 | `20260404012036_revoke_demo_rpcs` | Pending · `supabase/migrations/20260404012036_revoke_demo_rpcs.sql` |
| MIGRATION0011 | `20260407212201_indexes_and_functions` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| MIGRATION0012 | `20260408013725_waitlist` | Pending · `supabase/migrations/20260408013725_waitlist.sql` |
| MIGRATION0013 | `20260408013843_fix_waitlist_policies` | Pending · `supabase/migrations/20260408013843_fix_waitlist_policies.sql` |
| MIGRATION0014 | `20260408032524_add_chain_id_to_bookings` | Pending · `supabase/migrations/20260408032524_add_chain_id_to_bookings.sql` |
| MIGRATION0015 | `20260412122503_cron_and_waitlist_notify` | Pending · `supabase/migrations/20260412122503_cron_and_waitlist_notify.sql` |
| MIGRATION0016 | `20260413135120_waitlist_pg_net_trigger` | Pending · `supabase/migrations/20260413135120_waitlist_pg_net_trigger.sql` |
| MIGRATION0017 | `20260413135853_cancel_reason` | Pending · `supabase/migrations/20260413135853_cancel_reason.sql` |
| MIGRATION0018 | `20260413140454_security_hardening` | Pending · `supabase/migrations/20260413140454_security_hardening.sql` |
| MIGRATION0019 | `20260414022627_fix_staff_profiles_rls_recursion` | Pending · `supabase/migrations/20260414022627_fix_staff_profiles_rls_recursion.sql` |
| MIGRATION0020 | `20260414022635_calendar_feed_tokens` | Pending · `supabase/migrations/20260414022635_calendar_feed_tokens.sql` |
| MIGRATION0021 | `20260414022643_fix_calendar_token_search_path` | Pending · `supabase/migrations/20260414022643_fix_calendar_token_search_path.sql` |
| MIGRATION0022 | `20260414134227_fix_waitlist_rls` | Pending · `supabase/migrations/20260414134227_fix_waitlist_rls.sql` |
| MIGRATION0023 | `20260414163119_restrict_customer_self_update` | Pending · `supabase/migrations/20260414163119_restrict_customer_self_update.sql` |
| MIGRATION0024 | `20260416084722_fix_waitlist_trigger_auth` | Pending · `supabase/migrations/20260416084722_fix_waitlist_trigger_auth.sql` |
| MIGRATION0025 | `20260421115214_add_deposit_amount_to_bookings` | Pending · `supabase/migrations/20260421115214_add_deposit_amount_to_bookings.sql` |
| MIGRATION0026 | `20260422004157_reminder_preferences` | Pending · `supabase/migrations/20260422004157_reminder_preferences.sql` |
| MIGRATION0027 | `20260422012809_groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| MIGRATION0028 | `20260422013402_create_salon_todos_table` | Pending · `supabase/migrations/20260422013402_create_salon_todos_table.sql` |
| MIGRATION0029 | `20260422073008_secure_salon_todos` | Pending · `supabase/migrations/20260422073008_secure_salon_todos.sql` |
| MIGRATION0030 | `20260422081058_performance_advisors` | Pending · `supabase/migrations/20260422081058_performance_advisors.sql` |
| MIGRATION0031 | `20260422160125_trusted_relationship` | Pending · `supabase/migrations/20260422160125_trusted_relationship.sql` |
| MIGRATION0032 | `20260424001635_whatsapp_schema` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| MIGRATION0033 | `20260424001657_whatsapp_agent_trigger` | Pending · `supabase/migrations/20260424001657_whatsapp_agent_trigger.sql` |
| MIGRATION0034 | `20260424003835_whatsapp_agent_config` | Pending · `supabase/migrations/20260424003835_whatsapp_agent_config.sql` |
| MIGRATION0035 | `20260424021708_whatsapp_unread_count_fix` | Pending · `supabase/migrations/20260424021708_whatsapp_unread_count_fix.sql` |
| MIGRATION0036 | `20260424022138_whatsapp_draft_reject_reason` | Pending · `supabase/migrations/20260424022138_whatsapp_draft_reject_reason.sql` |
| MIGRATION0037 | `20260427142614_whatsapp_realtime_publication` | Pending · `supabase/migrations/20260427142614_whatsapp_realtime_publication.sql` |
| MIGRATION0038 | `20260427145146_whatsapp_last_outbound_at` | Pending · `supabase/migrations/20260427145146_whatsapp_last_outbound_at.sql` |
| MIGRATION0039 | `20260427151411_apply_whatsapp_booking_action` | Pending · `supabase/migrations/20260427151411_apply_whatsapp_booking_action.sql` |
| MIGRATION0040 | `20260428055019_whatsapp_agent_availability` | Pending · `supabase/migrations/20260428055019_whatsapp_agent_availability.sql` |
| MIGRATION0041 | `20260428224246_whatsapp_agent_large_dog_availability` | Pending · `supabase/migrations/20260428224246_whatsapp_agent_large_dog_availability.sql` |
| MIGRATION0042 | `20260430090711_whatsapp_agent_availability_honour_seat_overrides` | Pending · `supabase/migrations/20260430090711_whatsapp_agent_availability_honour_seat_overrides.sql` |
| MIGRATION0043 | `20260430121357_whatsapp_agent_availability_overrides_coalesce` | Pending · `supabase/migrations/20260430121357_whatsapp_agent_availability_overrides_coalesce.sql` |
| MIGRATION0044 | `20260505104132_whatsapp_agent_risk_and_state` | Pending · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql` |
| MIGRATION0045 | `20260505202745_booking_status_notification_triggers` | Pending · `supabase/migrations/20260505202745_booking_status_notification_triggers.sql` |
| MIGRATION0046 | `20260505210120_webhook_secret_via_vault` | Pending · `supabase/migrations/20260505210120_webhook_secret_via_vault.sql` |
| MIGRATION0047 | `20260505210721_humans_opt_out_columns` | Pending · `supabase/migrations/20260505210721_humans_opt_out_columns.sql` |
| MIGRATION0048 | `20260506153101_fix_security_notifications_status` | Pending · `supabase/migrations/20260506153101_fix_security_notifications_status.sql` |
| MIGRATION0049 | `20260506220411_fix_codex_security_scan_findings` | Pending · `supabase/migrations/20260506220411_fix_codex_security_scan_findings.sql` |
| MIGRATION0050 | `20260507132300_performance_indexes` | Pending · `supabase/migrations/20260507132300_performance_indexes.sql` |
| MIGRATION0051 | `20260507132400_dehardcode_notify_urls` | Pending · `supabase/migrations/20260507132400_dehardcode_notify_urls.sql` |
| MIGRATION0052 | `20260510235900_drop_supabase_url_fallback` | Pending · `supabase/migrations/20260510235900_drop_supabase_url_fallback.sql` |
| MIGRATION0053 | `20260511000000_link_customer_to_human_session_only` | Pending · `supabase/migrations/20260511000000_link_customer_to_human_session_only.sql` |
| MIGRATION0054 | `20260511093000_customer_phone_on_file` | Pending · `supabase/migrations/20260511093000_customer_phone_on_file.sql` |
| MIGRATION0055 | `20260511110000_customer_phone_lookup_rate_limit` | Pending · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql` |
| MIGRATION0056 | `20260511150000_fix_customer_phone_normalisation_no_plus` | Pending · `supabase/migrations/20260511150000_fix_customer_phone_normalisation_no_plus.sql` |
| MIGRATION0057 | `20260512000000_drop_customer_bookings_delete_policy` | Pending · `supabase/migrations/20260512000000_drop_customer_bookings_delete_policy.sql` |
| MIGRATION0058 | `20260512140000_whatsapp_autonomous_booking` | Pending · `supabase/migrations/20260512140000_whatsapp_autonomous_booking.sql` |
| MIGRATION0059 | `20260512160000_whatsapp_ai_humans_phone_unique` | Pending · `supabase/migrations/20260512160000_whatsapp_ai_humans_phone_unique.sql` |
| MIGRATION0060 | `20260513000000_whatsapp_booking_actions_realtime` | Pending · `supabase/migrations/20260513000000_whatsapp_booking_actions_realtime.sql` |
| MIGRATION0061 | `20260513070109_allow_customer_self_claim_user_id` | Pending · `supabase/migrations/20260513070109_allow_customer_self_claim_user_id.sql` |
| MIGRATION0062 | `20260513120000_booking_breed_owner_snapshots` | Pending · `supabase/migrations/20260513120000_booking_breed_owner_snapshots.sql` |
| MIGRATION0063 | `20260513130000_whatsapp_auto_send_default_off` | Pending · `supabase/migrations/20260513130000_whatsapp_auto_send_default_off.sql` |
| MIGRATION0064 | `20260513140000_link_bookings_to_whatsapp` | Pending · `supabase/migrations/20260513140000_link_bookings_to_whatsapp.sql` |
| MIGRATION0065 | `20260513150000_fix_null_surnames` | Pending · `supabase/migrations/20260513150000_fix_null_surnames.sql` |
| MIGRATION0066 | `20260513170000_add_customer_trusted_human_rpc` | Pending · `supabase/migrations/20260513170000_add_customer_trusted_human_rpc.sql` |
| MIGRATION0067 | `20260513180000_update_customer_dog_rpc` | Pending · `supabase/migrations/20260513180000_update_customer_dog_rpc.sql` |
| MIGRATION0068 | `20260517120000_allow_in_bath_and_completed_statuses` | Pending · `supabase/migrations/20260517120000_allow_in_bath_and_completed_statuses.sql` |
| MIGRATION0069 | `20260518000000_capacity_trigger_staff_override_approval` | Pending · `supabase/migrations/20260518000000_capacity_trigger_staff_override_approval.sql` |
| MIGRATION0070 | `20260518100000_staff_capacity_override_column` | Pending · `supabase/migrations/20260518100000_staff_capacity_override_column.sql` |
| MIGRATION0071 | `20260518150000_bookings_unique_dog_per_slot` | Pending · `supabase/migrations/20260518150000_bookings_unique_dog_per_slot.sql` |
| MIGRATION0072 | `20260518160000_supabase_advisor_fixes` | Pending · `supabase/migrations/20260518160000_supabase_advisor_fixes.sql` |
| MIGRATION0073 | `20260518170000_clear_unknown_breeds` | Pending · `supabase/migrations/20260518170000_clear_unknown_breeds.sql` |
| MIGRATION0074 | `20260518180000_restore_staff_bookings_delete_grant` | Pending · `supabase/migrations/20260518180000_restore_staff_bookings_delete_grant.sql` |
| MIGRATION0075 | `20260518190000_booking_dog_name_snapshot` | Pending · `supabase/migrations/20260518190000_booking_dog_name_snapshot.sql` |
| MIGRATION0076 | `20260519000000_capacity_trigger_hardening` | Pending · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql` |
| MIGRATION0077 | `20260519050000_capacity_trigger_advisory_lock_and_diag` | Pending · `supabase/migrations/20260519050000_capacity_trigger_advisory_lock_and_diag.sql` |
| MIGRATION0078 | `20260519055000_capacity_helpers_security_definer` | Pending · `supabase/migrations/20260519055000_capacity_helpers_security_definer.sql` |
| MIGRATION0079 | `20260520100000_restore_mark_whatsapp_read_grant` | Pending · `supabase/migrations/20260520100000_restore_mark_whatsapp_read_grant.sql` |
| MIGRATION0080 | `20260520100100_restore_apply_whatsapp_booking_action_grant` | Pending · `supabase/migrations/20260520100100_restore_apply_whatsapp_booking_action_grant.sql` |
| MIGRATION0081 | `20260520200000_inbox_closure_model` | Pending · `supabase/migrations/20260520200000_inbox_closure_model.sql` |
| MIGRATION0082 | `20260520210000_messaging_channel` | Pending · `supabase/migrations/20260520210000_messaging_channel.sql` |
| MIGRATION0083 | `20260520220000_ai_on_demand_default` | Pending · `supabase/migrations/20260520220000_ai_on_demand_default.sql` |
| MIGRATION0084 | `20260520230000_dashboard_summary_cache` | Pending · `supabase/migrations/20260520230000_dashboard_summary_cache.sql` |
| MIGRATION0085 | `20260520240000_auto_supersede_stale_drafts` | Pending · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql` |
| MIGRATION0086 | `20260520250000_booking_events` | Pending · `supabase/migrations/20260520250000_booking_events.sql` |
| MIGRATION0087 | `20260521120000_whatsapp_ai_action_audit` | Pending · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql` |
| MIGRATION0088 | `20260521130000_deactivate_calendar_tokens_on_unlink` | Pending · `supabase/migrations/20260521130000_deactivate_calendar_tokens_on_unlink.sql` |
| MIGRATION0089 | `20260522120000_get_open_days_rpc` | Pending · `supabase/migrations/20260522120000_get_open_days_rpc.sql` |
| MIGRATION0090 | `20260525120000_fix_partial_owner_name_snapshot` | Pending · `supabase/migrations/20260525120000_fix_partial_owner_name_snapshot.sql` |
| MIGRATION0091 | `20260525130000_messaging_channel_email` | Pending · `supabase/migrations/20260525130000_messaging_channel_email.sql` |
| MIGRATION0092 | `20260526120000_drop_booking_ready_trigger` | Pending · `supabase/migrations/20260526120000_drop_booking_ready_trigger.sql` |
| MIGRATION0093 | `20260526130000_whatsapp_flow_sessions` | Pending · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql` |
| MIGRATION0094 | `20260531120000_booking_reminder_confirmed` | Pending · `supabase/migrations/20260531120000_booking_reminder_confirmed.sql` |
| MIGRATION0095 | `20260531200942_raise_pg_net_timeout_in_fire_whatsapp_agent` | Pending · `supabase/migrations/20260531200942_raise_pg_net_timeout_in_fire_whatsapp_agent.sql` |
| MIGRATION0096 | `20260601031624_realtime_publication_dashboard_tables` | Pending · `supabase/migrations/20260601031624_realtime_publication_dashboard_tables.sql` |
| MIGRATION0097 | `20260601120000_whatsapp_reaction_fields` | Pending · `supabase/migrations/20260601120000_whatsapp_reaction_fields.sql` |
| MIGRATION0098 | `20260602090000_fix_calendar_feed_token_type_escalation` | Pending · `supabase/migrations/20260602090000_fix_calendar_feed_token_type_escalation.sql` |
| MIGRATION0099 | `20260602093000_capacity_revalidate_on_uncancel` | Pending · `supabase/migrations/20260602093000_capacity_revalidate_on_uncancel.sql` |
| MIGRATION0100 | `20260603120000_get_slot_occupancy_rpc` | Pending · `supabase/migrations/20260603120000_get_slot_occupancy_rpc.sql` |
| MIGRATION0101 | `20260603130000_lock_get_open_days_to_authenticated` | Pending · `supabase/migrations/20260603130000_lock_get_open_days_to_authenticated.sql` |
| MIGRATION0102 | `20260603140000_calendar_safe_booking_writes` | Pending · `supabase/migrations/20260603140000_calendar_safe_booking_writes.sql` |
| MIGRATION0103 | `20260603140100_lock_customer_booking_inserts` | Pending · `supabase/migrations/20260603140100_lock_customer_booking_inserts.sql` |
| MIGRATION0104 | `20260603150000_waitlist_combined_policies` | Pending · `supabase/migrations/20260603150000_waitlist_combined_policies.sql` |
| MIGRATION0105 | `20260603160000_lock_day_settings_to_staff_and_rpc` | Pending · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql` |
| MIGRATION0106 | `20260604120000_add_salon_config_settings` | Pending · `supabase/migrations/20260604120000_add_salon_config_settings.sql` |
| MIGRATION0107 | `20260608010000_drop_briefings_table` | Pending · `supabase/migrations/20260608010000_drop_briefings_table.sql` |
| MIGRATION0108 | `20260608120000_merge_humans_rpc` | Pending · `supabase/migrations/20260608120000_merge_humans_rpc.sql` |
| MIGRATION0109 | `20260608130000_humans_archived_at` | Pending · `supabase/migrations/20260608130000_humans_archived_at.sql` |
| MIGRATION0110 | `20260608140000_search_humans_directory_rpc` | Pending · `supabase/migrations/20260608140000_search_humans_directory_rpc.sql` |
| MIGRATION0111 | `20260608145000_dogs_archived_at` | Pending · `supabase/migrations/20260608145000_dogs_archived_at.sql` |
| MIGRATION0112 | `20260608150000_search_dogs_directory_rpc` | Pending · `supabase/migrations/20260608150000_search_dogs_directory_rpc.sql` |
| MIGRATION0113 | `20260608160000_customer_profile_gate` | Pending · `supabase/migrations/20260608160000_customer_profile_gate.sql` |
| MIGRATION0114 | `20260609100000_customer_password_auth` | Pending · `supabase/migrations/20260609100000_customer_password_auth.sql` |
| MIGRATION0115 | `20260609120000_fix_link_customer_phone_normalisation` | Pending · `supabase/migrations/20260609120000_fix_link_customer_phone_normalisation.sql` |
| MIGRATION0116 | `20260609140000_join_the_pack_signup` | Pending · `supabase/migrations/20260609140000_join_the_pack_signup.sql` |
| MIGRATION0117 | `20260609160000_prune_abandoned_signups` | Pending · `supabase/migrations/20260609160000_prune_abandoned_signups.sql` |
| MIGRATION0118 | `20260609180000_prune_signups_cleanup_auth_users` | Pending · `supabase/migrations/20260609180000_prune_signups_cleanup_auth_users.sql` |
| MIGRATION0119 | `20260609200000_humans_directory_pending_filter` | Pending · `supabase/migrations/20260609200000_humans_directory_pending_filter.sql` |
| MIGRATION0120 | `20260610150000_replace_trusted_contacts_rpc` | Pending · `supabase/migrations/20260610150000_replace_trusted_contacts_rpc.sql` |
| MIGRATION0121 | `20260614120000_clear_snooze_on_inbound` | Pending · `supabase/migrations/20260614120000_clear_snooze_on_inbound.sql` |
| MIGRATION0122 | `20260614140000_staff_quick_book_from_conversation` | Pending · `supabase/migrations/20260614140000_staff_quick_book_from_conversation.sql` |
| MIGRATION0123 | `20260615120000_reminder_meta_template_and_sms_fallback` | Pending · `supabase/migrations/20260615120000_reminder_meta_template_and_sms_fallback.sql` |
| MIGRATION0124 | `20260615130000_lock_deactivate_calendar_tokens_fn_grants` | Pending · `supabase/migrations/20260615130000_lock_deactivate_calendar_tokens_fn_grants.sql` |
| MIGRATION0125 | `20260615140000_confirmation_fallback_and_pending_reaper` | Pending · `supabase/migrations/20260615140000_confirmation_fallback_and_pending_reaper.sql` |
| MIGRATION0126 | `20260615150000_security_revoke_dangerous_grants` | Pending · `supabase/migrations/20260615150000_security_revoke_dangerous_grants.sql` |
| MIGRATION0127 | `20260615160000_booking_integrity_hardening` | Pending · `supabase/migrations/20260615160000_booking_integrity_hardening.sql` |
| MIGRATION0128 | `20260615170000_revoke_internal_function_grants` | Pending · `supabase/migrations/20260615170000_revoke_internal_function_grants.sql` |
| MIGRATION0129 | `20260615180000_revoke_internal_availability_helper_grants` | Pending · `supabase/migrations/20260615180000_revoke_internal_availability_helper_grants.sql` |
| MIGRATION0130 | `20260616120000_capacity_trigger_security_definer` | Pending · `supabase/migrations/20260616120000_capacity_trigger_security_definer.sql` |
| MIGRATION0131 | `20260616140000_booking_notify_human_ids` | Pending · `supabase/migrations/20260616140000_booking_notify_human_ids.sql` |
| MIGRATION0132 | `20260617120000_booking_events_actor` | Pending · `supabase/migrations/20260617120000_booking_events_actor.sql` |
| MIGRATION0133 | `20260617130000_humans_phone_mobile_shape_check` | Pending · `supabase/migrations/20260617130000_humans_phone_mobile_shape_check.sql` |
| MIGRATION0134 | `20260618143000_revoke_validate_booking_capacity_execute` | Pending · `supabase/migrations/20260618143000_revoke_validate_booking_capacity_execute.sql` |
| MIGRATION0135 | `20260618144000_drop_link_or_create_customer_human` | Pending · `supabase/migrations/20260618144000_drop_link_or_create_customer_human.sql` |
| MIGRATION0136 | `20260619120000_whatsapp_group_booking_rpc` | Pending · `supabase/migrations/20260619120000_whatsapp_group_booking_rpc.sql` |
| MIGRATION0137 | `20260619130000_whatsapp_manage_booking` | Pending · `supabase/migrations/20260619130000_whatsapp_manage_booking.sql` |
| MIGRATION0138 | `20260622100000_daily_dog_cap` | Pending · `supabase/migrations/20260622100000_daily_dog_cap.sql` |
| MIGRATION0139 | `20260622110000_get_occupancy_range_rpc` | Pending · `supabase/migrations/20260622110000_get_occupancy_range_rpc.sql` |
| MIGRATION0140 | `20260623120000_whatsapp_last_message` | Pending · `supabase/migrations/20260623120000_whatsapp_last_message.sql` |
| MIGRATION0141 | `20260623130000_dog_pregnancy_gate` | Pending · `supabase/migrations/20260623130000_dog_pregnancy_gate.sql` |
| MIGRATION0142 | `20260624120000_notification_dismissals` | Pending · `supabase/migrations/20260624120000_notification_dismissals.sql` |
| MIGRATION0143 | `20260625090000_create_customer_dog_rpc` | Pending · `supabase/migrations/20260625090000_create_customer_dog_rpc.sql` |
| MIGRATION0144 | `20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles` | Pending · `supabase/migrations/20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles.sql` |
| MIGRATION0145 | `20260625130000_staff_web_push` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| MIGRATION0146 | `20260625140000_staff_web_push_triggers` | Pending · `supabase/migrations/20260625140000_staff_web_push_triggers.sql` |
| MIGRATION0147 | `20260627120000_get_blocked_seats_rpc` | Pending · `supabase/migrations/20260627120000_get_blocked_seats_rpc.sql` |
| MIGRATION0148 | `20260627130000_staff_push_trigger_guard` | Pending · `supabase/migrations/20260627130000_staff_push_trigger_guard.sql` |
| MIGRATION0149 | `20260627140000_humans_heard_about_us` | Pending · `supabase/migrations/20260627140000_humans_heard_about_us.sql` |
| MIGRATION0150 | `20260627150000_booking_creator` | Pending · `supabase/migrations/20260627150000_booking_creator.sql` |
| MIGRATION0151 | `20260627160000_booking_completion` | Pending · `supabase/migrations/20260627160000_booking_completion.sql` |
| MIGRATION0152 | `20260627170000_day_closure_broadcast` | Pending · `supabase/migrations/20260627170000_day_closure_broadcast.sql` |
| MIGRATION0153 | `20260630120000_booking_confirmation_channel` | Pending · `supabase/migrations/20260630120000_booking_confirmation_channel.sql` |
| MIGRATION0154 | `20260630130000_day_closure_template_wording` | Pending · `supabase/migrations/20260630130000_day_closure_template_wording.sql` |
| MIGRATION0155 | `20260701213000_revoke_anon_trigger_grants_push_and_booking` | Pending · `supabase/migrations/20260701213000_revoke_anon_trigger_grants_push_and_booking.sql` |
| MIGRATION0156 | `20260701230000_staff_booking_group_rpc` | Pending · `supabase/migrations/20260701230000_staff_booking_group_rpc.sql` |
| MIGRATION0157 | `20260702130000_last_minute_immediate_slots` | Pending · `supabase/migrations/20260702130000_last_minute_immediate_slots.sql` |
| MIGRATION0158 | `20260702150000_enforce_single_seat_blocks` | Pending · `supabase/migrations/20260702150000_enforce_single_seat_blocks.sql` |
| MIGRATION0159 | `20260702170000_extra_slots_bookable` | Pending · `supabase/migrations/20260702170000_extra_slots_bookable.sql` |
| MIGRATION0160 | `20260702180000_booking_lifecycle_timestamps` | Pending · `supabase/migrations/20260702180000_booking_lifecycle_timestamps.sql` |
| MIGRATION0161 | `20260702181000_booking_denials` | Pending · `supabase/migrations/20260702181000_booking_denials.sql` |
| MIGRATION0162 | `20260702182000_retention_marks` | Pending · `supabase/migrations/20260702182000_retention_marks.sql` |
| MIGRATION0163 | `20260702183000_retention_interval_rpc` | Pending · `supabase/migrations/20260702183000_retention_interval_rpc.sql` |
| MIGRATION0164 | `20260704120000_booking_funnel_events` | Pending · `supabase/migrations/20260704120000_booking_funnel_events.sql` |
| MIGRATION0165 | `20260704130000_payment_method_and_paid_at` | Pending · `supabase/migrations/20260704130000_payment_method_and_paid_at.sql` |
| MIGRATION0166 | `20260706120000_reset_reminder_on_reschedule` | Pending · `supabase/migrations/20260706120000_reset_reminder_on_reschedule.sql` |
| MIGRATION0167 | `20260707120000_validate_humans_phone_mobile_shape` | Pending · `supabase/migrations/20260707120000_validate_humans_phone_mobile_shape.sql` |
| MIGRATION0168 | `20260709120000_booking_completion_insert_coverage` | Pending · `supabase/migrations/20260709120000_booking_completion_insert_coverage.sql` |
| MIGRATION0169 | `20260710120000_performance_advisor_fk_indexes_and_pk` | Pending · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql` |
| MIGRATION0170 | `20260710130000_security_advisor_hardening` | Pending · `supabase/migrations/20260710130000_security_advisor_hardening.sql` |
| MIGRATION0171 | `20260710150000_booking_price_override_and_price_hygiene` | Pending · `supabase/migrations/20260710150000_booking_price_override_and_price_hygiene.sql` |
| MIGRATION0172 | `20260710160000_salon_config_pricing_pence` | Pending · `supabase/migrations/20260710160000_salon_config_pricing_pence.sql` |
| MIGRATION0173 | `20260711120000_whatsapp_inbound_media` | Pending · `supabase/migrations/20260711120000_whatsapp_inbound_media.sql` |
| MIGRATION0174 | `20260712115759_legal_risk_tranche1` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| MIGRATION0175 | `20260714120000_human_booking_rules_and_deposits` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| MIGRATION0176 | `20260714134037_grant_slots_are_hhmm_for_writes` | Pending · `supabase/migrations/20260714134037_grant_slots_are_hhmm_for_writes.sql` |
| MIGRATION0177 | `20260719182343_atomic_customer_reschedule` | Pending · `supabase/migrations/20260719182343_atomic_customer_reschedule.sql` |
| MIGRATION0178 | `20260721134152_hide_unfinished_self_signup_shells` | Pending · `supabase/migrations/20260721134152_hide_unfinished_self_signup_shells.sql` |
| MIGRATION0179 | `20260723090000_whatsapp_atomic_reschedule` | Pending · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql` |
| MIGRATION0180 | `20260726144000_booking_visit_foundation` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| MIGRATION0181 | `20260726144001_authoritative_booking_policy_rules` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| MIGRATION0182 | `20260726144002_visit_deposits_incidents_credits` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| MIGRATION0183 | `20260726144003_refund_calendar_coverage_warnings` | Pending · `supabase/migrations/20260726144003_refund_calendar_coverage_warnings.sql` |
| MIGRATION0184 | `20260726144004_customer_visit_commands` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| MIGRATION0185 | `20260726144005_staff_visit_policy_commands` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| MIGRATION0186 | `20260726144006_visit_policy_events` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| MIGRATION0187 | `20260726144007_staff_visit_write_commands` | Pending · `supabase/migrations/20260726144007_staff_visit_write_commands.sql` |
| MIGRATION0188 | `20260726144008_staff_prepayment_and_terms_notice` | Pending · `supabase/migrations/20260726144008_staff_prepayment_and_terms_notice.sql` |
| MIGRATION0189 | `20260726144009_staff_terms_notice_and_transfer_legs` | Pending · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql` |
| MIGRATION0190 | `20260726144010_booking_visit_data_quality` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| MIGRATION0191 | `20260726144011_customer_visit_projection` | Pending · `supabase/migrations/20260726144011_customer_visit_projection.sql` |
| MIGRATION0192 | `20260726144012_data_quality_local_only` | Pending · `supabase/migrations/20260726144012_data_quality_local_only.sql` |
| MIGRATION0193 | `20260726144013_staff_booking_policy_projections` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| MIGRATION0194 | `20260727120000_customer_canonical_breed_size` | Pending · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql` |
| MIGRATION0195 | `20260727121000_ai_whatsapp_controls` | Pending · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql` |
| MIGRATION0196 | `20260728133020_customer_override_reschedule_approval` | Pending · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql` |
| MIGRATION0197 | `20260728214151_closure_integrity` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| MIGRATION0198 | `20260729062815_closure_legacy_active_task_repair` | Pending · `supabase/migrations/20260729062815_closure_legacy_active_task_repair.sql` |
| MIGRATION0199 | `20260731100000_revoke_anon_trigger_function_grants` | Pending · `supabase/migrations/20260731100000_revoke_anon_trigger_function_grants.sql` |
| MIGRATION0200 | `20260803120000_get_public_salon_facts_rpc` | Pending · `supabase/migrations/20260803120000_get_public_salon_facts_rpc.sql` |
| MIGRATION0201 | `20260803120100_get_public_open_days_rpc` | Pending · `supabase/migrations/20260803120100_get_public_open_days_rpc.sql` |
| MIGRATION0202 | `20260807120000_public_availability_calendar` | Pending · `supabase/migrations/20260807120000_public_availability_calendar.sql` |
| MIGRATION0203 | `20260819170000_pin_search_path_slots_and_deposit_reference` | Pending · `supabase/migrations/20260819170000_pin_search_path_slots_and_deposit_reference.sql` |
| MIGRATION0204 | `20260820090000_repair_capacity_message_encoding` | Pending · `supabase/migrations/20260820090000_repair_capacity_message_encoding.sql` |
| MIGRATION0205 | `20260823080000_cap_get_occupancy_range` | Pending · `supabase/migrations/20260823080000_cap_get_occupancy_range.sql` |
| MIGRATION0206 | `20260823171500_funnel_step_ordering` | Pending · `supabase/migrations/20260823171500_funnel_step_ordering.sql` |
| MIGRATION0207 | `20260825100000_staff_booking_confirmation` | Pending · `supabase/migrations/20260825100000_staff_booking_confirmation.sql` |
| MIGRATION0208 | `20260826120000_gate_reason_codes` | Pending · `supabase/migrations/20260826120000_gate_reason_codes.sql` |
| MIGRATION0209 | `20260830120000_seat_blocked_reason` | Pending · `supabase/migrations/20260830120000_seat_blocked_reason.sql` |
| MIGRATION0210 | `20260830203000_funnel_blocked_reason` | Pending · `supabase/migrations/20260830203000_funnel_blocked_reason.sql` |
| MIGRATION0211 | `20260830223000_funnel_confirm_failure` | Pending · `supabase/migrations/20260830223000_funnel_confirm_failure.sql` |
| MIGRATION0212 | `20260902120000_link_pending_signup` | Pending · `supabase/migrations/20260902120000_link_pending_signup.sql` |
| MIGRATION0213 | `20260902150000_signup_claims_existing_customer` | Pending · `supabase/migrations/20260902150000_signup_claims_existing_customer.sql` |
| MIGRATION0214 | `20260905141035_scheduled_holiday_notices` | Pending · `supabase/migrations/20260905141035_scheduled_holiday_notices.sql` |
| MIGRATION0215 | `20260906080000_holiday_reopening_default_open` | Pending · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql` |
| MIGRATION0216 | `20260906100000_change_deadline_preview` | Pending · `supabase/migrations/20260906100000_change_deadline_preview.sql` |
| MIGRATION0217 | `20260906120000_late_reminder_pass` | Pending · `supabase/migrations/20260906120000_late_reminder_pass.sql` |
| MIGRATION0218 | `20260909150000_telemetry_retention_90_days` | Pending · `supabase/migrations/20260909150000_telemetry_retention_90_days.sql` |
| MIGRATION0219 | `20260915120000_slack_alerts_ledger` | Pending · `supabase/migrations/20260915120000_slack_alerts_ledger.sql` |
| MIGRATION0220 | `20260916090000_slack_alerts_triggers_and_cron` | Pending · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql` |
| MIGRATION0221 | `20260916120000_guard_outbound_notification_triggers` | Pending · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql` |
| MIGRATION0222 | `20260919090000_expand_booking_statuses` | Pending · `supabase/migrations/20260919090000_expand_booking_statuses.sql` |
| MIGRATION0223 | `20260919090100_no_show_frees_its_seat` | Pending · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql` |
| MIGRATION0224 | `20260919090200_capacity_trigger_no_show` | Pending · `supabase/migrations/20260919090200_capacity_trigger_no_show.sql` |
| MIGRATION0225 | `20260919115000_no_show_is_not_an_uncancel` | Pending · `supabase/migrations/20260919115000_no_show_is_not_an_uncancel.sql` |
| MIGRATION0226 | `20260919120000_contract_booking_statuses` | Pending · `supabase/migrations/20260919120000_contract_booking_statuses.sql` |
| MIGRATION0227 | `20260919130000_reconfirmed_from_customer_confirmation` | Pending · `supabase/migrations/20260919130000_reconfirmed_from_customer_confirmation.sql` |
| MIGRATION0228 | `20260919140000_day_settings_closures` | Pending · `supabase/migrations/20260919140000_day_settings_closures.sql` |
| MIGRATION0229 | `20260927160000_booking_payment_history` | Pending · `supabase/migrations/20260927160000_booking_payment_history.sql` |
| MIGRATION0230 | `20260927204500_closed_day_guard_no_show_revival` | Pending · `supabase/migrations/20260927204500_closed_day_guard_no_show_revival.sql` |
| MIGRATION0231 | `20260929170000_relock_internal_capacity_helpers` | Pending · `supabase/migrations/20260929170000_relock_internal_capacity_helpers.sql` |
| MIGRATION0232 | `20261001160000_late_cancellation_history` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| MIGRATION0233 | `20261002140000_whatsapp_agent_state_revision` | Pending · `supabase/migrations/20261002140000_whatsapp_agent_state_revision.sql` |
| MIGRATION0234 | `20261004120000_reconcile_humans_with_prod` | Pending · `supabase/migrations/20261004120000_reconcile_humans_with_prod.sql` |
| MIGRATION0235 | `20261004121000_signup_claim_detects_existing_name` | Pending · `supabase/migrations/20261004121000_signup_claim_detects_existing_name.sql` |
| MIGRATION0236 | `20261005190000_drop_unused_humans_columns` | Pending · `supabase/migrations/20261005190000_drop_unused_humans_columns.sql` |
| MIGRATION0237 | `20261008120000_dog_size_check_todo` | Pending · `supabase/migrations/20261008120000_dog_size_check_todo.sql` |
| MIGRATION0238 | `20261010210000_dog_size_check_refresh` | Pending · `supabase/migrations/20261010210000_dog_size_check_refresh.sql` |
| MIGRATION0239 | `20261012120000_notification_log_meta_failed_reconciliation` | Pending · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql` |
| MIGRATION0240 | `20261014100000_cancelled_sms_fallback` | Pending · `supabase/migrations/20261014100000_cancelled_sms_fallback.sql` |
| MIGRATION0241 | `20261014120000_whatsapp_number_opt_out` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| MIGRATION0242 | `20261016120000_whatsapp_opt_out_followups` | Pending · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql` |
| MIGRATION0243 | `20261017120000_whatsapp_stop_ack_guards` | Pending · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql` |
| MIGRATION0244 | `20261019120000_customer_booking_refusal_codes` | Pending · `supabase/migrations/20261019120000_customer_booking_refusal_codes.sql` |
| MIGRATION0245 | `20261019150000_availability_rpc_matches_trigger` | Pending · `supabase/migrations/20261019150000_availability_rpc_matches_trigger.sql` |
| MIGRATION0246 | `20261019160000_slack_alerts_ai_credit` | Pending · `supabase/migrations/20261019160000_slack_alerts_ai_credit.sql` |
| MIGRATION0247 | `20261019170000_large_dog_availability_matches_trigger` | Pending · `supabase/migrations/20261019170000_large_dog_availability_matches_trigger.sql` |
| MIGRATION0248 | `20261020100000_status_vocabulary_stragglers` | Pending · `supabase/migrations/20261020100000_status_vocabulary_stragglers.sql` |
| MIGRATION0249 | `20261020110000_pipeline_health_line` | Pending · `supabase/migrations/20261020110000_pipeline_health_line.sql` |
| MIGRATION0250 | `20261024110000_drop_large_dog_slots` | Pending · `supabase/migrations/20261024110000_drop_large_dog_slots.sql` |
| MIGRATION0251 | `20261101120000_notification_log_reconcile_meta_delivery` | Pending · `supabase/migrations/20261101120000_notification_log_reconcile_meta_delivery.sql` |
| MIGRATION0252 | `20261103120000_drop_enforce_capacity` | Pending · `supabase/migrations/20261103120000_drop_enforce_capacity.sql` |
| MIGRATION0253 | `20261110140000_portal_switches_read_typed_settings` | Pending · `supabase/migrations/20261110140000_portal_switches_read_typed_settings.sql` |
| MIGRATION0254 | `20261113120000_preferred_contact_from_reminder_channels` | Pending · `supabase/migrations/20261113120000_preferred_contact_from_reminder_channels.sql` |
| MIGRATION0255 | `20261115120000_customer_dog_photos` | Pending · `supabase/migrations/20261115120000_customer_dog_photos.sql` |
| MIGRATION0256 | `20261115120100_customer_trusted_contacts` | Pending · `supabase/migrations/20261115120100_customer_trusted_contacts.sql` |
| MIGRATION0257 | `20261121120000_staff_upload_dog_photos` | Pending · `supabase/migrations/20261121120000_staff_upload_dog_photos.sql` |
| MIGRATION0258 | `20261122120000_ios_device_tokens` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| MIGRATION0259 | `20261122160000_no_show_sets_deposit_required` | Pending · `supabase/migrations/20261122160000_no_show_sets_deposit_required.sql` |
| MIGRATION0260 | `20261122170000_app_messaging` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| MIGRATION0261 | `20261124200000_same_day_cancellation_is_no_show` | Pending · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql` |
| MIGRATION0262 | `20261128120000_staff_collection_notice_claims` | Pending · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql` |
| MIGRATION0263 | `20261128123000_staff_booking_revision` | Pending · `supabase/migrations/20261128123000_staff_booking_revision.sql` |
| MIGRATION0264 | `20261129120000_reconfirmed_status_cancel_reschedule` | Pending · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql` |
| MIGRATION0265 | `20261129120500_merge_humans_visits_app_conversations_deposits` | Pending · `supabase/migrations/20261129120500_merge_humans_visits_app_conversations_deposits.sql` |
| MIGRATION0266 | `20261129121000_dehardcode_reminder_cron_urls` | Pending · `supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql` |
| MIGRATION0267 | `20261130210000_no_show_window_through_london_today` | Pending · `supabase/migrations/20261130210000_no_show_window_through_london_today.sql` |
| MIGRATION0268 | `20261201160000_ios_customer_confirm_payment_reschedule` | Pending · `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql` |
| MIGRATION0269 | `20261201230000_restrict_apply_whatsapp_booking_action_callers` | Pending · `supabase/migrations/20261201230000_restrict_apply_whatsapp_booking_action_callers.sql` |
| MIGRATION0270 | `20261205120000_ios_confirm_visit_and_approval_dates` | Pending · `supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql` |
| MIGRATION0271 | `20261206100000_cancelled_sibling_guard_joins_only` | Pending · `supabase/migrations/20261206100000_cancelled_sibling_guard_joins_only.sql` |
| MIGRATION0272 | `20261206154954_cross_breed_signup` | Pending · `supabase/migrations/20261206154954_cross_breed_signup.sql` |
| MIGRATION0273 | `20261207200000_revoke_unneeded_table_privileges` | Pending · `supabase/migrations/20261207200000_revoke_unneeded_table_privileges.sql` |
| MIGRATION0274 | `20261209070000_staff_booking_group_conversation_link` | Pending · `supabase/migrations/20261209070000_staff_booking_group_conversation_link.sql` |
| MIGRATION0275 | `20261210020000_merge_humans_visit_child_preflight` | Pending · `supabase/migrations/20261210020000_merge_humans_visit_child_preflight.sql` |
| MIGRATION0276 | `20261211095900_staff_reschedule_notification_intents` | Pending · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql` |
| MIGRATION0277 | `20261211102200_staff_reschedule_notification_transport` | Pending · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql` |
| MIGRATION0278 | `20261211111932_staff_reschedule_reconciliation` | Pending · `supabase/migrations/20261211111932_staff_reschedule_reconciliation.sql` |
| MIGRATION0279 | `20261212153400_square_deposit_payments` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| MIGRATION0280 | `20261213120000_cancellation_retry_claims` | Pending · `supabase/migrations/20261213120000_cancellation_retry_claims.sql` |
| MIGRATION0281 | `20261213160000_staff_reschedule_sms_retry` | Pending · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql` |
| MIGRATION0282 | `20261214090000_customer_app_booking_switch` | Pending · `supabase/migrations/20261214090000_customer_app_booking_switch.sql` |
| MIGRATION0283 | `20261214120000_harden_telemetry_rpcs` | Pending · `supabase/migrations/20261214120000_harden_telemetry_rpcs.sql` |
| MIGRATION0284 | `20261215100000_emergency_rebooking_foundation` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| MIGRATION0285 | `20261215110000_emergency_rebooking_reservations_and_commands` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| MIGRATION0286 | `20261215120000_emergency_rebooking_invitation_recipients` | Pending · `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql` |
| MIGRATION0287 | `20261216100000_customer_waitlist` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| MIGRATION0288 | `20261216220000_staff_dog_care` | Pending · `supabase/migrations/20261216220000_staff_dog_care.sql` |
| MIGRATION0289 | `20261216220100_restrict_inbox_read_marker` | Pending · `supabase/migrations/20261216220100_restrict_inbox_read_marker.sql` |
| MIGRATION0290 | `20261218120000_square_terminal_checkouts` | Pending · `supabase/migrations/20261218120000_square_terminal_checkouts.sql` |
| MIGRATION0291 | `20261221210000_square_terminal_settlement_guard` | Pending · `supabase/migrations/20261221210000_square_terminal_settlement_guard.sql` |
| MIGRATION0292 | `20261222020000_square_terminal_payment_hold` | Pending · `supabase/migrations/20261222020000_square_terminal_payment_hold.sql` |
| MIGRATION0293 | `20261222180000_mcp_oauth_isolation_and_confirmations` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| MIGRATION0294 | `20261223134500_mcp_customer_context_unassigned_grant` | Pending · `supabase/migrations/20261223134500_mcp_customer_context_unassigned_grant.sql` |
| MIGRATION0295 | `20261223160000_mcp_oauth_default_deny` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| MIGRATION0296 | `20261224100000_square_terminal_staff_check` | Pending · `supabase/migrations/20261224100000_square_terminal_staff_check.sql` |

## NPM

| ID | Name or binding | Location |
|---|---|---|
| NPM0001 | `package.json / build` | Pending · `package.json` |
| NPM0002 | `package.json / build:combined` | Pending · `package.json` |
| NPM0003 | `package.json / build:mcp` | Pending · `package.json` |
| NPM0004 | `package.json / check:advisors` | Pending · `package.json` |
| NPM0005 | `package.json / check:captcha` | Pending · `package.json` |
| NPM0006 | `package.json / check:db-types` | Pending · `package.json` |
| NPM0007 | `package.json / check:design-sync` | Pending · `package.json` |
| NPM0008 | `package.json / check:design-system` | Pending · `package.json` |
| NPM0009 | `package.json / check:docs` | Pending · `package.json` |
| NPM0010 | `package.json / check:edge-auth` | Pending · `package.json` |
| NPM0011 | `package.json / check:edge-types` | Pending · `package.json` |
| NPM0012 | `package.json / check:icons` | Pending · `package.json` |
| NPM0013 | `package.json / check:migrations` | Pending · `package.json` |
| NPM0014 | `package.json / check:sentry` | Pending · `package.json` |
| NPM0015 | `package.json / coverage` | Pending · `package.json` |
| NPM0016 | `package.json / customer-e2e` | Pending · `package.json` |
| NPM0017 | `package.json / customer-e2e:prepare` | Pending · `package.json` |
| NPM0018 | `package.json / customer-e2e:seed` | Pending · `package.json` |
| NPM0019 | `package.json / dev` | Pending · `package.json` |
| NPM0020 | `package.json / dev:live` | Pending · `package.json` |
| NPM0021 | `package.json / dev:mcp` | Pending · `package.json` |
| NPM0022 | `package.json / e2e` | Pending · `package.json` |
| NPM0023 | `package.json / e2e:bootprobe` | Pending · `package.json` |
| NPM0024 | `package.json / e2e:ui` | Pending · `package.json` |
| NPM0025 | `package.json / flow:generate-keys` | Pending · `package.json` |
| NPM0026 | `package.json / flow:publish` | Pending · `package.json` |
| NPM0027 | `package.json / flow:send` | Pending · `package.json` |
| NPM0028 | `package.json / icons:build` | Pending · `package.json` |
| NPM0029 | `package.json / lint` | Pending · `package.json` |
| NPM0030 | `package.json / migration:dispatch` | Pending · `package.json` |
| NPM0031 | `package.json / migration:name` | Pending · `package.json` |
| NPM0032 | `package.json / preview` | Pending · `package.json` |
| NPM0033 | `package.json / release:execute` | Pending · `package.json` |
| NPM0034 | `package.json / release:prepare` | Pending · `package.json` |
| NPM0035 | `package.json / release:validate` | Pending · `package.json` |
| NPM0036 | `package.json / seed` | Pending · `package.json` |
| NPM0037 | `package.json / test` | Pending · `package.json` |
| NPM0038 | `package.json / test:component` | Pending · `package.json` |
| NPM0039 | `package.json / test:db` | Pending · `package.json` |
| NPM0040 | `package.json / test:db:capacity-concurrency` | Pending · `package.json` |
| NPM0041 | `package.json / test:db:concurrency` | Pending · `package.json` |
| NPM0042 | `package.json / test:logic` | Pending · `package.json` |
| NPM0043 | `package.json / test:release` | Pending · `package.json` |
| NPM0044 | `package.json / test:release:db` | Pending · `package.json` |
| NPM0045 | `package.json / test:watch` | Pending · `package.json` |
| NPM0046 | `package.json / typecheck` | Pending · `package.json` |
| NPM0047 | `package.json / vapid:generate` | Pending · `package.json` |
| NPM0048 | `package.json / website:build` | Pending · `package.json` |
| NPM0049 | `package.json / website:coverage` | Pending · `package.json` |
| NPM0050 | `package.json / website:dev` | Pending · `package.json` |
| NPM0051 | `package.json / website:e2e` | Pending · `package.json` |
| NPM0052 | `package.json / website:install` | Pending · `package.json` |
| NPM0053 | `package.json / website:lint` | Pending · `package.json` |
| NPM0054 | `package.json / website:preview` | Pending · `package.json` |
| NPM0055 | `package.json / website:test` | Pending · `package.json` |
| NPM0056 | `website/package.json / build` | Pending · `website/package.json` |
| NPM0057 | `website/package.json / build:analyze` | Pending · `website/package.json` |
| NPM0058 | `website/package.json / dev` | Pending · `website/package.json` |
| NPM0059 | `website/package.json / lint` | Pending · `website/package.json` |
| NPM0060 | `website/package.json / preview` | Pending · `website/package.json` |
| NPM0061 | `website/package.json / test` | Pending · `website/package.json` |
| NPM0062 | `website/package.json / test:all` | Pending · `website/package.json` |
| NPM0063 | `website/package.json / test:coverage` | Pending · `website/package.json` |
| NPM0064 | `website/package.json / test:e2e` | Pending · `website/package.json` |
| NPM0065 | `website/package.json / test:e2e:headed` | Pending · `website/package.json` |
| NPM0066 | `website/package.json / test:e2e:report` | Pending · `website/package.json` |
| NPM0067 | `website/package.json / test:e2e:ui` | Pending · `website/package.json` |
| NPM0068 | `website/package.json / test:perf` | Pending · `website/package.json` |
| NPM0069 | `website/package.json / test:run` | Pending · `website/package.json` |
| NPM0070 | `website/package.json / test:ui` | Pending · `website/package.json` |
| NPM0071 | `website/package.json / test:visual` | Pending · `website/package.json` |
| NPM0072 | `website/package.json / test:visual:update` | Pending · `website/package.json` |

## PAGE

| ID | Name or binding | Location |
|---|---|---|
| PAGE0001 | `*` | Pending · `website/src/App.jsx` |
| PAGE0002 | `/` | Pending · `website/src/App.jsx` |
| PAGE0003 | `/approach` | Pending · `website/src/App.jsx` |
| PAGE0004 | `/book` | Pending · `website/src/App.jsx` |
| PAGE0005 | `/community` | Pending · `website/src/App.jsx` |
| PAGE0006 | `/dog-de-shedding-ashton-under-lyne` | Pending · `website/src/content/needPages.js` |
| PAGE0007 | `/doodle-grooming-matted-coats` | Pending · `website/src/content/needPages.js` |
| PAGE0008 | `/faq` | Pending · `website/src/App.jsx` |
| PAGE0009 | `/houndsly` | Pending · `website/src/App.jsx` |
| PAGE0010 | `/independent-dog-groomer-vs-chain` | Pending · `website/src/content/needPages.js` |
| PAGE0011 | `/matted-coat-policy` | Pending · `website/src/App.jsx` |
| PAGE0012 | `/nervous-anxious-dog-grooming` | Pending · `website/src/content/needPages.js` |
| PAGE0013 | `/privacy` | Pending · `website/src/App.jsx` |
| PAGE0014 | `/senior-blind-deaf-dog-grooming` | Pending · `website/src/content/needPages.js` |
| PAGE0015 | `/sensitive-skin-dog-grooming-natural-shampoo` | Pending · `website/src/content/needPages.js` |
| PAGE0016 | `/services` | Pending · `website/src/App.jsx` |
| PAGE0017 | `/support` | Pending · `website/src/App.jsx` |
| PAGE0018 | `/terms` | Pending · `website/src/App.jsx` |

## PGTAP

| ID | Name or binding | Location |
|---|---|---|
| PGTAP0001 | `000_schema_smoke.test.sql` | Pending · `supabase/tests/000_schema_smoke.test.sql` |
| PGTAP0002 | `010_booking_gates.test.sql` | Pending · `supabase/tests/010_booking_gates.test.sql` |
| PGTAP0003 | `020_rls_isolation.test.sql` | Pending · `supabase/tests/020_rls_isolation.test.sql` |
| PGTAP0004 | `030_extra_slots.test.sql` | Pending · `supabase/tests/030_extra_slots.test.sql` |
| PGTAP0005 | `035_capacity_behaviour.test.sql` | Pending · `supabase/tests/035_capacity_behaviour.test.sql` |
| PGTAP0006 | `036_capacity_parity.test.sql` | Pending · `supabase/tests/036_capacity_parity.test.sql` |
| PGTAP0007 | `040_booking_lifecycle_timestamps.test.sql` | Pending · `supabase/tests/040_booking_lifecycle_timestamps.test.sql` |
| PGTAP0008 | `050_booking_denials.test.sql` | Pending · `supabase/tests/050_booking_denials.test.sql` |
| PGTAP0009 | `060_retention.test.sql` | Pending · `supabase/tests/060_retention.test.sql` |
| PGTAP0010 | `070_booking_funnel.test.sql` | Pending · `supabase/tests/070_booking_funnel.test.sql` |
| PGTAP0011 | `080_payment_paid_at.test.sql` | Pending · `supabase/tests/080_payment_paid_at.test.sql` |
| PGTAP0012 | `090_booking_completion_insert.test.sql` | Pending · `supabase/tests/090_booking_completion_insert.test.sql` |
| PGTAP0013 | `100_customer_write_permissions.test.sql` | Pending · `supabase/tests/100_customer_write_permissions.test.sql` |
| PGTAP0014 | `110_customer_cancellation.test.sql` | Pending · `supabase/tests/110_customer_cancellation.test.sql` |
| PGTAP0015 | `115_customer_cancellation_concurrency.test.sql` | Pending · `supabase/tests/115_customer_cancellation_concurrency.test.sql` |
| PGTAP0016 | `117_customer_reschedule.test.sql` | Pending · `supabase/tests/117_customer_reschedule.test.sql` |
| PGTAP0017 | `120_trusted_contact_lock.test.sql` | Pending · `supabase/tests/120_trusted_contact_lock.test.sql` |
| PGTAP0018 | `125_merge_humans_opt_outs.test.sql` | Pending · `supabase/tests/125_merge_humans_opt_outs.test.sql` |
| PGTAP0019 | `130_human_booking_rules_permissions.test.sql` | Pending · `supabase/tests/130_human_booking_rules_permissions.test.sql` |
| PGTAP0020 | `132_ai_whatsapp_controls.test.sql` | Pending · `supabase/tests/132_ai_whatsapp_controls.test.sql` |
| PGTAP0021 | `135_humans_directory_visibility.test.sql` | Pending · `supabase/tests/135_humans_directory_visibility.test.sql` |
| PGTAP0022 | `140_booking_visit_foundation.test.sql` | Pending · `supabase/tests/140_booking_visit_foundation.test.sql` |
| PGTAP0023 | `140_whatsapp_atomic_reschedule.test.sql` | Pending · `supabase/tests/140_whatsapp_atomic_reschedule.test.sql` |
| PGTAP0024 | `145_booking_policy_rules.test.sql` | Pending · `supabase/tests/145_booking_policy_rules.test.sql` |
| PGTAP0025 | `145_whatsapp_reschedule_notifications.test.sql` | Pending · `supabase/tests/145_whatsapp_reschedule_notifications.test.sql` |
| PGTAP0026 | `150_visit_deposits_incidents_credits.test.sql` | Pending · `supabase/tests/150_visit_deposits_incidents_credits.test.sql` |
| PGTAP0027 | `155_customer_visit_commands.test.sql` | Pending · `supabase/tests/155_customer_visit_commands.test.sql` |
| PGTAP0028 | `160_staff_visit_policy_commands.test.sql` | Pending · `supabase/tests/160_staff_visit_policy_commands.test.sql` |
| PGTAP0029 | `165_visit_policy_events.test.sql` | Pending · `supabase/tests/165_visit_policy_events.test.sql` |
| PGTAP0030 | `168_refund_calendar_coverage.test.sql` | Pending · `supabase/tests/168_refund_calendar_coverage.test.sql` |
| PGTAP0031 | `170_staff_visit_write_commands.test.sql` | Pending · `supabase/tests/170_staff_visit_write_commands.test.sql` |
| PGTAP0032 | `172_booking_policy_projections.test.sql` | Pending · `supabase/tests/172_booking_policy_projections.test.sql` |
| PGTAP0033 | `173_staff_booking_policy_projections.test.sql` | Pending · `supabase/tests/173_staff_booking_policy_projections.test.sql` |
| PGTAP0034 | `175_customer_override_reschedule_approval.test.sql` | Pending · `supabase/tests/175_customer_override_reschedule_approval.test.sql` |
| PGTAP0035 | `177_closure_integrity.test.sql` | Pending · `supabase/tests/177_closure_integrity.test.sql` |
| PGTAP0036 | `178_closure_legacy_task_repair.test.sql` | Pending · `supabase/tests/178_closure_legacy_task_repair.test.sql` |
| PGTAP0037 | `179_trigger_function_grants.test.sql` | Pending · `supabase/tests/179_trigger_function_grants.test.sql` |
| PGTAP0038 | `180_public_read_rpcs.test.sql` | Pending · `supabase/tests/180_public_read_rpcs.test.sql` |
| PGTAP0039 | `181_staff_reminder_confirmation.test.sql` | Pending · `supabase/tests/181_staff_reminder_confirmation.test.sql` |
| PGTAP0040 | `182_gate_reason_codes.test.sql` | Pending · `supabase/tests/182_gate_reason_codes.test.sql` |
| PGTAP0041 | `183_link_pending_signup.test.sql` | Pending · `supabase/tests/183_link_pending_signup.test.sql` |
| PGTAP0042 | `184_signup_claims_existing_customer.test.sql` | Pending · `supabase/tests/184_signup_claims_existing_customer.test.sql` |
| PGTAP0043 | `220_holiday_notices.test.sql` | Pending · `supabase/tests/220_holiday_notices.test.sql` |
| PGTAP0044 | `221_change_deadline_preview.test.sql` | Pending · `supabase/tests/221_change_deadline_preview.test.sql` |
| PGTAP0045 | `222_telemetry_retention.test.sql` | Pending · `supabase/tests/222_telemetry_retention.test.sql` |
| PGTAP0046 | `223_slack_alerts.test.sql` | Pending · `supabase/tests/223_slack_alerts.test.sql` |
| PGTAP0047 | `224_outbound_trigger_guards.test.sql` | Pending · `supabase/tests/224_outbound_trigger_guards.test.sql` |
| PGTAP0048 | `225_canonical_status_migration.test.sql` | Pending · `supabase/tests/225_canonical_status_migration.test.sql` |
| PGTAP0049 | `226_reconfirmed_from_confirmation.test.sql` | Pending · `supabase/tests/226_reconfirmed_from_confirmation.test.sql` |
| PGTAP0050 | `227_no_show_is_not_an_uncancel.test.sql` | Pending · `supabase/tests/227_no_show_is_not_an_uncancel.test.sql` |
| PGTAP0051 | `228_contract_migration_against_real_rows.test.sql` | Pending · `supabase/tests/228_contract_migration_against_real_rows.test.sql` |
| PGTAP0052 | `229_day_settings_closures.test.sql` | Pending · `supabase/tests/229_day_settings_closures.test.sql` |
| PGTAP0053 | `230_booking_payment_history.test.sql` | Pending · `supabase/tests/230_booking_payment_history.test.sql` |
| PGTAP0054 | `231_closed_day_guard_no_show_revival.test.sql` | Pending · `supabase/tests/231_closed_day_guard_no_show_revival.test.sql` |
| PGTAP0055 | `232_internal_capacity_helpers_locked.test.sql` | Pending · `supabase/tests/232_internal_capacity_helpers_locked.test.sql` |
| PGTAP0056 | `235_late_cancellation_history.test.sql` | Pending · `supabase/tests/235_late_cancellation_history.test.sql` |
| PGTAP0057 | `236_whatsapp_agent_state_revision.test.sql` | Pending · `supabase/tests/236_whatsapp_agent_state_revision.test.sql` |
| PGTAP0058 | `237_humans_prod_shape.test.sql` | Pending · `supabase/tests/237_humans_prod_shape.test.sql` |
| PGTAP0059 | `238_whatsapp_follow_up_todo.test.sql` | Pending · `supabase/tests/238_whatsapp_follow_up_todo.test.sql` |
| PGTAP0060 | `239_dog_size_check_todo.test.sql` | Pending · `supabase/tests/239_dog_size_check_todo.test.sql` |
| PGTAP0061 | `240_dog_size_check_race.test.sql` | Pending · `supabase/tests/240_dog_size_check_race.test.sql` |
| PGTAP0062 | `241_dog_size_check_refresh_race.test.sql` | Pending · `supabase/tests/241_dog_size_check_refresh_race.test.sql` |
| PGTAP0063 | `242_notification_log_meta_failed_reconciliation.test.sql` | Pending · `supabase/tests/242_notification_log_meta_failed_reconciliation.test.sql` |
| PGTAP0064 | `243_cancelled_sms_fallback.test.sql` | Pending · `supabase/tests/243_cancelled_sms_fallback.test.sql` |
| PGTAP0065 | `244_whatsapp_number_opt_out.test.sql` | Pending · `supabase/tests/244_whatsapp_number_opt_out.test.sql` |
| PGTAP0066 | `245_whatsapp_opt_out_ack_race.test.sql` | Pending · `supabase/tests/245_whatsapp_opt_out_ack_race.test.sql` |
| PGTAP0067 | `246_whatsapp_opt_out_number_race.test.sql` | Pending · `supabase/tests/246_whatsapp_opt_out_number_race.test.sql` |
| PGTAP0068 | `247_whatsapp_merge_stop_provenance.test.sql` | Pending · `supabase/tests/247_whatsapp_merge_stop_provenance.test.sql` |
| PGTAP0069 | `248_whatsapp_link_untick_guard.test.sql` | Pending · `supabase/tests/248_whatsapp_link_untick_guard.test.sql` |
| PGTAP0070 | `249_whatsapp_stop_applications.test.sql` | Pending · `supabase/tests/249_whatsapp_stop_applications.test.sql` |
| PGTAP0071 | `250_whatsapp_stop_ack_guards.test.sql` | Pending · `supabase/tests/250_whatsapp_stop_ack_guards.test.sql` |
| PGTAP0072 | `251_customer_booking_refusal_codes.test.sql` | Pending · `supabase/tests/251_customer_booking_refusal_codes.test.sql` |
| PGTAP0073 | `252_availability_rpc_matches_trigger.test.sql` | Pending · `supabase/tests/252_availability_rpc_matches_trigger.test.sql` |
| PGTAP0074 | `253_availability_ignores_kill_switch.test.sql` | Pending · `supabase/tests/253_availability_ignores_kill_switch.test.sql` |
| PGTAP0075 | `254_large_dog_availability_matches_trigger.test.sql` | Pending · `supabase/tests/254_large_dog_availability_matches_trigger.test.sql` |
| PGTAP0076 | `255_status_vocabulary_stragglers.test.sql` | Pending · `supabase/tests/255_status_vocabulary_stragglers.test.sql` |
| PGTAP0077 | `256_pipeline_health_counts.test.sql` | Pending · `supabase/tests/256_pipeline_health_counts.test.sql` |
| PGTAP0078 | `257_booking_confirmation_completes_conversation.test.sql` | Pending · `supabase/tests/257_booking_confirmation_completes_conversation.test.sql` |
| PGTAP0079 | `258_drop_large_dog_slots.test.sql` | Pending · `supabase/tests/258_drop_large_dog_slots.test.sql` |
| PGTAP0080 | `259_notification_log_reconcile_meta_delivery.test.sql` | Pending · `supabase/tests/259_notification_log_reconcile_meta_delivery.test.sql` |
| PGTAP0081 | `260_drop_enforce_capacity.test.sql` | Pending · `supabase/tests/260_drop_enforce_capacity.test.sql` |
| PGTAP0082 | `261_portal_switches_read_typed_settings.test.sql` | Pending · `supabase/tests/261_portal_switches_read_typed_settings.test.sql` |
| PGTAP0083 | `262_signup_unknown_dog_age.test.sql` | Pending · `supabase/tests/262_signup_unknown_dog_age.test.sql` |
| PGTAP0084 | `263_customer_dog_photos.test.sql` | Pending · `supabase/tests/263_customer_dog_photos.test.sql` |
| PGTAP0085 | `264_customer_trusted_contacts.test.sql` | Pending · `supabase/tests/264_customer_trusted_contacts.test.sql` |
| PGTAP0086 | `265_staff_upload_dog_photos.test.sql` | Pending · `supabase/tests/265_staff_upload_dog_photos.test.sql` |
| PGTAP0087 | `266_app_messaging.test.sql` | Pending · `supabase/tests/266_app_messaging.test.sql` |
| PGTAP0088 | `266_device_tokens_rls.test.sql` | Pending · `supabase/tests/266_device_tokens_rls.test.sql` |
| PGTAP0089 | `266_no_show_sets_deposit_required.test.sql` | Pending · `supabase/tests/266_no_show_sets_deposit_required.test.sql` |
| PGTAP0090 | `266_square_deposit_payments.test.sql` | Pending · `supabase/tests/266_square_deposit_payments.test.sql` |
| PGTAP0091 | `267_same_day_cancellation_is_no_show.test.sql` | Pending · `supabase/tests/267_same_day_cancellation_is_no_show.test.sql` |
| PGTAP0092 | `268_staff_collection_notice_claims.test.sql` | Pending · `supabase/tests/268_staff_collection_notice_claims.test.sql` |
| PGTAP0093 | `269_staff_booking_revision.test.sql` | Pending · `supabase/tests/269_staff_booking_revision.test.sql` |
| PGTAP0094 | `270_reconfirmed_cancel_reschedule.test.sql` | Pending · `supabase/tests/270_reconfirmed_cancel_reschedule.test.sql` |
| PGTAP0095 | `271_merge_humans_visits_and_app_conversations.test.sql` | Pending · `supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql` |
| PGTAP0096 | `272_no_show_window_through_london_today.test.sql` | Pending · `supabase/tests/272_no_show_window_through_london_today.test.sql` |
| PGTAP0097 | `272_table_privilege_removal.test.sql` | Pending · `supabase/tests/272_table_privilege_removal.test.sql` |
| PGTAP0098 | `273_gated_function_authorisation.test.sql` | Pending · `supabase/tests/273_gated_function_authorisation.test.sql` |
| PGTAP0099 | `274_apply_whatsapp_booking_action_callers.test.sql` | Pending · `supabase/tests/274_apply_whatsapp_booking_action_callers.test.sql` |
| PGTAP0100 | `275_cross_breed_signup.test.sql` | Pending · `supabase/tests/275_cross_breed_signup.test.sql` |
| PGTAP0101 | `275_ios_customer_confirm_payment_reschedule.test.sql` | Pending · `supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql` |
| PGTAP0102 | `276_ios_confirm_visit_and_approval_dates.test.sql` | Pending · `supabase/tests/276_ios_confirm_visit_and_approval_dates.test.sql` |
| PGTAP0103 | `277_ios_confirm_reschedule_lock_order.test.sql` | Pending · `supabase/tests/277_ios_confirm_reschedule_lock_order.test.sql` |
| PGTAP0104 | `278_cancelled_sibling_guard_joins_only.test.sql` | Pending · `supabase/tests/278_cancelled_sibling_guard_joins_only.test.sql` |
| PGTAP0105 | `279_staff_booking_group_conversation_link.test.sql` | Pending · `supabase/tests/279_staff_booking_group_conversation_link.test.sql` |
| PGTAP0106 | `280_merge_humans_pending_reschedule_request.test.sql` | Pending · `supabase/tests/280_merge_humans_pending_reschedule_request.test.sql` |
| PGTAP0107 | `281_merge_humans_financial_child_preflight.test.sql` | Pending · `supabase/tests/281_merge_humans_financial_child_preflight.test.sql` |
| PGTAP0108 | `282_staff_reschedule_notification_intents.test.sql` | Pending · `supabase/tests/282_staff_reschedule_notification_intents.test.sql` |
| PGTAP0109 | `283_staff_reschedule_undo_concurrency.test.sql` | Pending · `supabase/tests/283_staff_reschedule_undo_concurrency.test.sql` |
| PGTAP0110 | `284_cancellation_retry_claims.test.sql` | Pending · `supabase/tests/284_cancellation_retry_claims.test.sql` |
| PGTAP0111 | `285_customer_app_booking_switch.test.sql` | Pending · `supabase/tests/285_customer_app_booking_switch.test.sql` |
| PGTAP0112 | `286_telemetry_rpc_hardening.test.sql` | Pending · `supabase/tests/286_telemetry_rpc_hardening.test.sql` |
| PGTAP0113 | `287_emergency_rebooking_lifecycle.test.sql` | Pending · `supabase/tests/287_emergency_rebooking_lifecycle.test.sql` |
| PGTAP0114 | `288_emergency_rebooking_reservations.test.sql` | Pending · `supabase/tests/288_emergency_rebooking_reservations.test.sql` |
| PGTAP0115 | `289_emergency_rebooking_auto_release_and_messaging.test.sql` | Pending · `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql` |
| PGTAP0116 | `290_emergency_rebooking_release_recloses_opened_days.test.sql` | Pending · `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql` |
| PGTAP0117 | `291_emergency_rebooking_invitation_delivery.test.sql` | Pending · `supabase/tests/291_emergency_rebooking_invitation_delivery.test.sql` |
| PGTAP0118 | `292_customer_waitlist.test.sql` | Pending · `supabase/tests/292_customer_waitlist.test.sql` |
| PGTAP0119 | `293_staff_dog_care.test.sql` | Pending · `supabase/tests/293_staff_dog_care.test.sql` |
| PGTAP0120 | `294_mcp_oauth_isolation.test.sql` | Pending · `supabase/tests/294_mcp_oauth_isolation.test.sql` |
| PGTAP0121 | `294_square_terminal_checkouts.test.sql` | Pending · `supabase/tests/294_square_terminal_checkouts.test.sql` |
| PGTAP0122 | `295_square_terminal_settlement_guard.test.sql` | Pending · `supabase/tests/295_square_terminal_settlement_guard.test.sql` |
| PGTAP0123 | `296_square_terminal_payment_hold.test.sql` | Pending · `supabase/tests/296_square_terminal_payment_hold.test.sql` |
| PGTAP0124 | `297_mcp_oauth_default_deny.test.sql` | Pending · `supabase/tests/297_mcp_oauth_default_deny.test.sql` |

## POLICY

| ID | Name or binding | Location |
|---|---|---|
| POLICY0001 | `public.app_conversations / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0002 | `public.app_messages / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0003 | `public.app_settings / service_role only` | Pending · `supabase/migrations/20260518160000_supabase_advisor_fixes.sql` |
| POLICY0004 | `public.booking_capacity_audit / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0005 | `public.booking_capacity_audit / staff can read audit` | Pending · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql` |
| POLICY0006 | `public.booking_change_requests / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0007 | `public.booking_denials / booking_denials_staff_read` | Pending · `supabase/migrations/20260702181000_booking_denials.sql` |
| POLICY0008 | `public.booking_denials / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0009 | `public.booking_events / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0010 | `public.booking_events / staff_select_booking_events` | Pending · `supabase/migrations/20260520250000_booking_events.sql` |
| POLICY0011 | `public.booking_funnel_events / booking_funnel_staff_read` | Pending · `supabase/migrations/20260704120000_booking_funnel_events.sql` |
| POLICY0012 | `public.booking_funnel_events / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0013 | `public.booking_payment_history / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0014 | `public.booking_payment_history / staff_read_payment_history` | Pending · `supabase/migrations/20260927160000_booking_payment_history.sql` |
| POLICY0015 | `public.booking_policy_incidents / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0016 | `public.booking_visits / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0017 | `public.bookings / customer_select_own_bookings` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0018 | `public.bookings / mcp_oauth_require_grant_select` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0019 | `public.bookings / staff_delete_bookings` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| POLICY0020 | `public.bookings / staff_insert_bookings` | Pending · `supabase/migrations/20260603140100_lock_customer_booking_inserts.sql` |
| POLICY0021 | `public.bookings / staff_select_bookings` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0022 | `public.bookings / staff_update_bookings` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| POLICY0023 | `public.calendar_feed_tokens / manage_own_feed_tokens` | Pending · `supabase/migrations/20260602090000_fix_calendar_feed_token_type_escalation.sql` |
| POLICY0024 | `public.calendar_feed_tokens / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0025 | `public.customer_phone_lookup_attempts / service_role only` | Pending · `supabase/migrations/20260518160000_supabase_advisor_fixes.sql` |
| POLICY0026 | `public.customer_trusted_contacts / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0027 | `public.dashboard_summary_cache / service_role only` | Pending · `supabase/migrations/20260520230000_dashboard_summary_cache.sql` |
| POLICY0028 | `public.data_access_log / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0029 | `public.data_access_log / owner_select_data_access_log` | Pending · `supabase/migrations/20260413140454_security_hardening.sql` |
| POLICY0030 | `public.data_access_log / staff_insert_data_access_log` | Pending · `supabase/migrations/20260413140454_security_hardening.sql` |
| POLICY0031 | `public.day_settings / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0032 | `public.day_settings / staff_delete_day_settings` | Pending · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql` |
| POLICY0033 | `public.day_settings / staff_insert_day_settings` | Pending · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql` |
| POLICY0034 | `public.day_settings / staff_select_day_settings` | Pending · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql` |
| POLICY0035 | `public.day_settings / staff_update_day_settings` | Pending · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql` |
| POLICY0036 | `public.deposit_payments / deposit_payments_select` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| POLICY0037 | `public.deposit_payments / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0038 | `public.device_tokens / device_tokens_delete_own` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| POLICY0039 | `public.device_tokens / device_tokens_insert_own` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| POLICY0040 | `public.device_tokens / device_tokens_select_own` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| POLICY0041 | `public.device_tokens / device_tokens_update_own` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| POLICY0042 | `public.device_tokens / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0043 | `public.dogs / customer_select_own_dogs` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0044 | `public.dogs / mcp_oauth_require_grant_select` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0045 | `public.dogs / staff_delete_dogs` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0046 | `public.dogs / staff_insert_dogs` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| POLICY0047 | `public.dogs / staff_select_dogs` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0048 | `public.dogs / staff_update_dogs` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0049 | `public.emergency_closure_events / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0050 | `public.emergency_closure_events / staff_select_emergency_closure_events` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| POLICY0051 | `public.emergency_closure_reservations / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0052 | `public.emergency_closure_reservations / staff_select_emergency_closure_reservations` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| POLICY0053 | `public.emergency_closure_visits / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0054 | `public.emergency_closure_visits / staff_select_emergency_closure_visits` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| POLICY0055 | `public.emergency_closures / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0056 | `public.emergency_closures / staff_select_emergency_closures` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| POLICY0057 | `public.groom_photos / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0058 | `public.groom_photos / staff_delete_groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| POLICY0059 | `public.groom_photos / staff_insert_groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| POLICY0060 | `public.groom_photos / staff_select_groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| POLICY0061 | `public.groom_photos / staff_update_groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| POLICY0062 | `public.human_trusted_contacts / customer_select_own_trusted_contacts` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0063 | `public.human_trusted_contacts / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0064 | `public.human_trusted_contacts / staff_all_trusted_contacts` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0065 | `public.humans / customer_select_own_human` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0066 | `public.humans / mcp_oauth_require_grant_select` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0067 | `public.humans / staff_delete_humans` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0068 | `public.humans / staff_insert_humans` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0069 | `public.humans / staff_select_humans` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0070 | `public.humans / staff_update_humans` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| POLICY0071 | `public.notification_dismissals / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0072 | `public.notification_dismissals / staff can select notification dismissals` | Pending · `supabase/migrations/20260624120000_notification_dismissals.sql` |
| POLICY0073 | `public.notification_log / customer_select_own_notifications` | Pending · `supabase/migrations/20260413140454_security_hardening.sql` |
| POLICY0074 | `public.notification_log / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0075 | `public.notification_log / staff_select_notification_log` | Pending · `supabase/migrations/20260403160647_notification_log.sql` |
| POLICY0076 | `public.retention_marks / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0077 | `public.retention_marks / retention_marks_staff_all` | Pending · `supabase/migrations/20260702182000_retention_marks.sql` |
| POLICY0078 | `public.salon_config / customer_select_salon_config` | Pending · `supabase/migrations/20260401142945_phase2_booking.sql` |
| POLICY0079 | `public.salon_config / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0080 | `public.salon_config / owner_delete_salon_config` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0081 | `public.salon_config / owner_insert_salon_config` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0082 | `public.salon_config / owner_update_salon_config` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0083 | `public.salon_config / staff_select_salon_config` | Pending · `supabase/migrations/20260330095231_rls_policies.sql` |
| POLICY0084 | `public.salon_todos / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0085 | `public.salon_todos / staff_delete_salon_todos` | Pending · `supabase/migrations/20260422073008_secure_salon_todos.sql` |
| POLICY0086 | `public.salon_todos / staff_insert_salon_todos` | Pending · `supabase/migrations/20260422073008_secure_salon_todos.sql` |
| POLICY0087 | `public.salon_todos / staff_select_salon_todos` | Pending · `supabase/migrations/20260422073008_secure_salon_todos.sql` |
| POLICY0088 | `public.salon_todos / staff_update_salon_todos` | Pending · `supabase/migrations/20260422073008_secure_salon_todos.sql` |
| POLICY0089 | `public.signup_dog_photos / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0090 | `public.signup_dog_photos / staff_read_signup_dog_photos` | Pending · `supabase/migrations/20261206154954_cross_breed_signup.sql` |
| POLICY0091 | `public.slack_alerts / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0092 | `public.slack_alerts / staff_select_slack_alerts` | Pending · `supabase/migrations/20260915120000_slack_alerts_ledger.sql` |
| POLICY0093 | `public.square_terminal_checkouts / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0094 | `public.square_terminal_checkouts / staff_read_terminal_checkouts` | Pending · `supabase/migrations/20261218120000_square_terminal_checkouts.sql` |
| POLICY0095 | `public.staff_alert_prefs / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0096 | `public.staff_alert_prefs / staff_delete_own_alert_prefs` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| POLICY0097 | `public.staff_alert_prefs / staff_insert_own_alert_prefs` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| POLICY0098 | `public.staff_alert_prefs / staff_select_own_alert_prefs` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| POLICY0099 | `public.staff_alert_prefs / staff_update_own_alert_prefs` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| POLICY0100 | `public.staff_dog_care / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0101 | `public.staff_dog_care / staff_approve_care` | Pending · `supabase/migrations/20261216220000_staff_dog_care.sql` |
| POLICY0102 | `public.staff_dog_care / staff_read_care` | Pending · `supabase/migrations/20261216220000_staff_dog_care.sql` |
| POLICY0103 | `public.staff_dog_care / staff_remove_care` | Pending · `supabase/migrations/20261216220000_staff_dog_care.sql` |
| POLICY0104 | `public.staff_profiles / combined_update_staff_profiles` | Pending · `supabase/migrations/20260422081058_performance_advisors.sql` |
| POLICY0105 | `public.staff_profiles / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0106 | `public.staff_profiles / owners can update any profile` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0107 | `public.staff_profiles / staff can view all profiles` | Pending · `supabase/migrations/20260413140454_security_hardening.sql` |
| POLICY0108 | `public.staff_profiles / users can update own profile` | Pending · `supabase/migrations/20260407212201_indexes_and_functions.sql` |
| POLICY0109 | `public.staff_push_subscriptions / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0110 | `public.staff_push_subscriptions / staff_delete_own_push_subscriptions` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| POLICY0111 | `public.staff_push_subscriptions / staff_insert_own_push_subscriptions` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| POLICY0112 | `public.staff_push_subscriptions / staff_select_own_push_subscriptions` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| POLICY0113 | `public.staff_push_subscriptions / staff_update_own_push_subscriptions` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| POLICY0114 | `public.waitlist_entries / combined_delete_waitlist_entries` | Pending · `supabase/migrations/20260603150000_waitlist_combined_policies.sql` |
| POLICY0115 | `public.waitlist_entries / combined_insert_waitlist_entries` | Pending · `supabase/migrations/20260603150000_waitlist_combined_policies.sql` |
| POLICY0116 | `public.waitlist_entries / combined_select_waitlist_entries` | Pending · `supabase/migrations/20260603150000_waitlist_combined_policies.sql` |
| POLICY0117 | `public.waitlist_entries / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| POLICY0118 | `public.waitlist_entries / waitlist_edit_preference` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| POLICY0119 | `public.whatsapp_ai_action_audit / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0120 | `public.whatsapp_ai_action_audit / staff_select_ai_action_audit` | Pending · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql` |
| POLICY0121 | `public.whatsapp_booking_actions / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0122 | `public.whatsapp_booking_actions / staff_select_whatsapp_booking_actions` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0123 | `public.whatsapp_booking_actions / staff_update_whatsapp_booking_actions` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0124 | `public.whatsapp_conversations / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0125 | `public.whatsapp_conversations / staff_select_whatsapp_conversations` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0126 | `public.whatsapp_conversations / staff_update_whatsapp_conversations` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0127 | `public.whatsapp_drafts / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0128 | `public.whatsapp_drafts / staff_select_whatsapp_drafts` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0129 | `public.whatsapp_drafts / staff_update_whatsapp_drafts` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0130 | `public.whatsapp_events / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0131 | `public.whatsapp_events / staff_select_whatsapp_events` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0132 | `public.whatsapp_flow_sessions / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0133 | `public.whatsapp_flow_sessions / staff read flow sessions` | Pending · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql` |
| POLICY0134 | `public.whatsapp_manage_sessions / whatsapp_manage_sessions_service_role_only` | Pending · `supabase/migrations/20260710130000_security_advisor_hardening.sql` |
| POLICY0135 | `public.whatsapp_messages / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0136 | `public.whatsapp_messages / staff_select_whatsapp_messages` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0137 | `public.whatsapp_templates / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0138 | `public.whatsapp_templates / owner_update_whatsapp_templates` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0139 | `public.whatsapp_templates / staff_select_whatsapp_templates` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| POLICY0140 | `storage.objects / mcp_oauth_block_unrelated` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| POLICY0141 | `storage.objects / staff_delete_groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| POLICY0142 | `storage.objects / staff_read_groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| POLICY0143 | `storage.objects / staff_upload_groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |

## PROMPT

| ID | Name or binding | Location |
|---|---|---|
| PROMPT0001 | `prompts/README.md` | Pending · `prompts/README.md` |
| PROMPT0002 | `prompts/agents/implementation-agent.md` | Pending · `prompts/agents/implementation-agent.md` |
| PROMPT0003 | `prompts/agents/review-agent.md` | Pending · `prompts/agents/review-agent.md` |
| PROMPT0004 | `prompts/archive/README.md` | Pending · `prompts/archive/README.md` |
| PROMPT0005 | `prompts/development/plan-audit.md` | Pending · `prompts/development/plan-audit.md` |
| PROMPT0006 | `prompts/evals/2026-10-01-whatsapp-grounded-replies.md` | Pending · `prompts/evals/2026-10-01-whatsapp-grounded-replies.md` |
| PROMPT0007 | `prompts/evals/2026-10-01-whatsapp-review-drafts.md` | Pending · `prompts/evals/2026-10-01-whatsapp-review-drafts.md` |
| PROMPT0008 | `prompts/evals/2026-10-07-whatsapp-portal-trouble.md` | Pending · `prompts/evals/2026-10-07-whatsapp-portal-trouble.md` |
| PROMPT0009 | `prompts/evals/codex-workflows.md` | Pending · `prompts/evals/codex-workflows.md` |
| PROMPT0010 | `prompts/evals/runtime-prompt-evaluation.md` | Pending · `prompts/evals/runtime-prompt-evaluation.md` |
| PROMPT0011 | `prompts/operations/release-verification.md` | Pending · `prompts/operations/release-verification.md` |
| PROMPT0012 | `prompts/product/runtime-prompt-inventory.md` | Pending · `prompts/product/runtime-prompt-inventory.md` |

## REALTIME

| ID | Name or binding | Location |
|---|---|---|
| REALTIME0001 | `app_conversations` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| REALTIME0002 | `app_messages` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| REALTIME0003 | `booking_events` | Pending · `supabase/migrations/20260601031624_realtime_publication_dashboard_tables.sql` |
| REALTIME0004 | `notification_dismissals` | Pending · `supabase/migrations/20260624120000_notification_dismissals.sql` |
| REALTIME0005 | `notification_log` | Pending · `supabase/migrations/20260601031624_realtime_publication_dashboard_tables.sql` |
| REALTIME0006 | `salon_todos` | Pending · `supabase/migrations/20260422013402_create_salon_todos_table.sql` |
| REALTIME0007 | `waitlist_entries` | Pending · `supabase/migrations/20260601031624_realtime_publication_dashboard_tables.sql` |
| REALTIME0008 | `whatsapp_booking_actions` | Pending · `supabase/migrations/20260513000000_whatsapp_booking_actions_realtime.sql` |
| REALTIME0009 | `whatsapp_conversations` | Pending · `supabase/migrations/20260427142614_whatsapp_realtime_publication.sql` |
| REALTIME0010 | `whatsapp_drafts` | Pending · `supabase/migrations/20260427142614_whatsapp_realtime_publication.sql` |
| REALTIME0011 | `whatsapp_messages` | Pending · `supabase/migrations/20260427142614_whatsapp_realtime_publication.sql` |

## ROUTE

| ID | Name or binding | Location |
|---|---|---|
| ROUTE0001 | `/book` | Pending · `src/routing/entrypoints.ts` |
| ROUTE0002 | `/book/*` | Pending · `src/CustomerApp.jsx` |
| ROUTE0003 | `/book/new` | Pending · `src/CustomerApp.jsx` |
| ROUTE0004 | `/book/rebook` | Pending · `src/CustomerApp.jsx` |
| ROUTE0005 | `/book/rebook/:token` | Pending · `src/CustomerApp.jsx` |
| ROUTE0006 | `/reset-password` | Pending · `src/routing/entrypoints.ts` |
| ROUTE0007 | `/staff` | Pending · `src/routing/entrypoints.ts` |
| ROUTE0008 | `/staff/` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0009 | `/staff/*` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0010 | `/staff/dev/booking-wizard-shell-preview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0011 | `/staff/dev/compose-preview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0012 | `/staff/dev/customer-dashboard-cards-preview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0013 | `/staff/dev/new-client` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0014 | `/staff/dev/right-rail-preview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0015 | `/staff/dogs` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0016 | `/staff/dogs/:id` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0017 | `/staff/humans` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0018 | `/staff/humans/:id` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0019 | `/staff/inbox` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0020 | `/staff/needs-attention` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0021 | `/staff/reports` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0022 | `/staff/reports/cash-up` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0023 | `/staff/reports/insights` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0024 | `/staff/settings/:section?` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0025 | `/staff/today` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0026 | `/staff/whatsapp` | Pending · `src/components/layout/StaffRoutes.jsx` |
| ROUTE0027 | `/stafflogin` | Pending · `src/routing/entrypoints.ts` |

## ROUTING

| ID | Name or binding | Location |
|---|---|---|
| ROUTING0001 | `redirects 1 /` | Pending · `vercel.json` |
| ROUTING0002 | `redirects 10 /f-a-qs/` | Pending · `vercel.json` |
| ROUTING0003 | `redirects 11 /raw-food` | Pending · `vercel.json` |
| ROUTING0004 | `redirects 12 /raw-food/` | Pending · `vercel.json` |
| ROUTING0005 | `redirects 13 /services/` | Pending · `vercel.json` |
| ROUTING0006 | `redirects 14 /approach/` | Pending · `vercel.json` |
| ROUTING0007 | `redirects 15 /faq/` | Pending · `vercel.json` |
| ROUTING0008 | `redirects 16 /houndsly/` | Pending · `vercel.json` |
| ROUTING0009 | `redirects 17 /privacy-policy` | Pending · `vercel.json` |
| ROUTING0010 | `redirects 18 /privacy-policy/` | Pending · `vercel.json` |
| ROUTING0011 | `redirects 19 /privacy/` | Pending · `vercel.json` |
| ROUTING0012 | `redirects 2 /:path*` | Pending · `vercel.json` |
| ROUTING0013 | `redirects 20 /terms/` | Pending · `vercel.json` |
| ROUTING0014 | `redirects 21 /support/` | Pending · `vercel.json` |
| ROUTING0015 | `redirects 22 /matted-coat-policy/` | Pending · `vercel.json` |
| ROUTING0016 | `redirects 23 /community/` | Pending · `vercel.json` |
| ROUTING0017 | `redirects 24 /nervous-anxious-dog-grooming/` | Pending · `vercel.json` |
| ROUTING0018 | `redirects 25 /senior-blind-deaf-dog-grooming/` | Pending · `vercel.json` |
| ROUTING0019 | `redirects 26 /doodle-grooming-matted-coats/` | Pending · `vercel.json` |
| ROUTING0020 | `redirects 27 /dog-de-shedding-ashton-under-lyne/` | Pending · `vercel.json` |
| ROUTING0021 | `redirects 28 /sensitive-skin-dog-grooming-natural-shampoo/` | Pending · `vercel.json` |
| ROUTING0022 | `redirects 29 /independent-dog-groomer-vs-chain/` | Pending · `vercel.json` |
| ROUTING0023 | `redirects 3 /home` | Pending · `vercel.json` |
| ROUTING0024 | `redirects 30 /customer/book` | Pending · `vercel.json` |
| ROUTING0025 | `redirects 31 /customer` | Pending · `vercel.json` |
| ROUTING0026 | `redirects 32 /customer/:path*` | Pending · `vercel.json` |
| ROUTING0027 | `redirects 33 /stafflogin` | Pending · `vercel.json` |
| ROUTING0028 | `redirects 34 /today` | Pending · `vercel.json` |
| ROUTING0029 | `redirects 35 /today/:path*` | Pending · `vercel.json` |
| ROUTING0030 | `redirects 36 /dogs` | Pending · `vercel.json` |
| ROUTING0031 | `redirects 37 /dogs/:path*` | Pending · `vercel.json` |
| ROUTING0032 | `redirects 38 /humans` | Pending · `vercel.json` |
| ROUTING0033 | `redirects 39 /humans/:path*` | Pending · `vercel.json` |
| ROUTING0034 | `redirects 4 /home/` | Pending · `vercel.json` |
| ROUTING0035 | `redirects 40 /inbox` | Pending · `vercel.json` |
| ROUTING0036 | `redirects 41 /inbox/:path*` | Pending · `vercel.json` |
| ROUTING0037 | `redirects 42 /reports` | Pending · `vercel.json` |
| ROUTING0038 | `redirects 43 /reports/:path*` | Pending · `vercel.json` |
| ROUTING0039 | `redirects 44 /settings` | Pending · `vercel.json` |
| ROUTING0040 | `redirects 45 /settings/:path*` | Pending · `vercel.json` |
| ROUTING0041 | `redirects 46 /whatsapp` | Pending · `vercel.json` |
| ROUTING0042 | `redirects 47 /whatsapp/:path*` | Pending · `vercel.json` |
| ROUTING0043 | `redirects 48 /needs-attention` | Pending · `vercel.json` |
| ROUTING0044 | `redirects 49 /needs-attention/:path*` | Pending · `vercel.json` |
| ROUTING0045 | `redirects 5 /about` | Pending · `vercel.json` |
| ROUTING0046 | `redirects 50 /booking-workspace` | Pending · `vercel.json` |
| ROUTING0047 | `redirects 51 /booking-workspace/:path*` | Pending · `vercel.json` |
| ROUTING0048 | `redirects 52 /dev` | Pending · `vercel.json` |
| ROUTING0049 | `redirects 53 /dev/:path*` | Pending · `vercel.json` |
| ROUTING0050 | `redirects 6 /about/` | Pending · `vercel.json` |
| ROUTING0051 | `redirects 7 /contact-us` | Pending · `vercel.json` |
| ROUTING0052 | `redirects 8 /contact-us/` | Pending · `vercel.json` |
| ROUTING0053 | `redirects 9 /f-a-qs` | Pending · `vercel.json` |
| ROUTING0054 | `rewrites 1 /.well-known/oauth-protected-resource` | Pending · `vercel.json` |
| ROUTING0055 | `rewrites 10 /reset-password/` | Pending · `vercel.json` |
| ROUTING0056 | `rewrites 11 /services` | Pending · `vercel.json` |
| ROUTING0057 | `rewrites 12 /approach` | Pending · `vercel.json` |
| ROUTING0058 | `rewrites 13 /faq` | Pending · `vercel.json` |
| ROUTING0059 | `rewrites 14 /houndsly` | Pending · `vercel.json` |
| ROUTING0060 | `rewrites 15 /privacy` | Pending · `vercel.json` |
| ROUTING0061 | `rewrites 16 /terms` | Pending · `vercel.json` |
| ROUTING0062 | `rewrites 17 /support` | Pending · `vercel.json` |
| ROUTING0063 | `rewrites 18 /matted-coat-policy` | Pending · `vercel.json` |
| ROUTING0064 | `rewrites 19 /community` | Pending · `vercel.json` |
| ROUTING0065 | `rewrites 2 /.well-known/oauth-protected-resource/:path*` | Pending · `vercel.json` |
| ROUTING0066 | `rewrites 20 /nervous-anxious-dog-grooming` | Pending · `vercel.json` |
| ROUTING0067 | `rewrites 21 /senior-blind-deaf-dog-grooming` | Pending · `vercel.json` |
| ROUTING0068 | `rewrites 22 /doodle-grooming-matted-coats` | Pending · `vercel.json` |
| ROUTING0069 | `rewrites 23 /dog-de-shedding-ashton-under-lyne` | Pending · `vercel.json` |
| ROUTING0070 | `rewrites 24 /sensitive-skin-dog-grooming-natural-shampoo` | Pending · `vercel.json` |
| ROUTING0071 | `rewrites 25 /independent-dog-groomer-vs-chain` | Pending · `vercel.json` |
| ROUTING0072 | `rewrites 3 /oauth/consent` | Pending · `vercel.json` |
| ROUTING0073 | `rewrites 4 /book` | Pending · `vercel.json` |
| ROUTING0074 | `rewrites 5 /book/:path*` | Pending · `vercel.json` |
| ROUTING0075 | `rewrites 6 /staff` | Pending · `vercel.json` |
| ROUTING0076 | `rewrites 7 /staff/` | Pending · `vercel.json` |
| ROUTING0077 | `rewrites 8 /staff/:path*` | Pending · `vercel.json` |
| ROUTING0078 | `rewrites 9 /reset-password` | Pending · `vercel.json` |

## RPC

| ID | Name or binding | Location |
|---|---|---|
| RPC0001 | `public.activate_emergency_closure(jsonb)` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| RPC0002 | `public.active_slots()` | Pending · `supabase/migrations/20260331083432_capacity_trigger.sql` |
| RPC0003 | `public.active_slots_for(date)` | Pending · `supabase/migrations/20260702170000_extra_slots_bookable.sql` |
| RPC0004 | `public.apply_booking_visit_backfill_reconciliation(text,text,text,jsonb,text,uuid)` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0005 | `public.apply_square_deposit_on_booking_status()` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0006 | `public.apply_whatsapp_booking_action(uuid)` | Pending · `supabase/migrations/20261201230000_restrict_apply_whatsapp_booking_action_callers.sql` |
| RPC0007 | `public.apply_whatsapp_stop(uuid,text)` | Pending · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql` |
| RPC0008 | `public.approve_booking_visit(uuid,int,uuid,text)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0009 | `public.approve_customer_signup(uuid)` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| RPC0010 | `public.assert_booking_dog_not_pregnant(uuid)` | Pending · `supabase/migrations/20260826120000_gate_reason_codes.sql` |
| RPC0011 | `public.attach_carried_square_deposit_on_insert()` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0012 | `public.begin_square_deposit_refund(uuid)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0013 | `public.begin_square_terminal_checkout(uuid,int,text,uuid)` | Pending · `supabase/migrations/20261224100000_square_terminal_staff_check.sql` |
| RPC0014 | `public.booking_event_party(bookings)` | Pending · `supabase/migrations/20260520250000_booking_events.sql` |
| RPC0015 | `public.booking_occupies_seat(text)` | Pending · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql` |
| RPC0016 | `public.booking_payment_snapshot(public.bookings)` | Pending · `supabase/migrations/20260927160000_booking_payment_history.sql` |
| RPC0017 | `public.booking_policy_runtime()` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0018 | `public.booking_policy_runtime_at(timestamptz)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0019 | `public.booking_policy_runtime_status()` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0020 | `public.booking_refund_calendar_status()` | Pending · `supabase/migrations/20260726144003_refund_calendar_coverage_warnings.sql` |
| RPC0021 | `public.booking_visit_data_quality(uuid)` | Pending · `supabase/migrations/20260726144012_data_quality_local_only.sql` |
| RPC0022 | `public.booking_visit_malformed_children(uuid)` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| RPC0023 | `public.booking_visit_money_summary(uuid)` | Pending · `supabase/migrations/20260726144010_booking_visit_data_quality.sql` |
| RPC0024 | `public.booking_visit_reconciliation_snapshot(uuid[])` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0025 | `public.bump_booking_visit_row_revision()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0026 | `public.bump_conversation_unread()` | Pending · `supabase/migrations/20260424021708_whatsapp_unread_count_fix.sql` |
| RPC0027 | `public.bump_whatsapp_agent_state_revision()` | Pending · `supabase/migrations/20261002140000_whatsapp_agent_state_revision.sql` |
| RPC0028 | `public.cancel_customer_booking(uuid,text)` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| RPC0029 | `public.cancel_customer_booking_visit(uuid,uuid,uuid,text,text)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0030 | `public.cancel_customer_credit_refund(uuid,uuid)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0031 | `public.cancel_staff_booking_visit(uuid,int,uuid,text,text,text,bool,text,uuid,timestamptz)` | Pending · `supabase/migrations/20260726144008_staff_prepayment_and_terms_notice.sql` |
| RPC0032 | `public.cancel_whatsapp_booking_by_id(uuid,uuid,text)` | Pending · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql` |
| RPC0033 | `public.cancel_whatsapp_booking_by_id_for_reschedule(uuid,uuid,text)` | Pending · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql` |
| RPC0034 | `public.cancel_whatsapp_booking_group(uuid,uuid,text)` | Pending · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql` |
| RPC0035 | `public.cancel_whatsapp_booking_group_for_reschedule(uuid,uuid,text)` | Pending · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql` |
| RPC0036 | `public.canonical_single_breed_size(text)` | Pending · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql` |
| RPC0037 | `public.change_deadline_for(text,date,text)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0038 | `public.check_booking_change_request()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0039 | `public.check_booking_contact_event()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0040 | `public.check_booking_deposit_transfer()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0041 | `public.check_booking_visit_axes()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0042 | `public.check_booking_visit_consistency()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0043 | `public.check_booking_visit_deposit_evidence()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0044 | `public.check_booking_visit_lineage_edges()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0045 | `public.check_customer_credit_reservation()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0046 | `public.claim_staff_collection_notice(uuid,uuid,text,text)` | Pending · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql` |
| RPC0047 | `public.close_day_with_rearrangement_tasks(date)` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| RPC0048 | `public.compare_and_set_whatsapp_agent_state(uuid,bigint,jsonb)` | Pending · `supabase/migrations/20261002140000_whatsapp_agent_state_revision.sql` |
| RPC0049 | `public.complete_closure_rearrangement_task(uuid)` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| RPC0050 | `public.complete_customer_profile(text,text,text,text,text)` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| RPC0051 | `public.confirm_customer_booking(uuid)` | Pending · `supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql` |
| RPC0052 | `public.confirm_square_terminal_checked(uuid,uuid)` | Pending · `supabase/migrations/20261224100000_square_terminal_staff_check.sql` |
| RPC0053 | `public.create_customer_booking_group(jsonb,date)` | Pending · `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql` |
| RPC0054 | `public.create_customer_dog(text,text,text,uuid)` | Pending · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql` |
| RPC0055 | `public.create_pending_customer()` | Pending · `supabase/migrations/20260609140000_join_the_pack_signup.sql` |
| RPC0056 | `public.create_staff_booking_from_conversation(uuid,jsonb)` | Pending · `supabase/migrations/20260614140000_staff_quick_book_from_conversation.sql` |
| RPC0057 | `public.create_staff_booking_group(jsonb,date)` | Pending · `supabase/migrations/20261209070000_staff_booking_group_conversation_link.sql` |
| RPC0058 | `public.create_staff_booking_visit(jsonb,date,uuid,uuid,text,text)` | Pending · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql` |
| RPC0059 | `public.create_staff_visit(uuid,date,text)` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0060 | `public.create_whatsapp_booking_group(jsonb,date,uuid)` | Pending · `supabase/migrations/20260619120000_whatsapp_group_booking_rpc.sql` |
| RPC0061 | `public.current_booking_rules()` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0062 | `public.current_customer_booking_rules()` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| RPC0063 | `public.customer_app_booking_enabled()` | Pending · `supabase/migrations/20261214090000_customer_app_booking_switch.sql` |
| RPC0064 | `public.customer_change_deadline_preview(date,text)` | Pending · `supabase/migrations/20261110140000_portal_switches_read_typed_settings.sql` |
| RPC0065 | `public.customer_credit_balance(uuid)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0066 | `public.customer_owns_dog_photo_path(text)` | Pending · `supabase/migrations/20261115120000_customer_dog_photos.sql` |
| RPC0067 | `public.customer_phone_login_state(text)` | Pending · `supabase/migrations/20260609100000_customer_password_auth.sql` |
| RPC0068 | `public.customer_phone_lookup_attempts_cleanup()` | Pending · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql` |
| RPC0069 | `public.customer_phone_lookup_rate_limit(text,int,int)` | Pending · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql` |
| RPC0070 | `public.customer_phone_on_file(text)` | Pending · `supabase/migrations/20260511093000_customer_phone_on_file.sql` |
| RPC0071 | `public.deactivate_calendar_tokens_on_customer_unlink()` | Pending · `supabase/migrations/20260521130000_deactivate_calendar_tokens_on_unlink.sql` |
| RPC0072 | `public.decide_booking_change_request(uuid,int,text,text,uuid,bool)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0073 | `public.decide_customer_override_reschedule_request(uuid,text,text)` | Pending · `supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql` |
| RPC0074 | `public.decline_booking_visit(uuid,int,text,uuid)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0075 | `public.deposit_due_by_for(timestamptz,date,text)` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| RPC0076 | `public.deposit_payment_for_square_event(text,text)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0077 | `public.deposit_reference_for(uuid,date)` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| RPC0078 | `public.derive_canonical_dog_size(text)` | Pending · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql` |
| RPC0079 | `public.dismiss_delivery_failure(uuid)` | Pending · `supabase/migrations/20260624120000_notification_dismissals.sql` |
| RPC0080 | `public.dispatch_square_deposit_refund()` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0081 | `public.dog_size_check_todo_text(text,text,text,text)` | Pending · `supabase/migrations/20261010210000_dog_size_check_refresh.sql` |
| RPC0082 | `public.dogs_size_check_todo()` | Pending · `supabase/migrations/20261010210000_dog_size_check_refresh.sql` |
| RPC0083 | `public.emergency_rebooking_delivery(uuid,text,jsonb)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0084 | `public.emergency_rebooking_issue_invitation(uuid,text,int,text,uuid,uuid)` | Pending · `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql` |
| RPC0085 | `public.emergency_rebooking_rate_limit(text,int,int)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0086 | `public.emergency_rebooking_resolve_invitation(text,bool)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0087 | `public.emergency_rebooking_submit_choice(text,text,jsonb)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0088 | `public.emit_booking_created_event()` | Pending · `supabase/migrations/20260617120000_booking_events_actor.sql` |
| RPC0089 | `public.emit_booking_update_event()` | Pending · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql` |
| RPC0090 | `public.emit_booking_visit_event(uuid,text,text,timestamptz,text)` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| RPC0091 | `public.enforce_booking_calendar()` | Pending · `supabase/migrations/20260615160000_booking_integrity_hardening.sql` |
| RPC0092 | `public.enforce_dog_not_pregnant()` | Pending · `supabase/migrations/20260623130000_dog_pregnancy_gate.sql` |
| RPC0093 | `public.enforce_human_slot_blocks()` | Pending · `supabase/migrations/20260826120000_gate_reason_codes.sql` |
| RPC0094 | `public.ensure_legacy_booking_visit()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0095 | `public.extend_refund_calendar(jsonb,text,date,text)` | Pending · `supabase/migrations/20260726144003_refund_calendar_coverage_warnings.sql` |
| RPC0096 | `public.find_or_create_legacy_visit(uuid,date,text)` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0097 | `public.fire_whatsapp_agent()` | Pending · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql` |
| RPC0098 | `public.flag_deposit_after_no_show()` | Pending · `supabase/migrations/20261130210000_no_show_window_through_london_today.sql` |
| RPC0099 | `public.get_ai_whatsapp_settings()` | Pending · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql` |
| RPC0100 | `public.get_blocked_seats(date,date)` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| RPC0101 | `public.get_booking_visit_backfill_review()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0102 | `public.get_booking_visit_policy_events(date,date)` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| RPC0103 | `public.get_customer_booking_visit_capabilities(uuid)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0104 | `public.get_customer_credit_balance()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0105 | `public.get_dog_grooming_intervals()` | Pending · `supabase/migrations/20260702183000_retention_interval_rpc.sql` |
| RPC0106 | `public.get_emergency_closure_dashboard(uuid,date)` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| RPC0107 | `public.get_immediate_slots()` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0108 | `public.get_large_dog_day_availability(date,date)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0109 | `public.get_max_seats_for_slot(int,int[])` | Pending · `supabase/migrations/20260331083432_capacity_trigger.sql` |
| RPC0110 | `public.get_my_role()` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| RPC0111 | `public.get_occupancy_range(date,date)` | Pending · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql` |
| RPC0112 | `public.get_open_days(date,date)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0113 | `public.get_or_create_calendar_feed_token(text)` | Pending · `supabase/migrations/20260414022643_fix_calendar_token_search_path.sql` |
| RPC0114 | `public.get_public_holiday_notices()` | Pending · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql` |
| RPC0115 | `public.get_public_open_days()` | Pending · `supabase/migrations/20260807120000_public_availability_calendar.sql` |
| RPC0116 | `public.get_public_salon_facts()` | Pending · `supabase/migrations/20260803120000_get_public_salon_facts_rpc.sql` |
| RPC0117 | `public.get_seats_needed(text,text)` | Pending · `supabase/migrations/20260331083432_capacity_trigger.sql` |
| RPC0118 | `public.get_seats_used(date,text,uuid)` | Pending · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql` |
| RPC0119 | `public.get_slot_occupancy(date)` | Pending · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql` |
| RPC0120 | `public.get_small_medium_availability(date,date)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0121 | `public.get_staff_customer_credit_balance(uuid)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0122 | `public.get_staff_holidays()` | Pending · `supabase/migrations/20260905141035_scheduled_holiday_notices.sql` |
| RPC0123 | `public.get_supabase_url()` | Pending · `supabase/migrations/20260510235900_drop_supabase_url_fallback.sql` |
| RPC0124 | `public.get_webhook_secret()` | Pending · `supabase/migrations/20260505210120_webhook_secret_via_vault.sql` |
| RPC0125 | `public.guard_backfill_reconciliation_audit()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0126 | `public.guard_booking_change_request_destination()` | Pending · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql` |
| RPC0127 | `public.guard_booking_policy_ledger_rows()` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0128 | `public.guard_booking_policy_versions()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0129 | `public.guard_booking_visit_linkage()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0130 | `public.guard_booking_visit_terms_acknowledgement()` | Pending · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql` |
| RPC0131 | `public.guard_booking_visit_terms_snapshot()` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0132 | `public.guard_immutable_booking_row()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0133 | `public.guard_whatsapp_reschedule_receipt()` | Pending · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql` |
| RPC0134 | `public.has_large_dog(date,text,uuid)` | Pending · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql` |
| RPC0135 | `public.hold_payment_while_on_terminal()` | Pending · `supabase/migrations/20261224100000_square_terminal_staff_check.sql` |
| RPC0136 | `public.humans_apply_number_opt_out()` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| RPC0137 | `public.humans_guard_whatsapp_reenable()` | Pending · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql` |
| RPC0138 | `public.humans_refresh_size_check_todos()` | Pending · `supabase/migrations/20261010210000_dog_size_check_refresh.sql` |
| RPC0139 | `public.increment_conversation_unread(uuid)` | Pending · `supabase/migrations/20260424001657_whatsapp_agent_trigger.sql` |
| RPC0140 | `public.is_large_dog_slot(text)` | Pending · `supabase/migrations/20260331083432_capacity_trigger.sql` |
| RPC0141 | `public.is_owner()` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| RPC0142 | `public.is_staff()` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0143 | `public.large_dog_can_fit_on_day(date)` | Pending · `supabase/migrations/20261019170000_large_dog_availability_matches_trigger.sql` |
| RPC0144 | `public.large_dog_can_share(text)` | Pending · `supabase/migrations/20260331083432_capacity_trigger.sql` |
| RPC0145 | `public.legacy_visit_change_deadline(date,text)` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0146 | `public.legacy_visit_money_hash(uuid)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0147 | `public.link_customer_to_human()` | Pending · `supabase/migrations/20260609120000_fix_link_customer_phone_normalisation.sql` |
| RPC0148 | `public.link_pending_signup(uuid,uuid)` | Pending · `supabase/migrations/20260902120000_link_pending_signup.sql` |
| RPC0149 | `public.list_customer_booking_visits(bool)` | Pending · `supabase/migrations/20260726144011_customer_visit_projection.sql` |
| RPC0150 | `public.list_customer_trusted_contacts()` | Pending · `supabase/migrations/20261115120100_customer_trusted_contacts.sql` |
| RPC0151 | `public.list_customer_trusted_humans()` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| RPC0152 | `public.list_emergency_closures(int)` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| RPC0153 | `public.list_staff_booking_policy_attention()` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| RPC0154 | `public.list_staff_booking_visit(uuid)` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| RPC0155 | `public.list_staff_unified_inbox()` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| RPC0156 | `public.list_staff_unified_thread(uuid,uuid)` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| RPC0157 | `public.log_booking_capacity_event()` | Pending · `supabase/migrations/20260622100000_daily_dog_cap.sql` |
| RPC0158 | `public.log_booking_denial(text,text,date,text,text,text,int,text,bool,bool,uuid)` | Pending · `supabase/migrations/20261214120000_harden_telemetry_rpcs.sql` |
| RPC0159 | `public.log_funnel_event(uuid,text,uuid,int,int,timestamptz,text,text,text)` | Pending · `supabase/migrations/20261214120000_harden_telemetry_rpcs.sql` |
| RPC0160 | `public.mark_app_messages_read(uuid)` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| RPC0161 | `public.mark_booking_visit_no_show(uuid,int,text,uuid)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0162 | `public.mark_reminder_confirmed(uuid)` | Pending · `supabase/migrations/20260919130000_reconfirmed_from_customer_confirmation.sql` |
| RPC0163 | `public.mark_whatsapp_conversation_read(uuid)` | Pending · `supabase/migrations/20260424021708_whatsapp_unread_count_fix.sql` |
| RPC0164 | `public.mcp_confirm_booking_action(uuid,text)` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0165 | `public.mcp_get_customer_context()` | Pending · `supabase/migrations/20261223134500_mcp_customer_context_unassigned_grant.sql` |
| RPC0166 | `public.mcp_guard_api_request()` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| RPC0167 | `public.mcp_oauth_grant_active(text)` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0168 | `public.mcp_prepare_booking_action(text,text,text,jsonb,jsonb)` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0169 | `public.mcp_record_customer_consent(text,text,int)` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0170 | `public.mcp_revoke_customer_grant(text)` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0171 | `public.merge_humans(uuid,uuid)` | Pending · `supabase/migrations/20261210020000_merge_humans_visit_child_preflight.sql` |
| RPC0172 | `public.normalise_trusted_contact_phone(text)` | Pending · `supabase/migrations/20261115120100_customer_trusted_contacts.sql` |
| RPC0173 | `public.notify_on_booking_cancelled()` | Pending · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql` |
| RPC0174 | `public.notify_on_booking_insert()` | Pending · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql` |
| RPC0175 | `public.notify_on_booking_ready()` | Pending · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql` |
| RPC0176 | `public.notify_slack_booking_event()` | Pending · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql` |
| RPC0177 | `public.notify_staff_booking_event()` | Pending · `supabase/migrations/20260625140000_staff_web_push_triggers.sql` |
| RPC0178 | `public.notify_staff_inbound_message()` | Pending · `supabase/migrations/20260627130000_staff_push_trigger_guard.sql` |
| RPC0179 | `public.notify_staff_signup_review()` | Pending · `supabase/migrations/20260627130000_staff_push_trigger_guard.sql` |
| RPC0180 | `public.notify_staff_waitlist_joined()` | Pending · `supabase/migrations/20260627130000_staff_push_trigger_guard.sql` |
| RPC0181 | `public.notify_waitlist_joined_trigger()` | Pending · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql` |
| RPC0182 | `public.offer_waitlist_entry(uuid,jsonb,jsonb,text)` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| RPC0183 | `public.on_booking_completed_change()` | Pending · `supabase/migrations/20260627160000_booking_completion.sql` |
| RPC0184 | `public.pipeline_health_counts(int,int)` | Pending · `supabase/migrations/20261020110000_pipeline_health_line.sql` |
| RPC0185 | `public.policy_for_confirmation(timestamptz)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0186 | `public.prepare_square_deposit_charge(uuid,uuid)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0187 | `public.prevent_customer_critical_column_update()` | Pending · `supabase/migrations/20260513070109_allow_customer_self_claim_user_id.sql` |
| RPC0188 | `public.preview_booking_visit_backfill_reconciliation(text,text,jsonb)` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0189 | `public.preview_customer_cancel_visit(uuid)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0190 | `public.preview_emergency_closure(date,date[])` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| RPC0191 | `public.preview_legacy_visit_opening_money(uuid,text,jsonb)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0192 | `public.prune_abandoned_signups()` | Pending · `supabase/migrations/20260609180000_prune_signups_cleanup_auth_users.sql` |
| RPC0193 | `public.prune_measurement_telemetry()` | Pending · `supabase/migrations/20260909150000_telemetry_retention_90_days.sql` |
| RPC0194 | `public.prune_slack_alerts()` | Pending · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql` |
| RPC0195 | `public.raise_dog_size_check_todo(uuid,uuid)` | Pending · `supabase/migrations/20261010210000_dog_size_check_refresh.sql` |
| RPC0196 | `public.reassign_deposit_payments_before_human_delete()` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0197 | `public.reassign_legacy_booking_visit()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0198 | `public.recompute_legacy_booking_visit(uuid)` | Pending · `supabase/migrations/20261020100000_status_vocabulary_stragglers.sql` |
| RPC0199 | `public.reconcile_notification_log_on_meta_delivery()` | Pending · `supabase/migrations/20261101120000_notification_log_reconcile_meta_delivery.sql` |
| RPC0200 | `public.reconcile_notification_log_on_meta_failure()` | Pending · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql` |
| RPC0201 | `public.reconcile_notification_log_row_with_meta()` | Pending · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql` |
| RPC0202 | `public.reconcile_staff_collection_notice(uuid,text,text,text)` | Pending · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql` |
| RPC0203 | `public.record_booking_incident(uuid,int,text,text,uuid)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0204 | `public.record_booking_payment_history()` | Pending · `supabase/migrations/20260927160000_booking_payment_history.sql` |
| RPC0205 | `public.record_customer_booking_contact(uuid,int,text,timestamptz,uuid,text)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0206 | `public.record_legacy_visit_opening_money(uuid,text,text,jsonb,text,uuid)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0207 | `public.record_square_terminal_checkout(uuid,text,text,text,int,text)` | Pending · `supabase/migrations/20261222020000_square_terminal_payment_hold.sql` |
| RPC0208 | `public.record_visit_deposit_outcome(uuid,int,text,timestamptz,text,uuid,text)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0209 | `public.refresh_dog_size_check_todo(uuid)` | Pending · `supabase/migrations/20261010210000_dog_size_check_refresh.sql` |
| RPC0210 | `public.refund_calendar_coverage_for(timestamptz)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0211 | `public.refund_due_at(timestamptz)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0212 | `public.refund_due_at_verified(timestamptz)` | Pending · `supabase/migrations/20260726144003_refund_calendar_coverage_warnings.sql` |
| RPC0213 | `public.reject_customer_signup(uuid,text)` | Pending · `supabase/migrations/20260609140000_join_the_pack_signup.sql` |
| RPC0214 | `public.remove_customer_trusted_contact(uuid)` | Pending · `supabase/migrations/20261115120100_customer_trusted_contacts.sql` |
| RPC0215 | `public.reopen_on_new_inbound()` | Pending · `supabase/migrations/20260614120000_clear_snooze_on_inbound.sql` |
| RPC0216 | `public.replace_trusted_contacts(uuid,jsonb)` | Pending · `supabase/migrations/20260610150000_replace_trusted_contacts_rpc.sql` |
| RPC0217 | `public.replay_whatsapp_reschedule_receipt(text,uuid)` | Pending · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql` |
| RPC0218 | `public.request_customer_credit_refund(int,uuid)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0219 | `public.request_customer_override_reschedule(uuid,jsonb,date,text)` | Pending · `supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql` |
| RPC0220 | `public.request_dog_size_check(uuid)` | Pending · `supabase/migrations/20261008120000_dog_size_check_todo.sql` |
| RPC0221 | `public.reschedule_customer_booking(uuid,jsonb,date,text)` | Pending · `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql` |
| RPC0222 | `public.reschedule_customer_booking_direct_unchecked(uuid,jsonb,date,text)` | Pending · `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql` |
| RPC0223 | `public.reschedule_staff_booking_visit(uuid,int,date,jsonb,uuid,text)` | Pending · `supabase/migrations/20260726144007_staff_visit_write_commands.sql` |
| RPC0224 | `public.reschedule_whatsapp_booking_group(jsonb,date,uuid,uuid,uuid,uuid[],text,text,date,text,jsonb,jsonb)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0225 | `public.reset_reminder_on_reschedule()` | Pending · `supabase/migrations/20260919130000_reconfirmed_from_customer_confirmation.sql` |
| RPC0226 | `public.resolve_deposit_requirement(uuid,date,timestamptz,text)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0227 | `public.resolve_event_actor(text)` | Pending · `supabase/migrations/20260617120000_booking_events_actor.sql` |
| RPC0228 | `public.resolve_visit_deposit_money(uuid,int,text,uuid,text)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0229 | `public.restore_booking_payment(uuid,bigint,bigint,text)` | Pending · `supabase/migrations/20260927160000_booking_payment_history.sql` |
| RPC0230 | `public.revoke_calendar_feed_token(text)` | Pending · `supabase/migrations/20260414022635_calendar_feed_tokens.sql` |
| RPC0231 | `public.run_legacy_deposit_auto_release()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0232 | `public.salon_todos_keep_size_check_done()` | Pending · `supabase/migrations/20261008120000_dog_size_check_todo.sql` |
| RPC0233 | `public.save_customer_trusted_contact(uuid,text,text,text,text)` | Pending · `supabase/migrations/20261115120100_customer_trusted_contacts.sql` |
| RPC0234 | `public.save_salon_holiday(uuid,int,date,date,date,bool)` | Pending · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql` |
| RPC0235 | `public.search_dogs_directory(text,text,bool,bool,text,text,int,int)` | Pending · `supabase/migrations/20260608150000_search_dogs_directory_rpc.sql` |
| RPC0236 | `public.search_humans_directory(text,bool,bool,bool,bool,bool,text,text,int,int)` | Pending · `supabase/migrations/20260721134152_hide_unfinished_self_signup_shells.sql` |
| RPC0237 | `public.send_app_message(text,uuid)` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| RPC0238 | `public.set_ai_whatsapp_enabled(bool)` | Pending · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql` |
| RPC0239 | `public.set_booking_completed_at()` | Pending · `supabase/migrations/20260627160000_booking_completion.sql` |
| RPC0240 | `public.set_booking_creator()` | Pending · `supabase/migrations/20260627150000_booking_creator.sql` |
| RPC0241 | `public.set_booking_deposit_received_at()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0242 | `public.set_booking_incident_waiver(uuid,int,bool,text,uuid)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0243 | `public.set_booking_lifecycle_timestamps()` | Pending · `supabase/migrations/20260919120000_contract_booking_statuses.sql` |
| RPC0244 | `public.set_booking_paid_at()` | Pending · `supabase/migrations/20260704130000_payment_method_and_paid_at.sql` |
| RPC0245 | `public.set_booking_snapshots()` | Pending · `supabase/migrations/20260525120000_fix_partial_owner_name_snapshot.sql` |
| RPC0246 | `public.set_customer_booking_intake_enabled(bool,text)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0247 | `public.set_customer_deposit_override(uuid,text,text,uuid)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0248 | `public.set_customer_dog_photo(uuid,text)` | Pending · `supabase/migrations/20261115120000_customer_dog_photos.sql` |
| RPC0249 | `public.settle_booking_refund_due(uuid,timestamptz,text,uuid,text)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0250 | `public.settle_square_deposit_charge(uuid,text,text,int,text,text)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0251 | `public.settle_square_deposit_refund(uuid,text,text,text,int)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0252 | `public.settle_staff_collection_notice(uuid,text,text,bool)` | Pending · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql` |
| RPC0253 | `public.slots_are_hhmm(text[])` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| RPC0254 | `public.staff_approve_emergency_notifications(uuid,uuid[])` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0255 | `public.staff_customer_cancellation_history(uuid)` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| RPC0256 | `public.staff_customer_no_show_history(uuid)` | Pending · `supabase/migrations/20261130210000_no_show_window_through_london_today.sql` |
| RPC0257 | `public.staff_emergency_rebook_visit(uuid,date,jsonb,bool,text)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0258 | `public.staff_mark_emergency_visit_manual_assistance(uuid,text)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0259 | `public.staff_reenable_whatsapp_number(text,uuid[],timestamptz,text)` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| RPC0260 | `public.staff_refund_booking_deposit(uuid,text)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0261 | `public.staff_reschedule_delivery(uuid,text,jsonb)` | Pending · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql` |
| RPC0262 | `public.staff_reschedule_notification(uuid,text,jsonb)` | Pending · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql` |
| RPC0263 | `public.staff_reschedule_reconciliation(text,jsonb)` | Pending · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql` |
| RPC0264 | `public.staff_resolve_emergency_visit(uuid,text,text,bool)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0265 | `public.staff_retry_or_reconcile_emergency_notification(uuid,text,jsonb)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0266 | `public.staff_waive_booking_deposit(uuid,text)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0267 | `public.staff_whatsapp_number_opt_out_scope(text)` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| RPC0268 | `public.stamp_booking_deposit()` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0269 | `public.stamp_opt_out_timestamps()` | Pending · `supabase/migrations/20260505210721_humans_opt_out_columns.sql` |
| RPC0270 | `public.submit_customer_signup(jsonb,jsonb)` | Pending · `supabase/migrations/20261206154954_cross_breed_signup.sql` |
| RPC0271 | `public.suggest_conversation_closures()` | Pending · `supabase/migrations/20261020100000_status_vocabulary_stragglers.sql` |
| RPC0272 | `public.supersede_drafts_on_conversation_close()` | Pending · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql` |
| RPC0273 | `public.supersede_drafts_on_new_inbound()` | Pending · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql` |
| RPC0274 | `public.sync_booking_visit_completion(uuid)` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| RPC0275 | `public.sync_legacy_booking_visit()` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0276 | `public.sync_visit_completion_from_child()` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| RPC0277 | `public.sync_visit_completion_on_confirmation()` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| RPC0278 | `public.sync_whatsapp_conversation_last_message()` | Pending · `supabase/migrations/20260623120000_whatsapp_last_message.sql` |
| RPC0279 | `public.sync_whatsapp_conversation_last_outbound()` | Pending · `supabase/migrations/20260427145146_whatsapp_last_outbound_at.sql` |
| RPC0280 | `public.update_booking_rules(jsonb)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0281 | `public.update_customer_contact_details(text,text,text,text,text,bool,text,text,text)` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| RPC0282 | `public.update_customer_dog(uuid,text,text,text,text)` | Pending · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql` |
| RPC0283 | `public.update_modified_column()` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| RPC0284 | `public.update_staff_booking_visit(uuid,int,jsonb,uuid,text)` | Pending · `supabase/migrations/20260726144007_staff_visit_write_commands.sql` |
| RPC0285 | `public.validate_booking_calendar(date,text)` | Pending · `supabase/migrations/20260830120000_seat_blocked_reason.sql` |
| RPC0286 | `public.validate_booking_capacity()` | Pending · `supabase/migrations/20261206100000_cancelled_sibling_guard_joins_only.sql` |
| RPC0287 | `public.visit_actionability(uuid,text,timestamptz)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0288 | `public.visit_rows(uuid)` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0289 | `public.visit_start_at(uuid)` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| RPC0290 | `public.waive_late_cancellation(uuid,text)` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| RPC0291 | `public.waive_visit_deposit_requirement(uuid,int,text,uuid)` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0292 | `public.whatsapp_conversation_apply_opt_out()` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| RPC0293 | `public.whatsapp_conversation_guard_stop()` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| RPC0294 | `public.whatsapp_conversation_supersede_stop_acks()` | Pending · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql` |
| RPC0295 | `public.whatsapp_drafts_guard_stop_ack()` | Pending · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql` |
| RPC0296 | `public.whatsapp_meta_failure_summary(text)` | Pending · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql` |
| RPC0297 | `public.whatsapp_phone_key(text)` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| RPC0298 | `public.whatsapp_stop_attempt_started_at()` | Pending · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql` |
| RPC0299 | `public.whatsapp_stop_marker_applied_at(text)` | Pending · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql` |
| RPC0300 | `public.withdraw_customer_booking_change_request(uuid,uuid)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0301 | `public.withdraw_customer_booking_visit(uuid,uuid,text)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0302 | `smarter_dog_private.advance_staff_booking_revision()` | Pending · `supabase/migrations/20261128123000_staff_booking_revision.sql` |
| RPC0303 | `smarter_dog_private.apply_square_deposit_outcome(uuid,text,text,date,text,timestamptz)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0304 | `smarter_dog_private.assert_customer_range(text,date,date)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0305 | `smarter_dog_private.attach_carried_square_deposit(uuid)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0306 | `smarter_dog_private.audit_late_cancellation()` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| RPC0307 | `smarter_dog_private.begin_visit_command_context(uuid)` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| RPC0308 | `smarter_dog_private.blocked_receipt(text,uuid,timestamptz,text)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0309 | `smarter_dog_private.booking_guide_price_pence(text,text)` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| RPC0310 | `smarter_dog_private.booking_policy_due_at_or_before(timestamptz,timestamptz)` | Pending · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql` |
| RPC0311 | `smarter_dog_private.cancel_booking_impl(uuid,text,bool)` | Pending · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql` |
| RPC0312 | `smarter_dog_private.cancel_customer_visit_dispatch(uuid,uuid,uuid,text,text,timestamptz,text)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0313 | `smarter_dog_private.cancel_staff_visit_dispatch(uuid,int,uuid,text,text,text,bool,text,timestamptz,text,uuid,timestamptz)` | Pending · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql` |
| RPC0314 | `smarter_dog_private.cancellation_notice_hours()` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| RPC0315 | `smarter_dog_private.check_cancellation_claim()` | Pending · `supabase/migrations/20261213120000_cancellation_retry_claims.sql` |
| RPC0316 | `smarter_dog_private.check_waitlist_join()` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| RPC0317 | `smarter_dog_private.classify_same_day_customer_cancellation()` | Pending · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql` |
| RPC0318 | `smarter_dog_private.clear_cancellation_cause()` | Pending · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql` |
| RPC0319 | `smarter_dog_private.close_open_change_requests(uuid,uuid)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0320 | `smarter_dog_private.confirm_booking_visit_core(uuid,text,timestamptz,text,text,uuid,uuid[])` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0321 | `smarter_dog_private.create_staff_visit_dispatch(jsonb,date,uuid,uuid,text,timestamptz,text,text)` | Pending · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql` |
| RPC0322 | `smarter_dog_private.create_staff_visit_v1(uuid,date,timestamptz,text,text)` | Pending · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql` |
| RPC0323 | `smarter_dog_private.customer_change_review_reason(text)` | Pending · `supabase/migrations/20260726144011_customer_visit_projection.sql` |
| RPC0324 | `smarter_dog_private.customer_quality_note(text)` | Pending · `supabase/migrations/20260726144011_customer_visit_projection.sql` |
| RPC0325 | `smarter_dog_private.destination_hash(date,jsonb)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0326 | `smarter_dog_private.emergency_closure_diary_fingerprint(date,date[])` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| RPC0327 | `smarter_dog_private.emergency_rebooking_followup_todo(public.emergency_closure_visits,date,text)` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0328 | `smarter_dog_private.emergency_rebooking_maybe_auto_release(uuid,text,uuid)` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| RPC0329 | `smarter_dog_private.enforce_emergency_reservation()` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0330 | `smarter_dog_private.finish_waitlist_offer()` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| RPC0331 | `smarter_dog_private.guard_active_booking_on_closed_day()` | Pending · `supabase/migrations/20260927204500_closed_day_guard_no_show_revival.sql` |
| RPC0332 | `smarter_dog_private.guard_change_request_emergency_reserved()` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| RPC0333 | `smarter_dog_private.guard_closure_rearrangement_task()` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| RPC0334 | `smarter_dog_private.guard_day_closure_has_tasks()` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| RPC0335 | `smarter_dog_private.guard_holiday_diary()` | Pending · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql` |
| RPC0336 | `smarter_dog_private.guard_oauth_write()` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0337 | `smarter_dog_private.has_active_mcp_grant(text)` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0338 | `smarter_dog_private.holiday_day_is_open(date,bool)` | Pending · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql` |
| RPC0339 | `smarter_dog_private.in_visit_command_context(uuid)` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| RPC0340 | `smarter_dog_private.insert_staff_visit_rows(uuid,date,jsonb)` | Pending · `supabase/migrations/20260726144007_staff_visit_write_commands.sql` |
| RPC0341 | `smarter_dog_private.is_owner()` | Pending · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql` |
| RPC0342 | `smarter_dog_private.is_valid_booking_terms_url(text)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0343 | `smarter_dog_private.jwt_oauth_client_id()` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| RPC0344 | `smarter_dog_private.merge_has_blocking_visit_children(uuid)` | Pending · `supabase/migrations/20261210020000_merge_humans_visit_child_preflight.sql` |
| RPC0345 | `smarter_dog_private.move_staff_booking_with_notification(uuid,uuid,int,date,text,bool)` | Pending · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql` |
| RPC0346 | `smarter_dog_private.no_show_count(uuid)` | Pending · `supabase/migrations/20261130210000_no_show_window_through_london_today.sql` |
| RPC0347 | `smarter_dog_private.normalise_booking_terms_url(text)` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| RPC0348 | `smarter_dog_private.owned_human_id()` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0349 | `smarter_dog_private.payload_fingerprint(jsonb)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0350 | `smarter_dog_private.protect_waitlist_offer()` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| RPC0351 | `smarter_dog_private.queue_staff_reschedule(uuid,public.bookings[],public.bookings[])` | Pending · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql` |
| RPC0352 | `smarter_dog_private.record_late_booking_change_core(uuid,text,text,timestamptz,text,text,date,jsonb,uuid)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0353 | `smarter_dog_private.record_late_cancellation()` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| RPC0354 | `smarter_dog_private.record_staff_reschedule_attempt_event()` | Pending · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql` |
| RPC0355 | `smarter_dog_private.repair_legacy_active_closure_tasks()` | Pending · `supabase/migrations/20260729062815_closure_legacy_active_task_repair.sql` |
| RPC0356 | `smarter_dog_private.replay_receipt(text,uuid,text)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0357 | `smarter_dog_private.require_staff()` | Pending · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql` |
| RPC0358 | `smarter_dog_private.reschedule_staff_visit_dispatch(uuid,int,date,jsonb,uuid,text,timestamptz,text)` | Pending · `supabase/migrations/20260726144007_staff_visit_write_commands.sql` |
| RPC0359 | `smarter_dog_private.square_deposit_outcome(text,text,date,text,timestamptz)` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| RPC0360 | `smarter_dog_private.staff_reschedule_has_unresolved_predecessor(smarter_dog_private.staff_reschedule_operations,uuid)` | Pending · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql` |
| RPC0361 | `smarter_dog_private.staff_reschedule_sms_failure(smarter_dog_private.staff_reschedule_intents)` | Pending · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql` |
| RPC0362 | `smarter_dog_private.staff_visit_receipt(uuid,text,uuid,jsonb)` | Pending · `supabase/migrations/20260726144007_staff_visit_write_commands.sql` |
| RPC0363 | `smarter_dog_private.stamp_cancellation_event()` | Pending · `supabase/migrations/20261213120000_cancellation_retry_claims.sql` |
| RPC0364 | `smarter_dog_private.store_receipt(text,uuid,text,jsonb)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0365 | `smarter_dog_private.undo_staff_booking_move_with_notification(uuid)` | Pending · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql` |
| RPC0366 | `smarter_dog_private.update_staff_visit_dispatch(uuid,int,jsonb,uuid,text,timestamptz,text)` | Pending · `supabase/migrations/20260726144007_staff_visit_write_commands.sql` |
| RPC0367 | `smarter_dog_private.visit_fingerprint(uuid)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0368 | `smarter_dog_private.visit_receipt(uuid,text,uuid,jsonb,text)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| RPC0369 | `smarter_dog_private.waitlist_capacity(date)` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| RPC0370 | `smarter_dog_private.withdraw_customer_visit_dispatch(uuid,uuid,text,timestamptz,text)` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |

## SCRIPT

| ID | Name or binding | Location |
|---|---|---|
| SCRIPT0001 | `.claude/hooks/guard-supabase-apply-migration.sh` | Pending · `.claude/hooks/guard-supabase-apply-migration.sh` |
| SCRIPT0002 | `.claude/hooks/session-start.sh` | Pending · `.claude/hooks/session-start.sh` |
| SCRIPT0003 | `ci_scripts/ci_post_clone.sh` | Pending · `ci_scripts/ci_post_clone.sh` |
| SCRIPT0004 | `scripts/apply-hosted-migrations.sh` | Pending · `scripts/apply-hosted-migrations.sh` |
| SCRIPT0005 | `scripts/assert-playwright-pr-smoke-results.mjs` | Pending · `scripts/assert-playwright-pr-smoke-results.mjs` |
| SCRIPT0006 | `scripts/booking-mcp.ts` | Pending · `scripts/booking-mcp.ts` |
| SCRIPT0007 | `scripts/build-app-icon-svg.mjs` | Pending · `scripts/build-app-icon-svg.mjs` |
| SCRIPT0008 | `scripts/build-combined.mjs` | Pending · `scripts/build-combined.mjs` |
| SCRIPT0009 | `scripts/build-mcp-functions.mjs` | Pending · `scripts/build-mcp-functions.mjs` |
| SCRIPT0010 | `scripts/check-advisors.mjs` | Pending · `scripts/check-advisors.mjs` |
| SCRIPT0011 | `scripts/check-captcha-live.mjs` | Pending · `scripts/check-captcha-live.mjs` |
| SCRIPT0012 | `scripts/check-database-types.mjs` | Pending · `scripts/check-database-types.mjs` |
| SCRIPT0013 | `scripts/check-doc-links.mjs` | Pending · `scripts/check-doc-links.mjs` |
| SCRIPT0014 | `scripts/check-duplicate-files.mjs` | Pending · `scripts/check-duplicate-files.mjs` |
| SCRIPT0015 | `scripts/check-edge-function-auth.mjs` | Pending · `scripts/check-edge-function-auth.mjs` |
| SCRIPT0016 | `scripts/check-edge-function-types.mjs` | Pending · `scripts/check-edge-function-types.mjs` |
| SCRIPT0017 | `scripts/check-hosted-supabase-targets.mjs` | Pending · `scripts/check-hosted-supabase-targets.mjs` |
| SCRIPT0018 | `scripts/check-icons.mjs` | Pending · `scripts/check-icons.mjs` |
| SCRIPT0019 | `scripts/check-import-extensions.mjs` | Pending · `scripts/check-import-extensions.mjs` |
| SCRIPT0020 | `scripts/check-lockfile-platform.mjs` | Pending · `scripts/check-lockfile-platform.mjs` |
| SCRIPT0021 | `scripts/check-migrations.mjs` | Pending · `scripts/check-migrations.mjs` |
| SCRIPT0022 | `scripts/check-sentry-live.mjs` | Pending · `scripts/check-sentry-live.mjs` |
| SCRIPT0023 | `scripts/customer-e2e/localStack.mjs` | Pending · `scripts/customer-e2e/localStack.mjs` |
| SCRIPT0024 | `scripts/customer-e2e/localTarget.mjs` | Pending · `scripts/customer-e2e/localTarget.mjs` |
| SCRIPT0025 | `scripts/customer-e2e/localTarget.test.mjs` | Pending · `scripts/customer-e2e/localTarget.test.mjs` |
| SCRIPT0026 | `scripts/customer-e2e/prepare.mjs` | Pending · `scripts/customer-e2e/prepare.mjs` |
| SCRIPT0027 | `scripts/customer-e2e/seed.mjs` | Pending · `scripts/customer-e2e/seed.mjs` |
| SCRIPT0028 | `scripts/customer-e2e/syntheticData.mjs` | Pending · `scripts/customer-e2e/syntheticData.mjs` |
| SCRIPT0029 | `scripts/design-sync-snapshot.mjs` | Pending · `scripts/design-sync-snapshot.mjs` |
| SCRIPT0030 | `scripts/design-system-health.mjs` | Pending · `scripts/design-system-health.mjs` |
| SCRIPT0031 | `scripts/dev.mjs` | Pending · `scripts/dev.mjs` |
| SCRIPT0032 | `scripts/ensure-linked-session-pooler.sh` | Pending · `scripts/ensure-linked-session-pooler.sh` |
| SCRIPT0033 | `scripts/generate-capacity-parity-cases.ts` | Pending · `scripts/generate-capacity-parity-cases.ts` |
| SCRIPT0034 | `scripts/generate-flow-keys.mjs` | Pending · `scripts/generate-flow-keys.mjs` |
| SCRIPT0035 | `scripts/generate-launch-kit.mjs` | Pending · `scripts/generate-launch-kit.mjs` |
| SCRIPT0036 | `scripts/generate-premium-launch-kit.mjs` | Pending · `scripts/generate-premium-launch-kit.mjs` |
| SCRIPT0037 | `scripts/generate-vapid-keys.mjs` | Pending · `scripts/generate-vapid-keys.mjs` |
| SCRIPT0038 | `scripts/guard-supabase-hook.sh` | Pending · `scripts/guard-supabase-hook.sh` |
| SCRIPT0039 | `scripts/guard-supabase-migration.mjs` | Pending · `scripts/guard-supabase-migration.mjs` |
| SCRIPT0040 | `scripts/guard-supabase-pretool.mjs` | Pending · `scripts/guard-supabase-pretool.mjs` |
| SCRIPT0041 | `scripts/late-cancellation/concurrency.py` | Pending · `scripts/late-cancellation/concurrency.py` |
| SCRIPT0042 | `scripts/late-cancellation/isolated-assertions.sql` | Pending · `scripts/late-cancellation/isolated-assertions.sql` |
| SCRIPT0043 | `scripts/late-cancellation/isolated-schema.sql` | Pending · `scripts/late-cancellation/isolated-schema.sql` |
| SCRIPT0044 | `scripts/lex-migration-sql.pl` | Pending · `scripts/lex-migration-sql.pl` |
| SCRIPT0045 | `scripts/lib/combined-output.mjs` | Pending · `scripts/lib/combined-output.mjs` |
| SCRIPT0046 | `scripts/lib/load-env-local.mjs` | Pending · `scripts/lib/load-env-local.mjs` |
| SCRIPT0047 | `scripts/lib/png-compare.mjs` | Pending · `scripts/lib/png-compare.mjs` |
| SCRIPT0048 | `scripts/lib/preview-guard.mjs` | Pending · `scripts/lib/preview-guard.mjs` |
| SCRIPT0049 | `scripts/migration-ledger.mjs` | Pending · `scripts/migration-ledger.mjs` |
| SCRIPT0050 | `scripts/migration-name.mjs` | Pending · `scripts/migration-name.mjs` |
| SCRIPT0051 | `scripts/module-import-graph.mjs` | Pending · `scripts/module-import-graph.mjs` |
| SCRIPT0052 | `scripts/moduleBoundaries.mjs` | Pending · `scripts/moduleBoundaries.mjs` |
| SCRIPT0053 | `scripts/no-show-deposit-backfill.sql` | Pending · `scripts/no-show-deposit-backfill.sql` |
| SCRIPT0054 | `scripts/operations/backup_freshness.py` | Pending · `scripts/operations/backup_freshness.py` |
| SCRIPT0055 | `scripts/operations/install-runner-package.sh` | Pending · `scripts/operations/install-runner-package.sh` |
| SCRIPT0056 | `scripts/operations/storage_archive.py` | Pending · `scripts/operations/storage_archive.py` |
| SCRIPT0057 | `scripts/operations/test_backup_freshness.py` | Pending · `scripts/operations/test_backup_freshness.py` |
| SCRIPT0058 | `scripts/operations/test_storage_archive.py` | Pending · `scripts/operations/test_storage_archive.py` |
| SCRIPT0059 | `scripts/postgres-concurrency-driver.sh` | Pending · `scripts/postgres-concurrency-driver.sh` |
| SCRIPT0060 | `scripts/prepare-db-test-project.mjs` | Pending · `scripts/prepare-db-test-project.mjs` |
| SCRIPT0061 | `scripts/production-ref-provenance.sh` | Pending · `scripts/production-ref-provenance.sh` |
| SCRIPT0062 | `scripts/publish-flow.mjs` | Pending · `scripts/publish-flow.mjs` |
| SCRIPT0063 | `scripts/release/automation-environment.mjs` | Pending · `scripts/release/automation-environment.mjs` |
| SCRIPT0064 | `scripts/release/build-helper.sh` | Pending · `scripts/release/build-helper.sh` |
| SCRIPT0065 | `scripts/release/credential-helper.swift` | Pending · `scripts/release/credential-helper.swift` |
| SCRIPT0066 | `scripts/release/database.test.mjs` | Pending · `scripts/release/database.test.mjs` |
| SCRIPT0067 | `scripts/release/engine.mjs` | Pending · `scripts/release/engine.mjs` |
| SCRIPT0068 | `scripts/release/format-migration-dispatch.mjs` | Pending · `scripts/release/format-migration-dispatch.mjs` |
| SCRIPT0069 | `scripts/release/local-release.mjs` | Pending · `scripts/release/local-release.mjs` |
| SCRIPT0070 | `scripts/release/manifest.mjs` | Pending · `scripts/release/manifest.mjs` |
| SCRIPT0071 | `scripts/release/merge-gate.mjs` | Pending · `scripts/release/merge-gate.mjs` |
| SCRIPT0072 | `scripts/release/migration-check.mjs` | Pending · `scripts/release/migration-check.mjs` |
| SCRIPT0073 | `scripts/release/migration-security.test.mjs` | Pending · `scripts/release/migration-security.test.mjs` |
| SCRIPT0074 | `scripts/release/migration-source.mjs` | Pending · `scripts/release/migration-source.mjs` |
| SCRIPT0075 | `scripts/release/preflight.mjs` | Pending · `scripts/release/preflight.mjs` |
| SCRIPT0076 | `scripts/release/proposed-bootstrap.sql` | Pending · `scripts/release/proposed-bootstrap.sql` |
| SCRIPT0077 | `scripts/release/release.test.mjs` | Pending · `scripts/release/release.test.mjs` |
| SCRIPT0078 | `scripts/release/source.test.mjs` | Pending · `scripts/release/source.test.mjs` |
| SCRIPT0079 | `scripts/render-icons.mjs` | Pending · `scripts/render-icons.mjs` |
| SCRIPT0080 | `scripts/run-hosted-pgtap.sh` | Pending · `scripts/run-hosted-pgtap.sh` |
| SCRIPT0081 | `scripts/seed-first-owner.mjs` | Pending · `scripts/seed-first-owner.mjs` |
| SCRIPT0082 | `scripts/send-flow.mjs` | Pending · `scripts/send-flow.mjs` |
| SCRIPT0083 | `scripts/square-terminal-sandbox.mjs` | Pending · `scripts/square-terminal-sandbox.mjs` |
| SCRIPT0084 | `scripts/test-flow-endpoint.mjs` | Pending · `scripts/test-flow-endpoint.mjs` |
| SCRIPT0085 | `scripts/verify-cancellation-concurrency.sh` | Pending · `scripts/verify-cancellation-concurrency.sh` |
| SCRIPT0086 | `scripts/verify-capacity-concurrency.sh` | Pending · `scripts/verify-capacity-concurrency.sh` |
| SCRIPT0087 | `scripts/verify-db-concurrency.sh` | Pending · `scripts/verify-db-concurrency.sh` |
| SCRIPT0088 | `scripts/verify-emergency-rebooking-concurrency.py` | Pending · `scripts/verify-emergency-rebooking-concurrency.py` |
| SCRIPT0089 | `scripts/verify-emergency-rebooking-concurrency.sh` | Pending · `scripts/verify-emergency-rebooking-concurrency.sh` |
| SCRIPT0090 | `scripts/verify-holiday-concurrency.py` | Pending · `scripts/verify-holiday-concurrency.py` |
| SCRIPT0091 | `scripts/verify-holiday-concurrency.sh` | Pending · `scripts/verify-holiday-concurrency.sh` |
| SCRIPT0092 | `scripts/verify-mcp-concurrency.sh` | Pending · `scripts/verify-mcp-concurrency.sh` |
| SCRIPT0093 | `scripts/verify-square-terminal-concurrency.sh` | Pending · `scripts/verify-square-terminal-concurrency.sh` |
| SCRIPT0094 | `scripts/verify-trusted-contacts-concurrency.py` | Pending · `scripts/verify-trusted-contacts-concurrency.py` |
| SCRIPT0095 | `scripts/verify-trusted-contacts-concurrency.sh` | Pending · `scripts/verify-trusted-contacts-concurrency.sh` |
| SCRIPT0096 | `scripts/verify-waitlist-concurrency.sh` | Pending · `scripts/verify-waitlist-concurrency.sh` |
| SCRIPT0097 | `scripts/verify-whatsapp-memory-concurrency.sh` | Pending · `scripts/verify-whatsapp-memory-concurrency.sh` |
| SCRIPT0098 | `scripts/verify-whatsapp-reschedule-concurrency.sh` | Pending · `scripts/verify-whatsapp-reschedule-concurrency.sh` |
| SCRIPT0099 | `scripts/whatsapp-eval/capture.ts` | Pending · `scripts/whatsapp-eval/capture.ts` |
| SCRIPT0100 | `scripts/whatsapp-eval/compare.mjs` | Pending · `scripts/whatsapp-eval/compare.mjs` |
| SCRIPT0101 | `scripts/whatsapp-eval/compare.test.mjs` | Pending · `scripts/whatsapp-eval/compare.test.mjs` |
| SCRIPT0102 | `scripts/whatsapp-eval/prepare-recovery.mjs` | Pending · `scripts/whatsapp-eval/prepare-recovery.mjs` |
| SCRIPT0103 | `website/scripts/assert-no-source-maps.mjs` | Pending · `website/scripts/assert-no-source-maps.mjs` |
| SCRIPT0104 | `website/scripts/assert-no-source-maps.test.js` | Pending · `website/scripts/assert-no-source-maps.test.js` |
| SCRIPT0105 | `website/scripts/convert-to-webp.js` | Pending · `website/scripts/convert-to-webp.js` |
| SCRIPT0106 | `website/scripts/prerender.mjs` | Pending · `website/scripts/prerender.mjs` |

## SETTING

| ID | Name or binding | Location |
|---|---|---|
| SETTING0001 | `account` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0002 | `ai-messaging` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0003 | `booking-rules` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0004 | `business` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0005 | `calendar` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0006 | `capacity` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0007 | `customer-portal` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0008 | `holidays` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0009 | `hours` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0010 | `notifications` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0011 | `pricing` | Pending · `src/components/views/SettingsView.jsx` |
| SETTING0012 | `team` | Pending · `src/components/views/SettingsView.jsx` |

## SHARED

| ID | Name or binding | Location |
|---|---|---|
| SHARED0001 | `agentContext` | Pending · `supabase/functions/_shared/agentContext.ts` |
| SHARED0002 | `agentDogMemory` | Pending · `supabase/functions/_shared/agentDogMemory.ts` |
| SHARED0003 | `agentHelpers` | Pending · `supabase/functions/_shared/agentHelpers.ts` |
| SHARED0004 | `agentRisk` | Pending · `supabase/functions/_shared/agentRisk.ts` |
| SHARED0005 | `agentStateConcurrency` | Pending · `supabase/functions/_shared/agentStateConcurrency.ts` |
| SHARED0006 | `aiCreditAlert` | Pending · `supabase/functions/_shared/aiCreditAlert.ts` |
| SHARED0007 | `aiMessagingGate` | Pending · `supabase/functions/_shared/aiMessagingGate.ts` |
| SHARED0008 | `apns` | Pending · `supabase/functions/_shared/apns.ts` |
| SHARED0009 | `apnsChannel` | Pending · `supabase/functions/_shared/apnsChannel.ts` |
| SHARED0010 | `authManifest` | Pending · `supabase/functions/_shared/authManifest.ts` |
| SHARED0011 | `awaitingReply` | Pending · `supabase/functions/_shared/awaitingReply.ts` |
| SHARED0012 | `bookingEntry` | Pending · `supabase/functions/_shared/bookingEntry.ts` |
| SHARED0013 | `broadcast` | Pending · `supabase/functions/_shared/broadcast.ts` |
| SHARED0014 | `calendar-auth` | Pending · `supabase/functions/_shared/calendar-auth.ts` |
| SHARED0015 | `cancelReasons` | Pending · `supabase/functions/_shared/cancelReasons.ts` |
| SHARED0016 | `capacity` | Pending · `supabase/functions/_shared/capacity.ts` |
| SHARED0017 | `captureFault` | Pending · `supabase/functions/_shared/captureFault.ts` |
| SHARED0018 | `channelPolicy` | Pending · `supabase/functions/_shared/channelPolicy.ts` |
| SHARED0019 | `closedDay` | Pending · `supabase/functions/_shared/closedDay.ts` |
| SHARED0020 | `collectionFallback` | Pending · `supabase/functions/_shared/collectionFallback.ts` |
| SHARED0021 | `confirmButtons` | Pending · `supabase/functions/_shared/confirmButtons.ts` |
| SHARED0022 | `cors` | Pending · `supabase/functions/_shared/cors.ts` |
| SHARED0023 | `customerName` | Pending · `supabase/functions/_shared/customerName.ts` |
| SHARED0024 | `deliveryStatus` | Pending · `supabase/functions/_shared/deliveryStatus.ts` |
| SHARED0025 | `denialCopy` | Pending · `supabase/functions/_shared/denialCopy.ts` |
| SHARED0026 | `deviceTokens` | Pending · `supabase/functions/_shared/deviceTokens.ts` |
| SHARED0027 | `email` | Pending · `supabase/functions/_shared/email.ts` |
| SHARED0028 | `emailHtml` | Pending · `supabase/functions/_shared/emailHtml.ts` |
| SHARED0029 | `emergencyRebookingDelivery` | Pending · `supabase/functions/_shared/emergencyRebookingDelivery.ts` |
| SHARED0030 | `flowBooking` | Pending · `supabase/functions/_shared/flowBooking.ts` |
| SHARED0031 | `flowCrypto` | Pending · `supabase/functions/_shared/flowCrypto.ts` |
| SHARED0032 | `flowMessage` | Pending · `supabase/functions/_shared/flowMessage.ts` |
| SHARED0033 | `format` | Pending · `supabase/functions/_shared/format.ts` |
| SHARED0034 | `http` | Pending · `supabase/functions/_shared/http.ts` |
| SHARED0035 | `ics-generator` | Pending · `supabase/functions/_shared/ics-generator.ts` |
| SHARED0036 | `inboundMessage` | Pending · `supabase/functions/_shared/inboundMessage.ts` |
| SHARED0037 | `internalInvoker` | Pending · `supabase/functions/_shared/internalInvoker.ts` |
| SHARED0038 | `log` | Pending · `supabase/functions/_shared/log.ts` |
| SHARED0039 | `manageBooking` | Pending · `supabase/functions/_shared/manageBooking.ts` |
| SHARED0040 | `optOut` | Pending · `supabase/functions/_shared/optOut.ts` |
| SHARED0041 | `pipelineHealth` | Pending · `supabase/functions/_shared/pipelineHealth.ts` |
| SHARED0042 | `recipients` | Pending · `supabase/functions/_shared/recipients.ts` |
| SHARED0043 | `reminderConfirmation` | Pending · `supabase/functions/_shared/reminderConfirmation.ts` |
| SHARED0044 | `reminderPush` | Pending · `supabase/functions/_shared/reminderPush.ts` |
| SHARED0045 | `salonConstants` | Pending · `supabase/functions/_shared/salonConstants.ts` |
| SHARED0046 | `sendIdentity` | Pending · `supabase/functions/_shared/sendIdentity.ts` |
| SHARED0047 | `sendOutcome` | Pending · `supabase/functions/_shared/sendOutcome.ts` |
| SHARED0048 | `slackAlertThresholds` | Pending · `supabase/functions/_shared/slackAlertThresholds.ts` |
| SHARED0049 | `slackAlertWindow` | Pending · `supabase/functions/_shared/slackAlertWindow.ts` |
| SHARED0050 | `slackMessage` | Pending · `supabase/functions/_shared/slackMessage.ts` |
| SHARED0051 | `smsDelivery` | Pending · `supabase/functions/_shared/smsDelivery.ts` |
| SHARED0052 | `smsStop` | Pending · `supabase/functions/_shared/smsStop.ts` |
| SHARED0053 | `squareClient` | Pending · `supabase/functions/_shared/squareClient.ts` |
| SHARED0054 | `squareDepositRefund` | Pending · `supabase/functions/_shared/squareDepositRefund.ts` |
| SHARED0055 | `squareSignature` | Pending · `supabase/functions/_shared/squareSignature.ts` |
| SHARED0056 | `squareTerminal` | Pending · `supabase/functions/_shared/squareTerminal.ts` |
| SHARED0057 | `staffCollectionClaim` | Pending · `supabase/functions/_shared/staffCollectionClaim.ts` |
| SHARED0058 | `staffFollowUp` | Pending · `supabase/functions/_shared/staffFollowUp.ts` |
| SHARED0059 | `staffPush` | Pending · `supabase/functions/_shared/staffPush.ts` |
| SHARED0060 | `statefulDb` | Pending · `supabase/functions/_shared/testSupport/statefulDb.ts` |
| SHARED0061 | `templates` | Pending · `supabase/functions/_shared/templates.ts` |
| SHARED0062 | `twilio` | Pending · `supabase/functions/_shared/twilio.ts` |
| SHARED0063 | `twilioDelivery` | Pending · `supabase/functions/_shared/twilioDelivery.ts` |
| SHARED0064 | `twilioSignature` | Pending · `supabase/functions/_shared/twilioSignature.ts` |
| SHARED0065 | `webhook-auth` | Pending · `supabase/functions/_shared/webhook-auth.ts` |
| SHARED0066 | `webpush` | Pending · `supabase/functions/_shared/webpush.ts` |
| SHARED0067 | `webpush.proof` | Pending · `supabase/functions/_shared/webpush.proof.ts` |
| SHARED0068 | `whatsappMedia` | Pending · `supabase/functions/_shared/whatsappMedia.ts` |

## SWIFT

| ID | Name or binding | Location |
|---|---|---|
| SWIFT0001 | `AppBookingSwitch` | Pending · `ios/SmarterDog/AppBookingSwitch.swift` |
| SWIFT0002 | `AppPushDelegate` | Pending · `ios/SmarterDog/AppPushDelegate.swift` |
| SWIFT0003 | `AuthModels` | Pending · `ios/SmarterDog/AuthModels.swift` |
| SWIFT0004 | `AuthService` | Pending · `ios/SmarterDog/AuthService.swift` |
| SWIFT0005 | `BookingAvailability` | Pending · `ios/SmarterDog/BookingAvailability.swift` |
| SWIFT0006 | `BookingCancel` | Pending · `ios/SmarterDog/BookingCancel.swift` |
| SWIFT0007 | `BookingConfirm` | Pending · `ios/SmarterDog/BookingConfirm.swift` |
| SWIFT0008 | `BookingFlowModel` | Pending · `ios/SmarterDog/BookingFlowModel.swift` |
| SWIFT0009 | `BookingFlowView` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFT0010 | `BookingModels` | Pending · `ios/SmarterDog/BookingModels.swift` |
| SWIFT0011 | `BookingReminder` | Pending · `ios/SmarterDog/BookingReminder.swift` |
| SWIFT0012 | `BookingServices` | Pending · `ios/SmarterDog/BookingServices.swift` |
| SWIFT0013 | `BookingTimes` | Pending · `ios/SmarterDog/BookingTimes.swift` |
| SWIFT0014 | `BookingWizard` | Pending · `ios/SmarterDog/BookingWizard.swift` |
| SWIFT0015 | `CancelFlowModel` | Pending · `ios/SmarterDog/CancelFlowModel.swift` |
| SWIFT0016 | `CapacityEngine` | Pending · `ios/SmarterDog/CapacityEngine.swift` |
| SWIFT0017 | `CustomerPush` | Pending · `ios/SmarterDog/CustomerPush.swift` |
| SWIFT0018 | `DogPhotoClient` | Pending · `ios/SmarterDog/DogPhotoClient.swift` |
| SWIFT0019 | `DogsModels` | Pending · `ios/SmarterDog/DogsModels.swift` |
| SWIFT0020 | `HomeModels` | Pending · `ios/SmarterDog/HomeModels.swift` |
| SWIFT0021 | `LiveBookingDebug` | Pending · `ios/SmarterDog/LiveBookingDebug.swift` |
| SWIFT0022 | `MessengerClient` | Pending · `ios/SmarterDog/MessengerClient.swift` |
| SWIFT0023 | `RescheduleFlow` | Pending · `ios/SmarterDog/RescheduleFlow.swift` |
| SWIFT0024 | `SalonClient` | Pending · `ios/SmarterDog/SalonClient.swift` |
| SWIFT0025 | `SampleCancellationClient` | Pending · `ios/SmarterDog/SampleCancellationClient.swift` |
| SWIFT0026 | `SessionClient` | Pending · `ios/SmarterDog/SessionClient.swift` |
| SWIFT0027 | `StaffDayModels` | Pending · `ios/SmarterDog/StaffDayModels.swift` |
| SWIFT0028 | `StaffDiaryModel` | Pending · `ios/SmarterDog/StaffDiaryModel.swift` |
| SWIFT0029 | `StaffPush` | Pending · `ios/SmarterDog/StaffPush.swift` |
| SWIFT0030 | `StaffTerminal` | Pending · `ios/SmarterDog/StaffTerminal.swift` |
| SWIFT0031 | `StaffTodayModel` | Pending · `ios/SmarterDog/StaffTodayModel.swift` |
| SWIFT0032 | `SupabaseBookingClient` | Pending · `ios/SmarterDog/SupabaseBookingClient.swift` |
| SWIFT0033 | `SupabaseConfig` | Pending · `ios/SmarterDog/SupabaseConfig.swift` |
| SWIFT0034 | `SupabaseDepositClient` | Pending · `ios/SmarterDog/SupabaseDepositClient.swift` |
| SWIFT0035 | `SupabaseDogsClient` | Pending · `ios/SmarterDog/SupabaseDogsClient.swift` |
| SWIFT0036 | `SupabaseHomeClient` | Pending · `ios/SmarterDog/SupabaseHomeClient.swift` |
| SWIFT0037 | `SupabasePushClient` | Pending · `ios/SmarterDog/SupabasePushClient.swift` |
| SWIFT0038 | `SupabaseSessionClient` | Pending · `ios/SmarterDog/SupabaseSessionClient.swift` |
| SWIFT0039 | `SupabaseStaffDayClient` | Pending · `ios/SmarterDog/SupabaseStaffDayClient.swift` |
| SWIFT0040 | `SupabaseStaffDiaryClient` | Pending · `ios/SmarterDog/SupabaseStaffDiaryClient.swift` |

## SWIFTUI

| ID | Name or binding | Location |
|---|---|---|
| SWIFTUI0001 | `AccountErrorView` | Pending · `ios/SmarterDog/RootView.swift` |
| SWIFTUI0002 | `AccountView` | Pending · `ios/SmarterDog/CustomerShell.swift` |
| SWIFTUI0003 | `ActionPane` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| SWIFTUI0004 | `AdaptivePair` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| SWIFTUI0005 | `AdaptiveScreen` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| SWIFTUI0006 | `AddToCalendarLink` | Pending · `ios/SmarterDog/CalendarEventSheet.swift` |
| SWIFTUI0007 | `AsyncDogPhoto` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0008 | `BookGroomView` | Pending · `ios/SmarterDog/BookGroomView.swift` |
| SWIFTUI0009 | `BookedView` | Pending · `ios/SmarterDog/BookedView.swift` |
| SWIFTUI0010 | `BookingFlowView` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFTUI0011 | `BrandLogo` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0012 | `BrandStripe` | Pending · `ios/SmarterDog/Decorations.swift` |
| SWIFTUI0013 | `CalendarAddSheet` | Pending · `ios/SmarterDog/CalendarEventSheet.swift` |
| SWIFTUI0014 | `CancelSheet` | Pending · `ios/SmarterDog/CancelSheet.swift` |
| SWIFTUI0015 | `ChatBubble` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0016 | `ConnectedRootView` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| SWIFTUI0017 | `CustomerHomeLoader` | Pending · `ios/SmarterDog/CustomerShell.swift` |
| SWIFTUI0018 | `CustomerHomeScreen` | Pending · `ios/SmarterDog/CustomerHomeScreen.swift` |
| SWIFTUI0019 | `CustomerHomeView` | Pending · `ios/SmarterDog/HomeView.swift` |
| SWIFTUI0020 | `CustomerShell` | Pending · `ios/SmarterDog/CustomerShell.swift` |
| SWIFTUI0021 | `DateChoiceRow` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFTUI0022 | `DateTile` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0023 | `DebugBookingsList` | Pending · `ios/SmarterDog/LiveBookingDebug.swift` |
| SWIFTUI0024 | `DepositPaymentView` | Pending · `ios/SmarterDog/DepositPaymentView.swift` |
| SWIFTUI0025 | `DogChip` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0026 | `DogChoiceRow` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFTUI0027 | `DogEditorSheet` | Pending · `ios/SmarterDog/DogsView.swift` |
| SWIFTUI0028 | `DogListRow` | Pending · `ios/SmarterDog/DogsView.swift` |
| SWIFTUI0029 | `DogPhotoView` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0030 | `DogProfileView` | Pending · `ios/SmarterDog/DogProfileView.swift` |
| SWIFTUI0031 | `DogRowView` | Pending · `ios/SmarterDog/HomeView.swift` |
| SWIFTUI0032 | `DogWordmark` | Pending · `ios/SmarterDog/Decorations.swift` |
| SWIFTUI0033 | `DogsView` | Pending · `ios/SmarterDog/DogsView.swift` |
| SWIFTUI0034 | `ErrorNote` | Pending · `ios/SmarterDog/SignInView.swift` |
| SWIFTUI0035 | `FlyerStripe` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0036 | `GroomCard` | Pending · `ios/SmarterDog/HomeView.swift` |
| SWIFTUI0037 | `HandwrittenLine` | Pending · `ios/SmarterDog/Decorations.swift` |
| SWIFTUI0038 | `HatchedFill` | Pending · `ios/SmarterDog/StaffDiaryView.swift` |
| SWIFTUI0039 | `HeroTitle` | Pending · `ios/SmarterDog/Decorations.swift` |
| SWIFTUI0040 | `HighlightedWord` | Pending · `ios/SmarterDog/Decorations.swift` |
| SWIFTUI0041 | `Highlighter` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0042 | `IconCircle` | Pending · `ios/SmarterDog/Decorations.swift` |
| SWIFTUI0043 | `LastMinuteRow` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFTUI0044 | `LiveBookingDebugView` | Pending · `ios/SmarterDog/LiveBookingDebug.swift` |
| SWIFTUI0045 | `LiveStaffTodayDebugView` | Pending · `ios/SmarterDog/LiveBookingDebug.swift` |
| SWIFTUI0046 | `MascotBadge` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0047 | `MascotCircle` | Pending · `ios/SmarterDog/Decorations.swift` |
| SWIFTUI0048 | `MasterDetailPair` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| SWIFTUI0049 | `MessageScreen` | Pending · `ios/SmarterDog/RootView.swift` |
| SWIFTUI0050 | `MessagesView` | Pending · `ios/SmarterDog/MessagesView.swift` |
| SWIFTUI0051 | `NeedsConfigurationView` | Pending · `ios/SmarterDog/RootView.swift` |
| SWIFTUI0052 | `NoteRow` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0053 | `PageTitle` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0054 | `PaperScreen` | Pending · `ios/SmarterDog/SignInView.swift` |
| SWIFTUI0055 | `PendingApprovalView` | Pending · `ios/SmarterDog/RootView.swift` |
| SWIFTUI0056 | `PrimaryButton` | Pending · `ios/SmarterDog/SignInView.swift` |
| SWIFTUI0057 | `ReadingScroll` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| SWIFTUI0058 | `RootView` | Pending · `ios/SmarterDog/RootView.swift` |
| SWIFTUI0059 | `SampleCancellationView` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| SWIFTUI0060 | `ScreenPairReader` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| SWIFTUI0061 | `SectionLabel` | Pending · `ios/SmarterDog/HomeView.swift` |
| SWIFTUI0062 | `SecurityCheckView` | Pending · `ios/SmarterDog/SecurityCheckView.swift` |
| SWIFTUI0063 | `SelectionTick` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0064 | `ServiceChoiceRow` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFTUI0065 | `ServiceTile` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0066 | `SignInView` | Pending · `ios/SmarterDog/SignInView.swift` |
| SWIFTUI0067 | `SizeChip` | Pending · `ios/SmarterDog/HomeView.swift` |
| SWIFTUI0068 | `SmarterDogApp` | Pending · `ios/SmarterDog/SmarterDogApp.swift` |
| SWIFTUI0069 | `StaffBannerView` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0070 | `StaffBrandBar` | Pending · `ios/SmarterDog/Decorations.swift` |
| SWIFTUI0071 | `StaffCalendarSheet` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0072 | `StaffCheckoutAmountEditor` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0073 | `StaffCollectedDetail` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0074 | `StaffCollectedRowView` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0075 | `StaffCollectionNoticeSheet` | Pending · `ios/SmarterDog/StaffCollectionNoticeSheet.swift` |
| SWIFTUI0076 | `StaffDayRowView` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0077 | `StaffDaySummaryPane` | Pending · `ios/SmarterDog/StaffDaySummaryPane.swift` |
| SWIFTUI0078 | `StaffDiaryCard` | Pending · `ios/SmarterDog/StaffDiaryView.swift` |
| SWIFTUI0079 | `StaffDiarySummaryPane` | Pending · `ios/SmarterDog/StaffDiarySummaryPane.swift` |
| SWIFTUI0080 | `StaffDiaryView` | Pending · `ios/SmarterDog/StaffDiaryView.swift` |
| SWIFTUI0081 | `StaffDismissAttempt` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0082 | `StaffListDivider` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0083 | `StaffListSection` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0084 | `StaffMoreView` | Pending · `ios/SmarterDog/StaffRootView.swift` |
| SWIFTUI0085 | `StaffRootView` | Pending · `ios/SmarterDog/StaffRootView.swift` |
| SWIFTUI0086 | `StaffRowCircle` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0087 | `StaffRowDetail` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0088 | `StaffSheetCloseButton` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0089 | `StaffStatusPill` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0090 | `StaffSummaryCard` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0091 | `StaffTerminalPanel` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0092 | `StaffTodayRowView` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0093 | `StaffTodayView` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0094 | `StaffWebsiteLink` | Pending · `ios/SmarterDog/StaffTodayView.swift` |
| SWIFTUI0095 | `StatusPill` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0096 | `StatusScreen` | Pending · `ios/SmarterDog/RootView.swift` |
| SWIFTUI0097 | `StepDots` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFTUI0098 | `StepTitle` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0099 | `SummaryRow` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFTUI0100 | `SwashUnderline` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0101 | `TapedPolaroid` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0102 | `TextLink` | Pending · `ios/SmarterDog/SignInView.swift` |
| SWIFTUI0103 | `TimeCapsule` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0104 | `TimeChoiceRow` | Pending · `ios/SmarterDog/BookingFlowView.swift` |
| SWIFTUI0105 | `TurnstileWebView` | Pending · `ios/SmarterDog/SecurityCheckView.swift` |
| SWIFTUI0106 | `UpcomingGroomsSection` | Pending · `ios/SmarterDog/HomeView.swift` |
| SWIFTUI0107 | `UpperPaneReader` | Pending · `ios/SmarterDog/AdaptiveScreen.swift` |
| SWIFTUI0108 | `V2Field` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0109 | `V2IconButton` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0110 | `V2Label` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0111 | `V2PrimaryButton` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0112 | `V2SizeChip` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0113 | `V2TextLink` | Pending · `ios/SmarterDog/CustomerV2.swift` |
| SWIFTUI0114 | `WordmarkAccent` | Pending · `ios/SmarterDog/Decorations.swift` |

## SWITCH

| ID | Name or binding | Location |
|---|---|---|
| SWITCH0001 | `public.ai_whatsapp_settings.enabled` | Pending · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql` |
| SWITCH0002 | `public.ai_whatsapp_settings.singleton` | Pending · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql` |
| SWITCH0003 | `public.app_booking_access.singleton` | Pending · `supabase/migrations/20261214090000_customer_app_booking_switch.sql` |
| SWITCH0004 | `public.booking_capacity_audit.is_staff` | Pending · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql` |
| SWITCH0005 | `public.booking_capacity_audit.staff_capacity_override` | Pending · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql` |
| SWITCH0006 | `public.booking_capacity_audit.v_enforce` | Pending · `supabase/migrations/20260519050000_capacity_trigger_advisory_lock_and_diag.sql` |
| SWITCH0007 | `public.booking_capacity_audit.v_override` | Pending · `supabase/migrations/20260519050000_capacity_trigger_advisory_lock_and_diag.sql` |
| SWITCH0008 | `public.booking_denials.alternative_shown` | Pending · `supabase/migrations/20260702181000_booking_denials.sql` |
| SWITCH0009 | `public.booking_denials.alternative_taken` | Pending · `supabase/migrations/20260702181000_booking_denials.sql` |
| SWITCH0010 | `public.booking_policy_settings.allow_customer_cancellations` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| SWITCH0011 | `public.booking_policy_settings.allow_customer_rescheduling` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| SWITCH0012 | `public.booking_policy_settings.allow_repeat_booking` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| SWITCH0013 | `public.booking_policy_settings.auto_confirm` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| SWITCH0014 | `public.booking_policy_settings.customer_intake_enabled` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| SWITCH0015 | `public.booking_policy_settings.show_customer_history` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| SWITCH0016 | `public.booking_policy_settings.singleton` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| SWITCH0017 | `public.booking_visits.is_last_minute` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| SWITCH0018 | `public.bookings.confirmed` | Pending · `supabase/migrations/20260330095217_phase5_schema.sql` |
| SWITCH0019 | `public.bookings.deposit_required` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| SWITCH0020 | `public.bookings.staff_capacity_override` | Pending · `supabase/migrations/20260518100000_staff_capacity_override_column.sql` |
| SWITCH0021 | `public.calendar_feed_tokens.is_active` | Pending · `supabase/migrations/20260414022635_calendar_feed_tokens.sql` |
| SWITCH0022 | `public.day_settings.is_open` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| SWITCH0023 | `public.device_tokens.notifications_enabled` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| SWITCH0024 | `public.dogs.is_pregnant` | Pending · `supabase/migrations/20260623130000_dog_pregnancy_gate.sql` |
| SWITCH0025 | `public.dogs.neutered` | Pending · `supabase/migrations/20260609140000_join_the_pack_signup.sql` |
| SWITCH0026 | `public.emergency_closure_reservations.opened_by_closure` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| SWITCH0027 | `public.emergency_closure_reservations.prior_day_is_open` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| SWITCH0028 | `public.emergency_closure_reservations.staffing_authorised` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| SWITCH0029 | `public.emergency_closure_reservations.was_normally_closed` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| SWITCH0030 | `public.emergency_closures.allow_partial_manual_resolution` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| SWITCH0031 | `public.humans.ai_whatsapp_allowed` | Pending · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql` |
| SWITCH0032 | `public.humans.deposit_required` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| SWITCH0033 | `public.humans.email_opted_out` | Pending · `supabase/migrations/20260505210721_humans_opt_out_columns.sql` |
| SWITCH0034 | `public.humans.sms` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| SWITCH0035 | `public.humans.sms_opted_out` | Pending · `supabase/migrations/20260505210721_humans_opt_out_columns.sql` |
| SWITCH0036 | `public.humans.whatsapp` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| SWITCH0037 | `public.humans.whatsapp_opted_out` | Pending · `supabase/migrations/20260505210721_humans_opt_out_columns.sql` |
| SWITCH0038 | `public.salon_config.enforce_server_capacity` | Pending · `supabase/migrations/20260331083432_capacity_trigger.sql` |
| SWITCH0039 | `public.salon_holidays.enabled` | Pending · `supabase/migrations/20260905141035_scheduled_holiday_notices.sql` |
| SWITCH0040 | `public.salon_todos.done` | Pending · `supabase/migrations/20260422013402_create_salon_todos_table.sql` |
| SWITCH0041 | `public.slack_alerts.dry_run` | Pending · `supabase/migrations/20260915120000_slack_alerts_ledger.sql` |
| SWITCH0042 | `public.staff_alert_prefs.cancellation` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| SWITCH0043 | `public.staff_alert_prefs.messages` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| SWITCH0044 | `public.staff_alert_prefs.new_booking` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| SWITCH0045 | `public.staff_alert_prefs.new_client` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| SWITCH0046 | `public.staff_alert_prefs.reschedule` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| SWITCH0047 | `public.staff_alert_prefs.waitlist` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| SWITCH0048 | `public.staff_collection_notice_claims.recorded` | Pending · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql` |
| SWITCH0049 | `public.whatsapp_conversations.auto_send_enabled` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| SWITCH0050 | `public.whatsapp_conversations.autonomous_booking_enabled` | Pending · `supabase/migrations/20260512140000_whatsapp_autonomous_booking.sql` |
| SWITCH0051 | `public.whatsapp_drafts.auto_send_eligible` | Pending · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql` |
| SWITCH0052 | `public.whatsapp_drafts.handoff_required` | Pending · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql` |
| SWITCH0053 | `public.whatsapp_drafts.requires_approval` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| SWITCH0054 | `public.whatsapp_events.signature_valid` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| SWITCH0055 | `smarter_dog_private.booking_change_reviews.auto_confirm` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| SWITCH0056 | `smarter_dog_private.staff_reschedule_operations.capacity_override` | Pending · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql` |

## TABLE

| ID | Name or binding | Location |
|---|---|---|
| TABLE0001 | `public.ai_whatsapp_settings` | Pending · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql` |
| TABLE0002 | `public.app_booking_access` | Pending · `supabase/migrations/20261214090000_customer_app_booking_switch.sql` |
| TABLE0003 | `public.app_booking_testers` | Pending · `supabase/migrations/20261214090000_customer_app_booking_switch.sql` |
| TABLE0004 | `public.app_conversations` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| TABLE0005 | `public.app_messages` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| TABLE0006 | `public.app_settings` | Pending · `supabase/migrations/20260424003835_whatsapp_agent_config.sql` |
| TABLE0007 | `public.booking_capacity_audit` | Pending · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql` |
| TABLE0008 | `public.booking_change_destination_reservations` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0009 | `public.booking_change_requests` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0010 | `public.booking_customer_contact_events` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0011 | `public.booking_denials` | Pending · `supabase/migrations/20260702181000_booking_denials.sql` |
| TABLE0012 | `public.booking_deposit_bank_instruction_versions` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| TABLE0013 | `public.booking_deposit_money_reconciliations` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0014 | `public.booking_deposit_transfer_reservations` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0015 | `public.booking_events` | Pending · `supabase/migrations/20260520250000_booking_events.sql` |
| TABLE0016 | `public.booking_financial_ledger` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0017 | `public.booking_funnel_events` | Pending · `supabase/migrations/20260704120000_booking_funnel_events.sql` |
| TABLE0018 | `public.booking_late_deposit_satisfaction_requests` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0019 | `public.booking_legacy_money_audit` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0020 | `public.booking_lineages` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TABLE0021 | `public.booking_payment_history` | Pending · `supabase/migrations/20260927160000_booking_payment_history.sql` |
| TABLE0022 | `public.booking_policy_audit` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0023 | `public.booking_policy_incident_audit` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0024 | `public.booking_policy_incidents` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0025 | `public.booking_policy_settings` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| TABLE0026 | `public.booking_policy_settings_audit` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| TABLE0027 | `public.booking_policy_versions` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TABLE0028 | `public.booking_refund_calendar_coverage` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0029 | `public.booking_refund_non_working_days` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0030 | `public.booking_service_prepayment_reconciliations` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0031 | `public.booking_terms_publication_versions` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| TABLE0032 | `public.booking_visit_backfill_reconciliation_audit` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TABLE0033 | `public.booking_visit_deposits` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0034 | `public.booking_visit_service_payments` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0035 | `public.booking_visits` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TABLE0036 | `public.bookings` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TABLE0037 | `public.calendar_feed_tokens` | Pending · `supabase/migrations/20260414022635_calendar_feed_tokens.sql` |
| TABLE0038 | `public.customer_booking_rule_overrides` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0039 | `public.customer_credit_reservations` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0040 | `public.customer_phone_lookup_attempts` | Pending · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql` |
| TABLE0041 | `public.customer_trusted_contacts` | Pending · `supabase/migrations/20261115120100_customer_trusted_contacts.sql` |
| TABLE0042 | `public.dashboard_summary_cache` | Pending · `supabase/migrations/20260520230000_dashboard_summary_cache.sql` |
| TABLE0043 | `public.data_access_log` | Pending · `supabase/migrations/20260413140454_security_hardening.sql` |
| TABLE0044 | `public.day_settings` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TABLE0045 | `public.deposit_payments` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| TABLE0046 | `public.device_tokens` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| TABLE0047 | `public.dogs` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TABLE0048 | `public.emergency_closure_events` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0049 | `public.emergency_closure_reservations` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0050 | `public.emergency_closure_visits` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0051 | `public.emergency_closures` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0052 | `public.groom_photos` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| TABLE0053 | `public.human_trusted_contacts` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TABLE0054 | `public.humans` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TABLE0055 | `public.notification_dismissals` | Pending · `supabase/migrations/20260624120000_notification_dismissals.sql` |
| TABLE0056 | `public.notification_log` | Pending · `supabase/migrations/20260403160647_notification_log.sql` |
| TABLE0057 | `public.retention_marks` | Pending · `supabase/migrations/20260702182000_retention_marks.sql` |
| TABLE0058 | `public.salon_config` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TABLE0059 | `public.salon_holidays` | Pending · `supabase/migrations/20260905141035_scheduled_holiday_notices.sql` |
| TABLE0060 | `public.salon_todos` | Pending · `supabase/migrations/20260422013402_create_salon_todos_table.sql` |
| TABLE0061 | `public.signup_dog_photos` | Pending · `supabase/migrations/20261206154954_cross_breed_signup.sql` |
| TABLE0062 | `public.slack_alerts` | Pending · `supabase/migrations/20260915120000_slack_alerts_ledger.sql` |
| TABLE0063 | `public.square_terminal_checkouts` | Pending · `supabase/migrations/20261218120000_square_terminal_checkouts.sql` |
| TABLE0064 | `public.staff_alert_prefs` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| TABLE0065 | `public.staff_collection_notice_claims` | Pending · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql` |
| TABLE0066 | `public.staff_dog_care` | Pending · `supabase/migrations/20261216220000_staff_dog_care.sql` |
| TABLE0067 | `public.staff_profiles` | Pending · `supabase/migrations/20260330095135_auth_staff_profiles.sql` |
| TABLE0068 | `public.staff_push_subscriptions` | Pending · `supabase/migrations/20260625130000_staff_web_push.sql` |
| TABLE0069 | `public.waitlist_entries` | Pending · `supabase/migrations/20260408013725_waitlist.sql` |
| TABLE0070 | `public.whatsapp_ai_action_audit` | Pending · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql` |
| TABLE0071 | `public.whatsapp_booking_actions` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TABLE0072 | `public.whatsapp_conversations` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TABLE0073 | `public.whatsapp_drafts` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TABLE0074 | `public.whatsapp_events` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TABLE0075 | `public.whatsapp_flow_sessions` | Pending · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql` |
| TABLE0076 | `public.whatsapp_manage_sessions` | Pending · `supabase/migrations/20260619130000_whatsapp_manage_booking.sql` |
| TABLE0077 | `public.whatsapp_messages` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TABLE0078 | `public.whatsapp_opt_out_reenables` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| TABLE0079 | `public.whatsapp_reschedule_receipts` | Pending · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql` |
| TABLE0080 | `public.whatsapp_stop_applications` | Pending · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql` |
| TABLE0081 | `public.whatsapp_templates` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TABLE0082 | `smarter_dog_private.booking_change_reviews` | Pending · `supabase/migrations/20260726144004_customer_visit_commands.sql` |
| TABLE0083 | `smarter_dog_private.booking_command_receipts` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TABLE0084 | `smarter_dog_private.customer_cancellation_receipts` | Pending · `supabase/migrations/20260712115759_legal_risk_tranche1.sql` |
| TABLE0085 | `smarter_dog_private.customer_reschedule_receipts` | Pending · `supabase/migrations/20260719182343_atomic_customer_reschedule.sql` |
| TABLE0086 | `smarter_dog_private.emergency_rebooking_claims` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0087 | `smarter_dog_private.emergency_rebooking_invitations` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0088 | `smarter_dog_private.emergency_rebooking_notification_attempts` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0089 | `smarter_dog_private.emergency_rebooking_notifications` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0090 | `smarter_dog_private.emergency_rebooking_rate_limits` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0091 | `smarter_dog_private.emergency_rebooking_receipts` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TABLE0092 | `smarter_dog_private.late_cancellation_history` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| TABLE0093 | `smarter_dog_private.late_cancellation_history_audit` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| TABLE0094 | `smarter_dog_private.mcp_customer_grants` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TABLE0095 | `smarter_dog_private.mcp_pending_confirmations` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TABLE0096 | `smarter_dog_private.policy_milestones` | Pending · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql` |
| TABLE0097 | `smarter_dog_private.staff_reschedule_attempt_events` | Pending · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql` |
| TABLE0098 | `smarter_dog_private.staff_reschedule_intents` | Pending · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql` |
| TABLE0099 | `smarter_dog_private.staff_reschedule_operations` | Pending · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql` |
| TABLE0100 | `smarter_dog_private.staff_reschedule_reviews` | Pending · `supabase/migrations/20261211111932_staff_reschedule_reconciliation.sql` |

## TOOL

| ID | Name or binding | Location |
|---|---|---|
| TOOL0001 | `confirm_booking` | Pending · `mcp/customerTools.ts` |
| TOOL0002 | `confirm_cancel` | Pending · `mcp/customerTools.ts` |
| TOOL0003 | `confirm_reschedule` | Pending · `mcp/customerTools.ts` |
| TOOL0004 | `disconnect_account` | Pending · `mcp/customerTools.ts` |
| TOOL0005 | `find_available_appointments` | Pending · `mcp/customerTools.ts` |
| TOOL0006 | `get_profile` | Pending · `mcp/customerTools.ts` |
| TOOL0007 | `get_salon_information` | Pending · `mcp/booking.ts` |
| TOOL0008 | `list_my_dogs` | Pending · `mcp/customerTools.ts` |
| TOOL0009 | `list_my_upcoming_bookings` | Pending · `mcp/customerTools.ts` |
| TOOL0010 | `list_services_and_prices` | Pending · `mcp/customerTools.ts` |
| TOOL0011 | `manage_bookings` | Pending · `mcp/booking.ts` |
| TOOL0012 | `open_staff_diary` | Pending · `mcp/booking.ts` |
| TOOL0013 | `prepare_booking` | Pending · `mcp/customerTools.ts` |
| TOOL0014 | `prepare_cancel` | Pending · `mcp/customerTools.ts` |
| TOOL0015 | `prepare_reschedule` | Pending · `mcp/customerTools.ts` |
| TOOL0016 | `suggest_grooming_days` | Pending · `mcp/booking.ts` |

## TRIGGER

| ID | Name or binding | Location |
|---|---|---|
| TRIGGER0001 | `public.app_conversations / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0002 | `public.app_conversations / app_conversations_updated` | Pending · `supabase/migrations/20261122170000_app_messaging.sql` |
| TRIGGER0003 | `public.app_messages / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0004 | `public.booking_change_requests / ct_booking_change_request` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0005 | `public.booking_change_requests / trg_guard_booking_change_request_destination` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0006 | `public.booking_change_requests / trg_guard_change_request_emergency_reserved` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| TRIGGER0007 | `public.booking_customer_contact_events / trg_check_booking_contact_event` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0008 | `public.booking_deposit_bank_instruction_versions / trg_guard_bank_instructions` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| TRIGGER0009 | `public.booking_deposit_transfer_reservations / ct_booking_deposit_transfer` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0010 | `public.booking_events / trg_slack_alerts_booking_event` | Pending · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql` |
| TRIGGER0011 | `public.booking_events / trg_staff_push_booking_event` | Pending · `supabase/migrations/20260625140000_staff_web_push_triggers.sql` |
| TRIGGER0012 | `public.booking_financial_ledger / trg_guard_booking_financial_ledger` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0013 | `public.booking_legacy_money_audit / trg_guard_booking_legacy_money_audit` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0014 | `public.booking_lineages / booking_lineages_updated` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0015 | `public.booking_policy_audit / trg_guard_booking_policy_audit` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0016 | `public.booking_policy_incident_audit / trg_guard_booking_policy_incident_audit` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0017 | `public.booking_policy_settings_audit / trg_guard_booking_policy_settings_audit` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| TRIGGER0018 | `public.booking_policy_versions / trg_guard_booking_policy_versions` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0019 | `public.booking_terms_publication_versions / trg_guard_terms_publications` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| TRIGGER0020 | `public.booking_visit_backfill_reconciliation_audit / trg_guard_backfill_reconciliation_audit` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0021 | `public.booking_visit_deposits / booking_visit_deposits_updated` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0022 | `public.booking_visit_deposits / ct_booking_visit_deposit_evidence` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0023 | `public.booking_visit_service_payments / trg_guard_booking_visit_service_payments` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0024 | `public.booking_visits / booking_visits_row_revision` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0025 | `public.booking_visits / booking_visits_updated` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0026 | `public.booking_visits / ct_booking_visit_axes` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0027 | `public.booking_visits / ct_booking_visit_lineage_edges` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0028 | `public.booking_visits / trg_guard_booking_visit_linkage` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0029 | `public.booking_visits / trg_guard_booking_visit_terms_ack` | Pending · `supabase/migrations/20260726144008_staff_prepayment_and_terms_notice.sql` |
| TRIGGER0030 | `public.booking_visits / trg_guard_booking_visit_terms_snapshot` | Pending · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql` |
| TRIGGER0031 | `public.booking_visits / zz_sync_visit_completion_on_confirmation` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| TRIGGER0032 | `public.bookings / a_enforce_emergency_reservation` | Pending · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql` |
| TRIGGER0033 | `public.bookings / aa_classify_same_day_customer_cancellation` | Pending · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql` |
| TRIGGER0034 | `public.bookings / aa_ensure_legacy_booking_visit` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0035 | `public.bookings / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0036 | `public.bookings / aa_reassign_legacy_booking_visit` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0037 | `public.bookings / bookings_updated` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TRIGGER0038 | `public.bookings / clear_cancellation_cause` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| TRIGGER0039 | `public.bookings / ct_booking_visit_consistency` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0040 | `public.bookings / finish_waitlist_offer` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| TRIGGER0041 | `public.bookings / notify_booking_cancelled_trigger` | Pending · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql` |
| TRIGGER0042 | `public.bookings / stamp_cancellation_event` | Pending · `supabase/migrations/20261213120000_cancellation_retry_claims.sql` |
| TRIGGER0043 | `public.bookings / trg_apply_square_deposit_on_booking_status` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| TRIGGER0044 | `public.bookings / trg_attach_carried_square_deposit` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| TRIGGER0045 | `public.bookings / trg_bookings_advance_staff_revision` | Pending · `supabase/migrations/20261128123000_staff_booking_revision.sql` |
| TRIGGER0046 | `public.bookings / trg_bookings_set_snapshots` | Pending · `supabase/migrations/20260513120000_booking_breed_owner_snapshots.sql` |
| TRIGGER0047 | `public.bookings / trg_emit_booking_created_event` | Pending · `supabase/migrations/20260617120000_booking_events_actor.sql` |
| TRIGGER0048 | `public.bookings / trg_emit_booking_update_event` | Pending · `supabase/migrations/20260617120000_booking_events_actor.sql` |
| TRIGGER0049 | `public.bookings / trg_enforce_booking_calendar` | Pending · `supabase/migrations/20260615160000_booking_integrity_hardening.sql` |
| TRIGGER0050 | `public.bookings / trg_enforce_dog_not_pregnant` | Pending · `supabase/migrations/20260623130000_dog_pregnancy_gate.sql` |
| TRIGGER0051 | `public.bookings / trg_enforce_human_slot_blocks` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| TRIGGER0052 | `public.bookings / trg_flag_deposit_after_no_show` | Pending · `supabase/migrations/20261122160000_no_show_sets_deposit_required.sql` |
| TRIGGER0053 | `public.bookings / trg_hold_payment_while_on_terminal` | Pending · `supabase/migrations/20261222020000_square_terminal_payment_hold.sql` |
| TRIGGER0054 | `public.bookings / trg_log_booking_capacity_event` | Pending · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql` |
| TRIGGER0055 | `public.bookings / trg_notify_booking_insert` | Pending · `supabase/migrations/20260506153101_fix_security_notifications_status.sql` |
| TRIGGER0056 | `public.bookings / trg_on_booking_completed_change` | Pending · `supabase/migrations/20260627160000_booking_completion.sql` |
| TRIGGER0057 | `public.bookings / trg_on_booking_completed_insert` | Pending · `supabase/migrations/20260709120000_booking_completion_insert_coverage.sql` |
| TRIGGER0058 | `public.bookings / trg_record_booking_payment_history` | Pending · `supabase/migrations/20260927160000_booking_payment_history.sql` |
| TRIGGER0059 | `public.bookings / trg_reset_reminder_on_reschedule` | Pending · `supabase/migrations/20260706120000_reset_reminder_on_reschedule.sql` |
| TRIGGER0060 | `public.bookings / trg_set_booking_completed_at` | Pending · `supabase/migrations/20260627160000_booking_completion.sql` |
| TRIGGER0061 | `public.bookings / trg_set_booking_completed_at_insert` | Pending · `supabase/migrations/20260709120000_booking_completion_insert_coverage.sql` |
| TRIGGER0062 | `public.bookings / trg_set_booking_creator` | Pending · `supabase/migrations/20260627150000_booking_creator.sql` |
| TRIGGER0063 | `public.bookings / trg_set_booking_deposit_received_at` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| TRIGGER0064 | `public.bookings / trg_set_booking_lifecycle_timestamps` | Pending · `supabase/migrations/20260702180000_booking_lifecycle_timestamps.sql` |
| TRIGGER0065 | `public.bookings / trg_set_booking_paid_at` | Pending · `supabase/migrations/20260704130000_payment_method_and_paid_at.sql` |
| TRIGGER0066 | `public.bookings / trg_stamp_booking_deposit` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| TRIGGER0067 | `public.bookings / trg_stamp_booking_deposit_reschedule` | Pending · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql` |
| TRIGGER0068 | `public.bookings / trg_validate_booking_capacity` | Pending · `supabase/migrations/20260331083432_capacity_trigger.sql` |
| TRIGGER0069 | `public.bookings / z_waitlist_offer` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| TRIGGER0070 | `public.bookings / zz_guard_active_booking_on_closed_day` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| TRIGGER0071 | `public.bookings / zz_sync_legacy_booking_visit` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| TRIGGER0072 | `public.bookings / zz_sync_visit_completion` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
| TRIGGER0073 | `public.calendar_feed_tokens / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0074 | `public.customer_credit_reservations / ct_customer_credit_reservation` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0075 | `public.customer_credit_reservations / customer_credit_reservations_updated` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| TRIGGER0076 | `public.customer_trusted_contacts / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0077 | `public.day_settings / aa_guard_holiday_diary` | Pending · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql` |
| TRIGGER0078 | `public.day_settings / day_settings_updated` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TRIGGER0079 | `public.day_settings / trg_guard_day_closure_has_tasks` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| TRIGGER0080 | `public.deposit_payments / trg_dispatch_square_deposit_refund` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| TRIGGER0081 | `public.device_tokens / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0082 | `public.device_tokens / device_tokens_updated` | Pending · `supabase/migrations/20261122120000_ios_device_tokens.sql` |
| TRIGGER0083 | `public.dogs / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0084 | `public.dogs / dogs_updated` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TRIGGER0085 | `public.dogs / trg_dogs_size_check_todo` | Pending · `supabase/migrations/20261008120000_dog_size_check_todo.sql` |
| TRIGGER0086 | `public.emergency_closure_reservations / emergency_closure_reservations_updated` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TRIGGER0087 | `public.emergency_closure_visits / emergency_closure_visits_updated` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TRIGGER0088 | `public.emergency_closures / emergency_closures_updated` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TRIGGER0089 | `public.groom_photos / groom_photos_updated` | Pending · `supabase/migrations/20260422012809_groom_photos.sql` |
| TRIGGER0090 | `public.humans / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0091 | `public.humans / humans_deactivate_tokens_on_unlink` | Pending · `supabase/migrations/20260521130000_deactivate_calendar_tokens_on_unlink.sql` |
| TRIGGER0092 | `public.humans / humans_stamp_opt_out_timestamps` | Pending · `supabase/migrations/20260505210721_humans_opt_out_columns.sql` |
| TRIGGER0093 | `public.humans / humans_updated` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TRIGGER0094 | `public.humans / trg_humans_apply_number_opt_out` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| TRIGGER0095 | `public.humans / trg_humans_guard_whatsapp_reenable` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| TRIGGER0096 | `public.humans / trg_humans_refresh_size_check_todos` | Pending · `supabase/migrations/20261008120000_dog_size_check_todo.sql` |
| TRIGGER0097 | `public.humans / trg_prevent_customer_critical_update` | Pending · `supabase/migrations/20260414163119_restrict_customer_self_update.sql` |
| TRIGGER0098 | `public.humans / trg_reassign_deposit_payments_before_human_delete` | Pending · `supabase/migrations/20261212153400_square_deposit_payments.sql` |
| TRIGGER0099 | `public.notification_log / check_cancellation_claim` | Pending · `supabase/migrations/20261213120000_cancellation_retry_claims.sql` |
| TRIGGER0100 | `public.notification_log / trg_reconcile_notification_log_row_with_meta` | Pending · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql` |
| TRIGGER0101 | `public.retention_marks / retention_marks_updated` | Pending · `supabase/migrations/20260702182000_retention_marks.sql` |
| TRIGGER0102 | `public.salon_config / salon_config_updated` | Pending · `supabase/migrations/20260330095121_initial_schema.sql` |
| TRIGGER0103 | `public.salon_todos / trg_guard_closure_rearrangement_task` | Pending · `supabase/migrations/20260728214151_closure_integrity.sql` |
| TRIGGER0104 | `public.salon_todos / trg_salon_todos_keep_size_check_done` | Pending · `supabase/migrations/20261008120000_dog_size_check_todo.sql` |
| TRIGGER0105 | `public.salon_todos / trg_staff_push_signup_review` | Pending · `supabase/migrations/20260625140000_staff_web_push_triggers.sql` |
| TRIGGER0106 | `public.staff_profiles / staff_profiles_updated` | Pending · `supabase/migrations/20260330095135_auth_staff_profiles.sql` |
| TRIGGER0107 | `public.waitlist_entries / aa_guard_oauth_write` | Pending · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql` |
| TRIGGER0108 | `public.waitlist_entries / check_waitlist_join` | Pending · `supabase/migrations/20261216100000_customer_waitlist.sql` |
| TRIGGER0109 | `public.waitlist_entries / on_waitlist_insert` | Pending · `supabase/migrations/20260413135120_waitlist_pg_net_trigger.sql` |
| TRIGGER0110 | `public.waitlist_entries / trg_staff_push_waitlist_joined` | Pending · `supabase/migrations/20260625140000_staff_web_push_triggers.sql` |
| TRIGGER0111 | `public.whatsapp_booking_actions / whatsapp_booking_actions_updated` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TRIGGER0112 | `public.whatsapp_conversations / trg_supersede_drafts_on_conversation_close` | Pending · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql` |
| TRIGGER0113 | `public.whatsapp_conversations / trg_whatsapp_conversation_apply_opt_out` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| TRIGGER0114 | `public.whatsapp_conversations / trg_whatsapp_conversation_guard_stop` | Pending · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql` |
| TRIGGER0115 | `public.whatsapp_conversations / trg_whatsapp_conversation_supersede_stop_acks` | Pending · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql` |
| TRIGGER0116 | `public.whatsapp_conversations / trg_whatsapp_conversations_reopen_on_new_inbound` | Pending · `supabase/migrations/20260614120000_clear_snooze_on_inbound.sql` |
| TRIGGER0117 | `public.whatsapp_conversations / whatsapp_agent_state_revision` | Pending · `supabase/migrations/20261002140000_whatsapp_agent_state_revision.sql` |
| TRIGGER0118 | `public.whatsapp_conversations / whatsapp_conversations_updated` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TRIGGER0119 | `public.whatsapp_drafts / trg_whatsapp_drafts_guard_stop_ack` | Pending · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql` |
| TRIGGER0120 | `public.whatsapp_drafts / trg_whatsapp_drafts_guard_stop_ack_restore` | Pending · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql` |
| TRIGGER0121 | `public.whatsapp_drafts / whatsapp_drafts_updated` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TRIGGER0122 | `public.whatsapp_events / whatsapp_events_fire_agent` | Pending · `supabase/migrations/20260424001657_whatsapp_agent_trigger.sql` |
| TRIGGER0123 | `public.whatsapp_messages / trg_reconcile_notification_log_on_meta_delivery` | Pending · `supabase/migrations/20261101120000_notification_log_reconcile_meta_delivery.sql` |
| TRIGGER0124 | `public.whatsapp_messages / trg_reconcile_notification_log_on_meta_failure` | Pending · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql` |
| TRIGGER0125 | `public.whatsapp_messages / trg_staff_push_inbound_message` | Pending · `supabase/migrations/20260625140000_staff_web_push_triggers.sql` |
| TRIGGER0126 | `public.whatsapp_messages / trg_supersede_drafts_on_new_inbound` | Pending · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql` |
| TRIGGER0127 | `public.whatsapp_messages / trg_whatsapp_last_message` | Pending · `supabase/migrations/20260623120000_whatsapp_last_message.sql` |
| TRIGGER0128 | `public.whatsapp_messages / whatsapp_messages_bump_unread` | Pending · `supabase/migrations/20260424021708_whatsapp_unread_count_fix.sql` |
| TRIGGER0129 | `public.whatsapp_messages / whatsapp_messages_sync_last_outbound` | Pending · `supabase/migrations/20260427145146_whatsapp_last_outbound_at.sql` |
| TRIGGER0130 | `public.whatsapp_reschedule_receipts / trg_guard_whatsapp_reschedule_receipt` | Pending · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql` |
| TRIGGER0131 | `public.whatsapp_templates / whatsapp_templates_updated` | Pending · `supabase/migrations/20260424001635_whatsapp_schema.sql` |
| TRIGGER0132 | `smarter_dog_private.emergency_rebooking_notifications / emergency_rebooking_notifications_updated` | Pending · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql` |
| TRIGGER0133 | `smarter_dog_private.late_cancellation_history / audit_late_cancellation` | Pending · `supabase/migrations/20261001160000_late_cancellation_history.sql` |
| TRIGGER0134 | `smarter_dog_private.staff_reschedule_intents / record_staff_reschedule_attempt_event` | Pending · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql` |

## UI

| ID | Name or binding | Location |
|---|---|---|
| UI0001 | `src/App.jsx / App` | Pending · `src/App.jsx` |
| UI0002 | `src/App.jsx / AuthedApp` | Pending · `src/App.jsx` |
| UI0003 | `src/App.jsx / LoginPage` | Pending · `src/App.jsx` |
| UI0004 | `src/App.jsx / StaffAccessDeniedPage` | Pending · `src/App.jsx` |
| UI0005 | `src/CustomerApp.jsx / BookingWizard` | Pending · `src/CustomerApp.jsx` |
| UI0006 | `src/CustomerApp.jsx / CustomerApp` | Pending · `src/CustomerApp.jsx` |
| UI0007 | `src/CustomerApp.jsx / CustomerAuthedApp` | Pending · `src/CustomerApp.jsx` |
| UI0008 | `src/CustomerApp.jsx / CustomerDashboard` | Pending · `src/CustomerApp.jsx` |
| UI0009 | `src/CustomerApp.jsx / CustomerRoutes` | Pending · `src/CustomerApp.jsx` |
| UI0010 | `src/CustomerApp.jsx / EmergencyRebookPage` | Pending · `src/CustomerApp.jsx` |
| UI0011 | `src/CustomerApp.jsx / JoinThePackOnboarding` | Pending · `src/CustomerApp.jsx` |
| UI0012 | `src/CustomerApp.jsx / JoinThePackWelcome` | Pending · `src/CustomerApp.jsx` |
| UI0013 | `src/CustomerApp.jsx / PendingApprovalGate` | Pending · `src/CustomerApp.jsx` |
| UI0014 | `src/CustomerApp.jsx / ProfileGate` | Pending · `src/CustomerApp.jsx` |
| UI0015 | `src/CustomerApp.jsx / SetPasswordGate` | Pending · `src/CustomerApp.jsx` |
| UI0016 | `src/components/CustomerUnavailablePage.jsx / CustomerUnavailablePage` | Pending · `src/components/CustomerUnavailablePage.jsx` |
| UI0017 | `src/components/StaffCare.jsx / StaffCare` | Pending · `src/components/StaffCare.jsx` |
| UI0018 | `src/components/StaffMisconfiguredPage.jsx / StaffMisconfiguredPage` | Pending · `src/components/StaffMisconfiguredPage.jsx` |
| UI0019 | `src/components/StaffSearch.tsx / SearchDialog` | Pending · `src/components/StaffSearch.tsx` |
| UI0020 | `src/components/StaffSearch.tsx / StaffSearch` | Pending · `src/components/StaffSearch.tsx` |
| UI0021 | `src/components/auth/CustomerLoginPage.jsx / CustomerLoginPage` | Pending · `src/components/auth/CustomerLoginPage.jsx` |
| UI0022 | `src/components/auth/DogSilhouetteScatter.jsx / DogSilhouetteScatter` | Pending · `src/components/auth/DogSilhouetteScatter.jsx` |
| UI0023 | `src/components/auth/LoginPage.jsx / CaptchaUnavailable` | Pending · `src/components/auth/LoginPage.jsx` |
| UI0024 | `src/components/auth/LoginPage.jsx / LoginPage` | Pending · `src/components/auth/LoginPage.jsx` |
| UI0025 | `src/components/auth/LoginPage.jsx / PortalShell` | Pending · `src/components/auth/LoginPage.jsx` |
| UI0026 | `src/components/auth/ResetPasswordPage.jsx / ResetPasswordPage` | Pending · `src/components/auth/ResetPasswordPage.jsx` |
| UI0027 | `src/components/booking/BlockedSeatCell.jsx / BlockedSeatCell` | Pending · `src/components/booking/BlockedSeatCell.jsx` |
| UI0028 | `src/components/booking/BookingCardNew.jsx / AlertsPopover` | Pending · `src/components/booking/BookingCardNew.jsx` |
| UI0029 | `src/components/booking/BookingCardNew.jsx / BookingCardNew` | Pending · `src/components/booking/BookingCardNew.jsx` |
| UI0030 | `src/components/booking/BookingCardNew.jsx / BookingDetailModal` | Pending · `src/components/booking/BookingCardNew.jsx` |
| UI0031 | `src/components/booking/CapacityOverrideDialog.jsx / CapacityOverrideDialog` | Pending · `src/components/booking/CapacityOverrideDialog.jsx` |
| UI0032 | `src/components/booking/ClosureCard.jsx / ClosureCard` | Pending · `src/components/booking/ClosureCard.jsx` |
| UI0033 | `src/components/booking/GhostSeat.jsx / BlockMenu` | Pending · `src/components/booking/GhostSeat.jsx` |
| UI0034 | `src/components/booking/GhostSeat.jsx / GhostSeat` | Pending · `src/components/booking/GhostSeat.jsx` |
| UI0035 | `src/components/booking/NeedsAttentionFrame.jsx / NeedsAttentionFrame` | Pending · `src/components/booking/NeedsAttentionFrame.jsx` |
| UI0036 | `src/components/booking/RearrangeFrame.jsx / RearrangeFrame` | Pending · `src/components/booking/RearrangeFrame.jsx` |
| UI0037 | `src/components/booking/SlotGrid.jsx / SlotGrid` | Pending · `src/components/booking/SlotGrid.jsx` |
| UI0038 | `src/components/booking/SlotRowMenu.jsx / SlotRowMenu` | Pending · `src/components/booking/SlotRowMenu.jsx` |
| UI0039 | `src/components/customer/AddToCalendarButton.tsx / AddToCalendarButton` | Pending · `src/components/customer/AddToCalendarButton.tsx` |
| UI0040 | `src/components/customer/AppointmentsSection.jsx / AppointmentsSection` | Pending · `src/components/customer/AppointmentsSection.jsx` |
| UI0041 | `src/components/customer/BookingCard.jsx / AppointmentCard` | Pending · `src/components/customer/BookingCard.jsx` |
| UI0042 | `src/components/customer/BookingCard.jsx / BookingCard` | Pending · `src/components/customer/BookingCard.jsx` |
| UI0043 | `src/components/customer/BookingCard.jsx / ChangeNote` | Pending · `src/components/customer/BookingCard.jsx` |
| UI0044 | `src/components/customer/BookingCard.jsx / NextSlotPanel` | Pending · `src/components/customer/BookingCard.jsx` |
| UI0045 | `src/components/customer/BookingCard.jsx / WhatsAppLink` | Pending · `src/components/customer/BookingCard.jsx` |
| UI0046 | `src/components/customer/CalendarSubscribeModal.tsx / CalendarSubscribeModal` | Pending · `src/components/customer/CalendarSubscribeModal.tsx` |
| UI0047 | `src/components/customer/CustomerDashboard.jsx / CustomerDashboard` | Pending · `src/components/customer/CustomerDashboard.jsx` |
| UI0048 | `src/components/customer/DepositHoldInstructions.tsx / CopyDetails` | Pending · `src/components/customer/DepositHoldInstructions.tsx` |
| UI0049 | `src/components/customer/DepositHoldInstructions.tsx / DepositHoldInstructions` | Pending · `src/components/customer/DepositHoldInstructions.tsx` |
| UI0050 | `src/components/customer/DepositHoldInstructions.tsx / DepositNotices` | Pending · `src/components/customer/DepositHoldInstructions.tsx` |
| UI0051 | `src/components/customer/DogsSection.jsx / DogAvatar` | Pending · `src/components/customer/DogsSection.jsx` |
| UI0052 | `src/components/customer/DogsSection.jsx / DogRow` | Pending · `src/components/customer/DogsSection.jsx` |
| UI0053 | `src/components/customer/DogsSection.jsx / DogsSection` | Pending · `src/components/customer/DogsSection.jsx` |
| UI0054 | `src/components/customer/MyDetailsCard.jsx / DetailRow` | Pending · `src/components/customer/MyDetailsCard.jsx` |
| UI0055 | `src/components/customer/MyDetailsCard.jsx / MyDetailsCard` | Pending · `src/components/customer/MyDetailsCard.jsx` |
| UI0056 | `src/components/customer/TrustedHumansSection.jsx / ContactForm` | Pending · `src/components/customer/TrustedHumansSection.jsx` |
| UI0057 | `src/components/customer/TrustedHumansSection.jsx / PersonRow` | Pending · `src/components/customer/TrustedHumansSection.jsx` |
| UI0058 | `src/components/customer/TrustedHumansSection.jsx / TrustedHumansList` | Pending · `src/components/customer/TrustedHumansSection.jsx` |
| UI0059 | `src/components/customer/TrustedHumansSection.jsx / TrustedHumansSection` | Pending · `src/components/customer/TrustedHumansSection.jsx` |
| UI0060 | `src/components/customer/booking/AddDogInline.tsx / AddDogInline` | Pending · `src/components/customer/booking/AddDogInline.tsx` |
| UI0061 | `src/components/customer/booking/BookedScreen.tsx / BookedScreen` | Pending · `src/components/customer/booking/BookedScreen.tsx` |
| UI0062 | `src/components/customer/booking/BookedScreen.tsx / SuccessFigure` | Pending · `src/components/customer/booking/BookedScreen.tsx` |
| UI0063 | `src/components/customer/booking/BookingConfirmation.tsx / BookingConfirmation` | Pending · `src/components/customer/booking/BookingConfirmation.tsx` |
| UI0064 | `src/components/customer/booking/BookingRecovery.tsx / BookingRecovery` | Pending · `src/components/customer/booking/BookingRecovery.tsx` |
| UI0065 | `src/components/customer/booking/BookingSummarySidebar.tsx / BookingSummarySidebar` | Pending · `src/components/customer/booking/BookingSummarySidebar.tsx` |
| UI0066 | `src/components/customer/booking/BookingTerminalScreen.tsx / BookingTerminalScreen` | Pending · `src/components/customer/booking/BookingTerminalScreen.tsx` |
| UI0067 | `src/components/customer/booking/BookingWizard.tsx / BookingForm` | Pending · `src/components/customer/booking/BookingWizard.tsx` |
| UI0068 | `src/components/customer/booking/BookingWizard.tsx / BookingWizard` | Pending · `src/components/customer/booking/BookingWizard.tsx` |
| UI0069 | `src/components/customer/booking/CustomerWaitlist.tsx / CustomerWaitlist` | Pending · `src/components/customer/booking/CustomerWaitlist.tsx` |
| UI0070 | `src/components/customer/booking/CustomerWaitlist.tsx / WaitlistDialog` | Pending · `src/components/customer/booking/CustomerWaitlist.tsx` |
| UI0071 | `src/components/customer/booking/DateSelection.tsx / DateSelection` | Pending · `src/components/customer/booking/DateSelection.tsx` |
| UI0072 | `src/components/customer/booking/DogSelection.tsx / DogPortrait` | Pending · `src/components/customer/booking/DogSelection.tsx` |
| UI0073 | `src/components/customer/booking/DogSelection.tsx / DogSelection` | Pending · `src/components/customer/booking/DogSelection.tsx` |
| UI0074 | `src/components/customer/booking/MobileBookingEstimate.tsx / MobileBookingEstimate` | Pending · `src/components/customer/booking/MobileBookingEstimate.tsx` |
| UI0075 | `src/components/customer/booking/NoticeScreens.tsx / InvalidRescheduleScreen` | Pending · `src/components/customer/booking/NoticeScreens.tsx` |
| UI0076 | `src/components/customer/booking/NoticeScreens.tsx / RequestSentScreen` | Pending · `src/components/customer/booking/NoticeScreens.tsx` |
| UI0077 | `src/components/customer/booking/NoticeScreens.tsx / WaitlistScreen` | Pending · `src/components/customer/booking/NoticeScreens.tsx` |
| UI0078 | `src/components/customer/booking/RepeatBookingNotice.tsx / RepeatBookingNotice` | Pending · `src/components/customer/booking/RepeatBookingNotice.tsx` |
| UI0079 | `src/components/customer/booking/SavedBookingReceipt.tsx / SavedBookingReceipt` | Pending · `src/components/customer/booking/SavedBookingReceipt.tsx` |
| UI0080 | `src/components/customer/booking/ServiceSelection.tsx / ServiceSelection` | Pending · `src/components/customer/booking/ServiceSelection.tsx` |
| UI0081 | `src/components/customer/booking/SlotSelection.tsx / SlotSelection` | Pending · `src/components/customer/booking/SlotSelection.tsx` |
| UI0082 | `src/components/customer/booking/SuccessShell.tsx / BackToDashboardButton` | Pending · `src/components/customer/booking/SuccessShell.tsx` |
| UI0083 | `src/components/customer/booking/SuccessShell.tsx / SuccessShell` | Pending · `src/components/customer/booking/SuccessShell.tsx` |
| UI0084 | `src/components/customer/booking/TerminalNotice.tsx / TerminalNotice` | Pending · `src/components/customer/booking/TerminalNotice.tsx` |
| UI0085 | `src/components/customer/booking/WizardTick.tsx / WizardTick` | Pending · `src/components/customer/booking/WizardTick.tsx` |
| UI0086 | `src/components/customer/onboarding/AddressPicker.jsx / AddressPicker` | Pending · `src/components/customer/onboarding/AddressPicker.jsx` |
| UI0087 | `src/components/customer/onboarding/AddressPicker.jsx / SearchAttribution` | Pending · `src/components/customer/onboarding/AddressPicker.jsx` |
| UI0088 | `src/components/customer/onboarding/JoinThePackOnboarding.jsx / JoinThePackOnboarding` | Pending · `src/components/customer/onboarding/JoinThePackOnboarding.jsx` |
| UI0089 | `src/components/customer/onboarding/JoinThePackWelcome.jsx / JoinThePackWelcome` | Pending · `src/components/customer/onboarding/JoinThePackWelcome.jsx` |
| UI0090 | `src/components/customer/onboarding/PendingApprovalGate.jsx / PendingApprovalGate` | Pending · `src/components/customer/onboarding/PendingApprovalGate.jsx` |
| UI0091 | `src/components/customer/onboarding/ProfileGate.jsx / ProfileGate` | Pending · `src/components/customer/onboarding/ProfileGate.jsx` |
| UI0092 | `src/components/customer/onboarding/SetPasswordGate.jsx / SetPasswordGate` | Pending · `src/components/customer/onboarding/SetPasswordGate.jsx` |
| UI0093 | `src/components/customer/rebook/EmergencyRebookPage.jsx / EmergencyRebookPage` | Pending · `src/components/customer/rebook/EmergencyRebookPage.jsx` |
| UI0094 | `src/components/dashboard/AgentFailuresCard.jsx / AgentFailuresCard` | Pending · `src/components/dashboard/AgentFailuresCard.jsx` |
| UI0095 | `src/components/dashboard/BookingGridControls.jsx / BookingGridControls` | Pending · `src/components/dashboard/BookingGridControls.jsx` |
| UI0096 | `src/components/dashboard/BookingHistoryCard.jsx / BookingHistoryCard` | Pending · `src/components/dashboard/BookingHistoryCard.jsx` |
| UI0097 | `src/components/dashboard/BookingMainPanel.jsx / BookingMainPanel` | Pending · `src/components/dashboard/BookingMainPanel.jsx` |
| UI0098 | `src/components/dashboard/CapacityCard.jsx / CapacityCard` | Pending · `src/components/dashboard/CapacityCard.jsx` |
| UI0099 | `src/components/dashboard/DashboardShell.jsx / DashboardShell` | Pending · `src/components/dashboard/DashboardShell.jsx` |
| UI0100 | `src/components/dashboard/DaySettingsDrawer.jsx / DaySettingsDrawer` | Pending · `src/components/dashboard/DaySettingsDrawer.jsx` |
| UI0101 | `src/components/dashboard/DeliveryFailuresCard.jsx / DeliveryFailuresCard` | Pending · `src/components/dashboard/DeliveryFailuresCard.jsx` |
| UI0102 | `src/components/dashboard/EmptyDayPanel.jsx / EmptyDayPanel` | Pending · `src/components/dashboard/EmptyDayPanel.jsx` |
| UI0103 | `src/components/dashboard/LeftSidebar.jsx / LeftSidebar` | Pending · `src/components/dashboard/LeftSidebar.jsx` |
| UI0104 | `src/components/dashboard/MiniCalendarCard.jsx / MiniCalendarCard` | Pending · `src/components/dashboard/MiniCalendarCard.jsx` |
| UI0105 | `src/components/dashboard/OverviewDrawer.jsx / OverviewDrawer` | Pending · `src/components/dashboard/OverviewDrawer.jsx` |
| UI0106 | `src/components/dashboard/RightRailCalmRow.jsx / RightRailCalmRow` | Pending · `src/components/dashboard/RightRailCalmRow.jsx` |
| UI0107 | `src/components/dashboard/RightRailCard.jsx / RightRailCard` | Pending · `src/components/dashboard/RightRailCard.jsx` |
| UI0108 | `src/components/dashboard/RightWorkflowSidebar.jsx / RightWorkflowSidebar` | Pending · `src/components/dashboard/RightWorkflowSidebar.jsx` |
| UI0109 | `src/components/dashboard/SidebarCard.jsx / SidebarCard` | Pending · `src/components/dashboard/SidebarCard.jsx` |
| UI0110 | `src/components/dashboard/StaffRescheduleReviews.tsx / ReviewForm` | Pending · `src/components/dashboard/StaffRescheduleReviews.tsx` |
| UI0111 | `src/components/dashboard/StaffRescheduleReviews.tsx / ReviewsPanel` | Pending · `src/components/dashboard/StaffRescheduleReviews.tsx` |
| UI0112 | `src/components/dashboard/StaffRescheduleReviews.tsx / StaffRescheduleReviews` | Pending · `src/components/dashboard/StaffRescheduleReviews.tsx` |
| UI0113 | `src/components/dashboard/TodoListCard.jsx / TodoListCard` | Pending · `src/components/dashboard/TodoListCard.jsx` |
| UI0114 | `src/components/dashboard/TomorrowRemindersCard.jsx / TomorrowRemindersCard` | Pending · `src/components/dashboard/TomorrowRemindersCard.jsx` |
| UI0115 | `src/components/dashboard/UtilityTabs.jsx / UtilityTabs` | Pending · `src/components/dashboard/UtilityTabs.jsx` |
| UI0116 | `src/components/dashboard/WaitlistCard.jsx / WaitlistCard` | Pending · `src/components/dashboard/WaitlistCard.jsx` |
| UI0117 | `src/components/dashboard/WeekOverviewCard.jsx / WeekOverviewCard` | Pending · `src/components/dashboard/WeekOverviewCard.jsx` |
| UI0118 | `src/components/dashboard/WeeklyRevenueCard.jsx / WeeklyRevenueCard` | Pending · `src/components/dashboard/WeeklyRevenueCard.jsx` |
| UI0119 | `src/components/dashboard/WhatsAppInboxCard.jsx / WhatsAppInboxCard` | Pending · `src/components/dashboard/WhatsAppInboxCard.jsx` |
| UI0120 | `src/components/dashboard/WorkflowStatusStrip.jsx / WorkflowStatusStrip` | Pending · `src/components/dashboard/WorkflowStatusStrip.jsx` |
| UI0121 | `src/components/dev/BookingWizardShellPreview.jsx / BookingWizardShellPreview` | Pending · `src/components/dev/BookingWizardShellPreview.jsx` |
| UI0122 | `src/components/dev/ComposePreview.jsx / ComposePreview` | Pending · `src/components/dev/ComposePreview.jsx` |
| UI0123 | `src/components/dev/CustomerDashboardCardsPreview.jsx / CustomerDashboardCardsPreview` | Pending · `src/components/dev/CustomerDashboardCardsPreview.jsx` |
| UI0124 | `src/components/dev/DevConnectionBanner.jsx / DevConnectionBanner` | Pending · `src/components/dev/DevConnectionBanner.jsx` |
| UI0125 | `src/components/dev/NewClientPreview.jsx / NewClientPreview` | Pending · `src/components/dev/NewClientPreview.jsx` |
| UI0126 | `src/components/dev/RightRailPreview.jsx / RightRailPreview` | Pending · `src/components/dev/RightRailPreview.jsx` |
| UI0127 | `src/components/dev/UiKitchenSink.jsx / UiKitchenSink` | Pending · `src/components/dev/UiKitchenSink.jsx` |
| UI0128 | `src/components/emergency/EmergencyClosureDashboardStage.jsx / EmergencyClosureDashboardStage` | Pending · `src/components/emergency/EmergencyClosureDashboardStage.jsx` |
| UI0129 | `src/components/emergency/EmergencyClosureSetupStages.jsx / EmergencyClosureSetupStages` | Pending · `src/components/emergency/EmergencyClosureSetupStages.jsx` |
| UI0130 | `src/components/emergency/EmergencyRebookingModal.jsx / EmergencyRebookingModal` | Pending · `src/components/emergency/EmergencyRebookingModal.jsx` |
| UI0131 | `src/components/layout/AppContextRow.jsx / AppContextRow` | Pending · `src/components/layout/AppContextRow.jsx` |
| UI0132 | `src/components/layout/AppToolbar.jsx / AppToolbar` | Pending · `src/components/layout/AppToolbar.jsx` |
| UI0133 | `src/components/layout/CalendarTabs.jsx / CalendarTabs` | Pending · `src/components/layout/CalendarTabs.jsx` |
| UI0134 | `src/components/layout/ClosedDayView.jsx / ClosedDayView` | Pending · `src/components/layout/ClosedDayView.jsx` |
| UI0135 | `src/components/layout/DayTab.jsx / DayTab` | Pending · `src/components/layout/DayTab.jsx` |
| UI0136 | `src/components/layout/MobileNavStrip.jsx / MobileNavStrip` | Pending · `src/components/layout/MobileNavStrip.jsx` |
| UI0137 | `src/components/layout/StaffModals.jsx / AddDogModal` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0138 | `src/components/layout/StaffModals.jsx / BookingDetailModal` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0139 | `src/components/layout/StaffModals.jsx / CollectionNoticeModal` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0140 | `src/components/layout/StaffModals.jsx / DatePickerModal` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0141 | `src/components/layout/StaffModals.jsx / DogCardModal` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0142 | `src/components/layout/StaffModals.jsx / FreedSpaceWaitlistPrompt` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0143 | `src/components/layout/StaffModals.jsx / HumanCardModal` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0144 | `src/components/layout/StaffModals.jsx / NewBookingModal` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0145 | `src/components/layout/StaffModals.jsx / NewClientWizard` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0146 | `src/components/layout/StaffModals.jsx / StaffModals` | Pending · `src/components/layout/StaffModals.jsx` |
| UI0147 | `src/components/layout/StaffRoutes.jsx / BookingWizardShellPreview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0148 | `src/components/layout/StaffRoutes.jsx / CashUpView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0149 | `src/components/layout/StaffRoutes.jsx / ComposePreview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0150 | `src/components/layout/StaffRoutes.jsx / CustomerDashboardCardsPreview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0151 | `src/components/layout/StaffRoutes.jsx / DogsView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0152 | `src/components/layout/StaffRoutes.jsx / HumansView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0153 | `src/components/layout/StaffRoutes.jsx / InboxView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0154 | `src/components/layout/StaffRoutes.jsx / NeedsAttentionView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0155 | `src/components/layout/StaffRoutes.jsx / NewClientPreview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0156 | `src/components/layout/StaffRoutes.jsx / ReportsInsightsView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0157 | `src/components/layout/StaffRoutes.jsx / ReportsLayout` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0158 | `src/components/layout/StaffRoutes.jsx / RightRailPreview` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0159 | `src/components/layout/StaffRoutes.jsx / SettingsView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0160 | `src/components/layout/StaffRoutes.jsx / StaffRoutes` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0161 | `src/components/layout/StaffRoutes.jsx / TodayView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0162 | `src/components/layout/StaffRoutes.jsx / WeekCalendarView` | Pending · `src/components/layout/StaffRoutes.jsx` |
| UI0163 | `src/components/layout/WeekCalendarView.jsx / BroadcastMessageModal` | Pending · `src/components/layout/WeekCalendarView.jsx` |
| UI0164 | `src/components/layout/WeekCalendarView.jsx / CloseTimesDialog` | Pending · `src/components/layout/WeekCalendarView.jsx` |
| UI0165 | `src/components/layout/WeekCalendarView.jsx / EmergencyRebookingModal` | Pending · `src/components/layout/WeekCalendarView.jsx` |
| UI0166 | `src/components/layout/WeekCalendarView.jsx / RemindersModal` | Pending · `src/components/layout/WeekCalendarView.jsx` |
| UI0167 | `src/components/layout/WeekCalendarView.jsx / TodoModal` | Pending · `src/components/layout/WeekCalendarView.jsx` |
| UI0168 | `src/components/layout/WeekCalendarView.jsx / WaitlistModal` | Pending · `src/components/layout/WeekCalendarView.jsx` |
| UI0169 | `src/components/layout/WeekCalendarView.jsx / WeekCalendarView` | Pending · `src/components/layout/WeekCalendarView.jsx` |
| UI0170 | `src/components/modals/AddDogModal.jsx / AddDogModal` | Pending · `src/components/modals/AddDogModal.jsx` |
| UI0171 | `src/components/modals/AddHumanModal.jsx / AddHumanModal` | Pending · `src/components/modals/AddHumanModal.jsx` |
| UI0172 | `src/components/modals/BookingDetailModal.jsx / BookingDetailModal` | Pending · `src/components/modals/BookingDetailModal.jsx` |
| UI0173 | `src/components/modals/ChainBookingModal.jsx / ChainBookingModal` | Pending · `src/components/modals/ChainBookingModal.jsx` |
| UI0174 | `src/components/modals/CloseTimesDialog.jsx / CloseTimesDialog` | Pending · `src/components/modals/CloseTimesDialog.jsx` |
| UI0175 | `src/components/modals/ConfirmDeleteModal.jsx / ConfirmDeleteModal` | Pending · `src/components/modals/ConfirmDeleteModal.jsx` |
| UI0176 | `src/components/modals/ConfirmDialog.jsx / ConfirmDialog` | Pending · `src/components/modals/ConfirmDialog.jsx` |
| UI0177 | `src/components/modals/DatePickerModal.jsx / DatePickerModal` | Pending · `src/components/modals/DatePickerModal.jsx` |
| UI0178 | `src/components/modals/DogCardModal.jsx / DogCardModal` | Pending · `src/components/modals/DogCardModal.jsx` |
| UI0179 | `src/components/modals/FreedSpaceWaitlistPrompt.jsx / FreedSpaceWaitlistPrompt` | Pending · `src/components/modals/FreedSpaceWaitlistPrompt.jsx` |
| UI0180 | `src/components/modals/HumanCardModal.jsx / HumanCardModal` | Pending · `src/components/modals/HumanCardModal.jsx` |
| UI0181 | `src/components/modals/NewBookingModal.jsx / NewBookingModal` | Pending · `src/components/modals/NewBookingModal.jsx` |
| UI0182 | `src/components/modals/PhotoGalleryModal.jsx / PhotoGalleryModal` | Pending · `src/components/modals/PhotoGalleryModal.jsx` |
| UI0183 | `src/components/modals/PhotoLightbox.jsx / PhotoLightbox` | Pending · `src/components/modals/PhotoLightbox.jsx` |
| UI0184 | `src/components/modals/PhotoUploadModal.jsx / PhotoUploadModal` | Pending · `src/components/modals/PhotoUploadModal.jsx` |
| UI0185 | `src/components/modals/RecurringBookingModal.jsx / RecurringBookingModal` | Pending · `src/components/modals/RecurringBookingModal.jsx` |
| UI0186 | `src/components/modals/RemindersModal.jsx / RemindersModal` | Pending · `src/components/modals/RemindersModal.jsx` |
| UI0187 | `src/components/modals/RescheduleModal.jsx / RescheduleModal` | Pending · `src/components/modals/RescheduleModal.jsx` |
| UI0188 | `src/components/modals/TodoModal.jsx / ClosureRearrangementTodo` | Pending · `src/components/modals/TodoModal.jsx` |
| UI0189 | `src/components/modals/TodoModal.jsx / RescheduleRequestTodo` | Pending · `src/components/modals/TodoModal.jsx` |
| UI0190 | `src/components/modals/TodoModal.jsx / TodoModal` | Pending · `src/components/modals/TodoModal.jsx` |
| UI0191 | `src/components/modals/TodoModal.jsx / UnavailableTypedTodo` | Pending · `src/components/modals/TodoModal.jsx` |
| UI0192 | `src/components/modals/WaitlistModal.jsx / WaitlistModal` | Pending · `src/components/modals/WaitlistModal.jsx` |
| UI0193 | `src/components/modals/booking-detail/AppointmentDetailsCard.jsx / AppointmentDetailsCard` | Pending · `src/components/modals/booking-detail/AppointmentDetailsCard.jsx` |
| UI0194 | `src/components/modals/booking-detail/BookingActions.jsx / BookingActions` | Pending · `src/components/modals/booking-detail/BookingActions.jsx` |
| UI0195 | `src/components/modals/booking-detail/BookingAlerts.jsx / BookingAlerts` | Pending · `src/components/modals/booking-detail/BookingAlerts.jsx` |
| UI0196 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / BookingDetailOverlays` | Pending · `src/components/modals/booking-detail/BookingDetailOverlays.jsx` |
| UI0197 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / DatePickerModal` | Pending · `src/components/modals/booking-detail/BookingDetailOverlays.jsx` |
| UI0198 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / PhotoUploadModal` | Pending · `src/components/modals/booking-detail/BookingDetailOverlays.jsx` |
| UI0199 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / RecurringBookingModal` | Pending · `src/components/modals/booking-detail/BookingDetailOverlays.jsx` |
| UI0200 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / RescheduleModal` | Pending · `src/components/modals/booking-detail/BookingDetailOverlays.jsx` |
| UI0201 | `src/components/modals/booking-detail/BookingHeader.jsx / BookingHeader` | Pending · `src/components/modals/booking-detail/BookingHeader.jsx` |
| UI0202 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / BookingMetaFooters` | Pending · `src/components/modals/booking-detail/BookingMetaFooters.jsx` |
| UI0203 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / ConfirmedFooter` | Pending · `src/components/modals/booking-detail/BookingMetaFooters.jsx` |
| UI0204 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / CreatedByFooter` | Pending · `src/components/modals/booking-detail/BookingMetaFooters.jsx` |
| UI0205 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / OverrideAuditFooter` | Pending · `src/components/modals/booking-detail/BookingMetaFooters.jsx` |
| UI0206 | `src/components/modals/booking-detail/BookingReminderModal.jsx / BookingReminderModal` | Pending · `src/components/modals/booking-detail/BookingReminderModal.jsx` |
| UI0207 | `src/components/modals/booking-detail/BookingReminderModal.jsx / SendReminderModal` | Pending · `src/components/modals/booking-detail/BookingReminderModal.jsx` |
| UI0208 | `src/components/modals/booking-detail/BookingStatusBar.jsx / BookingStatusBar` | Pending · `src/components/modals/booking-detail/BookingStatusBar.jsx` |
| UI0209 | `src/components/modals/booking-detail/DeliveryFailureCard.jsx / DeliveryFailureCard` | Pending · `src/components/modals/booking-detail/DeliveryFailureCard.jsx` |
| UI0210 | `src/components/modals/booking-detail/DepositSection.jsx / DepositSection` | Pending · `src/components/modals/booking-detail/DepositSection.jsx` |
| UI0211 | `src/components/modals/booking-detail/ExitConfirmDialog.jsx / ExitConfirmDialog` | Pending · `src/components/modals/booking-detail/ExitConfirmDialog.jsx` |
| UI0212 | `src/components/modals/booking-detail/PaymentHistoryPanel.jsx / PaymentHistoryPanel` | Pending · `src/components/modals/booking-detail/PaymentHistoryPanel.jsx` |
| UI0213 | `src/components/modals/booking-detail/PaymentStateSection.jsx / PaymentStateSection` | Pending · `src/components/modals/booking-detail/PaymentStateSection.jsx` |
| UI0214 | `src/components/modals/booking-detail/PickupPersonField.jsx / PickupPersonField` | Pending · `src/components/modals/booking-detail/PickupPersonField.jsx` |
| UI0215 | `src/components/modals/booking-detail/ReminderCard.jsx / ReminderCard` | Pending · `src/components/modals/booking-detail/ReminderCard.jsx` |
| UI0216 | `src/components/modals/booking-detail/ReminderCard.jsx / StatusIcon` | Pending · `src/components/modals/booking-detail/ReminderCard.jsx` |
| UI0217 | `src/components/modals/booking-detail/ServicesAddonsCard.jsx / ServicesAddonsCard` | Pending · `src/components/modals/booking-detail/ServicesAddonsCard.jsx` |
| UI0218 | `src/components/modals/booking-detail/ServicesPaymentCard.jsx / ServicesPaymentCard` | Pending · `src/components/modals/booking-detail/ServicesPaymentCard.jsx` |
| UI0219 | `src/components/modals/booking-detail/shared.jsx / CardRow` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| UI0220 | `src/components/modals/booking-detail/shared.jsx / DetailRow` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| UI0221 | `src/components/modals/booking-detail/shared.jsx / FinanceLabel` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| UI0222 | `src/components/modals/booking-detail/shared.jsx / LogisticsLabel` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| UI0223 | `src/components/modals/booking-detail/shared.jsx / Row` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| UI0224 | `src/components/modals/booking-detail/shared.jsx / SectionCard` | Pending · `src/components/modals/booking-detail/shared.jsx` |
| UI0225 | `src/components/modals/collection-notice/CollectionNoticeModal.jsx / CollectionNoticeModal` | Pending · `src/components/modals/collection-notice/CollectionNoticeModal.jsx` |
| UI0226 | `src/components/modals/day-closure/BroadcastMessageModal.jsx / BroadcastMessageModal` | Pending · `src/components/modals/day-closure/BroadcastMessageModal.jsx` |
| UI0227 | `src/components/modals/dog-card/ConfirmReportedSize.jsx / ConfirmReportedSize` | Pending · `src/components/modals/dog-card/ConfirmReportedSize.jsx` |
| UI0228 | `src/components/modals/dog-card/DogCardActions.jsx / DogCardActions` | Pending · `src/components/modals/dog-card/DogCardActions.jsx` |
| UI0229 | `src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardLoading` | Pending · `src/components/modals/dog-card/DogCardFallbacks.jsx` |
| UI0230 | `src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardNotFound` | Pending · `src/components/modals/dog-card/DogCardFallbacks.jsx` |
| UI0231 | `src/components/modals/dog-card/DogCardHeader.jsx / DogCardHeader` | Pending · `src/components/modals/dog-card/DogCardHeader.jsx` |
| UI0232 | `src/components/modals/dog-card/DogChainBooking.jsx / ChainBookingModal` | Pending · `src/components/modals/dog-card/DogChainBooking.jsx` |
| UI0233 | `src/components/modals/dog-card/DogChainBooking.jsx / DogChainBooking` | Pending · `src/components/modals/dog-card/DogChainBooking.jsx` |
| UI0234 | `src/components/modals/dog-card/DogDetailsSection.jsx / DogDetailsSection` | Pending · `src/components/modals/dog-card/DogDetailsSection.jsx` |
| UI0235 | `src/components/modals/dog-card/DogPhotoGallery.jsx / DogPhotoGallery` | Pending · `src/components/modals/dog-card/DogPhotoGallery.jsx` |
| UI0236 | `src/components/modals/dog-card/DogProfile.jsx / AboutDog` | Pending · `src/components/modals/dog-card/DogProfile.jsx` |
| UI0237 | `src/components/modals/dog-card/DogProfile.jsx / DogProfile` | Pending · `src/components/modals/dog-card/DogProfile.jsx` |
| UI0238 | `src/components/modals/dog-card/DogProfile.jsx / HandlingAlerts` | Pending · `src/components/modals/dog-card/DogProfile.jsx` |
| UI0239 | `src/components/modals/dog-card/GroomingHistory.jsx / GroomingHistory` | Pending · `src/components/modals/dog-card/GroomingHistory.jsx` |
| UI0240 | `src/components/modals/dog-card/LastGroomPhoto.jsx / LastGroomPhoto` | Pending · `src/components/modals/dog-card/LastGroomPhoto.jsx` |
| UI0241 | `src/components/modals/human-card/AiMessagingPanel.jsx / AiMessagingPanel` | Pending · `src/components/modals/human-card/AiMessagingPanel.jsx` |
| UI0242 | `src/components/modals/human-card/AtAGlanceStrip.jsx / AtAGlanceStrip` | Pending · `src/components/modals/human-card/AtAGlanceStrip.jsx` |
| UI0243 | `src/components/modals/human-card/AtAGlanceStrip.jsx / Tile` | Pending · `src/components/modals/human-card/AtAGlanceStrip.jsx` |
| UI0244 | `src/components/modals/human-card/BookingRulesPanel.jsx / BookingRulesPanel` | Pending · `src/components/modals/human-card/BookingRulesPanel.jsx` |
| UI0245 | `src/components/modals/human-card/BookingRulesPanel.jsx / SlotRow` | Pending · `src/components/modals/human-card/BookingRulesPanel.jsx` |
| UI0246 | `src/components/modals/human-card/BookingRulesPanel.jsx / SlotSection` | Pending · `src/components/modals/human-card/BookingRulesPanel.jsx` |
| UI0247 | `src/components/modals/human-card/CancellationHistoryPanel.tsx / CancellationHistoryPanel` | Pending · `src/components/modals/human-card/CancellationHistoryPanel.tsx` |
| UI0248 | `src/components/modals/human-card/ContactPanel.jsx / ContactPanel` | Pending · `src/components/modals/human-card/ContactPanel.jsx` |
| UI0249 | `src/components/modals/human-card/ContactPanel.jsx / FieldInput` | Pending · `src/components/modals/human-card/ContactPanel.jsx` |
| UI0250 | `src/components/modals/human-card/ContactPanel.jsx / InlineRow` | Pending · `src/components/modals/human-card/ContactPanel.jsx` |
| UI0251 | `src/components/modals/human-card/DogPill.jsx / DogPill` | Pending · `src/components/modals/human-card/DogPill.jsx` |
| UI0252 | `src/components/modals/human-card/DogsPanel.jsx / DogRow` | Pending · `src/components/modals/human-card/DogsPanel.jsx` |
| UI0253 | `src/components/modals/human-card/DogsPanel.jsx / DogsPanel` | Pending · `src/components/modals/human-card/DogsPanel.jsx` |
| UI0254 | `src/components/modals/human-card/HumanBookingHistory.jsx / HumanBookingHistory` | Pending · `src/components/modals/human-card/HumanBookingHistory.jsx` |
| UI0255 | `src/components/modals/human-card/HumanCardConfirmDialogs.jsx / HumanCardConfirmDialogs` | Pending · `src/components/modals/human-card/HumanCardConfirmDialogs.jsx` |
| UI0256 | `src/components/modals/human-card/HumanCardFallbacks.jsx / HumanCardPending` | Pending · `src/components/modals/human-card/HumanCardFallbacks.jsx` |
| UI0257 | `src/components/modals/human-card/HumanEditFooter.jsx / HumanEditFooter` | Pending · `src/components/modals/human-card/HumanEditFooter.jsx` |
| UI0258 | `src/components/modals/human-card/HumanEventTimeline.jsx / HumanEventTimeline` | Pending · `src/components/modals/human-card/HumanEventTimeline.jsx` |
| UI0259 | `src/components/modals/human-card/HumanHeader.jsx / HumanHeader` | Pending · `src/components/modals/human-card/HumanHeader.jsx` |
| UI0260 | `src/components/modals/human-card/LinkDogActions.jsx / LinkDogActions` | Pending · `src/components/modals/human-card/LinkDogActions.jsx` |
| UI0261 | `src/components/modals/human-card/MergeHumanDialog.jsx / CompareColumn` | Pending · `src/components/modals/human-card/MergeHumanDialog.jsx` |
| UI0262 | `src/components/modals/human-card/MergeHumanDialog.jsx / MergeHumanDialog` | Pending · `src/components/modals/human-card/MergeHumanDialog.jsx` |
| UI0263 | `src/components/modals/human-card/MobileNewBookingBar.jsx / MobileNewBookingBar` | Pending · `src/components/modals/human-card/MobileNewBookingBar.jsx` |
| UI0264 | `src/components/modals/human-card/NoShowHistoryPanel.tsx / NoShowHistoryPanel` | Pending · `src/components/modals/human-card/NoShowHistoryPanel.tsx` |
| UI0265 | `src/components/modals/human-card/NotesPanel.jsx / NotesPanel` | Pending · `src/components/modals/human-card/NotesPanel.jsx` |
| UI0266 | `src/components/modals/human-card/PreferredContactPanel.jsx / Icon` | Pending · `src/components/modals/human-card/PreferredContactPanel.jsx` |
| UI0267 | `src/components/modals/human-card/PreferredContactPanel.jsx / PreferredContactPanel` | Pending · `src/components/modals/human-card/PreferredContactPanel.jsx` |
| UI0268 | `src/components/modals/human-card/RejectSignupDialog.jsx / RejectSignupDialog` | Pending · `src/components/modals/human-card/RejectSignupDialog.jsx` |
| UI0269 | `src/components/modals/human-card/SignupLinkDialogs.jsx / ClaimSignupDialog` | Pending · `src/components/modals/human-card/SignupLinkDialogs.jsx` |
| UI0270 | `src/components/modals/human-card/SignupLinkDialogs.jsx / PhoneLinkSignupDialog` | Pending · `src/components/modals/human-card/SignupLinkDialogs.jsx` |
| UI0271 | `src/components/modals/human-card/SignupLinkDialogs.jsx / SignupLinkDialogs` | Pending · `src/components/modals/human-card/SignupLinkDialogs.jsx` |
| UI0272 | `src/components/modals/human-card/SocialMediaPanel.jsx / HandleInput` | Pending · `src/components/modals/human-card/SocialMediaPanel.jsx` |
| UI0273 | `src/components/modals/human-card/SocialMediaPanel.jsx / Pill` | Pending · `src/components/modals/human-card/SocialMediaPanel.jsx` |
| UI0274 | `src/components/modals/human-card/SocialMediaPanel.jsx / SocialMediaPanel` | Pending · `src/components/modals/human-card/SocialMediaPanel.jsx` |
| UI0275 | `src/components/modals/human-card/WhatsAppStopNotice.jsx / WhatsAppStopNotice` | Pending · `src/components/modals/human-card/WhatsAppStopNotice.jsx` |
| UI0276 | `src/components/modals/new-booking/AvailabilityCalendar.jsx / AvailabilityCalendar` | Pending · `src/components/modals/new-booking/AvailabilityCalendar.jsx` |
| UI0277 | `src/components/modals/new-booking/BookingActions.jsx / BookingActions` | Pending · `src/components/modals/new-booking/BookingActions.jsx` |
| UI0278 | `src/components/modals/new-booking/BookingConfirmationSection.jsx / BookingConfirmationSection` | Pending · `src/components/modals/new-booking/BookingConfirmationSection.jsx` |
| UI0279 | `src/components/modals/new-booking/BookingFormFields.jsx / BookingFormFields` | Pending · `src/components/modals/new-booking/BookingFormFields.jsx` |
| UI0280 | `src/components/modals/new-booking/BookingReceipt.jsx / BookingReceipt` | Pending · `src/components/modals/new-booking/BookingReceipt.jsx` |
| UI0281 | `src/components/modals/new-booking/DogSearchSection.jsx / DogSearchSection` | Pending · `src/components/modals/new-booking/DogSearchSection.jsx` |
| UI0282 | `src/components/modals/new-booking/NotifyRecipientsDialog.jsx / NotifyRecipientsDialog` | Pending · `src/components/modals/new-booking/NotifyRecipientsDialog.jsx` |
| UI0283 | `src/components/modals/new-booking/NotifyRecipientsDialog.jsx / Row` | Pending · `src/components/modals/new-booking/NotifyRecipientsDialog.jsx` |
| UI0284 | `src/components/modals/new-booking/TimeSlotPicker.jsx / TimeSlotPicker` | Pending · `src/components/modals/new-booking/TimeSlotPicker.jsx` |
| UI0285 | `src/components/modals/new-client/NewClientWizard.jsx / NewClientWizard` | Pending · `src/components/modals/new-client/NewClientWizard.jsx` |
| UI0286 | `src/components/modals/new-client/ServiceAddonsPicker.jsx / ServiceAddonsPicker` | Pending · `src/components/modals/new-client/ServiceAddonsPicker.jsx` |
| UI0287 | `src/components/modals/new-client/StepCustomer.jsx / StepCustomer` | Pending · `src/components/modals/new-client/StepCustomer.jsx` |
| UI0288 | `src/components/modals/new-client/StepDogs.jsx / StepDogs` | Pending · `src/components/modals/new-client/StepDogs.jsx` |
| UI0289 | `src/components/modals/new-client/StepFirstBooking.jsx / StepFirstBooking` | Pending · `src/components/modals/new-client/StepFirstBooking.jsx` |
| UI0290 | `src/components/modals/send-reminder/EmailComposer.jsx / EmailComposer` | Pending · `src/components/modals/send-reminder/EmailComposer.jsx` |
| UI0291 | `src/components/modals/send-reminder/SendReminderModal.jsx / ChannelPill` | Pending · `src/components/modals/send-reminder/SendReminderModal.jsx` |
| UI0292 | `src/components/modals/send-reminder/SendReminderModal.jsx / SendReminderModal` | Pending · `src/components/modals/send-reminder/SendReminderModal.jsx` |
| UI0293 | `src/components/modals/send-reminder/SmsComposer.jsx / SmsComposer` | Pending · `src/components/modals/send-reminder/SmsComposer.jsx` |
| UI0294 | `src/components/modals/send-reminder/WhatsAppComposer.jsx / WhatsAppComposer` | Pending · `src/components/modals/send-reminder/WhatsAppComposer.jsx` |
| UI0295 | `src/components/modals/shared/TrustedHumansPanel.jsx / TrustedHumansPanel` | Pending · `src/components/modals/shared/TrustedHumansPanel.jsx` |
| UI0296 | `src/components/modals/shared/TrustedHumansPanel.jsx / TrustedRow` | Pending · `src/components/modals/shared/TrustedHumansPanel.jsx` |
| UI0297 | `src/components/modals/shell/HeaderIconButton.jsx / HeaderIconButton` | Pending · `src/components/modals/shell/HeaderIconButton.jsx` |
| UI0298 | `src/components/modals/shell/OverflowMenu.jsx / OverflowMenu` | Pending · `src/components/modals/shell/OverflowMenu.jsx` |
| UI0299 | `src/components/modals/shell/PanelShell.jsx / PanelShell` | Pending · `src/components/modals/shell/PanelShell.jsx` |
| UI0300 | `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx / ReenableMovedRecords` | Pending · `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx` |
| UI0301 | `src/components/modals/whatsapp-reenable/ReenableNotices.jsx / ReenableAlert` | Pending · `src/components/modals/whatsapp-reenable/ReenableNotices.jsx` |
| UI0302 | `src/components/modals/whatsapp-reenable/ReenableNotices.jsx / ReenableNotice` | Pending · `src/components/modals/whatsapp-reenable/ReenableNotices.jsx` |
| UI0303 | `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx / ReenableScopeList` | Pending · `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx` |
| UI0304 | `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx / ScopeRow` | Pending · `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx` |
| UI0305 | `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx / ReenableWhatsAppDialog` | Pending · `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx` |
| UI0306 | `src/components/shared/BreedCombobox.jsx / BreedCombobox` | Pending · `src/components/shared/BreedCombobox.jsx` |
| UI0307 | `src/components/shared/ConfirmDialog.jsx / ConfirmDialog` | Pending · `src/components/shared/ConfirmDialog.jsx` |
| UI0308 | `src/components/shared/DrawerShell.tsx / DrawerShell` | Pending · `src/components/shared/DrawerShell.tsx` |
| UI0309 | `src/components/shared/PullToRefresh.jsx / PullToRefresh` | Pending · `src/components/shared/PullToRefresh.jsx` |
| UI0310 | `src/components/shared/SkeletonCard.jsx / SkeletonCard` | Pending · `src/components/shared/SkeletonCard.jsx` |
| UI0311 | `src/components/shared/StaffDogPhoto.jsx / StaffDogPhoto` | Pending · `src/components/shared/StaffDogPhoto.jsx` |
| UI0312 | `src/components/ui/AccessibleModal.tsx / AccessibleModal` | Pending · `src/components/ui/AccessibleModal.tsx` |
| UI0313 | `src/components/ui/AccessibleModal.tsx / ModalDialog` | Pending · `src/components/ui/AccessibleModal.tsx` |
| UI0314 | `src/components/ui/Badge.jsx / Badge` | Pending · `src/components/ui/Badge.jsx` |
| UI0315 | `src/components/ui/BookingStatusBadge.tsx / BookingStatusBadge` | Pending · `src/components/ui/BookingStatusBadge.tsx` |
| UI0316 | `src/components/ui/BrandStripe.jsx / BrandStripe` | Pending · `src/components/ui/BrandStripe.jsx` |
| UI0317 | `src/components/ui/Button.jsx / Button` | Pending · `src/components/ui/Button.jsx` |
| UI0318 | `src/components/ui/Card.jsx / Card` | Pending · `src/components/ui/Card.jsx` |
| UI0319 | `src/components/ui/DayCard.jsx / DayCard` | Pending · `src/components/ui/DayCard.jsx` |
| UI0320 | `src/components/ui/DayCard.jsx / DayCardStep` | Pending · `src/components/ui/DayCard.jsx` |
| UI0321 | `src/components/ui/EmptyState.jsx / EmptyState` | Pending · `src/components/ui/EmptyState.jsx` |
| UI0322 | `src/components/ui/ErrorBanner.jsx / ErrorBanner` | Pending · `src/components/ui/ErrorBanner.jsx` |
| UI0323 | `src/components/ui/Field.jsx / Field` | Pending · `src/components/ui/Field.jsx` |
| UI0324 | `src/components/ui/IconButton.jsx / IconButton` | Pending · `src/components/ui/IconButton.jsx` |
| UI0325 | `src/components/ui/InlineError.jsx / InlineError` | Pending · `src/components/ui/InlineError.jsx` |
| UI0326 | `src/components/ui/Input.jsx / Input` | Pending · `src/components/ui/Input.jsx` |
| UI0327 | `src/components/ui/LoadingSpinner.jsx / LoadingSpinner` | Pending · `src/components/ui/LoadingSpinner.jsx` |
| UI0328 | `src/components/ui/MenuItem.jsx / MenuItem` | Pending · `src/components/ui/MenuItem.jsx` |
| UI0329 | `src/components/ui/MetricBar.jsx / MetricBar` | Pending · `src/components/ui/MetricBar.jsx` |
| UI0330 | `src/components/ui/ModalShell.jsx / ModalShell` | Pending · `src/components/ui/ModalShell.jsx` |
| UI0331 | `src/components/ui/NetworkOfflineBanner.jsx / NetworkOfflineBanner` | Pending · `src/components/ui/NetworkOfflineBanner.jsx` |
| UI0332 | `src/components/ui/OfflineDemoBanner.jsx / OfflineDemoBanner` | Pending · `src/components/ui/OfflineDemoBanner.jsx` |
| UI0333 | `src/components/ui/PageHeader.jsx / PageHeader` | Pending · `src/components/ui/PageHeader.jsx` |
| UI0334 | `src/components/ui/PageShell.jsx / CenteredScreen` | Pending · `src/components/ui/PageShell.jsx` |
| UI0335 | `src/components/ui/PageShell.jsx / PortalCard` | Pending · `src/components/ui/PageShell.jsx` |
| UI0336 | `src/components/ui/SafetyAlertChip.jsx / SafetyAlertChip` | Pending · `src/components/ui/SafetyAlertChip.jsx` |
| UI0337 | `src/components/ui/ScribbleUnderline.jsx / ScribbleUnderline` | Pending · `src/components/ui/ScribbleUnderline.jsx` |
| UI0338 | `src/components/ui/SectionLabel.jsx / SectionLabel` | Pending · `src/components/ui/SectionLabel.jsx` |
| UI0339 | `src/components/ui/Select.jsx / Select` | Pending · `src/components/ui/Select.jsx` |
| UI0340 | `src/components/ui/ServiceMascot.jsx / ServiceMascot` | Pending · `src/components/ui/ServiceMascot.jsx` |
| UI0341 | `src/components/ui/SizeDot.jsx / SizeDot` | Pending · `src/components/ui/SizeDot.jsx` |
| UI0342 | `src/components/ui/SizeTag.jsx / SizeTag` | Pending · `src/components/ui/SizeTag.jsx` |
| UI0343 | `src/components/ui/Spinner.jsx / Spinner` | Pending · `src/components/ui/Spinner.jsx` |
| UI0344 | `src/components/ui/StackPile.jsx / StackPile` | Pending · `src/components/ui/StackPile.jsx` |
| UI0345 | `src/components/ui/StatusPill.jsx / StatusPill` | Pending · `src/components/ui/StatusPill.jsx` |
| UI0346 | `src/components/ui/Textarea.jsx / Textarea` | Pending · `src/components/ui/Textarea.jsx` |
| UI0347 | `src/components/ui/ToggleChip.jsx / ToggleChip` | Pending · `src/components/ui/ToggleChip.jsx` |
| UI0348 | `src/components/views/DogsView.jsx / DogsView` | Pending · `src/components/views/DogsView.jsx` |
| UI0349 | `src/components/views/HumansView.jsx / HumanDogPanel` | Pending · `src/components/views/HumansView.jsx` |
| UI0350 | `src/components/views/HumansView.jsx / HumansView` | Pending · `src/components/views/HumansView.jsx` |
| UI0351 | `src/components/views/NeedsAttentionView.jsx / NeedsAttentionView` | Pending · `src/components/views/NeedsAttentionView.jsx` |
| UI0352 | `src/components/views/SettingsView.jsx / SettingsView` | Pending · `src/components/views/SettingsView.jsx` |
| UI0353 | `src/components/views/TodayView.jsx / TodayView` | Pending · `src/components/views/TodayView.jsx` |
| UI0354 | `src/components/views/booking-workspace/BookingActionsPane.jsx / BookingActionsPane` | Pending · `src/components/views/booking-workspace/BookingActionsPane.jsx` |
| UI0355 | `src/components/views/booking-workspace/BookingPane.jsx / BookingPane` | Pending · `src/components/views/booking-workspace/BookingPane.jsx` |
| UI0356 | `src/components/views/booking-workspace/DogServicePicker.jsx / DogServicePicker` | Pending · `src/components/views/booking-workspace/DogServicePicker.jsx` |
| UI0357 | `src/components/views/directory/AlphabetRail.jsx / AlphabetRail` | Pending · `src/components/views/directory/AlphabetRail.jsx` |
| UI0358 | `src/components/views/directory/DirectoryHeaderKey.jsx / DirectoryHeaderKey` | Pending · `src/components/views/directory/DirectoryHeaderKey.jsx` |
| UI0359 | `src/components/views/directory/DogDirectoryCard.jsx / DogDirectoryCard` | Pending · `src/components/views/directory/DogDirectoryCard.jsx` |
| UI0360 | `src/components/views/directory/SafetyAlertPopover.jsx / SafetyAlertPopover` | Pending · `src/components/views/directory/SafetyAlertPopover.jsx` |
| UI0361 | `src/components/views/humans/SignupApprovalQueue.tsx / SignupApprovalQueue` | Pending · `src/components/views/humans/SignupApprovalQueue.tsx` |
| UI0362 | `src/components/views/humans/SignupReviewPanel.tsx / SignupReviewPanel` | Pending · `src/components/views/humans/SignupReviewPanel.tsx` |
| UI0363 | `src/components/views/inbox/InitialsAvatar.jsx / InitialsAvatar` | Pending · `src/components/views/inbox/InitialsAvatar.jsx` |
| UI0364 | `src/components/views/inbox/MarkCompleteButton.jsx / MarkCompleteButton` | Pending · `src/components/views/inbox/MarkCompleteButton.jsx` |
| UI0365 | `src/components/views/inbox/RiskPill.jsx / RiskPill` | Pending · `src/components/views/inbox/RiskPill.jsx` |
| UI0366 | `src/components/views/inbox/appointment/AppointmentSummary.jsx / AppointmentSummary` | Pending · `src/components/views/inbox/appointment/AppointmentSummary.jsx` |
| UI0367 | `src/components/views/inbox/compose-new/ComposeNewModal.jsx / ComposeNewModal` | Pending · `src/components/views/inbox/compose-new/ComposeNewModal.jsx` |
| UI0368 | `src/components/views/inbox/compose-new/ComposeNewModal.jsx / SMSComposer` | Pending · `src/components/views/inbox/compose-new/ComposeNewModal.jsx` |
| UI0369 | `src/components/views/inbox/compose-new/ComposeNewModal.jsx / WindowOpenPanel` | Pending · `src/components/views/inbox/compose-new/ComposeNewModal.jsx` |
| UI0370 | `src/components/views/inbox/conversation-list/ConversationListItem.jsx / ConversationListItem` | Pending · `src/components/views/inbox/conversation-list/ConversationListItem.jsx` |
| UI0371 | `src/components/views/inbox/customer-context/CustomerContextPanel.jsx / CustomerContextPanel` | Pending · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx` |
| UI0372 | `src/components/views/inbox/customer-context/CustomerContextPanel.jsx / NoteCard` | Pending · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx` |
| UI0373 | `src/components/views/inbox/customer-context/DogSummaryCard.jsx / DogSummaryCard` | Pending · `src/components/views/inbox/customer-context/DogSummaryCard.jsx` |
| UI0374 | `src/components/views/inbox/customer-context/GroomTimeline.jsx / GroomTimeline` | Pending · `src/components/views/inbox/customer-context/GroomTimeline.jsx` |
| UI0375 | `src/components/views/inbox/customer-context/TrustedHumansChips.jsx / TrustedHumansChips` | Pending · `src/components/views/inbox/customer-context/TrustedHumansChips.jsx` |
| UI0376 | `src/components/views/inbox/thread/BookingActionPanel.jsx / BookingActionPanel` | Pending · `src/components/views/inbox/thread/BookingActionPanel.jsx` |
| UI0377 | `src/components/views/inbox/thread/BookingCapacityPreview.jsx / BookingCapacityPreview` | Pending · `src/components/views/inbox/thread/BookingCapacityPreview.jsx` |
| UI0378 | `src/components/views/inbox/thread/BookingCreatedCard.jsx / BookingCreatedCard` | Pending · `src/components/views/inbox/thread/BookingCreatedCard.jsx` |
| UI0379 | `src/components/views/inbox/thread/CareReview.jsx / CareReview` | Pending · `src/components/views/inbox/thread/CareReview.jsx` |
| UI0380 | `src/components/views/inbox/thread/ComposePanel.jsx / ComposePanel` | Pending · `src/components/views/inbox/thread/ComposePanel.jsx` |
| UI0381 | `src/components/views/inbox/thread/DraftPanel.jsx / DraftPanel` | Pending · `src/components/views/inbox/thread/DraftPanel.jsx` |
| UI0382 | `src/components/views/inbox/thread/FlowBookingCard.jsx / FlowBookingCard` | Pending · `src/components/views/inbox/thread/FlowBookingCard.jsx` |
| UI0383 | `src/components/views/inbox/thread/GenerateReplyButton.jsx / GenerateReplyButton` | Pending · `src/components/views/inbox/thread/GenerateReplyButton.jsx` |
| UI0384 | `src/components/views/inbox/thread/InboundMediaAudio.jsx / InboundMediaAudio` | Pending · `src/components/views/inbox/thread/InboundMediaAudio.jsx` |
| UI0385 | `src/components/views/inbox/thread/InboundMediaImage.jsx / InboundMediaImage` | Pending · `src/components/views/inbox/thread/InboundMediaImage.jsx` |
| UI0386 | `src/components/views/inbox/thread/InboundMediaLoader.jsx / InboundMediaLoader` | Pending · `src/components/views/inbox/thread/InboundMediaLoader.jsx` |
| UI0387 | `src/components/views/inbox/thread/InboundMediaVideo.jsx / InboundMediaVideo` | Pending · `src/components/views/inbox/thread/InboundMediaVideo.jsx` |
| UI0388 | `src/components/views/inbox/thread/MediaChip.jsx / MediaChip` | Pending · `src/components/views/inbox/thread/MediaChip.jsx` |
| UI0389 | `src/components/views/inbox/thread/MessageBubble.jsx / MessageBubble` | Pending · `src/components/views/inbox/thread/MessageBubble.jsx` |
| UI0390 | `src/components/views/inbox/thread/NumberStoppedBanner.jsx / NumberStoppedBanner` | Pending · `src/components/views/inbox/thread/NumberStoppedBanner.jsx` |
| UI0391 | `src/components/views/inbox/thread/ReactionLine.jsx / ReactionLine` | Pending · `src/components/views/inbox/thread/ReactionLine.jsx` |
| UI0392 | `src/components/views/inbox/thread/StaffBookedNote.jsx / StaffBookedNote` | Pending · `src/components/views/inbox/thread/StaffBookedNote.jsx` |
| UI0393 | `src/components/views/inbox/thread/StoredInboundMedia.jsx / StoredInboundMedia` | Pending · `src/components/views/inbox/thread/StoredInboundMedia.jsx` |
| UI0394 | `src/components/views/inbox/thread/TemplatePicker.jsx / TemplatePicker` | Pending · `src/components/views/inbox/thread/TemplatePicker.jsx` |
| UI0395 | `src/components/views/inbox/thread/UnstoredInboundMedia.jsx / UnstoredInboundMedia` | Pending · `src/components/views/inbox/thread/UnstoredInboundMedia.jsx` |
| UI0396 | `src/components/views/inbox/thread/WhyHeldExplainer.jsx / WhyHeldExplainer` | Pending · `src/components/views/inbox/thread/WhyHeldExplainer.jsx` |
| UI0397 | `src/components/views/inbox/thread/WindowClosedBanner.jsx / WindowClosedBanner` | Pending · `src/components/views/inbox/thread/WindowClosedBanner.jsx` |
| UI0398 | `src/components/views/inbox/workspace/BookingCustomerPane.jsx / BookingCustomerPane` | Pending · `src/components/views/inbox/workspace/BookingCustomerPane.jsx` |
| UI0399 | `src/components/views/inbox/workspace/ConversationPane.jsx / ConversationPane` | Pending · `src/components/views/inbox/workspace/ConversationPane.jsx` |
| UI0400 | `src/components/views/inbox/workspace/InboxMenu.jsx / InboxMenu` | Pending · `src/components/views/inbox/workspace/InboxMenu.jsx` |
| UI0401 | `src/components/views/inbox/workspace/InboxWorkspaceController.jsx / InboxView` | Pending · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx` |
| UI0402 | `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx / InboxWorkspaceShell` | Pending · `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx` |
| UI0403 | `src/components/views/inbox/workspace/SelectionSummary.jsx / SelectionSummary` | Pending · `src/components/views/inbox/workspace/SelectionSummary.jsx` |
| UI0404 | `src/components/views/inbox/workspace/ThreadPane.jsx / ThreadPane` | Pending · `src/components/views/inbox/workspace/ThreadPane.jsx` |
| UI0405 | `src/components/views/reports/BookingHealth.jsx / BookingHealth` | Pending · `src/components/views/reports/BookingHealth.jsx` |
| UI0406 | `src/components/views/reports/CapacityPreventedReport.jsx / CapacityPreventedReport` | Pending · `src/components/views/reports/CapacityPreventedReport.jsx` |
| UI0407 | `src/components/views/reports/CashUpView.jsx / CashUpView` | Pending · `src/components/views/reports/CashUpView.jsx` |
| UI0408 | `src/components/views/reports/CollectedByMethodReport.jsx / CollectedByMethodReport` | Pending · `src/components/views/reports/CollectedByMethodReport.jsx` |
| UI0409 | `src/components/views/reports/CustomerRanking.jsx / CustomerRanking` | Pending · `src/components/views/reports/CustomerRanking.jsx` |
| UI0410 | `src/components/views/reports/DemandPattern.jsx / DemandPattern` | Pending · `src/components/views/reports/DemandPattern.jsx` |
| UI0411 | `src/components/views/reports/FunnelReport.jsx / FunnelReport` | Pending · `src/components/views/reports/FunnelReport.jsx` |
| UI0412 | `src/components/views/reports/KeyInsights.jsx / KeyInsights` | Pending · `src/components/views/reports/KeyInsights.jsx` |
| UI0413 | `src/components/views/reports/OutcomesReport.jsx / OutcomesReport` | Pending · `src/components/views/reports/OutcomesReport.jsx` |
| UI0414 | `src/components/views/reports/ReportsBacklog.jsx / ReportsBacklog` | Pending · `src/components/views/reports/ReportsBacklog.jsx` |
| UI0415 | `src/components/views/reports/ReportsInsightsView.jsx / ReportsInsightsView` | Pending · `src/components/views/reports/ReportsInsightsView.jsx` |
| UI0416 | `src/components/views/reports/ReportsLayout.jsx / ReportsLayout` | Pending · `src/components/views/reports/ReportsLayout.jsx` |
| UI0417 | `src/components/views/reports/RetentionReport.jsx / RetentionReport` | Pending · `src/components/views/reports/RetentionReport.jsx` |
| UI0418 | `src/components/views/reports/RevenueTrend.jsx / RevenueTrend` | Pending · `src/components/views/reports/RevenueTrend.jsx` |
| UI0419 | `src/components/views/reports/ServiceMix.jsx / ServiceMix` | Pending · `src/components/views/reports/ServiceMix.jsx` |
| UI0420 | `src/components/views/reports/ServiceValueReport.jsx / ServiceValueReport` | Pending · `src/components/views/reports/ServiceValueReport.jsx` |
| UI0421 | `src/components/views/reports/SlotFillReport.jsx / SlotFillReport` | Pending · `src/components/views/reports/SlotFillReport.jsx` |
| UI0422 | `src/components/views/reports/SourceMixReport.jsx / SourceMixReport` | Pending · `src/components/views/reports/SourceMixReport.jsx` |
| UI0423 | `src/components/views/reports/WeeklyCashUp.jsx / CashUpDayCard` | Pending · `src/components/views/reports/WeeklyCashUp.jsx` |
| UI0424 | `src/components/views/reports/WeeklyCashUp.jsx / WeeklyCashUp` | Pending · `src/components/views/reports/WeeklyCashUp.jsx` |
| UI0425 | `src/components/views/settings/AccountSettings.jsx / AccountSettings` | Pending · `src/components/views/settings/AccountSettings.jsx` |
| UI0426 | `src/components/views/settings/AiWhatsAppSettings.jsx / AiWhatsAppSettings` | Pending · `src/components/views/settings/AiWhatsAppSettings.jsx` |
| UI0427 | `src/components/views/settings/BookingRulesSettings.jsx / BookingRulesSettings` | Pending · `src/components/views/settings/BookingRulesSettings.jsx` |
| UI0428 | `src/components/views/settings/BusinessSettings.jsx / BusinessSettings` | Pending · `src/components/views/settings/BusinessSettings.jsx` |
| UI0429 | `src/components/views/settings/CalendarSettings.jsx / CalendarSettings` | Pending · `src/components/views/settings/CalendarSettings.jsx` |
| UI0430 | `src/components/views/settings/CapacitySettings.jsx / CapacitySettings` | Pending · `src/components/views/settings/CapacitySettings.jsx` |
| UI0431 | `src/components/views/settings/CustomerPortalSettings.jsx / CustomerPortalSettings` | Pending · `src/components/views/settings/CustomerPortalSettings.jsx` |
| UI0432 | `src/components/views/settings/DeviceNotifications.jsx / DeviceNotifications` | Pending · `src/components/views/settings/DeviceNotifications.jsx` |
| UI0433 | `src/components/views/settings/HolidaySettings.tsx / HolidaySettings` | Pending · `src/components/views/settings/HolidaySettings.tsx` |
| UI0434 | `src/components/views/settings/HoursSettings.jsx / HoursSettings` | Pending · `src/components/views/settings/HoursSettings.jsx` |
| UI0435 | `src/components/views/settings/NotificationSettings.jsx / NotificationSettings` | Pending · `src/components/views/settings/NotificationSettings.jsx` |
| UI0436 | `src/components/views/settings/PricingSettings.jsx / PricingSettings` | Pending · `src/components/views/settings/PricingSettings.jsx` |
| UI0437 | `src/components/views/settings/TeamSettings.jsx / TeamSettings` | Pending · `src/components/views/settings/TeamSettings.jsx` |
| UI0438 | `src/components/views/settings/shared.jsx / Card` | Pending · `src/components/views/settings/shared.jsx` |
| UI0439 | `src/components/views/today/AvailabilityModal.jsx / AvailabilityModal` | Pending · `src/components/views/today/AvailabilityModal.jsx` |
| UI0440 | `src/components/views/today/AwaitingDepositsCard.jsx / AwaitingDepositsCard` | Pending · `src/components/views/today/AwaitingDepositsCard.jsx` |
| UI0441 | `src/components/views/today/ClosingChecklist.jsx / ClosingChecklist` | Pending · `src/components/views/today/ClosingChecklist.jsx` |
| UI0442 | `src/components/views/today/ClosingChecklist.jsx / TodoModal` | Pending · `src/components/views/today/ClosingChecklist.jsx` |
| UI0443 | `src/components/views/today/EndOfDayFacts.jsx / EndOfDayFacts` | Pending · `src/components/views/today/EndOfDayFacts.jsx` |
| UI0444 | `src/components/views/today/MiniInvoiceModal.jsx / MiniInvoiceModal` | Pending · `src/components/views/today/MiniInvoiceModal.jsx` |
| UI0445 | `src/components/views/today/MissingSizeNotice.jsx / MissingSizeNotice` | Pending · `src/components/views/today/MissingSizeNotice.jsx` |
| UI0446 | `src/components/views/today/NeedsAttentionSummary.jsx / NeedsAttentionSummary` | Pending · `src/components/views/today/NeedsAttentionSummary.jsx` |
| UI0447 | `src/components/views/today/TodayEmptyState.jsx / TodayEmptyState` | Pending · `src/components/views/today/TodayEmptyState.jsx` |
| UI0448 | `src/components/views/today/TodayHeader.jsx / TodayHeader` | Pending · `src/components/views/today/TodayHeader.jsx` |
| UI0449 | `src/components/views/today/UnknownStatusRecovery.jsx / UnknownStatusRecovery` | Pending · `src/components/views/today/UnknownStatusRecovery.jsx` |
| UI0450 | `src/components/views/today/WaitlistStrip.jsx / WaitlistStrip` | Pending · `src/components/views/today/WaitlistStrip.jsx` |
| UI0451 | `src/components/views/today/stack/CheckoutChain.jsx / CheckoutChain` | Pending · `src/components/views/today/stack/CheckoutChain.jsx` |
| UI0452 | `src/components/views/today/stack/CollectedSummary.jsx / CollectedSummary` | Pending · `src/components/views/today/stack/CollectedSummary.jsx` |
| UI0453 | `src/components/views/today/stack/DayStack.jsx / DayStack` | Pending · `src/components/views/today/stack/DayStack.jsx` |
| UI0454 | `src/components/views/today/stack/HouseholdCard.jsx / HouseholdCard` | Pending · `src/components/views/today/stack/HouseholdCard.jsx` |
| UI0455 | `src/components/views/today/stack/HouseholdCard.jsx / PaymentDialog` | Pending · `src/components/views/today/stack/HouseholdCard.jsx` |
| UI0456 | `src/components/views/today/stack/PriceField.jsx / PriceField` | Pending · `src/components/views/today/stack/PriceField.jsx` |
| UI0457 | `src/components/views/today/stack/StackActions.jsx / StackActions` | Pending · `src/components/views/today/stack/StackActions.jsx` |
| UI0458 | `src/components/views/today/stack/StackCard.jsx / StackCard` | Pending · `src/components/views/today/stack/StackCard.jsx` |
| UI0459 | `src/contexts/SalonContext.tsx / SalonContext` | Pending · `src/contexts/SalonContext.tsx` |
| UI0460 | `src/contexts/ToastContext.jsx / ToastContext` | Pending · `src/contexts/ToastContext.jsx` |
| UI0461 | `src/index.jsx / App` | Pending · `src/index.jsx` |
| UI0462 | `src/index.jsx / CustomerApp` | Pending · `src/index.jsx` |
| UI0463 | `src/index.jsx / ResetPasswordPage` | Pending · `src/index.jsx` |
| UI0464 | `website/src/App.jsx / App` | Pending · `website/src/App.jsx` |
| UI0465 | `website/src/App.jsx / MarketingApp` | Pending · `website/src/App.jsx` |
| UI0466 | `website/src/components/BackgroundSticker.jsx / BackgroundSticker` | Pending · `website/src/components/BackgroundSticker.jsx` |
| UI0467 | `website/src/components/CookieConsent.jsx / CookieConsent` | Pending · `website/src/components/CookieConsent.jsx` |
| UI0468 | `website/src/components/DogSilhouette.jsx / DogSilhouette` | Pending · `website/src/components/DogSilhouette.jsx` |
| UI0469 | `website/src/components/ExternalRedirect.jsx / ExternalRedirect` | Pending · `website/src/components/ExternalRedirect.jsx` |
| UI0470 | `website/src/components/FadeIn.jsx / FadeIn` | Pending · `website/src/components/FadeIn.jsx` |
| UI0471 | `website/src/components/GoogleReviews.jsx / GoogleReviews` | Pending · `website/src/components/GoogleReviews.jsx` |
| UI0472 | `website/src/components/GoogleReviews.jsx / ReviewCard` | Pending · `website/src/components/GoogleReviews.jsx` |
| UI0473 | `website/src/components/GuideLinks.jsx / GuideLinks` | Pending · `website/src/components/GuideLinks.jsx` |
| UI0474 | `website/src/components/HolidayNoticeCard.jsx / HolidayNoticeCard` | Pending · `website/src/components/HolidayNoticeCard.jsx` |
| UI0475 | `website/src/components/LandingPopup.jsx / BankHolidayPopup` | Pending · `website/src/components/LandingPopup.jsx` |
| UI0476 | `website/src/components/LandingPopup.jsx / LandingPopup` | Pending · `website/src/components/LandingPopup.jsx` |
| UI0477 | `website/src/components/MagneticButton.jsx / MagneticButton` | Pending · `website/src/components/MagneticButton.jsx` |
| UI0478 | `website/src/components/MobileQuickActions.jsx / MobileQuickActions` | Pending · `website/src/components/MobileQuickActions.jsx` |
| UI0479 | `website/src/components/OpenDaysCalendar.jsx / OpenDaysCalendar` | Pending · `website/src/components/OpenDaysCalendar.jsx` |
| UI0480 | `website/src/components/ParallaxSection.jsx / ParallaxSection` | Pending · `website/src/components/ParallaxSection.jsx` |
| UI0481 | `website/src/components/PawPrint.jsx / PawPrint` | Pending · `website/src/components/PawPrint.jsx` |
| UI0482 | `website/src/components/PolaroidImage.jsx / PolaroidImage` | Pending · `website/src/components/PolaroidImage.jsx` |
| UI0483 | `website/src/components/ProcessTimeline.jsx / ProcessTimeline` | Pending · `website/src/components/ProcessTimeline.jsx` |
| UI0484 | `website/src/components/ResponsiveImage.jsx / ResponsiveImage` | Pending · `website/src/components/ResponsiveImage.jsx` |
| UI0485 | `website/src/components/ScrollRestoration.jsx / ScrollRestoration` | Pending · `website/src/components/ScrollRestoration.jsx` |
| UI0486 | `website/src/components/ScrollToTop.jsx / ScrollToTop` | Pending · `website/src/components/ScrollToTop.jsx` |
| UI0487 | `website/src/components/SectionDivider.jsx / SectionDivider` | Pending · `website/src/components/SectionDivider.jsx` |
| UI0488 | `website/src/components/ServiceCard.jsx / ServiceCard` | Pending · `website/src/components/ServiceCard.jsx` |
| UI0489 | `website/src/components/SmarterDogHomepage.jsx / SmarterDogHomepage` | Pending · `website/src/components/SmarterDogHomepage.jsx` |
| UI0490 | `website/src/components/pages/CommunityPage.jsx / CommunityPage` | Pending · `website/src/components/pages/CommunityPage.jsx` |
| UI0491 | `website/src/components/pages/CommunityPage.jsx / ListingCard` | Pending · `website/src/components/pages/CommunityPage.jsx` |
| UI0492 | `website/src/components/pages/FAQPage.jsx / FAQPage` | Pending · `website/src/components/pages/FAQPage.jsx` |
| UI0493 | `website/src/components/pages/MattedCoatPolicyPage.jsx / MattedCoatPolicyPage` | Pending · `website/src/components/pages/MattedCoatPolicyPage.jsx` |
| UI0494 | `website/src/components/pages/NeedGuide.jsx / NeedGuide` | Pending · `website/src/components/pages/NeedGuide.jsx` |
| UI0495 | `website/src/components/pages/NotFoundPage.jsx / NotFoundPage` | Pending · `website/src/components/pages/NotFoundPage.jsx` |
| UI0496 | `website/src/components/pages/OurApproachPage.jsx / OurApproachPage` | Pending · `website/src/components/pages/OurApproachPage.jsx` |
| UI0497 | `website/src/components/pages/PrivacyPolicyPage.jsx / PrivacyPolicyPage` | Pending · `website/src/components/pages/PrivacyPolicyPage.jsx` |
| UI0498 | `website/src/components/pages/ServicesPage.jsx / ServicesPage` | Pending · `website/src/components/pages/ServicesPage.jsx` |
| UI0499 | `website/src/components/pages/ServicesPage.jsx / SizePicker` | Pending · `website/src/components/pages/ServicesPage.jsx` |
| UI0500 | `website/src/components/pages/ServicesPage.jsx / StickerSheet` | Pending · `website/src/components/pages/ServicesPage.jsx` |
| UI0501 | `website/src/components/pages/SupportPage.jsx / SupportPage` | Pending · `website/src/components/pages/SupportPage.jsx` |
| UI0502 | `website/src/components/pages/TermsPage.jsx / TermsPage` | Pending · `website/src/components/pages/TermsPage.jsx` |
| UI0503 | `website/src/components/sections/AIConciergeSection.jsx / AIConciergeSection` | Pending · `website/src/components/sections/AIConciergeSection.jsx` |
| UI0504 | `website/src/components/sections/AftercareGuidesSection.jsx / AftercareGuidesSection` | Pending · `website/src/components/sections/AftercareGuidesSection.jsx` |
| UI0505 | `website/src/components/sections/CTASection.jsx / CTASection` | Pending · `website/src/components/sections/CTASection.jsx` |
| UI0506 | `website/src/components/sections/FooterSection.jsx / FooterSection` | Pending · `website/src/components/sections/FooterSection.jsx` |
| UI0507 | `website/src/components/sections/GallerySection.jsx / GallerySection` | Pending · `website/src/components/sections/GallerySection.jsx` |
| UI0508 | `website/src/components/sections/HeroSection.jsx / HeroSection` | Pending · `website/src/components/sections/HeroSection.jsx` |
| UI0509 | `website/src/components/sections/HoundslySection.jsx / HoundslySection` | Pending · `website/src/components/sections/HoundslySection.jsx` |
| UI0510 | `website/src/components/sections/LocationCredibilitySection.jsx / LocationCredibilitySection` | Pending · `website/src/components/sections/LocationCredibilitySection.jsx` |
| UI0511 | `website/src/components/sections/Navigation.jsx / Navigation` | Pending · `website/src/components/sections/Navigation.jsx` |
| UI0512 | `website/src/components/sections/ServicesSection.jsx / ServicesSection` | Pending · `website/src/components/sections/ServicesSection.jsx` |
| UI0513 | `website/src/components/sections/TestimonialsSection.jsx / TestimonialsSection` | Pending · `website/src/components/sections/TestimonialsSection.jsx` |
| UI0514 | `website/src/components/sections/TrustSection.jsx / TrustSection` | Pending · `website/src/components/sections/TrustSection.jsx` |

## VIEW

| ID | Name or binding | Location |
|---|---|---|
| VIEW0001 | `public.booking_visit_backfill_review` | Pending · `supabase/migrations/20260726144000_booking_visit_foundation.sql` |
| VIEW0002 | `public.booking_visit_bill_summary` | Pending · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql` |
| VIEW0003 | `public.booking_visit_policy_events` | Pending · `supabase/migrations/20260726144006_visit_policy_events.sql` |
