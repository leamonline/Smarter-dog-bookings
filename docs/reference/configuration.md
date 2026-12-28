# Configuration and activation

A missing value, a disabled switch and an unreachable branch are three different states. The register lists names only. **No hosted configuration was read.**

1. Browser `VITE_*` bindings are public at build time. The customer and staff clients initialise separately. `scripts/lib/preview-guard.mjs` demands offline preview behaviour and clears the three Supabase bindings in the combined preview build. Local sample mode alone does not isolate every consumer.
2. Edge handlers read runtime bindings. The gateway configuration does not validate the user on their behalf. See [authentication families](functions/edge.md#authentication-families). A feature can require both an environment variable and an approved database row or provider template.
3. Database defaults are initial declarations. In particular `app_booking_access.mode` is initially off, with named and everyone alternatives. `app_booking_testers` is independent of the iPhone build fingerprint. `booking_policy_versions` controls effective time. `salon_config`, `booking_policy_settings` and per-person fields are different sources. [Enforcement matrix](business-rules.md).
4. GitHub variables, secrets, service configuration, shell temporaries and test inputs share names. ENV deliberately includes local shell variables. A filename is a reference, not an instruction to populate it. Example-only and ambiguous references must be checked at the consuming call. SWITCH includes ordinary Boolean state and is not a list of editable controls.
5. [Flag index](coverage.md#flag) · [Native launch arguments](coverage.md#launch) · [Database switches and Boolean declarations](coverage.md#switch) · [All variable references](coverage.md#env). Initial Boolean defaults can be superseded. The only safe conclusion for computed names and inherited settings without a proven fallback is **Unknown** pending configuration inspection.

### ENV0001

**`A1_S1_PID`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0002

**`A1_S2_PID`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0003

**`A2_S1_PID`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0004

**`A2_S2_PID`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0005

**`ACTIVE_COUNT`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0006

**`ACTOR`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`.

### ENV0007

**`ADDED_FILES`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0008

**`AFTER_OUTCOME`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`.

### ENV0009

**`AFTER_SHA`** · `.github/workflows/deploy-edge-functions.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/deploy-edge-functions.yml`.

### ENV0010

**`AGENT`** · `scripts/guard-supabase-hook.sh`

Shell or runner name. May be local to the script. References · `scripts/guard-supabase-hook.sh`.

### ENV0011

**`AGENT_CALLBACK_SECRET`** · `supabase/functions/whatsapp-agent/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-generate-reply/index.ts`.

### ENV0012

**`AI_ASSISTANT_ENABLED`** · `scripts/whatsapp-eval/capture.ts`

On unless false. Stops the model pass when disabled. STOP and deterministic handling remain. References · `.env.example`, `scripts/whatsapp-eval/capture.ts`, `supabase/functions/_shared/agentRisk.ts`, `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/functions/whatsapp-agent/__tests__/humanNeeded.test.ts`, `supabase/functions/whatsapp-agent/__tests__/manageDeadEnds.test.ts`, `supabase/functions/whatsapp-agent/__tests__/optOut.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`.

### ENV0013

**`AI_AUTONOMOUS_BOOKING_ENABLED`** · `scripts/whatsapp-eval/capture.ts`

Off. Even true still faces the incompatible risk conditions. References · `.env.example`, `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql`.

### ENV0014

**`AI_AUTO_SEND_LOW_RISK`** · `supabase/functions/whatsapp-agent/handler.ts`

Off. True admits eligible low-risk replies only after the conversation and channel gates. References · `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0015

**`AI_BOOKING_DAILY_CAP`** · `supabase/functions/whatsapp-agent/handler.ts`

Defaults to five. Soft staging count per conversation. References · `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0016

**`AI_KNOWN_CUSTOMER_REVIEW_DRAFTS`** · `supabase/functions/whatsapp-agent/handler.ts`

Off. True permits the narrow review-only branch. References · `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0017

**`ALLOWED_PROJECT`** · `.github/workflows/verify-supabase-credential-isolation.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/verify-supabase-credential-isolation.yml`.

### ENV0018

**`ANALYZE`** · `website/vite.config.js`

No general fallback determined. Inspect its consuming branch before use. References · `website/vite.config.js`.

### ENV0019

**`ANTHROPIC_API_KEY`** · `scripts/whatsapp-eval/compare.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/whatsapp-eval/compare.mjs`, `supabase/functions/dashboard-summary/index.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-update-notes/index.ts`.

### ENV0020

**`APNS_BUNDLE_ID`** · `supabase/functions/apns-send/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/apns-send/handler.ts`, `supabase/functions/notify-staff/handler.ts`, `supabase/functions/register-device-token/handler.ts`.

### ENV0021

**`APNS_KEY_ID`** · `supabase/functions/apns-send/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/apns-send/handler.ts`, `supabase/functions/notify-staff/handler.ts`.

### ENV0022

**`APNS_PRIVATE_KEY`** · `supabase/functions/apns-send/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/apns-send/handler.ts`, `supabase/functions/notify-staff/handler.ts`.

### ENV0023

**`APNS_TEAM_ID`** · `supabase/functions/apns-send/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/apns-send/handler.ts`, `supabase/functions/notify-staff/handler.ts`.

### ENV0024

**`APPLY_CONFIRM_INTERNAL_SECRET`** · `supabase/functions/apply-customer-confirm/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/apply-customer-confirm/handler.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0025

**`APPLY_OUTCOME`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`.

### ENV0026

**`ARTIFACT_NAME`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0027

**`ATTEMPT_A1`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0028

**`ATTEMPT_A2`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0029

**`ATTEMPT_B`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0030

**`BACKUP_AGE_PUBLIC_KEY`** · `.github/workflows/database-backup.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/database-backup.yml`, `scripts/operations/storage_archive.py`.

### ENV0031

**`BACKUP_MAX_AGE_HOURS`** · `.github/workflows/backup-watchdog.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/backup-watchdog.yml`, `scripts/operations/backup_freshness.py`.

### ENV0032

**`BASE_REF`** · `.github/workflows/ci.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/ci.yml`.

### ENV0033

**`BASE_SHA`** · `scripts/release/migration-source.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/release/migration-source.mjs`.

### ENV0034

**`BASHPID`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`.

### ENV0035

**`BASH_SOURCE`** · `.claude/hooks/guard-supabase-apply-migration.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/guard-supabase-apply-migration.sh`, `scripts/guard-supabase-hook.sh`, `scripts/verify-capacity-concurrency.sh`, `scripts/verify-db-concurrency.sh`, `scripts/verify-emergency-rebooking-concurrency.sh`, `scripts/verify-holiday-concurrency.sh`, `scripts/verify-mcp-concurrency.sh`, `scripts/verify-square-terminal-concurrency.sh`.

### ENV0036

**`BEFORE_SHA`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/deploy-edge-functions.yml`.

### ENV0037

**`BOOKING_A1`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0038

**`BOOKING_A2`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0039

**`BOOKING_B`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0040

**`BOOKING_CANCEL_TRIGGER_MODE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0041

**`BOOKING_INSERT_TRIGGER_MODE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0042

**`BROADCAST_ENABLED`** · `supabase/functions/broadcast-message/index.ts`

Derived constant, not a second environment switch. Reads BROADCAST_MESSAGE_ENABLED. References · `supabase/functions/broadcast-message/index.ts`.

### ENV0043

**`BROADCAST_MESSAGE_ENABLED`** · `supabase/functions/broadcast-message/index.ts`

Off. True plus approved template permits sends. Preview remains separate. References · `.env.example`, `supabase/functions/broadcast-message/index.ts`.

### ENV0044

**`BROWSER_SHA`** · `.github/workflows/ci.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/ci.yml`.

### ENV0045

**`B_S1_PID`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0046

**`B_S2_PID`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0047

**`B_S3_PID`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0048

**`CALL_SQL`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0049

**`CANCELLATION_WHATSAPP_ENABLED`** · `src/constants/whatsappTemplates.js`

Off. True adds WhatsApp for salon cancellations. Other eligible routes remain. References · `.env.example`, `src/constants/whatsappTemplates.js`, `supabase/functions/notify-booking-cancelled/__tests__/delivery.test.ts`, `supabase/functions/notify-booking-cancelled/handler.ts`, `supabase/functions/reminder-sms-fallback/handler.ts`.

### ENV0050

**`CANDIDATE`** · `.github/workflows/staging-square-terminal.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/staging-square-terminal.yml`.

### ENV0051

**`CAPACITY_CONCURRENCY_TIMEOUT_SECONDS`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`.

### ENV0052

**`CHANGED_FUNCTIONS`** · `.github/workflows/deploy-edge-functions.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/deploy-edge-functions.yml`.

### ENV0053

**`CHECK_ID`** · `scripts/release/migration-check.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/release/migration-check.mjs`.

### ENV0054

**`CI`** · `playwright.bootprobe.config.ts`

No general fallback determined. Inspect its consuming branch before use. References · `playwright.bootprobe.config.ts`, `playwright.config.ts`, `playwright.customer.config.ts`, `scripts/release/credential-helper.swift`, `scripts/release/local-release.mjs`, `src/security/prSmokeNarrowViewportRun.test.ts`, `website/playwright.config.js`.

### ENV0055

**`CI_PRIMARY_REPOSITORY_PATH`** · `ci_scripts/ci_post_clone.sh`

Shell or runner name. May be local to the script. References · `ci_scripts/ci_post_clone.sh`.

### ENV0056

**`CI_WORKFLOW`** · `ci_scripts/ci_post_clone.sh`

Shell or runner name. May be local to the script. References · `ci_scripts/ci_post_clone.sh`.

### ENV0057

**`CLAUDE_CODE_REMOTE`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0058

**`CLAUDE_ENV_FILE`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0059

**`CLAUDE_MODEL`** · `supabase/functions/whatsapp-agent/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-update-notes/index.ts`.

### ENV0060

**`CLAUDE_PROJECT_DIR`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0061

**`CLIENT_ID`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0062

**`CONCURRENCY_ACTIVE_SESSION_COUNT`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0063

**`CONCURRENCY_DELAY_SECONDS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0064

**`CONCURRENCY_LOCAL_STACK_CONFIRMED`** · `scripts/postgres-concurrency-driver.sh`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/postgres-concurrency-driver.sh`, `scripts/verify-cancellation-concurrency.sh`, `scripts/verify-emergency-rebooking-concurrency.py`, `scripts/verify-holiday-concurrency.py`, `scripts/verify-trusted-contacts-concurrency.py`.

### ENV0065

**`CONCURRENCY_POLL_ATTEMPTS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0066

**`CONCURRENCY_POLL_INTERVAL`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0067

**`CONCURRENCY_PSQL`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`, `scripts/verify-capacity-concurrency.sh`, `scripts/verify-mcp-concurrency.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0068

**`CONCURRENCY_PSQL_BIN`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`, `scripts/verify-emergency-rebooking-concurrency.sh`, `scripts/verify-holiday-concurrency.sh`, `scripts/verify-trusted-contacts-concurrency.sh`, `scripts/verify-waitlist-concurrency.sh`.

### ENV0069

**`CONCURRENCY_QUOTED_APPLICATION_NAMES`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0070

**`CONCURRENCY_REAPED_PSQL_PIDS`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0071

**`CONCURRENCY_RPC_TIMEOUT_SECONDS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0072

**`CONCURRENCY_SESSION_PID`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`, `scripts/verify-square-terminal-concurrency.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0073

**`CONCURRENCY_SUPABASE_BIN`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0074

**`CONCURRENCY_TERM_GRACE_SECONDS`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0075

**`CONCURRENCY_TRACKED_PSQL_PIDS`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0076

**`CONCURRENCY_WATCHDOG_PID`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0077

**`CONFIG_ID`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`, `scripts/verify-mcp-concurrency.sh`.

### ENV0078

**`CONFIRM`** · `.github/workflows/staging-square-terminal.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/staging-square-terminal.yml`.

### ENV0079

**`CONFIRM_PRODUCTION_REF`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`, `scripts/apply-hosted-migrations.sh`.

### ENV0080

**`CONFIRM_STAGING_REF`** · `.github/workflows/staging-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/staging-apply-migrations.yml`.

### ENV0081

**`CONF_A`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0082

**`CONF_B`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0083

**`CONTENTION_PROVED`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0084

**`CONTROLLER_CLIENT_PID`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`.

### ENV0085

**`CUSTOMER_E2E_STACK_DIR`** · `scripts/customer-e2e/localStack.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/customer-e2e/localStack.mjs`.

### ENV0086

**`CUSTOMER_E2E_STUB_PHONE_CHECK`** · `e2e-customer/support/portal.ts`

Test or example reference only. No deployment requirement inferred. References · `e2e-customer/support/portal.ts`.

### ENV0087

**`CUSTOMER_PORTAL_URL`** · `supabase/functions/_shared/email.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/email.ts`, `supabase/functions/_shared/salonConstants.ts`, `supabase/functions/waitlist-offers/index.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0088

**`DATABASE_BACKUP_ENABLED`** · `.github/workflows/database-backup.yml`

Off. GitHub variable true admits database and Storage capture. References · `.github/workflows/database-backup.yml`, `scripts/operations/backup_freshness.py`, `src/security/databaseBackupWorkflow.test.ts`.

### ENV0089

**`DATABASE_URL`** · `scripts/verify-whatsapp-memory-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-memory-concurrency.sh`.

### ENV0090

**`DATA_DUMP_SCHEMAS`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0091

**`DB_SETUP_STARTED`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0092

**`DELAY_SECONDS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0093

**`DELETED_FILES`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0094

**`DENO_PREFIX`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0095

**`DEV`** · `src/App.jsx`

No general fallback determined. Inspect its consuming branch before use. References · `src/App.jsx`, `src/components/dev/BookingWizardShellPreview.jsx`, `src/components/dev/ComposePreview.jsx`, `src/components/dev/CustomerDashboardCardsPreview.jsx`, `src/components/dev/DevConnectionBanner.jsx`, `src/components/dev/NewClientPreview.jsx`, `src/components/dev/RightRailPreview.jsx`, `src/components/dev/UiKitchenSink.jsx`.

### ENV0096

**`DIR`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0097

**`DOG`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0098

**`DOG_A`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0099

**`DOG_B`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0100

**`DUMP_OUTCOME`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0101

**`EMAIL_FROM`** · `supabase/functions/_shared/email.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/email.test.ts`, `supabase/functions/_shared/email.ts`.

### ENV0102

**`EMERGENCY_REBOOKING_ENABLED`** · `supabase/functions/emergency-rebooking-invite/handler.ts`

Off. Requires 1 for server invitations and dispatch. References · `.env.example`, `supabase/functions/emergency-rebooking-invite/handler.ts`, `supabase/functions/emergency-rebooking-notify/handler.ts`, `supabase/functions/notify-booking-confirmed/index.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql`.

### ENV0103

**`EMERGENCY_REBOOKING_META_TEMPLATE_ID`** · `supabase/functions/emergency-rebooking-notify/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/emergency-rebooking-notify/handler.ts`, `supabase/functions/notify-booking-confirmed/index.ts`.

### ENV0104

**`EMERGENCY_REBOOKING_NOTIFICATION_ROUTE`** · `supabase/functions/emergency-rebooking-notify/handler.ts`

No route unless whatsapp_sms. Stops automated dispatch when absent. References · `supabase/functions/emergency-rebooking-notify/handler.ts`, `supabase/functions/notify-booking-confirmed/index.ts`.

### ENV0105

**`EMERGENCY_REBOOKING_PSQL_BIN`** · `scripts/verify-emergency-rebooking-concurrency.py`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/verify-emergency-rebooking-concurrency.py`.

### ENV0106

**`EVENT_NAME`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/database-backup.yml`.

### ENV0107

**`EXPECTED_PROJECT_REF`** · `scripts/apply-hosted-migrations.sh`

Shell or runner name. May be local to the script. References · `scripts/apply-hosted-migrations.sh`.

### ENV0108

**`EXPECTED_SHA`** · `.github/workflows/ci.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/ci.yml`.

### ENV0109

**`EXPECTED_STAGING_PROJECT_REF`** · `scripts/run-hosted-pgtap.sh`

Shell or runner name. May be local to the script. References · `scripts/run-hosted-pgtap.sh`.

### ENV0110

**`FAIL`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0111

**`FIRST_APP`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0112

**`FIRST_OUT`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0113

**`FIRST_PID`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0114

**`FIRST_READY`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0115

**`FIRST_RESULT`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0116

**`FIRST_STATE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0117

**`FIRST_STATUS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0118

**`FIXTURE_COLLISIONS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0119

**`FIXTURE_DOG`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0120

**`FIXTURE_HUMAN`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0121

**`FIXTURE_REMAINS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0122

**`FIXTURE_USER`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0123

**`FLOW_ENDPOINT_URI`** · `scripts/test-flow-endpoint.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/test-flow-endpoint.mjs`.

### ENV0124

**`FLOW_PASSPHRASE`** · `scripts/generate-flow-keys.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/generate-flow-keys.mjs`, `supabase/functions/whatsapp-flow-endpoint/index.ts`.

### ENV0125

**`FLOW_PRIVATE_KEY`** · `supabase/functions/whatsapp-flow-endpoint/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/whatsapp-flow-endpoint/index.ts`.

### ENV0126

**`FLOW_PRIVATE_KEY_B64`** · `supabase/functions/whatsapp-flow-endpoint/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/whatsapp-flow-endpoint/index.ts`.

### ENV0127

**`FLOW_TOKEN`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0128

**`FORBIDDEN_PROJECT`** · `.github/workflows/verify-supabase-credential-isolation.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/verify-supabase-credential-isolation.yml`, `scripts/release/migration-security.test.mjs`.

### ENV0129

**`GEOAPIFY_API_KEY`** · `supabase/functions/postcode-lookup/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/postcode-lookup/index.ts`.

### ENV0130

**`GH_TOKEN`** · `scripts/production-ref-provenance.sh`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/production-ref-provenance.sh`, `scripts/release/automation-environment.mjs`, `scripts/release/merge-gate.mjs`, `scripts/release/migration-check.mjs`.

### ENV0131

**`GITHUB_ACTOR`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`.

### ENV0132

**`GITHUB_ENV`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0133

**`GITHUB_EVENT_NAME`** · `scripts/release/migration-check.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/release/migration-check.mjs`.

### ENV0134

**`GITHUB_EVENT_PATH`** · `scripts/release/migration-check.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/release/migration-check.mjs`, `scripts/release/migration-security.test.mjs`.

### ENV0135

**`GITHUB_OUTPUT`** · `.github/workflows/backup-watchdog.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/backup-watchdog.yml`, `.github/workflows/check-migrations-applied.yml`, `.github/workflows/ci.yml`, `.github/workflows/database-backup.yml`, `.github/workflows/deploy-edge-functions.yml`, `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`.

### ENV0136

**`GITHUB_REF`** · `.github/workflows/database-backup.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`, `scripts/release/automation-environment.mjs`.

### ENV0137

**`GITHUB_REPOSITORY`** · `.github/workflows/check-migrations-applied.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`, `.github/workflows/staging-square-terminal.yml`, `scripts/operations/backup_freshness.py`, `scripts/production-ref-provenance.sh`, `scripts/release/automation-environment.mjs`.

### ENV0138

**`GITHUB_RUN_ATTEMPT`** · `scripts/release/engine.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/release/engine.mjs`, `scripts/release/migration-check.mjs`.

### ENV0139

**`GITHUB_RUN_ID`** · `.github/workflows/backup-watchdog.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/backup-watchdog.yml`, `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`, `scripts/release/migration-check.mjs`.

### ENV0140

**`GITHUB_SERVER_URL`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`.

### ENV0141

**`GITHUB_SHA`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`.

### ENV0142

**`GITHUB_STEP_SUMMARY`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`.

### ENV0143

**`GITHUB_TOKEN`** · `scripts/operations/backup_freshness.py`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/operations/backup_freshness.py`.

### ENV0144

**`GITHUB_WORKSPACE`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0145

**`GIT_SHA`** · `supabase/functions/_shared/captureFault.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/captureFault.ts`.

### ENV0146

**`HASH_A`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0147

**`HASH_B`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0148

**`HEAD_SHA`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`.

### ENV0149

**`HOLIDAY_PSQL_BIN`** · `scripts/verify-holiday-concurrency.py`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/verify-holiday-concurrency.py`.

### ENV0150

**`HOME`** · `.claude/hooks/guard-supabase-apply-migration.sh`

No general fallback determined. Inspect its consuming branch before use. References · `.claude/hooks/guard-supabase-apply-migration.sh`, `scripts/guard-supabase-hook.sh`, `scripts/whatsapp-eval/compare.mjs`.

### ENV0151

**`HOSTED_MIGRATION_TARGET`** · `scripts/apply-hosted-migrations.sh`

Shell or runner name. May be local to the script. References · `scripts/apply-hosted-migrations.sh`.

### ENV0152

**`HUMAN`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### ENV0153

**`HUMAN_A`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0154

**`HUMAN_B`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0155

**`IFS`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0156

**`IMAGE_VERSION`** · `.github/workflows/ci.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/ci.yml`.

### ENV0157

**`INTERNAL_BOOKING_TESTER`** · `ios/SmarterDog/Info.plist`

No general fallback determined. Inspect its consuming branch before use. References · `ios/SmarterDog/Info.plist`.

### ENV0158

**`IOS_DEPOSITS_ENABLED`** · `supabase/functions/_shared/squareClient.ts`

Off. Exact true for card preparation and Edge waiver. Refund handling survives. References · `.env.example`, `supabase/functions/_shared/squareClient.ts`, `supabase/functions/square-deposit-charge/handler.test.ts`, `supabase/functions/square-deposit-charge/handler.ts`, `supabase/functions/square-deposit-refund/handler.ts`, `supabase/functions/square-deposit-staff/handler.test.ts`, `supabase/functions/square-deposit-staff/handler.ts`, `supabase/functions/square-deposit-webhook/handler.ts`.

### ENV0159

**`IOS_PUSH_ENABLED`** · `ios/SmarterDog/CustomerFeature.swift`

Off. 1, true, yes or on enable eligible customer APNs delivery. References · `.env.example`, `ios/SmarterDog/CustomerFeature.swift`, `supabase/functions/_shared/apnsChannel.ts`, `supabase/functions/_shared/recipients.ts`, `supabase/functions/apns-send/handler.ts`, `supabase/functions/notify-booking-reminder/index.ts`, `supabase/functions/register-device-token/handler.ts`, `supabase/functions/reminder-send/index.ts`.

### ENV0160

**`IOS_TESTER_SHA256`** · `ci_scripts/ci_post_clone.sh`

Shell or runner name. May be local to the script. References · `ci_scripts/ci_post_clone.sh`.

### ENV0161

**`JOB_STATUS`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`.

### ENV0162

**`LEDGER_PROVENANCE`** · `scripts/apply-hosted-migrations.sh`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/apply-hosted-migrations.sh`, `scripts/release/engine.mjs`.

### ENV0163

**`LINK_OUTCOME`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`.

### ENV0164

**`LIVE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0165

**`LIVE_IDS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0166

**`LOAD_ENV_LOCAL_TEST_A`** · `src/security/loadEnvLocal.test.ts`

Test or example reference only. No deployment requirement inferred. References · `src/security/loadEnvLocal.test.ts`.

### ENV0167

**`LOAD_ENV_LOCAL_TEST_B`** · `src/security/loadEnvLocal.test.ts`

Test or example reference only. No deployment requirement inferred. References · `src/security/loadEnvLocal.test.ts`.

### ENV0168

**`LOAD_ENV_LOCAL_TEST_C`** · `src/security/loadEnvLocal.test.ts`

Test or example reference only. No deployment requirement inferred. References · `src/security/loadEnvLocal.test.ts`.

### ENV0169

**`LOAD_ENV_LOCAL_TEST_EXISTING`** · `src/security/loadEnvLocal.test.ts`

Test or example reference only. No deployment requirement inferred. References · `src/security/loadEnvLocal.test.ts`.

### ENV0170

**`MAIN_SHA`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`.

### ENV0171

**`MCP_CUSTOMER_AUTH_ENABLED`** · `mcp/booking.ts`

Off. True protects the customer endpoint with OAuth and enables the account tools. References · `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/consentPage.test.ts`, `mcp/consentPage.ts`, `mcp/customerTools.test.ts`, `mcp/oauth.test.ts`, `mcp/oauth.ts`, `mcp/vercelRuntime.test.ts`.

### ENV0172

**`MCP_CUSTOMER_ENABLED`** · `mcp/booking.ts`

Off. True exposes customer MCP outside preview and forced offline mode. References · `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/customerTools.test.ts`, `mcp/vercelRuntime.test.ts`, `scripts/booking-mcp.ts`.

### ENV0173

**`MCP_OAUTH_CLIENT_ID`** · `mcp/consentPage.ts`

No general fallback determined. Inspect its consuming branch before use. References · `mcp/consentPage.ts`, `mcp/oauth.ts`.

### ENV0174

**`MCP_PUBLIC_ORIGIN`** · `mcp/oauth.ts`

No general fallback determined. Inspect its consuming branch before use. References · `mcp/oauth.ts`.

### ENV0175

**`MCP_STAFF_ENABLED`** · `mcp/booking.ts`

Off. True exposes staff link tools outside preview and forced offline mode. References · `mcp/booking.test.ts`, `mcp/booking.ts`, `scripts/booking-mcp.ts`.

### ENV0176

**`MEMBERSHIP_CALL_SQL`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0177

**`MEMBERSHIP_CONTENTION_PROVED`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0178

**`MEMBERSHIP_FIRST_READY`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0179

**`MEMBERSHIP_FIRST_STATE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0180

**`MEMBERSHIP_FLOW_TOKEN`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0181

**`MEMBERSHIP_GROUP`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0182

**`MEMBERSHIP_PHANTOM_BOOKING`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0183

**`MEMBERSHIP_PHANTOM_DOG`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0184

**`MEMBERSHIP_PHANTOM_LIVE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0185

**`MEMBERSHIP_RESCHEDULE_APP`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0186

**`MEMBERSHIP_RESCHEDULE_OUT`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0187

**`MEMBERSHIP_RESCHEDULE_PID`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0188

**`MEMBERSHIP_RESCHEDULE_STATUS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0189

**`MEMBERSHIP_SOURCE_BOOKING`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0190

**`MEMBERSHIP_SOURCE_DOG`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0191

**`MEMBERSHIP_SOURCE_LIVE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0192

**`MEMBERSHIP_STAFF_APP`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0193

**`MEMBERSHIP_STAFF_OUT`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0194

**`MEMBERSHIP_STAFF_PID`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0195

**`MEMBERSHIP_STAFF_SQL`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0196

**`MEMBERSHIP_STAFF_STATE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0197

**`MEMBERSHIP_STAFF_STATUS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0198

**`META_ACCESS_TOKEN`** · `scripts/publish-flow.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/publish-flow.mjs`, `supabase/functions/waitlist-offers/index.ts`, `supabase/functions/whatsapp-admin/index.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-media/index.ts`, `supabase/functions/whatsapp-register/index.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### ENV0199

**`META_APP_SECRET`** · `supabase/functions/whatsapp-flow-endpoint/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/whatsapp-flow-endpoint/index.ts`, `supabase/functions/whatsapp-webhook/index.ts`.

### ENV0200

**`META_GRAPH_VERSION`** · `scripts/publish-flow.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/publish-flow.mjs`.

### ENV0201

**`META_PHONE_NUMBER_ID`** · `supabase/functions/waitlist-offers/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/waitlist-offers/index.ts`, `supabase/functions/whatsapp-admin/index.ts`, `supabase/functions/whatsapp-register/index.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### ENV0202

**`META_WABA_ID`** · `supabase/functions/whatsapp-admin/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/whatsapp-admin/index.ts`.

### ENV0203

**`META_WEBHOOK_VERIFY_TOKEN`** · `supabase/functions/whatsapp-webhook/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/whatsapp-webhook/index.ts`.

### ENV0204

**`MIGRATIONS`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`.

### ENV0205

**`MIGRATIONS_BASE_REF`** · `scripts/check-migrations.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/check-migrations.mjs`.

### ENV0206

**`MIGRATION_REF`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`.

### ENV0207

**`MIGRATION_SOURCE_DIR`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0208

**`MODE`** · `src/lib/buildFreshness.ts`

No general fallback determined. Inspect its consuming branch before use. References · `.env.example`, `src/lib/buildFreshness.ts`, `src/lib/sentry.js`, `src/supabase/hooks/useAgentFailures.ts`, `src/supabase/hooks/useDeliveryFailures.ts`.

### ENV0209

**`MODIFIED_FILES`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0210

**`NET_QUEUE_AFTER`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0211

**`NET_QUEUE_BEFORE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0212

**`NET_RESPONSE_AFTER`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0213

**`NET_RESPONSE_BEFORE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0214

**`NODE24_BIN`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0215

**`NODE_BIN`** · `scripts/guard-supabase-hook.sh`

Shell or runner name. May be local to the script. References · `scripts/guard-supabase-hook.sh`.

### ENV0216

**`NVM_DIR`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0217

**`NVM_SH`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0218

**`OFFSITE_BACKUP_ENABLED`** · `.github/workflows/database-backup.yml`

Off. True adds object-store copies to the backup job. References · `.github/workflows/database-backup.yml`, `src/security/databaseBackupWorkflow.test.ts`.

### ENV0219

**`OFFSITE_S3_ACCESS_KEY_ID`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `src/security/databaseBackupWorkflow.test.ts`.

### ENV0220

**`OFFSITE_S3_BUCKET`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0221

**`OFFSITE_S3_ENDPOINT`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0222

**`OFFSITE_S3_SECRET_ACCESS_KEY`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `src/security/databaseBackupWorkflow.test.ts`.

### ENV0223

**`ORIGINAL_BOOKING`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0224

**`ORIGINAL_GROUP`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0225

**`ORIGINAL_LIVE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0226

**`OUT_DIR`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0227

**`OVERLAY_OUTCOME`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`.

### ENV0228

**`PATH`** · `.claude/hooks/guard-supabase-apply-migration.sh`

No general fallback determined. Inspect its consuming branch before use. References · `.claude/hooks/guard-supabase-apply-migration.sh`, `.claude/hooks/session-start.sh`, `scripts/release/database.test.mjs`, `scripts/release/local-release.mjs`, `scripts/release/migration-security.test.mjs`, `scripts/release/release.test.mjs`, `scripts/whatsapp-eval/compare.mjs`, `src/security/ensureLinkedSessionPooler.test.ts`.

### ENV0229

**`PAUSED_CRON_JOBS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0230

**`PGAPPNAME`** · `scripts/verify-emergency-rebooking-concurrency.py`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/verify-emergency-rebooking-concurrency.py`.

### ENV0231

**`PGCONNECT_TIMEOUT`** · `scripts/verify-emergency-rebooking-concurrency.py`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/verify-emergency-rebooking-concurrency.py`.

### ENV0232

**`PGDATABASE`** · `scripts/postgres-concurrency-driver.sh`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/postgres-concurrency-driver.sh`, `scripts/verify-emergency-rebooking-concurrency.py`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0233

**`PGHOST`** · `scripts/postgres-concurrency-driver.sh`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/postgres-concurrency-driver.sh`, `scripts/verify-emergency-rebooking-concurrency.py`, `scripts/verify-holiday-concurrency.py`, `scripts/verify-trusted-contacts-concurrency.py`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0234

**`PGHOSTADDR`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0235

**`PGOPTIONS`** · `scripts/verify-emergency-rebooking-concurrency.py`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/verify-emergency-rebooking-concurrency.py`.

### ENV0236

**`PGPASSWORD`** · `scripts/apply-hosted-migrations.sh`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/apply-hosted-migrations.sh`, `scripts/customer-e2e/localTarget.test.mjs`, `scripts/postgres-concurrency-driver.sh`, `scripts/release/local-release.mjs`, `scripts/run-hosted-pgtap.sh`, `scripts/verify-capacity-concurrency.sh`.

### ENV0237

**`PGPORT`** · `scripts/apply-hosted-migrations.sh`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/apply-hosted-migrations.sh`, `scripts/postgres-concurrency-driver.sh`, `scripts/verify-emergency-rebooking-concurrency.py`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0238

**`PGSERVICE`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0239

**`PGSERVICEFILE`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0240

**`PGSYSCONFDIR`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0241

**`PGURL`** · `scripts/generate-capacity-parity-cases.ts`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/generate-capacity-parity-cases.ts`.

### ENV0242

**`PGUSER`** · `scripts/postgres-concurrency-driver.sh`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/postgres-concurrency-driver.sh`, `scripts/verify-emergency-rebooking-concurrency.py`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0243

**`PG_IMAGE`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0244

**`PID_A`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0245

**`PID_B`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0246

**`PIPESTATUS`** · `.github/workflows/backup-watchdog.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/backup-watchdog.yml`.

### ENV0247

**`PLAINTEXT_DIR`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0248

**`PLAYWRIGHT_BASE_URL`** · `playwright.config.ts`

No general fallback determined. Inspect its consuming branch before use. References · `playwright.config.ts`.

### ENV0249

**`PLAYWRIGHT_BOOTPROBE_BASE_URL`** · `playwright.bootprobe.config.ts`

No general fallback determined. Inspect its consuming branch before use. References · `playwright.bootprobe.config.ts`.

### ENV0250

**`PLAYWRIGHT_BOOTPROBE_PORT`** · `playwright.bootprobe.config.ts`

No general fallback determined. Inspect its consuming branch before use. References · `playwright.bootprobe.config.ts`.

### ENV0251

**`PLAYWRIGHT_CHROMIUM_EXECUTABLE`** · `playwright.bootprobe.config.ts`

No general fallback determined. Inspect its consuming branch before use. References · `playwright.bootprobe.config.ts`, `playwright.config.ts`, `playwright.customer.config.ts`, `scripts/check-icons.mjs`, `scripts/render-icons.mjs`.

### ENV0252

**`PLAYWRIGHT_PORT`** · `playwright.config.ts`

No general fallback determined. Inspect its consuming branch before use. References · `playwright.config.ts`.

### ENV0253

**`PLAYWRIGHT_PR_SMOKE`** · `playwright.config.ts`

No general fallback determined. Inspect its consuming branch before use. References · `playwright.config.ts`.

### ENV0254

**`PLAYWRIGHT_SKIP_BUILD`** · `playwright.config.ts`

No general fallback determined. Inspect its consuming branch before use. References · `playwright.config.ts`, `src/security/prSmokeNarrowViewportRun.test.ts`.

### ENV0255

**`POLL_ATTEMPTS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0256

**`POLL_INTERVAL`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0257

**`POSTCONDITION_SQL`** · `.github/workflows/production-apply-migrations.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/production-apply-migrations.yml`, `scripts/apply-hosted-migrations.sh`, `scripts/release/engine.mjs`.

### ENV0258

**`PREFLIGHT_OUTCOME`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`.

### ENV0259

**`PROBE_CASE`** · `scripts/release/migration-security.test.mjs`

Test or example reference only. No deployment requirement inferred. References · `scripts/release/migration-security.test.mjs`.

### ENV0260

**`PROBE_PATH`** · `scripts/generate-capacity-parity-cases.ts`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/generate-capacity-parity-cases.ts`.

### ENV0261

**`PROD`** · `src/App.jsx`

No general fallback determined. Inspect its consuming branch before use. References · `src/App.jsx`, `src/components/ui/OfflineDemoBanner.jsx`, `src/lib/analytics.ts`, `src/lib/sentry.js`, `src/lib/turnstile.ts`, `src/supabase/client.ts`.

### ENV0262

**`PRODUCTION_PROJECT_REF`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`, `scripts/apply-hosted-migrations.sh`, `scripts/run-hosted-pgtap.sh`.

### ENV0263

**`PRODUCTION_SUPABASE_ACCESS_TOKEN`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`, `src/security/productionApplyMigrationsWorkflow.test.ts`.

### ENV0264

**`PR_AUTHOR_TYPE`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0265

**`PR_HEAD_REPO`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0266

**`PR_NUMBER`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`.

### ENV0267

**`PR_SMOKE_ALLOW_SKIPPED`** · `scripts/assert-playwright-pr-smoke-results.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/assert-playwright-pr-smoke-results.mjs`.

### ENV0268

**`PSQL`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`, `scripts/verify-mcp-concurrency.sh`.

### ENV0269

**`PSQL_BIN`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0270

**`PW_CHROMIUM_PATH`** · `scripts/check-icons.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/check-icons.mjs`, `scripts/render-icons.mjs`.

### ENV0271

**`RC_A`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0272

**`RC_B`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0273

**`REAPPLY_MIGRATIONS`** · `.github/workflows/production-apply-migrations.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`, `scripts/apply-hosted-migrations.sh`, `scripts/release/engine.mjs`.

### ENV0274

**`RECEIPTS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0275

**`RELEASE_RESULT`** · `.github/workflows/ci.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/ci.yml`.

### ENV0276

**`RELEASE_SIGNING_IDENTITY`** · `scripts/release/build-helper.sh`

Shell or runner name. May be local to the script. References · `scripts/release/build-helper.sh`.

### ENV0277

**`RELEASE_TEAM_ID`** · `scripts/release/build-helper.sh`

Shell or runner name. May be local to the script. References · `scripts/release/build-helper.sh`.

### ENV0278

**`RELEASE_TEST_PG_BIN`** · `scripts/release/database.test.mjs`

Test or example reference only. No deployment requirement inferred. References · `scripts/release/database.test.mjs`.

### ENV0279

**`REPO_ROOT`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`, `scripts/verify-emergency-rebooking-concurrency.sh`, `scripts/verify-holiday-concurrency.sh`, `scripts/verify-mcp-concurrency.sh`, `scripts/verify-square-terminal-concurrency.sh`, `scripts/verify-trusted-contacts-concurrency.sh`, `scripts/verify-waitlist-concurrency.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0280

**`RESEND_API_KEY`** · `supabase/functions/_shared/email.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/email.test.ts`, `supabase/functions/_shared/email.ts`.

### ENV0281

**`RESTORED_TRIGGER_MODES`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0282

**`RPC_TIMEOUT_SECONDS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0283

**`RUNNER_TEMP`** · `.github/workflows/backup-watchdog.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/backup-watchdog.yml`, `.github/workflows/customer-journeys.yml`, `.github/workflows/db-tests.yml`, `.github/workflows/ios-auth.yml`, `scripts/release/migration-source.mjs`.

### ENV0284

**`RUN_ATTEMPT`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`.

### ENV0285

**`RUN_DIR`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0286

**`RUN_TOKEN`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`.

### ENV0287

**`SALON_ALERT_EMAIL`** · `supabase/functions/notify-waitlist-joined/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/notify-waitlist-joined/handler.ts`.

### ENV0288

**`SB_PREFIX`** · `.claude/hooks/session-start.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/session-start.sh`.

### ENV0289

**`SCHEMA_DUMP_SCHEMAS`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0290

**`SCRIPT_DIR`** · `.claude/hooks/guard-supabase-apply-migration.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/guard-supabase-apply-migration.sh`, `scripts/guard-supabase-hook.sh`, `scripts/verify-capacity-concurrency.sh`, `scripts/verify-db-concurrency.sh`, `scripts/verify-emergency-rebooking-concurrency.sh`, `scripts/verify-holiday-concurrency.sh`, `scripts/verify-mcp-concurrency.sh`, `scripts/verify-square-terminal-concurrency.sh`.

### ENV0291

**`SECOND_APP`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0292

**`SECOND_OUT`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0293

**`SECOND_PID`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0294

**`SECOND_RESULT`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0295

**`SECOND_STATE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0296

**`SECOND_STATUS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0297

**`SEND_INTERNAL_SECRET`** · `scripts/send-flow.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/send-flow.mjs`, `supabase/functions/apns-send/handler.ts`, `supabase/functions/apply-customer-confirm/handler.ts`, `supabase/functions/broadcast-message/index.ts`, `supabase/functions/emergency-rebooking-notify/handler.ts`, `supabase/functions/notify-booking-cancelled/handler.ts`, `supabase/functions/notify-booking-confirmed/index.ts`, `supabase/functions/notify-booking-reminder/index.ts`.

### ENV0298

**`SENTRY_AUTH_TOKEN`** · `.env.example`

Test or example reference only. No deployment requirement inferred. References · `.env.example`.

### ENV0299

**`SENTRY_DSN_EDGE`** · `supabase/functions/_shared/captureFault.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/captureFault.ts`.

### ENV0300

**`SENTRY_ENVIRONMENT`** · `supabase/functions/_shared/captureFault.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/captureFault.ts`.

### ENV0301

**`SENTRY_ORG`** · `.env.example`

Test or example reference only. No deployment requirement inferred. References · `.env.example`.

### ENV0302

**`SENTRY_PROJECT`** · `.env.example`

Test or example reference only. No deployment requirement inferred. References · `.env.example`.

### ENV0303

**`SENTRY_URL`** · `vite.sentry.js`

No general fallback determined. Inspect its consuming branch before use. References · `vite.sentry.js`.

### ENV0304

**`SHARED_GUARD`** · `scripts/guard-supabase-hook.sh`

Shell or runner name. May be local to the script. References · `scripts/guard-supabase-hook.sh`.

### ENV0305

**`SKIP_BUILDS`** · `.github/workflows/ci.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/ci.yml`, `scripts/build-combined.mjs`, `scripts/lib/preview-guard.mjs`.

### ENV0306

**`SLACK_ALERTS_DRY_RUN`** · `supabase/functions/slack-alerts/index.ts`

Off. True simulates alerts when enabled. References · `supabase/functions/slack-alerts/index.ts`.

### ENV0307

**`SLACK_ALERTS_ENABLED`** · `supabase/functions/slack-alerts/index.ts`

Off. True enables eligible Slack alerts. References · `.env.example`, `supabase/functions/slack-alerts/index.ts`, `supabase/migrations/20260915120000_slack_alerts_ledger.sql`, `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`, `supabase/migrations/20261020110000_pipeline_health_line.sql`.

### ENV0308

**`SLACK_ALERTS_TRIGGER_MODE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0309

**`SLACK_OPS_WEBHOOK`** · `supabase/functions/slack-alerts/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/slack-alerts/index.ts`.

### ENV0310

**`SLACK_SALON_TODAY_WEBHOOK`** · `supabase/functions/slack-alerts/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/slack-alerts/index.ts`.

### ENV0311

**`SOURCE_DATE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0312

**`SOURCE_SHA`** · `.github/workflows/check-migrations-applied.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/check-migrations-applied.yml`, `scripts/release/migration-source.mjs`.

### ENV0313

**`SPECS`** · `.github/workflows/ci.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/ci.yml`.

### ENV0314

**`SQUARE_ACCESS_TOKEN`** · `.github/workflows/staging-square-terminal.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/staging-square-terminal.yml`, `scripts/square-terminal-sandbox.mjs`, `supabase/functions/_shared/squareClient.test.ts`, `supabase/functions/_shared/squareClient.ts`, `supabase/functions/_shared/squareTerminal.ts`.

### ENV0315

**`SQUARE_ENVIRONMENT`** · `scripts/square-terminal-sandbox.mjs`

Defaults to sandbox. Only production selects the production endpoint. Terminal additionally checks its target. References · `scripts/square-terminal-sandbox.mjs`, `supabase/functions/_shared/squareClient.test.ts`, `supabase/functions/_shared/squareClient.ts`, `supabase/functions/_shared/squareTerminal.test.ts`, `supabase/functions/_shared/squareTerminal.ts`.

### ENV0316

**`SQUARE_LOCATION_ID`** · `supabase/functions/_shared/squareClient.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/squareClient.test.ts`, `supabase/functions/_shared/squareClient.ts`.

### ENV0317

**`SQUARE_SANDBOX_ACCESS_TOKEN`** · `.github/workflows/staging-square-terminal.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/staging-square-terminal.yml`.

### ENV0318

**`SQUARE_TERMINAL_DEVICE_ID`** · `supabase/functions/_shared/squareTerminal.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/squareTerminal.ts`.

### ENV0319

**`SQUARE_TERMINAL_ENABLED`** · `.github/workflows/staging-square-terminal.yml`

Off. Exact true allows a new checkout if credentials and device are configured. References · `.github/workflows/staging-square-terminal.yml`, `supabase/functions/_shared/squareTerminal.ts`, `supabase/functions/square-deposit-webhook/handler.ts`, `supabase/functions/square-terminal/handler.test.ts`, `supabase/functions/square-terminal/handler.ts`.

### ENV0320

**`SQUARE_WEBHOOK_NOTIFICATION_URL`** · `supabase/functions/square-deposit-webhook/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/square-deposit-webhook/handler.ts`.

### ENV0321

**`SQUARE_WEBHOOK_SIGNATURE_KEY`** · `supabase/functions/square-deposit-webhook/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/square-deposit-webhook/handler.test.ts`, `supabase/functions/square-deposit-webhook/handler.ts`.

### ENV0322

**`STAFF_APNS_ENABLED`** · `supabase/functions/notify-staff/handler.ts`

Off. 1, true, yes or on enable eligible staff Apple alerts. References · `supabase/functions/notify-staff/handler.test.ts`, `supabase/functions/notify-staff/handler.ts`.

### ENV0323

**`STAFF_PUSH_ENABLED`** · `scripts/generate-vapid-keys.mjs`

Off. True enables staff web push. References · `.env.example`, `scripts/generate-vapid-keys.mjs`, `supabase/functions/notify-staff/handler.ts`, `supabase/migrations/20260625130000_staff_web_push.sql`, `supabase/migrations/20260625140000_staff_web_push_triggers.sql`.

### ENV0324

**`STAFF_PUSH_TRIGGER_MODE`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0325

**`STAFF_RESCHEDULE_META_TEMPLATE_ID`** · `supabase/functions/notify-booking-confirmed/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/notify-booking-confirmed/index.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### ENV0326

**`STAFF_RESCHEDULE_NOTIFICATION_ROUTE`** · `supabase/functions/notify-booking-confirmed/index.ts`

Unset disables dispatch. whatsapp_sms selects the two-channel route. References · `supabase/functions/notify-booking-confirmed/index.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### ENV0327

**`STAGING_PROJECT_REF`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`, `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`, `scripts/apply-hosted-migrations.sh`, `scripts/run-hosted-pgtap.sh`.

### ENV0328

**`STAGING_STAFF_PASSWORD`** · `ios/SmarterDog/LiveBookingDebug.swift`

No general fallback determined. Inspect its consuming branch before use. References · `ios/SmarterDog/LiveBookingDebug.swift`.

### ENV0329

**`STAGING_SUPABASE_ACCESS_TOKEN`** · `.github/workflows/staging-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/staging-apply-migrations.yml`, `.github/workflows/staging-square-terminal.yml`, `.github/workflows/verify-supabase-credential-isolation.yml`.

### ENV0330

**`STAGING_TEST_EMAIL`** · `ios/SmarterDog/LiveBookingDebug.swift`

No general fallback determined. Inspect its consuming branch before use. References · `ios/SmarterDog/LiveBookingDebug.swift`.

### ENV0331

**`STAGING_TEST_PASSWORD`** · `ios/SmarterDog/LiveBookingDebug.swift`

No general fallback determined. Inspect its consuming branch before use. References · `ios/SmarterDog/LiveBookingDebug.swift`.

### ENV0332

**`STAGING_TOKEN`** · `.github/workflows/staging-square-terminal.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/staging-square-terminal.yml`.

### ENV0333

**`STORAGE_OUTCOME`** · `.github/workflows/database-backup.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/database-backup.yml`.

### ENV0334

**`STORED_IDS`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0335

**`SUPABASE_ACCESS_TOKEN`** · `.github/workflows/check-migrations-applied.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/check-migrations-drift.yml`, `.github/workflows/deploy-edge-functions.yml`, `.github/workflows/staging-square-terminal.yml`, `scripts/check-advisors.mjs`, `scripts/ensure-linked-session-pooler.sh`, `scripts/operations/storage_archive.py`, `scripts/release/merge-gate.mjs`.

### ENV0336

**`SUPABASE_ANON_KEY`** · `supabase/functions/broadcast-message/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/broadcast-message/index.ts`, `supabase/functions/dashboard-summary/index.ts`, `supabase/functions/emergency-rebooking-notify/handler.ts`, `supabase/functions/notify-booking-reminder/index.ts`, `supabase/functions/notify-customer-welcome/index.ts`, `supabase/functions/register-device-token/handler.ts`, `supabase/functions/reminder-send/index.ts`, `supabase/functions/resend-booking-notification/index.ts`.

### ENV0337

**`SUPABASE_AUTOMATION_TOKEN`** · `.github/workflows/check-advisors-drift.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-advisors-drift.yml`, `.github/workflows/check-migrations-applied.yml`, `.github/workflows/check-migrations-drift.yml`, `.github/workflows/deploy-edge-functions.yml`, `.github/workflows/verify-supabase-credential-isolation.yml`.

### ENV0338

**`SUPABASE_BIN`** · `scripts/postgres-concurrency-driver.sh`

Shell or runner name. May be local to the script. References · `scripts/postgres-concurrency-driver.sh`.

### ENV0339

**`SUPABASE_DB_PASSWORD`** · `scripts/release/local-release.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/release/local-release.mjs`.

### ENV0340

**`SUPABASE_PROJECT_REF`** · `.github/workflows/check-migrations-applied.yml`

No general fallback determined. Inspect its consuming branch before use. References · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/check-migrations-drift.yml`, `.github/workflows/deploy-edge-functions.yml`, `scripts/check-advisors.mjs`, `scripts/release/merge-gate.mjs`.

### ENV0341

**`SUPABASE_PUBLISHABLE_KEY`** · `ci_scripts/ci_post_clone.sh`

No general fallback determined. Inspect its consuming branch before use. References · `ci_scripts/ci_post_clone.sh`, `ios/Config/Config.xcconfig`, `ios/SmarterDog/Info.plist`.

### ENV0342

**`SUPABASE_SERVICE_ROLE_KEY`** · `scripts/seed-first-owner.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `.env.example`, `scripts/seed-first-owner.mjs`, `src/security/edgeFunctionAuthContract.test.ts`, `src/supabase/seed.ts`, `supabase/functions/apns-send/handler.ts`, `supabase/functions/apply-customer-confirm/handler.ts`, `supabase/functions/broadcast-message/index.ts`, `supabase/functions/calendar-feed/handler.ts`.

### ENV0343

**`SUPABASE_URL`** · `ci_scripts/ci_post_clone.sh`

No general fallback determined. Inspect its consuming branch before use. References · `.env.example`, `ci_scripts/ci_post_clone.sh`, `ios/Config/Config.xcconfig`, `ios/SmarterDog/Info.plist`, `scripts/seed-first-owner.mjs`, `scripts/send-flow.mjs`, `scripts/square-terminal-sandbox.mjs`, `src/supabase/seed.ts`.

### ENV0344

**`SUPERVISOR`** · `.claude/hooks/guard-supabase-apply-migration.sh`

Shell or runner name. May be local to the script. References · `.claude/hooks/guard-supabase-apply-migration.sh`.

### ENV0345

**`TARGET`** · `.github/workflows/staging-square-terminal.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/staging-square-terminal.yml`, `scripts/apply-hosted-migrations.sh`.

### ENV0346

**`TARGET_DATE`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0347

**`TARGET_NAME`** · `SmarterDog.xcodeproj/project.pbxproj`

No general fallback determined. Inspect its consuming branch before use. References · `SmarterDog.xcodeproj/project.pbxproj`.

### ENV0348

**`TARGET_PROJECT_REF`** · `scripts/apply-hosted-migrations.sh`

Shell or runner name. May be local to the script. References · `scripts/apply-hosted-migrations.sh`.

### ENV0349

**`TMPDIR`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0350

**`TMP_ROOT`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### ENV0351

**`TOKEN`** · `.github/workflows/verify-supabase-credential-isolation.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/verify-supabase-credential-isolation.yml`.

### ENV0352

**`TRIGGERING_ACTOR`** · `.github/workflows/production-apply-migrations.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/production-apply-migrations.yml`.

### ENV0353

**`TRUSTED_CONTACTS_PSQL_BIN`** · `scripts/verify-trusted-contacts-concurrency.py`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/verify-trusted-contacts-concurrency.py`.

### ENV0354

**`TRUSTED_SHA`** · `.github/workflows/check-migrations-applied.yml`

Shell or runner name. May be local to the script. References · `.github/workflows/check-migrations-applied.yml`.

### ENV0355

**`TURNSTILE_SITE_KEY`** · `ios/Config/Config.xcconfig`

No general fallback determined. Inspect its consuming branch before use. References · `ios/Config/Config.xcconfig`, `ios/SmarterDog/Info.plist`.

### ENV0356

**`TWILIO_ACCOUNT_SID`** · `supabase/functions/_shared/twilio.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/twilio.ts`.

### ENV0357

**`TWILIO_API_KEY`** · `supabase/functions/_shared/twilio.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/twilio.ts`.

### ENV0358

**`TWILIO_API_SECRET`** · `supabase/functions/_shared/twilio.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/twilio.ts`.

### ENV0359

**`TWILIO_AUTH_TOKEN`** · `supabase/functions/_shared/twilio.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/twilio.ts`, `supabase/functions/twilio-status/handler.ts`.

### ENV0360

**`TWILIO_MESSAGING_SERVICE_SID`** · `supabase/functions/_shared/twilio.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/twilio.ts`.

### ENV0361

**`TWILIO_SMS_FROM`** · `supabase/functions/_shared/twilio.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/twilio.ts`.

### ENV0362

**`TWILIO_STATUS_CALLBACK_URL`** · `supabase/functions/_shared/twilio.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/twilio.ts`, `supabase/functions/twilio-status/handler.ts`.

### ENV0363

**`TWILIO_WHATSAPP_FROM`** · `supabase/functions/_shared/twilio.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/twilio.ts`.

### ENV0364

**`TZ`** · `src/components/modals/WaitlistModal.component.test.jsx`

Test or example reference only. No deployment requirement inferred. References · `src/components/modals/WaitlistModal.component.test.jsx`.

### ENV0365

**`UPDATE_IOS_CAPACITY_FIXTURES`** · `src/engine/capacityParityFixtures.ios.test.ts`

Test or example reference only. No deployment requirement inferred. References · `src/engine/capacityParityFixtures.ios.test.ts`.

### ENV0366

**`UPDATE_IOS_SERVICE_PRICES`** · `src/security/iosBookingServices.test.ts`

Test or example reference only. No deployment requirement inferred. References · `src/security/iosBookingServices.test.ts`.

### ENV0367

**`UPDATE_IOS_STAFF_DAY_FIXTURES`** · `src/engine/staffDayParity.ios.test.ts`

Test or example reference only. No deployment requirement inferred. References · `src/engine/staffDayParity.ios.test.ts`.

### ENV0368

**`USER_A`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0369

**`USER_B`** · `scripts/verify-mcp-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-mcp-concurrency.sh`.

### ENV0370

**`VAPID_PRIVATE_KEY`** · `supabase/functions/notify-staff/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/notify-staff/handler.ts`.

### ENV0371

**`VAPID_PUBLIC_KEY`** · `supabase/functions/notify-staff/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/notify-staff/handler.ts`.

### ENV0372

**`VAPID_SUBJECT`** · `supabase/functions/notify-staff/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/notify-staff/handler.ts`.

### ENV0373

**`VERCEL_DEPLOYMENT_ID`** · `vite.config.js`

No general fallback determined. Inspect its consuming branch before use. References · `vite.config.js`.

### ENV0374

**`VERCEL_ENV`** · `mcp/booking.ts`

No general fallback determined. Inspect its consuming branch before use. References · `mcp/booking.ts`, `mcp/consentPage.ts`, `mcp/oauth.ts`, `scripts/lib/preview-guard.mjs`.

### ENV0375

**`VERCEL_GIT_COMMIT_SHA`** · `vite.config.js`

No general fallback determined. Inspect its consuming branch before use. References · `vite.config.js`, `vite.sentry.js`.

### ENV0376

**`VERIFICATION_STATUS`** · `scripts/release/migration-check.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/release/migration-check.mjs`.

### ENV0377

**`VITE_APP_INBOX_ENABLED`** · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

Off. Exact 1 adds app threads to the staff Inbox. References · `.env.example`, `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`, `src/lib/appInboxFlag.ts`, `src/supabase/appInbox.ts`, `supabase/migrations/20261122170000_app_messaging.sql`.

### ENV0378

**`VITE_BUILD_ID`** · `src/lib/buildFreshness.ts`

Build identity for freshness checking. No feature grant. References · `src/lib/buildFreshness.ts`, `src/vite-env.d.ts`, `vite.config.js`.

### ENV0379

**`VITE_E2E_BOOKING_POLICY_RPC`** · `playwright.config.ts`

Off. Exact 1 selects the offline test policy path. References · `playwright.config.ts`, `src/supabase/client.ts`.

### ENV0380

**`VITE_E2E_PENDING_SIGNUPS`** · `playwright.config.ts`

Test-only count in offline mode. References · `playwright.config.ts`, `src/supabase/hooks/usePendingSignupsCount.ts`.

### ENV0381

**`VITE_EMAILJS_PUBLIC_KEY`** · `website/.env.example`

Example declaration. No current website source consumer identified. References · `website/.env.example`.

### ENV0382

**`VITE_EMAILJS_SERVICE_ID`** · `website/.env.example`

Example declaration. No current website source consumer identified. References · `website/.env.example`.

### ENV0383

**`VITE_EMAILJS_TEMPLATE_ID`** · `website/.env.example`

Example declaration. No current website source consumer identified. References · `website/.env.example`.

### ENV0384

**`VITE_EMERGENCY_REBOOKING_ENABLED`** · `src/lib/emergencyRebookingFlag.ts`

Off. Exact 1 exposes priority rebooking controls. References · `.env.example`, `src/lib/emergencyRebookingFlag.ts`.

### ENV0385

**`VITE_FORCE_OFFLINE`** · `mcp/booking.ts`

Exact 1 forces the staff sample path. Set by dev. Customer and website clients have separate initialisation. References · `e2e/settings-tabs.spec.ts`, `e2e/smoke.spec.ts`, `e2e/viewport-continuity.spec.ts`, `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/consentPage.ts`, `mcp/oauth.ts`, `playwright.bootprobe.config.ts`.

### ENV0386

**`VITE_GA_MEASUREMENT_ID`** · `website/src/utils/analytics.js`

Website measurement destination. Absent disables measurement. initializeAnalytics in website/src/utils/analytics.js also requires cookieConsent stored as true. References · `website/.env.example`, `website/src/utils/analytics.js`.

### ENV0387

**`VITE_POSTHOG_HOST`** · `src/lib/analytics.ts`

Optional. European PostHog endpoint fallback. References · `.env.example`, `src/lib/analytics.ts`.

### ENV0388

**`VITE_POSTHOG_KEY`** · `playwright.customer.config.ts`

Absent disables PostHog. Production and online mode also required. References · `.env.example`, `playwright.customer.config.ts`, `src/lib/analytics.ts`, `vite.config.js`.

### ENV0389

**`VITE_SENTRY_DSN`** · `playwright.customer.config.ts`

Absent disables browser reporting. Production gate also applies. References · `.env.example`, `playwright.customer.config.ts`, `scripts/check-sentry-live.mjs`, `src/lib/sentry.js`, `src/lib/sentry.release.test.js`, `src/security/sentryLiveCheck.test.ts`.

### ENV0390

**`VITE_SENTRY_ENVIRONMENT`** · `src/lib/sentry.js`

Environment label. No activation by itself. References · `.env.example`, `src/lib/sentry.js`.

### ENV0391

**`VITE_SENTRY_RELEASE`** · `src/lib/sentry.js`

Optional release attribution. No activation by itself. References · `src/lib/sentry.js`, `src/lib/sentry.release.test.js`, `src/test/sentryBuild.test.js`, `vite.config.js`, `vite.sentry.js`.

### ENV0392

**`VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED`** · `src/supabase/staffRescheduleNotification.ts`

Off. Exact 1 and a connected client admit move intent writes. References · `src/supabase/staffRescheduleNotification.ts`.

### ENV0393

**`VITE_STAFF_SAMPLE_PREVIEW`** · `src/App.jsx`

Build-defined Boolean. Sample label only when offline. References · `src/App.jsx`, `vite.config.js`.

### ENV0394

**`VITE_SUPABASE_ANON_KEY`** · `mcp/booking.ts`

Legacy fallback only. Without either public binding the client cannot connect. References · `.env.example`, `mcp/booking.ts`, `mcp/oauth.ts`, `playwright.customer.config.ts`, `scripts/check-captcha-live.mjs`, `scripts/lib/preview-guard.mjs`, `src/security/previewDataGuard.test.ts`, `src/supabase/client.ts`.

### ENV0395

**`VITE_SUPABASE_PUBLISHABLE_KEY`** · `.github/workflows/website.yml`

Preferred public client binding. Falls back to the legacy anonymous binding. References · `.env.example`, `.github/workflows/website.yml`, `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/consentPage.test.ts`, `mcp/customerTools.test.ts`, `mcp/oauth.test.ts`, `mcp/oauth.ts`.

### ENV0396

**`VITE_SUPABASE_URL`** · `.github/workflows/website.yml`

Client endpoint. Without it no configured customer client. Website falls back to local facts. References · `.env.example`, `.github/workflows/website.yml`, `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/consentPage.test.ts`, `mcp/customerTools.test.ts`, `mcp/oauth.test.ts`, `mcp/oauth.ts`.

### ENV0397

**`VITE_TURNSTILE_SITE_KEY`** · `playwright.customer.config.ts`

Online production sign-in fails closed for a missing, blank or test key. Forced offline uses the test key and development can fall back to it. See resolveTurnstileConfig in src/lib/turnstile.ts. References · `.env.example`, `playwright.customer.config.ts`, `src/components/auth/CustomerLoginPage.component.test.jsx`, `src/components/auth/LoginPage.component.test.jsx`, `src/lib/turnstile.test.ts`, `src/lib/turnstile.ts`.

### ENV0398

**`VITE_VAPID_PUBLIC_KEY`** · `scripts/generate-vapid-keys.mjs`

Missing prevents web push registration. References · `.env.example`, `scripts/generate-vapid-keys.mjs`, `src/hooks/useStaffPush.ts`.

### ENV0399

**`WAITLIST_OFFERS_ENABLED`** · `supabase/functions/waitlist-offers/index.ts`

Off. Exact true enables automatic offers. The list can exist independently. References · `supabase/functions/waitlist-offers/index.ts`.

### ENV0400

**`WAITLIST_WHATSAPP_TEMPLATE`** · `supabase/functions/waitlist-offers/index.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/waitlist-offers/index.ts`.

### ENV0401

**`WEBHOOK_SECRET`** · `supabase/functions/_shared/aiCreditAlert.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/_shared/aiCreditAlert.ts`, `supabase/functions/notify-booking-cancelled/handler.ts`, `supabase/functions/notify-booking-confirmed/index.ts`, `supabase/functions/notify-booking-reminder/index.ts`, `supabase/functions/notify-customer-welcome/index.ts`, `supabase/functions/notify-staff/handler.ts`, `supabase/functions/notify-waitlist-joined/handler.ts`, `supabase/functions/reminder-sms-fallback/handler.ts`.

### ENV0402

**`WEBSITE_PUBLISHER_ENABLED`** · `src/security/websiteWorkflowIsolation.test.ts`

Retired. Historical website workflow isolation test reference only. References · `src/security/websiteWorkflowIsolation.test.ts`.

### ENV0403

**`WHATSAPP_BOOKING_FLOW_ID`** · `supabase/functions/whatsapp-agent/handler.ts`

No general fallback determined. Inspect its consuming branch before use. References · `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0404

**`WHATSAPP_BOOK_ENTRY_ENABLED`** · `scripts/whatsapp-eval/capture.ts`

Off. True recognises new booking intent. An existing start button is a separate path. References · `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/functions/whatsapp-agent/__tests__/humanNeeded.test.ts`, `supabase/functions/whatsapp-agent/__tests__/optOut.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0405

**`WHATSAPP_MANAGE_BOOKING_ENABLED`** · `scripts/whatsapp-eval/capture.ts`

Off. True enables the deterministic management journey. References · `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/functions/whatsapp-agent/__tests__/humanNeeded.test.ts`, `supabase/functions/whatsapp-agent/__tests__/manageDeadEnds.test.ts`, `supabase/functions/whatsapp-agent/__tests__/optOut.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0406

**`WHATSAPP_SEND_URL`** · `scripts/send-flow.mjs`

No general fallback determined. Inspect its consuming branch before use. References · `scripts/send-flow.mjs`, `supabase/functions/apply-customer-confirm/handler.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### ENV0407

**`WORKTREE_STATE`** · `scripts/verify-capacity-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-capacity-concurrency.sh`.

### ENV0408

**`WORK_DIR`** · `scripts/verify-square-terminal-concurrency.sh`

Shell or runner name. May be local to the script. References · `scripts/verify-square-terminal-concurrency.sh`.

### FLAG0001

**`AI_ASSISTANT_ENABLED`** · `scripts/whatsapp-eval/capture.ts`

On unless false. Stops the model pass when disabled. STOP and deterministic handling remain. References · `.env.example`, `scripts/whatsapp-eval/capture.ts`, `supabase/functions/_shared/agentRisk.ts`, `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/functions/whatsapp-agent/__tests__/humanNeeded.test.ts`, `supabase/functions/whatsapp-agent/__tests__/manageDeadEnds.test.ts`, `supabase/functions/whatsapp-agent/__tests__/optOut.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`.

### FLAG0002

**`AI_AUTONOMOUS_BOOKING_ENABLED`** · `scripts/whatsapp-eval/capture.ts`

Off. Even true still faces the incompatible risk conditions. References · `.env.example`, `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql`.

### FLAG0003

**`AI_AUTO_SEND_LOW_RISK`** · `supabase/functions/whatsapp-agent/handler.ts`

Off. True admits eligible low-risk replies only after the conversation and channel gates. References · `supabase/functions/whatsapp-agent/handler.ts`.

### FLAG0004

**`AI_BOOKING_DAILY_CAP`** · `supabase/functions/whatsapp-agent/handler.ts`

Defaults to five. Soft staging count per conversation. References · `supabase/functions/whatsapp-agent/handler.ts`.

### FLAG0005

**`AI_KNOWN_CUSTOMER_REVIEW_DRAFTS`** · `supabase/functions/whatsapp-agent/handler.ts`

Off. True permits the narrow review-only branch. References · `supabase/functions/whatsapp-agent/handler.ts`.

### FLAG0006

**`BROADCAST_ENABLED`** · `supabase/functions/broadcast-message/index.ts`

Derived constant, not a second environment switch. Reads BROADCAST_MESSAGE_ENABLED. References · `supabase/functions/broadcast-message/index.ts`.

### FLAG0007

**`BROADCAST_MESSAGE_ENABLED`** · `supabase/functions/broadcast-message/index.ts`

Off. True plus approved template permits sends. Preview remains separate. References · `.env.example`, `supabase/functions/broadcast-message/index.ts`.

### FLAG0008

**`CANCELLATION_WHATSAPP_ENABLED`** · `src/constants/whatsappTemplates.js`

Off. True adds WhatsApp for salon cancellations. Other eligible routes remain. References · `.env.example`, `src/constants/whatsappTemplates.js`, `supabase/functions/notify-booking-cancelled/__tests__/delivery.test.ts`, `supabase/functions/notify-booking-cancelled/handler.ts`, `supabase/functions/reminder-sms-fallback/handler.ts`.

### FLAG0009

**`DATABASE_BACKUP_ENABLED`** · `.github/workflows/database-backup.yml`

Off. GitHub variable true admits database and Storage capture. References · `.github/workflows/database-backup.yml`, `scripts/operations/backup_freshness.py`, `src/security/databaseBackupWorkflow.test.ts`.

### FLAG0010

**`EMERGENCY_REBOOKING_ENABLED`** · `supabase/functions/emergency-rebooking-invite/handler.ts`

Off. Requires 1 for server invitations and dispatch. References · `.env.example`, `supabase/functions/emergency-rebooking-invite/handler.ts`, `supabase/functions/emergency-rebooking-notify/handler.ts`, `supabase/functions/notify-booking-confirmed/index.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql`.

### FLAG0011

**`EMERGENCY_REBOOKING_NOTIFICATION_ROUTE`** · `supabase/functions/emergency-rebooking-notify/handler.ts`

No route unless whatsapp_sms. Stops automated dispatch when absent. References · `supabase/functions/emergency-rebooking-notify/handler.ts`, `supabase/functions/notify-booking-confirmed/index.ts`.

### FLAG0012

**`IOS_DEPOSITS_ENABLED`** · `supabase/functions/_shared/squareClient.ts`

Off. Exact true for card preparation and Edge waiver. Refund handling survives. References · `.env.example`, `supabase/functions/_shared/squareClient.ts`, `supabase/functions/square-deposit-charge/handler.test.ts`, `supabase/functions/square-deposit-charge/handler.ts`, `supabase/functions/square-deposit-refund/handler.ts`, `supabase/functions/square-deposit-staff/handler.test.ts`, `supabase/functions/square-deposit-staff/handler.ts`, `supabase/functions/square-deposit-webhook/handler.ts`.

### FLAG0013

**`IOS_PUSH_ENABLED`** · `ios/SmarterDog/CustomerFeature.swift`

Off. 1, true, yes or on enable eligible customer APNs delivery. References · `.env.example`, `ios/SmarterDog/CustomerFeature.swift`, `supabase/functions/_shared/apnsChannel.ts`, `supabase/functions/_shared/recipients.ts`, `supabase/functions/apns-send/handler.ts`, `supabase/functions/notify-booking-reminder/index.ts`, `supabase/functions/register-device-token/handler.ts`, `supabase/functions/reminder-send/index.ts`.

### FLAG0014

**`MCP_CUSTOMER_AUTH_ENABLED`** · `mcp/booking.ts`

Off. True protects the customer endpoint with OAuth and enables the account tools. References · `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/consentPage.test.ts`, `mcp/consentPage.ts`, `mcp/customerTools.test.ts`, `mcp/oauth.test.ts`, `mcp/oauth.ts`, `mcp/vercelRuntime.test.ts`.

### FLAG0015

**`MCP_CUSTOMER_ENABLED`** · `mcp/booking.ts`

Off. True exposes customer MCP outside preview and forced offline mode. References · `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/customerTools.test.ts`, `mcp/vercelRuntime.test.ts`, `scripts/booking-mcp.ts`.

### FLAG0016

**`MCP_STAFF_ENABLED`** · `mcp/booking.ts`

Off. True exposes staff link tools outside preview and forced offline mode. References · `mcp/booking.test.ts`, `mcp/booking.ts`, `scripts/booking-mcp.ts`.

### FLAG0017

**`OFFSITE_BACKUP_ENABLED`** · `.github/workflows/database-backup.yml`

Off. True adds object-store copies to the backup job. References · `.github/workflows/database-backup.yml`, `src/security/databaseBackupWorkflow.test.ts`.

### FLAG0018

**`SLACK_ALERTS_DRY_RUN`** · `supabase/functions/slack-alerts/index.ts`

Off. True simulates alerts when enabled. References · `supabase/functions/slack-alerts/index.ts`.

### FLAG0019

**`SLACK_ALERTS_ENABLED`** · `supabase/functions/slack-alerts/index.ts`

Off. True enables eligible Slack alerts. References · `.env.example`, `supabase/functions/slack-alerts/index.ts`, `supabase/migrations/20260915120000_slack_alerts_ledger.sql`, `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`, `supabase/migrations/20261020110000_pipeline_health_line.sql`.

### FLAG0020

**`SQUARE_ENVIRONMENT`** · `scripts/square-terminal-sandbox.mjs`

Defaults to sandbox. Only production selects the production endpoint. Terminal additionally checks its target. References · `scripts/square-terminal-sandbox.mjs`, `supabase/functions/_shared/squareClient.test.ts`, `supabase/functions/_shared/squareClient.ts`, `supabase/functions/_shared/squareTerminal.test.ts`, `supabase/functions/_shared/squareTerminal.ts`.

### FLAG0021

**`SQUARE_TERMINAL_ENABLED`** · `.github/workflows/staging-square-terminal.yml`

Off. Exact true allows a new checkout if credentials and device are configured. References · `.github/workflows/staging-square-terminal.yml`, `supabase/functions/_shared/squareTerminal.ts`, `supabase/functions/square-deposit-webhook/handler.ts`, `supabase/functions/square-terminal/handler.test.ts`, `supabase/functions/square-terminal/handler.ts`.

### FLAG0022

**`STAFF_APNS_ENABLED`** · `supabase/functions/notify-staff/handler.ts`

Off. 1, true, yes or on enable eligible staff Apple alerts. References · `supabase/functions/notify-staff/handler.test.ts`, `supabase/functions/notify-staff/handler.ts`.

### FLAG0023

**`STAFF_PUSH_ENABLED`** · `scripts/generate-vapid-keys.mjs`

Off. True enables staff web push. References · `.env.example`, `scripts/generate-vapid-keys.mjs`, `supabase/functions/notify-staff/handler.ts`, `supabase/migrations/20260625130000_staff_web_push.sql`, `supabase/migrations/20260625140000_staff_web_push_triggers.sql`.

### FLAG0024

**`STAFF_RESCHEDULE_NOTIFICATION_ROUTE`** · `supabase/functions/notify-booking-confirmed/index.ts`

Unset disables dispatch. whatsapp_sms selects the two-channel route. References · `supabase/functions/notify-booking-confirmed/index.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### FLAG0025

**`VITE_APP_INBOX_ENABLED`** · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

Off. Exact 1 adds app threads to the staff Inbox. References · `.env.example`, `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`, `src/lib/appInboxFlag.ts`, `src/supabase/appInbox.ts`, `supabase/migrations/20261122170000_app_messaging.sql`.

### FLAG0026

**`VITE_BUILD_ID`** · `src/lib/buildFreshness.ts`

Build identity for freshness checking. No feature grant. References · `src/lib/buildFreshness.ts`, `src/vite-env.d.ts`, `vite.config.js`.

### FLAG0027

**`VITE_E2E_BOOKING_POLICY_RPC`** · `playwright.config.ts`

Off. Exact 1 selects the offline test policy path. References · `playwright.config.ts`, `src/supabase/client.ts`.

### FLAG0028

**`VITE_E2E_PENDING_SIGNUPS`** · `playwright.config.ts`

Test-only count in offline mode. References · `playwright.config.ts`, `src/supabase/hooks/usePendingSignupsCount.ts`.

### FLAG0029

**`VITE_EMAILJS_PUBLIC_KEY`** · `website/.env.example`

Example declaration. No current website source consumer identified. References · `website/.env.example`.

### FLAG0030

**`VITE_EMAILJS_SERVICE_ID`** · `website/.env.example`

Example declaration. No current website source consumer identified. References · `website/.env.example`.

### FLAG0031

**`VITE_EMAILJS_TEMPLATE_ID`** · `website/.env.example`

Example declaration. No current website source consumer identified. References · `website/.env.example`.

### FLAG0032

**`VITE_EMERGENCY_REBOOKING_ENABLED`** · `src/lib/emergencyRebookingFlag.ts`

Off. Exact 1 exposes priority rebooking controls. References · `.env.example`, `src/lib/emergencyRebookingFlag.ts`.

### FLAG0033

**`VITE_FORCE_OFFLINE`** · `mcp/booking.ts`

Exact 1 forces the staff sample path. Set by dev. Customer and website clients have separate initialisation. References · `e2e/settings-tabs.spec.ts`, `e2e/smoke.spec.ts`, `e2e/viewport-continuity.spec.ts`, `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/consentPage.ts`, `mcp/oauth.ts`, `playwright.bootprobe.config.ts`.

### FLAG0034

**`VITE_GA_MEASUREMENT_ID`** · `website/src/utils/analytics.js`

Website measurement destination. Absent disables measurement. initializeAnalytics in website/src/utils/analytics.js also requires cookieConsent stored as true. References · `website/.env.example`, `website/src/utils/analytics.js`.

### FLAG0035

**`VITE_POSTHOG_HOST`** · `src/lib/analytics.ts`

Optional. European PostHog endpoint fallback. References · `.env.example`, `src/lib/analytics.ts`.

### FLAG0036

**`VITE_POSTHOG_KEY`** · `playwright.customer.config.ts`

Absent disables PostHog. Production and online mode also required. References · `.env.example`, `playwright.customer.config.ts`, `src/lib/analytics.ts`, `vite.config.js`.

### FLAG0037

**`VITE_SENTRY_DSN`** · `playwright.customer.config.ts`

Absent disables browser reporting. Production gate also applies. References · `.env.example`, `playwright.customer.config.ts`, `scripts/check-sentry-live.mjs`, `src/lib/sentry.js`, `src/lib/sentry.release.test.js`, `src/security/sentryLiveCheck.test.ts`.

### FLAG0038

**`VITE_SENTRY_ENVIRONMENT`** · `src/lib/sentry.js`

Environment label. No activation by itself. References · `.env.example`, `src/lib/sentry.js`.

### FLAG0039

**`VITE_SENTRY_RELEASE`** · `src/lib/sentry.js`

Optional release attribution. No activation by itself. References · `src/lib/sentry.js`, `src/lib/sentry.release.test.js`, `src/test/sentryBuild.test.js`, `vite.config.js`, `vite.sentry.js`.

### FLAG0040

**`VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED`** · `src/supabase/staffRescheduleNotification.ts`

Off. Exact 1 and a connected client admit move intent writes. References · `src/supabase/staffRescheduleNotification.ts`.

### FLAG0041

**`VITE_STAFF_SAMPLE_PREVIEW`** · `src/App.jsx`

Build-defined Boolean. Sample label only when offline. References · `src/App.jsx`, `vite.config.js`.

### FLAG0042

**`VITE_SUPABASE_ANON_KEY`** · `mcp/booking.ts`

Legacy fallback only. Without either public binding the client cannot connect. References · `.env.example`, `mcp/booking.ts`, `mcp/oauth.ts`, `playwright.customer.config.ts`, `scripts/check-captcha-live.mjs`, `scripts/lib/preview-guard.mjs`, `src/security/previewDataGuard.test.ts`, `src/supabase/client.ts`.

### FLAG0043

**`VITE_SUPABASE_PUBLISHABLE_KEY`** · `.github/workflows/website.yml`

Preferred public client binding. Falls back to the legacy anonymous binding. References · `.env.example`, `.github/workflows/website.yml`, `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/consentPage.test.ts`, `mcp/customerTools.test.ts`, `mcp/oauth.test.ts`, `mcp/oauth.ts`.

### FLAG0044

**`VITE_SUPABASE_URL`** · `.github/workflows/website.yml`

Client endpoint. Without it no configured customer client. Website falls back to local facts. References · `.env.example`, `.github/workflows/website.yml`, `mcp/booking.test.ts`, `mcp/booking.ts`, `mcp/consentPage.test.ts`, `mcp/customerTools.test.ts`, `mcp/oauth.test.ts`, `mcp/oauth.ts`.

### FLAG0045

**`VITE_TURNSTILE_SITE_KEY`** · `playwright.customer.config.ts`

Online production sign-in fails closed for a missing, blank or test key. Forced offline uses the test key and development can fall back to it. See resolveTurnstileConfig in src/lib/turnstile.ts. References · `.env.example`, `playwright.customer.config.ts`, `src/components/auth/CustomerLoginPage.component.test.jsx`, `src/components/auth/LoginPage.component.test.jsx`, `src/lib/turnstile.test.ts`, `src/lib/turnstile.ts`.

### FLAG0046

**`VITE_VAPID_PUBLIC_KEY`** · `scripts/generate-vapid-keys.mjs`

Missing prevents web push registration. References · `.env.example`, `scripts/generate-vapid-keys.mjs`, `src/hooks/useStaffPush.ts`.

### FLAG0047

**`WAITLIST_OFFERS_ENABLED`** · `supabase/functions/waitlist-offers/index.ts`

Off. Exact true enables automatic offers. The list can exist independently. References · `supabase/functions/waitlist-offers/index.ts`.

### FLAG0048

**`WEBSITE_PUBLISHER_ENABLED`** · `src/security/websiteWorkflowIsolation.test.ts`

Retired. Historical website workflow isolation test reference only. References · `src/security/websiteWorkflowIsolation.test.ts`.

### FLAG0049

**`WHATSAPP_BOOK_ENTRY_ENABLED`** · `scripts/whatsapp-eval/capture.ts`

Off. True recognises new booking intent. An existing start button is a separate path. References · `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/functions/whatsapp-agent/__tests__/humanNeeded.test.ts`, `supabase/functions/whatsapp-agent/__tests__/optOut.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### FLAG0050

**`WHATSAPP_MANAGE_BOOKING_ENABLED`** · `scripts/whatsapp-eval/capture.ts`

Off. True enables the deterministic management journey. References · `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/functions/whatsapp-agent/__tests__/humanNeeded.test.ts`, `supabase/functions/whatsapp-agent/__tests__/manageDeadEnds.test.ts`, `supabase/functions/whatsapp-agent/__tests__/optOut.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### SWITCH0001

**`public.ai_whatsapp_settings.enabled`** · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `.github/workflows/database-backup.yml`, `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/CustomerPush.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/CustomerV2.swift`.

### SWITCH0002

**`public.ai_whatsapp_settings.singleton`** · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `scripts/late-cancellation/isolated-schema.sql`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### SWITCH0003

**`public.app_booking_access.mode`** · `supabase/migrations/20261214090000_customer_app_booking_switch.sql`

**Gated** · off initially. Named checks membership in the tester table. Everyone still needs an authenticated user. See [native booking](features/iphone.md).

### SWITCH0004

**`public.app_booking_access.singleton`** · `supabase/migrations/20261214090000_customer_app_booking_switch.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `scripts/late-cancellation/isolated-schema.sql`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### SWITCH0005

**`public.app_booking_testers.human_id`** · `supabase/migrations/20261214090000_customer_app_booking_switch.sql`

**Gated** · membership for named mode. No individual membership is assumed. Internal build access is a separate condition. See [native booking](features/iphone.md).

### SWITCH0006

**`public.booking_capacity_audit.is_staff`** · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · `scripts/late-cancellation/isolated-schema.sql`, `scripts/verify-capacity-concurrency.sh`, `supabase/functions/broadcast-message/index.ts`, `supabase/functions/dashboard-summary/index.ts`, `supabase/functions/emergency-rebooking-notify/handler.ts`.

### SWITCH0007

**`public.booking_capacity_audit.staff_capacity_override`** · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · `scripts/verify-capacity-concurrency.sh`, `src/components/modals/NewBookingModal.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.jsx`, `src/components/modals/dog-card/DogChainBooking.jsx`, `src/hooks/useBookingActions.ts`.

### SWITCH0008

**`public.booking_capacity_audit.v_enforce`** · `supabase/migrations/20260519050000_capacity_trigger_advisory_lock_and_diag.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · not determined.

### SWITCH0009

**`public.booking_capacity_audit.v_override`** · `supabase/migrations/20260519050000_capacity_trigger_advisory_lock_and_diag.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · not determined.

### SWITCH0010

**`public.booking_denials.alternative_shown`** · `supabase/migrations/20260702181000_booking_denials.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `src/engine/denials.ts`, `src/hooks/useDenialsData.ts`.

### SWITCH0011

**`public.booking_denials.alternative_taken`** · `supabase/migrations/20260702181000_booking_denials.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `src/engine/denials.ts`, `src/hooks/useDenialsData.ts`.

### SWITCH0012

**`public.booking_policy_settings.allow_customer_cancellations`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `scripts/customer-e2e/seed.mjs`, `scripts/late-cancellation/isolated-schema.sql`.

### SWITCH0013

**`public.booking_policy_settings.allow_customer_rescheduling`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `scripts/customer-e2e/seed.mjs`, `scripts/late-cancellation/isolated-schema.sql`.

### SWITCH0014

**`public.booking_policy_settings.allow_repeat_booking`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `scripts/customer-e2e/seed.mjs`, `scripts/late-cancellation/isolated-schema.sql`.

### SWITCH0015

**`public.booking_policy_settings.auto_confirm`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · not determined.

### SWITCH0016

**`public.booking_policy_settings.customer_intake_enabled`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `scripts/customer-e2e/seed.mjs`, `scripts/late-cancellation/isolated-schema.sql`.

### SWITCH0017

**`public.booking_policy_settings.show_customer_history`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `scripts/late-cancellation/isolated-schema.sql`.

### SWITCH0018

**`public.booking_policy_settings.singleton`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `scripts/late-cancellation/isolated-schema.sql`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### SWITCH0019

**`public.booking_visits.is_last_minute`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `src/supabase/bookingVisitReceipt.ts`.

### SWITCH0020

**`public.bookings.confirmed`** · `supabase/migrations/20260330095217_phase5_schema.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `ios/SmarterDog/AppPushDelegate.swift`, `ios/SmarterDog/BookingWizard.swift`, `ios/SmarterDog/CustomerV2.swift`, `ios/SmarterDog/DepositPayment.swift`, `ios/SmarterDog/HomeView.swift`.

### SWITCH0021

**`public.bookings.deposit_required`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `ios/SmarterDog/BookingConfirm.swift`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`, `mcp/customerTools.ts`, `scripts/late-cancellation/isolated-assertions.sql`.

### SWITCH0022

**`public.bookings.staff_capacity_override`** · `supabase/migrations/20260518100000_staff_capacity_override_column.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `scripts/verify-capacity-concurrency.sh`, `src/components/modals/NewBookingModal.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.jsx`, `src/components/modals/dog-card/DogChainBooking.jsx`, `src/hooks/useBookingActions.ts`.

### SWITCH0023

**`public.calendar_feed_tokens.is_active`** · `supabase/migrations/20260414022635_calendar_feed_tokens.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `supabase/functions/_shared/calendar-auth.ts`.

### SWITCH0024

**`public.day_settings.is_open`** · `supabase/migrations/20260330095121_initial_schema.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `ios/SmarterDog/BookingAvailability.swift`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/StaffDayModels.swift`, `ios/SmarterDog/StaffDiary.swift`, `mcp/booking.ts`.

### SWITCH0025

**`public.device_tokens.notifications_enabled`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `ios/SmarterDog/CustomerPush.swift`, `ios/SmarterDog/StaffPush.swift`, `supabase/functions/_shared/deviceTokens.ts`, `supabase/functions/_shared/staffPush.ts`, `supabase/functions/notify-staff/handler.ts`.

### SWITCH0026

**`public.dogs.is_pregnant`** · `supabase/migrations/20260623130000_dog_pregnancy_gate.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/BookingWizard.swift`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/StaffDayModels.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`.

### SWITCH0027

**`public.dogs.neutered`** · `supabase/migrations/20260609140000_join_the_pack_signup.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · `src/components/customer/onboarding/JoinThePackOnboarding.jsx`, `src/components/modals/AddDogModal.jsx`, `src/components/modals/dog-card/DogDetailsSection.jsx`, `src/components/modals/dog-card/DogProfile.jsx`, `src/components/modals/dog-card/useDogEditForm.js`.

### SWITCH0028

**`public.emergency_closure_reservations.opened_by_closure`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · not determined.

### SWITCH0029

**`public.emergency_closure_reservations.prior_day_is_open`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · not determined.

### SWITCH0030

**`public.emergency_closure_reservations.staffing_authorised`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · not determined.

### SWITCH0031

**`public.emergency_closure_reservations.was_normally_closed`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · not determined.

### SWITCH0032

**`public.emergency_closures.allow_partial_manual_resolution`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · not determined.

### SWITCH0033

**`public.humans.ai_whatsapp_allowed`** · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `src/supabase/hooks/humans/helpers.ts`, `src/supabase/hooks/humans/useHumanMutations.ts`, `src/supabase/transforms.ts`, `supabase/functions/whatsapp-send/handler.ts`.

### SWITCH0034

**`public.humans.deposit_required`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `ios/SmarterDog/BookingConfirm.swift`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`, `mcp/customerTools.ts`, `scripts/late-cancellation/isolated-assertions.sql`.

### SWITCH0035

**`public.humans.email_opted_out`** · `supabase/migrations/20260505210721_humans_opt_out_columns.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `src/engine/bookingConfirmation.ts`, `src/hooks/useRetentionData.ts`, `src/supabase/repositories/bookingConfirmationRepo.ts`, `src/supabase/repositories/humansRepo.ts`, `supabase/functions/_shared/channelPolicy.ts`.

### SWITCH0036

**`public.humans.sms`** · `supabase/migrations/20260330095121_initial_schema.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/StaffCollectionNotice.swift`, `ios/SmarterDog/StaffCollectionNoticeSheet.swift`, `ios/SmarterDog/SupabaseSessionClient.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`.

### SWITCH0037

**`public.humans.sms_opted_out`** · `supabase/migrations/20260505210721_humans_opt_out_columns.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `ios/SmarterDog/StaffCollectionNotice.swift`, `src/engine/bookingConfirmation.ts`, `src/engine/collectionNotice.ts`, `src/engine/signupDecline.ts`, `src/hooks/useRetentionData.ts`.

### SWITCH0038

**`public.humans.whatsapp`** · `supabase/migrations/20260330095121_initial_schema.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `.github/workflows/ci.yml`, `.github/workflows/db-tests.yml`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/StaffCollectionNotice.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`.

### SWITCH0039

**`public.humans.whatsapp_opted_out`** · `supabase/migrations/20260505210721_humans_opt_out_columns.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `ios/SmarterDog/StaffCollectionNotice.swift`, `src/components/modals/collection-notice/CollectionNoticeModal.jsx`, `src/engine/bookingConfirmation.ts`, `src/engine/collectionNotice.ts`, `src/engine/whatsappReenable.ts`.

### SWITCH0040

**`public.salon_config.enforce_server_capacity`** · `supabase/migrations/20260331083432_capacity_trigger.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `scripts/generate-capacity-parity-cases.ts`, `scripts/verify-capacity-concurrency.sh`, `scripts/verify-mcp-concurrency.sh`.

### SWITCH0041

**`public.salon_holidays.enabled`** · `supabase/migrations/20260905141035_scheduled_holiday_notices.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `.github/workflows/database-backup.yml`, `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/CustomerPush.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/CustomerV2.swift`.

### SWITCH0042

**`public.salon_todos.done`** · `supabase/migrations/20260422013402_create_salon_todos_table.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `.claude/hooks/guard-supabase-apply-migration.sh`, `.claude/hooks/session-start.sh`, `.github/workflows/backup-watchdog.yml`, `.github/workflows/check-migrations-applied.yml`, `.github/workflows/check-migrations-drift.yml`.

### SWITCH0043

**`public.slack_alerts.dry_run`** · `supabase/migrations/20260915120000_slack_alerts_ledger.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `src/supabase/hooks/useStaffMessaging.ts`, `supabase/functions/broadcast-message/index.ts`, `supabase/functions/slack-alerts/index.ts`.

### SWITCH0044

**`public.staff_alert_prefs.cancellation`** · `supabase/migrations/20260625130000_staff_web_push.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/ci.yml`, `.github/workflows/db-tests.yml`, `.github/workflows/ios-auth.yml`, `ios/SmarterDog/BookingCancel.swift`.

### SWITCH0045

**`public.staff_alert_prefs.messages`** · `supabase/migrations/20260625130000_staff_web_push.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `eslint/import-boundaries.js`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/MessagesView.swift`, `ios/SmarterDog/MessengerClient.swift`, `ios/SmarterDog/StaffDayModels.swift`.

### SWITCH0046

**`public.staff_alert_prefs.new_booking`** · `supabase/migrations/20260625130000_staff_web_push.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `ios/SmarterDog/StaffPush.swift`, `src/supabase/repositories/staffPushRepo.ts`, `supabase/functions/_shared/slackAlertWindow.ts`, `supabase/functions/_shared/slackMessage.ts`, `supabase/functions/_shared/staffPush.ts`.

### SWITCH0047

**`public.staff_alert_prefs.new_client`** · `supabase/migrations/20260625130000_staff_web_push.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `ios/SmarterDog/StaffPush.swift`, `src/supabase/repositories/staffPushRepo.ts`, `supabase/functions/_shared/staffPush.ts`, `supabase/functions/notify-staff/handler.ts`.

### SWITCH0048

**`public.staff_alert_prefs.reschedule`** · `supabase/migrations/20260625130000_staff_web_push.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `.github/workflows/db-tests.yml`, `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookingFlowModel.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/StaffPush.swift`.

### SWITCH0049

**`public.staff_alert_prefs.waitlist`** · `supabase/migrations/20260625130000_staff_web_push.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `ios/SmarterDog/BookingModels.swift`, `ios/SmarterDog/StaffPush.swift`, `mcp/customerTools.ts`, `scripts/customer-e2e/prepare.mjs`, `scripts/generate-launch-kit.mjs`.

### SWITCH0050

**`public.staff_collection_notice_claims.recorded`** · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/production-apply-migrations.yml`, `ios/SmarterDog/StaffCheckout.swift`, `ios/SmarterDog/StaffCollectionNotice.swift`, `mcp/customerTools.ts`.

### SWITCH0051

**`public.whatsapp_conversations.auto_send_enabled`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `scripts/whatsapp-eval/capture.ts`, `src/components/views/inbox/thread/whyHeld.js`, `src/supabase/appInbox.ts`, `src/supabase/hooks/inbox/inboxFetchers.ts`, `src/supabase/hooks/inbox/inboxTypes.ts`.

### SWITCH0052

**`public.whatsapp_conversations.autonomous_booking_enabled`** · `supabase/migrations/20260512140000_whatsapp_autonomous_booking.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `scripts/whatsapp-eval/capture.ts`, `src/supabase/hooks/inbox/inboxFetchers.ts`, `src/supabase/hooks/inbox/inboxTypes.ts`, `src/supabase/hooks/inbox/useAIModeControls.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### SWITCH0053

**`public.whatsapp_drafts.auto_send_eligible`** · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `src/components/views/inbox/thread/whyHeld.js`, `src/data/sample.js`, `src/supabase/hooks/inbox/inboxFetchers.ts`, `src/supabase/hooks/inbox/inboxTypes.ts`, `supabase/functions/whatsapp-agent/handler.ts`.

### SWITCH0054

**`public.whatsapp_drafts.handoff_required`** · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql`

Boolean declaration. Initial default · false. Same-name references, which can include unrelated tables · `src/components/views/inbox/thread/DraftPanel.jsx`, `src/components/views/inbox/thread/whyHeld.js`, `src/components/views/inbox/workspace/ThreadPane.jsx`, `src/components/views/inbox/workspace/inboxWorkspaceModel.js`, `src/data/sample.js`.

### SWITCH0055

**`public.whatsapp_drafts.requires_approval`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

Boolean declaration. Initial default · true. Same-name references, which can include unrelated tables · `supabase/functions/whatsapp-agent/handler.ts`.

### SWITCH0056

**`public.whatsapp_events.signature_valid`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-webhook/index.ts`.

### SWITCH0057

**`smarter_dog_private.booking_change_reviews.auto_confirm`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · not determined.

### SWITCH0058

**`smarter_dog_private.staff_reschedule_operations.capacity_override`** · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql`

Boolean declaration. Initial default · not determined. Same-name references, which can include unrelated tables · not determined.

### LAUNCH0001

**`-liveBooking`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Requires the LiveBookingGuard.isStaging check and test credentials in ios/SmarterDog/LiveBookingDebug.swift. Staff Today also needs a staff profile. This is not a sample mode.

### LAUNCH0002

**`-liveStaffToday`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Requires the LiveBookingGuard.isStaging check and test credentials in ios/SmarterDog/LiveBookingDebug.swift. Staff Today also needs a staff profile. This is not a sample mode.

### LAUNCH0003

**`-sampleBookGroom`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Local sample scene for group groom selection. The first matching sample branch takes precedence.

### LAUNCH0004

**`-sampleBooked`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Local sample scene for one saved booking. The first matching sample branch takes precedence.

### LAUNCH0005

**`-sampleBookedGroup`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Local sample scene for a saved group. The first matching sample branch takes precedence.

### LAUNCH0006

**`-sampleBooking`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Local sample scene for the booking wizard. The first matching sample branch takes precedence.

### LAUNCH0007

**`-sampleCancellation`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Local sample scene for the cancellation flow. The first matching sample branch takes precedence.

### LAUNCH0008

**`-sampleHome`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Local sample scene for customer home. The first matching sample branch takes precedence.

### LAUNCH0009

**`-samplePreset`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Select pick, times or together within the sample booking journey.

### LAUNCH0010

**`-sampleStaffDiary`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Local sample scene for the staff diary. The first matching sample branch takes precedence.

### LAUNCH0011

**`-sampleStaffToday`** · `ios/SmarterDog/SmarterDogApp.swift`

**Gated** · DEBUG only. Absent by default. Local sample scene for staff Today. The first matching sample branch takes precedence.

### LAUNCH0012

**`-sandboxDeclined`** · `ios/SmarterDog/DepositCardForm.swift`

**Gated** · DEBUG only. Absent by default. With sandbox deposits selected, return the simulated decline token instead of the accepted one.

### LAUNCH0013

**`-sandboxDeposits`** · `ios/SmarterDog/DepositPayment.swift`

**Gated** · DEBUG only. Absent by default. Selects the sandbox token provider in ios/SmarterDog/DepositCardForm.swift. Release builds lack a card token provider.

### NATIVEFLAG0001

**`booksSeveralDogs`** · `ios/SmarterDog/CustomerFeature.swift`

**Gated** · true in DEBUG, false in release. Check the caller for additional internal-tool conditions. See the [iPhone guide](features/iphone.md).

### NATIVEFLAG0002

**`groomPreferencesEnabled`** · `ios/SmarterDog/CustomerFeature.swift`

**Dormant** · false in all builds. See the [iPhone guide](features/iphone.md).

### NATIVEFLAG0003

**`nailTrimIsBookable`** · `ios/SmarterDog/CustomerFeature.swift`

**Dormant** · false in all builds. See the [iPhone guide](features/iphone.md).

### NATIVEFLAG0004

**`reschedulesInApp`** · `ios/SmarterDog/CustomerFeature.swift`

**Gated** · true in DEBUG, false in release. Check the caller for additional internal-tool conditions. See the [iPhone guide](features/iphone.md).

### NATIVEFLAG0005

**`showsVisitReminder`** · `ios/SmarterDog/CustomerFeature.swift`

**Gated** · true in DEBUG, false in release. Check the caller for additional internal-tool conditions. See the [iPhone guide](features/iphone.md).
