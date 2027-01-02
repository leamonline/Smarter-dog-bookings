# Coverage ledger

Base `main@de8de6a27b6645972e872fdccaaa4c2b88587d87` · 28 December 2026 · **5,903 rows** · ordered static analysis. No hosted checks.

The unit is a declaration or binding, not a unique business feature. An export from two modules has two rows. ENV includes shell locals and test references to avoid losing names. SWITCH includes Boolean state as well as policy. RPC includes private and trigger functions. A link is a locator, not a claim of activation.

## Rebuild

From a clean checkout of the pinned commit with the lockfile dependencies installed, save the Python block in [Inventory source](inventory.md) outside the checkout and run `python3 ../scan.py > ../rows.tsv`. Use Node 24 and Python 3.9 or later. It uses `git ls-tree -r --name-only`, reads tracked source only, runs the TypeScript compiler in memory, then emits tab-separated ID, name and path. No database or environment credentials are required.

The migration pass splits statements outside literals, folds replacements, drops, renames and named schedules, and expands the OAuth table arrays. Catalogue-dependent policies are inferred. Dynamic SQL, inherited permissions, additional platform objects and runtime dispatch require separate verification.

| Set | Count | First ID |
|---|---:|---|
| [AGENT](#agent) | 10 | AGENT0001 |
| [BUCKET](#bucket) | 3 | BUCKET0001 |
| [CI](#ci) | 15 | CI0001 |
| [CRON](#cron) | 19 | CRON0001 |
| [EDGE](#edge) | 39 | EDGE0001 |
| [ENV](#env) | 408 | ENV0001 |
| [EXPORT](#export) | 2204 | EXPORT0001 |
| [FLAG](#flag) | 50 | FLAG0001 |
| [FLOW](#flow) | 13 | FLOW0001 |
| [HTTP](#http) | 4 | HTTP0001 |
| [INDEX](#index) | 184 | INDEX0001 |
| [IOSFUNC](#iosfunc) | 571 | IOSFUNC0001 |
| [LAUNCH](#launch) | 13 | LAUNCH0001 |
| [MIGRATION](#migration) | 296 | MIGRATION0001 |
| [NATIVEFLAG](#nativeflag) | 5 | NATIVEFLAG0001 |
| [NPM](#npm) | 72 | NPM0001 |
| [PAGE](#page) | 18 | PAGE0001 |
| [PGTAP](#pgtap) | 124 | PGTAP0001 |
| [POLICY](#policy) | 156 | POLICY0001 |
| [PROMPT](#prompt) | 12 | PROMPT0001 |
| [REALTIME](#realtime) | 11 | REALTIME0001 |
| [RESOURCE](#resource) | 2 | RESOURCE0001 |
| [ROUTE](#route) | 28 | ROUTE0001 |
| [ROUTING](#routing) | 78 | ROUTING0001 |
| [RPC](#rpc) | 370 | RPC0001 |
| [SCRIPT](#script) | 107 | SCRIPT0001 |
| [SETTING](#setting) | 12 | SETTING0001 |
| [SHARED](#shared) | 68 | SHARED0001 |
| [SWIFT](#swift) | 63 | SWIFT0001 |
| [SWIFTUI](#swiftui) | 114 | SWIFTUI0001 |
| [SWITCH](#switch) | 58 | SWITCH0001 |
| [TABLE](#table) | 100 | TABLE0001 |
| [TOOL](#tool) | 16 | TOOL0001 |
| [TRIGGER](#trigger) | 135 | TRIGGER0001 |
| [UI](#ui) | 522 | UI0001 |
| [VIEW](#view) | 3 | VIEW0001 |

## AGENT

| ID | Name or binding | Location |
|---|---|---|
| AGENT0001 | `.agent/PLANS.md` | [features/tooling](features/tooling.md#agent0001) |
| AGENT0002 | `.agents/hooks.json` | [features/tooling](features/tooling.md#agent0002) |
| AGENT0003 | `.agents/skills/smarter-dog-booking-change/SKILL.md` | [features/tooling](features/tooling.md#agent0003) |
| AGENT0004 | `.agents/skills/smarter-dog-codebase-memory/SKILL.md` | [features/tooling](features/tooling.md#agent0004) |
| AGENT0005 | `.agents/skills/smarter-dog-release-review/SKILL.md` | [features/tooling](features/tooling.md#agent0005) |
| AGENT0006 | `.agents/skills/smarter-dog-release/SKILL.md` | [features/tooling](features/tooling.md#agent0006) |
| AGENT0007 | `.claude/agents/codebase-memory.md` | [features/tooling](features/tooling.md#agent0007) |
| AGENT0008 | `.claude/settings.json` | [features/tooling](features/tooling.md#agent0008) |
| AGENT0009 | `.claude/skills/smarter-dog-release/SKILL.md` | [features/tooling](features/tooling.md#agent0009) |
| AGENT0010 | `.codex/hooks.json` | [features/tooling](features/tooling.md#agent0010) |

## BUCKET

| ID | Name or binding | Location |
|---|---|---|
| BUCKET0001 | `dog-photos` | [data-model](data-model.md#bucket0001) |
| BUCKET0002 | `groom-photos` | [data-model](data-model.md#bucket0002) |
| BUCKET0003 | `whatsapp-media` | [data-model](data-model.md#bucket0003) |

## CI

| ID | Name or binding | Location |
|---|---|---|
| CI0001 | `backup-watchdog.yml` | [features/operations](features/operations.md#ci0001) |
| CI0002 | `check-advisors-drift.yml` | [features/operations](features/operations.md#ci0002) |
| CI0003 | `check-migrations-applied.yml` | [features/operations](features/operations.md#ci0003) |
| CI0004 | `check-migrations-drift.yml` | [features/operations](features/operations.md#ci0004) |
| CI0005 | `ci.yml` | [features/operations](features/operations.md#ci0005) |
| CI0006 | `customer-journeys.yml` | [features/operations](features/operations.md#ci0006) |
| CI0007 | `database-backup.yml` | [features/operations](features/operations.md#ci0007) |
| CI0008 | `db-tests.yml` | [features/operations](features/operations.md#ci0008) |
| CI0009 | `deploy-edge-functions.yml` | [features/operations](features/operations.md#ci0009) |
| CI0010 | `ios-auth.yml` | [features/operations](features/operations.md#ci0010) |
| CI0011 | `production-apply-migrations.yml` | [features/operations](features/operations.md#ci0011) |
| CI0012 | `staging-apply-migrations.yml` | [features/operations](features/operations.md#ci0012) |
| CI0013 | `staging-square-terminal.yml` | [features/operations](features/operations.md#ci0013) |
| CI0014 | `verify-supabase-credential-isolation.yml` | [features/operations](features/operations.md#ci0014) |
| CI0015 | `website.yml` | [features/operations](features/operations.md#ci0015) |

## CRON

| ID | Name or binding | Location |
|---|---|---|
| CRON0001 | `daily-booking-reminder-1400-utc` | [functions/jobs](functions/jobs.md#cron0001) |
| CRON0002 | `daily-booking-reminder-1500-utc` | [functions/jobs](functions/jobs.md#cron0002) |
| CRON0003 | `daily-booking-reminder-late-1800-utc` | [functions/jobs](functions/jobs.md#cron0003) |
| CRON0004 | `daily-booking-reminder-late-1900-utc` | [functions/jobs](functions/jobs.md#cron0004) |
| CRON0005 | `deposit-auto-release` | [functions/jobs](functions/jobs.md#cron0005) |
| CRON0006 | `emergency-rebooking-notification-recovery` | [functions/jobs](functions/jobs.md#cron0006) |
| CRON0007 | `notification-pending-reaper` | [functions/jobs](functions/jobs.md#cron0007) |
| CRON0008 | `prune_abandoned_signups_daily` | [functions/jobs](functions/jobs.md#cron0008) |
| CRON0009 | `prune_measurement_telemetry_daily` | [functions/jobs](functions/jobs.md#cron0009) |
| CRON0010 | `prune_slack_alerts_daily` | [functions/jobs](functions/jobs.md#cron0010) |
| CRON0011 | `reminder-sms-fallback-hourly` | [functions/jobs](functions/jobs.md#cron0011) |
| CRON0012 | `slack-alerts-pipeline-health-0600-utc` | [functions/jobs](functions/jobs.md#cron0012) |
| CRON0013 | `slack-alerts-pipeline-health-0700-utc` | [functions/jobs](functions/jobs.md#cron0013) |
| CRON0014 | `slack-alerts-summary-0715-utc` | [functions/jobs](functions/jobs.md#cron0014) |
| CRON0015 | `slack-alerts-summary-0815-utc` | [functions/jobs](functions/jobs.md#cron0015) |
| CRON0016 | `slack-alerts-sweep` | [functions/jobs](functions/jobs.md#cron0016) |
| CRON0017 | `staff-reschedule-notification-recovery` | [functions/jobs](functions/jobs.md#cron0017) |
| CRON0018 | `suggest_conversation_closures_daily` | [functions/jobs](functions/jobs.md#cron0018) |
| CRON0019 | `waitlist-offers` | [functions/jobs](functions/jobs.md#cron0019) |

## EDGE

| ID | Name or binding | Location |
|---|---|---|
| EDGE0001 | `apns-send` | [functions/edge](functions/edge.md#edge0001) |
| EDGE0002 | `apply-customer-confirm` | [functions/edge](functions/edge.md#edge0002) |
| EDGE0003 | `broadcast-message` | [functions/edge](functions/edge.md#edge0003) |
| EDGE0004 | `calendar-feed` | [functions/edge](functions/edge.md#edge0004) |
| EDGE0005 | `calendar-ics` | [functions/edge](functions/edge.md#edge0005) |
| EDGE0006 | `customer-phone-on-file` | [functions/edge](functions/edge.md#edge0006) |
| EDGE0007 | `dashboard-summary` | [functions/edge](functions/edge.md#edge0007) |
| EDGE0008 | `emergency-rebooking-invite` | [functions/edge](functions/edge.md#edge0008) |
| EDGE0009 | `emergency-rebooking-notify` | [functions/edge](functions/edge.md#edge0009) |
| EDGE0010 | `notify-booking-cancelled` | [functions/edge](functions/edge.md#edge0010) |
| EDGE0011 | `notify-booking-confirmed` | [functions/edge](functions/edge.md#edge0011) |
| EDGE0012 | `notify-booking-reminder` | [functions/edge](functions/edge.md#edge0012) |
| EDGE0013 | `notify-customer-welcome` | [functions/edge](functions/edge.md#edge0013) |
| EDGE0014 | `notify-staff` | [functions/edge](functions/edge.md#edge0014) |
| EDGE0015 | `notify-waitlist-joined` | [functions/edge](functions/edge.md#edge0015) |
| EDGE0016 | `postcode-lookup` | [functions/edge](functions/edge.md#edge0016) |
| EDGE0017 | `register-device-token` | [functions/edge](functions/edge.md#edge0017) |
| EDGE0018 | `reminder-send` | [functions/edge](functions/edge.md#edge0018) |
| EDGE0019 | `reminder-sms-fallback` | [functions/edge](functions/edge.md#edge0019) |
| EDGE0020 | `resend-booking-notification` | [functions/edge](functions/edge.md#edge0020) |
| EDGE0021 | `slack-alerts` | [functions/edge](functions/edge.md#edge0021) |
| EDGE0022 | `sms-send` | [functions/edge](functions/edge.md#edge0022) |
| EDGE0023 | `square-deposit-charge` | [functions/edge](functions/edge.md#edge0023) |
| EDGE0024 | `square-deposit-refund` | [functions/edge](functions/edge.md#edge0024) |
| EDGE0025 | `square-deposit-staff` | [functions/edge](functions/edge.md#edge0025) |
| EDGE0026 | `square-deposit-webhook` | [functions/edge](functions/edge.md#edge0026) |
| EDGE0027 | `square-terminal` | [functions/edge](functions/edge.md#edge0027) |
| EDGE0028 | `staff-invite` | [functions/edge](functions/edge.md#edge0028) |
| EDGE0029 | `twilio-status` | [functions/edge](functions/edge.md#edge0029) |
| EDGE0030 | `waitlist-offers` | [functions/edge](functions/edge.md#edge0030) |
| EDGE0031 | `whatsapp-admin` | [functions/edge](functions/edge.md#edge0031) |
| EDGE0032 | `whatsapp-agent` | [functions/edge](functions/edge.md#edge0032) |
| EDGE0033 | `whatsapp-flow-endpoint` | [functions/edge](functions/edge.md#edge0033) |
| EDGE0034 | `whatsapp-generate-reply` | [functions/edge](functions/edge.md#edge0034) |
| EDGE0035 | `whatsapp-media` | [functions/edge](functions/edge.md#edge0035) |
| EDGE0036 | `whatsapp-register` | [functions/edge](functions/edge.md#edge0036) |
| EDGE0037 | `whatsapp-send` | [functions/edge](functions/edge.md#edge0037) |
| EDGE0038 | `whatsapp-update-notes` | [functions/edge](functions/edge.md#edge0038) |
| EDGE0039 | `whatsapp-webhook` | [functions/edge](functions/edge.md#edge0039) |

## ENV

| ID | Name or binding | Location |
|---|---|---|
| ENV0001 | `A1_S1_PID` | [configuration](configuration.md#env0001) |
| ENV0002 | `A1_S2_PID` | [configuration](configuration.md#env0002) |
| ENV0003 | `A2_S1_PID` | [configuration](configuration.md#env0003) |
| ENV0004 | `A2_S2_PID` | [configuration](configuration.md#env0004) |
| ENV0005 | `ACTIVE_COUNT` | [configuration](configuration.md#env0005) |
| ENV0006 | `ACTOR` | [configuration](configuration.md#env0006) |
| ENV0007 | `ADDED_FILES` | [configuration](configuration.md#env0007) |
| ENV0008 | `AFTER_OUTCOME` | [configuration](configuration.md#env0008) |
| ENV0009 | `AFTER_SHA` | [configuration](configuration.md#env0009) |
| ENV0010 | `AGENT` | [configuration](configuration.md#env0010) |
| ENV0011 | `AGENT_CALLBACK_SECRET` | [configuration](configuration.md#env0011) |
| ENV0012 | `AI_ASSISTANT_ENABLED` | [configuration](configuration.md#env0012) |
| ENV0013 | `AI_AUTONOMOUS_BOOKING_ENABLED` | [configuration](configuration.md#env0013) |
| ENV0014 | `AI_AUTO_SEND_LOW_RISK` | [configuration](configuration.md#env0014) |
| ENV0015 | `AI_BOOKING_DAILY_CAP` | [configuration](configuration.md#env0015) |
| ENV0016 | `AI_KNOWN_CUSTOMER_REVIEW_DRAFTS` | [configuration](configuration.md#env0016) |
| ENV0017 | `ALLOWED_PROJECT` | [configuration](configuration.md#env0017) |
| ENV0018 | `ANALYZE` | [configuration](configuration.md#env0018) |
| ENV0019 | `ANTHROPIC_API_KEY` | [configuration](configuration.md#env0019) |
| ENV0020 | `APNS_BUNDLE_ID` | [configuration](configuration.md#env0020) |
| ENV0021 | `APNS_KEY_ID` | [configuration](configuration.md#env0021) |
| ENV0022 | `APNS_PRIVATE_KEY` | [configuration](configuration.md#env0022) |
| ENV0023 | `APNS_TEAM_ID` | [configuration](configuration.md#env0023) |
| ENV0024 | `APPLY_CONFIRM_INTERNAL_SECRET` | [configuration](configuration.md#env0024) |
| ENV0025 | `APPLY_OUTCOME` | [configuration](configuration.md#env0025) |
| ENV0026 | `ARTIFACT_NAME` | [configuration](configuration.md#env0026) |
| ENV0027 | `ATTEMPT_A1` | [configuration](configuration.md#env0027) |
| ENV0028 | `ATTEMPT_A2` | [configuration](configuration.md#env0028) |
| ENV0029 | `ATTEMPT_B` | [configuration](configuration.md#env0029) |
| ENV0030 | `BACKUP_AGE_PUBLIC_KEY` | [configuration](configuration.md#env0030) |
| ENV0031 | `BACKUP_MAX_AGE_HOURS` | [configuration](configuration.md#env0031) |
| ENV0032 | `BASE_REF` | [configuration](configuration.md#env0032) |
| ENV0033 | `BASE_SHA` | [configuration](configuration.md#env0033) |
| ENV0034 | `BASHPID` | [configuration](configuration.md#env0034) |
| ENV0035 | `BASH_SOURCE` | [configuration](configuration.md#env0035) |
| ENV0036 | `BEFORE_SHA` | [configuration](configuration.md#env0036) |
| ENV0037 | `BOOKING_A1` | [configuration](configuration.md#env0037) |
| ENV0038 | `BOOKING_A2` | [configuration](configuration.md#env0038) |
| ENV0039 | `BOOKING_B` | [configuration](configuration.md#env0039) |
| ENV0040 | `BOOKING_CANCEL_TRIGGER_MODE` | [configuration](configuration.md#env0040) |
| ENV0041 | `BOOKING_INSERT_TRIGGER_MODE` | [configuration](configuration.md#env0041) |
| ENV0042 | `BROADCAST_ENABLED` | [configuration](configuration.md#env0042) |
| ENV0043 | `BROADCAST_MESSAGE_ENABLED` | [configuration](configuration.md#env0043) |
| ENV0044 | `BROWSER_SHA` | [configuration](configuration.md#env0044) |
| ENV0045 | `B_S1_PID` | [configuration](configuration.md#env0045) |
| ENV0046 | `B_S2_PID` | [configuration](configuration.md#env0046) |
| ENV0047 | `B_S3_PID` | [configuration](configuration.md#env0047) |
| ENV0048 | `CALL_SQL` | [configuration](configuration.md#env0048) |
| ENV0049 | `CANCELLATION_WHATSAPP_ENABLED` | [configuration](configuration.md#env0049) |
| ENV0050 | `CANDIDATE` | [configuration](configuration.md#env0050) |
| ENV0051 | `CAPACITY_CONCURRENCY_TIMEOUT_SECONDS` | [configuration](configuration.md#env0051) |
| ENV0052 | `CHANGED_FUNCTIONS` | [configuration](configuration.md#env0052) |
| ENV0053 | `CHECK_ID` | [configuration](configuration.md#env0053) |
| ENV0054 | `CI` | [configuration](configuration.md#env0054) |
| ENV0055 | `CI_PRIMARY_REPOSITORY_PATH` | [configuration](configuration.md#env0055) |
| ENV0056 | `CI_WORKFLOW` | [configuration](configuration.md#env0056) |
| ENV0057 | `CLAUDE_CODE_REMOTE` | [configuration](configuration.md#env0057) |
| ENV0058 | `CLAUDE_ENV_FILE` | [configuration](configuration.md#env0058) |
| ENV0059 | `CLAUDE_MODEL` | [configuration](configuration.md#env0059) |
| ENV0060 | `CLAUDE_PROJECT_DIR` | [configuration](configuration.md#env0060) |
| ENV0061 | `CLIENT_ID` | [configuration](configuration.md#env0061) |
| ENV0062 | `CONCURRENCY_ACTIVE_SESSION_COUNT` | [configuration](configuration.md#env0062) |
| ENV0063 | `CONCURRENCY_DELAY_SECONDS` | [configuration](configuration.md#env0063) |
| ENV0064 | `CONCURRENCY_LOCAL_STACK_CONFIRMED` | [configuration](configuration.md#env0064) |
| ENV0065 | `CONCURRENCY_POLL_ATTEMPTS` | [configuration](configuration.md#env0065) |
| ENV0066 | `CONCURRENCY_POLL_INTERVAL` | [configuration](configuration.md#env0066) |
| ENV0067 | `CONCURRENCY_PSQL` | [configuration](configuration.md#env0067) |
| ENV0068 | `CONCURRENCY_PSQL_BIN` | [configuration](configuration.md#env0068) |
| ENV0069 | `CONCURRENCY_QUOTED_APPLICATION_NAMES` | [configuration](configuration.md#env0069) |
| ENV0070 | `CONCURRENCY_REAPED_PSQL_PIDS` | [configuration](configuration.md#env0070) |
| ENV0071 | `CONCURRENCY_RPC_TIMEOUT_SECONDS` | [configuration](configuration.md#env0071) |
| ENV0072 | `CONCURRENCY_SESSION_PID` | [configuration](configuration.md#env0072) |
| ENV0073 | `CONCURRENCY_SUPABASE_BIN` | [configuration](configuration.md#env0073) |
| ENV0074 | `CONCURRENCY_TERM_GRACE_SECONDS` | [configuration](configuration.md#env0074) |
| ENV0075 | `CONCURRENCY_TRACKED_PSQL_PIDS` | [configuration](configuration.md#env0075) |
| ENV0076 | `CONCURRENCY_WATCHDOG_PID` | [configuration](configuration.md#env0076) |
| ENV0077 | `CONFIG_ID` | [configuration](configuration.md#env0077) |
| ENV0078 | `CONFIRM` | [configuration](configuration.md#env0078) |
| ENV0079 | `CONFIRM_PRODUCTION_REF` | [configuration](configuration.md#env0079) |
| ENV0080 | `CONFIRM_STAGING_REF` | [configuration](configuration.md#env0080) |
| ENV0081 | `CONF_A` | [configuration](configuration.md#env0081) |
| ENV0082 | `CONF_B` | [configuration](configuration.md#env0082) |
| ENV0083 | `CONTENTION_PROVED` | [configuration](configuration.md#env0083) |
| ENV0084 | `CONTROLLER_CLIENT_PID` | [configuration](configuration.md#env0084) |
| ENV0085 | `CUSTOMER_E2E_STACK_DIR` | [configuration](configuration.md#env0085) |
| ENV0086 | `CUSTOMER_E2E_STUB_PHONE_CHECK` | [configuration](configuration.md#env0086) |
| ENV0087 | `CUSTOMER_PORTAL_URL` | [configuration](configuration.md#env0087) |
| ENV0088 | `DATABASE_BACKUP_ENABLED` | [configuration](configuration.md#env0088) |
| ENV0089 | `DATABASE_URL` | [configuration](configuration.md#env0089) |
| ENV0090 | `DATA_DUMP_SCHEMAS` | [configuration](configuration.md#env0090) |
| ENV0091 | `DB_SETUP_STARTED` | [configuration](configuration.md#env0091) |
| ENV0092 | `DELAY_SECONDS` | [configuration](configuration.md#env0092) |
| ENV0093 | `DELETED_FILES` | [configuration](configuration.md#env0093) |
| ENV0094 | `DENO_PREFIX` | [configuration](configuration.md#env0094) |
| ENV0095 | `DEV` | [configuration](configuration.md#env0095) |
| ENV0096 | `DIR` | [configuration](configuration.md#env0096) |
| ENV0097 | `DOG` | [configuration](configuration.md#env0097) |
| ENV0098 | `DOG_A` | [configuration](configuration.md#env0098) |
| ENV0099 | `DOG_B` | [configuration](configuration.md#env0099) |
| ENV0100 | `DUMP_OUTCOME` | [configuration](configuration.md#env0100) |
| ENV0101 | `EMAIL_FROM` | [configuration](configuration.md#env0101) |
| ENV0102 | `EMERGENCY_REBOOKING_ENABLED` | [configuration](configuration.md#env0102) |
| ENV0103 | `EMERGENCY_REBOOKING_META_TEMPLATE_ID` | [configuration](configuration.md#env0103) |
| ENV0104 | `EMERGENCY_REBOOKING_NOTIFICATION_ROUTE` | [configuration](configuration.md#env0104) |
| ENV0105 | `EMERGENCY_REBOOKING_PSQL_BIN` | [configuration](configuration.md#env0105) |
| ENV0106 | `EVENT_NAME` | [configuration](configuration.md#env0106) |
| ENV0107 | `EXPECTED_PROJECT_REF` | [configuration](configuration.md#env0107) |
| ENV0108 | `EXPECTED_SHA` | [configuration](configuration.md#env0108) |
| ENV0109 | `EXPECTED_STAGING_PROJECT_REF` | [configuration](configuration.md#env0109) |
| ENV0110 | `FAIL` | [configuration](configuration.md#env0110) |
| ENV0111 | `FIRST_APP` | [configuration](configuration.md#env0111) |
| ENV0112 | `FIRST_OUT` | [configuration](configuration.md#env0112) |
| ENV0113 | `FIRST_PID` | [configuration](configuration.md#env0113) |
| ENV0114 | `FIRST_READY` | [configuration](configuration.md#env0114) |
| ENV0115 | `FIRST_RESULT` | [configuration](configuration.md#env0115) |
| ENV0116 | `FIRST_STATE` | [configuration](configuration.md#env0116) |
| ENV0117 | `FIRST_STATUS` | [configuration](configuration.md#env0117) |
| ENV0118 | `FIXTURE_COLLISIONS` | [configuration](configuration.md#env0118) |
| ENV0119 | `FIXTURE_DOG` | [configuration](configuration.md#env0119) |
| ENV0120 | `FIXTURE_HUMAN` | [configuration](configuration.md#env0120) |
| ENV0121 | `FIXTURE_REMAINS` | [configuration](configuration.md#env0121) |
| ENV0122 | `FIXTURE_USER` | [configuration](configuration.md#env0122) |
| ENV0123 | `FLOW_ENDPOINT_URI` | [configuration](configuration.md#env0123) |
| ENV0124 | `FLOW_PASSPHRASE` | [configuration](configuration.md#env0124) |
| ENV0125 | `FLOW_PRIVATE_KEY` | [configuration](configuration.md#env0125) |
| ENV0126 | `FLOW_PRIVATE_KEY_B64` | [configuration](configuration.md#env0126) |
| ENV0127 | `FLOW_TOKEN` | [configuration](configuration.md#env0127) |
| ENV0128 | `FORBIDDEN_PROJECT` | [configuration](configuration.md#env0128) |
| ENV0129 | `GEOAPIFY_API_KEY` | [configuration](configuration.md#env0129) |
| ENV0130 | `GH_TOKEN` | [configuration](configuration.md#env0130) |
| ENV0131 | `GITHUB_ACTOR` | [configuration](configuration.md#env0131) |
| ENV0132 | `GITHUB_ENV` | [configuration](configuration.md#env0132) |
| ENV0133 | `GITHUB_EVENT_NAME` | [configuration](configuration.md#env0133) |
| ENV0134 | `GITHUB_EVENT_PATH` | [configuration](configuration.md#env0134) |
| ENV0135 | `GITHUB_OUTPUT` | [configuration](configuration.md#env0135) |
| ENV0136 | `GITHUB_REF` | [configuration](configuration.md#env0136) |
| ENV0137 | `GITHUB_REPOSITORY` | [configuration](configuration.md#env0137) |
| ENV0138 | `GITHUB_RUN_ATTEMPT` | [configuration](configuration.md#env0138) |
| ENV0139 | `GITHUB_RUN_ID` | [configuration](configuration.md#env0139) |
| ENV0140 | `GITHUB_SERVER_URL` | [configuration](configuration.md#env0140) |
| ENV0141 | `GITHUB_SHA` | [configuration](configuration.md#env0141) |
| ENV0142 | `GITHUB_STEP_SUMMARY` | [configuration](configuration.md#env0142) |
| ENV0143 | `GITHUB_TOKEN` | [configuration](configuration.md#env0143) |
| ENV0144 | `GITHUB_WORKSPACE` | [configuration](configuration.md#env0144) |
| ENV0145 | `GIT_SHA` | [configuration](configuration.md#env0145) |
| ENV0146 | `HASH_A` | [configuration](configuration.md#env0146) |
| ENV0147 | `HASH_B` | [configuration](configuration.md#env0147) |
| ENV0148 | `HEAD_SHA` | [configuration](configuration.md#env0148) |
| ENV0149 | `HOLIDAY_PSQL_BIN` | [configuration](configuration.md#env0149) |
| ENV0150 | `HOME` | [configuration](configuration.md#env0150) |
| ENV0151 | `HOSTED_MIGRATION_TARGET` | [configuration](configuration.md#env0151) |
| ENV0152 | `HUMAN` | [configuration](configuration.md#env0152) |
| ENV0153 | `HUMAN_A` | [configuration](configuration.md#env0153) |
| ENV0154 | `HUMAN_B` | [configuration](configuration.md#env0154) |
| ENV0155 | `IFS` | [configuration](configuration.md#env0155) |
| ENV0156 | `IMAGE_VERSION` | [configuration](configuration.md#env0156) |
| ENV0157 | `INTERNAL_BOOKING_TESTER` | [configuration](configuration.md#env0157) |
| ENV0158 | `IOS_DEPOSITS_ENABLED` | [configuration](configuration.md#env0158) |
| ENV0159 | `IOS_PUSH_ENABLED` | [configuration](configuration.md#env0159) |
| ENV0160 | `IOS_TESTER_SHA256` | [configuration](configuration.md#env0160) |
| ENV0161 | `JOB_STATUS` | [configuration](configuration.md#env0161) |
| ENV0162 | `LEDGER_PROVENANCE` | [configuration](configuration.md#env0162) |
| ENV0163 | `LINK_OUTCOME` | [configuration](configuration.md#env0163) |
| ENV0164 | `LIVE` | [configuration](configuration.md#env0164) |
| ENV0165 | `LIVE_IDS` | [configuration](configuration.md#env0165) |
| ENV0166 | `LOAD_ENV_LOCAL_TEST_A` | [configuration](configuration.md#env0166) |
| ENV0167 | `LOAD_ENV_LOCAL_TEST_B` | [configuration](configuration.md#env0167) |
| ENV0168 | `LOAD_ENV_LOCAL_TEST_C` | [configuration](configuration.md#env0168) |
| ENV0169 | `LOAD_ENV_LOCAL_TEST_EXISTING` | [configuration](configuration.md#env0169) |
| ENV0170 | `MAIN_SHA` | [configuration](configuration.md#env0170) |
| ENV0171 | `MCP_CUSTOMER_AUTH_ENABLED` | [configuration](configuration.md#env0171) |
| ENV0172 | `MCP_CUSTOMER_ENABLED` | [configuration](configuration.md#env0172) |
| ENV0173 | `MCP_OAUTH_CLIENT_ID` | [configuration](configuration.md#env0173) |
| ENV0174 | `MCP_PUBLIC_ORIGIN` | [configuration](configuration.md#env0174) |
| ENV0175 | `MCP_STAFF_ENABLED` | [configuration](configuration.md#env0175) |
| ENV0176 | `MEMBERSHIP_CALL_SQL` | [configuration](configuration.md#env0176) |
| ENV0177 | `MEMBERSHIP_CONTENTION_PROVED` | [configuration](configuration.md#env0177) |
| ENV0178 | `MEMBERSHIP_FIRST_READY` | [configuration](configuration.md#env0178) |
| ENV0179 | `MEMBERSHIP_FIRST_STATE` | [configuration](configuration.md#env0179) |
| ENV0180 | `MEMBERSHIP_FLOW_TOKEN` | [configuration](configuration.md#env0180) |
| ENV0181 | `MEMBERSHIP_GROUP` | [configuration](configuration.md#env0181) |
| ENV0182 | `MEMBERSHIP_PHANTOM_BOOKING` | [configuration](configuration.md#env0182) |
| ENV0183 | `MEMBERSHIP_PHANTOM_DOG` | [configuration](configuration.md#env0183) |
| ENV0184 | `MEMBERSHIP_PHANTOM_LIVE` | [configuration](configuration.md#env0184) |
| ENV0185 | `MEMBERSHIP_RESCHEDULE_APP` | [configuration](configuration.md#env0185) |
| ENV0186 | `MEMBERSHIP_RESCHEDULE_OUT` | [configuration](configuration.md#env0186) |
| ENV0187 | `MEMBERSHIP_RESCHEDULE_PID` | [configuration](configuration.md#env0187) |
| ENV0188 | `MEMBERSHIP_RESCHEDULE_STATUS` | [configuration](configuration.md#env0188) |
| ENV0189 | `MEMBERSHIP_SOURCE_BOOKING` | [configuration](configuration.md#env0189) |
| ENV0190 | `MEMBERSHIP_SOURCE_DOG` | [configuration](configuration.md#env0190) |
| ENV0191 | `MEMBERSHIP_SOURCE_LIVE` | [configuration](configuration.md#env0191) |
| ENV0192 | `MEMBERSHIP_STAFF_APP` | [configuration](configuration.md#env0192) |
| ENV0193 | `MEMBERSHIP_STAFF_OUT` | [configuration](configuration.md#env0193) |
| ENV0194 | `MEMBERSHIP_STAFF_PID` | [configuration](configuration.md#env0194) |
| ENV0195 | `MEMBERSHIP_STAFF_SQL` | [configuration](configuration.md#env0195) |
| ENV0196 | `MEMBERSHIP_STAFF_STATE` | [configuration](configuration.md#env0196) |
| ENV0197 | `MEMBERSHIP_STAFF_STATUS` | [configuration](configuration.md#env0197) |
| ENV0198 | `META_ACCESS_TOKEN` | [configuration](configuration.md#env0198) |
| ENV0199 | `META_APP_SECRET` | [configuration](configuration.md#env0199) |
| ENV0200 | `META_GRAPH_VERSION` | [configuration](configuration.md#env0200) |
| ENV0201 | `META_PHONE_NUMBER_ID` | [configuration](configuration.md#env0201) |
| ENV0202 | `META_WABA_ID` | [configuration](configuration.md#env0202) |
| ENV0203 | `META_WEBHOOK_VERIFY_TOKEN` | [configuration](configuration.md#env0203) |
| ENV0204 | `MIGRATIONS` | [configuration](configuration.md#env0204) |
| ENV0205 | `MIGRATIONS_BASE_REF` | [configuration](configuration.md#env0205) |
| ENV0206 | `MIGRATION_REF` | [configuration](configuration.md#env0206) |
| ENV0207 | `MIGRATION_SOURCE_DIR` | [configuration](configuration.md#env0207) |
| ENV0208 | `MODE` | [configuration](configuration.md#env0208) |
| ENV0209 | `MODIFIED_FILES` | [configuration](configuration.md#env0209) |
| ENV0210 | `NET_QUEUE_AFTER` | [configuration](configuration.md#env0210) |
| ENV0211 | `NET_QUEUE_BEFORE` | [configuration](configuration.md#env0211) |
| ENV0212 | `NET_RESPONSE_AFTER` | [configuration](configuration.md#env0212) |
| ENV0213 | `NET_RESPONSE_BEFORE` | [configuration](configuration.md#env0213) |
| ENV0214 | `NODE24_BIN` | [configuration](configuration.md#env0214) |
| ENV0215 | `NODE_BIN` | [configuration](configuration.md#env0215) |
| ENV0216 | `NVM_DIR` | [configuration](configuration.md#env0216) |
| ENV0217 | `NVM_SH` | [configuration](configuration.md#env0217) |
| ENV0218 | `OFFSITE_BACKUP_ENABLED` | [configuration](configuration.md#env0218) |
| ENV0219 | `OFFSITE_S3_ACCESS_KEY_ID` | [configuration](configuration.md#env0219) |
| ENV0220 | `OFFSITE_S3_BUCKET` | [configuration](configuration.md#env0220) |
| ENV0221 | `OFFSITE_S3_ENDPOINT` | [configuration](configuration.md#env0221) |
| ENV0222 | `OFFSITE_S3_SECRET_ACCESS_KEY` | [configuration](configuration.md#env0222) |
| ENV0223 | `ORIGINAL_BOOKING` | [configuration](configuration.md#env0223) |
| ENV0224 | `ORIGINAL_GROUP` | [configuration](configuration.md#env0224) |
| ENV0225 | `ORIGINAL_LIVE` | [configuration](configuration.md#env0225) |
| ENV0226 | `OUT_DIR` | [configuration](configuration.md#env0226) |
| ENV0227 | `OVERLAY_OUTCOME` | [configuration](configuration.md#env0227) |
| ENV0228 | `PATH` | [configuration](configuration.md#env0228) |
| ENV0229 | `PAUSED_CRON_JOBS` | [configuration](configuration.md#env0229) |
| ENV0230 | `PGAPPNAME` | [configuration](configuration.md#env0230) |
| ENV0231 | `PGCONNECT_TIMEOUT` | [configuration](configuration.md#env0231) |
| ENV0232 | `PGDATABASE` | [configuration](configuration.md#env0232) |
| ENV0233 | `PGHOST` | [configuration](configuration.md#env0233) |
| ENV0234 | `PGHOSTADDR` | [configuration](configuration.md#env0234) |
| ENV0235 | `PGOPTIONS` | [configuration](configuration.md#env0235) |
| ENV0236 | `PGPASSWORD` | [configuration](configuration.md#env0236) |
| ENV0237 | `PGPORT` | [configuration](configuration.md#env0237) |
| ENV0238 | `PGSERVICE` | [configuration](configuration.md#env0238) |
| ENV0239 | `PGSERVICEFILE` | [configuration](configuration.md#env0239) |
| ENV0240 | `PGSYSCONFDIR` | [configuration](configuration.md#env0240) |
| ENV0241 | `PGURL` | [configuration](configuration.md#env0241) |
| ENV0242 | `PGUSER` | [configuration](configuration.md#env0242) |
| ENV0243 | `PG_IMAGE` | [configuration](configuration.md#env0243) |
| ENV0244 | `PID_A` | [configuration](configuration.md#env0244) |
| ENV0245 | `PID_B` | [configuration](configuration.md#env0245) |
| ENV0246 | `PIPESTATUS` | [configuration](configuration.md#env0246) |
| ENV0247 | `PLAINTEXT_DIR` | [configuration](configuration.md#env0247) |
| ENV0248 | `PLAYWRIGHT_BASE_URL` | [configuration](configuration.md#env0248) |
| ENV0249 | `PLAYWRIGHT_BOOTPROBE_BASE_URL` | [configuration](configuration.md#env0249) |
| ENV0250 | `PLAYWRIGHT_BOOTPROBE_PORT` | [configuration](configuration.md#env0250) |
| ENV0251 | `PLAYWRIGHT_CHROMIUM_EXECUTABLE` | [configuration](configuration.md#env0251) |
| ENV0252 | `PLAYWRIGHT_PORT` | [configuration](configuration.md#env0252) |
| ENV0253 | `PLAYWRIGHT_PR_SMOKE` | [configuration](configuration.md#env0253) |
| ENV0254 | `PLAYWRIGHT_SKIP_BUILD` | [configuration](configuration.md#env0254) |
| ENV0255 | `POLL_ATTEMPTS` | [configuration](configuration.md#env0255) |
| ENV0256 | `POLL_INTERVAL` | [configuration](configuration.md#env0256) |
| ENV0257 | `POSTCONDITION_SQL` | [configuration](configuration.md#env0257) |
| ENV0258 | `PREFLIGHT_OUTCOME` | [configuration](configuration.md#env0258) |
| ENV0259 | `PROBE_CASE` | [configuration](configuration.md#env0259) |
| ENV0260 | `PROBE_PATH` | [configuration](configuration.md#env0260) |
| ENV0261 | `PROD` | [configuration](configuration.md#env0261) |
| ENV0262 | `PRODUCTION_PROJECT_REF` | [configuration](configuration.md#env0262) |
| ENV0263 | `PRODUCTION_SUPABASE_ACCESS_TOKEN` | [configuration](configuration.md#env0263) |
| ENV0264 | `PR_AUTHOR_TYPE` | [configuration](configuration.md#env0264) |
| ENV0265 | `PR_HEAD_REPO` | [configuration](configuration.md#env0265) |
| ENV0266 | `PR_NUMBER` | [configuration](configuration.md#env0266) |
| ENV0267 | `PR_SMOKE_ALLOW_SKIPPED` | [configuration](configuration.md#env0267) |
| ENV0268 | `PSQL` | [configuration](configuration.md#env0268) |
| ENV0269 | `PSQL_BIN` | [configuration](configuration.md#env0269) |
| ENV0270 | `PW_CHROMIUM_PATH` | [configuration](configuration.md#env0270) |
| ENV0271 | `RC_A` | [configuration](configuration.md#env0271) |
| ENV0272 | `RC_B` | [configuration](configuration.md#env0272) |
| ENV0273 | `REAPPLY_MIGRATIONS` | [configuration](configuration.md#env0273) |
| ENV0274 | `RECEIPTS` | [configuration](configuration.md#env0274) |
| ENV0275 | `RELEASE_RESULT` | [configuration](configuration.md#env0275) |
| ENV0276 | `RELEASE_SIGNING_IDENTITY` | [configuration](configuration.md#env0276) |
| ENV0277 | `RELEASE_TEAM_ID` | [configuration](configuration.md#env0277) |
| ENV0278 | `RELEASE_TEST_PG_BIN` | [configuration](configuration.md#env0278) |
| ENV0279 | `REPO_ROOT` | [configuration](configuration.md#env0279) |
| ENV0280 | `RESEND_API_KEY` | [configuration](configuration.md#env0280) |
| ENV0281 | `RESTORED_TRIGGER_MODES` | [configuration](configuration.md#env0281) |
| ENV0282 | `RPC_TIMEOUT_SECONDS` | [configuration](configuration.md#env0282) |
| ENV0283 | `RUNNER_TEMP` | [configuration](configuration.md#env0283) |
| ENV0284 | `RUN_ATTEMPT` | [configuration](configuration.md#env0284) |
| ENV0285 | `RUN_DIR` | [configuration](configuration.md#env0285) |
| ENV0286 | `RUN_TOKEN` | [configuration](configuration.md#env0286) |
| ENV0287 | `SALON_ALERT_EMAIL` | [configuration](configuration.md#env0287) |
| ENV0288 | `SB_PREFIX` | [configuration](configuration.md#env0288) |
| ENV0289 | `SCHEMA_DUMP_SCHEMAS` | [configuration](configuration.md#env0289) |
| ENV0290 | `SCRIPT_DIR` | [configuration](configuration.md#env0290) |
| ENV0291 | `SECOND_APP` | [configuration](configuration.md#env0291) |
| ENV0292 | `SECOND_OUT` | [configuration](configuration.md#env0292) |
| ENV0293 | `SECOND_PID` | [configuration](configuration.md#env0293) |
| ENV0294 | `SECOND_RESULT` | [configuration](configuration.md#env0294) |
| ENV0295 | `SECOND_STATE` | [configuration](configuration.md#env0295) |
| ENV0296 | `SECOND_STATUS` | [configuration](configuration.md#env0296) |
| ENV0297 | `SEND_INTERNAL_SECRET` | [configuration](configuration.md#env0297) |
| ENV0298 | `SENTRY_AUTH_TOKEN` | [configuration](configuration.md#env0298) |
| ENV0299 | `SENTRY_DSN_EDGE` | [configuration](configuration.md#env0299) |
| ENV0300 | `SENTRY_ENVIRONMENT` | [configuration](configuration.md#env0300) |
| ENV0301 | `SENTRY_ORG` | [configuration](configuration.md#env0301) |
| ENV0302 | `SENTRY_PROJECT` | [configuration](configuration.md#env0302) |
| ENV0303 | `SENTRY_URL` | [configuration](configuration.md#env0303) |
| ENV0304 | `SHARED_GUARD` | [configuration](configuration.md#env0304) |
| ENV0305 | `SKIP_BUILDS` | [configuration](configuration.md#env0305) |
| ENV0306 | `SLACK_ALERTS_DRY_RUN` | [configuration](configuration.md#env0306) |
| ENV0307 | `SLACK_ALERTS_ENABLED` | [configuration](configuration.md#env0307) |
| ENV0308 | `SLACK_ALERTS_TRIGGER_MODE` | [configuration](configuration.md#env0308) |
| ENV0309 | `SLACK_OPS_WEBHOOK` | [configuration](configuration.md#env0309) |
| ENV0310 | `SLACK_SALON_TODAY_WEBHOOK` | [configuration](configuration.md#env0310) |
| ENV0311 | `SOURCE_DATE` | [configuration](configuration.md#env0311) |
| ENV0312 | `SOURCE_SHA` | [configuration](configuration.md#env0312) |
| ENV0313 | `SPECS` | [configuration](configuration.md#env0313) |
| ENV0314 | `SQUARE_ACCESS_TOKEN` | [configuration](configuration.md#env0314) |
| ENV0315 | `SQUARE_ENVIRONMENT` | [configuration](configuration.md#env0315) |
| ENV0316 | `SQUARE_LOCATION_ID` | [configuration](configuration.md#env0316) |
| ENV0317 | `SQUARE_SANDBOX_ACCESS_TOKEN` | [configuration](configuration.md#env0317) |
| ENV0318 | `SQUARE_TERMINAL_DEVICE_ID` | [configuration](configuration.md#env0318) |
| ENV0319 | `SQUARE_TERMINAL_ENABLED` | [configuration](configuration.md#env0319) |
| ENV0320 | `SQUARE_WEBHOOK_NOTIFICATION_URL` | [configuration](configuration.md#env0320) |
| ENV0321 | `SQUARE_WEBHOOK_SIGNATURE_KEY` | [configuration](configuration.md#env0321) |
| ENV0322 | `STAFF_APNS_ENABLED` | [configuration](configuration.md#env0322) |
| ENV0323 | `STAFF_PUSH_ENABLED` | [configuration](configuration.md#env0323) |
| ENV0324 | `STAFF_PUSH_TRIGGER_MODE` | [configuration](configuration.md#env0324) |
| ENV0325 | `STAFF_RESCHEDULE_META_TEMPLATE_ID` | [configuration](configuration.md#env0325) |
| ENV0326 | `STAFF_RESCHEDULE_NOTIFICATION_ROUTE` | [configuration](configuration.md#env0326) |
| ENV0327 | `STAGING_PROJECT_REF` | [configuration](configuration.md#env0327) |
| ENV0328 | `STAGING_STAFF_PASSWORD` | [configuration](configuration.md#env0328) |
| ENV0329 | `STAGING_SUPABASE_ACCESS_TOKEN` | [configuration](configuration.md#env0329) |
| ENV0330 | `STAGING_TEST_EMAIL` | [configuration](configuration.md#env0330) |
| ENV0331 | `STAGING_TEST_PASSWORD` | [configuration](configuration.md#env0331) |
| ENV0332 | `STAGING_TOKEN` | [configuration](configuration.md#env0332) |
| ENV0333 | `STORAGE_OUTCOME` | [configuration](configuration.md#env0333) |
| ENV0334 | `STORED_IDS` | [configuration](configuration.md#env0334) |
| ENV0335 | `SUPABASE_ACCESS_TOKEN` | [configuration](configuration.md#env0335) |
| ENV0336 | `SUPABASE_ANON_KEY` | [configuration](configuration.md#env0336) |
| ENV0337 | `SUPABASE_AUTOMATION_TOKEN` | [configuration](configuration.md#env0337) |
| ENV0338 | `SUPABASE_BIN` | [configuration](configuration.md#env0338) |
| ENV0339 | `SUPABASE_DB_PASSWORD` | [configuration](configuration.md#env0339) |
| ENV0340 | `SUPABASE_PROJECT_REF` | [configuration](configuration.md#env0340) |
| ENV0341 | `SUPABASE_PUBLISHABLE_KEY` | [configuration](configuration.md#env0341) |
| ENV0342 | `SUPABASE_SERVICE_ROLE_KEY` | [configuration](configuration.md#env0342) |
| ENV0343 | `SUPABASE_URL` | [configuration](configuration.md#env0343) |
| ENV0344 | `SUPERVISOR` | [configuration](configuration.md#env0344) |
| ENV0345 | `TARGET` | [configuration](configuration.md#env0345) |
| ENV0346 | `TARGET_DATE` | [configuration](configuration.md#env0346) |
| ENV0347 | `TARGET_NAME` | [configuration](configuration.md#env0347) |
| ENV0348 | `TARGET_PROJECT_REF` | [configuration](configuration.md#env0348) |
| ENV0349 | `TMPDIR` | [configuration](configuration.md#env0349) |
| ENV0350 | `TMP_ROOT` | [configuration](configuration.md#env0350) |
| ENV0351 | `TOKEN` | [configuration](configuration.md#env0351) |
| ENV0352 | `TRIGGERING_ACTOR` | [configuration](configuration.md#env0352) |
| ENV0353 | `TRUSTED_CONTACTS_PSQL_BIN` | [configuration](configuration.md#env0353) |
| ENV0354 | `TRUSTED_SHA` | [configuration](configuration.md#env0354) |
| ENV0355 | `TURNSTILE_SITE_KEY` | [configuration](configuration.md#env0355) |
| ENV0356 | `TWILIO_ACCOUNT_SID` | [configuration](configuration.md#env0356) |
| ENV0357 | `TWILIO_API_KEY` | [configuration](configuration.md#env0357) |
| ENV0358 | `TWILIO_API_SECRET` | [configuration](configuration.md#env0358) |
| ENV0359 | `TWILIO_AUTH_TOKEN` | [configuration](configuration.md#env0359) |
| ENV0360 | `TWILIO_MESSAGING_SERVICE_SID` | [configuration](configuration.md#env0360) |
| ENV0361 | `TWILIO_SMS_FROM` | [configuration](configuration.md#env0361) |
| ENV0362 | `TWILIO_STATUS_CALLBACK_URL` | [configuration](configuration.md#env0362) |
| ENV0363 | `TWILIO_WHATSAPP_FROM` | [configuration](configuration.md#env0363) |
| ENV0364 | `TZ` | [configuration](configuration.md#env0364) |
| ENV0365 | `UPDATE_IOS_CAPACITY_FIXTURES` | [configuration](configuration.md#env0365) |
| ENV0366 | `UPDATE_IOS_SERVICE_PRICES` | [configuration](configuration.md#env0366) |
| ENV0367 | `UPDATE_IOS_STAFF_DAY_FIXTURES` | [configuration](configuration.md#env0367) |
| ENV0368 | `USER_A` | [configuration](configuration.md#env0368) |
| ENV0369 | `USER_B` | [configuration](configuration.md#env0369) |
| ENV0370 | `VAPID_PRIVATE_KEY` | [configuration](configuration.md#env0370) |
| ENV0371 | `VAPID_PUBLIC_KEY` | [configuration](configuration.md#env0371) |
| ENV0372 | `VAPID_SUBJECT` | [configuration](configuration.md#env0372) |
| ENV0373 | `VERCEL_DEPLOYMENT_ID` | [configuration](configuration.md#env0373) |
| ENV0374 | `VERCEL_ENV` | [configuration](configuration.md#env0374) |
| ENV0375 | `VERCEL_GIT_COMMIT_SHA` | [configuration](configuration.md#env0375) |
| ENV0376 | `VERIFICATION_STATUS` | [configuration](configuration.md#env0376) |
| ENV0377 | `VITE_APP_INBOX_ENABLED` | [configuration](configuration.md#env0377) |
| ENV0378 | `VITE_BUILD_ID` | [configuration](configuration.md#env0378) |
| ENV0379 | `VITE_E2E_BOOKING_POLICY_RPC` | [configuration](configuration.md#env0379) |
| ENV0380 | `VITE_E2E_PENDING_SIGNUPS` | [configuration](configuration.md#env0380) |
| ENV0381 | `VITE_EMAILJS_PUBLIC_KEY` | [configuration](configuration.md#env0381) |
| ENV0382 | `VITE_EMAILJS_SERVICE_ID` | [configuration](configuration.md#env0382) |
| ENV0383 | `VITE_EMAILJS_TEMPLATE_ID` | [configuration](configuration.md#env0383) |
| ENV0384 | `VITE_EMERGENCY_REBOOKING_ENABLED` | [configuration](configuration.md#env0384) |
| ENV0385 | `VITE_FORCE_OFFLINE` | [configuration](configuration.md#env0385) |
| ENV0386 | `VITE_GA_MEASUREMENT_ID` | [configuration](configuration.md#env0386) |
| ENV0387 | `VITE_POSTHOG_HOST` | [configuration](configuration.md#env0387) |
| ENV0388 | `VITE_POSTHOG_KEY` | [configuration](configuration.md#env0388) |
| ENV0389 | `VITE_SENTRY_DSN` | [configuration](configuration.md#env0389) |
| ENV0390 | `VITE_SENTRY_ENVIRONMENT` | [configuration](configuration.md#env0390) |
| ENV0391 | `VITE_SENTRY_RELEASE` | [configuration](configuration.md#env0391) |
| ENV0392 | `VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED` | [configuration](configuration.md#env0392) |
| ENV0393 | `VITE_STAFF_SAMPLE_PREVIEW` | [configuration](configuration.md#env0393) |
| ENV0394 | `VITE_SUPABASE_ANON_KEY` | [configuration](configuration.md#env0394) |
| ENV0395 | `VITE_SUPABASE_PUBLISHABLE_KEY` | [configuration](configuration.md#env0395) |
| ENV0396 | `VITE_SUPABASE_URL` | [configuration](configuration.md#env0396) |
| ENV0397 | `VITE_TURNSTILE_SITE_KEY` | [configuration](configuration.md#env0397) |
| ENV0398 | `VITE_VAPID_PUBLIC_KEY` | [configuration](configuration.md#env0398) |
| ENV0399 | `WAITLIST_OFFERS_ENABLED` | [configuration](configuration.md#env0399) |
| ENV0400 | `WAITLIST_WHATSAPP_TEMPLATE` | [configuration](configuration.md#env0400) |
| ENV0401 | `WEBHOOK_SECRET` | [configuration](configuration.md#env0401) |
| ENV0402 | `WEBSITE_PUBLISHER_ENABLED` | [configuration](configuration.md#env0402) |
| ENV0403 | `WHATSAPP_BOOKING_FLOW_ID` | [configuration](configuration.md#env0403) |
| ENV0404 | `WHATSAPP_BOOK_ENTRY_ENABLED` | [configuration](configuration.md#env0404) |
| ENV0405 | `WHATSAPP_MANAGE_BOOKING_ENABLED` | [configuration](configuration.md#env0405) |
| ENV0406 | `WHATSAPP_SEND_URL` | [configuration](configuration.md#env0406) |
| ENV0407 | `WORKTREE_STATE` | [configuration](configuration.md#env0407) |
| ENV0408 | `WORK_DIR` | [configuration](configuration.md#env0408) |

## EXPORT

| ID | Name or binding | Location |
|---|---|---|
| EXPORT0001 | `api/mcp/customer.ts / default` | [functions/exports](functions/exports.md#export0001) |
| EXPORT0002 | `api/mcp/staff.ts / default` | [functions/exports](functions/exports.md#export0002) |
| EXPORT0003 | `api/oauth-consent.ts / default` | [functions/exports](functions/exports.md#export0003) |
| EXPORT0004 | `api/oauth-protected-resource.ts / default` | [functions/exports](functions/exports.md#export0004) |
| EXPORT0005 | `mcp/availability.ts / buildAddonCatalogue` | [functions/exports](functions/exports.md#export0005) |
| EXPORT0006 | `mcp/availability.ts / computeAvailableDropOffs` | [functions/exports](functions/exports.md#export0006) |
| EXPORT0007 | `mcp/availability.ts / computeCanonicalActionHash` | [functions/exports](functions/exports.md#export0007) |
| EXPORT0008 | `mcp/availability.ts / computeDepositSummary` | [functions/exports](functions/exports.md#export0008) |
| EXPORT0009 | `mcp/availability.ts / dogBookingBlockReason` | [functions/exports](functions/exports.md#export0009) |
| EXPORT0010 | `mcp/availability.ts / eligibleServicesForDog` | [functions/exports](functions/exports.md#export0010) |
| EXPORT0011 | `mcp/availability.ts / isConfirmedDogSize` | [functions/exports](functions/exports.md#export0011) |
| EXPORT0012 | `mcp/availability.ts / londonTodayIso` | [functions/exports](functions/exports.md#export0012) |
| EXPORT0013 | `mcp/booking.ts / bookingHandler` | [functions/exports](functions/exports.md#export0013) |
| EXPORT0014 | `mcp/consentPage.ts / consentPageHandler` | [functions/exports](functions/exports.md#export0014) |
| EXPORT0015 | `mcp/consentPage.ts / renderConsentPage` | [functions/exports](functions/exports.md#export0015) |
| EXPORT0016 | `mcp/customerTools.ts / registerCustomerAuthenticatedTools` | [functions/exports](functions/exports.md#export0016) |
| EXPORT0017 | `mcp/oauth.ts / buildProtectedResourceMetadata` | [functions/exports](functions/exports.md#export0017) |
| EXPORT0018 | `mcp/oauth.ts / buildWwwAuthenticateHeader` | [functions/exports](functions/exports.md#export0018) |
| EXPORT0019 | `mcp/oauth.ts / clearJwksCache` | [functions/exports](functions/exports.md#export0019) |
| EXPORT0020 | `mcp/oauth.ts / protectedResourceHandler` | [functions/exports](functions/exports.md#export0020) |
| EXPORT0021 | `mcp/oauth.ts / resolvePublicOrigin` | [functions/exports](functions/exports.md#export0021) |
| EXPORT0022 | `mcp/oauth.ts / resolveSupabaseConfig` | [functions/exports](functions/exports.md#export0022) |
| EXPORT0023 | `mcp/oauth.ts / verifyOAuthBearerToken` | [functions/exports](functions/exports.md#export0023) |
| EXPORT0024 | `mcp/widget.ts / registerBookingWidget` | [functions/exports](functions/exports.md#export0024) |
| EXPORT0025 | `mcp/widget.ts / renderBookingWidgetHtml` | [functions/exports](functions/exports.md#export0025) |
| EXPORT0026 | `scripts/lib/combined-output.mjs / disallowsEverything` | [functions/exports](functions/exports.md#export0026) |
| EXPORT0027 | `scripts/lib/combined-output.mjs / findCollisions` | [functions/exports](functions/exports.md#export0027) |
| EXPORT0028 | `scripts/lib/combined-output.mjs / mergeRobots` | [functions/exports](functions/exports.md#export0028) |
| EXPORT0029 | `scripts/lib/load-env-local.mjs / loadEnvLocal` | [functions/exports](functions/exports.md#export0029) |
| EXPORT0030 | `scripts/lib/png-compare.mjs / comparePixels` | [functions/exports](functions/exports.md#export0030) |
| EXPORT0031 | `scripts/lib/png-compare.mjs / decodePng` | [functions/exports](functions/exports.md#export0031) |
| EXPORT0032 | `scripts/lib/preview-guard.mjs / combinedBuildEnvironment` | [functions/exports](functions/exports.md#export0032) |
| EXPORT0033 | `scripts/lib/preview-guard.mjs / isHostedSamplePreview` | [functions/exports](functions/exports.md#export0033) |
| EXPORT0034 | `scripts/lib/preview-guard.mjs / previewDataGuard` | [functions/exports](functions/exports.md#export0034) |
| EXPORT0035 | `src/App.jsx / default` | [functions/exports](functions/exports.md#export0035) |
| EXPORT0036 | `src/CustomerApp.jsx / default` | [functions/exports](functions/exports.md#export0036) |
| EXPORT0037 | `src/components/CustomerUnavailablePage.jsx / CustomerUnavailablePage` | [functions/exports](functions/exports.md#export0037) |
| EXPORT0038 | `src/components/StaffCare.jsx / CareList` | [functions/exports](functions/exports.md#export0038) |
| EXPORT0039 | `src/components/StaffCare.jsx / StaffCare` | [functions/exports](functions/exports.md#export0039) |
| EXPORT0040 | `src/components/StaffMisconfiguredPage.jsx / StaffMisconfiguredPage` | [functions/exports](functions/exports.md#export0040) |
| EXPORT0041 | `src/components/StaffSearch.tsx / StaffSearch` | [functions/exports](functions/exports.md#export0041) |
| EXPORT0042 | `src/components/auth/CustomerLoginPage.jsx / CustomerLoginPage` | [functions/exports](functions/exports.md#export0042) |
| EXPORT0043 | `src/components/auth/DogSilhouetteScatter.jsx / DogSilhouetteScatter` | [functions/exports](functions/exports.md#export0043) |
| EXPORT0044 | `src/components/auth/LoginPage.jsx / LoginPage` | [functions/exports](functions/exports.md#export0044) |
| EXPORT0045 | `src/components/auth/ResetPasswordPage.jsx / ResetPasswordPage` | [functions/exports](functions/exports.md#export0045) |
| EXPORT0046 | `src/components/auth/routeGuards.js / getCustomerAuthRouteState` | [functions/exports](functions/exports.md#export0046) |
| EXPORT0047 | `src/components/auth/routeGuards.js / getSafeRedirectPath` | [functions/exports](functions/exports.md#export0047) |
| EXPORT0048 | `src/components/auth/routeGuards.js / getStaffAuthRouteState` | [functions/exports](functions/exports.md#export0048) |
| EXPORT0049 | `src/components/booking/BlockedSeatCell.jsx / BlockedSeatCell` | [functions/exports](functions/exports.md#export0049) |
| EXPORT0050 | `src/components/booking/BookingCardNew.jsx / BookingCardNew` | [functions/exports](functions/exports.md#export0050) |
| EXPORT0051 | `src/components/booking/CapacityOverrideDialog.jsx / CapacityOverrideDialog` | [functions/exports](functions/exports.md#export0051) |
| EXPORT0052 | `src/components/booking/ClosureCard.jsx / ClosureCard` | [functions/exports](functions/exports.md#export0052) |
| EXPORT0053 | `src/components/booking/GhostSeat.jsx / GhostSeat` | [functions/exports](functions/exports.md#export0053) |
| EXPORT0054 | `src/components/booking/NeedsAttentionFrame.jsx / NeedsAttentionFrame` | [functions/exports](functions/exports.md#export0054) |
| EXPORT0055 | `src/components/booking/RearrangeFrame.jsx / RearrangeFrame` | [functions/exports](functions/exports.md#export0055) |
| EXPORT0056 | `src/components/booking/SlotGrid.jsx / SlotGrid` | [functions/exports](functions/exports.md#export0056) |
| EXPORT0057 | `src/components/booking/SlotRowMenu.jsx / SlotRowMenu` | [functions/exports](functions/exports.md#export0057) |
| EXPORT0058 | `src/components/booking/SlotRowMenu.jsx / computePlacement` | [functions/exports](functions/exports.md#export0058) |
| EXPORT0059 | `src/components/customer/AddToCalendarButton.tsx / AddToCalendarButton` | [functions/exports](functions/exports.md#export0059) |
| EXPORT0060 | `src/components/customer/AppointmentsSection.jsx / AppointmentsSection` | [functions/exports](functions/exports.md#export0060) |
| EXPORT0061 | `src/components/customer/BookingCard.jsx / BookingCard` | [functions/exports](functions/exports.md#export0061) |
| EXPORT0062 | `src/components/customer/CalendarSubscribeModal.tsx / CalendarSubscribeModal` | [functions/exports](functions/exports.md#export0062) |
| EXPORT0063 | `src/components/customer/CustomerDashboard.jsx / CustomerDashboard` | [functions/exports](functions/exports.md#export0063) |
| EXPORT0064 | `src/components/customer/DepositHoldInstructions.tsx / DepositHoldInstructions` | [functions/exports](functions/exports.md#export0064) |
| EXPORT0065 | `src/components/customer/DepositHoldInstructions.tsx / DepositNotices` | [functions/exports](functions/exports.md#export0065) |
| EXPORT0066 | `src/components/customer/DogsSection.jsx / DogsSection` | [functions/exports](functions/exports.md#export0066) |
| EXPORT0067 | `src/components/customer/MyDetailsCard.jsx / MyDetailsCard` | [functions/exports](functions/exports.md#export0067) |
| EXPORT0068 | `src/components/customer/TrustedHumansSection.jsx / TrustedHumansSection` | [functions/exports](functions/exports.md#export0068) |
| EXPORT0069 | `src/components/customer/booking/AddDogInline.tsx / AddDogInline` | [functions/exports](functions/exports.md#export0069) |
| EXPORT0070 | `src/components/customer/booking/BookedScreen.tsx / BookedScreen` | [functions/exports](functions/exports.md#export0070) |
| EXPORT0071 | `src/components/customer/booking/BookingConfirmation.tsx / BookingConfirmation` | [functions/exports](functions/exports.md#export0071) |
| EXPORT0072 | `src/components/customer/booking/BookingRecovery.tsx / BookingRecovery` | [functions/exports](functions/exports.md#export0072) |
| EXPORT0073 | `src/components/customer/booking/BookingSummarySidebar.tsx / BookingSummarySidebar` | [functions/exports](functions/exports.md#export0073) |
| EXPORT0074 | `src/components/customer/booking/BookingTerminalScreen.tsx / BookingTerminalScreen` | [functions/exports](functions/exports.md#export0074) |
| EXPORT0075 | `src/components/customer/booking/BookingWizard.tsx / BookingWizard` | [functions/exports](functions/exports.md#export0075) |
| EXPORT0076 | `src/components/customer/booking/CustomerWaitlist.tsx / CustomerWaitlist` | [functions/exports](functions/exports.md#export0076) |
| EXPORT0077 | `src/components/customer/booking/CustomerWaitlist.tsx / WaitlistDialog` | [functions/exports](functions/exports.md#export0077) |
| EXPORT0078 | `src/components/customer/booking/DateSelection.tsx / DateSelection` | [functions/exports](functions/exports.md#export0078) |
| EXPORT0079 | `src/components/customer/booking/DateSelection.tsx / isContinueDisabled` | [functions/exports](functions/exports.md#export0079) |
| EXPORT0080 | `src/components/customer/booking/DogSelection.tsx / DogSelection` | [functions/exports](functions/exports.md#export0080) |
| EXPORT0081 | `src/components/customer/booking/MobileBookingEstimate.tsx / MobileBookingEstimate` | [functions/exports](functions/exports.md#export0081) |
| EXPORT0082 | `src/components/customer/booking/NoticeScreens.tsx / InvalidRescheduleScreen` | [functions/exports](functions/exports.md#export0082) |
| EXPORT0083 | `src/components/customer/booking/NoticeScreens.tsx / RequestSentScreen` | [functions/exports](functions/exports.md#export0083) |
| EXPORT0084 | `src/components/customer/booking/NoticeScreens.tsx / WaitlistScreen` | [functions/exports](functions/exports.md#export0084) |
| EXPORT0085 | `src/components/customer/booking/RepeatBookingNotice.tsx / RepeatBookingNotice` | [functions/exports](functions/exports.md#export0085) |
| EXPORT0086 | `src/components/customer/booking/SavedBookingReceipt.tsx / SavedBookingReceipt` | [functions/exports](functions/exports.md#export0086) |
| EXPORT0087 | `src/components/customer/booking/ServiceSelection.tsx / ServiceSelection` | [functions/exports](functions/exports.md#export0087) |
| EXPORT0088 | `src/components/customer/booking/SlotSelection.tsx / SlotSelection` | [functions/exports](functions/exports.md#export0088) |
| EXPORT0089 | `src/components/customer/booking/SuccessShell.tsx / BackToDashboardButton` | [functions/exports](functions/exports.md#export0089) |
| EXPORT0090 | `src/components/customer/booking/SuccessShell.tsx / SuccessShell` | [functions/exports](functions/exports.md#export0090) |
| EXPORT0091 | `src/components/customer/booking/TerminalNotice.tsx / TerminalNotice` | [functions/exports](functions/exports.md#export0091) |
| EXPORT0092 | `src/components/customer/booking/WizardTick.tsx / WizardTick` | [functions/exports](functions/exports.md#export0092) |
| EXPORT0093 | `src/components/customer/booking/formatSlot.ts / formatSlot` | [functions/exports](functions/exports.md#export0093) |
| EXPORT0094 | `src/components/customer/dashboardConstants.js / cardAnim` | [functions/exports](functions/exports.md#export0094) |
| EXPORT0095 | `src/components/customer/dashboardConstants.js / formatDate` | [functions/exports](functions/exports.md#export0095) |
| EXPORT0096 | `src/components/customer/dashboardConstants.js / formatSlot` | [functions/exports](functions/exports.md#export0096) |
| EXPORT0097 | `src/components/customer/groupUpcomingBookings.ts / groupUpcomingBookings` | [functions/exports](functions/exports.md#export0097) |
| EXPORT0098 | `src/components/customer/onboarding/AddressPicker.jsx / AddressPicker` | [functions/exports](functions/exports.md#export0098) |
| EXPORT0099 | `src/components/customer/onboarding/JoinThePackOnboarding.jsx / JoinThePackOnboarding` | [functions/exports](functions/exports.md#export0099) |
| EXPORT0100 | `src/components/customer/onboarding/JoinThePackWelcome.jsx / JoinThePackWelcome` | [functions/exports](functions/exports.md#export0100) |
| EXPORT0101 | `src/components/customer/onboarding/PendingApprovalGate.jsx / PendingApprovalGate` | [functions/exports](functions/exports.md#export0101) |
| EXPORT0102 | `src/components/customer/onboarding/ProfileGate.jsx / ProfileGate` | [functions/exports](functions/exports.md#export0102) |
| EXPORT0103 | `src/components/customer/onboarding/SetPasswordGate.jsx / SetPasswordGate` | [functions/exports](functions/exports.md#export0103) |
| EXPORT0104 | `src/components/customer/rebook/EmergencyRebookPage.jsx / EmergencyRebookPage` | [functions/exports](functions/exports.md#export0104) |
| EXPORT0105 | `src/components/dashboard/AgentFailuresCard.jsx / AgentFailuresCard` | [functions/exports](functions/exports.md#export0105) |
| EXPORT0106 | `src/components/dashboard/BookingGridControls.jsx / BookingGridControls` | [functions/exports](functions/exports.md#export0106) |
| EXPORT0107 | `src/components/dashboard/BookingHistoryCard.jsx / BookingHistoryCard` | [functions/exports](functions/exports.md#export0107) |
| EXPORT0108 | `src/components/dashboard/BookingMainPanel.jsx / BookingMainPanel` | [functions/exports](functions/exports.md#export0108) |
| EXPORT0109 | `src/components/dashboard/CapacityCard.jsx / CapacityCard` | [functions/exports](functions/exports.md#export0109) |
| EXPORT0110 | `src/components/dashboard/CompactWorkflow.ts / CompactWorkflow` | [functions/exports](functions/exports.md#export0110) |
| EXPORT0111 | `src/components/dashboard/CompactWorkflow.ts / SidebarExpansion` | [functions/exports](functions/exports.md#export0111) |
| EXPORT0112 | `src/components/dashboard/DashboardShell.jsx / DashboardShell` | [functions/exports](functions/exports.md#export0112) |
| EXPORT0113 | `src/components/dashboard/DaySettingsDrawer.jsx / DaySettingsDrawer` | [functions/exports](functions/exports.md#export0113) |
| EXPORT0114 | `src/components/dashboard/DeliveryFailuresCard.jsx / DeliveryFailuresCard` | [functions/exports](functions/exports.md#export0114) |
| EXPORT0115 | `src/components/dashboard/EmptyDayPanel.jsx / EmptyDayPanel` | [functions/exports](functions/exports.md#export0115) |
| EXPORT0116 | `src/components/dashboard/LeftSidebar.jsx / LeftSidebar` | [functions/exports](functions/exports.md#export0116) |
| EXPORT0117 | `src/components/dashboard/MiniCalendarCard.jsx / MiniCalendarCard` | [functions/exports](functions/exports.md#export0117) |
| EXPORT0118 | `src/components/dashboard/OverviewDrawer.jsx / OverviewDrawer` | [functions/exports](functions/exports.md#export0118) |
| EXPORT0119 | `src/components/dashboard/RightRailCalmRow.jsx / RightRailCalmRow` | [functions/exports](functions/exports.md#export0119) |
| EXPORT0120 | `src/components/dashboard/RightRailCard.jsx / RightRailCard` | [functions/exports](functions/exports.md#export0120) |
| EXPORT0121 | `src/components/dashboard/RightWorkflowSidebar.jsx / RightWorkflowSidebar` | [functions/exports](functions/exports.md#export0121) |
| EXPORT0122 | `src/components/dashboard/SidebarCard.jsx / SidebarCard` | [functions/exports](functions/exports.md#export0122) |
| EXPORT0123 | `src/components/dashboard/SidebarCard.jsx / SidebarGroup` | [functions/exports](functions/exports.md#export0123) |
| EXPORT0124 | `src/components/dashboard/StaffRescheduleReviews.tsx / StaffRescheduleReviews` | [functions/exports](functions/exports.md#export0124) |
| EXPORT0125 | `src/components/dashboard/TodoListCard.jsx / TodoListCard` | [functions/exports](functions/exports.md#export0125) |
| EXPORT0126 | `src/components/dashboard/TomorrowRemindersCard.jsx / TomorrowRemindersCard` | [functions/exports](functions/exports.md#export0126) |
| EXPORT0127 | `src/components/dashboard/UtilityTabs.jsx / UtilityTabs` | [functions/exports](functions/exports.md#export0127) |
| EXPORT0128 | `src/components/dashboard/WaitlistCard.jsx / WaitlistCard` | [functions/exports](functions/exports.md#export0128) |
| EXPORT0129 | `src/components/dashboard/WeekOverviewCard.jsx / WeekOverviewCard` | [functions/exports](functions/exports.md#export0129) |
| EXPORT0130 | `src/components/dashboard/WeeklyRevenueCard.jsx / WeeklyRevenueCard` | [functions/exports](functions/exports.md#export0130) |
| EXPORT0131 | `src/components/dashboard/WhatsAppInboxCard.jsx / WhatsAppInboxCard` | [functions/exports](functions/exports.md#export0131) |
| EXPORT0132 | `src/components/dashboard/WorkflowStatusStrip.jsx / WorkflowStatusStrip` | [functions/exports](functions/exports.md#export0132) |
| EXPORT0133 | `src/components/dashboard/tone/inbox.ts / resolveInboxTone` | [functions/exports](functions/exports.md#export0133) |
| EXPORT0134 | `src/components/dashboard/tone/reminders.ts / resolveRemindersTone` | [functions/exports](functions/exports.md#export0134) |
| EXPORT0135 | `src/components/dashboard/tone/todos.ts / resolveTodosTone` | [functions/exports](functions/exports.md#export0135) |
| EXPORT0136 | `src/components/dashboard/tone/waitlist.ts / resolveWaitlistTone` | [functions/exports](functions/exports.md#export0136) |
| EXPORT0137 | `src/components/decor/index.jsx / DogSilhouette` | [functions/exports](functions/exports.md#export0137) |
| EXPORT0138 | `src/components/decor/index.jsx / FloatingDecor` | [functions/exports](functions/exports.md#export0138) |
| EXPORT0139 | `src/components/dev/BookingWizardShellPreview.jsx / BookingWizardShellPreview` | [functions/exports](functions/exports.md#export0139) |
| EXPORT0140 | `src/components/dev/ComposePreview.jsx / ComposePreview` | [functions/exports](functions/exports.md#export0140) |
| EXPORT0141 | `src/components/dev/CustomerDashboardCardsPreview.jsx / CustomerDashboardCardsPreview` | [functions/exports](functions/exports.md#export0141) |
| EXPORT0142 | `src/components/dev/DevConnectionBanner.jsx / DevConnectionBanner` | [functions/exports](functions/exports.md#export0142) |
| EXPORT0143 | `src/components/dev/NewClientPreview.jsx / NewClientPreview` | [functions/exports](functions/exports.md#export0143) |
| EXPORT0144 | `src/components/dev/RightRailPreview.jsx / RightRailPreview` | [functions/exports](functions/exports.md#export0144) |
| EXPORT0145 | `src/components/dev/UiKitchenSink.jsx / UiKitchenSink` | [functions/exports](functions/exports.md#export0145) |
| EXPORT0146 | `src/components/emergency/EmergencyClosureDashboardStage.jsx / EmergencyClosureDashboardStage` | [functions/exports](functions/exports.md#export0146) |
| EXPORT0147 | `src/components/emergency/EmergencyClosureSetupStages.jsx / EmergencyClosureSetupStages` | [functions/exports](functions/exports.md#export0147) |
| EXPORT0148 | `src/components/emergency/EmergencyRebookingModal.jsx / EmergencyRebookingModal` | [functions/exports](functions/exports.md#export0148) |
| EXPORT0149 | `src/components/icons/index.jsx / IconBlock` | [functions/exports](functions/exports.md#export0149) |
| EXPORT0150 | `src/components/icons/index.jsx / IconCamera` | [functions/exports](functions/exports.md#export0150) |
| EXPORT0151 | `src/components/icons/index.jsx / IconEdit` | [functions/exports](functions/exports.md#export0151) |
| EXPORT0152 | `src/components/icons/index.jsx / IconGallery` | [functions/exports](functions/exports.md#export0152) |
| EXPORT0153 | `src/components/icons/index.jsx / IconMessage` | [functions/exports](functions/exports.md#export0153) |
| EXPORT0154 | `src/components/icons/index.jsx / IconReopen` | [functions/exports](functions/exports.md#export0154) |
| EXPORT0155 | `src/components/icons/index.jsx / IconSearch` | [functions/exports](functions/exports.md#export0155) |
| EXPORT0156 | `src/components/icons/index.jsx / IconTick` | [functions/exports](functions/exports.md#export0156) |
| EXPORT0157 | `src/components/layout/AppContextRow.jsx / AppContextRow` | [functions/exports](functions/exports.md#export0157) |
| EXPORT0158 | `src/components/layout/AppToolbar.jsx / AppToolbar` | [functions/exports](functions/exports.md#export0158) |
| EXPORT0159 | `src/components/layout/CalendarTabs.jsx / CalendarTabs` | [functions/exports](functions/exports.md#export0159) |
| EXPORT0160 | `src/components/layout/ClosedDayView.jsx / ClosedDayView` | [functions/exports](functions/exports.md#export0160) |
| EXPORT0161 | `src/components/layout/DayTab.jsx / DayTab` | [functions/exports](functions/exports.md#export0161) |
| EXPORT0162 | `src/components/layout/DayTab.jsx / WaitlistCountBadge` | [functions/exports](functions/exports.md#export0162) |
| EXPORT0163 | `src/components/layout/DayTab.jsx / dayCircleStyle` | [functions/exports](functions/exports.md#export0163) |
| EXPORT0164 | `src/components/layout/DayTab.jsx / startOfDay` | [functions/exports](functions/exports.md#export0164) |
| EXPORT0165 | `src/components/layout/MobileNavStrip.jsx / MobileNavStrip` | [functions/exports](functions/exports.md#export0165) |
| EXPORT0166 | `src/components/layout/MobileNavStrip.jsx / PrimaryNavigation` | [functions/exports](functions/exports.md#export0166) |
| EXPORT0167 | `src/components/layout/StaffModals.jsx / StaffModals` | [functions/exports](functions/exports.md#export0167) |
| EXPORT0168 | `src/components/layout/StaffRoutes.jsx / StaffRoutes` | [functions/exports](functions/exports.md#export0168) |
| EXPORT0169 | `src/components/layout/WeekCalendarView.jsx / WeekCalendarView` | [functions/exports](functions/exports.md#export0169) |
| EXPORT0170 | `src/components/layout/navConfig.jsx / navLabelFor` | [functions/exports](functions/exports.md#export0170) |
| EXPORT0171 | `src/components/layout/navConfig.jsx / navTargetFor` | [functions/exports](functions/exports.md#export0171) |
| EXPORT0172 | `src/components/layout/navConfig.jsx / sectionKeyFor` | [functions/exports](functions/exports.md#export0172) |
| EXPORT0173 | `src/components/layout/navConfig.jsx / sectionScrollsInShell` | [functions/exports](functions/exports.md#export0173) |
| EXPORT0174 | `src/components/layout/navConfig.jsx / sectionSurfaceClass` | [functions/exports](functions/exports.md#export0174) |
| EXPORT0175 | `src/components/layout/navConfig.jsx / sectionTitleFor` | [functions/exports](functions/exports.md#export0175) |
| EXPORT0176 | `src/components/modals/AddDogModal.jsx / AddDogModal` | [functions/exports](functions/exports.md#export0176) |
| EXPORT0177 | `src/components/modals/AddHumanModal.jsx / AddHumanModal` | [functions/exports](functions/exports.md#export0177) |
| EXPORT0178 | `src/components/modals/BookingDetailModal.jsx / BookingDetailModal` | [functions/exports](functions/exports.md#export0178) |
| EXPORT0179 | `src/components/modals/ChainBookingModal.jsx / ChainBookingModal` | [functions/exports](functions/exports.md#export0179) |
| EXPORT0180 | `src/components/modals/CloseTimesDialog.jsx / CloseTimesDialog` | [functions/exports](functions/exports.md#export0180) |
| EXPORT0181 | `src/components/modals/ConfirmDeleteModal.jsx / ConfirmDeleteModal` | [functions/exports](functions/exports.md#export0181) |
| EXPORT0182 | `src/components/modals/ConfirmDialog.jsx / ConfirmDialog` | [functions/exports](functions/exports.md#export0182) |
| EXPORT0183 | `src/components/modals/DatePickerModal.jsx / DatePickerModal` | [functions/exports](functions/exports.md#export0183) |
| EXPORT0184 | `src/components/modals/DogCardModal.jsx / DogCardModal` | [functions/exports](functions/exports.md#export0184) |
| EXPORT0185 | `src/components/modals/FreedSpaceWaitlistPrompt.jsx / FreedSpaceWaitlistPrompt` | [functions/exports](functions/exports.md#export0185) |
| EXPORT0186 | `src/components/modals/HumanCardModal.jsx / HumanCardModal` | [functions/exports](functions/exports.md#export0186) |
| EXPORT0187 | `src/components/modals/NewBookingModal.jsx / NewBookingModal` | [functions/exports](functions/exports.md#export0187) |
| EXPORT0188 | `src/components/modals/PhotoGalleryModal.jsx / PhotoGalleryModal` | [functions/exports](functions/exports.md#export0188) |
| EXPORT0189 | `src/components/modals/PhotoLightbox.jsx / PhotoLightbox` | [functions/exports](functions/exports.md#export0189) |
| EXPORT0190 | `src/components/modals/PhotoUploadModal.jsx / PhotoUploadModal` | [functions/exports](functions/exports.md#export0190) |
| EXPORT0191 | `src/components/modals/RecurringBookingModal.jsx / RecurringBookingModal` | [functions/exports](functions/exports.md#export0191) |
| EXPORT0192 | `src/components/modals/RemindersModal.jsx / RemindersModal` | [functions/exports](functions/exports.md#export0192) |
| EXPORT0193 | `src/components/modals/RescheduleModal.jsx / RescheduleModal` | [functions/exports](functions/exports.md#export0193) |
| EXPORT0194 | `src/components/modals/TodoModal.jsx / ClosureRearrangementTodo` | [functions/exports](functions/exports.md#export0194) |
| EXPORT0195 | `src/components/modals/TodoModal.jsx / RescheduleRequestTodo` | [functions/exports](functions/exports.md#export0195) |
| EXPORT0196 | `src/components/modals/TodoModal.jsx / TodoModal` | [functions/exports](functions/exports.md#export0196) |
| EXPORT0197 | `src/components/modals/TodoModal.jsx / UnavailableTypedTodo` | [functions/exports](functions/exports.md#export0197) |
| EXPORT0198 | `src/components/modals/WaitlistModal.jsx / WaitlistModal` | [functions/exports](functions/exports.md#export0198) |
| EXPORT0199 | `src/components/modals/booking-detail/AppointmentDetailsCard.jsx / AppointmentDetailsCard` | [functions/exports](functions/exports.md#export0199) |
| EXPORT0200 | `src/components/modals/booking-detail/BookingActions.jsx / BookingActions` | [functions/exports](functions/exports.md#export0200) |
| EXPORT0201 | `src/components/modals/booking-detail/BookingAlerts.jsx / BookingAlerts` | [functions/exports](functions/exports.md#export0201) |
| EXPORT0202 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / BookingDetailOverlays` | [functions/exports](functions/exports.md#export0202) |
| EXPORT0203 | `src/components/modals/booking-detail/BookingHeader.jsx / BookingHeader` | [functions/exports](functions/exports.md#export0203) |
| EXPORT0204 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / BookingMetaFooters` | [functions/exports](functions/exports.md#export0204) |
| EXPORT0205 | `src/components/modals/booking-detail/BookingReminderModal.jsx / BookingReminderModal` | [functions/exports](functions/exports.md#export0205) |
| EXPORT0206 | `src/components/modals/booking-detail/BookingStatusBar.jsx / BookingStatusBar` | [functions/exports](functions/exports.md#export0206) |
| EXPORT0207 | `src/components/modals/booking-detail/DeliveryFailureCard.jsx / DeliveryFailureCard` | [functions/exports](functions/exports.md#export0207) |
| EXPORT0208 | `src/components/modals/booking-detail/DepositSection.jsx / DepositSection` | [functions/exports](functions/exports.md#export0208) |
| EXPORT0209 | `src/components/modals/booking-detail/ExitConfirmDialog.jsx / ExitConfirmDialog` | [functions/exports](functions/exports.md#export0209) |
| EXPORT0210 | `src/components/modals/booking-detail/PaymentHistoryPanel.jsx / PaymentHistoryPanel` | [functions/exports](functions/exports.md#export0210) |
| EXPORT0211 | `src/components/modals/booking-detail/PaymentStateSection.jsx / PaymentStateSection` | [functions/exports](functions/exports.md#export0211) |
| EXPORT0212 | `src/components/modals/booking-detail/PickupPersonField.jsx / PickupPersonField` | [functions/exports](functions/exports.md#export0212) |
| EXPORT0213 | `src/components/modals/booking-detail/ReminderCard.jsx / ReminderCard` | [functions/exports](functions/exports.md#export0213) |
| EXPORT0214 | `src/components/modals/booking-detail/ServicesAddonsCard.jsx / ServicesAddonsCard` | [functions/exports](functions/exports.md#export0214) |
| EXPORT0215 | `src/components/modals/booking-detail/ServicesPaymentCard.jsx / ServicesPaymentCard` | [functions/exports](functions/exports.md#export0215) |
| EXPORT0216 | `src/components/modals/booking-detail/resolveEditDay.ts / bookingPricingDate` | [functions/exports](functions/exports.md#export0216) |
| EXPORT0217 | `src/components/modals/booking-detail/resolveEditDay.ts / resolveEditDay` | [functions/exports](functions/exports.md#export0217) |
| EXPORT0218 | `src/components/modals/booking-detail/shared.jsx / CardRow` | [functions/exports](functions/exports.md#export0218) |
| EXPORT0219 | `src/components/modals/booking-detail/shared.jsx / DetailRow` | [functions/exports](functions/exports.md#export0219) |
| EXPORT0220 | `src/components/modals/booking-detail/shared.jsx / FinanceLabel` | [functions/exports](functions/exports.md#export0220) |
| EXPORT0221 | `src/components/modals/booking-detail/shared.jsx / LogisticsLabel` | [functions/exports](functions/exports.md#export0221) |
| EXPORT0222 | `src/components/modals/booking-detail/shared.jsx / Row` | [functions/exports](functions/exports.md#export0222) |
| EXPORT0223 | `src/components/modals/booking-detail/shared.jsx / SectionCard` | [functions/exports](functions/exports.md#export0223) |
| EXPORT0224 | `src/components/modals/booking-detail/useBookingDetailAutosave.ts / useBookingDetailAutosave` | [functions/exports](functions/exports.md#export0224) |
| EXPORT0225 | `src/components/modals/booking-detail/useBookingDetailClose.ts / useBookingDetailClose` | [functions/exports](functions/exports.md#export0225) |
| EXPORT0226 | `src/components/modals/booking-detail/useReminderSentOverride.ts / applyReminderSentOverride` | [functions/exports](functions/exports.md#export0226) |
| EXPORT0227 | `src/components/modals/booking-detail/useReminderSentOverride.ts / useReminderSentOverride` | [functions/exports](functions/exports.md#export0227) |
| EXPORT0228 | `src/components/modals/collection-notice/CollectionNoticeModal.jsx / CollectionNoticeModal` | [functions/exports](functions/exports.md#export0228) |
| EXPORT0229 | `src/components/modals/day-closure/BroadcastMessageModal.jsx / BroadcastMessageModal` | [functions/exports](functions/exports.md#export0229) |
| EXPORT0230 | `src/components/modals/dog-card/ConfirmReportedSize.jsx / ConfirmReportedSize` | [functions/exports](functions/exports.md#export0230) |
| EXPORT0231 | `src/components/modals/dog-card/DogCardActions.jsx / DogCardActions` | [functions/exports](functions/exports.md#export0231) |
| EXPORT0232 | `src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardLoading` | [functions/exports](functions/exports.md#export0232) |
| EXPORT0233 | `src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardNotFound` | [functions/exports](functions/exports.md#export0233) |
| EXPORT0234 | `src/components/modals/dog-card/DogCardHeader.jsx / DogCardHeader` | [functions/exports](functions/exports.md#export0234) |
| EXPORT0235 | `src/components/modals/dog-card/DogChainBooking.jsx / DogChainBooking` | [functions/exports](functions/exports.md#export0235) |
| EXPORT0236 | `src/components/modals/dog-card/DogChainBooking.jsx / findLastBooking` | [functions/exports](functions/exports.md#export0236) |
| EXPORT0237 | `src/components/modals/dog-card/DogDetailsSection.jsx / DogDetailsSection` | [functions/exports](functions/exports.md#export0237) |
| EXPORT0238 | `src/components/modals/dog-card/DogPhotoGallery.jsx / DogPhotoGallery` | [functions/exports](functions/exports.md#export0238) |
| EXPORT0239 | `src/components/modals/dog-card/DogProfile.jsx / AboutDog` | [functions/exports](functions/exports.md#export0239) |
| EXPORT0240 | `src/components/modals/dog-card/DogProfile.jsx / DogProfile` | [functions/exports](functions/exports.md#export0240) |
| EXPORT0241 | `src/components/modals/dog-card/DogProfile.jsx / HandlingAlerts` | [functions/exports](functions/exports.md#export0241) |
| EXPORT0242 | `src/components/modals/dog-card/GroomingHistory.jsx / GroomingHistory` | [functions/exports](functions/exports.md#export0242) |
| EXPORT0243 | `src/components/modals/dog-card/LastGroomPhoto.jsx / LastGroomPhoto` | [functions/exports](functions/exports.md#export0243) |
| EXPORT0244 | `src/components/modals/dog-card/helpers.js / calcAge` | [functions/exports](functions/exports.md#export0244) |
| EXPORT0245 | `src/components/modals/dog-card/helpers.js / formatBookingDate` | [functions/exports](functions/exports.md#export0245) |
| EXPORT0246 | `src/components/modals/dog-card/helpers.js / isGroomed` | [functions/exports](functions/exports.md#export0246) |
| EXPORT0247 | `src/components/modals/dog-card/helpers.js / normalisePhoneDigits` | [functions/exports](functions/exports.md#export0247) |
| EXPORT0248 | `src/components/modals/dog-card/helpers.js / profileVisits` | [functions/exports](functions/exports.md#export0248) |
| EXPORT0249 | `src/components/modals/dog-card/helpers.js / serviceName` | [functions/exports](functions/exports.md#export0249) |
| EXPORT0250 | `src/components/modals/dog-card/helpers.js / telLink` | [functions/exports](functions/exports.md#export0250) |
| EXPORT0251 | `src/components/modals/dog-card/helpers.js / titleCase` | [functions/exports](functions/exports.md#export0251) |
| EXPORT0252 | `src/components/modals/dog-card/helpers.js / validateContactPhone` | [functions/exports](functions/exports.md#export0252) |
| EXPORT0253 | `src/components/modals/dog-card/helpers.js / waLink` | [functions/exports](functions/exports.md#export0253) |
| EXPORT0254 | `src/components/modals/dog-card/index.js / ConfirmReportedSize` | [functions/exports](functions/exports.md#export0254) |
| EXPORT0255 | `src/components/modals/dog-card/index.js / DogCardActions` | [functions/exports](functions/exports.md#export0255) |
| EXPORT0256 | `src/components/modals/dog-card/index.js / DogCardHeader` | [functions/exports](functions/exports.md#export0256) |
| EXPORT0257 | `src/components/modals/dog-card/index.js / DogCardLoading` | [functions/exports](functions/exports.md#export0257) |
| EXPORT0258 | `src/components/modals/dog-card/index.js / DogCardNotFound` | [functions/exports](functions/exports.md#export0258) |
| EXPORT0259 | `src/components/modals/dog-card/index.js / DogChainBooking` | [functions/exports](functions/exports.md#export0259) |
| EXPORT0260 | `src/components/modals/dog-card/index.js / DogDetailsSection` | [functions/exports](functions/exports.md#export0260) |
| EXPORT0261 | `src/components/modals/dog-card/index.js / DogPhotoGallery` | [functions/exports](functions/exports.md#export0261) |
| EXPORT0262 | `src/components/modals/dog-card/index.js / GroomingHistory` | [functions/exports](functions/exports.md#export0262) |
| EXPORT0263 | `src/components/modals/dog-card/index.js / calcAge` | [functions/exports](functions/exports.md#export0263) |
| EXPORT0264 | `src/components/modals/dog-card/index.js / findLastBooking` | [functions/exports](functions/exports.md#export0264) |
| EXPORT0265 | `src/components/modals/dog-card/index.js / telLink` | [functions/exports](functions/exports.md#export0265) |
| EXPORT0266 | `src/components/modals/dog-card/index.js / titleCase` | [functions/exports](functions/exports.md#export0266) |
| EXPORT0267 | `src/components/modals/dog-card/index.js / useDogEditForm` | [functions/exports](functions/exports.md#export0267) |
| EXPORT0268 | `src/components/modals/dog-card/index.js / useResolvedDog` | [functions/exports](functions/exports.md#export0268) |
| EXPORT0269 | `src/components/modals/dog-card/index.js / waLink` | [functions/exports](functions/exports.md#export0269) |
| EXPORT0270 | `src/components/modals/dog-card/returnWindow.ts / returnWindow` | [functions/exports](functions/exports.md#export0270) |
| EXPORT0271 | `src/components/modals/dog-card/useDogEditForm.js / useDogEditForm` | [functions/exports](functions/exports.md#export0271) |
| EXPORT0272 | `src/components/modals/dog-card/useGroomingHistory.js / useGroomingHistory` | [functions/exports](functions/exports.md#export0272) |
| EXPORT0273 | `src/components/modals/dog-card/useResolvedDog.js / useResolvedDog` | [functions/exports](functions/exports.md#export0273) |
| EXPORT0274 | `src/components/modals/human-card/AiMessagingPanel.jsx / AiMessagingPanel` | [functions/exports](functions/exports.md#export0274) |
| EXPORT0275 | `src/components/modals/human-card/AtAGlanceStrip.jsx / AtAGlanceStrip` | [functions/exports](functions/exports.md#export0275) |
| EXPORT0276 | `src/components/modals/human-card/BookingRulesPanel.jsx / BookingRulesPanel` | [functions/exports](functions/exports.md#export0276) |
| EXPORT0277 | `src/components/modals/human-card/CancellationHistoryPanel.tsx / CancellationHistoryPanel` | [functions/exports](functions/exports.md#export0277) |
| EXPORT0278 | `src/components/modals/human-card/ContactPanel.jsx / ContactPanel` | [functions/exports](functions/exports.md#export0278) |
| EXPORT0279 | `src/components/modals/human-card/DogPill.jsx / DogPill` | [functions/exports](functions/exports.md#export0279) |
| EXPORT0280 | `src/components/modals/human-card/DogsPanel.jsx / DogsPanel` | [functions/exports](functions/exports.md#export0280) |
| EXPORT0281 | `src/components/modals/human-card/HumanBookingHistory.jsx / HumanBookingHistory` | [functions/exports](functions/exports.md#export0281) |
| EXPORT0282 | `src/components/modals/human-card/HumanCardConfirmDialogs.jsx / HumanCardConfirmDialogs` | [functions/exports](functions/exports.md#export0282) |
| EXPORT0283 | `src/components/modals/human-card/HumanCardFallbacks.jsx / HumanCardPending` | [functions/exports](functions/exports.md#export0283) |
| EXPORT0284 | `src/components/modals/human-card/HumanEditFooter.jsx / HumanEditFooter` | [functions/exports](functions/exports.md#export0284) |
| EXPORT0285 | `src/components/modals/human-card/HumanEventTimeline.jsx / HumanEventTimeline` | [functions/exports](functions/exports.md#export0285) |
| EXPORT0286 | `src/components/modals/human-card/HumanHeader.jsx / HumanHeader` | [functions/exports](functions/exports.md#export0286) |
| EXPORT0287 | `src/components/modals/human-card/LinkDogActions.jsx / LinkDogActions` | [functions/exports](functions/exports.md#export0287) |
| EXPORT0288 | `src/components/modals/human-card/MergeHumanDialog.jsx / MergeHumanDialog` | [functions/exports](functions/exports.md#export0288) |
| EXPORT0289 | `src/components/modals/human-card/MobileNewBookingBar.jsx / MobileNewBookingBar` | [functions/exports](functions/exports.md#export0289) |
| EXPORT0290 | `src/components/modals/human-card/NoShowHistoryPanel.tsx / NoShowHistoryPanel` | [functions/exports](functions/exports.md#export0290) |
| EXPORT0291 | `src/components/modals/human-card/NotesPanel.jsx / NotesPanel` | [functions/exports](functions/exports.md#export0291) |
| EXPORT0292 | `src/components/modals/human-card/PreferredContactPanel.jsx / PreferredContactPanel` | [functions/exports](functions/exports.md#export0292) |
| EXPORT0293 | `src/components/modals/human-card/RejectSignupDialog.jsx / RejectSignupDialog` | [functions/exports](functions/exports.md#export0293) |
| EXPORT0294 | `src/components/modals/human-card/SignupLinkDialogs.jsx / ClaimSignupDialog` | [functions/exports](functions/exports.md#export0294) |
| EXPORT0295 | `src/components/modals/human-card/SignupLinkDialogs.jsx / PhoneLinkSignupDialog` | [functions/exports](functions/exports.md#export0295) |
| EXPORT0296 | `src/components/modals/human-card/SignupLinkDialogs.jsx / SignupLinkDialogs` | [functions/exports](functions/exports.md#export0296) |
| EXPORT0297 | `src/components/modals/human-card/SocialMediaPanel.jsx / SocialMediaPanel` | [functions/exports](functions/exports.md#export0297) |
| EXPORT0298 | `src/components/modals/human-card/WhatsAppStopNotice.jsx / WhatsAppStopNotice` | [functions/exports](functions/exports.md#export0298) |
| EXPORT0299 | `src/components/modals/human-card/index.js / AiMessagingPanel` | [functions/exports](functions/exports.md#export0299) |
| EXPORT0300 | `src/components/modals/human-card/index.js / AtAGlanceStrip` | [functions/exports](functions/exports.md#export0300) |
| EXPORT0301 | `src/components/modals/human-card/index.js / BookingRulesPanel` | [functions/exports](functions/exports.md#export0301) |
| EXPORT0302 | `src/components/modals/human-card/index.js / ContactPanel` | [functions/exports](functions/exports.md#export0302) |
| EXPORT0303 | `src/components/modals/human-card/index.js / DogPill` | [functions/exports](functions/exports.md#export0303) |
| EXPORT0304 | `src/components/modals/human-card/index.js / DogsPanel` | [functions/exports](functions/exports.md#export0304) |
| EXPORT0305 | `src/components/modals/human-card/index.js / HumanBookingHistory` | [functions/exports](functions/exports.md#export0305) |
| EXPORT0306 | `src/components/modals/human-card/index.js / HumanCardConfirmDialogs` | [functions/exports](functions/exports.md#export0306) |
| EXPORT0307 | `src/components/modals/human-card/index.js / HumanCardPending` | [functions/exports](functions/exports.md#export0307) |
| EXPORT0308 | `src/components/modals/human-card/index.js / HumanEditFooter` | [functions/exports](functions/exports.md#export0308) |
| EXPORT0309 | `src/components/modals/human-card/index.js / HumanEventTimeline` | [functions/exports](functions/exports.md#export0309) |
| EXPORT0310 | `src/components/modals/human-card/index.js / HumanHeader` | [functions/exports](functions/exports.md#export0310) |
| EXPORT0311 | `src/components/modals/human-card/index.js / LinkDogActions` | [functions/exports](functions/exports.md#export0311) |
| EXPORT0312 | `src/components/modals/human-card/index.js / MergeHumanDialog` | [functions/exports](functions/exports.md#export0312) |
| EXPORT0313 | `src/components/modals/human-card/index.js / MobileNewBookingBar` | [functions/exports](functions/exports.md#export0313) |
| EXPORT0314 | `src/components/modals/human-card/index.js / NotesPanel` | [functions/exports](functions/exports.md#export0314) |
| EXPORT0315 | `src/components/modals/human-card/index.js / PanelShell` | [functions/exports](functions/exports.md#export0315) |
| EXPORT0316 | `src/components/modals/human-card/index.js / PreferredContactPanel` | [functions/exports](functions/exports.md#export0316) |
| EXPORT0317 | `src/components/modals/human-card/index.js / RejectSignupDialog` | [functions/exports](functions/exports.md#export0317) |
| EXPORT0318 | `src/components/modals/human-card/index.js / SignupLinkDialogs` | [functions/exports](functions/exports.md#export0318) |
| EXPORT0319 | `src/components/modals/human-card/index.js / SocialMediaPanel` | [functions/exports](functions/exports.md#export0319) |
| EXPORT0320 | `src/components/modals/human-card/index.js / TrustedHumansPanel` | [functions/exports](functions/exports.md#export0320) |
| EXPORT0321 | `src/components/modals/human-card/index.js / WhatsAppStopNotice` | [functions/exports](functions/exports.md#export0321) |
| EXPORT0322 | `src/components/modals/human-card/index.js / useHumanCardActions` | [functions/exports](functions/exports.md#export0322) |
| EXPORT0323 | `src/components/modals/human-card/index.js / useHumanDraft` | [functions/exports](functions/exports.md#export0323) |
| EXPORT0324 | `src/components/modals/human-card/index.js / useHumanLoadStates` | [functions/exports](functions/exports.md#export0324) |
| EXPORT0325 | `src/components/modals/human-card/index.js / useHumanRemoval` | [functions/exports](functions/exports.md#export0325) |
| EXPORT0326 | `src/components/modals/human-card/index.js / usePendingSignupLink` | [functions/exports](functions/exports.md#export0326) |
| EXPORT0327 | `src/components/modals/human-card/index.js / useResolvedHuman` | [functions/exports](functions/exports.md#export0327) |
| EXPORT0328 | `src/components/modals/human-card/index.js / useTrustedOwnerLinks` | [functions/exports](functions/exports.md#export0328) |
| EXPORT0329 | `src/components/modals/human-card/useHumanCardActions.js / useHumanCardActions` | [functions/exports](functions/exports.md#export0329) |
| EXPORT0330 | `src/components/modals/human-card/useHumanDraft.js / useHumanDraft` | [functions/exports](functions/exports.md#export0330) |
| EXPORT0331 | `src/components/modals/human-card/useHumanLoadStates.ts / useHumanLoadStates` | [functions/exports](functions/exports.md#export0331) |
| EXPORT0332 | `src/components/modals/human-card/useHumanRemoval.js / useHumanRemoval` | [functions/exports](functions/exports.md#export0332) |
| EXPORT0333 | `src/components/modals/human-card/usePendingSignupLink.js / usePendingSignupLink` | [functions/exports](functions/exports.md#export0333) |
| EXPORT0334 | `src/components/modals/human-card/useResolvedHuman.js / useResolvedHuman` | [functions/exports](functions/exports.md#export0334) |
| EXPORT0335 | `src/components/modals/human-card/useTrustedOwnerLinks.js / useTrustedOwnerLinks` | [functions/exports](functions/exports.md#export0335) |
| EXPORT0336 | `src/components/modals/new-booking/AvailabilityCalendar.jsx / AvailabilityCalendar` | [functions/exports](functions/exports.md#export0336) |
| EXPORT0337 | `src/components/modals/new-booking/BookingActions.jsx / BookingActions` | [functions/exports](functions/exports.md#export0337) |
| EXPORT0338 | `src/components/modals/new-booking/BookingConfirmationSection.jsx / BookingConfirmationSection` | [functions/exports](functions/exports.md#export0338) |
| EXPORT0339 | `src/components/modals/new-booking/BookingFormFields.jsx / BookingFormFields` | [functions/exports](functions/exports.md#export0339) |
| EXPORT0340 | `src/components/modals/new-booking/BookingReceipt.jsx / BookingReceipt` | [functions/exports](functions/exports.md#export0340) |
| EXPORT0341 | `src/components/modals/new-booking/DogSearchSection.jsx / DogSearchSection` | [functions/exports](functions/exports.md#export0341) |
| EXPORT0342 | `src/components/modals/new-booking/NotifyRecipientsDialog.jsx / NotifyRecipientsDialog` | [functions/exports](functions/exports.md#export0342) |
| EXPORT0343 | `src/components/modals/new-booking/TimeSlotPicker.jsx / TimeSlotPicker` | [functions/exports](functions/exports.md#export0343) |
| EXPORT0344 | `src/components/modals/new-booking/helpers.js / buildSearchEntries` | [functions/exports](functions/exports.md#export0344) |
| EXPORT0345 | `src/components/modals/new-booking/helpers.js / isDateOpen` | [functions/exports](functions/exports.md#export0345) |
| EXPORT0346 | `src/components/modals/new-booking/helpers.js / titleCase` | [functions/exports](functions/exports.md#export0346) |
| EXPORT0347 | `src/components/modals/new-booking/nextAppointment.ts / nextAppointment` | [functions/exports](functions/exports.md#export0347) |
| EXPORT0348 | `src/components/modals/new-client/NewClientWizard.jsx / NewClientWizard` | [functions/exports](functions/exports.md#export0348) |
| EXPORT0349 | `src/components/modals/new-client/ServiceAddonsPicker.jsx / ServiceAddonsPicker` | [functions/exports](functions/exports.md#export0349) |
| EXPORT0350 | `src/components/modals/new-client/StepCustomer.jsx / StepCustomer` | [functions/exports](functions/exports.md#export0350) |
| EXPORT0351 | `src/components/modals/new-client/StepDogs.jsx / StepDogs` | [functions/exports](functions/exports.md#export0351) |
| EXPORT0352 | `src/components/modals/new-client/StepFirstBooking.jsx / StepFirstBooking` | [functions/exports](functions/exports.md#export0352) |
| EXPORT0353 | `src/components/modals/new-client/buildWizardBookings.js / buildWizardBookings` | [functions/exports](functions/exports.md#export0353) |
| EXPORT0354 | `src/components/modals/new-client/commitNewClient.js / commitNewClient` | [functions/exports](functions/exports.md#export0354) |
| EXPORT0355 | `src/components/modals/new-client/index.js / NewClientWizard` | [functions/exports](functions/exports.md#export0355) |
| EXPORT0356 | `src/components/modals/new-client/wizardValidation.js / bookedDogs` | [functions/exports](functions/exports.md#export0356) |
| EXPORT0357 | `src/components/modals/new-client/wizardValidation.js / canAdvanceCustomer` | [functions/exports](functions/exports.md#export0357) |
| EXPORT0358 | `src/components/modals/new-client/wizardValidation.js / canAdvanceDogs` | [functions/exports](functions/exports.md#export0358) |
| EXPORT0359 | `src/components/modals/new-client/wizardValidation.js / canConfirm` | [functions/exports](functions/exports.md#export0359) |
| EXPORT0360 | `src/components/modals/send-reminder/EmailComposer.jsx / EmailComposer` | [functions/exports](functions/exports.md#export0360) |
| EXPORT0361 | `src/components/modals/send-reminder/SendReminderModal.jsx / SendReminderModal` | [functions/exports](functions/exports.md#export0361) |
| EXPORT0362 | `src/components/modals/send-reminder/SmsComposer.jsx / SmsComposer` | [functions/exports](functions/exports.md#export0362) |
| EXPORT0363 | `src/components/modals/send-reminder/WhatsAppComposer.jsx / WhatsAppComposer` | [functions/exports](functions/exports.md#export0363) |
| EXPORT0364 | `src/components/modals/send-reminder/bookingToReminderRow.js / bookingToReminderRow` | [functions/exports](functions/exports.md#export0364) |
| EXPORT0365 | `src/components/modals/send-reminder/channelAvailability.js / computeAvailability` | [functions/exports](functions/exports.md#export0365) |
| EXPORT0366 | `src/components/modals/shared/TrustedHumansPanel.jsx / TrustedHumansPanel` | [functions/exports](functions/exports.md#export0366) |
| EXPORT0367 | `src/components/modals/shell/HeaderIconButton.jsx / HeaderIconButton` | [functions/exports](functions/exports.md#export0367) |
| EXPORT0368 | `src/components/modals/shell/OverflowMenu.jsx / OverflowMenu` | [functions/exports](functions/exports.md#export0368) |
| EXPORT0369 | `src/components/modals/shell/PanelShell.jsx / PanelShell` | [functions/exports](functions/exports.md#export0369) |
| EXPORT0370 | `src/components/modals/shell/alertTints.js / alertTint` | [functions/exports](functions/exports.md#export0370) |
| EXPORT0371 | `src/components/modals/shell/index.js / HeaderIconButton` | [functions/exports](functions/exports.md#export0371) |
| EXPORT0372 | `src/components/modals/shell/index.js / OverflowMenu` | [functions/exports](functions/exports.md#export0372) |
| EXPORT0373 | `src/components/modals/shell/index.js / PanelShell` | [functions/exports](functions/exports.md#export0373) |
| EXPORT0374 | `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx / ReenableMovedRecords` | [functions/exports](functions/exports.md#export0374) |
| EXPORT0375 | `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx / movedRecords` | [functions/exports](functions/exports.md#export0375) |
| EXPORT0376 | `src/components/modals/whatsapp-reenable/ReenableNotices.jsx / ReenableAlert` | [functions/exports](functions/exports.md#export0376) |
| EXPORT0377 | `src/components/modals/whatsapp-reenable/ReenableNotices.jsx / ReenableNotice` | [functions/exports](functions/exports.md#export0377) |
| EXPORT0378 | `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx / ReenableScopeList` | [functions/exports](functions/exports.md#export0378) |
| EXPORT0379 | `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx / ReenableWhatsAppDialog` | [functions/exports](functions/exports.md#export0379) |
| EXPORT0380 | `src/components/modals/whatsapp-reenable/useReenableDialogFocus.js / useReenableDialogFocus` | [functions/exports](functions/exports.md#export0380) |
| EXPORT0381 | `src/components/shared/BreedCombobox.jsx / BreedCombobox` | [functions/exports](functions/exports.md#export0381) |
| EXPORT0382 | `src/components/shared/ConfirmDialog.jsx / ConfirmDialog` | [functions/exports](functions/exports.md#export0382) |
| EXPORT0383 | `src/components/shared/DrawerShell.tsx / DrawerShell` | [functions/exports](functions/exports.md#export0383) |
| EXPORT0384 | `src/components/shared/PullToRefresh.jsx / PullToRefresh` | [functions/exports](functions/exports.md#export0384) |
| EXPORT0385 | `src/components/shared/PullToRefresh.jsx / usePullToRefresh` | [functions/exports](functions/exports.md#export0385) |
| EXPORT0386 | `src/components/shared/SkeletonCard.jsx / SkeletonCard` | [functions/exports](functions/exports.md#export0386) |
| EXPORT0387 | `src/components/shared/StaffDogPhoto.jsx / StaffDogPhoto` | [functions/exports](functions/exports.md#export0387) |
| EXPORT0388 | `src/components/shared/useReschedulePrompt.jsx / useReschedulePrompt` | [functions/exports](functions/exports.md#export0388) |
| EXPORT0389 | `src/components/ui/AccessibleModal.tsx / AccessibleModal` | [functions/exports](functions/exports.md#export0389) |
| EXPORT0390 | `src/components/ui/Badge.jsx / Badge` | [functions/exports](functions/exports.md#export0390) |
| EXPORT0391 | `src/components/ui/BookingStatusBadge.tsx / BookingStatusBadge` | [functions/exports](functions/exports.md#export0391) |
| EXPORT0392 | `src/components/ui/BookingStatusBadge.tsx / resolveDayStatus` | [functions/exports](functions/exports.md#export0392) |
| EXPORT0393 | `src/components/ui/BrandStripe.jsx / BrandStripe` | [functions/exports](functions/exports.md#export0393) |
| EXPORT0394 | `src/components/ui/Button.jsx / Button` | [functions/exports](functions/exports.md#export0394) |
| EXPORT0395 | `src/components/ui/Card.jsx / Card` | [functions/exports](functions/exports.md#export0395) |
| EXPORT0396 | `src/components/ui/Card.jsx / CardStripe` | [functions/exports](functions/exports.md#export0396) |
| EXPORT0397 | `src/components/ui/DayCard.jsx / DayCard` | [functions/exports](functions/exports.md#export0397) |
| EXPORT0398 | `src/components/ui/EmptyState.jsx / EmptyState` | [functions/exports](functions/exports.md#export0398) |
| EXPORT0399 | `src/components/ui/ErrorBanner.jsx / ErrorBanner` | [functions/exports](functions/exports.md#export0399) |
| EXPORT0400 | `src/components/ui/ErrorBoundary.jsx / ErrorBoundary.componentDidCatch` | [functions/exports](functions/exports.md#export0400) |
| EXPORT0401 | `src/components/ui/ErrorBoundary.jsx / ErrorBoundary.getDerivedStateFromError` | [functions/exports](functions/exports.md#export0401) |
| EXPORT0402 | `src/components/ui/ErrorBoundary.jsx / ErrorBoundary.render` | [functions/exports](functions/exports.md#export0402) |
| EXPORT0403 | `src/components/ui/Field.jsx / Field` | [functions/exports](functions/exports.md#export0403) |
| EXPORT0404 | `src/components/ui/Field.jsx / useControlProps` | [functions/exports](functions/exports.md#export0404) |
| EXPORT0405 | `src/components/ui/IconButton.jsx / IconButton` | [functions/exports](functions/exports.md#export0405) |
| EXPORT0406 | `src/components/ui/InlineError.jsx / InlineError` | [functions/exports](functions/exports.md#export0406) |
| EXPORT0407 | `src/components/ui/Input.jsx / Input` | [functions/exports](functions/exports.md#export0407) |
| EXPORT0408 | `src/components/ui/LoadingSpinner.jsx / LoadingSpinner` | [functions/exports](functions/exports.md#export0408) |
| EXPORT0409 | `src/components/ui/MenuItem.jsx / MenuItem` | [functions/exports](functions/exports.md#export0409) |
| EXPORT0410 | `src/components/ui/MetricBar.jsx / MetricBar` | [functions/exports](functions/exports.md#export0410) |
| EXPORT0411 | `src/components/ui/ModalShell.jsx / ModalShell` | [functions/exports](functions/exports.md#export0411) |
| EXPORT0412 | `src/components/ui/NetworkOfflineBanner.jsx / NetworkOfflineBanner` | [functions/exports](functions/exports.md#export0412) |
| EXPORT0413 | `src/components/ui/OfflineDemoBanner.jsx / OfflineDemoBanner` | [functions/exports](functions/exports.md#export0413) |
| EXPORT0414 | `src/components/ui/PageHeader.jsx / PageHeader` | [functions/exports](functions/exports.md#export0414) |
| EXPORT0415 | `src/components/ui/PageHeader.jsx / PageHeaderAction` | [functions/exports](functions/exports.md#export0415) |
| EXPORT0416 | `src/components/ui/PageHeader.jsx / PageHeaderPill` | [functions/exports](functions/exports.md#export0416) |
| EXPORT0417 | `src/components/ui/PageHeader.jsx / PageHeaderSearch` | [functions/exports](functions/exports.md#export0417) |
| EXPORT0418 | `src/components/ui/PageHeader.jsx / PageHeaderSegmented` | [functions/exports](functions/exports.md#export0418) |
| EXPORT0419 | `src/components/ui/PageShell.jsx / AppFrame` | [functions/exports](functions/exports.md#export0419) |
| EXPORT0420 | `src/components/ui/PageShell.jsx / CenteredScreen` | [functions/exports](functions/exports.md#export0420) |
| EXPORT0421 | `src/components/ui/PageShell.jsx / PortalCard` | [functions/exports](functions/exports.md#export0421) |
| EXPORT0422 | `src/components/ui/ProfileStates.jsx / ProfileLoading` | [functions/exports](functions/exports.md#export0422) |
| EXPORT0423 | `src/components/ui/ProfileStates.jsx / ProfileUnavailable` | [functions/exports](functions/exports.md#export0423) |
| EXPORT0424 | `src/components/ui/SafetyAlertChip.jsx / SafetyAlertChip` | [functions/exports](functions/exports.md#export0424) |
| EXPORT0425 | `src/components/ui/ScribbleUnderline.jsx / ScribbleUnderline` | [functions/exports](functions/exports.md#export0425) |
| EXPORT0426 | `src/components/ui/SectionLabel.jsx / SectionLabel` | [functions/exports](functions/exports.md#export0426) |
| EXPORT0427 | `src/components/ui/Select.jsx / Select` | [functions/exports](functions/exports.md#export0427) |
| EXPORT0428 | `src/components/ui/ServiceMascot.jsx / ServiceMascot` | [functions/exports](functions/exports.md#export0428) |
| EXPORT0429 | `src/components/ui/SizeDot.jsx / SizeDot` | [functions/exports](functions/exports.md#export0429) |
| EXPORT0430 | `src/components/ui/SizeTag.jsx / SizeTag` | [functions/exports](functions/exports.md#export0430) |
| EXPORT0431 | `src/components/ui/Skeleton.jsx / CardGridSkeleton` | [functions/exports](functions/exports.md#export0431) |
| EXPORT0432 | `src/components/ui/Skeleton.jsx / LoadingBlock` | [functions/exports](functions/exports.md#export0432) |
| EXPORT0433 | `src/components/ui/Skeleton.jsx / SkeletonBlock` | [functions/exports](functions/exports.md#export0433) |
| EXPORT0434 | `src/components/ui/Skeleton.jsx / SkeletonChart` | [functions/exports](functions/exports.md#export0434) |
| EXPORT0435 | `src/components/ui/Skeleton.jsx / SkeletonCircle` | [functions/exports](functions/exports.md#export0435) |
| EXPORT0436 | `src/components/ui/Skeleton.jsx / SkeletonKpiRow` | [functions/exports](functions/exports.md#export0436) |
| EXPORT0437 | `src/components/ui/Skeleton.jsx / SkeletonText` | [functions/exports](functions/exports.md#export0437) |
| EXPORT0438 | `src/components/ui/Skeleton.jsx / ThreadSkeleton` | [functions/exports](functions/exports.md#export0438) |
| EXPORT0439 | `src/components/ui/Spinner.jsx / Spinner` | [functions/exports](functions/exports.md#export0439) |
| EXPORT0440 | `src/components/ui/StackPile.jsx / StackPile` | [functions/exports](functions/exports.md#export0440) |
| EXPORT0441 | `src/components/ui/StatusPill.jsx / StatusPill` | [functions/exports](functions/exports.md#export0441) |
| EXPORT0442 | `src/components/ui/Textarea.jsx / Textarea` | [functions/exports](functions/exports.md#export0442) |
| EXPORT0443 | `src/components/ui/ToggleChip.jsx / ToggleChip` | [functions/exports](functions/exports.md#export0443) |
| EXPORT0444 | `src/components/ui/formControl.js / controlClassName` | [functions/exports](functions/exports.md#export0444) |
| EXPORT0445 | `src/components/ui/index.js / AccessibleModal` | [functions/exports](functions/exports.md#export0445) |
| EXPORT0446 | `src/components/ui/index.js / Badge` | [functions/exports](functions/exports.md#export0446) |
| EXPORT0447 | `src/components/ui/index.js / BookingStatusBadge` | [functions/exports](functions/exports.md#export0447) |
| EXPORT0448 | `src/components/ui/index.js / BrandStripe` | [functions/exports](functions/exports.md#export0448) |
| EXPORT0449 | `src/components/ui/index.js / Button` | [functions/exports](functions/exports.md#export0449) |
| EXPORT0450 | `src/components/ui/index.js / Card` | [functions/exports](functions/exports.md#export0450) |
| EXPORT0451 | `src/components/ui/index.js / CardGridSkeleton` | [functions/exports](functions/exports.md#export0451) |
| EXPORT0452 | `src/components/ui/index.js / CardStripe` | [functions/exports](functions/exports.md#export0452) |
| EXPORT0453 | `src/components/ui/index.js / DayCard` | [functions/exports](functions/exports.md#export0453) |
| EXPORT0454 | `src/components/ui/index.js / EmptyState` | [functions/exports](functions/exports.md#export0454) |
| EXPORT0455 | `src/components/ui/index.js / ErrorBanner` | [functions/exports](functions/exports.md#export0455) |
| EXPORT0456 | `src/components/ui/index.js / Field` | [functions/exports](functions/exports.md#export0456) |
| EXPORT0457 | `src/components/ui/index.js / IconButton` | [functions/exports](functions/exports.md#export0457) |
| EXPORT0458 | `src/components/ui/index.js / InlineError` | [functions/exports](functions/exports.md#export0458) |
| EXPORT0459 | `src/components/ui/index.js / Input` | [functions/exports](functions/exports.md#export0459) |
| EXPORT0460 | `src/components/ui/index.js / LoadingBlock` | [functions/exports](functions/exports.md#export0460) |
| EXPORT0461 | `src/components/ui/index.js / LoadingSpinner` | [functions/exports](functions/exports.md#export0461) |
| EXPORT0462 | `src/components/ui/index.js / MenuItem` | [functions/exports](functions/exports.md#export0462) |
| EXPORT0463 | `src/components/ui/index.js / MetricBar` | [functions/exports](functions/exports.md#export0463) |
| EXPORT0464 | `src/components/ui/index.js / ModalShell` | [functions/exports](functions/exports.md#export0464) |
| EXPORT0465 | `src/components/ui/index.js / PageHeader` | [functions/exports](functions/exports.md#export0465) |
| EXPORT0466 | `src/components/ui/index.js / PageHeaderAction` | [functions/exports](functions/exports.md#export0466) |
| EXPORT0467 | `src/components/ui/index.js / PageHeaderPill` | [functions/exports](functions/exports.md#export0467) |
| EXPORT0468 | `src/components/ui/index.js / PageHeaderSearch` | [functions/exports](functions/exports.md#export0468) |
| EXPORT0469 | `src/components/ui/index.js / PageHeaderSegmented` | [functions/exports](functions/exports.md#export0469) |
| EXPORT0470 | `src/components/ui/index.js / ProfileLoading` | [functions/exports](functions/exports.md#export0470) |
| EXPORT0471 | `src/components/ui/index.js / ProfileUnavailable` | [functions/exports](functions/exports.md#export0471) |
| EXPORT0472 | `src/components/ui/index.js / SafetyAlertChip` | [functions/exports](functions/exports.md#export0472) |
| EXPORT0473 | `src/components/ui/index.js / ScribbleUnderline` | [functions/exports](functions/exports.md#export0473) |
| EXPORT0474 | `src/components/ui/index.js / SectionLabel` | [functions/exports](functions/exports.md#export0474) |
| EXPORT0475 | `src/components/ui/index.js / Select` | [functions/exports](functions/exports.md#export0475) |
| EXPORT0476 | `src/components/ui/index.js / ServiceMascot` | [functions/exports](functions/exports.md#export0476) |
| EXPORT0477 | `src/components/ui/index.js / SizeDot` | [functions/exports](functions/exports.md#export0477) |
| EXPORT0478 | `src/components/ui/index.js / SizeTag` | [functions/exports](functions/exports.md#export0478) |
| EXPORT0479 | `src/components/ui/index.js / SkeletonBlock` | [functions/exports](functions/exports.md#export0479) |
| EXPORT0480 | `src/components/ui/index.js / SkeletonChart` | [functions/exports](functions/exports.md#export0480) |
| EXPORT0481 | `src/components/ui/index.js / SkeletonCircle` | [functions/exports](functions/exports.md#export0481) |
| EXPORT0482 | `src/components/ui/index.js / SkeletonKpiRow` | [functions/exports](functions/exports.md#export0482) |
| EXPORT0483 | `src/components/ui/index.js / SkeletonText` | [functions/exports](functions/exports.md#export0483) |
| EXPORT0484 | `src/components/ui/index.js / Spinner` | [functions/exports](functions/exports.md#export0484) |
| EXPORT0485 | `src/components/ui/index.js / StackPile` | [functions/exports](functions/exports.md#export0485) |
| EXPORT0486 | `src/components/ui/index.js / StatusPill` | [functions/exports](functions/exports.md#export0486) |
| EXPORT0487 | `src/components/ui/index.js / Textarea` | [functions/exports](functions/exports.md#export0487) |
| EXPORT0488 | `src/components/ui/index.js / ThreadSkeleton` | [functions/exports](functions/exports.md#export0488) |
| EXPORT0489 | `src/components/ui/index.js / ToggleChip` | [functions/exports](functions/exports.md#export0489) |
| EXPORT0490 | `src/components/ui/index.js / resolveDayStatus` | [functions/exports](functions/exports.md#export0490) |
| EXPORT0491 | `src/components/views/DogsView.jsx / DogsView` | [functions/exports](functions/exports.md#export0491) |
| EXPORT0492 | `src/components/views/DogsView.jsx / isIncompleteDogProfile` | [functions/exports](functions/exports.md#export0492) |
| EXPORT0493 | `src/components/views/HumansView.jsx / HumansView` | [functions/exports](functions/exports.md#export0493) |
| EXPORT0494 | `src/components/views/NeedsAttentionView.jsx / NeedsAttentionContent` | [functions/exports](functions/exports.md#export0494) |
| EXPORT0495 | `src/components/views/NeedsAttentionView.jsx / NeedsAttentionView` | [functions/exports](functions/exports.md#export0495) |
| EXPORT0496 | `src/components/views/SettingsView.jsx / SettingsView` | [functions/exports](functions/exports.md#export0496) |
| EXPORT0497 | `src/components/views/TodayView.jsx / TodayView` | [functions/exports](functions/exports.md#export0497) |
| EXPORT0498 | `src/components/views/booking-workspace/BookingActionsPane.jsx / BookingActionsPane` | [functions/exports](functions/exports.md#export0498) |
| EXPORT0499 | `src/components/views/booking-workspace/BookingPane.jsx / BookingPane` | [functions/exports](functions/exports.md#export0499) |
| EXPORT0500 | `src/components/views/booking-workspace/BookingPane.jsx / DraftOffer` | [functions/exports](functions/exports.md#export0500) |
| EXPORT0501 | `src/components/views/booking-workspace/BookingPane.jsx / formatDate` | [functions/exports](functions/exports.md#export0501) |
| EXPORT0502 | `src/components/views/booking-workspace/BookingPane.jsx / parseDate` | [functions/exports](functions/exports.md#export0502) |
| EXPORT0503 | `src/components/views/booking-workspace/DogServicePicker.jsx / DogServicePicker` | [functions/exports](functions/exports.md#export0503) |
| EXPORT0504 | `src/components/views/booking-workspace/bookingComposerModel.js / availableServicesFor` | [functions/exports](functions/exports.md#export0504) |
| EXPORT0505 | `src/components/views/booking-workspace/bookingComposerModel.js / buildOfferText` | [functions/exports](functions/exports.md#export0505) |
| EXPORT0506 | `src/components/views/booking-workspace/bookingComposerModel.js / defaultServiceFor` | [functions/exports](functions/exports.md#export0506) |
| EXPORT0507 | `src/components/views/booking-workspace/bookingComposerModel.js / isDogSelectable` | [functions/exports](functions/exports.md#export0507) |
| EXPORT0508 | `src/components/views/booking-workspace/bookingComposerModel.js / joinNames` | [functions/exports](functions/exports.md#export0508) |
| EXPORT0509 | `src/components/views/booking-workspace/bookingComposerModel.js / offerSlotKey` | [functions/exports](functions/exports.md#export0509) |
| EXPORT0510 | `src/components/views/booking-workspace/bookingComposerModel.js / seatOccupancy` | [functions/exports](functions/exports.md#export0510) |
| EXPORT0511 | `src/components/views/booking-workspace/bookingComposerModel.js / toggleBookSlot` | [functions/exports](functions/exports.md#export0511) |
| EXPORT0512 | `src/components/views/booking-workspace/bookingComposerModel.js / toggleOfferSlot` | [functions/exports](functions/exports.md#export0512) |
| EXPORT0513 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / buildActiveRequestQueue` | [functions/exports](functions/exports.md#export0513) |
| EXPORT0514 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / buildBookingRequest` | [functions/exports](functions/exports.md#export0514) |
| EXPORT0515 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / formatRequestAge` | [functions/exports](functions/exports.md#export0515) |
| EXPORT0516 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / isActiveAppointmentRequest` | [functions/exports](functions/exports.md#export0516) |
| EXPORT0517 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / mergedRequestState` | [functions/exports](functions/exports.md#export0517) |
| EXPORT0518 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / requestStatus` | [functions/exports](functions/exports.md#export0518) |
| EXPORT0519 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / slotChoiceKey` | [functions/exports](functions/exports.md#export0519) |
| EXPORT0520 | `src/components/views/booking-workspace/bookingWorkspaceModel.js / toggleDraftSlot` | [functions/exports](functions/exports.md#export0520) |
| EXPORT0521 | `src/components/views/booking-workspace/slotFit.ts / describeDayAvailability` | [functions/exports](functions/exports.md#export0521) |
| EXPORT0522 | `src/components/views/booking-workspace/slotFit.ts / findNextAvailableDate` | [functions/exports](functions/exports.md#export0522) |
| EXPORT0523 | `src/components/views/booking-workspace/upcomingBookings.ts / isUpcomingBooking` | [functions/exports](functions/exports.md#export0523) |
| EXPORT0524 | `src/components/views/booking-workspace/upcomingBookings.ts / selectUpcomingBookings` | [functions/exports](functions/exports.md#export0524) |
| EXPORT0525 | `src/components/views/booking-workspace/upcomingBookings.ts / structuredRequestDates` | [functions/exports](functions/exports.md#export0525) |
| EXPORT0526 | `src/components/views/booking-workspace/useBookingComposer.js / useBookingComposer` | [functions/exports](functions/exports.md#export0526) |
| EXPORT0527 | `src/components/views/directory/AlphabetRail.jsx / AlphabetRail` | [functions/exports](functions/exports.md#export0527) |
| EXPORT0528 | `src/components/views/directory/DirectoryHeaderKey.jsx / DirectoryHeaderKey` | [functions/exports](functions/exports.md#export0528) |
| EXPORT0529 | `src/components/views/directory/DogDirectoryCard.jsx / DogDirectoryCard` | [functions/exports](functions/exports.md#export0529) |
| EXPORT0530 | `src/components/views/directory/IdentityMarker.jsx / DogSizeMark` | [functions/exports](functions/exports.md#export0530) |
| EXPORT0531 | `src/components/views/directory/IdentityMarker.jsx / HumanInitials` | [functions/exports](functions/exports.md#export0531) |
| EXPORT0532 | `src/components/views/directory/IdentityMarker.jsx / ProfileArrow` | [functions/exports](functions/exports.md#export0532) |
| EXPORT0533 | `src/components/views/directory/SafetyAlertPopover.jsx / SafetyAlertPopover` | [functions/exports](functions/exports.md#export0533) |
| EXPORT0534 | `src/components/views/humans/SignupApprovalQueue.tsx / SignupApprovalQueue` | [functions/exports](functions/exports.md#export0534) |
| EXPORT0535 | `src/components/views/humans/SignupDecline.tsx / DeclineConfirm` | [functions/exports](functions/exports.md#export0535) |
| EXPORT0536 | `src/components/views/humans/SignupDecline.tsx / DeclineOutcome` | [functions/exports](functions/exports.md#export0536) |
| EXPORT0537 | `src/components/views/humans/SignupReviewPanel.tsx / SignupReviewPanel` | [functions/exports](functions/exports.md#export0537) |
| EXPORT0538 | `src/components/views/inbox/InboxView.jsx / InboxView` | [functions/exports](functions/exports.md#export0538) |
| EXPORT0539 | `src/components/views/inbox/InitialsAvatar.jsx / InitialsAvatar` | [functions/exports](functions/exports.md#export0539) |
| EXPORT0540 | `src/components/views/inbox/MarkCompleteButton.jsx / MarkCompleteButton` | [functions/exports](functions/exports.md#export0540) |
| EXPORT0541 | `src/components/views/inbox/RiskPill.jsx / RiskPill` | [functions/exports](functions/exports.md#export0541) |
| EXPORT0542 | `src/components/views/inbox/StatusPill.jsx / StatusPill` | [functions/exports](functions/exports.md#export0542) |
| EXPORT0543 | `src/components/views/inbox/appointment/AppointmentSummary.jsx / AppointmentSummary` | [functions/exports](functions/exports.md#export0543) |
| EXPORT0544 | `src/components/views/inbox/appointment/AppointmentSummary.jsx / AppointmentSummaryLine` | [functions/exports](functions/exports.md#export0544) |
| EXPORT0545 | `src/components/views/inbox/appointment/appointmentDate.ts / appointmentDayLabel` | [functions/exports](functions/exports.md#export0545) |
| EXPORT0546 | `src/components/views/inbox/appointment/appointmentDate.ts / appointmentHeading` | [functions/exports](functions/exports.md#export0546) |
| EXPORT0547 | `src/components/views/inbox/appointment/appointmentDate.ts / appointmentOneLine` | [functions/exports](functions/exports.md#export0547) |
| EXPORT0548 | `src/components/views/inbox/appointment/appointmentDate.ts / dogServiceLine` | [functions/exports](functions/exports.md#export0548) |
| EXPORT0549 | `src/components/views/inbox/appointment/appointmentDate.ts / nextAppointment` | [functions/exports](functions/exports.md#export0549) |
| EXPORT0550 | `src/components/views/inbox/appointment/appointmentDate.ts / serviceLabel` | [functions/exports](functions/exports.md#export0550) |
| EXPORT0551 | `src/components/views/inbox/appointment/appointmentDate.ts / timeAgo` | [functions/exports](functions/exports.md#export0551) |
| EXPORT0552 | `src/components/views/inbox/appointment/appointmentEntry.ts / appointmentEntryLayout` | [functions/exports](functions/exports.md#export0552) |
| EXPORT0553 | `src/components/views/inbox/compose-new/ComposeNewModal.jsx / ComposeNewModal` | [functions/exports](functions/exports.md#export0553) |
| EXPORT0554 | `src/components/views/inbox/conversation-list/ConversationListItem.jsx / ConversationListItem` | [functions/exports](functions/exports.md#export0554) |
| EXPORT0555 | `src/components/views/inbox/conversation-list/useLongPress.js / useLongPress` | [functions/exports](functions/exports.md#export0555) |
| EXPORT0556 | `src/components/views/inbox/customer-context/CustomerContextPanel.jsx / CustomerContextPanel` | [functions/exports](functions/exports.md#export0556) |
| EXPORT0557 | `src/components/views/inbox/customer-context/DogSummaryCard.jsx / DogSummaryCard` | [functions/exports](functions/exports.md#export0557) |
| EXPORT0558 | `src/components/views/inbox/customer-context/GroomTimeline.jsx / GroomTimeline` | [functions/exports](functions/exports.md#export0558) |
| EXPORT0559 | `src/components/views/inbox/customer-context/TrustedHumansChips.jsx / TrustedHumansChips` | [functions/exports](functions/exports.md#export0559) |
| EXPORT0560 | `src/components/views/inbox/customer-context/panelText.ts / formatAddress` | [functions/exports](functions/exports.md#export0560) |
| EXPORT0561 | `src/components/views/inbox/customer-context/panelText.ts / panelSubtitle` | [functions/exports](functions/exports.md#export0561) |
| EXPORT0562 | `src/components/views/inbox/describeSendFailure.ts / describeSendFailure` | [functions/exports](functions/exports.md#export0562) |
| EXPORT0563 | `src/components/views/inbox/helpers.js / confidenceLabel` | [functions/exports](functions/exports.md#export0563) |
| EXPORT0564 | `src/components/views/inbox/helpers.js / displayName` | [functions/exports](functions/exports.md#export0564) |
| EXPORT0565 | `src/components/views/inbox/helpers.js / findOpenWindowConversation` | [functions/exports](functions/exports.md#export0565) |
| EXPORT0566 | `src/components/views/inbox/helpers.js / formatConversationalDate` | [functions/exports](functions/exports.md#export0566) |
| EXPORT0567 | `src/components/views/inbox/helpers.js / formatDayToken` | [functions/exports](functions/exports.md#export0567) |
| EXPORT0568 | `src/components/views/inbox/helpers.js / formatShortDate` | [functions/exports](functions/exports.md#export0568) |
| EXPORT0569 | `src/components/views/inbox/helpers.js / formatTime` | [functions/exports](functions/exports.md#export0569) |
| EXPORT0570 | `src/components/views/inbox/helpers.js / formatWhen` | [functions/exports](functions/exports.md#export0570) |
| EXPORT0571 | `src/components/views/inbox/helpers.js / freeRepliesFor` | [functions/exports](functions/exports.md#export0571) |
| EXPORT0572 | `src/components/views/inbox/helpers.js / inboxWindowBadge` | [functions/exports](functions/exports.md#export0572) |
| EXPORT0573 | `src/components/views/inbox/helpers.js / intentLabel` | [functions/exports](functions/exports.md#export0573) |
| EXPORT0574 | `src/components/views/inbox/helpers.js / isWindowClosingSoon` | [functions/exports](functions/exports.md#export0574) |
| EXPORT0575 | `src/components/views/inbox/helpers.js / isWindowOpen` | [functions/exports](functions/exports.md#export0575) |
| EXPORT0576 | `src/components/views/inbox/helpers.js / serviceLabel` | [functions/exports](functions/exports.md#export0576) |
| EXPORT0577 | `src/components/views/inbox/helpers.js / windowCountdown` | [functions/exports](functions/exports.md#export0577) |
| EXPORT0578 | `src/components/views/inbox/helpers.js / windowRemainingMs` | [functions/exports](functions/exports.md#export0578) |
| EXPORT0579 | `src/components/views/inbox/helpers.js / windowTimeLeft` | [functions/exports](functions/exports.md#export0579) |
| EXPORT0580 | `src/components/views/inbox/hooks/customerContextSummary.js / buildCustomerSummary` | [functions/exports](functions/exports.md#export0580) |
| EXPORT0581 | `src/components/views/inbox/hooks/customerContextSummary.js / formatBookingDate` | [functions/exports](functions/exports.md#export0581) |
| EXPORT0582 | `src/components/views/inbox/hooks/customerContextSummary.js / telLink` | [functions/exports](functions/exports.md#export0582) |
| EXPORT0583 | `src/components/views/inbox/hooks/customerContextSummary.js / waMeLink` | [functions/exports](functions/exports.md#export0583) |
| EXPORT0584 | `src/components/views/inbox/hooks/groomTimeline.ts / buildGroomTimeline` | [functions/exports](functions/exports.md#export0584) |
| EXPORT0585 | `src/components/views/inbox/hooks/groomTimeline.ts / daysBetween` | [functions/exports](functions/exports.md#export0585) |
| EXPORT0586 | `src/components/views/inbox/hooks/groomTimeline.ts / hasPastGroom` | [functions/exports](functions/exports.md#export0586) |
| EXPORT0587 | `src/components/views/inbox/hooks/groomTimeline.ts / relativeDayLabel` | [functions/exports](functions/exports.md#export0587) |
| EXPORT0588 | `src/components/views/inbox/hooks/slotCapacityPreview.js / classifyProposedBooking` | [functions/exports](functions/exports.md#export0588) |
| EXPORT0589 | `src/components/views/inbox/hooks/slotCapacityPreview.js / summariseExistingBookings` | [functions/exports](functions/exports.md#export0589) |
| EXPORT0590 | `src/components/views/inbox/hooks/useCustomerContext.js / useCustomerContext` | [functions/exports](functions/exports.md#export0590) |
| EXPORT0591 | `src/components/views/inbox/hooks/useInboxMessageSearch.js / useInboxMessageSearch` | [functions/exports](functions/exports.md#export0591) |
| EXPORT0592 | `src/components/views/inbox/hooks/useSlotCapacityPreview.js / useSlotCapacityPreview` | [functions/exports](functions/exports.md#export0592) |
| EXPORT0593 | `src/components/views/inbox/thread/BookingActionPanel.jsx / BookingActionPanel` | [functions/exports](functions/exports.md#export0593) |
| EXPORT0594 | `src/components/views/inbox/thread/BookingCapacityPreview.jsx / BookingCapacityPreview` | [functions/exports](functions/exports.md#export0594) |
| EXPORT0595 | `src/components/views/inbox/thread/BookingCreatedCard.jsx / BookingCreatedCard` | [functions/exports](functions/exports.md#export0595) |
| EXPORT0596 | `src/components/views/inbox/thread/CareReview.jsx / CareReview` | [functions/exports](functions/exports.md#export0596) |
| EXPORT0597 | `src/components/views/inbox/thread/ComposePanel.jsx / ComposePanel` | [functions/exports](functions/exports.md#export0597) |
| EXPORT0598 | `src/components/views/inbox/thread/DraftPanel.jsx / DraftPanel` | [functions/exports](functions/exports.md#export0598) |
| EXPORT0599 | `src/components/views/inbox/thread/FlowBookingCard.jsx / FlowBookingCard` | [functions/exports](functions/exports.md#export0599) |
| EXPORT0600 | `src/components/views/inbox/thread/GenerateReplyButton.jsx / GenerateReplyButton` | [functions/exports](functions/exports.md#export0600) |
| EXPORT0601 | `src/components/views/inbox/thread/InboundMediaAudio.jsx / InboundMediaAudio` | [functions/exports](functions/exports.md#export0601) |
| EXPORT0602 | `src/components/views/inbox/thread/InboundMediaImage.jsx / InboundMediaImage` | [functions/exports](functions/exports.md#export0602) |
| EXPORT0603 | `src/components/views/inbox/thread/InboundMediaLoader.jsx / InboundMediaLoader` | [functions/exports](functions/exports.md#export0603) |
| EXPORT0604 | `src/components/views/inbox/thread/InboundMediaVideo.jsx / InboundMediaVideo` | [functions/exports](functions/exports.md#export0604) |
| EXPORT0605 | `src/components/views/inbox/thread/MediaChip.jsx / MediaChip` | [functions/exports](functions/exports.md#export0605) |
| EXPORT0606 | `src/components/views/inbox/thread/MessageBubble.jsx / MessageBubble` | [functions/exports](functions/exports.md#export0606) |
| EXPORT0607 | `src/components/views/inbox/thread/NumberStoppedBanner.jsx / NumberStoppedBanner` | [functions/exports](functions/exports.md#export0607) |
| EXPORT0608 | `src/components/views/inbox/thread/NumberStoppedBanner.jsx / isThreadWhatsappStopped` | [functions/exports](functions/exports.md#export0608) |
| EXPORT0609 | `src/components/views/inbox/thread/ReactionLine.jsx / ReactionLine` | [functions/exports](functions/exports.md#export0609) |
| EXPORT0610 | `src/components/views/inbox/thread/StaffBookedNote.jsx / StaffBookedNote` | [functions/exports](functions/exports.md#export0610) |
| EXPORT0611 | `src/components/views/inbox/thread/StoredInboundMedia.jsx / StoredInboundMedia` | [functions/exports](functions/exports.md#export0611) |
| EXPORT0612 | `src/components/views/inbox/thread/StoredInboundMedia.jsx / isShowableMime` | [functions/exports](functions/exports.md#export0612) |
| EXPORT0613 | `src/components/views/inbox/thread/TemplatePicker.jsx / TemplatePicker` | [functions/exports](functions/exports.md#export0613) |
| EXPORT0614 | `src/components/views/inbox/thread/UnstoredInboundMedia.jsx / UnstoredInboundMedia` | [functions/exports](functions/exports.md#export0614) |
| EXPORT0615 | `src/components/views/inbox/thread/WhyHeldExplainer.jsx / WhyHeldExplainer` | [functions/exports](functions/exports.md#export0615) |
| EXPORT0616 | `src/components/views/inbox/thread/WhyHeldExplainer.jsx / whyHeld` | [functions/exports](functions/exports.md#export0616) |
| EXPORT0617 | `src/components/views/inbox/thread/WindowClosedBanner.jsx / WindowClosedBanner` | [functions/exports](functions/exports.md#export0617) |
| EXPORT0618 | `src/components/views/inbox/thread/careSuggestion.ts / suggestCare` | [functions/exports](functions/exports.md#export0618) |
| EXPORT0619 | `src/components/views/inbox/thread/careSuggestion.ts / suggestedDog` | [functions/exports](functions/exports.md#export0619) |
| EXPORT0620 | `src/components/views/inbox/thread/groupThreadReactions.ts / groupThreadReactions` | [functions/exports](functions/exports.md#export0620) |
| EXPORT0621 | `src/components/views/inbox/thread/mediaLoad.ts / canLoadInboundMedia` | [functions/exports](functions/exports.md#export0621) |
| EXPORT0622 | `src/components/views/inbox/thread/mediaLoad.ts / msUntilLoadOffered` | [functions/exports](functions/exports.md#export0622) |
| EXPORT0623 | `src/components/views/inbox/thread/messageContent.ts / isReminderConfirm` | [functions/exports](functions/exports.md#export0623) |
| EXPORT0624 | `src/components/views/inbox/thread/messageContent.ts / mediaPresentation` | [functions/exports](functions/exports.md#export0624) |
| EXPORT0625 | `src/components/views/inbox/thread/messageContent.ts / parseMessageContent` | [functions/exports](functions/exports.md#export0625) |
| EXPORT0626 | `src/components/views/inbox/thread/messageContent.ts / presentTemplate` | [functions/exports](functions/exports.md#export0626) |
| EXPORT0627 | `src/components/views/inbox/thread/messageContent.ts / previewMessageText` | [functions/exports](functions/exports.md#export0627) |
| EXPORT0628 | `src/components/views/inbox/thread/messageContent.ts / textForSmsRetry` | [functions/exports](functions/exports.md#export0628) |
| EXPORT0629 | `src/components/views/inbox/thread/staffBookingNotes.ts / staffBookingNoteText` | [functions/exports](functions/exports.md#export0629) |
| EXPORT0630 | `src/components/views/inbox/thread/staffBookingNotes.ts / staffBookingNotes` | [functions/exports](functions/exports.md#export0630) |
| EXPORT0631 | `src/components/views/inbox/thread/whyHeld.js / whyHeld` | [functions/exports](functions/exports.md#export0631) |
| EXPORT0632 | `src/components/views/inbox/workspace/BookingCustomerPane.jsx / BookingCustomerPane` | [functions/exports](functions/exports.md#export0632) |
| EXPORT0633 | `src/components/views/inbox/workspace/ConversationPane.jsx / ConversationPane` | [functions/exports](functions/exports.md#export0633) |
| EXPORT0634 | `src/components/views/inbox/workspace/InboxMenu.jsx / InboxMenu` | [functions/exports](functions/exports.md#export0634) |
| EXPORT0635 | `src/components/views/inbox/workspace/InboxWorkspaceController.jsx / InboxView` | [functions/exports](functions/exports.md#export0635) |
| EXPORT0636 | `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx / InboxWorkspaceShell` | [functions/exports](functions/exports.md#export0636) |
| EXPORT0637 | `src/components/views/inbox/workspace/SelectionSummary.jsx / SelectionSummary` | [functions/exports](functions/exports.md#export0637) |
| EXPORT0638 | `src/components/views/inbox/workspace/ThreadPane.jsx / ThreadPane` | [functions/exports](functions/exports.md#export0638) |
| EXPORT0639 | `src/components/views/inbox/workspace/dockedRail.ts / isRailDocked` | [functions/exports](functions/exports.md#export0639) |
| EXPORT0640 | `src/components/views/inbox/workspace/dockedRail.ts / useRailDocked` | [functions/exports](functions/exports.md#export0640) |
| EXPORT0641 | `src/components/views/inbox/workspace/inboxListGrouping.ts / conversationActivityAt` | [functions/exports](functions/exports.md#export0641) |
| EXPORT0642 | `src/components/views/inbox/workspace/inboxListGrouping.ts / dayGroupFor` | [functions/exports](functions/exports.md#export0642) |
| EXPORT0643 | `src/components/views/inbox/workspace/inboxListGrouping.ts / groupConversationsByDay` | [functions/exports](functions/exports.md#export0643) |
| EXPORT0644 | `src/components/views/inbox/workspace/inboxListGrouping.ts / previewPrefix` | [functions/exports](functions/exports.md#export0644) |
| EXPORT0645 | `src/components/views/inbox/workspace/inboxListGrouping.ts / rowTimeLabel` | [functions/exports](functions/exports.md#export0645) |
| EXPORT0646 | `src/components/views/inbox/workspace/inboxListGrouping.ts / sortByLastMessage` | [functions/exports](functions/exports.md#export0646) |
| EXPORT0647 | `src/components/views/inbox/workspace/inboxListGrouping.ts / threadDayLabel` | [functions/exports](functions/exports.md#export0647) |
| EXPORT0648 | `src/components/views/inbox/workspace/inboxListModel.ts / countInboxFilters` | [functions/exports](functions/exports.md#export0648) |
| EXPORT0649 | `src/components/views/inbox/workspace/inboxListModel.ts / countOpenModes` | [functions/exports](functions/exports.md#export0649) |
| EXPORT0650 | `src/components/views/inbox/workspace/inboxListModel.ts / filterInboxConversations` | [functions/exports](functions/exports.md#export0650) |
| EXPORT0651 | `src/components/views/inbox/workspace/inboxListModel.ts / parseInboxListFilter` | [functions/exports](functions/exports.md#export0651) |
| EXPORT0652 | `src/components/views/inbox/workspace/inboxListModel.ts / searchInboxConversations` | [functions/exports](functions/exports.md#export0652) |
| EXPORT0653 | `src/components/views/inbox/workspace/inboxListModel.ts / splitByClosed` | [functions/exports](functions/exports.md#export0653) |
| EXPORT0654 | `src/components/views/inbox/workspace/inboxListModel.ts / summariseInboxList` | [functions/exports](functions/exports.md#export0654) |
| EXPORT0655 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / appendSlotOffer` | [functions/exports](functions/exports.md#export0655) |
| EXPORT0656 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / buildDiaryDates` | [functions/exports](functions/exports.md#export0656) |
| EXPORT0657 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / formatSlotOffer` | [functions/exports](functions/exports.md#export0657) |
| EXPORT0658 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / getConversationPresentation` | [functions/exports](functions/exports.md#export0658) |
| EXPORT0659 | `src/components/views/inbox/workspace/inboxWorkspaceModel.js / getConversationRowStatus` | [functions/exports](functions/exports.md#export0659) |
| EXPORT0660 | `src/components/views/inbox/workspace/selectionModel.ts / selectedChatsLabel` | [functions/exports](functions/exports.md#export0660) |
| EXPORT0661 | `src/components/views/inbox/workspace/selectionModel.ts / selectedHeading` | [functions/exports](functions/exports.md#export0661) |
| EXPORT0662 | `src/components/views/inbox/workspace/selectionModel.ts / selectedNames` | [functions/exports](functions/exports.md#export0662) |
| EXPORT0663 | `src/components/views/inbox/workspace/selectionModel.ts / selectionActionLabel` | [functions/exports](functions/exports.md#export0663) |
| EXPORT0664 | `src/components/views/inbox/workspace/selectionModel.ts / selectionExplainer` | [functions/exports](functions/exports.md#export0664) |
| EXPORT0665 | `src/components/views/inbox/workspace/smsRetryDispatch.ts / dispatchSmsRetry` | [functions/exports](functions/exports.md#export0665) |
| EXPORT0666 | `src/components/views/inbox/workspace/smsRetryDispatch.ts / smsRetryArgs` | [functions/exports](functions/exports.md#export0666) |
| EXPORT0667 | `src/components/views/inbox/workspace/useInboxActionHandlers.ts / useInboxActionHandlers` | [functions/exports](functions/exports.md#export0667) |
| EXPORT0668 | `src/components/views/inbox/workspace/useInboxDeepLinks.ts / useInboxDeepLinks` | [functions/exports](functions/exports.md#export0668) |
| EXPORT0669 | `src/components/views/inbox/workspace/useInboxListState.ts / useInboxListState` | [functions/exports](functions/exports.md#export0669) |
| EXPORT0670 | `src/components/views/inbox/workspace/useInboxWorkspaceState.js / useInboxWorkspaceState` | [functions/exports](functions/exports.md#export0670) |
| EXPORT0671 | `src/components/views/inbox/workspace/useOutboundCompose.ts / useOutboundCompose` | [functions/exports](functions/exports.md#export0671) |
| EXPORT0672 | `src/components/views/reports/BookingHealth.jsx / BookingHealth` | [functions/exports](functions/exports.md#export0672) |
| EXPORT0673 | `src/components/views/reports/CapacityPreventedReport.jsx / CapacityPreventedReport` | [functions/exports](functions/exports.md#export0673) |
| EXPORT0674 | `src/components/views/reports/CashUpView.jsx / CashUpView` | [functions/exports](functions/exports.md#export0674) |
| EXPORT0675 | `src/components/views/reports/CollectedByMethodReport.jsx / CollectedByMethodReport` | [functions/exports](functions/exports.md#export0675) |
| EXPORT0676 | `src/components/views/reports/CustomerRanking.jsx / CustomerRanking` | [functions/exports](functions/exports.md#export0676) |
| EXPORT0677 | `src/components/views/reports/DemandPattern.jsx / DemandPattern` | [functions/exports](functions/exports.md#export0677) |
| EXPORT0678 | `src/components/views/reports/FunnelReport.jsx / FunnelReport` | [functions/exports](functions/exports.md#export0678) |
| EXPORT0679 | `src/components/views/reports/KeyInsights.jsx / KeyInsights` | [functions/exports](functions/exports.md#export0679) |
| EXPORT0680 | `src/components/views/reports/OutcomesReport.jsx / OutcomesReport` | [functions/exports](functions/exports.md#export0680) |
| EXPORT0681 | `src/components/views/reports/ReportWidgets.jsx / DetailedReportsDisclosure` | [functions/exports](functions/exports.md#export0681) |
| EXPORT0682 | `src/components/views/reports/ReportWidgets.jsx / Kpi` | [functions/exports](functions/exports.md#export0682) |
| EXPORT0683 | `src/components/views/reports/ReportWidgets.jsx / ReportsExpandAllContext` | [functions/exports](functions/exports.md#export0683) |
| EXPORT0684 | `src/components/views/reports/ReportWidgets.jsx / Section` | [functions/exports](functions/exports.md#export0684) |
| EXPORT0685 | `src/components/views/reports/ReportWidgets.jsx / Trend` | [functions/exports](functions/exports.md#export0685) |
| EXPORT0686 | `src/components/views/reports/ReportsBacklog.jsx / ReportsBacklog` | [functions/exports](functions/exports.md#export0686) |
| EXPORT0687 | `src/components/views/reports/ReportsInsightsView.jsx / ReportsInsightsView` | [functions/exports](functions/exports.md#export0687) |
| EXPORT0688 | `src/components/views/reports/ReportsLayout.jsx / ReportsLayout` | [functions/exports](functions/exports.md#export0688) |
| EXPORT0689 | `src/components/views/reports/RetentionReport.jsx / RetentionReport` | [functions/exports](functions/exports.md#export0689) |
| EXPORT0690 | `src/components/views/reports/RevenueTrend.jsx / RevenueTrend` | [functions/exports](functions/exports.md#export0690) |
| EXPORT0691 | `src/components/views/reports/ServiceMix.jsx / ServiceMix` | [functions/exports](functions/exports.md#export0691) |
| EXPORT0692 | `src/components/views/reports/ServiceValueReport.jsx / ServiceValueReport` | [functions/exports](functions/exports.md#export0692) |
| EXPORT0693 | `src/components/views/reports/SlotFillReport.jsx / SlotFillReport` | [functions/exports](functions/exports.md#export0693) |
| EXPORT0694 | `src/components/views/reports/SourceMixReport.jsx / SourceMixReport` | [functions/exports](functions/exports.md#export0694) |
| EXPORT0695 | `src/components/views/reports/WeeklyCashUp.jsx / WeeklyCashUp` | [functions/exports](functions/exports.md#export0695) |
| EXPORT0696 | `src/components/views/reports/useWeeklyCashUp.js / useWeeklyCashUp` | [functions/exports](functions/exports.md#export0696) |
| EXPORT0697 | `src/components/views/settings/AccountSettings.jsx / AccountSettings` | [functions/exports](functions/exports.md#export0697) |
| EXPORT0698 | `src/components/views/settings/AiWhatsAppSettings.jsx / AiWhatsAppSettings` | [functions/exports](functions/exports.md#export0698) |
| EXPORT0699 | `src/components/views/settings/BookingRulesSettings.jsx / BookingRulesSettings` | [functions/exports](functions/exports.md#export0699) |
| EXPORT0700 | `src/components/views/settings/BusinessSettings.jsx / BusinessSettings` | [functions/exports](functions/exports.md#export0700) |
| EXPORT0701 | `src/components/views/settings/CalendarSettings.jsx / CalendarSettings` | [functions/exports](functions/exports.md#export0701) |
| EXPORT0702 | `src/components/views/settings/CapacitySettings.jsx / CapacitySettings` | [functions/exports](functions/exports.md#export0702) |
| EXPORT0703 | `src/components/views/settings/CustomerPortalSettings.jsx / CustomerPortalSettings` | [functions/exports](functions/exports.md#export0703) |
| EXPORT0704 | `src/components/views/settings/DeviceNotifications.jsx / DeviceNotifications` | [functions/exports](functions/exports.md#export0704) |
| EXPORT0705 | `src/components/views/settings/HolidaySettings.tsx / HolidaySettings` | [functions/exports](functions/exports.md#export0705) |
| EXPORT0706 | `src/components/views/settings/HoursSettings.jsx / HoursSettings` | [functions/exports](functions/exports.md#export0706) |
| EXPORT0707 | `src/components/views/settings/NotificationSettings.jsx / NotificationSettings` | [functions/exports](functions/exports.md#export0707) |
| EXPORT0708 | `src/components/views/settings/PricingSettings.jsx / PricingSettings` | [functions/exports](functions/exports.md#export0708) |
| EXPORT0709 | `src/components/views/settings/TeamSettings.jsx / TeamSettings` | [functions/exports](functions/exports.md#export0709) |
| EXPORT0710 | `src/components/views/settings/shared.jsx / Card` | [functions/exports](functions/exports.md#export0710) |
| EXPORT0711 | `src/components/views/settings/shared.jsx / CardBody` | [functions/exports](functions/exports.md#export0711) |
| EXPORT0712 | `src/components/views/settings/shared.jsx / CardHead` | [functions/exports](functions/exports.md#export0712) |
| EXPORT0713 | `src/components/views/settings/shared.jsx / InlineField` | [functions/exports](functions/exports.md#export0713) |
| EXPORT0714 | `src/components/views/settings/shared.jsx / ReadOnlyNotice` | [functions/exports](functions/exports.md#export0714) |
| EXPORT0715 | `src/components/views/settings/shared.jsx / SaveButton` | [functions/exports](functions/exports.md#export0715) |
| EXPORT0716 | `src/components/views/settings/shared.jsx / SaveStatus` | [functions/exports](functions/exports.md#export0716) |
| EXPORT0717 | `src/components/views/settings/shared.jsx / SettingRow` | [functions/exports](functions/exports.md#export0717) |
| EXPORT0718 | `src/components/views/settings/shared.jsx / Toggle` | [functions/exports](functions/exports.md#export0718) |
| EXPORT0719 | `src/components/views/settings/shared.jsx / isValidEmail` | [functions/exports](functions/exports.md#export0719) |
| EXPORT0720 | `src/components/views/settings/shared.jsx / useAutosaveStatus` | [functions/exports](functions/exports.md#export0720) |
| EXPORT0721 | `src/components/views/today/AvailabilityModal.jsx / AvailabilityModal` | [functions/exports](functions/exports.md#export0721) |
| EXPORT0722 | `src/components/views/today/AwaitingDepositsCard.jsx / AwaitingDepositsCard` | [functions/exports](functions/exports.md#export0722) |
| EXPORT0723 | `src/components/views/today/ClosingChecklist.jsx / ClosingChecklist` | [functions/exports](functions/exports.md#export0723) |
| EXPORT0724 | `src/components/views/today/EndOfDayFacts.jsx / EndOfDayFacts` | [functions/exports](functions/exports.md#export0724) |
| EXPORT0725 | `src/components/views/today/MiniInvoiceModal.jsx / MiniInvoiceModal` | [functions/exports](functions/exports.md#export0725) |
| EXPORT0726 | `src/components/views/today/MissingSizeNotice.jsx / MissingSizeNotice` | [functions/exports](functions/exports.md#export0726) |
| EXPORT0727 | `src/components/views/today/NeedsAttentionSummary.jsx / NeedsAttentionSummary` | [functions/exports](functions/exports.md#export0727) |
| EXPORT0728 | `src/components/views/today/TodayEmptyState.jsx / TodayEmptyState` | [functions/exports](functions/exports.md#export0728) |
| EXPORT0729 | `src/components/views/today/TodayEmptyState.jsx / describeDay` | [functions/exports](functions/exports.md#export0729) |
| EXPORT0730 | `src/components/views/today/TodayHeader.jsx / TodayHeader` | [functions/exports](functions/exports.md#export0730) |
| EXPORT0731 | `src/components/views/today/UnknownStatusRecovery.jsx / UnknownStatusRecovery` | [functions/exports](functions/exports.md#export0731) |
| EXPORT0732 | `src/components/views/today/WaitlistStrip.jsx / WaitlistStrip` | [functions/exports](functions/exports.md#export0732) |
| EXPORT0733 | `src/components/views/today/dayOverview.ts / dayOverview` | [functions/exports](functions/exports.md#export0733) |
| EXPORT0734 | `src/components/views/today/parts.jsx / Chip` | [functions/exports](functions/exports.md#export0734) |
| EXPORT0735 | `src/components/views/today/parts.jsx / PaymentState` | [functions/exports](functions/exports.md#export0735) |
| EXPORT0736 | `src/components/views/today/parts.jsx / PrimaryButton` | [functions/exports](functions/exports.md#export0736) |
| EXPORT0737 | `src/components/views/today/parts.jsx / SecondaryButton` | [functions/exports](functions/exports.md#export0737) |
| EXPORT0738 | `src/components/views/today/parts.jsx / TertiaryLink` | [functions/exports](functions/exports.md#export0738) |
| EXPORT0739 | `src/components/views/today/parts.jsx / confirmationLabel` | [functions/exports](functions/exports.md#export0739) |
| EXPORT0740 | `src/components/views/today/parts.jsx / dogCountLabel` | [functions/exports](functions/exports.md#export0740) |
| EXPORT0741 | `src/components/views/today/parts.jsx / firstName` | [functions/exports](functions/exports.md#export0741) |
| EXPORT0742 | `src/components/views/today/parts.jsx / formatLondonTime` | [functions/exports](functions/exports.md#export0742) |
| EXPORT0743 | `src/components/views/today/parts.jsx / formatMoney` | [functions/exports](functions/exports.md#export0743) |
| EXPORT0744 | `src/components/views/today/parts.jsx / serviceLabel` | [functions/exports](functions/exports.md#export0744) |
| EXPORT0745 | `src/components/views/today/parts.jsx / telephoneHref` | [functions/exports](functions/exports.md#export0745) |
| EXPORT0746 | `src/components/views/today/stack/CheckoutChain.jsx / CheckoutChain` | [functions/exports](functions/exports.md#export0746) |
| EXPORT0747 | `src/components/views/today/stack/CollectedSummary.jsx / CollectedSummary` | [functions/exports](functions/exports.md#export0747) |
| EXPORT0748 | `src/components/views/today/stack/DayStack.jsx / DayStack` | [functions/exports](functions/exports.md#export0748) |
| EXPORT0749 | `src/components/views/today/stack/HouseholdCard.jsx / HouseholdCard` | [functions/exports](functions/exports.md#export0749) |
| EXPORT0750 | `src/components/views/today/stack/PriceField.jsx / PriceField` | [functions/exports](functions/exports.md#export0750) |
| EXPORT0751 | `src/components/views/today/stack/StackActions.jsx / StackActions` | [functions/exports](functions/exports.md#export0751) |
| EXPORT0752 | `src/components/views/today/stack/StackCard.jsx / DetailRow` | [functions/exports](functions/exports.md#export0752) |
| EXPORT0753 | `src/components/views/today/stack/StackCard.jsx / SafetyNote` | [functions/exports](functions/exports.md#export0753) |
| EXPORT0754 | `src/components/views/today/stack/StackCard.jsx / StackCard` | [functions/exports](functions/exports.md#export0754) |
| EXPORT0755 | `src/components/views/today/stack/StackCard.jsx / cardDogName` | [functions/exports](functions/exports.md#export0755) |
| EXPORT0756 | `src/components/views/today/stack/StackCard.jsx / cardMark` | [functions/exports](functions/exports.md#export0756) |
| EXPORT0757 | `src/components/views/today/stack/StackCard.jsx / dogSafetyFacts` | [functions/exports](functions/exports.md#export0757) |
| EXPORT0758 | `src/components/views/today/stack/StackCard.jsx / markState` | [functions/exports](functions/exports.md#export0758) |
| EXPORT0759 | `src/components/views/today/stack/StackCard.jsx / useUndeliveredNotice` | [functions/exports](functions/exports.md#export0759) |
| EXPORT0760 | `src/components/views/today/stack/householdArrivals.ts / groupArrivals` | [functions/exports](functions/exports.md#export0760) |
| EXPORT0761 | `src/components/views/today/stack/stackLayout.ts / stackLayout` | [functions/exports](functions/exports.md#export0761) |
| EXPORT0762 | `src/components/views/today/stack/terminalContext.js / SquareTerminalContext` | [functions/exports](functions/exports.md#export0762) |
| EXPORT0763 | `src/components/views/today/stack/terminalContext.js / useSquareTerminalContext` | [functions/exports](functions/exports.md#export0763) |
| EXPORT0764 | `src/components/views/today/stack/undeliveredNotice.ts / undeliveredNotice` | [functions/exports](functions/exports.md#export0764) |
| EXPORT0765 | `src/components/views/today/stack/useReducedMotion.js / useReducedMotion` | [functions/exports](functions/exports.md#export0765) |
| EXPORT0766 | `src/components/views/today/stack/useStackGeometry.js / measureLiftFrame` | [functions/exports](functions/exports.md#export0766) |
| EXPORT0767 | `src/components/views/today/stack/useStackGeometry.js / useSplitPane` | [functions/exports](functions/exports.md#export0767) |
| EXPORT0768 | `src/components/views/today/stack/useStackGeometry.js / useStripHeights` | [functions/exports](functions/exports.md#export0768) |
| EXPORT0769 | `src/components/views/today/useBookingActions.ts / useBookingActions` | [functions/exports](functions/exports.md#export0769) |
| EXPORT0770 | `src/constants/breeds.ts / getSizeForBreed` | [functions/exports](functions/exports.md#export0770) |
| EXPORT0771 | `src/constants/index.ts / bookedOrNullStatusOr` | [functions/exports](functions/exports.md#export0771) |
| EXPORT0772 | `src/constants/index.ts / createDefaultBookingRules` | [functions/exports](functions/exports.md#export0772) |
| EXPORT0773 | `src/constants/index.ts / createDefaultSalonConfig` | [functions/exports](functions/exports.md#export0773) |
| EXPORT0774 | `src/constants/index.ts / createDefaultSalonSettings` | [functions/exports](functions/exports.md#export0774) |
| EXPORT0775 | `src/constants/index.ts / depositForDogsPence` | [functions/exports](functions/exports.md#export0775) |
| EXPORT0776 | `src/constants/index.ts / getSizeForBreed` | [functions/exports](functions/exports.md#export0776) |
| EXPORT0777 | `src/constants/index.ts / getStatusDisplay` | [functions/exports](functions/exports.md#export0777) |
| EXPORT0778 | `src/constants/index.ts / isActiveBooking` | [functions/exports](functions/exports.md#export0778) |
| EXPORT0779 | `src/constants/index.ts / isNoShowReason` | [functions/exports](functions/exports.md#export0779) |
| EXPORT0780 | `src/constants/index.ts / isStackVisibleStatus` | [functions/exports](functions/exports.md#export0780) |
| EXPORT0781 | `src/constants/index.ts / isTerminalStatus` | [functions/exports](functions/exports.md#export0781) |
| EXPORT0782 | `src/constants/index.ts / keepingNullStatusOr` | [functions/exports](functions/exports.md#export0782) |
| EXPORT0783 | `src/constants/index.ts / mergeSalonSettings` | [functions/exports](functions/exports.md#export0783) |
| EXPORT0784 | `src/constants/index.ts / nextStatus` | [functions/exports](functions/exports.md#export0784) |
| EXPORT0785 | `src/constants/index.ts / occupyingStatusOr` | [functions/exports](functions/exports.md#export0785) |
| EXPORT0786 | `src/constants/salon.ts / bookedOrNullStatusOr` | [functions/exports](functions/exports.md#export0786) |
| EXPORT0787 | `src/constants/salon.ts / depositForDogsPence` | [functions/exports](functions/exports.md#export0787) |
| EXPORT0788 | `src/constants/salon.ts / getAddonPrice` | [functions/exports](functions/exports.md#export0788) |
| EXPORT0789 | `src/constants/salon.ts / getAddonsTotal` | [functions/exports](functions/exports.md#export0789) |
| EXPORT0790 | `src/constants/salon.ts / getStatusDisplay` | [functions/exports](functions/exports.md#export0790) |
| EXPORT0791 | `src/constants/salon.ts / isActiveBooking` | [functions/exports](functions/exports.md#export0791) |
| EXPORT0792 | `src/constants/salon.ts / isNoShowReason` | [functions/exports](functions/exports.md#export0792) |
| EXPORT0793 | `src/constants/salon.ts / isStackVisibleStatus` | [functions/exports](functions/exports.md#export0793) |
| EXPORT0794 | `src/constants/salon.ts / isTerminalStatus` | [functions/exports](functions/exports.md#export0794) |
| EXPORT0795 | `src/constants/salon.ts / keepingNullStatusOr` | [functions/exports](functions/exports.md#export0795) |
| EXPORT0796 | `src/constants/salon.ts / nextStatus` | [functions/exports](functions/exports.md#export0796) |
| EXPORT0797 | `src/constants/salon.ts / occupyingStatusOr` | [functions/exports](functions/exports.md#export0797) |
| EXPORT0798 | `src/constants/salon.ts / paymentMethodLabel` | [functions/exports](functions/exports.md#export0798) |
| EXPORT0799 | `src/constants/salonSettings.ts / createDefaultBookingRules` | [functions/exports](functions/exports.md#export0799) |
| EXPORT0800 | `src/constants/salonSettings.ts / createDefaultSalonConfig` | [functions/exports](functions/exports.md#export0800) |
| EXPORT0801 | `src/constants/salonSettings.ts / createDefaultSalonSettings` | [functions/exports](functions/exports.md#export0801) |
| EXPORT0802 | `src/constants/salonSettings.ts / mergeSalonSettings` | [functions/exports](functions/exports.md#export0802) |
| EXPORT0803 | `src/constants/whatsappTemplates.js / buildTemplateParams` | [functions/exports](functions/exports.md#export0803) |
| EXPORT0804 | `src/contexts/SalonContext.tsx / SalonProvider` | [functions/exports](functions/exports.md#export0804) |
| EXPORT0805 | `src/contexts/SalonContext.tsx / useSalon` | [functions/exports](functions/exports.md#export0805) |
| EXPORT0806 | `src/contexts/SalonContext.tsx / useSalonPricing` | [functions/exports](functions/exports.md#export0806) |
| EXPORT0807 | `src/contexts/ToastContext.jsx / ToastProvider` | [functions/exports](functions/exports.md#export0807) |
| EXPORT0808 | `src/contexts/ToastContext.jsx / useToast` | [functions/exports](functions/exports.md#export0808) |
| EXPORT0809 | `src/data/sampleWaitlist.ts / sampleWaitlistEntries` | [functions/exports](functions/exports.md#export0809) |
| EXPORT0810 | `src/designSystemHealth/ratchets.ts / belowFloor` | [functions/exports](functions/exports.md#export0810) |
| EXPORT0811 | `src/designSystemHealth/ratchets.ts / countColourLiterals` | [functions/exports](functions/exports.md#export0811) |
| EXPORT0812 | `src/designSystemHealth/ratchets.ts / countHandRolledDialogs` | [functions/exports](functions/exports.md#export0812) |
| EXPORT0813 | `src/designSystemHealth/ratchets.ts / countMenusAndToggles` | [functions/exports](functions/exports.md#export0813) |
| EXPORT0814 | `src/designSystemHealth/ratchets.ts / countOffScale` | [functions/exports](functions/exports.md#export0814) |
| EXPORT0815 | `src/designSystemHealth/ratchets.ts / countRawButtons` | [functions/exports](functions/exports.md#export0815) |
| EXPORT0816 | `src/designSystemHealth/ratchets.ts / countRawFormControls` | [functions/exports](functions/exports.md#export0816) |
| EXPORT0817 | `src/designSystemHealth/ratchets.ts / lowerCeilingsInSource` | [functions/exports](functions/exports.md#export0817) |
| EXPORT0818 | `src/designSystemHealth/ratchets.ts / measureColourLiterals` | [functions/exports](functions/exports.md#export0818) |
| EXPORT0819 | `src/designSystemHealth/ratchets.ts / measureHandRolledDialogs` | [functions/exports](functions/exports.md#export0819) |
| EXPORT0820 | `src/designSystemHealth/ratchets.ts / measureMenusAndToggles` | [functions/exports](functions/exports.md#export0820) |
| EXPORT0821 | `src/designSystemHealth/ratchets.ts / measureOffScale` | [functions/exports](functions/exports.md#export0821) |
| EXPORT0822 | `src/designSystemHealth/ratchets.ts / measureRawButtons` | [functions/exports](functions/exports.md#export0822) |
| EXPORT0823 | `src/designSystemHealth/ratchets.ts / measureRawFormControls` | [functions/exports](functions/exports.md#export0823) |
| EXPORT0824 | `src/designSystemHealth/ratchets.ts / measureSmallText` | [functions/exports](functions/exports.md#export0824) |
| EXPORT0825 | `src/designSystemHealth/ratchets.ts / namedSizeStragglers` | [functions/exports](functions/exports.md#export0825) |
| EXPORT0826 | `src/designSystemHealth/ratchets.ts / openingTag` | [functions/exports](functions/exports.md#export0826) |
| EXPORT0827 | `src/designSystemHealth/ratchets.ts / sourceFiles` | [functions/exports](functions/exports.md#export0827) |
| EXPORT0828 | `src/designSystemHealth/ratchets.ts / topFiles` | [functions/exports](functions/exports.md#export0828) |
| EXPORT0829 | `src/engine/awaitingReply.ts / awaitingReplyCutoff` | [functions/exports](functions/exports.md#export0829) |
| EXPORT0830 | `src/engine/awaitingReply.ts / customerWroteLast` | [functions/exports](functions/exports.md#export0830) |
| EXPORT0831 | `src/engine/awaitingReply.ts / isAwaitingReply` | [functions/exports](functions/exports.md#export0831) |
| EXPORT0832 | `src/engine/bookingConfirmation.ts / confirmationChoiceAvailable` | [functions/exports](functions/exports.md#export0832) |
| EXPORT0833 | `src/engine/bookingConfirmation.ts / confirmationOutcome` | [functions/exports](functions/exports.md#export0833) |
| EXPORT0834 | `src/engine/bookingConfirmation.ts / confirmationServiceLabel` | [functions/exports](functions/exports.md#export0834) |
| EXPORT0835 | `src/engine/bookingConfirmation.ts / preferredConfirmationService` | [functions/exports](functions/exports.md#export0835) |
| EXPORT0836 | `src/engine/bookingCreator.ts / bookedLine` | [functions/exports](functions/exports.md#export0836) |
| EXPORT0837 | `src/engine/bookingPolicy.ts / actionRefusalCopy` | [functions/exports](functions/exports.md#export0837) |
| EXPORT0838 | `src/engine/bookingPolicy.ts / countableIncidents` | [functions/exports](functions/exports.md#export0838) |
| EXPORT0839 | `src/engine/bookingPolicy.ts / depositLabel` | [functions/exports](functions/exports.md#export0839) |
| EXPORT0840 | `src/engine/bookingPolicy.ts / incidentsInRollingYear` | [functions/exports](functions/exports.md#export0840) |
| EXPORT0841 | `src/engine/bookingPolicy.ts / isDepositCheckDue` | [functions/exports](functions/exports.md#export0841) |
| EXPORT0842 | `src/engine/bookingPolicy.ts / remainingReschedulesLabel` | [functions/exports](functions/exports.md#export0842) |
| EXPORT0843 | `src/engine/bookingPolicy.ts / visitStatusView` | [functions/exports](functions/exports.md#export0843) |
| EXPORT0844 | `src/engine/bookingReceipt.ts / buildTerminalSummary` | [functions/exports](functions/exports.md#export0844) |
| EXPORT0845 | `src/engine/bookingReceipt.ts / pickHero` | [functions/exports](functions/exports.md#export0845) |
| EXPORT0846 | `src/engine/bookingReceipt.ts / receiptChangeGuidance` | [functions/exports](functions/exports.md#export0846) |
| EXPORT0847 | `src/engine/bookingReceipt.ts / restoredBooking` | [functions/exports](functions/exports.md#export0847) |
| EXPORT0848 | `src/engine/bookingReceipt.ts / terminalKind` | [functions/exports](functions/exports.md#export0848) |
| EXPORT0849 | `src/engine/bookingRecovery.ts / captureBooking` | [functions/exports](functions/exports.md#export0849) |
| EXPORT0850 | `src/engine/bookingRecovery.ts / completeBookingIds` | [functions/exports](functions/exports.md#export0850) |
| EXPORT0851 | `src/engine/bookingRecovery.ts / knownBookingRefusal` | [functions/exports](functions/exports.md#export0851) |
| EXPORT0852 | `src/engine/bookingRecovery.ts / pendingBooking` | [functions/exports](functions/exports.md#export0852) |
| EXPORT0853 | `src/engine/bookingRecovery.ts / recoverBooking` | [functions/exports](functions/exports.md#export0853) |
| EXPORT0854 | `src/engine/bookingRules.ts / buildMarkPaidPatch` | [functions/exports](functions/exports.md#export0854) |
| EXPORT0855 | `src/engine/bookingRules.ts / computeBookingPricing` | [functions/exports](functions/exports.md#export0855) |
| EXPORT0856 | `src/engine/bookingRules.ts / getAllowedServicesForSize` | [functions/exports](functions/exports.md#export0856) |
| EXPORT0857 | `src/engine/bookingRules.ts / getDogByIdOrName` | [functions/exports](functions/exports.md#export0857) |
| EXPORT0858 | `src/engine/bookingRules.ts / getHumanByIdOrName` | [functions/exports](functions/exports.md#export0858) |
| EXPORT0859 | `src/engine/bookingRules.ts / getServicePriceAmount` | [functions/exports](functions/exports.md#export0859) |
| EXPORT0860 | `src/engine/bookingRules.ts / getServicePriceLabel` | [functions/exports](functions/exports.md#export0860) |
| EXPORT0861 | `src/engine/bookingRules.ts / isCountableBooking` | [functions/exports](functions/exports.md#export0861) |
| EXPORT0862 | `src/engine/bookingRules.ts / isServiceSupportedForSize` | [functions/exports](functions/exports.md#export0862) |
| EXPORT0863 | `src/engine/bookingRules.ts / looksLikeUuid` | [functions/exports](functions/exports.md#export0863) |
| EXPORT0864 | `src/engine/bookingRules.ts / normalizeServiceForSize` | [functions/exports](functions/exports.md#export0864) |
| EXPORT0865 | `src/engine/bookingRules.ts / resolveBookingDisplay` | [functions/exports](functions/exports.md#export0865) |
| EXPORT0866 | `src/engine/bookingRules.ts / resolveServicePricePence` | [functions/exports](functions/exports.md#export0866) |
| EXPORT0867 | `src/engine/bookingRules.ts / toLocalDateStr` | [functions/exports](functions/exports.md#export0867) |
| EXPORT0868 | `src/engine/bookingRules.ts / validateDepositAmount` | [functions/exports](functions/exports.md#export0868) |
| EXPORT0869 | `src/engine/capacity.ts / canBookSlot` | [functions/exports](functions/exports.md#export0869) |
| EXPORT0870 | `src/engine/capacity.ts / computeSlotCapacities` | [functions/exports](functions/exports.md#export0870) |
| EXPORT0871 | `src/engine/capacity.ts / findGroupedSlots` | [functions/exports](functions/exports.md#export0871) |
| EXPORT0872 | `src/engine/capacity.ts / getBookableSeatCount` | [functions/exports](functions/exports.md#export0872) |
| EXPORT0873 | `src/engine/capacity.ts / getMaxSeatsForSlot` | [functions/exports](functions/exports.md#export0873) |
| EXPORT0874 | `src/engine/capacity.ts / getSeatStatesForSlot` | [functions/exports](functions/exports.md#export0874) |
| EXPORT0875 | `src/engine/capacity.ts / getSeatsNeeded` | [functions/exports](functions/exports.md#export0875) |
| EXPORT0876 | `src/engine/capacity.ts / getSeatsUsed` | [functions/exports](functions/exports.md#export0876) |
| EXPORT0877 | `src/engine/capacity.ts / getSeatsUsedMap` | [functions/exports](functions/exports.md#export0877) |
| EXPORT0878 | `src/engine/capacity.ts / hasLargeDog` | [functions/exports](functions/exports.md#export0878) |
| EXPORT0879 | `src/engine/capacity.ts / isCapacityRejection` | [functions/exports](functions/exports.md#export0879) |
| EXPORT0880 | `src/engine/capacity.ts / isEarlyCloseActive` | [functions/exports](functions/exports.md#export0880) |
| EXPORT0881 | `src/engine/capacityParityFixtures.ts / capFor` | [functions/exports](functions/exports.md#export0881) |
| EXPORT0882 | `src/engine/cashup.ts / buildWeeklyCashUp` | [functions/exports](functions/exports.md#export0882) |
| EXPORT0883 | `src/engine/changeDeadline.ts / deadlineAnchorSlot` | [functions/exports](functions/exports.md#export0883) |
| EXPORT0884 | `src/engine/closedDay.ts / bookingsNeedingRearranging` | [functions/exports](functions/exports.md#export0884) |
| EXPORT0885 | `src/engine/closedDay.ts / needsRearranging` | [functions/exports](functions/exports.md#export0885) |
| EXPORT0886 | `src/engine/closedDay.ts / rearrangeSummary` | [functions/exports](functions/exports.md#export0886) |
| EXPORT0887 | `src/engine/closures.ts / applyClosure` | [functions/exports](functions/exports.md#export0887) |
| EXPORT0888 | `src/engine/closures.ts / bookingsInClosure` | [functions/exports](functions/exports.md#export0888) |
| EXPORT0889 | `src/engine/closures.ts / buildCalendarRows` | [functions/exports](functions/exports.md#export0889) |
| EXPORT0890 | `src/engine/closures.ts / closureForSlot` | [functions/exports](functions/exports.md#export0890) |
| EXPORT0891 | `src/engine/closures.ts / closureLabel` | [functions/exports](functions/exports.md#export0891) |
| EXPORT0892 | `src/engine/closures.ts / closureRangeLabel` | [functions/exports](functions/exports.md#export0892) |
| EXPORT0893 | `src/engine/closures.ts / endTimeOptions` | [functions/exports](functions/exports.md#export0893) |
| EXPORT0894 | `src/engine/closures.ts / isSlotClosed` | [functions/exports](functions/exports.md#export0894) |
| EXPORT0895 | `src/engine/closures.ts / releaseClosure` | [functions/exports](functions/exports.md#export0895) |
| EXPORT0896 | `src/engine/closures.ts / sanitiseClosures` | [functions/exports](functions/exports.md#export0896) |
| EXPORT0897 | `src/engine/closures.ts / slotsCoveredBy` | [functions/exports](functions/exports.md#export0897) |
| EXPORT0898 | `src/engine/closures.ts / validateClosure` | [functions/exports](functions/exports.md#export0898) |
| EXPORT0899 | `src/engine/collectionNotice.ts / blocksCollectionNotice` | [functions/exports](functions/exports.md#export0899) |
| EXPORT0900 | `src/engine/collectionNotice.ts / collectionNoticeReadiness` | [functions/exports](functions/exports.md#export0900) |
| EXPORT0901 | `src/engine/collectionNotice.ts / collectionNoticeRoute` | [functions/exports](functions/exports.md#export0901) |
| EXPORT0902 | `src/engine/collectionNotice.ts / releasesHeldNotice` | [functions/exports](functions/exports.md#export0902) |
| EXPORT0903 | `src/engine/confirmFailure.ts / categoriseConfirmFailure` | [functions/exports](functions/exports.md#export0903) |
| EXPORT0904 | `src/engine/confirmFailure.ts / confirmErrorMessage` | [functions/exports](functions/exports.md#export0904) |
| EXPORT0905 | `src/engine/customerAppointments.ts / appointmentCountdown` | [functions/exports](functions/exports.md#export0905) |
| EXPORT0906 | `src/engine/customerAppointments.ts / daysBetween` | [functions/exports](functions/exports.md#export0906) |
| EXPORT0907 | `src/engine/customerAppointments.ts / isAwaited` | [functions/exports](functions/exports.md#export0907) |
| EXPORT0908 | `src/engine/customerAppointments.ts / onlineMove` | [functions/exports](functions/exports.md#export0908) |
| EXPORT0909 | `src/engine/customerAppointments.ts / recheckDelay` | [functions/exports](functions/exports.md#export0909) |
| EXPORT0910 | `src/engine/customerAppointments.ts / splitAppointments` | [functions/exports](functions/exports.md#export0910) |
| EXPORT0911 | `src/engine/customerAppointments.ts / timeSince` | [functions/exports](functions/exports.md#export0911) |
| EXPORT0912 | `src/engine/customerAppointments.ts / visitStage` | [functions/exports](functions/exports.md#export0912) |
| EXPORT0913 | `src/engine/customerName.ts / greetingName` | [functions/exports](functions/exports.md#export0913) |
| EXPORT0914 | `src/engine/customerName.ts / isPlaceholderName` | [functions/exports](functions/exports.md#export0914) |
| EXPORT0915 | `src/engine/customerName.ts / realFirstName` | [functions/exports](functions/exports.md#export0915) |
| EXPORT0916 | `src/engine/dailyBrief.ts / buildDailyBriefBoard` | [functions/exports](functions/exports.md#export0916) |
| EXPORT0917 | `src/engine/dailyBrief.ts / buildDailyBriefFeed` | [functions/exports](functions/exports.md#export0917) |
| EXPORT0918 | `src/engine/dailyBrief.ts / buildJourneyActions` | [functions/exports](functions/exports.md#export0918) |
| EXPORT0919 | `src/engine/dailyBrief.ts / buildMiniInvoicePatch` | [functions/exports](functions/exports.md#export0919) |
| EXPORT0920 | `src/engine/dailyBrief.ts / paymentVisual` | [functions/exports](functions/exports.md#export0920) |
| EXPORT0921 | `src/engine/dailyBrief.ts / requiresCareSkipConfirmation` | [functions/exports](functions/exports.md#export0921) |
| EXPORT0922 | `src/engine/dayStack.ts / adjustCheckoutAmount` | [functions/exports](functions/exports.md#export0922) |
| EXPORT0923 | `src/engine/dayStack.ts / buildCollectedRows` | [functions/exports](functions/exports.md#export0923) |
| EXPORT0924 | `src/engine/dayStack.ts / buildDayStack` | [functions/exports](functions/exports.md#export0924) |
| EXPORT0925 | `src/engine/dayStack.ts / checkoutAmount` | [functions/exports](functions/exports.md#export0925) |
| EXPORT0926 | `src/engine/dayStack.ts / checkoutAmountNote` | [functions/exports](functions/exports.md#export0926) |
| EXPORT0927 | `src/engine/dayStack.ts / checkoutChain` | [functions/exports](functions/exports.md#export0927) |
| EXPORT0928 | `src/engine/dayStack.ts / isTakeableAmount` | [functions/exports](functions/exports.md#export0928) |
| EXPORT0929 | `src/engine/dayStack.ts / money` | [functions/exports](functions/exports.md#export0929) |
| EXPORT0930 | `src/engine/dayStack.ts / nextCheckoutStep` | [functions/exports](functions/exports.md#export0930) |
| EXPORT0931 | `src/engine/dayStack.ts / ownerSurname` | [functions/exports](functions/exports.md#export0931) |
| EXPORT0932 | `src/engine/dayStack.ts / parseCheckoutAmount` | [functions/exports](functions/exports.md#export0932) |
| EXPORT0933 | `src/engine/dayStack.ts / selectCollected` | [functions/exports](functions/exports.md#export0933) |
| EXPORT0934 | `src/engine/dayStack.ts / stackConfirmation` | [functions/exports](functions/exports.md#export0934) |
| EXPORT0935 | `src/engine/denials.ts / computeDenialStats` | [functions/exports](functions/exports.md#export0935) |
| EXPORT0936 | `src/engine/denials.ts / friendlyDenialMessage` | [functions/exports](functions/exports.md#export0936) |
| EXPORT0937 | `src/engine/denials.ts / isAccountRefusal` | [functions/exports](functions/exports.md#export0937) |
| EXPORT0938 | `src/engine/denials.ts / mapDenialReason` | [functions/exports](functions/exports.md#export0938) |
| EXPORT0939 | `src/engine/depositOutcome.ts / squareDepositOutcome` | [functions/exports](functions/exports.md#export0939) |
| EXPORT0940 | `src/engine/deposits.ts / buildAwaitingDeposits` | [functions/exports](functions/exports.md#export0940) |
| EXPORT0941 | `src/engine/deposits.ts / depositDueByMs` | [functions/exports](functions/exports.md#export0941) |
| EXPORT0942 | `src/engine/deposits.ts / formatDepositDeadline` | [functions/exports](functions/exports.md#export0942) |
| EXPORT0943 | `src/engine/deposits.ts / isAwaitingDeposit` | [functions/exports](functions/exports.md#export0943) |
| EXPORT0944 | `src/engine/deposits.ts / isDepositReference` | [functions/exports](functions/exports.md#export0944) |
| EXPORT0945 | `src/engine/deposits.ts / outstandingDeposits` | [functions/exports](functions/exports.md#export0945) |
| EXPORT0946 | `src/engine/deposits.ts / partitionSlotsForHuman` | [functions/exports](functions/exports.md#export0946) |
| EXPORT0947 | `src/engine/emergencyRebooking.ts / activateDemoEmergencyClosure` | [functions/exports](functions/exports.md#export0947) |
| EXPORT0948 | `src/engine/emergencyRebooking.ts / approveDemoEmergencyNotifications` | [functions/exports](functions/exports.md#export0948) |
| EXPORT0949 | `src/engine/emergencyRebooking.ts / computeEligibleSlotsForVisit` | [functions/exports](functions/exports.md#export0949) |
| EXPORT0950 | `src/engine/emergencyRebooking.ts / demoRetryOrReconcileNotification` | [functions/exports](functions/exports.md#export0950) |
| EXPORT0951 | `src/engine/emergencyRebooking.ts / demoStaffMarkManualAssistance` | [functions/exports](functions/exports.md#export0951) |
| EXPORT0952 | `src/engine/emergencyRebooking.ts / demoStaffRebookVisit` | [functions/exports](functions/exports.md#export0952) |
| EXPORT0953 | `src/engine/emergencyRebooking.ts / demoStaffResolveVisit` | [functions/exports](functions/exports.md#export0953) |
| EXPORT0954 | `src/engine/emergencyRebooking.ts / formatDateUk` | [functions/exports](functions/exports.md#export0954) |
| EXPORT0955 | `src/engine/emergencyRebooking.ts / formatEmergencyReason` | [functions/exports](functions/exports.md#export0955) |
| EXPORT0956 | `src/engine/emergencyRebooking.ts / getDemoEmergencyClosureDashboard` | [functions/exports](functions/exports.md#export0956) |
| EXPORT0957 | `src/engine/emergencyRebooking.ts / listDemoEmergencyClosures` | [functions/exports](functions/exports.md#export0957) |
| EXPORT0958 | `src/engine/emergencyRebooking.ts / previewDemoEmergencyClosure` | [functions/exports](functions/exports.md#export0958) |
| EXPORT0959 | `src/engine/emergencyRebooking.ts / resetDemoEmergencyRebookingStore` | [functions/exports](functions/exports.md#export0959) |
| EXPORT0960 | `src/engine/emergencyRebooking.ts / resolveDemoCustomerInvitation` | [functions/exports](functions/exports.md#export0960) |
| EXPORT0961 | `src/engine/emergencyRebooking.ts / submitDemoCustomerChoice` | [functions/exports](functions/exports.md#export0961) |
| EXPORT0962 | `src/engine/estimatedTotal.ts / estimatedTotalPounds` | [functions/exports](functions/exports.md#export0962) |
| EXPORT0963 | `src/engine/expectedRefusal.ts / isExpectedRefusal` | [functions/exports](functions/exports.md#export0963) |
| EXPORT0964 | `src/engine/flowSessionSummary.ts / bookingReference` | [functions/exports](functions/exports.md#export0964) |
| EXPORT0965 | `src/engine/flowSessionSummary.ts / dropOffLabel` | [functions/exports](functions/exports.md#export0965) |
| EXPORT0966 | `src/engine/flowSessionSummary.ts / flowSummariesForThread` | [functions/exports](functions/exports.md#export0966) |
| EXPORT0967 | `src/engine/flowSessionSummary.ts / shortDateLabel` | [functions/exports](functions/exports.md#export0967) |
| EXPORT0968 | `src/engine/flowSessionSummary.ts / summariseFlowSession` | [functions/exports](functions/exports.md#export0968) |
| EXPORT0969 | `src/engine/funnel.ts / computeFunnelStats` | [functions/exports](functions/exports.md#export0969) |
| EXPORT0970 | `src/engine/funnelBlockers.ts / dateStepBlocker` | [functions/exports](functions/exports.md#export0970) |
| EXPORT0971 | `src/engine/funnelBlockers.ts / dogStepBlocker` | [functions/exports](functions/exports.md#export0971) |
| EXPORT0972 | `src/engine/funnelBlockers.ts / isSelectableDog` | [functions/exports](functions/exports.md#export0972) |
| EXPORT0973 | `src/engine/holidayNotice.ts / formatHolidayDate` | [functions/exports](functions/exports.md#export0973) |
| EXPORT0974 | `src/engine/holidayNotice.ts / holidayCopy` | [functions/exports](functions/exports.md#export0974) |
| EXPORT0975 | `src/engine/holidayNotice.ts / isHolidayDate` | [functions/exports](functions/exports.md#export0975) |
| EXPORT0976 | `src/engine/holidayNotice.ts / londonDate` | [functions/exports](functions/exports.md#export0976) |
| EXPORT0977 | `src/engine/holidayNotice.ts / scheduleHolidayNotices` | [functions/exports](functions/exports.md#export0977) |
| EXPORT0978 | `src/engine/immediateBooking.ts / allocationIsImmediate` | [functions/exports](functions/exports.md#export0978) |
| EXPORT0979 | `src/engine/immediateBooking.ts / isBeforeImmediateCutoff` | [functions/exports](functions/exports.md#export0979) |
| EXPORT0980 | `src/engine/lifecycleStamps.ts / applyLifecycleStamps` | [functions/exports](functions/exports.md#export0980) |
| EXPORT0981 | `src/engine/londonTime.ts / londonDateStr` | [functions/exports](functions/exports.md#export0981) |
| EXPORT0982 | `src/engine/londonTime.ts / londonNowParts` | [functions/exports](functions/exports.md#export0982) |
| EXPORT0983 | `src/engine/londonTime.ts / londonOffsetMs` | [functions/exports](functions/exports.md#export0983) |
| EXPORT0984 | `src/engine/londonTime.ts / londonWallClockToUtcMs` | [functions/exports](functions/exports.md#export0984) |
| EXPORT0985 | `src/engine/measurementWindow.ts / measurementWindow` | [functions/exports](functions/exports.md#export0985) |
| EXPORT0986 | `src/engine/needsAttention.ts / ageLabel` | [functions/exports](functions/exports.md#export0986) |
| EXPORT0987 | `src/engine/needsAttention.ts / attentionDetail` | [functions/exports](functions/exports.md#export0987) |
| EXPORT0988 | `src/engine/needsAttention.ts / buildNeedsAttention` | [functions/exports](functions/exports.md#export0988) |
| EXPORT0989 | `src/engine/needsAttention.ts / classifyNeedsAttention` | [functions/exports](functions/exports.md#export0989) |
| EXPORT0990 | `src/engine/needsAttention.ts / daysBetweenDateStrings` | [functions/exports](functions/exports.md#export0990) |
| EXPORT0991 | `src/engine/nextAvailableSlot.ts / findNextAvailableSlot` | [functions/exports](functions/exports.md#export0991) |
| EXPORT0992 | `src/engine/nextAvailableSlot.ts / isOnlineBookableDog` | [functions/exports](functions/exports.md#export0992) |
| EXPORT0993 | `src/engine/occupancy.ts / excludeCancelled` | [functions/exports](functions/exports.md#export0993) |
| EXPORT0994 | `src/engine/onTheWay.ts / detectOnTheWay` | [functions/exports](functions/exports.md#export0994) |
| EXPORT0995 | `src/engine/onTheWay.ts / latestOnTheWaySignal` | [functions/exports](functions/exports.md#export0995) |
| EXPORT0996 | `src/engine/pricing.ts / computeRevenue` | [functions/exports](functions/exports.md#export0996) |
| EXPORT0997 | `src/engine/rebookDraft.ts / rebookDraft` | [functions/exports](functions/exports.md#export0997) |
| EXPORT0998 | `src/engine/reminderFailure.ts / applyReminderFailures` | [functions/exports](functions/exports.md#export0998) |
| EXPORT0999 | `src/engine/reminderFailure.ts / failedReminderBookingIds` | [functions/exports](functions/exports.md#export0999) |
| EXPORT1000 | `src/engine/repeatBooking.ts / initialRepeatMode` | [functions/exports](functions/exports.md#export1000) |
| EXPORT1001 | `src/engine/repeatBooking.ts / lastVisitEntries` | [functions/exports](functions/exports.md#export1001) |
| EXPORT1002 | `src/engine/repeatBooking.ts / readRepeatEntries` | [functions/exports](functions/exports.md#export1002) |
| EXPORT1003 | `src/engine/repeatBooking.ts / repeatLandingStep` | [functions/exports](functions/exports.md#export1003) |
| EXPORT1004 | `src/engine/repeatBooking.ts / resolveRepeatSeed` | [functions/exports](functions/exports.md#export1004) |
| EXPORT1005 | `src/engine/replyConfirmation.ts / applyChatConfirmations` | [functions/exports](functions/exports.md#export1005) |
| EXPORT1006 | `src/engine/replyConfirmation.ts / detectReplyConfirmation` | [functions/exports](functions/exports.md#export1006) |
| EXPORT1007 | `src/engine/replyConfirmation.ts / hasConfirmationBlocker` | [functions/exports](functions/exports.md#export1007) |
| EXPORT1008 | `src/engine/replyConfirmation.ts / latestReplyConfirmation` | [functions/exports](functions/exports.md#export1008) |
| EXPORT1009 | `src/engine/reportsAnalytics.ts / actualGroomMinutes` | [functions/exports](functions/exports.md#export1009) |
| EXPORT1010 | `src/engine/reportsAnalytics.ts / attributionRole` | [functions/exports](functions/exports.md#export1010) |
| EXPORT1011 | `src/engine/reportsAnalytics.ts / computeCollectedByMethod` | [functions/exports](functions/exports.md#export1011) |
| EXPORT1012 | `src/engine/reportsAnalytics.ts / computeOutcomes` | [functions/exports](functions/exports.md#export1012) |
| EXPORT1013 | `src/engine/reportsAnalytics.ts / computeRetentionCandidates` | [functions/exports](functions/exports.md#export1013) |
| EXPORT1014 | `src/engine/reportsAnalytics.ts / computeServiceValue` | [functions/exports](functions/exports.md#export1014) |
| EXPORT1015 | `src/engine/reportsAnalytics.ts / computeSlotFill` | [functions/exports](functions/exports.md#export1015) |
| EXPORT1016 | `src/engine/reportsAnalytics.ts / computeSlotLevers` | [functions/exports](functions/exports.md#export1016) |
| EXPORT1017 | `src/engine/reportsAnalytics.ts / computeSourceMix` | [functions/exports](functions/exports.md#export1017) |
| EXPORT1018 | `src/engine/reportsAnalytics.ts / isLateCancellation` | [functions/exports](functions/exports.md#export1018) |
| EXPORT1019 | `src/engine/safetyOrder.ts / orderSafetyFacts` | [functions/exports](functions/exports.md#export1019) |
| EXPORT1020 | `src/engine/safetyOrder.ts / safetyLevel` | [functions/exports](functions/exports.md#export1020) |
| EXPORT1021 | `src/engine/salonBoard.ts / buildAttentionSummary` | [functions/exports](functions/exports.md#export1021) |
| EXPORT1022 | `src/engine/salonBoard.ts / buildBoardTokens` | [functions/exports](functions/exports.md#export1022) |
| EXPORT1023 | `src/engine/salonBoard.ts / buildZoneCounts` | [functions/exports](functions/exports.md#export1023) |
| EXPORT1024 | `src/engine/salonBoard.ts / reverseStatusFor` | [functions/exports](functions/exports.md#export1024) |
| EXPORT1025 | `src/engine/salonBoard.ts / tokenActions` | [functions/exports](functions/exports.md#export1025) |
| EXPORT1026 | `src/engine/salonBoard.ts / zoneForStatus` | [functions/exports](functions/exports.md#export1026) |
| EXPORT1027 | `src/engine/signupDecline.ts / declineTextBlock` | [functions/exports](functions/exports.md#export1027) |
| EXPORT1028 | `src/engine/signupDecline.ts / declineTextOutcome` | [functions/exports](functions/exports.md#export1028) |
| EXPORT1029 | `src/engine/signupDecline.ts / defaultDeclineText` | [functions/exports](functions/exports.md#export1029) |
| EXPORT1030 | `src/engine/slotGrid.ts / buildSlotGrid` | [functions/exports](functions/exports.md#export1030) |
| EXPORT1031 | `src/engine/squareTerminal.ts / applyTerminalCancelReply` | [functions/exports](functions/exports.md#export1031) |
| EXPORT1032 | `src/engine/squareTerminal.ts / applyTerminalReply` | [functions/exports](functions/exports.md#export1032) |
| EXPORT1033 | `src/engine/squareTerminal.ts / asFollowUp` | [functions/exports](functions/exports.md#export1033) |
| EXPORT1034 | `src/engine/squareTerminal.ts / canConfirmTerminalChecked` | [functions/exports](functions/exports.md#export1034) |
| EXPORT1035 | `src/engine/squareTerminal.ts / isTerminalAttemptOpen` | [functions/exports](functions/exports.md#export1035) |
| EXPORT1036 | `src/engine/squareTerminal.ts / newTerminalAttempt` | [functions/exports](functions/exports.md#export1036) |
| EXPORT1037 | `src/engine/squareTerminal.ts / readOpenTerminalAttempts` | [functions/exports](functions/exports.md#export1037) |
| EXPORT1038 | `src/engine/squareTerminal.ts / readTerminalCheck` | [functions/exports](functions/exports.md#export1038) |
| EXPORT1039 | `src/engine/squareTerminal.ts / readTerminalLookup` | [functions/exports](functions/exports.md#export1039) |
| EXPORT1040 | `src/engine/squareTerminal.ts / readTerminalReply` | [functions/exports](functions/exports.md#export1040) |
| EXPORT1041 | `src/engine/squareTerminal.ts / shouldPollTerminal` | [functions/exports](functions/exports.md#export1041) |
| EXPORT1042 | `src/engine/squareTerminal.ts / terminalHeadline` | [functions/exports](functions/exports.md#export1042) |
| EXPORT1043 | `src/engine/squareTerminal.ts / terminalRefusalText` | [functions/exports](functions/exports.md#export1043) |
| EXPORT1044 | `src/engine/squareTerminal.ts / terminalStripNote` | [functions/exports](functions/exports.md#export1044) |
| EXPORT1045 | `src/engine/squareTerminal.ts / toPence` | [functions/exports](functions/exports.md#export1045) |
| EXPORT1046 | `src/engine/today.ts / buildArrivalsBySlot` | [functions/exports](functions/exports.md#export1046) |
| EXPORT1047 | `src/engine/today.ts / buildAvailabilityView` | [functions/exports](functions/exports.md#export1047) |
| EXPORT1048 | `src/engine/today.ts / buildCollectionQueue` | [functions/exports](functions/exports.md#export1048) |
| EXPORT1049 | `src/engine/today.ts / buildDaySummary` | [functions/exports](functions/exports.md#export1049) |
| EXPORT1050 | `src/engine/today.ts / buildFutureDayFeed` | [functions/exports](functions/exports.md#export1050) |
| EXPORT1051 | `src/engine/today.ts / buildImmediateAttention` | [functions/exports](functions/exports.md#export1051) |
| EXPORT1052 | `src/engine/today.ts / buildInSalonList` | [functions/exports](functions/exports.md#export1052) |
| EXPORT1053 | `src/engine/today.ts / buildNowCounts` | [functions/exports](functions/exports.md#export1053) |
| EXPORT1054 | `src/engine/today.ts / buildPaymentsList` | [functions/exports](functions/exports.md#export1054) |
| EXPORT1055 | `src/engine/today.ts / buildSlotOpportunities` | [functions/exports](functions/exports.md#export1055) |
| EXPORT1056 | `src/engine/today.ts / buildTakingsByMethod` | [functions/exports](functions/exports.md#export1056) |
| EXPORT1057 | `src/engine/today.ts / buildTodayFeed` | [functions/exports](functions/exports.md#export1057) |
| EXPORT1058 | `src/engine/today.ts / collectionWaitMinutes` | [functions/exports](functions/exports.md#export1058) |
| EXPORT1059 | `src/engine/today.ts / countDogsPerOwner` | [functions/exports](functions/exports.md#export1059) |
| EXPORT1060 | `src/engine/today.ts / dedupeConcernSections` | [functions/exports](functions/exports.md#export1060) |
| EXPORT1061 | `src/engine/today.ts / entryOpStatus` | [functions/exports](functions/exports.md#export1061) |
| EXPORT1062 | `src/engine/today.ts / formatDuration` | [functions/exports](functions/exports.md#export1062) |
| EXPORT1063 | `src/engine/today.ts / groupFeedBySlot` | [functions/exports](functions/exports.md#export1063) |
| EXPORT1064 | `src/engine/today.ts / isGroupSettled` | [functions/exports](functions/exports.md#export1064) |
| EXPORT1065 | `src/engine/today.ts / isLateArrival` | [functions/exports](functions/exports.md#export1065) |
| EXPORT1066 | `src/engine/today.ts / isPaymentOutstanding` | [functions/exports](functions/exports.md#export1066) |
| EXPORT1067 | `src/engine/today.ts / liveFocusContext` | [functions/exports](functions/exports.md#export1067) |
| EXPORT1068 | `src/engine/today.ts / londonDateStr` | [functions/exports](functions/exports.md#export1068) |
| EXPORT1069 | `src/engine/today.ts / londonNowParts` | [functions/exports](functions/exports.md#export1069) |
| EXPORT1070 | `src/engine/today.ts / londonOffsetMs` | [functions/exports](functions/exports.md#export1070) |
| EXPORT1071 | `src/engine/today.ts / londonWallClockToUtcMs` | [functions/exports](functions/exports.md#export1071) |
| EXPORT1072 | `src/engine/today.ts / minutesOverdue` | [functions/exports](functions/exports.md#export1072) |
| EXPORT1073 | `src/engine/today.ts / minutesPastSlotStart` | [functions/exports](functions/exports.md#export1073) |
| EXPORT1074 | `src/engine/today.ts / minutesUntilSlot` | [functions/exports](functions/exports.md#export1074) |
| EXPORT1075 | `src/engine/today.ts / needsConfirmation` | [functions/exports](functions/exports.md#export1075) |
| EXPORT1076 | `src/engine/today.ts / paymentState` | [functions/exports](functions/exports.md#export1076) |
| EXPORT1077 | `src/engine/today.ts / selectDogsMissingSize` | [functions/exports](functions/exports.md#export1077) |
| EXPORT1078 | `src/engine/today.ts / selectLiveFocus` | [functions/exports](functions/exports.md#export1078) |
| EXPORT1079 | `src/engine/today.ts / splitArrivalGroups` | [functions/exports](functions/exports.md#export1079) |
| EXPORT1080 | `src/engine/today.ts / statusRank` | [functions/exports](functions/exports.md#export1080) |
| EXPORT1081 | `src/engine/today.ts / timeInSalonMinutes` | [functions/exports](functions/exports.md#export1081) |
| EXPORT1082 | `src/engine/utilisation.ts / capacityRatio` | [functions/exports](functions/exports.md#export1082) |
| EXPORT1083 | `src/engine/utilisation.ts / computeDayCapacity` | [functions/exports](functions/exports.md#export1083) |
| EXPORT1084 | `src/engine/utilisation.ts / computeFillRate` | [functions/exports](functions/exports.md#export1084) |
| EXPORT1085 | `src/engine/utilisation.ts / computeWeekCapacity` | [functions/exports](functions/exports.md#export1085) |
| EXPORT1086 | `src/engine/utilisation.ts / currentSlotIndex` | [functions/exports](functions/exports.md#export1086) |
| EXPORT1087 | `src/engine/utilisation.ts / findNextAvailable` | [functions/exports](functions/exports.md#export1087) |
| EXPORT1088 | `src/engine/utilisation.ts / slotToMinutes` | [functions/exports](functions/exports.md#export1088) |
| EXPORT1089 | `src/engine/utilisation.ts / utilisationColor` | [functions/exports](functions/exports.md#export1089) |
| EXPORT1090 | `src/engine/utilisation.ts / utilisationLabel` | [functions/exports](functions/exports.md#export1090) |
| EXPORT1091 | `src/engine/utils.ts / formatFullDate` | [functions/exports](functions/exports.md#export1091) |
| EXPORT1092 | `src/engine/utils.ts / generateTimeOptions` | [functions/exports](functions/exports.md#export1092) |
| EXPORT1093 | `src/engine/utils.ts / getDefaultOpenForDate` | [functions/exports](functions/exports.md#export1093) |
| EXPORT1094 | `src/engine/utils.ts / getDefaultPickupTime` | [functions/exports](functions/exports.md#export1094) |
| EXPORT1095 | `src/engine/utils.ts / isDateOpen` | [functions/exports](functions/exports.md#export1095) |
| EXPORT1096 | `src/engine/waitlistDisplay.ts / liveOfferLabel` | [functions/exports](functions/exports.md#export1096) |
| EXPORT1097 | `src/engine/waitlistDisplay.ts / preferenceFitsSlot` | [functions/exports](functions/exports.md#export1097) |
| EXPORT1098 | `src/engine/waitlistDisplay.ts / upcomingWaitlistDays` | [functions/exports](functions/exports.md#export1098) |
| EXPORT1099 | `src/engine/waitlistDisplay.ts / waitlistPersonId` | [functions/exports](functions/exports.md#export1099) |
| EXPORT1100 | `src/engine/waitlistDisplay.ts / waitlistPersonName` | [functions/exports](functions/exports.md#export1100) |
| EXPORT1101 | `src/engine/whatsappReenable.ts / attributeCleared` | [functions/exports](functions/exports.md#export1101) |
| EXPORT1102 | `src/engine/whatsappReenable.ts / auditReadSince` | [functions/exports](functions/exports.md#export1102) |
| EXPORT1103 | `src/engine/whatsappReenable.ts / classifyReenableError` | [functions/exports](functions/exports.md#export1103) |
| EXPORT1104 | `src/engine/whatsappReenable.ts / conversationWhatsappStop` | [functions/exports](functions/exports.md#export1104) |
| EXPORT1105 | `src/engine/whatsappReenable.ts / diffScopes` | [functions/exports](functions/exports.md#export1105) |
| EXPORT1106 | `src/engine/whatsappReenable.ts / findOurRow` | [functions/exports](functions/exports.md#export1106) |
| EXPORT1107 | `src/engine/whatsappReenable.ts / formatOptOutTime` | [functions/exports](functions/exports.md#export1107) |
| EXPORT1108 | `src/engine/whatsappReenable.ts / goneRecordsMessage` | [functions/exports](functions/exports.md#export1108) |
| EXPORT1109 | `src/engine/whatsappReenable.ts / hasScopeChanges` | [functions/exports](functions/exports.md#export1109) |
| EXPORT1110 | `src/engine/whatsappReenable.ts / isNewerStop` | [functions/exports](functions/exports.md#export1110) |
| EXPORT1111 | `src/engine/whatsappReenable.ts / isPermissionNoteLongEnough` | [functions/exports](functions/exports.md#export1111) |
| EXPORT1112 | `src/engine/whatsappReenable.ts / isSameNumber` | [functions/exports](functions/exports.md#export1112) |
| EXPORT1113 | `src/engine/whatsappReenable.ts / isScopeEmpty` | [functions/exports](functions/exports.md#export1113) |
| EXPORT1114 | `src/engine/whatsappReenable.ts / isStrictlyLater` | [functions/exports](functions/exports.md#export1114) |
| EXPORT1115 | `src/engine/whatsappReenable.ts / joinNames` | [functions/exports](functions/exports.md#export1115) |
| EXPORT1116 | `src/engine/whatsappReenable.ts / leftNumberMessage` | [functions/exports](functions/exports.md#export1116) |
| EXPORT1117 | `src/engine/whatsappReenable.ts / optOutReasonLabel` | [functions/exports](functions/exports.md#export1117) |
| EXPORT1118 | `src/engine/whatsappReenable.ts / optOutTimeLabel` | [functions/exports](functions/exports.md#export1118) |
| EXPORT1119 | `src/engine/whatsappReenable.ts / profileButtonLabel` | [functions/exports](functions/exports.md#export1119) |
| EXPORT1120 | `src/engine/whatsappReenable.ts / recordDisplayName` | [functions/exports](functions/exports.md#export1120) |
| EXPORT1121 | `src/engine/whatsappReenable.ts / scopePredatesRow` | [functions/exports](functions/exports.md#export1121) |
| EXPORT1122 | `src/engine/whatsappReenable.ts / unconfirmedRecordsMessage` | [functions/exports](functions/exports.md#export1122) |
| EXPORT1123 | `src/engine/wizardDraft.ts / bookingDraftKey` | [functions/exports](functions/exports.md#export1123) |
| EXPORT1124 | `src/engine/wizardDraft.ts / draftHasDogs` | [functions/exports](functions/exports.md#export1124) |
| EXPORT1125 | `src/engine/wizardEntry.ts / isApprovalRequired` | [functions/exports](functions/exports.md#export1125) |
| EXPORT1126 | `src/engine/wizardEntry.ts / parseRescheduleSource` | [functions/exports](functions/exports.md#export1126) |
| EXPORT1127 | `src/engine/wizardEntry.ts / readRepeatRequest` | [functions/exports](functions/exports.md#export1127) |
| EXPORT1128 | `src/engine/wizardEntry.ts / readSuggestedSlot` | [functions/exports](functions/exports.md#export1128) |
| EXPORT1129 | `src/engine/wizardSelection.ts / toggleDogSelection` | [functions/exports](functions/exports.md#export1129) |
| EXPORT1130 | `src/engine/workingHoursSince.ts / workingHoursSince` | [functions/exports](functions/exports.md#export1130) |
| EXPORT1131 | `src/hooks/customerBooking/useBookingDraftAutosave.ts / useBookingDraftAutosave` | [functions/exports](functions/exports.md#export1131) |
| EXPORT1132 | `src/hooks/customerBooking/useChangeDeadlinePreview.ts / useChangeDeadlinePreview` | [functions/exports](functions/exports.md#export1132) |
| EXPORT1133 | `src/hooks/customerBooking/useCustomerDogs.ts / useCustomerDogs` | [functions/exports](functions/exports.md#export1133) |
| EXPORT1134 | `src/hooks/customerBooking/useDepositRequirement.ts / useDepositRequirement` | [functions/exports](functions/exports.md#export1134) |
| EXPORT1135 | `src/hooks/customerBooking/usePortalPolicy.ts / usePortalPolicy` | [functions/exports](functions/exports.md#export1135) |
| EXPORT1136 | `src/hooks/customerBooking/usePreselectOnlyDog.ts / usePreselectOnlyDog` | [functions/exports](functions/exports.md#export1136) |
| EXPORT1137 | `src/hooks/customerBooking/useRepeatBooking.ts / useRepeatBooking` | [functions/exports](functions/exports.md#export1137) |
| EXPORT1138 | `src/hooks/customerBooking/useWizardTelemetry.ts / useWizardTelemetry` | [functions/exports](functions/exports.md#export1138) |
| EXPORT1139 | `src/hooks/useAutosave.ts / useAutosave` | [functions/exports](functions/exports.md#export1139) |
| EXPORT1140 | `src/hooks/useBookingActions.ts / useBookingActions` | [functions/exports](functions/exports.md#export1140) |
| EXPORT1141 | `src/hooks/useBookingDeepLink.ts / useBookingDeepLink` | [functions/exports](functions/exports.md#export1141) |
| EXPORT1142 | `src/hooks/useBookingEditState.ts / useBookingEditState` | [functions/exports](functions/exports.md#export1142) |
| EXPORT1143 | `src/hooks/useBookingSave.ts / useBookingSave` | [functions/exports](functions/exports.md#export1143) |
| EXPORT1144 | `src/hooks/useBookingSession.ts / useBookingSession` | [functions/exports](functions/exports.md#export1144) |
| EXPORT1145 | `src/hooks/useDenialsData.ts / useDenialsData` | [functions/exports](functions/exports.md#export1145) |
| EXPORT1146 | `src/hooks/useDialogViewport.js / useDialogViewport` | [functions/exports](functions/exports.md#export1146) |
| EXPORT1147 | `src/hooks/useDirectoryWarmup.ts / useDirectoryWarmup` | [functions/exports](functions/exports.md#export1147) |
| EXPORT1148 | `src/hooks/useDocumentTitle.js / useDocumentTitle` | [functions/exports](functions/exports.md#export1148) |
| EXPORT1149 | `src/hooks/useDraftPersistence.ts / useDraftPersistence` | [functions/exports](functions/exports.md#export1149) |
| EXPORT1150 | `src/hooks/useFillViewportHeight.js / useFillViewportHeight` | [functions/exports](functions/exports.md#export1150) |
| EXPORT1151 | `src/hooks/useFunnelData.ts / useFunnelData` | [functions/exports](functions/exports.md#export1151) |
| EXPORT1152 | `src/hooks/useGroomPhotos.ts / useGroomPhotos` | [functions/exports](functions/exports.md#export1152) |
| EXPORT1153 | `src/hooks/useKeyboardOpen.js / isTextEntryElement` | [functions/exports](functions/exports.md#export1153) |
| EXPORT1154 | `src/hooks/useKeyboardOpen.js / useKeyboardOpen` | [functions/exports](functions/exports.md#export1154) |
| EXPORT1155 | `src/hooks/useKeyboardShortcuts.ts / useKeyboardShortcuts` | [functions/exports](functions/exports.md#export1155) |
| EXPORT1156 | `src/hooks/useMainScrollReset.js / useMainScrollReset` | [functions/exports](functions/exports.md#export1156) |
| EXPORT1157 | `src/hooks/useMediaQuery.ts / useMediaQuery` | [functions/exports](functions/exports.md#export1157) |
| EXPORT1158 | `src/hooks/useModalState.ts / useModalState` | [functions/exports](functions/exports.md#export1158) |
| EXPORT1159 | `src/hooks/useNeedsAttention.ts / useNeedsAttention` | [functions/exports](functions/exports.md#export1159) |
| EXPORT1160 | `src/hooks/useNextOpenDayBrief.ts / fetchNextOpenDayBrief` | [functions/exports](functions/exports.md#export1160) |
| EXPORT1161 | `src/hooks/useNextOpenDayBrief.ts / resolveNextOpenDay` | [functions/exports](functions/exports.md#export1161) |
| EXPORT1162 | `src/hooks/useNextOpenDayBrief.ts / useNextOpenDayBrief` | [functions/exports](functions/exports.md#export1162) |
| EXPORT1163 | `src/hooks/useOfflineState.ts / useOfflineState` | [functions/exports](functions/exports.md#export1163) |
| EXPORT1164 | `src/hooks/useOnScreen.ts / useOnScreen` | [functions/exports](functions/exports.md#export1164) |
| EXPORT1165 | `src/hooks/useOnTheWaySignals.ts / useOnTheWaySignals` | [functions/exports](functions/exports.md#export1165) |
| EXPORT1166 | `src/hooks/useOnlineStatus.ts / useOnlineStatus` | [functions/exports](functions/exports.md#export1166) |
| EXPORT1167 | `src/hooks/useProfileRouting.ts / useProfileRouting` | [functions/exports](functions/exports.md#export1167) |
| EXPORT1168 | `src/hooks/useReplyConfirmations.ts / useReplyConfirmations` | [functions/exports](functions/exports.md#export1168) |
| EXPORT1169 | `src/hooks/useReportsData.ts / buildChartLabels` | [functions/exports](functions/exports.md#export1169) |
| EXPORT1170 | `src/hooks/useReportsData.ts / buildReportInsights` | [functions/exports](functions/exports.md#export1170) |
| EXPORT1171 | `src/hooks/useReportsData.ts / buildReportSourceFromSalon` | [functions/exports](functions/exports.md#export1171) |
| EXPORT1172 | `src/hooks/useReportsData.ts / computeReportStats` | [functions/exports](functions/exports.md#export1172) |
| EXPORT1173 | `src/hooks/useReportsData.ts / fmtLabel` | [functions/exports](functions/exports.md#export1173) |
| EXPORT1174 | `src/hooks/useReportsData.ts / fmtSlot` | [functions/exports](functions/exports.md#export1174) |
| EXPORT1175 | `src/hooks/useReportsData.ts / useReportsData` | [functions/exports](functions/exports.md#export1175) |
| EXPORT1176 | `src/hooks/useRetentionData.ts / useRetentionData` | [functions/exports](functions/exports.md#export1176) |
| EXPORT1177 | `src/hooks/useSlotAvailability.ts / useSlotAvailability` | [functions/exports](functions/exports.md#export1177) |
| EXPORT1178 | `src/hooks/useSlotDragAndDrop.ts / useSlotDragAndDrop` | [functions/exports](functions/exports.md#export1178) |
| EXPORT1179 | `src/hooks/useStaffAppData.ts / useStaffAppData` | [functions/exports](functions/exports.md#export1179) |
| EXPORT1180 | `src/hooks/useStaffPush.ts / useStaffPush` | [functions/exports](functions/exports.md#export1180) |
| EXPORT1181 | `src/hooks/useStaffRescheduleNotice.ts / notifyStaffReschedule` | [functions/exports](functions/exports.md#export1181) |
| EXPORT1182 | `src/hooks/useStaffRescheduleNotice.ts / useStaffRescheduleNotice` | [functions/exports](functions/exports.md#export1182) |
| EXPORT1183 | `src/hooks/useStaffRescheduleReviewQueue.ts / saveStaffRescheduleReview` | [functions/exports](functions/exports.md#export1183) |
| EXPORT1184 | `src/hooks/useStaffRescheduleReviewQueue.ts / staffRescheduleNotificationsEnabled` | [functions/exports](functions/exports.md#export1184) |
| EXPORT1185 | `src/hooks/useStaffRescheduleReviewQueue.ts / useStaffRescheduleReviewQueue` | [functions/exports](functions/exports.md#export1185) |
| EXPORT1186 | `src/hooks/useStaffSearch.ts / useStaffRecents` | [functions/exports](functions/exports.md#export1186) |
| EXPORT1187 | `src/hooks/useStaffSearch.ts / useStaffSearch` | [functions/exports](functions/exports.md#export1187) |
| EXPORT1188 | `src/hooks/useUnpaidFortnight.ts / addDaysStr` | [functions/exports](functions/exports.md#export1188) |
| EXPORT1189 | `src/hooks/useUnpaidFortnight.ts / fetchUnpaidFortnightCount` | [functions/exports](functions/exports.md#export1189) |
| EXPORT1190 | `src/hooks/useUnpaidFortnight.ts / useUnpaidFortnight` | [functions/exports](functions/exports.md#export1190) |
| EXPORT1191 | `src/hooks/useVisualViewportFrame.js / shouldPinToVisualViewport` | [functions/exports](functions/exports.md#export1191) |
| EXPORT1192 | `src/hooks/useVisualViewportFrame.js / useVisualViewportFrame` | [functions/exports](functions/exports.md#export1192) |
| EXPORT1193 | `src/hooks/useWaitlistCandidates.ts / buildWaitlistCandidates` | [functions/exports](functions/exports.md#export1193) |
| EXPORT1194 | `src/hooks/useWaitlistCandidates.ts / useWaitlistCandidates` | [functions/exports](functions/exports.md#export1194) |
| EXPORT1195 | `src/hooks/useWeekNav.ts / mondayIndexedDayOfWeek` | [functions/exports](functions/exports.md#export1195) |
| EXPORT1196 | `src/hooks/useWeekNav.ts / useWeekNav` | [functions/exports](functions/exports.md#export1196) |
| EXPORT1197 | `src/hooks/viewportSettle.js / scheduleSettled` | [functions/exports](functions/exports.md#export1197) |
| EXPORT1198 | `src/hooks/waitlistIntents.ts / announceFreedSpace` | [functions/exports](functions/exports.md#export1198) |
| EXPORT1199 | `src/hooks/waitlistIntents.ts / consumeDiaryWaitlistRequest` | [functions/exports](functions/exports.md#export1199) |
| EXPORT1200 | `src/hooks/waitlistIntents.ts / onFreedSpace` | [functions/exports](functions/exports.md#export1200) |
| EXPORT1201 | `src/hooks/waitlistIntents.ts / requestDiaryWaitlist` | [functions/exports](functions/exports.md#export1201) |
| EXPORT1202 | `src/lib/analytics.ts / buildPostHogConfig` | [functions/exports](functions/exports.md#export1202) |
| EXPORT1203 | `src/lib/analytics.ts / isAnalyticsEnabled` | [functions/exports](functions/exports.md#export1203) |
| EXPORT1204 | `src/lib/analytics.ts / mirrorIfLogged` | [functions/exports](functions/exports.md#export1204) |
| EXPORT1205 | `src/lib/analytics.ts / resetAnalyticsForTests` | [functions/exports](functions/exports.md#export1205) |
| EXPORT1206 | `src/lib/analytics.ts / scrubEvent` | [functions/exports](functions/exports.md#export1206) |
| EXPORT1207 | `src/lib/analytics.ts / scrubUrl` | [functions/exports](functions/exports.md#export1207) |
| EXPORT1208 | `src/lib/analytics.ts / trackFunnelStep` | [functions/exports](functions/exports.md#export1208) |
| EXPORT1209 | `src/lib/appInboxFlag.ts / isAppInboxEnabled` | [functions/exports](functions/exports.md#export1209) |
| EXPORT1210 | `src/lib/bookingEventFormat.js / eventSentence` | [functions/exports](functions/exports.md#export1210) |
| EXPORT1211 | `src/lib/bookingEventFormat.js / formatRelative` | [functions/exports](functions/exports.md#export1211) |
| EXPORT1212 | `src/lib/buildFreshness.ts / fetchDeployedBuildId` | [functions/exports](functions/exports.md#export1212) |
| EXPORT1213 | `src/lib/buildFreshness.ts / installBuildFreshnessCheck` | [functions/exports](functions/exports.md#export1213) |
| EXPORT1214 | `src/lib/buildFreshness.ts / isLegacyScope` | [functions/exports](functions/exports.md#export1214) |
| EXPORT1215 | `src/lib/buildFreshness.ts / removeLegacyServiceWorkers` | [functions/exports](functions/exports.md#export1215) |
| EXPORT1216 | `src/lib/buildFreshness.ts / shouldReloadForBuild` | [functions/exports](functions/exports.md#export1216) |
| EXPORT1217 | `src/lib/chunkReload.js / handleStaleChunkError` | [functions/exports](functions/exports.md#export1217) |
| EXPORT1218 | `src/lib/chunkReload.js / installChunkReloadHandler` | [functions/exports](functions/exports.md#export1218) |
| EXPORT1219 | `src/lib/chunkReload.js / isChunkReloadPending` | [functions/exports](functions/exports.md#export1219) |
| EXPORT1220 | `src/lib/chunkReload.js / isLazyImportShadow` | [functions/exports](functions/exports.md#export1220) |
| EXPORT1221 | `src/lib/chunkReload.js / isStaleChunkError` | [functions/exports](functions/exports.md#export1221) |
| EXPORT1222 | `src/lib/chunkReload.js / reloadFreshDocument` | [functions/exports](functions/exports.md#export1222) |
| EXPORT1223 | `src/lib/chunkReload.js / resetChunkReloadForTests` | [functions/exports](functions/exports.md#export1223) |
| EXPORT1224 | `src/lib/chunkReload.js / staleChunkReloadAllowed` | [functions/exports](functions/exports.md#export1224) |
| EXPORT1225 | `src/lib/dogPhoto.ts / friendlyDogPhotoError` | [functions/exports](functions/exports.md#export1225) |
| EXPORT1226 | `src/lib/dogPhoto.ts / prepareDogPhoto` | [functions/exports](functions/exports.md#export1226) |
| EXPORT1227 | `src/lib/dogPhoto.ts / targetSize` | [functions/exports](functions/exports.md#export1227) |
| EXPORT1228 | `src/lib/dogPhotoName.ts / newDogPhotoObjectName` | [functions/exports](functions/exports.md#export1228) |
| EXPORT1229 | `src/lib/dogPhotoName.ts / randomUuid` | [functions/exports](functions/exports.md#export1229) |
| EXPORT1230 | `src/lib/emergencyRebookingFlag.ts / isEmergencyRebookingEnabled` | [functions/exports](functions/exports.md#export1230) |
| EXPORT1231 | `src/lib/formatSlotTime.js / formatSlotTime` | [functions/exports](functions/exports.md#export1231) |
| EXPORT1232 | `src/lib/funnelSession.ts / claimFunnelBlocker` | [functions/exports](functions/exports.md#export1232) |
| EXPORT1233 | `src/lib/funnelSession.ts / claimFunnelStep` | [functions/exports](functions/exports.md#export1233) |
| EXPORT1234 | `src/lib/funnelSession.ts / clearFunnelSession` | [functions/exports](functions/exports.md#export1234) |
| EXPORT1235 | `src/lib/funnelSession.ts / getOrCreateFunnelSession` | [functions/exports](functions/exports.md#export1235) |
| EXPORT1236 | `src/lib/iosFocusZoom.js / isIOS` | [functions/exports](functions/exports.md#export1236) |
| EXPORT1237 | `src/lib/iosFocusZoom.js / suppressIOSFocusZoom` | [functions/exports](functions/exports.md#export1237) |
| EXPORT1238 | `src/lib/logger.ts / logger.error` | [functions/exports](functions/exports.md#export1238) |
| EXPORT1239 | `src/lib/logger.ts / logger.info` | [functions/exports](functions/exports.md#export1239) |
| EXPORT1240 | `src/lib/logger.ts / logger.warn` | [functions/exports](functions/exports.md#export1240) |
| EXPORT1241 | `src/lib/push/urlBase64.ts / urlBase64ToUint8Array` | [functions/exports](functions/exports.md#export1241) |
| EXPORT1242 | `src/lib/randomUuid.ts / randomUuid` | [functions/exports](functions/exports.md#export1242) |
| EXPORT1243 | `src/lib/readMeasurementPages.ts / readMeasurementPages` | [functions/exports](functions/exports.md#export1243) |
| EXPORT1244 | `src/lib/reminders/templates.js / buildWhatsAppReminderParams` | [functions/exports](functions/exports.md#export1244) |
| EXPORT1245 | `src/lib/reminders/templates.js / formatDateShort` | [functions/exports](functions/exports.md#export1245) |
| EXPORT1246 | `src/lib/reminders/templates.js / formatDateWhen` | [functions/exports](functions/exports.md#export1246) |
| EXPORT1247 | `src/lib/reminders/templates.js / formatTime` | [functions/exports](functions/exports.md#export1247) |
| EXPORT1248 | `src/lib/reminders/templates.js / getReminderTemplate` | [functions/exports](functions/exports.md#export1248) |
| EXPORT1249 | `src/lib/reminders/templates.js / joinNames` | [functions/exports](functions/exports.md#export1249) |
| EXPORT1250 | `src/lib/reminders/templates.js / renderEmailReminder` | [functions/exports](functions/exports.md#export1250) |
| EXPORT1251 | `src/lib/reminders/templates.js / renderSmsCollectionNotice` | [functions/exports](functions/exports.md#export1251) |
| EXPORT1252 | `src/lib/reminders/templates.js / renderSmsReminder` | [functions/exports](functions/exports.md#export1252) |
| EXPORT1253 | `src/lib/reminders/templates.js / renderWhatsAppReminderPreview` | [functions/exports](functions/exports.md#export1253) |
| EXPORT1254 | `src/lib/sentry.js / captureException` | [functions/exports](functions/exports.md#export1254) |
| EXPORT1255 | `src/lib/sentry.js / initSentry` | [functions/exports](functions/exports.md#export1255) |
| EXPORT1256 | `src/lib/sentry.js / registerChunkReloadNoiseFilter` | [functions/exports](functions/exports.md#export1256) |
| EXPORT1257 | `src/lib/sentry.js / sentryBeforeSend` | [functions/exports](functions/exports.md#export1257) |
| EXPORT1258 | `src/lib/sentry.js / tagMount` | [functions/exports](functions/exports.md#export1258) |
| EXPORT1259 | `src/lib/sms/segments.js / isGsm7Char` | [functions/exports](functions/exports.md#export1259) |
| EXPORT1260 | `src/lib/sms/segments.js / smsSegmentInfo` | [functions/exports](functions/exports.md#export1260) |
| EXPORT1261 | `src/lib/storage.ts / safeGet` | [functions/exports](functions/exports.md#export1261) |
| EXPORT1262 | `src/lib/storage.ts / safeRemove` | [functions/exports](functions/exports.md#export1262) |
| EXPORT1263 | `src/lib/storage.ts / safeSet` | [functions/exports](functions/exports.md#export1263) |
| EXPORT1264 | `src/lib/turnstile.ts / getTurnstileErrorMessage` | [functions/exports](functions/exports.md#export1264) |
| EXPORT1265 | `src/lib/turnstile.ts / isCaptchaRejection` | [functions/exports](functions/exports.md#export1265) |
| EXPORT1266 | `src/lib/turnstile.ts / resolveTurnstileConfig` | [functions/exports](functions/exports.md#export1266) |
| EXPORT1267 | `src/lib/whatsapp/unansweredRequest.ts / isRequestText` | [functions/exports](functions/exports.md#export1267) |
| EXPORT1268 | `src/lib/whatsapp/unansweredRequest.ts / unansweredRequestSince` | [functions/exports](functions/exports.md#export1268) |
| EXPORT1269 | `src/routing/documentTitle.ts / documentTitleFor` | [functions/exports](functions/exports.md#export1269) |
| EXPORT1270 | `src/routing/documentTitle.ts / normaliseTitlePath` | [functions/exports](functions/exports.md#export1270) |
| EXPORT1271 | `src/routing/entrypoints.ts / resolveLegacyRedirect` | [functions/exports](functions/exports.md#export1271) |
| EXPORT1272 | `src/routing/entrypoints.ts / resolveMount` | [functions/exports](functions/exports.md#export1272) |
| EXPORT1273 | `src/routing/todayLanding.ts / landsOnToday` | [functions/exports](functions/exports.md#export1273) |
| EXPORT1274 | `src/supabase/appInbox.ts / appThreadId` | [functions/exports](functions/exports.md#export1274) |
| EXPORT1275 | `src/supabase/appInbox.ts / applyUnifiedInbox` | [functions/exports](functions/exports.md#export1275) |
| EXPORT1276 | `src/supabase/appInbox.ts / channelMarkerLabel` | [functions/exports](functions/exports.md#export1276) |
| EXPORT1277 | `src/supabase/appInbox.ts / isAppThreadId` | [functions/exports](functions/exports.md#export1277) |
| EXPORT1278 | `src/supabase/appInbox.ts / parseAppThreadId` | [functions/exports](functions/exports.md#export1278) |
| EXPORT1279 | `src/supabase/appInbox.ts / plainAppSendError` | [functions/exports](functions/exports.md#export1279) |
| EXPORT1280 | `src/supabase/appInbox.ts / replyChannelForMessages` | [functions/exports](functions/exports.md#export1280) |
| EXPORT1281 | `src/supabase/appInbox.ts / sendAppReplyWithClient` | [functions/exports](functions/exports.md#export1281) |
| EXPORT1282 | `src/supabase/appInbox.ts / toInboxMessage` | [functions/exports](functions/exports.md#export1282) |
| EXPORT1283 | `src/supabase/bookingVisitReceipt.ts / assertCreditAllocation` | [functions/exports](functions/exports.md#export1283) |
| EXPORT1284 | `src/supabase/bookingVisitReceipt.ts / decodeCustomerCreditRefundReceipt` | [functions/exports](functions/exports.md#export1284) |
| EXPORT1285 | `src/supabase/bookingVisitReceipt.ts / decodeCustomerVisitReceipt` | [functions/exports](functions/exports.md#export1285) |
| EXPORT1286 | `src/supabase/bootPrefetch.js / _resetBootPrefetchForTests` | [functions/exports](functions/exports.md#export1286) |
| EXPORT1287 | `src/supabase/bootPrefetch.js / computeBootWeekRange` | [functions/exports](functions/exports.md#export1287) |
| EXPORT1288 | `src/supabase/bootPrefetch.js / primeBootPrefetch` | [functions/exports](functions/exports.md#export1288) |
| EXPORT1289 | `src/supabase/bootPrefetch.js / takeBootPrefetch` | [functions/exports](functions/exports.md#export1289) |
| EXPORT1290 | `src/supabase/customerBookingRules.ts / changeAppointmentCopy` | [functions/exports](functions/exports.md#export1290) |
| EXPORT1291 | `src/supabase/customerBookingRules.ts / parseChangeDeadlinePreview` | [functions/exports](functions/exports.md#export1291) |
| EXPORT1292 | `src/supabase/customerBookingRules.ts / parseCustomerBookingHorizonDays` | [functions/exports](functions/exports.md#export1292) |
| EXPORT1293 | `src/supabase/customerBookingRules.ts / parseCustomerPortalPolicy` | [functions/exports](functions/exports.md#export1293) |
| EXPORT1294 | `src/supabase/customerBookingRules.ts / resolveChangeDeadlinePreview` | [functions/exports](functions/exports.md#export1294) |
| EXPORT1295 | `src/supabase/customerBookingRules.ts / resolveCustomerBookingHorizonDays` | [functions/exports](functions/exports.md#export1295) |
| EXPORT1296 | `src/supabase/customerBookingRules.ts / resolveCustomerPortalPolicy` | [functions/exports](functions/exports.md#export1296) |
| EXPORT1297 | `src/supabase/customerClient.ts / customerReadyFor` | [functions/exports](functions/exports.md#export1297) |
| EXPORT1298 | `src/supabase/customerReadError.ts / customerReadError` | [functions/exports](functions/exports.md#export1298) |
| EXPORT1299 | `src/supabase/customerSession.ts / createCustomerSession` | [functions/exports](functions/exports.md#export1299) |
| EXPORT1300 | `src/supabase/devConnection.ts / devConnectedProjectRef` | [functions/exports](functions/exports.md#export1300) |
| EXPORT1301 | `src/supabase/holidays.ts / loadHolidays` | [functions/exports](functions/exports.md#export1301) |
| EXPORT1302 | `src/supabase/holidays.ts / saveHoliday` | [functions/exports](functions/exports.md#export1302) |
| EXPORT1303 | `src/supabase/hooks/calendarFeedActions.ts / createCalendarFeedActions` | [functions/exports](functions/exports.md#export1303) |
| EXPORT1304 | `src/supabase/hooks/dogs/helpers.ts / buildDirectoryDogEntry` | [functions/exports](functions/exports.md#export1304) |
| EXPORT1305 | `src/supabase/hooks/dogs/useDogLookups.ts / useDogLookups` | [functions/exports](functions/exports.md#export1305) |
| EXPORT1306 | `src/supabase/hooks/dogs/useDogMutations.ts / useDogMutations` | [functions/exports](functions/exports.md#export1306) |
| EXPORT1307 | `src/supabase/hooks/dogs/useDogsDirectory.ts / useDogsDirectory` | [functions/exports](functions/exports.md#export1307) |
| EXPORT1308 | `src/supabase/hooks/e2eFixtureCounts.ts / e2eFixtureCount` | [functions/exports](functions/exports.md#export1308) |
| EXPORT1309 | `src/supabase/hooks/groupRemindersByCustomer.ts / groupRemindersByCustomer` | [functions/exports](functions/exports.md#export1309) |
| EXPORT1310 | `src/supabase/hooks/humans/helpers.ts / buildHumanMapEntry` | [functions/exports](functions/exports.md#export1310) |
| EXPORT1311 | `src/supabase/hooks/humans/helpers.ts / fullNameFromRow` | [functions/exports](functions/exports.md#export1311) |
| EXPORT1312 | `src/supabase/hooks/humans/helpers.ts / humanEntryToRow` | [functions/exports](functions/exports.md#export1312) |
| EXPORT1313 | `src/supabase/hooks/humans/helpers.ts / isRawHumanCacheRow` | [functions/exports](functions/exports.md#export1313) |
| EXPORT1314 | `src/supabase/hooks/humans/helpers.ts / whatsappOptOutFromRow` | [functions/exports](functions/exports.md#export1314) |
| EXPORT1315 | `src/supabase/hooks/humans/phoneTaken.ts / isHumanPhoneTakenError` | [functions/exports](functions/exports.md#export1315) |
| EXPORT1316 | `src/supabase/hooks/humans/phoneTaken.ts / isPhoneUniqueViolation` | [functions/exports](functions/exports.md#export1316) |
| EXPORT1317 | `src/supabase/hooks/humans/useHumanLifecycle.ts / useHumanLifecycle` | [functions/exports](functions/exports.md#export1317) |
| EXPORT1318 | `src/supabase/hooks/humans/useHumanLookups.ts / useHumanLookups` | [functions/exports](functions/exports.md#export1318) |
| EXPORT1319 | `src/supabase/hooks/humans/useHumanMutations.ts / useHumanMutations` | [functions/exports](functions/exports.md#export1319) |
| EXPORT1320 | `src/supabase/hooks/humans/useHumansData.ts / useHumansData` | [functions/exports](functions/exports.md#export1320) |
| EXPORT1321 | `src/supabase/hooks/humans/useHumansSearch.ts / useHumansSearch` | [functions/exports](functions/exports.md#export1321) |
| EXPORT1322 | `src/supabase/hooks/humans/useSignupApprovalQueue.ts / useSignupApprovalQueue` | [functions/exports](functions/exports.md#export1322) |
| EXPORT1323 | `src/supabase/hooks/humans/useSignupDecline.ts / useSignupDecline` | [functions/exports](functions/exports.md#export1323) |
| EXPORT1324 | `src/supabase/hooks/humans/useSignupReview.ts / useSignupReview` | [functions/exports](functions/exports.md#export1324) |
| EXPORT1325 | `src/supabase/hooks/humans/useTrustedContacts.ts / fetchTrustedContactsForHuman` | [functions/exports](functions/exports.md#export1325) |
| EXPORT1326 | `src/supabase/hooks/humans/useTrustedContacts.ts / fetchTrustedOwnerIdsForHuman` | [functions/exports](functions/exports.md#export1326) |
| EXPORT1327 | `src/supabase/hooks/humans/useTrustedContacts.ts / useTrustedContacts` | [functions/exports](functions/exports.md#export1327) |
| EXPORT1328 | `src/supabase/hooks/inbox/helpers.ts / invokeWithSessionRetry` | [functions/exports](functions/exports.md#export1328) |
| EXPORT1329 | `src/supabase/hooks/inbox/helpers.ts / parseSupabaseFunctionError` | [functions/exports](functions/exports.md#export1329) |
| EXPORT1330 | `src/supabase/hooks/inbox/inboxFetchers.ts / fetchConversationDetail` | [functions/exports](functions/exports.md#export1330) |
| EXPORT1331 | `src/supabase/hooks/inbox/inboxFetchers.ts / fetchConversationsList` | [functions/exports](functions/exports.md#export1331) |
| EXPORT1332 | `src/supabase/hooks/inbox/inboxListHelpers.ts / filterAttachedActions` | [functions/exports](functions/exports.md#export1332) |
| EXPORT1333 | `src/supabase/hooks/inbox/inboxListHelpers.ts / getSelectedConversationForSend` | [functions/exports](functions/exports.md#export1333) |
| EXPORT1334 | `src/supabase/hooks/inbox/inboxListHelpers.ts / latestMessagesChronological` | [functions/exports](functions/exports.md#export1334) |
| EXPORT1335 | `src/supabase/hooks/inbox/inboxListHelpers.ts / mergeFailedMessageFlags` | [functions/exports](functions/exports.md#export1335) |
| EXPORT1336 | `src/supabase/hooks/inbox/useAIModeControls.ts / useAIModeControls` | [functions/exports](functions/exports.md#export1336) |
| EXPORT1337 | `src/supabase/hooks/inbox/useBookingActionDecisions.ts / useBookingActionDecisions` | [functions/exports](functions/exports.md#export1337) |
| EXPORT1338 | `src/supabase/hooks/inbox/useConversationLifecycle.ts / useConversationLifecycle` | [functions/exports](functions/exports.md#export1338) |
| EXPORT1339 | `src/supabase/hooks/inbox/useConversationNotes.ts / useConversationNotes` | [functions/exports](functions/exports.md#export1339) |
| EXPORT1340 | `src/supabase/hooks/inbox/useDraftActions.ts / useDraftActions` | [functions/exports](functions/exports.md#export1340) |
| EXPORT1341 | `src/supabase/hooks/inbox/useOutboundSender.ts / useOutboundSender` | [functions/exports](functions/exports.md#export1341) |
| EXPORT1342 | `src/supabase/hooks/signedStorageUrl.ts / createSignedUrlHook` | [functions/exports](functions/exports.md#export1342) |
| EXPORT1343 | `src/supabase/hooks/staffInboxNotes.ts / saveInboxNotes` | [functions/exports](functions/exports.md#export1343) |
| EXPORT1344 | `src/supabase/hooks/useAgentFailures.ts / shapeAgentFailures` | [functions/exports](functions/exports.md#export1344) |
| EXPORT1345 | `src/supabase/hooks/useAgentFailures.ts / useAgentFailures` | [functions/exports](functions/exports.md#export1345) |
| EXPORT1346 | `src/supabase/hooks/useAppInboxOverlay.ts / staffReplyNote` | [functions/exports](functions/exports.md#export1346) |
| EXPORT1347 | `src/supabase/hooks/useAppInboxOverlay.ts / useAppInboxOverlay` | [functions/exports](functions/exports.md#export1347) |
| EXPORT1348 | `src/supabase/hooks/useAuth.ts / useAuth` | [functions/exports](functions/exports.md#export1348) |
| EXPORT1349 | `src/supabase/hooks/useAwaitingReply.ts / useAwaitingReply` | [functions/exports](functions/exports.md#export1349) |
| EXPORT1350 | `src/supabase/hooks/useBookingConfirmation.ts / useBookingConfirmation` | [functions/exports](functions/exports.md#export1350) |
| EXPORT1351 | `src/supabase/hooks/useBookingConfirmation.ts / useConfirmationContact` | [functions/exports](functions/exports.md#export1351) |
| EXPORT1352 | `src/supabase/hooks/useBookingEvents.ts / useBookingEvents` | [functions/exports](functions/exports.md#export1352) |
| EXPORT1353 | `src/supabase/hooks/useBookingPaymentHistory.ts / useBookingPaymentHistory` | [functions/exports](functions/exports.md#export1353) |
| EXPORT1354 | `src/supabase/hooks/useBookingPolicyRuntime.ts / useBookingPolicyRuntime` | [functions/exports](functions/exports.md#export1354) |
| EXPORT1355 | `src/supabase/hooks/useBookings.ts / columnsToWrite` | [functions/exports](functions/exports.md#export1355) |
| EXPORT1356 | `src/supabase/hooks/useBookings.ts / groupBookingsByDate` | [functions/exports](functions/exports.md#export1356) |
| EXPORT1357 | `src/supabase/hooks/useBookings.ts / useBookings` | [functions/exports](functions/exports.md#export1357) |
| EXPORT1358 | `src/supabase/hooks/useCustomerAddedContacts.ts / useCustomerAddedContacts` | [functions/exports](functions/exports.md#export1358) |
| EXPORT1359 | `src/supabase/hooks/useCustomerAuth.ts / useCustomerAuth` | [functions/exports](functions/exports.md#export1359) |
| EXPORT1360 | `src/supabase/hooks/useCustomerAvailability.ts / blockedSeatChunks` | [functions/exports](functions/exports.md#export1360) |
| EXPORT1361 | `src/supabase/hooks/useCustomerAvailability.ts / loadBookingRules` | [functions/exports](functions/exports.md#export1361) |
| EXPORT1362 | `src/supabase/hooks/useCustomerAvailability.ts / loadDayAvailability` | [functions/exports](functions/exports.md#export1362) |
| EXPORT1363 | `src/supabase/hooks/useCustomerAvailability.ts / loadImmediateSlots` | [functions/exports](functions/exports.md#export1363) |
| EXPORT1364 | `src/supabase/hooks/useCustomerAvailability.ts / loadPageAvailability` | [functions/exports](functions/exports.md#export1364) |
| EXPORT1365 | `src/supabase/hooks/useCustomerAvailability.ts / useCustomerAvailability` | [functions/exports](functions/exports.md#export1365) |
| EXPORT1366 | `src/supabase/hooks/useCustomerBookingActions.ts / useCustomerBookingActions` | [functions/exports](functions/exports.md#export1366) |
| EXPORT1367 | `src/supabase/hooks/useCustomerBookingWizard.ts / loadConfirmAvailability` | [functions/exports](functions/exports.md#export1367) |
| EXPORT1368 | `src/supabase/hooks/useCustomerBookingWizard.ts / useCustomerBookingWizard` | [functions/exports](functions/exports.md#export1368) |
| EXPORT1369 | `src/supabase/hooks/useCustomerCalendarFeed.ts / useCustomerCalendarFeed` | [functions/exports](functions/exports.md#export1369) |
| EXPORT1370 | `src/supabase/hooks/useCustomerDashboardData.ts / useCustomerDashboardData` | [functions/exports](functions/exports.md#export1370) |
| EXPORT1371 | `src/supabase/hooks/useCustomerDogActions.ts / useCustomerDogActions` | [functions/exports](functions/exports.md#export1371) |
| EXPORT1372 | `src/supabase/hooks/useCustomerDogPhoto.ts / useCustomerDogPhoto` | [functions/exports](functions/exports.md#export1372) |
| EXPORT1373 | `src/supabase/hooks/useCustomerDogPhoto.ts / useDogPhotoUrl` | [functions/exports](functions/exports.md#export1373) |
| EXPORT1374 | `src/supabase/hooks/useCustomerEmergencyRebooking.ts / useCustomerEmergencyRebooking` | [functions/exports](functions/exports.md#export1374) |
| EXPORT1375 | `src/supabase/hooks/useCustomerOnboardingActions.ts / completeProfile` | [functions/exports](functions/exports.md#export1375) |
| EXPORT1376 | `src/supabase/hooks/useCustomerOnboardingActions.ts / lookupAddress` | [functions/exports](functions/exports.md#export1376) |
| EXPORT1377 | `src/supabase/hooks/useCustomerOnboardingActions.ts / lookupPostcode` | [functions/exports](functions/exports.md#export1377) |
| EXPORT1378 | `src/supabase/hooks/useCustomerOnboardingActions.ts / setPassword` | [functions/exports](functions/exports.md#export1378) |
| EXPORT1379 | `src/supabase/hooks/useCustomerOnboardingActions.ts / submitSignup` | [functions/exports](functions/exports.md#export1379) |
| EXPORT1380 | `src/supabase/hooks/useCustomerOnboardingActions.ts / useCustomerOnboardingActions` | [functions/exports](functions/exports.md#export1380) |
| EXPORT1381 | `src/supabase/hooks/useCustomerProfileGate.ts / useCustomerProfileGate` | [functions/exports](functions/exports.md#export1381) |
| EXPORT1382 | `src/supabase/hooks/useCustomerSignupGate.ts / useCustomerSignupGate` | [functions/exports](functions/exports.md#export1382) |
| EXPORT1383 | `src/supabase/hooks/useCustomerWaitlist.ts / useCustomerWaitlist` | [functions/exports](functions/exports.md#export1383) |
| EXPORT1384 | `src/supabase/hooks/useDaySettings.ts / useDaySettings` | [functions/exports](functions/exports.md#export1384) |
| EXPORT1385 | `src/supabase/hooks/useDeliveryFailures.ts / applyDismissals` | [functions/exports](functions/exports.md#export1385) |
| EXPORT1386 | `src/supabase/hooks/useDeliveryFailures.ts / applyMetaVerdicts` | [functions/exports](functions/exports.md#export1386) |
| EXPORT1387 | `src/supabase/hooks/useDeliveryFailures.ts / baseTrigger` | [functions/exports](functions/exports.md#export1387) |
| EXPORT1388 | `src/supabase/hooks/useDeliveryFailures.ts / deliveryIsUncertain` | [functions/exports](functions/exports.md#export1388) |
| EXPORT1389 | `src/supabase/hooks/useDeliveryFailures.ts / isUnknownOutcomeLogMessage` | [functions/exports](functions/exports.md#export1389) |
| EXPORT1390 | `src/supabase/hooks/useDeliveryFailures.ts / liveFailuresByBooking` | [functions/exports](functions/exports.md#export1390) |
| EXPORT1391 | `src/supabase/hooks/useDeliveryFailures.ts / metaVerdictReason` | [functions/exports](functions/exports.md#export1391) |
| EXPORT1392 | `src/supabase/hooks/useDeliveryFailures.ts / triggerLabel` | [functions/exports](functions/exports.md#export1392) |
| EXPORT1393 | `src/supabase/hooks/useDeliveryFailures.ts / uncertainCancellation` | [functions/exports](functions/exports.md#export1393) |
| EXPORT1394 | `src/supabase/hooks/useDeliveryFailures.ts / unreachableHumanIds` | [functions/exports](functions/exports.md#export1394) |
| EXPORT1395 | `src/supabase/hooks/useDeliveryFailures.ts / useBookingDeliveryFailure` | [functions/exports](functions/exports.md#export1395) |
| EXPORT1396 | `src/supabase/hooks/useDeliveryFailures.ts / useDeliveryFailures` | [functions/exports](functions/exports.md#export1396) |
| EXPORT1397 | `src/supabase/hooks/useDeliveryFailures.ts / useLiveFailuresByBooking` | [functions/exports](functions/exports.md#export1397) |
| EXPORT1398 | `src/supabase/hooks/useDeliveryFailures.ts / useUnreachableHumans` | [functions/exports](functions/exports.md#export1398) |
| EXPORT1399 | `src/supabase/hooks/useDepositSettings.ts / useCustomerDepositSettings` | [functions/exports](functions/exports.md#export1399) |
| EXPORT1400 | `src/supabase/hooks/useDepositSettings.ts / useDepositSettings` | [functions/exports](functions/exports.md#export1400) |
| EXPORT1401 | `src/supabase/hooks/useDogs.ts / useDogs` | [functions/exports](functions/exports.md#export1401) |
| EXPORT1402 | `src/supabase/hooks/useEmergencyRebooking.ts / useEmergencyRebooking` | [functions/exports](functions/exports.md#export1402) |
| EXPORT1403 | `src/supabase/hooks/useGroupBookings.ts / useGroupBookings` | [functions/exports](functions/exports.md#export1403) |
| EXPORT1404 | `src/supabase/hooks/useHolidayNotices.ts / holidayCopy` | [functions/exports](functions/exports.md#export1404) |
| EXPORT1405 | `src/supabase/hooks/useHolidayNotices.ts / isHolidayDate` | [functions/exports](functions/exports.md#export1405) |
| EXPORT1406 | `src/supabase/hooks/useHolidayNotices.ts / londonDate` | [functions/exports](functions/exports.md#export1406) |
| EXPORT1407 | `src/supabase/hooks/useHolidayNotices.ts / useHolidayNotices` | [functions/exports](functions/exports.md#export1407) |
| EXPORT1408 | `src/supabase/hooks/useHumans.ts / useHumans` | [functions/exports](functions/exports.md#export1408) |
| EXPORT1409 | `src/supabase/hooks/useInboundMediaLoader.ts / inboundMediaFailure` | [functions/exports](functions/exports.md#export1409) |
| EXPORT1410 | `src/supabase/hooks/useInboundMediaLoader.ts / useInboundMediaLoader` | [functions/exports](functions/exports.md#export1410) |
| EXPORT1411 | `src/supabase/hooks/useInboxDiaryData.ts / useInboxDiaryData` | [functions/exports](functions/exports.md#export1411) |
| EXPORT1412 | `src/supabase/hooks/useInboxWaitingTimes.ts / useInboxWaitingTimes` | [functions/exports](functions/exports.md#export1412) |
| EXPORT1413 | `src/supabase/hooks/useMonthBookings.ts / groupByDate` | [functions/exports](functions/exports.md#export1413) |
| EXPORT1414 | `src/supabase/hooks/useMonthBookings.ts / useMonthBookings` | [functions/exports](functions/exports.md#export1414) |
| EXPORT1415 | `src/supabase/hooks/useMonthDaySettings.ts / useMonthDaySettings` | [functions/exports](functions/exports.md#export1415) |
| EXPORT1416 | `src/supabase/hooks/useNextAvailableSlot.ts / nextSlotWindow` | [functions/exports](functions/exports.md#export1416) |
| EXPORT1417 | `src/supabase/hooks/useNextAvailableSlot.ts / useNextAvailableSlot` | [functions/exports](functions/exports.md#export1417) |
| EXPORT1418 | `src/supabase/hooks/useOnlineMove.ts / useOnlineMove` | [functions/exports](functions/exports.md#export1418) |
| EXPORT1419 | `src/supabase/hooks/useOwnerBookingEvents.ts / useOwnerBookingEvents` | [functions/exports](functions/exports.md#export1419) |
| EXPORT1420 | `src/supabase/hooks/usePendingSignupsCount.ts / usePendingSignupsCount` | [functions/exports](functions/exports.md#export1420) |
| EXPORT1421 | `src/supabase/hooks/useSalonConfig.ts / useSalonConfig` | [functions/exports](functions/exports.md#export1421) |
| EXPORT1422 | `src/supabase/hooks/useSignedMediaUrl.ts / useSignedMediaUrl` | [functions/exports](functions/exports.md#export1422) |
| EXPORT1423 | `src/supabase/hooks/useSquareTerminal.ts / invokeSquareTerminal` | [functions/exports](functions/exports.md#export1423) |
| EXPORT1424 | `src/supabase/hooks/useSquareTerminal.ts / useSquareTerminal` | [functions/exports](functions/exports.md#export1424) |
| EXPORT1425 | `src/supabase/hooks/useStaffAuthActions.ts / useStaffAuthActions` | [functions/exports](functions/exports.md#export1425) |
| EXPORT1426 | `src/supabase/hooks/useStaffAvailability.ts / loadDayOccupancy` | [functions/exports](functions/exports.md#export1426) |
| EXPORT1427 | `src/supabase/hooks/useStaffAvailability.ts / useStaffAvailability` | [functions/exports](functions/exports.md#export1427) |
| EXPORT1428 | `src/supabase/hooks/useStaffCalendarFeed.ts / useStaffCalendarFeed` | [functions/exports](functions/exports.md#export1428) |
| EXPORT1429 | `src/supabase/hooks/useStaffContacts.ts / useStaffContacts` | [functions/exports](functions/exports.md#export1429) |
| EXPORT1430 | `src/supabase/hooks/useStaffDogCare.ts / approveCare` | [functions/exports](functions/exports.md#export1430) |
| EXPORT1431 | `src/supabase/hooks/useStaffDogCare.ts / careFor` | [functions/exports](functions/exports.md#export1431) |
| EXPORT1432 | `src/supabase/hooks/useStaffDogCare.ts / removeCare` | [functions/exports](functions/exports.md#export1432) |
| EXPORT1433 | `src/supabase/hooks/useStaffDogCare.ts / useStaffDogCare` | [functions/exports](functions/exports.md#export1433) |
| EXPORT1434 | `src/supabase/hooks/useStaffDogPhoto.ts / useStaffDogPhotoUrl` | [functions/exports](functions/exports.md#export1434) |
| EXPORT1435 | `src/supabase/hooks/useStaffDogPhotoUpload.ts / useStaffDogPhotoUpload` | [functions/exports](functions/exports.md#export1435) |
| EXPORT1436 | `src/supabase/hooks/useStaffInboxReads.ts / loadCustomerContext` | [functions/exports](functions/exports.md#export1436) |
| EXPORT1437 | `src/supabase/hooks/useStaffInboxReads.ts / useStaffInboxReads` | [functions/exports](functions/exports.md#export1437) |
| EXPORT1438 | `src/supabase/hooks/useStaffMessaging.ts / broadcastMessage` | [functions/exports](functions/exports.md#export1438) |
| EXPORT1439 | `src/supabase/hooks/useStaffMessaging.ts / resendBookingNotification` | [functions/exports](functions/exports.md#export1439) |
| EXPORT1440 | `src/supabase/hooks/useStaffMessaging.ts / sendBookingReminder` | [functions/exports](functions/exports.md#export1440) |
| EXPORT1441 | `src/supabase/hooks/useStaffMessaging.ts / sendReminder` | [functions/exports](functions/exports.md#export1441) |
| EXPORT1442 | `src/supabase/hooks/useStaffMessaging.ts / sendSmsTemplate` | [functions/exports](functions/exports.md#export1442) |
| EXPORT1443 | `src/supabase/hooks/useStaffMessaging.ts / sendWhatsAppTemplate` | [functions/exports](functions/exports.md#export1443) |
| EXPORT1444 | `src/supabase/hooks/useStaffMessaging.ts / useStaffMessaging` | [functions/exports](functions/exports.md#export1444) |
| EXPORT1445 | `src/supabase/hooks/useStaffName.ts / useStaffName` | [functions/exports](functions/exports.md#export1445) |
| EXPORT1446 | `src/supabase/hooks/useStaffTeam.ts / isTeamBackendAvailable` | [functions/exports](functions/exports.md#export1446) |
| EXPORT1447 | `src/supabase/hooks/useStaffTeam.ts / useStaffTeam` | [functions/exports](functions/exports.md#export1447) |
| EXPORT1448 | `src/supabase/hooks/useStaffWeekSnapshot.ts / loadWeekSnapshot` | [functions/exports](functions/exports.md#export1448) |
| EXPORT1449 | `src/supabase/hooks/useStaffWeekSnapshot.ts / useStaffWeekSnapshot` | [functions/exports](functions/exports.md#export1449) |
| EXPORT1450 | `src/supabase/hooks/useTodos.ts / useTodos` | [functions/exports](functions/exports.md#export1450) |
| EXPORT1451 | `src/supabase/hooks/useTomorrowReminders.ts / buildReminderSentMap` | [functions/exports](functions/exports.md#export1451) |
| EXPORT1452 | `src/supabase/hooks/useTomorrowReminders.ts / selectTomorrowReminderBookings` | [functions/exports](functions/exports.md#export1452) |
| EXPORT1453 | `src/supabase/hooks/useTomorrowReminders.ts / useTomorrowReminders` | [functions/exports](functions/exports.md#export1453) |
| EXPORT1454 | `src/supabase/hooks/useWaitlist.ts / useWaitlist` | [functions/exports](functions/exports.md#export1454) |
| EXPORT1455 | `src/supabase/hooks/useWaitlistUpcoming.ts / refreshWaitlistUpcoming` | [functions/exports](functions/exports.md#export1455) |
| EXPORT1456 | `src/supabase/hooks/useWaitlistUpcoming.ts / useWaitlistCountsByDate` | [functions/exports](functions/exports.md#export1456) |
| EXPORT1457 | `src/supabase/hooks/useWaitlistUpcoming.ts / useWaitlistUpcoming` | [functions/exports](functions/exports.md#export1457) |
| EXPORT1458 | `src/supabase/hooks/useWaitlistUpcoming.ts / waitlistCountsByDate` | [functions/exports](functions/exports.md#export1458) |
| EXPORT1459 | `src/supabase/hooks/useWhatsAppFlowSessions.ts / useWhatsAppFlowSessions` | [functions/exports](functions/exports.md#export1459) |
| EXPORT1460 | `src/supabase/hooks/useWhatsAppInbox.ts / filterAttachedActions` | [functions/exports](functions/exports.md#export1460) |
| EXPORT1461 | `src/supabase/hooks/useWhatsAppInbox.ts / getSelectedConversationForSend` | [functions/exports](functions/exports.md#export1461) |
| EXPORT1462 | `src/supabase/hooks/useWhatsAppInbox.ts / latestMessagesChronological` | [functions/exports](functions/exports.md#export1462) |
| EXPORT1463 | `src/supabase/hooks/useWhatsAppInbox.ts / mergeFailedMessageFlags` | [functions/exports](functions/exports.md#export1463) |
| EXPORT1464 | `src/supabase/hooks/useWhatsAppInbox.ts / useWhatsAppInbox` | [functions/exports](functions/exports.md#export1464) |
| EXPORT1465 | `src/supabase/hooks/useWhatsAppSummary.ts / useWhatsAppSummary` | [functions/exports](functions/exports.md#export1465) |
| EXPORT1466 | `src/supabase/hooks/useWhatsappNumberReenable.ts / useWhatsappNumberReenable` | [functions/exports](functions/exports.md#export1466) |
| EXPORT1467 | `src/supabase/pagination.ts / fetchAllPostgrestPages` | [functions/exports](functions/exports.md#export1467) |
| EXPORT1468 | `src/supabase/queries/bootQueries.js / fetchBookingsWeek` | [functions/exports](functions/exports.md#export1468) |
| EXPORT1469 | `src/supabase/queries/bootQueries.js / fetchDaySettingsWeek` | [functions/exports](functions/exports.md#export1469) |
| EXPORT1470 | `src/supabase/queries/bootQueries.js / fetchSalonConfigRow` | [functions/exports](functions/exports.md#export1470) |
| EXPORT1471 | `src/supabase/realtimeChannels.ts / uniqueChannelName` | [functions/exports](functions/exports.md#export1471) |
| EXPORT1472 | `src/supabase/refreshOnResume.js / isAppHidden` | [functions/exports](functions/exports.md#export1472) |
| EXPORT1473 | `src/supabase/refreshOnResume.js / registerResume` | [functions/exports](functions/exports.md#export1473) |
| EXPORT1474 | `src/supabase/repositories/accountRepo.ts / isAccountBackendAvailable` | [functions/exports](functions/exports.md#export1474) |
| EXPORT1475 | `src/supabase/repositories/accountRepo.ts / updateAccountEmail` | [functions/exports](functions/exports.md#export1475) |
| EXPORT1476 | `src/supabase/repositories/accountRepo.ts / updateStaffProfile` | [functions/exports](functions/exports.md#export1476) |
| EXPORT1477 | `src/supabase/repositories/aiMessagingRepo.ts / getAiWhatsAppSetting` | [functions/exports](functions/exports.md#export1477) |
| EXPORT1478 | `src/supabase/repositories/aiMessagingRepo.ts / isAiMessagingBackendAvailable` | [functions/exports](functions/exports.md#export1478) |
| EXPORT1479 | `src/supabase/repositories/aiMessagingRepo.ts / setAiWhatsAppEnabled` | [functions/exports](functions/exports.md#export1479) |
| EXPORT1480 | `src/supabase/repositories/bookingConfirmationRepo.ts / fetchConfirmationContact` | [functions/exports](functions/exports.md#export1480) |
| EXPORT1481 | `src/supabase/repositories/bookingConfirmationRepo.ts / fetchConfirmationSnapshot` | [functions/exports](functions/exports.md#export1481) |
| EXPORT1482 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isCustomerBookingVisit` | [functions/exports](functions/exports.md#export1482) |
| EXPORT1483 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isNonEmptyString` | [functions/exports](functions/exports.md#export1483) |
| EXPORT1484 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isRecord` | [functions/exports](functions/exports.md#export1484) |
| EXPORT1485 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isStaffBookingPolicyAttention` | [functions/exports](functions/exports.md#export1485) |
| EXPORT1486 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isStaffBookingVisit` | [functions/exports](functions/exports.md#export1486) |
| EXPORT1487 | `src/supabase/repositories/bookingPolicyProjectionGuards.ts / isUuid` | [functions/exports](functions/exports.md#export1487) |
| EXPORT1488 | `src/supabase/repositories/bookingPolicyRepo.ts / getStaffBookingVisit` | [functions/exports](functions/exports.md#export1488) |
| EXPORT1489 | `src/supabase/repositories/bookingPolicyRepo.ts / listCustomerBookingVisits` | [functions/exports](functions/exports.md#export1489) |
| EXPORT1490 | `src/supabase/repositories/bookingPolicyRepo.ts / listStaffBookingPolicyAttention` | [functions/exports](functions/exports.md#export1490) |
| EXPORT1491 | `src/supabase/repositories/bookingsRepo.ts / cancelCustomerBooking` | [functions/exports](functions/exports.md#export1491) |
| EXPORT1492 | `src/supabase/repositories/bookingsRepo.ts / createMany` | [functions/exports](functions/exports.md#export1492) |
| EXPORT1493 | `src/supabase/repositories/bookingsRepo.ts / getDepositSettings` | [functions/exports](functions/exports.md#export1493) |
| EXPORT1494 | `src/supabase/repositories/bookingsRepo.ts / hasCustomerBookingsBefore` | [functions/exports](functions/exports.md#export1494) |
| EXPORT1495 | `src/supabase/repositories/bookingsRepo.ts / joinWaitlist` | [functions/exports](functions/exports.md#export1495) |
| EXPORT1496 | `src/supabase/repositories/bookingsRepo.ts / listBlockedSeats` | [functions/exports](functions/exports.md#export1496) |
| EXPORT1497 | `src/supabase/repositories/bookingsRepo.ts / listCustomerBookings` | [functions/exports](functions/exports.md#export1497) |
| EXPORT1498 | `src/supabase/repositories/bookingsRepo.ts / listDepositStamps` | [functions/exports](functions/exports.md#export1498) |
| EXPORT1499 | `src/supabase/repositories/bookingsRepo.ts / listImmediateSlots` | [functions/exports](functions/exports.md#export1499) |
| EXPORT1500 | `src/supabase/repositories/bookingsRepo.ts / listOlderCustomerBookings` | [functions/exports](functions/exports.md#export1500) |
| EXPORT1501 | `src/supabase/repositories/bookingsRepo.ts / listOnDateForCapacity` | [functions/exports](functions/exports.md#export1501) |
| EXPORT1502 | `src/supabase/repositories/bookingsRepo.ts / listOwnerBookingsOnDate` | [functions/exports](functions/exports.md#export1502) |
| EXPORT1503 | `src/supabase/repositories/bookingsRepo.ts / listRangeForCapacity` | [functions/exports](functions/exports.md#export1503) |
| EXPORT1504 | `src/supabase/repositories/bookingsRepo.ts / listRecentPastForOwner` | [functions/exports](functions/exports.md#export1504) |
| EXPORT1505 | `src/supabase/repositories/bookingsRepo.ts / listRecoveryDay` | [functions/exports](functions/exports.md#export1505) |
| EXPORT1506 | `src/supabase/repositories/bookingsRepo.ts / listSeatsOnDate` | [functions/exports](functions/exports.md#export1506) |
| EXPORT1507 | `src/supabase/repositories/bookingsRepo.ts / listServicesForBookings` | [functions/exports](functions/exports.md#export1507) |
| EXPORT1508 | `src/supabase/repositories/bookingsRepo.ts / listUpcomingForOwner` | [functions/exports](functions/exports.md#export1508) |
| EXPORT1509 | `src/supabase/repositories/bookingsRepo.ts / requestCustomerOverrideReschedule` | [functions/exports](functions/exports.md#export1509) |
| EXPORT1510 | `src/supabase/repositories/bookingsRepo.ts / rescheduleCustomerBooking` | [functions/exports](functions/exports.md#export1510) |
| EXPORT1511 | `src/supabase/repositories/cancellationHistoryRepo.ts / getCancellationHistory` | [functions/exports](functions/exports.md#export1511) |
| EXPORT1512 | `src/supabase/repositories/cancellationHistoryRepo.ts / waiveCancellation` | [functions/exports](functions/exports.md#export1512) |
| EXPORT1513 | `src/supabase/repositories/dogsRepo.ts / createForHuman` | [functions/exports](functions/exports.md#export1513) |
| EXPORT1514 | `src/supabase/repositories/dogsRepo.ts / getDogPhotoPath` | [functions/exports](functions/exports.md#export1514) |
| EXPORT1515 | `src/supabase/repositories/dogsRepo.ts / listCashUpDogs` | [functions/exports](functions/exports.md#export1515) |
| EXPORT1516 | `src/supabase/repositories/dogsRepo.ts / listCustomerContextDogs` | [functions/exports](functions/exports.md#export1516) |
| EXPORT1517 | `src/supabase/repositories/dogsRepo.ts / listForHuman` | [functions/exports](functions/exports.md#export1517) |
| EXPORT1518 | `src/supabase/repositories/dogsRepo.ts / requestSizeCheck` | [functions/exports](functions/exports.md#export1518) |
| EXPORT1519 | `src/supabase/repositories/dogsRepo.ts / updateForCustomer` | [functions/exports](functions/exports.md#export1519) |
| EXPORT1520 | `src/supabase/repositories/emergencyRebookingRepo.ts / activateEmergencyClosure` | [functions/exports](functions/exports.md#export1520) |
| EXPORT1521 | `src/supabase/repositories/emergencyRebookingRepo.ts / dispatchEmergencyNotifications` | [functions/exports](functions/exports.md#export1521) |
| EXPORT1522 | `src/supabase/repositories/emergencyRebookingRepo.ts / getEmergencyClosureDashboard` | [functions/exports](functions/exports.md#export1522) |
| EXPORT1523 | `src/supabase/repositories/emergencyRebookingRepo.ts / listEmergencyClosures` | [functions/exports](functions/exports.md#export1523) |
| EXPORT1524 | `src/supabase/repositories/emergencyRebookingRepo.ts / previewEmergencyClosure` | [functions/exports](functions/exports.md#export1524) |
| EXPORT1525 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffApproveEmergencyNotifications` | [functions/exports](functions/exports.md#export1525) |
| EXPORT1526 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffEmergencyRebookVisit` | [functions/exports](functions/exports.md#export1526) |
| EXPORT1527 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffMarkEmergencyVisitManualAssistance` | [functions/exports](functions/exports.md#export1527) |
| EXPORT1528 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffResolveEmergencyVisit` | [functions/exports](functions/exports.md#export1528) |
| EXPORT1529 | `src/supabase/repositories/emergencyRebookingRepo.ts / staffRetryOrReconcileEmergencyNotification` | [functions/exports](functions/exports.md#export1529) |
| EXPORT1530 | `src/supabase/repositories/humansRepo.ts / findHumanByPhone` | [functions/exports](functions/exports.md#export1530) |
| EXPORT1531 | `src/supabase/repositories/humansRepo.ts / getBookingRules` | [functions/exports](functions/exports.md#export1531) |
| EXPORT1532 | `src/supabase/repositories/humansRepo.ts / getContactCard` | [functions/exports](functions/exports.md#export1532) |
| EXPORT1533 | `src/supabase/repositories/humansRepo.ts / getCustomerContextProfile` | [functions/exports](functions/exports.md#export1533) |
| EXPORT1534 | `src/supabase/repositories/humansRepo.ts / getHumanById` | [functions/exports](functions/exports.md#export1534) |
| EXPORT1535 | `src/supabase/repositories/humansRepo.ts / getReminderContact` | [functions/exports](functions/exports.md#export1535) |
| EXPORT1536 | `src/supabase/repositories/humansRepo.ts / listCashUpHumans` | [functions/exports](functions/exports.md#export1536) |
| EXPORT1537 | `src/supabase/repositories/humansRepo.ts / listContactCards` | [functions/exports](functions/exports.md#export1537) |
| EXPORT1538 | `src/supabase/repositories/humansRepo.ts / listTrustedContactLinks` | [functions/exports](functions/exports.md#export1538) |
| EXPORT1539 | `src/supabase/repositories/humansRepo.ts / listTrustedContactsWithNames` | [functions/exports](functions/exports.md#export1539) |
| EXPORT1540 | `src/supabase/repositories/humansRepo.ts / mergeHumanSearchHits` | [functions/exports](functions/exports.md#export1540) |
| EXPORT1541 | `src/supabase/repositories/humansRepo.ts / searchHumansAndDogs` | [functions/exports](functions/exports.md#export1541) |
| EXPORT1542 | `src/supabase/repositories/inboxWorkingSchedule.ts / fetchInboxWorkingSchedule` | [functions/exports](functions/exports.md#export1542) |
| EXPORT1543 | `src/supabase/repositories/noShowHistoryRepo.ts / getNoShowHistory` | [functions/exports](functions/exports.md#export1543) |
| EXPORT1544 | `src/supabase/repositories/signupApprovalRepo.ts / getSignupReview` | [functions/exports](functions/exports.md#export1544) |
| EXPORT1545 | `src/supabase/repositories/signupApprovalRepo.ts / isSignupDeclined` | [functions/exports](functions/exports.md#export1545) |
| EXPORT1546 | `src/supabase/repositories/signupApprovalRepo.ts / listPendingSignups` | [functions/exports](functions/exports.md#export1546) |
| EXPORT1547 | `src/supabase/repositories/signupApprovalRepo.ts / restoreDeclinedSignup` | [functions/exports](functions/exports.md#export1547) |
| EXPORT1548 | `src/supabase/repositories/signupApprovalRepo.ts / saveSignupDogSize` | [functions/exports](functions/exports.md#export1548) |
| EXPORT1549 | `src/supabase/repositories/staffDogCareRepo.ts / deleteCare` | [functions/exports](functions/exports.md#export1549) |
| EXPORT1550 | `src/supabase/repositories/staffDogCareRepo.ts / insertCare` | [functions/exports](functions/exports.md#export1550) |
| EXPORT1551 | `src/supabase/repositories/staffDogCareRepo.ts / readCare` | [functions/exports](functions/exports.md#export1551) |
| EXPORT1552 | `src/supabase/repositories/staffPushRepo.ts / dbRowToPrefs` | [functions/exports](functions/exports.md#export1552) |
| EXPORT1553 | `src/supabase/repositories/staffPushRepo.ts / deleteSubscriptionByEndpoint` | [functions/exports](functions/exports.md#export1553) |
| EXPORT1554 | `src/supabase/repositories/staffPushRepo.ts / getPrefs` | [functions/exports](functions/exports.md#export1554) |
| EXPORT1555 | `src/supabase/repositories/staffPushRepo.ts / prefsToDbRow` | [functions/exports](functions/exports.md#export1555) |
| EXPORT1556 | `src/supabase/repositories/staffPushRepo.ts / saveSubscription` | [functions/exports](functions/exports.md#export1556) |
| EXPORT1557 | `src/supabase/repositories/staffPushRepo.ts / upsertPrefs` | [functions/exports](functions/exports.md#export1557) |
| EXPORT1558 | `src/supabase/repositories/staffSearchRepo.ts / bookingDate` | [functions/exports](functions/exports.md#export1558) |
| EXPORT1559 | `src/supabase/repositories/staffSearchRepo.ts / canSearchDirectory` | [functions/exports](functions/exports.md#export1559) |
| EXPORT1560 | `src/supabase/repositories/staffSearchRepo.ts / matchesSearch` | [functions/exports](functions/exports.md#export1560) |
| EXPORT1561 | `src/supabase/repositories/staffSearchRepo.ts / readStaffSearch` | [functions/exports](functions/exports.md#export1561) |
| EXPORT1562 | `src/supabase/repositories/staffSearchRepo.ts / readWaitlistCandidates` | [functions/exports](functions/exports.md#export1562) |
| EXPORT1563 | `src/supabase/repositories/staffTeamRepo.ts / listStaffTeam` | [functions/exports](functions/exports.md#export1563) |
| EXPORT1564 | `src/supabase/repositories/staffTeamRepo.ts / toStaffMember` | [functions/exports](functions/exports.md#export1564) |
| EXPORT1565 | `src/supabase/repositories/trustedContactsRepo.ts / listCustomerAddedContacts` | [functions/exports](functions/exports.md#export1565) |
| EXPORT1566 | `src/supabase/repositories/trustedContactsRepo.ts / removeCustomerAddedContact` | [functions/exports](functions/exports.md#export1566) |
| EXPORT1567 | `src/supabase/repositories/whatsappOptOutRepo.ts / getNumberOptOutScope` | [functions/exports](functions/exports.md#export1567) |
| EXPORT1568 | `src/supabase/repositories/whatsappOptOutRepo.ts / getSignedInUserId` | [functions/exports](functions/exports.md#export1568) |
| EXPORT1569 | `src/supabase/repositories/whatsappOptOutRepo.ts / getWhatsappOptOutNow` | [functions/exports](functions/exports.md#export1569) |
| EXPORT1570 | `src/supabase/repositories/whatsappOptOutRepo.ts / listNumberReenables` | [functions/exports](functions/exports.md#export1570) |
| EXPORT1571 | `src/supabase/repositories/whatsappOptOutRepo.ts / reenableNumber` | [functions/exports](functions/exports.md#export1571) |
| EXPORT1572 | `src/supabase/repositories/whatsappRepo.ts / escapeLike` | [functions/exports](functions/exports.md#export1572) |
| EXPORT1573 | `src/supabase/repositories/whatsappRepo.ts / searchMessageConversationIds` | [functions/exports](functions/exports.md#export1573) |
| EXPORT1574 | `src/supabase/rpc.ts / applyWhatsappBookingAction` | [functions/exports](functions/exports.md#export1574) |
| EXPORT1575 | `src/supabase/rpc.ts / approveBookingVisit` | [functions/exports](functions/exports.md#export1575) |
| EXPORT1576 | `src/supabase/rpc.ts / approveCustomerSignup` | [functions/exports](functions/exports.md#export1576) |
| EXPORT1577 | `src/supabase/rpc.ts / cancelCustomerBooking` | [functions/exports](functions/exports.md#export1577) |
| EXPORT1578 | `src/supabase/rpc.ts / cancelCustomerBookingVisit` | [functions/exports](functions/exports.md#export1578) |
| EXPORT1579 | `src/supabase/rpc.ts / cancelCustomerCreditRefund` | [functions/exports](functions/exports.md#export1579) |
| EXPORT1580 | `src/supabase/rpc.ts / cancelStaffBookingVisit` | [functions/exports](functions/exports.md#export1580) |
| EXPORT1581 | `src/supabase/rpc.ts / closeDayWithRearrangementTasks` | [functions/exports](functions/exports.md#export1581) |
| EXPORT1582 | `src/supabase/rpc.ts / completeClosureRearrangementTask` | [functions/exports](functions/exports.md#export1582) |
| EXPORT1583 | `src/supabase/rpc.ts / completeCustomerProfile` | [functions/exports](functions/exports.md#export1583) |
| EXPORT1584 | `src/supabase/rpc.ts / createCustomerBookingGroup` | [functions/exports](functions/exports.md#export1584) |
| EXPORT1585 | `src/supabase/rpc.ts / createCustomerDog` | [functions/exports](functions/exports.md#export1585) |
| EXPORT1586 | `src/supabase/rpc.ts / createPendingCustomer` | [functions/exports](functions/exports.md#export1586) |
| EXPORT1587 | `src/supabase/rpc.ts / createStaffBookingFromConversation` | [functions/exports](functions/exports.md#export1587) |
| EXPORT1588 | `src/supabase/rpc.ts / createStaffBookingGroup` | [functions/exports](functions/exports.md#export1588) |
| EXPORT1589 | `src/supabase/rpc.ts / createStaffBookingVisit` | [functions/exports](functions/exports.md#export1589) |
| EXPORT1590 | `src/supabase/rpc.ts / decideBookingChangeRequest` | [functions/exports](functions/exports.md#export1590) |
| EXPORT1591 | `src/supabase/rpc.ts / decideCustomerOverrideRescheduleRequest` | [functions/exports](functions/exports.md#export1591) |
| EXPORT1592 | `src/supabase/rpc.ts / declineBookingVisit` | [functions/exports](functions/exports.md#export1592) |
| EXPORT1593 | `src/supabase/rpc.ts / getBlockedSeats` | [functions/exports](functions/exports.md#export1593) |
| EXPORT1594 | `src/supabase/rpc.ts / getBookingPolicyRuntimeStatus` | [functions/exports](functions/exports.md#export1594) |
| EXPORT1595 | `src/supabase/rpc.ts / getBookingRules` | [functions/exports](functions/exports.md#export1595) |
| EXPORT1596 | `src/supabase/rpc.ts / getBookingVisitBackfillReview` | [functions/exports](functions/exports.md#export1596) |
| EXPORT1597 | `src/supabase/rpc.ts / getCustomerBookingRules` | [functions/exports](functions/exports.md#export1597) |
| EXPORT1598 | `src/supabase/rpc.ts / getCustomerBookingVisitCapabilities` | [functions/exports](functions/exports.md#export1598) |
| EXPORT1599 | `src/supabase/rpc.ts / getCustomerChangeDeadlinePreview` | [functions/exports](functions/exports.md#export1599) |
| EXPORT1600 | `src/supabase/rpc.ts / getCustomerCreditBalance` | [functions/exports](functions/exports.md#export1600) |
| EXPORT1601 | `src/supabase/rpc.ts / getDogGroomingIntervals` | [functions/exports](functions/exports.md#export1601) |
| EXPORT1602 | `src/supabase/rpc.ts / getImmediateSlots` | [functions/exports](functions/exports.md#export1602) |
| EXPORT1603 | `src/supabase/rpc.ts / getOccupancyRange` | [functions/exports](functions/exports.md#export1603) |
| EXPORT1604 | `src/supabase/rpc.ts / getOpenDays` | [functions/exports](functions/exports.md#export1604) |
| EXPORT1605 | `src/supabase/rpc.ts / getOrCreateCalendarFeedToken` | [functions/exports](functions/exports.md#export1605) |
| EXPORT1606 | `src/supabase/rpc.ts / getSlotOccupancy` | [functions/exports](functions/exports.md#export1606) |
| EXPORT1607 | `src/supabase/rpc.ts / getStaffCustomerCreditBalance` | [functions/exports](functions/exports.md#export1607) |
| EXPORT1608 | `src/supabase/rpc.ts / getWhatsappNumberOptOutScope` | [functions/exports](functions/exports.md#export1608) |
| EXPORT1609 | `src/supabase/rpc.ts / linkCustomerToHuman` | [functions/exports](functions/exports.md#export1609) |
| EXPORT1610 | `src/supabase/rpc.ts / linkPendingSignup` | [functions/exports](functions/exports.md#export1610) |
| EXPORT1611 | `src/supabase/rpc.ts / listCustomerTrustedContacts` | [functions/exports](functions/exports.md#export1611) |
| EXPORT1612 | `src/supabase/rpc.ts / listCustomerTrustedHumans` | [functions/exports](functions/exports.md#export1612) |
| EXPORT1613 | `src/supabase/rpc.ts / listStaffUnifiedInbox` | [functions/exports](functions/exports.md#export1613) |
| EXPORT1614 | `src/supabase/rpc.ts / listStaffUnifiedThread` | [functions/exports](functions/exports.md#export1614) |
| EXPORT1615 | `src/supabase/rpc.ts / logBookingDenial` | [functions/exports](functions/exports.md#export1615) |
| EXPORT1616 | `src/supabase/rpc.ts / logFunnelEvent` | [functions/exports](functions/exports.md#export1616) |
| EXPORT1617 | `src/supabase/rpc.ts / markAppMessagesRead` | [functions/exports](functions/exports.md#export1617) |
| EXPORT1618 | `src/supabase/rpc.ts / markBookingVisitNoShow` | [functions/exports](functions/exports.md#export1618) |
| EXPORT1619 | `src/supabase/rpc.ts / markWhatsappConversationRead` | [functions/exports](functions/exports.md#export1619) |
| EXPORT1620 | `src/supabase/rpc.ts / mergeHumans` | [functions/exports](functions/exports.md#export1620) |
| EXPORT1621 | `src/supabase/rpc.ts / previewCustomerCancelVisit` | [functions/exports](functions/exports.md#export1621) |
| EXPORT1622 | `src/supabase/rpc.ts / recordBookingIncident` | [functions/exports](functions/exports.md#export1622) |
| EXPORT1623 | `src/supabase/rpc.ts / recordCustomerBookingContact` | [functions/exports](functions/exports.md#export1623) |
| EXPORT1624 | `src/supabase/rpc.ts / recordVisitDepositOutcome` | [functions/exports](functions/exports.md#export1624) |
| EXPORT1625 | `src/supabase/rpc.ts / reenableWhatsappNumber` | [functions/exports](functions/exports.md#export1625) |
| EXPORT1626 | `src/supabase/rpc.ts / rejectCustomerSignup` | [functions/exports](functions/exports.md#export1626) |
| EXPORT1627 | `src/supabase/rpc.ts / removeCustomerTrustedContact` | [functions/exports](functions/exports.md#export1627) |
| EXPORT1628 | `src/supabase/rpc.ts / replaceTrustedContacts` | [functions/exports](functions/exports.md#export1628) |
| EXPORT1629 | `src/supabase/rpc.ts / requestCustomerCreditRefund` | [functions/exports](functions/exports.md#export1629) |
| EXPORT1630 | `src/supabase/rpc.ts / requestCustomerOverrideReschedule` | [functions/exports](functions/exports.md#export1630) |
| EXPORT1631 | `src/supabase/rpc.ts / rescheduleCustomerBooking` | [functions/exports](functions/exports.md#export1631) |
| EXPORT1632 | `src/supabase/rpc.ts / rescheduleStaffBookingVisit` | [functions/exports](functions/exports.md#export1632) |
| EXPORT1633 | `src/supabase/rpc.ts / resolveVisitDepositMoney` | [functions/exports](functions/exports.md#export1633) |
| EXPORT1634 | `src/supabase/rpc.ts / revokeCalendarFeedToken` | [functions/exports](functions/exports.md#export1634) |
| EXPORT1635 | `src/supabase/rpc.ts / saveCustomerTrustedContact` | [functions/exports](functions/exports.md#export1635) |
| EXPORT1636 | `src/supabase/rpc.ts / searchDogsDirectory` | [functions/exports](functions/exports.md#export1636) |
| EXPORT1637 | `src/supabase/rpc.ts / searchHumansDirectory` | [functions/exports](functions/exports.md#export1637) |
| EXPORT1638 | `src/supabase/rpc.ts / sendAppMessage` | [functions/exports](functions/exports.md#export1638) |
| EXPORT1639 | `src/supabase/rpc.ts / setBookingIncidentWaiver` | [functions/exports](functions/exports.md#export1639) |
| EXPORT1640 | `src/supabase/rpc.ts / setCustomerDepositOverride` | [functions/exports](functions/exports.md#export1640) |
| EXPORT1641 | `src/supabase/rpc.ts / setCustomerDogPhoto` | [functions/exports](functions/exports.md#export1641) |
| EXPORT1642 | `src/supabase/rpc.ts / settleBookingRefundDue` | [functions/exports](functions/exports.md#export1642) |
| EXPORT1643 | `src/supabase/rpc.ts / submitCustomerSignup` | [functions/exports](functions/exports.md#export1643) |
| EXPORT1644 | `src/supabase/rpc.ts / updateBookingRules` | [functions/exports](functions/exports.md#export1644) |
| EXPORT1645 | `src/supabase/rpc.ts / updateCustomerContactDetails` | [functions/exports](functions/exports.md#export1645) |
| EXPORT1646 | `src/supabase/rpc.ts / updateCustomerDog` | [functions/exports](functions/exports.md#export1646) |
| EXPORT1647 | `src/supabase/rpc.ts / updateStaffBookingVisit` | [functions/exports](functions/exports.md#export1647) |
| EXPORT1648 | `src/supabase/rpc.ts / waiveVisitDepositRequirement` | [functions/exports](functions/exports.md#export1648) |
| EXPORT1649 | `src/supabase/rpc.ts / withdrawCustomerBookingChangeRequest` | [functions/exports](functions/exports.md#export1649) |
| EXPORT1650 | `src/supabase/rpc.ts / withdrawCustomerBookingVisit` | [functions/exports](functions/exports.md#export1650) |
| EXPORT1651 | `src/supabase/staffRescheduleNotification.ts / dispatchStaffRescheduleNotification` | [functions/exports](functions/exports.md#export1651) |
| EXPORT1652 | `src/supabase/staffRescheduleNotification.ts / saveStaffRescheduleEdit` | [functions/exports](functions/exports.md#export1652) |
| EXPORT1653 | `src/supabase/staffRescheduleNotification.ts / saveStaffRescheduleNotification` | [functions/exports](functions/exports.md#export1653) |
| EXPORT1654 | `src/supabase/staffRescheduleNotification.ts / staffRescheduleNotificationsEnabled` | [functions/exports](functions/exports.md#export1654) |
| EXPORT1655 | `src/supabase/staffRescheduleReconciliation.ts / listStaffRescheduleReviews` | [functions/exports](functions/exports.md#export1655) |
| EXPORT1656 | `src/supabase/staffRescheduleReconciliation.ts / saveStaffRescheduleReview` | [functions/exports](functions/exports.md#export1656) |
| EXPORT1657 | `src/supabase/transforms.ts / appConfigToDb` | [functions/exports](functions/exports.md#export1657) |
| EXPORT1658 | `src/supabase/transforms.ts / buildDogsById` | [functions/exports](functions/exports.md#export1658) |
| EXPORT1659 | `src/supabase/transforms.ts / buildHumansById` | [functions/exports](functions/exports.md#export1659) |
| EXPORT1660 | `src/supabase/transforms.ts / dbBookingPolicyRuntimeToApp` | [functions/exports](functions/exports.md#export1660) |
| EXPORT1661 | `src/supabase/transforms.ts / dbBookingRulesToApp` | [functions/exports](functions/exports.md#export1661) |
| EXPORT1662 | `src/supabase/transforms.ts / dbBookingsToArray` | [functions/exports](functions/exports.md#export1662) |
| EXPORT1663 | `src/supabase/transforms.ts / dbConfigToApp` | [functions/exports](functions/exports.md#export1663) |
| EXPORT1664 | `src/supabase/transforms.ts / dbDogsToMap` | [functions/exports](functions/exports.md#export1664) |
| EXPORT1665 | `src/supabase/transforms.ts / dbHumansToMap` | [functions/exports](functions/exports.md#export1665) |
| EXPORT1666 | `src/supabase/transforms.ts / dogPhotoPathOf` | [functions/exports](functions/exports.md#export1666) |
| EXPORT1667 | `src/supabase/transforms.ts / findDogByIdOrName` | [functions/exports](functions/exports.md#export1667) |
| EXPORT1668 | `src/supabase/transforms.ts / findHumanByIdOrName` | [functions/exports](functions/exports.md#export1668) |
| EXPORT1669 | `src/supabase/transforms.ts / toDateStr` | [functions/exports](functions/exports.md#export1669) |
| EXPORT1670 | `src/utils/directorySearch.ts / filterDogsForDirectory` | [functions/exports](functions/exports.md#export1670) |
| EXPORT1671 | `src/utils/directorySearch.ts / filterHumansForDirectory` | [functions/exports](functions/exports.md#export1671) |
| EXPORT1672 | `src/utils/directorySearch.ts / getDogsForHuman` | [functions/exports](functions/exports.md#export1672) |
| EXPORT1673 | `src/utils/formatOwnerLabel.js / formatOwnerLabel` | [functions/exports](functions/exports.md#export1673) |
| EXPORT1674 | `src/utils/formatOwnerLabel.js / looksLikeUuid` | [functions/exports](functions/exports.md#export1674) |
| EXPORT1675 | `src/utils/friendlyError.ts / friendlySaveError` | [functions/exports](functions/exports.md#export1675) |
| EXPORT1676 | `src/utils/friendlyError.ts / isNetworkError` | [functions/exports](functions/exports.md#export1676) |
| EXPORT1677 | `src/utils/imageResize.js / resizeImage` | [functions/exports](functions/exports.md#export1677) |
| EXPORT1678 | `src/utils/intl.js / formatDelta` | [functions/exports](functions/exports.md#export1678) |
| EXPORT1679 | `src/utils/intl.js / intlPlural` | [functions/exports](functions/exports.md#export1679) |
| EXPORT1680 | `src/utils/intl.js / pluralCount` | [functions/exports](functions/exports.md#export1680) |
| EXPORT1681 | `src/utils/money.ts / formatGBP` | [functions/exports](functions/exports.md#export1681) |
| EXPORT1682 | `src/utils/money.ts / parseGBPInput` | [functions/exports](functions/exports.md#export1682) |
| EXPORT1683 | `src/utils/money.ts / penceToPounds` | [functions/exports](functions/exports.md#export1683) |
| EXPORT1684 | `src/utils/money.ts / poundsToPence` | [functions/exports](functions/exports.md#export1684) |
| EXPORT1685 | `src/utils/money.ts / pricePenceFromTableValue` | [functions/exports](functions/exports.md#export1685) |
| EXPORT1686 | `src/utils/parseBookingHintsFromMessage.js / parseBookingHintsFromMessage` | [functions/exports](functions/exports.md#export1686) |
| EXPORT1687 | `src/utils/passphrase.ts / generatePassphrase` | [functions/exports](functions/exports.md#export1687) |
| EXPORT1688 | `src/utils/phone.js / formatPhoneForDisplay` | [functions/exports](functions/exports.md#export1688) |
| EXPORT1689 | `src/utils/phone.js / normalisePhoneDigits` | [functions/exports](functions/exports.md#export1689) |
| EXPORT1690 | `src/utils/phone.js / normaliseUkMobile` | [functions/exports](functions/exports.md#export1690) |
| EXPORT1691 | `src/utils/phone.js / stripFormatChars` | [functions/exports](functions/exports.md#export1691) |
| EXPORT1692 | `src/utils/phone.js / telLink` | [functions/exports](functions/exports.md#export1692) |
| EXPORT1693 | `src/utils/phone.js / telLinkOrNull` | [functions/exports](functions/exports.md#export1693) |
| EXPORT1694 | `src/utils/phone.js / validateContactPhone` | [functions/exports](functions/exports.md#export1694) |
| EXPORT1695 | `src/utils/phone.js / waLink` | [functions/exports](functions/exports.md#export1695) |
| EXPORT1696 | `src/utils/phone.js / waMeLink` | [functions/exports](functions/exports.md#export1696) |
| EXPORT1697 | `src/utils/pwnedPassword.ts / hasPwnedWeakPasswordReason` | [functions/exports](functions/exports.md#export1697) |
| EXPORT1698 | `src/utils/pwnedPassword.ts / isPasswordPwned` | [functions/exports](functions/exports.md#export1698) |
| EXPORT1699 | `src/utils/sanitiseFieldValue.ts / sanitiseFieldValue` | [functions/exports](functions/exports.md#export1699) |
| EXPORT1700 | `src/utils/signupOutcome.ts / claimsExistingFromSignupResult` | [functions/exports](functions/exports.md#export1700) |
| EXPORT1701 | `src/utils/signupOutcome.ts / signupSavedToast` | [functions/exports](functions/exports.md#export1701) |
| EXPORT1702 | `src/utils/text.ts / formatDateStr` | [functions/exports](functions/exports.md#export1702) |
| EXPORT1703 | `src/utils/text.ts / isRealPersonName` | [functions/exports](functions/exports.md#export1703) |
| EXPORT1704 | `src/utils/text.ts / normaliseSurname` | [functions/exports](functions/exports.md#export1704) |
| EXPORT1705 | `src/utils/text.ts / titleCase` | [functions/exports](functions/exports.md#export1705) |
| EXPORT1706 | `supabase/functions/_shared/agentContext.ts / addCalendarDays` | [functions/exports](functions/exports.md#export1706) |
| EXPORT1707 | `supabase/functions/_shared/agentContext.ts / agentCalendar` | [functions/exports](functions/exports.md#export1707) |
| EXPORT1708 | `supabase/functions/_shared/agentContext.ts / bookEntryOutcome` | [functions/exports](functions/exports.md#export1708) |
| EXPORT1709 | `supabase/functions/_shared/agentContext.ts / contextHorizon` | [functions/exports](functions/exports.md#export1709) |
| EXPORT1710 | `supabase/functions/_shared/agentDogMemory.ts / mergeDogMemory` | [functions/exports](functions/exports.md#export1710) |
| EXPORT1711 | `supabase/functions/_shared/agentDogMemory.ts / parseDogMemory` | [functions/exports](functions/exports.md#export1711) |
| EXPORT1712 | `supabase/functions/_shared/agentHelpers.ts / isPositiveConfirm` | [functions/exports](functions/exports.md#export1712) |
| EXPORT1713 | `supabase/functions/_shared/agentRisk.ts / canAutoBook` | [functions/exports](functions/exports.md#export1713) |
| EXPORT1714 | `supabase/functions/_shared/agentRisk.ts / canAutoSend` | [functions/exports](functions/exports.md#export1714) |
| EXPORT1715 | `supabase/functions/_shared/agentRisk.ts / classifyRisk` | [functions/exports](functions/exports.md#export1715) |
| EXPORT1716 | `supabase/functions/_shared/agentRisk.ts / extractMissingFields` | [functions/exports](functions/exports.md#export1716) |
| EXPORT1717 | `supabase/functions/_shared/agentRisk.ts / fallbackReplyForIntent` | [functions/exports](functions/exports.md#export1717) |
| EXPORT1718 | `supabase/functions/_shared/agentRisk.ts / guessIntentFromText` | [functions/exports](functions/exports.md#export1718) |
| EXPORT1719 | `supabase/functions/_shared/agentRisk.ts / humanNeededKind` | [functions/exports](functions/exports.md#export1719) |
| EXPORT1720 | `supabase/functions/_shared/agentRisk.ts / isCancellationSpaceRequest` | [functions/exports](functions/exports.md#export1720) |
| EXPORT1721 | `supabase/functions/_shared/agentRisk.ts / isChasing` | [functions/exports](functions/exports.md#export1721) |
| EXPORT1722 | `supabase/functions/_shared/agentRisk.ts / isOutOfHoursRequest` | [functions/exports](functions/exports.md#export1722) |
| EXPORT1723 | `supabase/functions/_shared/agentRisk.ts / isPortalTrouble` | [functions/exports](functions/exports.md#export1723) |
| EXPORT1724 | `supabase/functions/_shared/agentRisk.ts / isServiceRecovery` | [functions/exports](functions/exports.md#export1724) |
| EXPORT1725 | `supabase/functions/_shared/agentRisk.ts / isWalkInService` | [functions/exports](functions/exports.md#export1725) |
| EXPORT1726 | `supabase/functions/_shared/agentRisk.ts / mergeAgentState` | [functions/exports](functions/exports.md#export1726) |
| EXPORT1727 | `supabase/functions/_shared/agentRisk.ts / requiresHandoff` | [functions/exports](functions/exports.md#export1727) |
| EXPORT1728 | `supabase/functions/_shared/agentRisk.ts / validateAppointmentTime` | [functions/exports](functions/exports.md#export1728) |
| EXPORT1729 | `supabase/functions/_shared/agentRisk.ts / validateOpeningDay` | [functions/exports](functions/exports.md#export1729) |
| EXPORT1730 | `supabase/functions/_shared/agentStateConcurrency.ts / rebaseAgentPatch` | [functions/exports](functions/exports.md#export1730) |
| EXPORT1731 | `supabase/functions/_shared/aiCreditAlert.ts / isCreditExhausted` | [functions/exports](functions/exports.md#export1731) |
| EXPORT1732 | `supabase/functions/_shared/aiCreditAlert.ts / reportAiCreditExhausted` | [functions/exports](functions/exports.md#export1732) |
| EXPORT1733 | `supabase/functions/_shared/aiMessagingGate.ts / decideAiMessagingSend` | [functions/exports](functions/exports.md#export1733) |
| EXPORT1734 | `supabase/functions/_shared/apns.ts / apnsHost` | [functions/exports](functions/exports.md#export1734) |
| EXPORT1735 | `supabase/functions/_shared/apns.ts / buildApnsJwt` | [functions/exports](functions/exports.md#export1735) |
| EXPORT1736 | `supabase/functions/_shared/apns.ts / classifyApnsResponse` | [functions/exports](functions/exports.md#export1736) |
| EXPORT1737 | `supabase/functions/_shared/apns.ts / normaliseApnsEnvironment` | [functions/exports](functions/exports.md#export1737) |
| EXPORT1738 | `supabase/functions/_shared/apns.ts / normaliseApnsToken` | [functions/exports](functions/exports.md#export1738) |
| EXPORT1739 | `supabase/functions/_shared/apns.ts / normaliseBundleId` | [functions/exports](functions/exports.md#export1739) |
| EXPORT1740 | `supabase/functions/_shared/apns.ts / normalisePem` | [functions/exports](functions/exports.md#export1740) |
| EXPORT1741 | `supabase/functions/_shared/apns.ts / resetApnsTokenCacheForTests` | [functions/exports](functions/exports.md#export1741) |
| EXPORT1742 | `supabase/functions/_shared/apns.ts / sendApnsAlert` | [functions/exports](functions/exports.md#export1742) |
| EXPORT1743 | `supabase/functions/_shared/apnsChannel.ts / apnsTokenIsFresh` | [functions/exports](functions/exports.md#export1743) |
| EXPORT1744 | `supabase/functions/_shared/apnsChannel.ts / freshApnsTokens` | [functions/exports](functions/exports.md#export1744) |
| EXPORT1745 | `supabase/functions/_shared/apnsChannel.ts / iosPushEnabled` | [functions/exports](functions/exports.md#export1745) |
| EXPORT1746 | `supabase/functions/_shared/authManifest.ts / authFor` | [functions/exports](functions/exports.md#export1746) |
| EXPORT1747 | `supabase/functions/_shared/authManifest.ts / edgeFunctionNames` | [functions/exports](functions/exports.md#export1747) |
| EXPORT1748 | `supabase/functions/_shared/authManifest.ts / familyFor` | [functions/exports](functions/exports.md#export1748) |
| EXPORT1749 | `supabase/functions/_shared/authManifest.ts / functionsInFamily` | [functions/exports](functions/exports.md#export1749) |
| EXPORT1750 | `supabase/functions/_shared/awaitingReply.ts / awaitingReplyCutoff` | [functions/exports](functions/exports.md#export1750) |
| EXPORT1751 | `supabase/functions/_shared/awaitingReply.ts / customerWroteLast` | [functions/exports](functions/exports.md#export1751) |
| EXPORT1752 | `supabase/functions/_shared/awaitingReply.ts / isAwaitingReply` | [functions/exports](functions/exports.md#export1752) |
| EXPORT1753 | `supabase/functions/_shared/bookingEntry.ts / bookingEntryInteractive` | [functions/exports](functions/exports.md#export1753) |
| EXPORT1754 | `supabase/functions/_shared/broadcast.ts / buildRepByHuman` | [functions/exports](functions/exports.md#export1754) |
| EXPORT1755 | `supabase/functions/_shared/broadcast.ts / pickChannelWaSms` | [functions/exports](functions/exports.md#export1755) |
| EXPORT1756 | `supabase/functions/_shared/broadcast.ts / renderMessage` | [functions/exports](functions/exports.md#export1756) |
| EXPORT1757 | `supabase/functions/_shared/calendar-auth.ts / validateFeedToken` | [functions/exports](functions/exports.md#export1757) |
| EXPORT1758 | `supabase/functions/_shared/capacity.ts / canBookSlot` | [functions/exports](functions/exports.md#export1758) |
| EXPORT1759 | `supabase/functions/_shared/capacity.ts / computeSlotCapacities` | [functions/exports](functions/exports.md#export1759) |
| EXPORT1760 | `supabase/functions/_shared/capacity.ts / findGroupedSlots` | [functions/exports](functions/exports.md#export1760) |
| EXPORT1761 | `supabase/functions/_shared/capacity.ts / getBookableSeatCount` | [functions/exports](functions/exports.md#export1761) |
| EXPORT1762 | `supabase/functions/_shared/capacity.ts / getMaxSeatsForSlot` | [functions/exports](functions/exports.md#export1762) |
| EXPORT1763 | `supabase/functions/_shared/capacity.ts / getSeatStatesForSlot` | [functions/exports](functions/exports.md#export1763) |
| EXPORT1764 | `supabase/functions/_shared/capacity.ts / getSeatsNeeded` | [functions/exports](functions/exports.md#export1764) |
| EXPORT1765 | `supabase/functions/_shared/capacity.ts / getSeatsUsed` | [functions/exports](functions/exports.md#export1765) |
| EXPORT1766 | `supabase/functions/_shared/capacity.ts / getSeatsUsedMap` | [functions/exports](functions/exports.md#export1766) |
| EXPORT1767 | `supabase/functions/_shared/capacity.ts / hasLargeDog` | [functions/exports](functions/exports.md#export1767) |
| EXPORT1768 | `supabase/functions/_shared/capacity.ts / isEarlyCloseActive` | [functions/exports](functions/exports.md#export1768) |
| EXPORT1769 | `supabase/functions/_shared/captureFault.ts / buildEnvelope` | [functions/exports](functions/exports.md#export1769) |
| EXPORT1770 | `supabase/functions/_shared/captureFault.ts / buildHeartbeatEnvelope` | [functions/exports](functions/exports.md#export1770) |
| EXPORT1771 | `supabase/functions/_shared/captureFault.ts / captureFault` | [functions/exports](functions/exports.md#export1771) |
| EXPORT1772 | `supabase/functions/_shared/captureFault.ts / parseDsn` | [functions/exports](functions/exports.md#export1772) |
| EXPORT1773 | `supabase/functions/_shared/captureFault.ts / sendHeartbeat` | [functions/exports](functions/exports.md#export1773) |
| EXPORT1774 | `supabase/functions/_shared/captureFault.ts / shouldReport` | [functions/exports](functions/exports.md#export1774) |
| EXPORT1775 | `supabase/functions/_shared/channelPolicy.ts / blockReason` | [functions/exports](functions/exports.md#export1775) |
| EXPORT1776 | `supabase/functions/_shared/channelPolicy.ts / blockText` | [functions/exports](functions/exports.md#export1776) |
| EXPORT1777 | `supabase/functions/_shared/channelPolicy.ts / canSendMarketing` | [functions/exports](functions/exports.md#export1777) |
| EXPORT1778 | `supabase/functions/_shared/channelPolicy.ts / isSmsCapableNumber` | [functions/exports](functions/exports.md#export1778) |
| EXPORT1779 | `supabase/functions/_shared/channelPolicy.ts / operationalChannelAvailable` | [functions/exports](functions/exports.md#export1779) |
| EXPORT1780 | `supabase/functions/_shared/closedDay.ts / isDayClosed` | [functions/exports](functions/exports.md#export1780) |
| EXPORT1781 | `supabase/functions/_shared/collectionFallback.ts / chaseFailedCollectionNotice` | [functions/exports](functions/exports.md#export1781) |
| EXPORT1782 | `supabase/functions/_shared/collectionFallback.ts / collectionSmsText` | [functions/exports](functions/exports.md#export1782) |
| EXPORT1783 | `supabase/functions/_shared/collectionFallback.ts / planCollectionFallback` | [functions/exports](functions/exports.md#export1783) |
| EXPORT1784 | `supabase/functions/_shared/confirmButtons.ts / buildConfirmButtonsMetaBody` | [functions/exports](functions/exports.md#export1784) |
| EXPORT1785 | `supabase/functions/_shared/confirmButtons.ts / runConfirmButtons` | [functions/exports](functions/exports.md#export1785) |
| EXPORT1786 | `supabase/functions/_shared/confirmButtons.ts / toMetaTo` | [functions/exports](functions/exports.md#export1786) |
| EXPORT1787 | `supabase/functions/_shared/confirmButtons.ts / validateConfirmButtonsBody` | [functions/exports](functions/exports.md#export1787) |
| EXPORT1788 | `supabase/functions/_shared/confirmButtons.ts / yesLabelFor` | [functions/exports](functions/exports.md#export1788) |
| EXPORT1789 | `supabase/functions/_shared/cors.ts / buildAllowedOrigins` | [functions/exports](functions/exports.md#export1789) |
| EXPORT1790 | `supabase/functions/_shared/cors.ts / buildCorsHeaders` | [functions/exports](functions/exports.md#export1790) |
| EXPORT1791 | `supabase/functions/_shared/customerName.ts / greetingName` | [functions/exports](functions/exports.md#export1791) |
| EXPORT1792 | `supabase/functions/_shared/customerName.ts / isPlaceholderName` | [functions/exports](functions/exports.md#export1792) |
| EXPORT1793 | `supabase/functions/_shared/customerName.ts / realFirstName` | [functions/exports](functions/exports.md#export1793) |
| EXPORT1794 | `supabase/functions/_shared/deliveryStatus.ts / metaFailureSummary` | [functions/exports](functions/exports.md#export1794) |
| EXPORT1795 | `supabase/functions/_shared/deliveryStatus.ts / notificationLogPatchForStatus` | [functions/exports](functions/exports.md#export1795) |
| EXPORT1796 | `supabase/functions/_shared/deliveryStatus.ts / shouldAdvanceWhatsAppStatus` | [functions/exports](functions/exports.md#export1796) |
| EXPORT1797 | `supabase/functions/_shared/denialCopy.ts / canRetryAnotherTime` | [functions/exports](functions/exports.md#export1797) |
| EXPORT1798 | `supabase/functions/_shared/denialCopy.ts / friendlyDenialMessage` | [functions/exports](functions/exports.md#export1798) |
| EXPORT1799 | `supabase/functions/_shared/denialCopy.ts / mapDenialReason` | [functions/exports](functions/exports.md#export1799) |
| EXPORT1800 | `supabase/functions/_shared/deviceTokens.ts / loadDeviceTokensForHuman` | [functions/exports](functions/exports.md#export1800) |
| EXPORT1801 | `supabase/functions/_shared/deviceTokens.ts / sendableDeviceTokens` | [functions/exports](functions/exports.md#export1801) |
| EXPORT1802 | `supabase/functions/_shared/email.ts / emailParts` | [functions/exports](functions/exports.md#export1802) |
| EXPORT1803 | `supabase/functions/_shared/email.ts / sendEmail` | [functions/exports](functions/exports.md#export1803) |
| EXPORT1804 | `supabase/functions/_shared/email.ts / sendEmailDetailed` | [functions/exports](functions/exports.md#export1804) |
| EXPORT1805 | `supabase/functions/_shared/emailHtml.ts / escapeHtml` | [functions/exports](functions/exports.md#export1805) |
| EXPORT1806 | `supabase/functions/_shared/emailHtml.ts / portalUrlFrom` | [functions/exports](functions/exports.md#export1806) |
| EXPORT1807 | `supabase/functions/_shared/emailHtml.ts / renderEmailHtml` | [functions/exports](functions/exports.md#export1807) |
| EXPORT1808 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / emergencyAttemptHooks` | [functions/exports](functions/exports.md#export1808) |
| EXPORT1809 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / emergencyStatusAction` | [functions/exports](functions/exports.md#export1809) |
| EXPORT1810 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / generateInvitationToken` | [functions/exports](functions/exports.md#export1810) |
| EXPORT1811 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / hashInvitationToken` | [functions/exports](functions/exports.md#export1811) |
| EXPORT1812 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / isEmergencyAttempt` | [functions/exports](functions/exports.md#export1812) |
| EXPORT1813 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / isInvitationToken` | [functions/exports](functions/exports.md#export1813) |
| EXPORT1814 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / isValidEmergencyAttempt` | [functions/exports](functions/exports.md#export1814) |
| EXPORT1815 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / isValidEmergencySmsAttempt` | [functions/exports](functions/exports.md#export1815) |
| EXPORT1816 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / rebookLink` | [functions/exports](functions/exports.md#export1816) |
| EXPORT1817 | `supabase/functions/_shared/emergencyRebookingDelivery.ts / redactInvitationLinks` | [functions/exports](functions/exports.md#export1817) |
| EXPORT1818 | `supabase/functions/_shared/flowBooking.ts / addDays` | [functions/exports](functions/exports.md#export1818) |
| EXPORT1819 | `supabase/functions/_shared/flowBooking.ts / addonOptions` | [functions/exports](functions/exports.md#export1819) |
| EXPORT1820 | `supabase/functions/_shared/flowBooking.ts / allocationIsImmediate` | [functions/exports](functions/exports.md#export1820) |
| EXPORT1821 | `supabase/functions/_shared/flowBooking.ts / availableDateOptions` | [functions/exports](functions/exports.md#export1821) |
| EXPORT1822 | `supabase/functions/_shared/flowBooking.ts / availableGroupDateOptions` | [functions/exports](functions/exports.md#export1822) |
| EXPORT1823 | `supabase/functions/_shared/flowBooking.ts / availableSlotOptions` | [functions/exports](functions/exports.md#export1823) |
| EXPORT1824 | `supabase/functions/_shared/flowBooking.ts / bookingGroupSummary` | [functions/exports](functions/exports.md#export1824) |
| EXPORT1825 | `supabase/functions/_shared/flowBooking.ts / bookingRef` | [functions/exports](functions/exports.md#export1825) |
| EXPORT1826 | `supabase/functions/_shared/flowBooking.ts / bookingSummary` | [functions/exports](functions/exports.md#export1826) |
| EXPORT1827 | `supabase/functions/_shared/flowBooking.ts / confirmBooking` | [functions/exports](functions/exports.md#export1827) |
| EXPORT1828 | `supabase/functions/_shared/flowBooking.ts / confirmGroupBooking` | [functions/exports](functions/exports.md#export1828) |
| EXPORT1829 | `supabase/functions/_shared/flowBooking.ts / formatDateLong` | [functions/exports](functions/exports.md#export1829) |
| EXPORT1830 | `supabase/functions/_shared/flowBooking.ts / groupAllocations` | [functions/exports](functions/exports.md#export1830) |
| EXPORT1831 | `supabase/functions/_shared/flowBooking.ts / groupSlotOptions` | [functions/exports](functions/exports.md#export1831) |
| EXPORT1832 | `supabase/functions/_shared/flowBooking.ts / isBookableOnline` | [functions/exports](functions/exports.md#export1832) |
| EXPORT1833 | `supabase/functions/_shared/flowBooking.ts / listPetOptions` | [functions/exports](functions/exports.md#export1833) |
| EXPORT1834 | `supabase/functions/_shared/flowBooking.ts / petOptions` | [functions/exports](functions/exports.md#export1834) |
| EXPORT1835 | `supabase/functions/_shared/flowBooking.ts / sanitizeDayOverrides` | [functions/exports](functions/exports.md#export1835) |
| EXPORT1836 | `supabase/functions/_shared/flowBooking.ts / serviceName` | [functions/exports](functions/exports.md#export1836) |
| EXPORT1837 | `supabase/functions/_shared/flowBooking.ts / serviceOptions` | [functions/exports](functions/exports.md#export1837) |
| EXPORT1838 | `supabase/functions/_shared/flowBooking.ts / slotOptions` | [functions/exports](functions/exports.md#export1838) |
| EXPORT1839 | `supabase/functions/_shared/flowBooking.ts / toDateStr` | [functions/exports](functions/exports.md#export1839) |
| EXPORT1840 | `supabase/functions/_shared/flowCrypto.ts / decryptFlowRequest` | [functions/exports](functions/exports.md#export1840) |
| EXPORT1841 | `supabase/functions/_shared/flowCrypto.ts / encryptFlowResponse` | [functions/exports](functions/exports.md#export1841) |
| EXPORT1842 | `supabase/functions/_shared/flowCrypto.ts / verifyFlowSignature` | [functions/exports](functions/exports.md#export1842) |
| EXPORT1843 | `supabase/functions/_shared/flowMessage.ts / buildFlowMetaBody` | [functions/exports](functions/exports.md#export1843) |
| EXPORT1844 | `supabase/functions/_shared/flowMessage.ts / validateFlowMessageParams` | [functions/exports](functions/exports.md#export1844) |
| EXPORT1845 | `supabase/functions/_shared/format.ts / formatDateLong` | [functions/exports](functions/exports.md#export1845) |
| EXPORT1846 | `supabase/functions/_shared/format.ts / formatDateShort` | [functions/exports](functions/exports.md#export1846) |
| EXPORT1847 | `supabase/functions/_shared/format.ts / formatTime` | [functions/exports](functions/exports.md#export1847) |
| EXPORT1848 | `supabase/functions/_shared/format.ts / joinNames` | [functions/exports](functions/exports.md#export1848) |
| EXPORT1849 | `supabase/functions/_shared/format.ts / sanitise` | [functions/exports](functions/exports.md#export1849) |
| EXPORT1850 | `supabase/functions/_shared/http.ts / fetchWithTimeout` | [functions/exports](functions/exports.md#export1850) |
| EXPORT1851 | `supabase/functions/_shared/ics-generator.ts / addMinutesToSlot` | [functions/exports](functions/exports.md#export1851) |
| EXPORT1852 | `supabase/functions/_shared/ics-generator.ts / escapeIcsText` | [functions/exports](functions/exports.md#export1852) |
| EXPORT1853 | `supabase/functions/_shared/ics-generator.ts / foldLine` | [functions/exports](functions/exports.md#export1853) |
| EXPORT1854 | `supabase/functions/_shared/ics-generator.ts / formatIcsDateTime` | [functions/exports](functions/exports.md#export1854) |
| EXPORT1855 | `supabase/functions/_shared/ics-generator.ts / formatIcsUtcTimestamp` | [functions/exports](functions/exports.md#export1855) |
| EXPORT1856 | `supabase/functions/_shared/ics-generator.ts / generateVEvent` | [functions/exports](functions/exports.md#export1856) |
| EXPORT1857 | `supabase/functions/_shared/ics-generator.ts / mapStatus` | [functions/exports](functions/exports.md#export1857) |
| EXPORT1858 | `supabase/functions/_shared/ics-generator.ts / wrapCalendar` | [functions/exports](functions/exports.md#export1858) |
| EXPORT1859 | `supabase/functions/_shared/inboundMessage.ts / extractInboundMedia` | [functions/exports](functions/exports.md#export1859) |
| EXPORT1860 | `supabase/functions/_shared/inboundMessage.ts / extractMessageText` | [functions/exports](functions/exports.md#export1860) |
| EXPORT1861 | `supabase/functions/_shared/inboundMessage.ts / flowCompletionRef` | [functions/exports](functions/exports.md#export1861) |
| EXPORT1862 | `supabase/functions/_shared/inboundMessage.ts / isFlowCompletion` | [functions/exports](functions/exports.md#export1862) |
| EXPORT1863 | `supabase/functions/_shared/inboundMessage.ts / mediaFileExtension` | [functions/exports](functions/exports.md#export1863) |
| EXPORT1864 | `supabase/functions/_shared/inboundMessage.ts / mediaTooLargeToStore` | [functions/exports](functions/exports.md#export1864) |
| EXPORT1865 | `supabase/functions/_shared/inboundMessage.ts / reactionFields` | [functions/exports](functions/exports.md#export1865) |
| EXPORT1866 | `supabase/functions/_shared/internalInvoker.ts / createInternalInvoker` | [functions/exports](functions/exports.md#export1866) |
| EXPORT1867 | `supabase/functions/_shared/log.ts / buildLine` | [functions/exports](functions/exports.md#export1867) |
| EXPORT1868 | `supabase/functions/_shared/log.ts / createLogger` | [functions/exports](functions/exports.md#export1868) |
| EXPORT1869 | `supabase/functions/_shared/log.ts / isRequestId` | [functions/exports](functions/exports.md#export1869) |
| EXPORT1870 | `supabase/functions/_shared/log.ts / redact` | [functions/exports](functions/exports.md#export1870) |
| EXPORT1871 | `supabase/functions/_shared/log.ts / resolveRequestId` | [functions/exports](functions/exports.md#export1871) |
| EXPORT1872 | `supabase/functions/_shared/manageBooking.ts / buildRescheduleInitialState` | [functions/exports](functions/exports.md#export1872) |
| EXPORT1873 | `supabase/functions/_shared/manageBooking.ts / formatVisitWhen` | [functions/exports](functions/exports.md#export1873) |
| EXPORT1874 | `supabase/functions/_shared/manageBooking.ts / groupUpcomingBookings` | [functions/exports](functions/exports.md#export1874) |
| EXPORT1875 | `supabase/functions/_shared/manageBooking.ts / isInsideManageCutoff` | [functions/exports](functions/exports.md#export1875) |
| EXPORT1876 | `supabase/functions/_shared/manageBooking.ts / isManageActionBlocked` | [functions/exports](functions/exports.md#export1876) |
| EXPORT1877 | `supabase/functions/_shared/manageBooking.ts / joinNames` | [functions/exports](functions/exports.md#export1877) |
| EXPORT1878 | `supabase/functions/_shared/manageBooking.ts / manageRowId` | [functions/exports](functions/exports.md#export1878) |
| EXPORT1879 | `supabase/functions/_shared/manageBooking.ts / parseManageRowId` | [functions/exports](functions/exports.md#export1879) |
| EXPORT1880 | `supabase/functions/_shared/manageBooking.ts / salonToday` | [functions/exports](functions/exports.md#export1880) |
| EXPORT1881 | `supabase/functions/_shared/manageBooking.ts / serviceName` | [functions/exports](functions/exports.md#export1881) |
| EXPORT1882 | `supabase/functions/_shared/manageBooking.ts / summariseVisit` | [functions/exports](functions/exports.md#export1882) |
| EXPORT1883 | `supabase/functions/_shared/manageBooking.ts / visitStartInstant` | [functions/exports](functions/exports.md#export1883) |
| EXPORT1884 | `supabase/functions/_shared/optOut.ts / decideOptOutSend` | [functions/exports](functions/exports.md#export1884) |
| EXPORT1885 | `supabase/functions/_shared/optOut.ts / isOptOutRequest` | [functions/exports](functions/exports.md#export1885) |
| EXPORT1886 | `supabase/functions/_shared/optOut.ts / phoneMatchKey` | [functions/exports](functions/exports.md#export1886) |
| EXPORT1887 | `supabase/functions/_shared/optOut.ts / phoneMatchPattern` | [functions/exports](functions/exports.md#export1887) |
| EXPORT1888 | `supabase/functions/_shared/optOut.ts / ukNationalDigits` | [functions/exports](functions/exports.md#export1888) |
| EXPORT1889 | `supabase/functions/_shared/optOut.ts / ukPhoneMatchPattern` | [functions/exports](functions/exports.md#export1889) |
| EXPORT1890 | `supabase/functions/_shared/pipelineHealth.ts / buildPipelineHealthLine` | [functions/exports](functions/exports.md#export1890) |
| EXPORT1891 | `supabase/functions/_shared/pipelineHealth.ts / parsePipelineHealthCounts` | [functions/exports](functions/exports.md#export1891) |
| EXPORT1892 | `supabase/functions/_shared/pipelineHealth.ts / pipelineHealthIsClean` | [functions/exports](functions/exports.md#export1892) |
| EXPORT1893 | `supabase/functions/_shared/recipients.ts / bookingCancellationSkipReason` | [functions/exports](functions/exports.md#export1893) |
| EXPORT1894 | `supabase/functions/_shared/recipients.ts / bookingConfirmationSkipReason` | [functions/exports](functions/exports.md#export1894) |
| EXPORT1895 | `supabase/functions/_shared/recipients.ts / channelAvailableFor` | [functions/exports](functions/exports.md#export1895) |
| EXPORT1896 | `supabase/functions/_shared/recipients.ts / fetchHumansByIds` | [functions/exports](functions/exports.md#export1896) |
| EXPORT1897 | `supabase/functions/_shared/recipients.ts / pickChannel` | [functions/exports](functions/exports.md#export1897) |
| EXPORT1898 | `supabase/functions/_shared/recipients.ts / recipientIdsForBooking` | [functions/exports](functions/exports.md#export1898) |
| EXPORT1899 | `supabase/functions/_shared/recipients.ts / reportStaffRescheduleReplacement` | [functions/exports](functions/exports.md#export1899) |
| EXPORT1900 | `supabase/functions/_shared/recipients.ts / resolveConfirmationChannel` | [functions/exports](functions/exports.md#export1900) |
| EXPORT1901 | `supabase/functions/_shared/recipients.ts / staffRescheduleReplacementWarning` | [functions/exports](functions/exports.md#export1901) |
| EXPORT1902 | `supabase/functions/_shared/reminderConfirmation.ts / detectReplyConfirmation` | [functions/exports](functions/exports.md#export1902) |
| EXPORT1903 | `supabase/functions/_shared/reminderConfirmation.ts / hasConfirmationBlocker` | [functions/exports](functions/exports.md#export1903) |
| EXPORT1904 | `supabase/functions/_shared/reminderConfirmation.ts / latestReplyConfirmation` | [functions/exports](functions/exports.md#export1904) |
| EXPORT1905 | `supabase/functions/_shared/reminderPush.ts / interpretApnsSend` | [functions/exports](functions/exports.md#export1905) |
| EXPORT1906 | `supabase/functions/_shared/reminderPush.ts / postApnsSend` | [functions/exports](functions/exports.md#export1906) |
| EXPORT1907 | `supabase/functions/_shared/reminderPush.ts / reminderPushBody` | [functions/exports](functions/exports.md#export1907) |
| EXPORT1908 | `supabase/functions/_shared/reminderPush.ts / reminderPushBookingId` | [functions/exports](functions/exports.md#export1908) |
| EXPORT1909 | `supabase/functions/_shared/reminderPush.ts / reminderPushConfirmTarget` | [functions/exports](functions/exports.md#export1909) |
| EXPORT1910 | `supabase/functions/_shared/salonConstants.ts / bookedOrNullStatusOr` | [functions/exports](functions/exports.md#export1910) |
| EXPORT1911 | `supabase/functions/_shared/salonConstants.ts / buildSlotGrid` | [functions/exports](functions/exports.md#export1911) |
| EXPORT1912 | `supabase/functions/_shared/salonConstants.ts / isActiveBooking` | [functions/exports](functions/exports.md#export1912) |
| EXPORT1913 | `supabase/functions/_shared/salonConstants.ts / isServiceAllowedForSize` | [functions/exports](functions/exports.md#export1913) |
| EXPORT1914 | `supabase/functions/_shared/salonConstants.ts / keepingNullStatusOr` | [functions/exports](functions/exports.md#export1914) |
| EXPORT1915 | `supabase/functions/_shared/salonConstants.ts / occupyingStatusOr` | [functions/exports](functions/exports.md#export1915) |
| EXPORT1916 | `supabase/functions/_shared/salonConstants.ts / priceLabel` | [functions/exports](functions/exports.md#export1916) |
| EXPORT1917 | `supabase/functions/_shared/salonConstants.ts / priceString` | [functions/exports](functions/exports.md#export1917) |
| EXPORT1918 | `supabase/functions/_shared/salonConstants.ts / slotLabel` | [functions/exports](functions/exports.md#export1918) |
| EXPORT1919 | `supabase/functions/_shared/sendIdentity.ts / checkSendIdentity` | [functions/exports](functions/exports.md#export1919) |
| EXPORT1920 | `supabase/functions/_shared/sendIdentity.ts / observeSendIdentity` | [functions/exports](functions/exports.md#export1920) |
| EXPORT1921 | `supabase/functions/_shared/sendOutcome.ts / classifyProviderResponse` | [functions/exports](functions/exports.md#export1921) |
| EXPORT1922 | `supabase/functions/_shared/sendOutcome.ts / failedSendMayHaveGone` | [functions/exports](functions/exports.md#export1922) |
| EXPORT1923 | `supabase/functions/_shared/sendOutcome.ts / isUnknownOutcomeBody` | [functions/exports](functions/exports.md#export1923) |
| EXPORT1924 | `supabase/functions/_shared/sendOutcome.ts / isUnknownOutcomeLogMessage` | [functions/exports](functions/exports.md#export1924) |
| EXPORT1925 | `supabase/functions/_shared/sendOutcome.ts / sendCallMayHaveGone` | [functions/exports](functions/exports.md#export1925) |
| EXPORT1926 | `supabase/functions/_shared/sendOutcome.ts / unknownOutcomeLogMessage` | [functions/exports](functions/exports.md#export1926) |
| EXPORT1927 | `supabase/functions/_shared/slackAlertWindow.ts / decidePosting` | [functions/exports](functions/exports.md#export1927) |
| EXPORT1928 | `supabase/functions/_shared/slackAlertWindow.ts / isQueuedAlertStale` | [functions/exports](functions/exports.md#export1928) |
| EXPORT1929 | `supabase/functions/_shared/slackAlertWindow.ts / isWithinPostingWindow` | [functions/exports](functions/exports.md#export1929) |
| EXPORT1930 | `supabase/functions/_shared/slackAlertWindow.ts / londonDatePlus` | [functions/exports](functions/exports.md#export1930) |
| EXPORT1931 | `supabase/functions/_shared/slackAlertWindow.ts / londonWallClock` | [functions/exports](functions/exports.md#export1931) |
| EXPORT1932 | `supabase/functions/_shared/slackAlertWindow.ts / qualifiesForImmediatePost` | [functions/exports](functions/exports.md#export1932) |
| EXPORT1933 | `supabase/functions/_shared/slackMessage.ts / alertBookingDate` | [functions/exports](functions/exports.md#export1933) |
| EXPORT1934 | `supabase/functions/_shared/slackMessage.ts / alertBookingId` | [functions/exports](functions/exports.md#export1934) |
| EXPORT1935 | `supabase/functions/_shared/slackMessage.ts / alertConversationId` | [functions/exports](functions/exports.md#export1935) |
| EXPORT1936 | `supabase/functions/_shared/slackMessage.ts / bookingLink` | [functions/exports](functions/exports.md#export1936) |
| EXPORT1937 | `supabase/functions/_shared/slackMessage.ts / buildAlertBody` | [functions/exports](functions/exports.md#export1937) |
| EXPORT1938 | `supabase/functions/_shared/slackMessage.ts / buildAlertText` | [functions/exports](functions/exports.md#export1938) |
| EXPORT1939 | `supabase/functions/_shared/slackMessage.ts / buildDedupeKey` | [functions/exports](functions/exports.md#export1939) |
| EXPORT1940 | `supabase/functions/_shared/slackMessage.ts / conversationLink` | [functions/exports](functions/exports.md#export1940) |
| EXPORT1941 | `supabase/functions/_shared/slackMessage.ts / describeDog` | [functions/exports](functions/exports.md#export1941) |
| EXPORT1942 | `supabase/functions/_shared/slackMessage.ts / summaryShape` | [functions/exports](functions/exports.md#export1942) |
| EXPORT1943 | `supabase/functions/_shared/smsDelivery.ts / applySmsStatus` | [functions/exports](functions/exports.md#export1943) |
| EXPORT1944 | `supabase/functions/_shared/smsDelivery.ts / classifyTwilioStatus` | [functions/exports](functions/exports.md#export1944) |
| EXPORT1945 | `supabase/functions/_shared/smsDelivery.ts / describeTwilioError` | [functions/exports](functions/exports.md#export1945) |
| EXPORT1946 | `supabase/functions/_shared/smsDelivery.ts / essentialKind` | [functions/exports](functions/exports.md#export1946) |
| EXPORT1947 | `supabase/functions/_shared/smsDelivery.ts / shouldApplyStatus` | [functions/exports](functions/exports.md#export1947) |
| EXPORT1948 | `supabase/functions/_shared/smsDelivery.ts / smsFailureLine` | [functions/exports](functions/exports.md#export1948) |
| EXPORT1949 | `supabase/functions/_shared/smsStop.ts / isRecipientUnsubscribed` | [functions/exports](functions/exports.md#export1949) |
| EXPORT1950 | `supabase/functions/_shared/smsStop.ts / isSmsOptedOutOnNumber` | [functions/exports](functions/exports.md#export1950) |
| EXPORT1951 | `supabase/functions/_shared/smsStop.ts / recordSmsStop` | [functions/exports](functions/exports.md#export1951) |
| EXPORT1952 | `supabase/functions/_shared/squareClient.ts / createSquarePayment` | [functions/exports](functions/exports.md#export1952) |
| EXPORT1953 | `supabase/functions/_shared/squareClient.ts / depositsEnabled` | [functions/exports](functions/exports.md#export1953) |
| EXPORT1954 | `supabase/functions/_shared/squareClient.ts / refundSquarePayment` | [functions/exports](functions/exports.md#export1954) |
| EXPORT1955 | `supabase/functions/_shared/squareClient.ts / squareApiBase` | [functions/exports](functions/exports.md#export1955) |
| EXPORT1956 | `supabase/functions/_shared/squareClient.ts / squareConfigured` | [functions/exports](functions/exports.md#export1956) |
| EXPORT1957 | `supabase/functions/_shared/squareDepositRefund.ts / executeDepositRefund` | [functions/exports](functions/exports.md#export1957) |
| EXPORT1958 | `supabase/functions/_shared/squareSignature.ts / computeSquareSignature` | [functions/exports](functions/exports.md#export1958) |
| EXPORT1959 | `supabase/functions/_shared/squareSignature.ts / isValidSquareSignature` | [functions/exports](functions/exports.md#export1959) |
| EXPORT1960 | `supabase/functions/_shared/squareTerminal.ts / cancelReasonFromError` | [functions/exports](functions/exports.md#export1960) |
| EXPORT1961 | `supabase/functions/_shared/squareTerminal.ts / cancelTerminalCheckout` | [functions/exports](functions/exports.md#export1961) |
| EXPORT1962 | `supabase/functions/_shared/squareTerminal.ts / createTerminalCheckout` | [functions/exports](functions/exports.md#export1962) |
| EXPORT1963 | `supabase/functions/_shared/squareTerminal.ts / formatCancelError` | [functions/exports](functions/exports.md#export1963) |
| EXPORT1964 | `supabase/functions/_shared/squareTerminal.ts / getTerminalCheckout` | [functions/exports](functions/exports.md#export1964) |
| EXPORT1965 | `supabase/functions/_shared/squareTerminal.ts / isExpiredAttempt` | [functions/exports](functions/exports.md#export1965) |
| EXPORT1966 | `supabase/functions/_shared/squareTerminal.ts / isTimedOutAttempt` | [functions/exports](functions/exports.md#export1966) |
| EXPORT1967 | `supabase/functions/_shared/squareTerminal.ts / terminalConfigured` | [functions/exports](functions/exports.md#export1967) |
| EXPORT1968 | `supabase/functions/_shared/squareTerminal.ts / terminalDeviceId` | [functions/exports](functions/exports.md#export1968) |
| EXPORT1969 | `supabase/functions/_shared/squareTerminal.ts / terminalEnabled` | [functions/exports](functions/exports.md#export1969) |
| EXPORT1970 | `supabase/functions/_shared/squareTerminal.ts / verifiedTerminalPayment` | [functions/exports](functions/exports.md#export1970) |
| EXPORT1971 | `supabase/functions/_shared/staffCollectionClaim.ts / withStaffCollectionClaim` | [functions/exports](functions/exports.md#export1971) |
| EXPORT1972 | `supabase/functions/_shared/staffFollowUp.ts / customerDisplayName` | [functions/exports](functions/exports.md#export1972) |
| EXPORT1973 | `supabase/functions/_shared/staffFollowUp.ts / followUpTodoText` | [functions/exports](functions/exports.md#export1973) |
| EXPORT1974 | `supabase/functions/_shared/staffFollowUp.ts / isStopReason` | [functions/exports](functions/exports.md#export1974) |
| EXPORT1975 | `supabase/functions/_shared/staffFollowUp.ts / raiseFollowUpTodo` | [functions/exports](functions/exports.md#export1975) |
| EXPORT1976 | `supabase/functions/_shared/staffPush.ts / buildStaffApnsMessage` | [functions/exports](functions/exports.md#export1976) |
| EXPORT1977 | `supabase/functions/_shared/staffPush.ts / buildStaffPushMessage` | [functions/exports](functions/exports.md#export1977) |
| EXPORT1978 | `supabase/functions/_shared/staffPush.ts / isStaffEventType` | [functions/exports](functions/exports.md#export1978) |
| EXPORT1979 | `supabase/functions/_shared/staffPush.ts / reconcilePushDeliveries` | [functions/exports](functions/exports.md#export1979) |
| EXPORT1980 | `supabase/functions/_shared/staffPush.ts / selectApnsRecipients` | [functions/exports](functions/exports.md#export1980) |
| EXPORT1981 | `supabase/functions/_shared/staffPush.ts / selectRecipients` | [functions/exports](functions/exports.md#export1981) |
| EXPORT1982 | `supabase/functions/_shared/templates.ts / mapMetaStatus` | [functions/exports](functions/exports.md#export1982) |
| EXPORT1983 | `supabase/functions/_shared/templates.ts / mapTemplateStatusEvent` | [functions/exports](functions/exports.md#export1983) |
| EXPORT1984 | `supabase/functions/_shared/templates.ts / normaliseCategory` | [functions/exports](functions/exports.md#export1984) |
| EXPORT1985 | `supabase/functions/_shared/templates.ts / normaliseTemplateLanguage` | [functions/exports](functions/exports.md#export1985) |
| EXPORT1986 | `supabase/functions/_shared/templates.ts / parseTemplateStatusEvent` | [functions/exports](functions/exports.md#export1986) |
| EXPORT1987 | `supabase/functions/_shared/testSupport/statefulDb.ts / fake` | [functions/exports](functions/exports.md#export1987) |
| EXPORT1988 | `supabase/functions/_shared/twilio.ts / normaliseUkPhone` | [functions/exports](functions/exports.md#export1988) |
| EXPORT1989 | `supabase/functions/_shared/twilio.ts / sendSms` | [functions/exports](functions/exports.md#export1989) |
| EXPORT1990 | `supabase/functions/_shared/twilio.ts / sendSmsBoolean` | [functions/exports](functions/exports.md#export1990) |
| EXPORT1991 | `supabase/functions/_shared/twilio.ts / sendWhatsApp` | [functions/exports](functions/exports.md#export1991) |
| EXPORT1992 | `supabase/functions/_shared/twilio.ts / sendWhatsAppBoolean` | [functions/exports](functions/exports.md#export1992) |
| EXPORT1993 | `supabase/functions/_shared/twilioDelivery.ts / isDeliveryUnconfirmed` | [functions/exports](functions/exports.md#export1993) |
| EXPORT1994 | `supabase/functions/_shared/twilioDelivery.ts / notificationLogPatchForTwilioWhatsApp` | [functions/exports](functions/exports.md#export1994) |
| EXPORT1995 | `supabase/functions/_shared/twilioSignature.ts / computeTwilioSignature` | [functions/exports](functions/exports.md#export1995) |
| EXPORT1996 | `supabase/functions/_shared/twilioSignature.ts / isValidTwilioSignature` | [functions/exports](functions/exports.md#export1996) |
| EXPORT1997 | `supabase/functions/_shared/webhook-auth.ts / isAuthorizedWebhook` | [functions/exports](functions/exports.md#export1997) |
| EXPORT1998 | `supabase/functions/_shared/webhook-auth.ts / timingSafeEqualHeader` | [functions/exports](functions/exports.md#export1998) |
| EXPORT1999 | `supabase/functions/_shared/webpush.ts / base64UrlToUint8Array` | [functions/exports](functions/exports.md#export1999) |
| EXPORT2000 | `supabase/functions/_shared/webpush.ts / buildVapidJwt` | [functions/exports](functions/exports.md#export2000) |
| EXPORT2001 | `supabase/functions/_shared/webpush.ts / encryptPayload` | [functions/exports](functions/exports.md#export2001) |
| EXPORT2002 | `supabase/functions/_shared/webpush.ts / sendWebPush` | [functions/exports](functions/exports.md#export2002) |
| EXPORT2003 | `supabase/functions/_shared/webpush.ts / uint8ArrayToBase64Url` | [functions/exports](functions/exports.md#export2003) |
| EXPORT2004 | `supabase/functions/_shared/whatsappMedia.ts / fetchAndStoreInboundMedia` | [functions/exports](functions/exports.md#export2004) |
| EXPORT2005 | `supabase/functions/apns-send/handler.ts / createApnsSendHandler` | [functions/exports](functions/exports.md#export2005) |
| EXPORT2006 | `supabase/functions/apns-send/handler.ts / handleApnsSend` | [functions/exports](functions/exports.md#export2006) |
| EXPORT2007 | `supabase/functions/apns-send/handler.ts / parseApnsSendBody` | [functions/exports](functions/exports.md#export2007) |
| EXPORT2008 | `supabase/functions/apply-customer-confirm/handler.ts / handleApplyCustomerConfirm` | [functions/exports](functions/exports.md#export2008) |
| EXPORT2009 | `supabase/functions/calendar-feed/handler.ts / handleCalendarFeed` | [functions/exports](functions/exports.md#export2009) |
| EXPORT2010 | `supabase/functions/calendar-ics/handler.ts / handleCalendarIcs` | [functions/exports](functions/exports.md#export2010) |
| EXPORT2011 | `supabase/functions/customer-phone-on-file/handler.ts / handleCustomerPhoneOnFile` | [functions/exports](functions/exports.md#export2011) |
| EXPORT2012 | `supabase/functions/emergency-rebooking-invite/handler.ts / createEmergencyRebookingInviteHandler` | [functions/exports](functions/exports.md#export2012) |
| EXPORT2013 | `supabase/functions/emergency-rebooking-invite/handler.ts / handleEmergencyRebookingInvite` | [functions/exports](functions/exports.md#export2013) |
| EXPORT2014 | `supabase/functions/emergency-rebooking-invite/handler.ts / hashInvitationToken` | [functions/exports](functions/exports.md#export2014) |
| EXPORT2015 | `supabase/functions/emergency-rebooking-invite/handler.ts / verifyEmergencyInvitationToken` | [functions/exports](functions/exports.md#export2015) |
| EXPORT2016 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / drainEmergencyClosure` | [functions/exports](functions/exports.md#export2016) |
| EXPORT2017 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / invitationSmsText` | [functions/exports](functions/exports.md#export2017) |
| EXPORT2018 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / invitationTemplateParams` | [functions/exports](functions/exports.md#export2018) |
| EXPORT2019 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / recoverEmergencyInvitations` | [functions/exports](functions/exports.md#export2019) |
| EXPORT2020 | `supabase/functions/emergency-rebooking-notify/dispatch.ts / whatsappTemplateReady` | [functions/exports](functions/exports.md#export2020) |
| EXPORT2021 | `supabase/functions/emergency-rebooking-notify/handler.ts / createEmergencyNotifyHandler` | [functions/exports](functions/exports.md#export2021) |
| EXPORT2022 | `supabase/functions/emergency-rebooking-notify/handler.ts / handleEmergencyRebookingNotify` | [functions/exports](functions/exports.md#export2022) |
| EXPORT2023 | `supabase/functions/notify-booking-cancelled/handler.ts / cancellationAppointmentWhen` | [functions/exports](functions/exports.md#export2023) |
| EXPORT2024 | `supabase/functions/notify-booking-cancelled/handler.ts / cancellationCause` | [functions/exports](functions/exports.md#export2024) |
| EXPORT2025 | `supabase/functions/notify-booking-cancelled/handler.ts / cancellationNotice` | [functions/exports](functions/exports.md#export2025) |
| EXPORT2026 | `supabase/functions/notify-booking-cancelled/handler.ts / cancellationWhatsAppEnabled` | [functions/exports](functions/exports.md#export2026) |
| EXPORT2027 | `supabase/functions/notify-booking-cancelled/handler.ts / handleBookingCancelled` | [functions/exports](functions/exports.md#export2027) |
| EXPORT2028 | `supabase/functions/notify-booking-cancelled/handler.ts / isSalonCancellation` | [functions/exports](functions/exports.md#export2028) |
| EXPORT2029 | `supabase/functions/notify-staff/handler.ts / createNotifyStaffHandler` | [functions/exports](functions/exports.md#export2029) |
| EXPORT2030 | `supabase/functions/notify-staff/handler.ts / handleNotifyStaff` | [functions/exports](functions/exports.md#export2030) |
| EXPORT2031 | `supabase/functions/notify-waitlist-joined/handler.ts / handleWaitlistJoined` | [functions/exports](functions/exports.md#export2031) |
| EXPORT2032 | `supabase/functions/postcode-lookup/input.ts / normalisePostcode` | [functions/exports](functions/exports.md#export2032) |
| EXPORT2033 | `supabase/functions/postcode-lookup/input.ts / parseLookupInput` | [functions/exports](functions/exports.md#export2033) |
| EXPORT2034 | `supabase/functions/postcode-lookup/provider.ts / lookupAddresses` | [functions/exports](functions/exports.md#export2034) |
| EXPORT2035 | `supabase/functions/postcode-lookup/provider.ts / providerErrorCode` | [functions/exports](functions/exports.md#export2035) |
| EXPORT2036 | `supabase/functions/register-device-token/handler.ts / createRegisterDeviceTokenHandler` | [functions/exports](functions/exports.md#export2036) |
| EXPORT2037 | `supabase/functions/register-device-token/handler.ts / handleRegisterDeviceToken` | [functions/exports](functions/exports.md#export2037) |
| EXPORT2038 | `supabase/functions/register-device-token/handler.ts / parseRegisterBody` | [functions/exports](functions/exports.md#export2038) |
| EXPORT2039 | `supabase/functions/reminder-sms-fallback/handler.ts / handleSmsFallback` | [functions/exports](functions/exports.md#export2039) |
| EXPORT2040 | `supabase/functions/reminder-sms-fallback/handler.ts / noticeStillRelevant` | [functions/exports](functions/exports.md#export2040) |
| EXPORT2041 | `supabase/functions/reminder-sms-fallback/handler.ts / smsGroupKey` | [functions/exports](functions/exports.md#export2041) |
| EXPORT2042 | `supabase/functions/sms-send/handler.ts / handleSendRequest` | [functions/exports](functions/exports.md#export2042) |
| EXPORT2043 | `supabase/functions/square-deposit-charge/handler.ts / createSquareDepositChargeHandler` | [functions/exports](functions/exports.md#export2043) |
| EXPORT2044 | `supabase/functions/square-deposit-charge/handler.ts / handleSquareDepositCharge` | [functions/exports](functions/exports.md#export2044) |
| EXPORT2045 | `supabase/functions/square-deposit-charge/handler.ts / validateChargeBody` | [functions/exports](functions/exports.md#export2045) |
| EXPORT2046 | `supabase/functions/square-deposit-refund/handler.ts / createSquareDepositRefundHandler` | [functions/exports](functions/exports.md#export2046) |
| EXPORT2047 | `supabase/functions/square-deposit-refund/handler.ts / handleSquareDepositRefund` | [functions/exports](functions/exports.md#export2047) |
| EXPORT2048 | `supabase/functions/square-deposit-staff/handler.ts / createSquareDepositStaffHandler` | [functions/exports](functions/exports.md#export2048) |
| EXPORT2049 | `supabase/functions/square-deposit-staff/handler.ts / handleSquareDepositStaff` | [functions/exports](functions/exports.md#export2049) |
| EXPORT2050 | `supabase/functions/square-deposit-staff/handler.ts / validateStaffBody` | [functions/exports](functions/exports.md#export2050) |
| EXPORT2051 | `supabase/functions/square-deposit-webhook/handler.ts / createSquareDepositWebhookHandler` | [functions/exports](functions/exports.md#export2051) |
| EXPORT2052 | `supabase/functions/square-deposit-webhook/handler.ts / handleSquareDepositWebhook` | [functions/exports](functions/exports.md#export2052) |
| EXPORT2053 | `supabase/functions/square-terminal/handler.ts / createSquareTerminalHandler` | [functions/exports](functions/exports.md#export2053) |
| EXPORT2054 | `supabase/functions/square-terminal/handler.ts / handleSquareTerminal` | [functions/exports](functions/exports.md#export2054) |
| EXPORT2055 | `supabase/functions/square-terminal/handler.ts / validateTerminalBody` | [functions/exports](functions/exports.md#export2055) |
| EXPORT2056 | `supabase/functions/staff-invite/handler.ts / createStaffInviteHandler` | [functions/exports](functions/exports.md#export2056) |
| EXPORT2057 | `supabase/functions/staff-invite/handler.ts / handleStaffInvite` | [functions/exports](functions/exports.md#export2057) |
| EXPORT2058 | `supabase/functions/staff-invite/handler.ts / validateInviteInput` | [functions/exports](functions/exports.md#export2058) |
| EXPORT2059 | `supabase/functions/twilio-status/handler.ts / handleTwilioStatus` | [functions/exports](functions/exports.md#export2059) |
| EXPORT2060 | `supabase/functions/whatsapp-agent/handler.ts / handleAgentRequest` | [functions/exports](functions/exports.md#export2060) |
| EXPORT2061 | `supabase/functions/whatsapp-agent/handler.ts / parseExtractedState` | [functions/exports](functions/exports.md#export2061) |
| EXPORT2062 | `supabase/functions/whatsapp-flow-endpoint/clientError.ts / clientErrorNotice` | [functions/exports](functions/exports.md#export2062) |
| EXPORT2063 | `supabase/functions/whatsapp-flow-endpoint/db.ts / cancelOldBookingForReschedule` | [functions/exports](functions/exports.md#export2063) |
| EXPORT2064 | `supabase/functions/whatsapp-flow-endpoint/db.ts / completeSession` | [functions/exports](functions/exports.md#export2064) |
| EXPORT2065 | `supabase/functions/whatsapp-flow-endpoint/db.ts / createServiceClient` | [functions/exports](functions/exports.md#export2065) |
| EXPORT2066 | `supabase/functions/whatsapp-flow-endpoint/db.ts / failSession` | [functions/exports](functions/exports.md#export2066) |
| EXPORT2067 | `supabase/functions/whatsapp-flow-endpoint/db.ts / getActiveOwnedBookings` | [functions/exports](functions/exports.md#export2067) |
| EXPORT2068 | `supabase/functions/whatsapp-flow-endpoint/db.ts / loadCommittedRescheduleReceipt` | [functions/exports](functions/exports.md#export2068) |
| EXPORT2069 | `supabase/functions/whatsapp-flow-endpoint/db.ts / loadSession` | [functions/exports](functions/exports.md#export2069) |
| EXPORT2070 | `supabase/functions/whatsapp-flow-endpoint/db.ts / makeFlowDb` | [functions/exports](functions/exports.md#export2070) |
| EXPORT2071 | `supabase/functions/whatsapp-flow-endpoint/db.ts / saveSession` | [functions/exports](functions/exports.md#export2071) |
| EXPORT2072 | `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts / gateFlowSession` | [functions/exports](functions/exports.md#export2072) |
| EXPORT2073 | `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts / handleRescheduleConfirm` | [functions/exports](functions/exports.md#export2073) |
| EXPORT2074 | `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts / reviewedBookingSnapshotsEqual` | [functions/exports](functions/exports.md#export2074) |
| EXPORT2075 | `supabase/functions/whatsapp-send/confirmationCompletes.ts / completeConversationAfterConfirmation` | [functions/exports](functions/exports.md#export2075) |
| EXPORT2076 | `supabase/functions/whatsapp-send/handler.ts / handleSendRequest` | [functions/exports](functions/exports.md#export2076) |
| EXPORT2077 | `supabase/functions/whatsapp-send/staffReschedule.ts / dispatchStaffReschedule` | [functions/exports](functions/exports.md#export2077) |
| EXPORT2078 | `supabase/functions/whatsapp-send/staffReschedule.ts / recoverStaffReschedules` | [functions/exports](functions/exports.md#export2078) |
| EXPORT2079 | `supabase/functions/whatsapp-send/staffReschedule.ts / rescheduleSmsText` | [functions/exports](functions/exports.md#export2079) |
| EXPORT2080 | `supabase/functions/whatsapp-send/staffReschedule.ts / rescheduleTemplateParams` | [functions/exports](functions/exports.md#export2080) |
| EXPORT2081 | `website/src/App.jsx / MarketingApp` | [functions/exports](functions/exports.md#export2081) |
| EXPORT2082 | `website/src/App.jsx / default` | [functions/exports](functions/exports.md#export2082) |
| EXPORT2083 | `website/src/components/BackgroundSticker.jsx / default` | [functions/exports](functions/exports.md#export2083) |
| EXPORT2084 | `website/src/components/BrandIcons.jsx / BrushIcon` | [functions/exports](functions/exports.md#export2084) |
| EXPORT2085 | `website/src/components/BrandIcons.jsx / CalendarCycleIcon` | [functions/exports](functions/exports.md#export2085) |
| EXPORT2086 | `website/src/components/BrandIcons.jsx / ChecklistIcon` | [functions/exports](functions/exports.md#export2086) |
| EXPORT2087 | `website/src/components/BrandIcons.jsx / DogWalkIcon` | [functions/exports](functions/exports.md#export2087) |
| EXPORT2088 | `website/src/components/BrandIcons.jsx / MapPinTrailIcon` | [functions/exports](functions/exports.md#export2088) |
| EXPORT2089 | `website/src/components/BrandIcons.jsx / ParkingIcon` | [functions/exports](functions/exports.md#export2089) |
| EXPORT2090 | `website/src/components/BrandIcons.jsx / PetShopIcon` | [functions/exports](functions/exports.md#export2090) |
| EXPORT2091 | `website/src/components/BrandIcons.jsx / PetSitterIcon` | [functions/exports](functions/exports.md#export2091) |
| EXPORT2092 | `website/src/components/BrandIcons.jsx / RouteClockIcon` | [functions/exports](functions/exports.md#export2092) |
| EXPORT2093 | `website/src/components/BrandIcons.jsx / VetIcon` | [functions/exports](functions/exports.md#export2093) |
| EXPORT2094 | `website/src/components/CookieConsent.jsx / default` | [functions/exports](functions/exports.md#export2094) |
| EXPORT2095 | `website/src/components/DogSilhouette.jsx / default` | [functions/exports](functions/exports.md#export2095) |
| EXPORT2096 | `website/src/components/ErrorBoundary.jsx / default.componentDidCatch` | [functions/exports](functions/exports.md#export2096) |
| EXPORT2097 | `website/src/components/ErrorBoundary.jsx / default.getDerivedStateFromError` | [functions/exports](functions/exports.md#export2097) |
| EXPORT2098 | `website/src/components/ErrorBoundary.jsx / default.render` | [functions/exports](functions/exports.md#export2098) |
| EXPORT2099 | `website/src/components/ExternalRedirect.jsx / default` | [functions/exports](functions/exports.md#export2099) |
| EXPORT2100 | `website/src/components/FadeIn.jsx / default` | [functions/exports](functions/exports.md#export2100) |
| EXPORT2101 | `website/src/components/GoogleReviews.jsx / default` | [functions/exports](functions/exports.md#export2101) |
| EXPORT2102 | `website/src/components/GuideLinks.jsx / default` | [functions/exports](functions/exports.md#export2102) |
| EXPORT2103 | `website/src/components/HolidayNoticeCard.jsx / default` | [functions/exports](functions/exports.md#export2103) |
| EXPORT2104 | `website/src/components/LandingPopup.jsx / default` | [functions/exports](functions/exports.md#export2104) |
| EXPORT2105 | `website/src/components/MagneticButton.jsx / default` | [functions/exports](functions/exports.md#export2105) |
| EXPORT2106 | `website/src/components/MobileQuickActions.jsx / default` | [functions/exports](functions/exports.md#export2106) |
| EXPORT2107 | `website/src/components/OpenDaysCalendar.jsx / default` | [functions/exports](functions/exports.md#export2107) |
| EXPORT2108 | `website/src/components/ParallaxSection.jsx / default` | [functions/exports](functions/exports.md#export2108) |
| EXPORT2109 | `website/src/components/PawPrint.jsx / default` | [functions/exports](functions/exports.md#export2109) |
| EXPORT2110 | `website/src/components/PolaroidImage.jsx / default` | [functions/exports](functions/exports.md#export2110) |
| EXPORT2111 | `website/src/components/ProcessTimeline.jsx / default` | [functions/exports](functions/exports.md#export2111) |
| EXPORT2112 | `website/src/components/ResponsiveImage.jsx / default` | [functions/exports](functions/exports.md#export2112) |
| EXPORT2113 | `website/src/components/ScrollRestoration.jsx / default` | [functions/exports](functions/exports.md#export2113) |
| EXPORT2114 | `website/src/components/ScrollToTop.jsx / default` | [functions/exports](functions/exports.md#export2114) |
| EXPORT2115 | `website/src/components/SectionDivider.jsx / default` | [functions/exports](functions/exports.md#export2115) |
| EXPORT2116 | `website/src/components/ServiceCard.jsx / SizeGuide` | [functions/exports](functions/exports.md#export2116) |
| EXPORT2117 | `website/src/components/ServiceCard.jsx / SizePrices` | [functions/exports](functions/exports.md#export2117) |
| EXPORT2118 | `website/src/components/ServiceCard.jsx / default` | [functions/exports](functions/exports.md#export2118) |
| EXPORT2119 | `website/src/components/ServiceIcons.jsx / BathtubIcon` | [functions/exports](functions/exports.md#export2119) |
| EXPORT2120 | `website/src/components/ServiceIcons.jsx / DogBrushIcon` | [functions/exports](functions/exports.md#export2120) |
| EXPORT2121 | `website/src/components/ServiceIcons.jsx / EarIcon` | [functions/exports](functions/exports.md#export2121) |
| EXPORT2122 | `website/src/components/ServiceIcons.jsx / GlandIcon` | [functions/exports](functions/exports.md#export2122) |
| EXPORT2123 | `website/src/components/ServiceIcons.jsx / NailIcon` | [functions/exports](functions/exports.md#export2123) |
| EXPORT2124 | `website/src/components/ServiceIcons.jsx / PuppyIcon` | [functions/exports](functions/exports.md#export2124) |
| EXPORT2125 | `website/src/components/ServiceIcons.jsx / ScissorsIcon` | [functions/exports](functions/exports.md#export2125) |
| EXPORT2126 | `website/src/components/SmarterDogHomepage.jsx / default` | [functions/exports](functions/exports.md#export2126) |
| EXPORT2127 | `website/src/components/pages/CommunityPage.jsx / default` | [functions/exports](functions/exports.md#export2127) |
| EXPORT2128 | `website/src/components/pages/FAQPage.jsx / default` | [functions/exports](functions/exports.md#export2128) |
| EXPORT2129 | `website/src/components/pages/MattedCoatPolicyPage.jsx / default` | [functions/exports](functions/exports.md#export2129) |
| EXPORT2130 | `website/src/components/pages/NeedGuide.jsx / SalonFactsNote` | [functions/exports](functions/exports.md#export2130) |
| EXPORT2131 | `website/src/components/pages/NeedGuide.jsx / default` | [functions/exports](functions/exports.md#export2131) |
| EXPORT2132 | `website/src/components/pages/NotFoundPage.jsx / default` | [functions/exports](functions/exports.md#export2132) |
| EXPORT2133 | `website/src/components/pages/OurApproachPage.jsx / default` | [functions/exports](functions/exports.md#export2133) |
| EXPORT2134 | `website/src/components/pages/PrivacyPolicyPage.jsx / default` | [functions/exports](functions/exports.md#export2134) |
| EXPORT2135 | `website/src/components/pages/ServicesPage.jsx / default` | [functions/exports](functions/exports.md#export2135) |
| EXPORT2136 | `website/src/components/pages/SupportPage.jsx / default` | [functions/exports](functions/exports.md#export2136) |
| EXPORT2137 | `website/src/components/pages/TermsPage.jsx / default` | [functions/exports](functions/exports.md#export2137) |
| EXPORT2138 | `website/src/components/sections/AIConciergeSection.jsx / default` | [functions/exports](functions/exports.md#export2138) |
| EXPORT2139 | `website/src/components/sections/AftercareGuidesSection.jsx / default` | [functions/exports](functions/exports.md#export2139) |
| EXPORT2140 | `website/src/components/sections/CTASection.jsx / default` | [functions/exports](functions/exports.md#export2140) |
| EXPORT2141 | `website/src/components/sections/FooterSection.jsx / default` | [functions/exports](functions/exports.md#export2141) |
| EXPORT2142 | `website/src/components/sections/GallerySection.jsx / default` | [functions/exports](functions/exports.md#export2142) |
| EXPORT2143 | `website/src/components/sections/HeroSection.jsx / default` | [functions/exports](functions/exports.md#export2143) |
| EXPORT2144 | `website/src/components/sections/HoundslySection.jsx / default` | [functions/exports](functions/exports.md#export2144) |
| EXPORT2145 | `website/src/components/sections/LocationCredibilitySection.jsx / default` | [functions/exports](functions/exports.md#export2145) |
| EXPORT2146 | `website/src/components/sections/Navigation.jsx / BrandStripe` | [functions/exports](functions/exports.md#export2146) |
| EXPORT2147 | `website/src/components/sections/Navigation.jsx / default` | [functions/exports](functions/exports.md#export2147) |
| EXPORT2148 | `website/src/components/sections/ServicesSection.jsx / default` | [functions/exports](functions/exports.md#export2148) |
| EXPORT2149 | `website/src/components/sections/TestimonialsSection.jsx / default` | [functions/exports](functions/exports.md#export2149) |
| EXPORT2150 | `website/src/components/sections/TrustSection.jsx / default` | [functions/exports](functions/exports.md#export2150) |
| EXPORT2151 | `website/src/constants/salonFacts.js / formatTime12h` | [functions/exports](functions/exports.md#export2151) |
| EXPORT2152 | `website/src/constants/salonFacts.js / toWhatsAppDigits` | [functions/exports](functions/exports.md#export2152) |
| EXPORT2153 | `website/src/constants/salonFacts.js / whatsAppUrl` | [functions/exports](functions/exports.md#export2153) |
| EXPORT2154 | `website/src/content/faqs.js / faqGroups` | [functions/exports](functions/exports.md#export2154) |
| EXPORT2155 | `website/src/content/linkLabel.js / linkLabelFor` | [functions/exports](functions/exports.md#export2155) |
| EXPORT2156 | `website/src/entry-server.jsx / render` | [functions/exports](functions/exports.md#export2156) |
| EXPORT2157 | `website/src/hooks/useDocumentTitle.js / default` | [functions/exports](functions/exports.md#export2157) |
| EXPORT2158 | `website/src/hooks/useDocumentTitle.js / useDocumentTitle` | [functions/exports](functions/exports.md#export2158) |
| EXPORT2159 | `website/src/hooks/useFocusTrap.js / useFocusTrap` | [functions/exports](functions/exports.md#export2159) |
| EXPORT2160 | `website/src/hooks/useHolidayNotices.js / default` | [functions/exports](functions/exports.md#export2160) |
| EXPORT2161 | `website/src/hooks/useHolidayNotices.js / useHolidayNoticeStatus` | [functions/exports](functions/exports.md#export2161) |
| EXPORT2162 | `website/src/hooks/useHolidayNotices.js / useHolidayNotices` | [functions/exports](functions/exports.md#export2162) |
| EXPORT2163 | `website/src/hooks/useOpenDays.js / default` | [functions/exports](functions/exports.md#export2163) |
| EXPORT2164 | `website/src/hooks/useOpenDays.js / useOpenDays` | [functions/exports](functions/exports.md#export2164) |
| EXPORT2165 | `website/src/hooks/usePageTracking.js / default` | [functions/exports](functions/exports.md#export2165) |
| EXPORT2166 | `website/src/hooks/usePageTracking.js / usePageTracking` | [functions/exports](functions/exports.md#export2166) |
| EXPORT2167 | `website/src/hooks/usePrefersReducedMotion.js / default` | [functions/exports](functions/exports.md#export2167) |
| EXPORT2168 | `website/src/hooks/useRouteSeo.js / default` | [functions/exports](functions/exports.md#export2168) |
| EXPORT2169 | `website/src/hooks/useRouteSeo.js / useRouteSeo` | [functions/exports](functions/exports.md#export2169) |
| EXPORT2170 | `website/src/hooks/useSalonFacts.js / default` | [functions/exports](functions/exports.md#export2170) |
| EXPORT2171 | `website/src/hooks/useSalonFacts.js / useSalonFacts` | [functions/exports](functions/exports.md#export2171) |
| EXPORT2172 | `website/src/seo/documentTitle.js / formatDocumentTitle` | [functions/exports](functions/exports.md#export2172) |
| EXPORT2173 | `website/src/seo/publicSeo.js / canonicalPath` | [functions/exports](functions/exports.md#export2173) |
| EXPORT2174 | `website/src/seo/publicSeo.js / faqSchemaFor` | [functions/exports](functions/exports.md#export2174) |
| EXPORT2175 | `website/src/seo/publicSeo.js / routeSeoFor` | [functions/exports](functions/exports.md#export2175) |
| EXPORT2176 | `website/src/seo/publicSeo.js / salonFaqGroups` | [functions/exports](functions/exports.md#export2176) |
| EXPORT2177 | `website/src/seo/publicSeo.js / stampHtml` | [functions/exports](functions/exports.md#export2177) |
| EXPORT2178 | `website/src/utils/analytics.js / initializeAnalytics` | [functions/exports](functions/exports.md#export2178) |
| EXPORT2179 | `website/src/utils/analytics.js / trackEvent` | [functions/exports](functions/exports.md#export2179) |
| EXPORT2180 | `website/src/utils/analytics.js / trackPageView` | [functions/exports](functions/exports.md#export2180) |
| EXPORT2181 | `website/src/utils/bankHolidayWindow.js / bankHolidayMondayInWindow` | [functions/exports](functions/exports.md#export2181) |
| EXPORT2182 | `website/src/utils/bankHolidayWindow.js / fetchBankHolidayEvents` | [functions/exports](functions/exports.md#export2182) |
| EXPORT2183 | `website/src/utils/bankHolidayWindow.js / isInBankHolidayWindow` | [functions/exports](functions/exports.md#export2183) |
| EXPORT2184 | `website/src/utils/booking.js / goToBooking` | [functions/exports](functions/exports.md#export2184) |
| EXPORT2185 | `website/src/utils/holidayNotice.js / closureLine` | [functions/exports](functions/exports.md#export2185) |
| EXPORT2186 | `website/src/utils/holidayNotice.js / formatHolidayDate` | [functions/exports](functions/exports.md#export2186) |
| EXPORT2187 | `website/src/utils/holidayNotice.js / holidayCopy` | [functions/exports](functions/exports.md#export2187) |
| EXPORT2188 | `website/src/utils/holidayNotice.js / isHolidayDate` | [functions/exports](functions/exports.md#export2188) |
| EXPORT2189 | `website/src/utils/holidayNotice.js / londonDate` | [functions/exports](functions/exports.md#export2189) |
| EXPORT2190 | `website/src/utils/holidayNotice.js / scheduleHolidayNotices` | [functions/exports](functions/exports.md#export2190) |
| EXPORT2191 | `website/src/utils/openDays.js / addDays` | [functions/exports](functions/exports.md#export2191) |
| EXPORT2192 | `website/src/utils/openDays.js / buildFullDays` | [functions/exports](functions/exports.md#export2192) |
| EXPORT2193 | `website/src/utils/openDays.js / buildOverridesMap` | [functions/exports](functions/exports.md#export2193) |
| EXPORT2194 | `website/src/utils/openDays.js / dayState` | [functions/exports](functions/exports.md#export2194) |
| EXPORT2195 | `website/src/utils/openDays.js / defaultIsOpen` | [functions/exports](functions/exports.md#export2195) |
| EXPORT2196 | `website/src/utils/openDays.js / fromDateKey` | [functions/exports](functions/exports.md#export2196) |
| EXPORT2197 | `website/src/utils/openDays.js / nextClosure` | [functions/exports](functions/exports.md#export2197) |
| EXPORT2198 | `website/src/utils/openDays.js / nextDaysFrom` | [functions/exports](functions/exports.md#export2198) |
| EXPORT2199 | `website/src/utils/openDays.js / planOpenDaysStrip` | [functions/exports](functions/exports.md#export2199) |
| EXPORT2200 | `website/src/utils/openDays.js / toDateKey` | [functions/exports](functions/exports.md#export2200) |
| EXPORT2201 | `website/src/utils/phone.js / normalisePhoneE164UK` | [functions/exports](functions/exports.md#export2201) |
| EXPORT2202 | `website/src/utils/phone.js / normalisePhoneLocalUK` | [functions/exports](functions/exports.md#export2202) |
| EXPORT2203 | `website/src/utils/validation.js / validateEmail` | [functions/exports](functions/exports.md#export2203) |
| EXPORT2204 | `website/src/utils/validation.js / validatePhone` | [functions/exports](functions/exports.md#export2204) |

## FLAG

| ID | Name or binding | Location |
|---|---|---|
| FLAG0001 | `AI_ASSISTANT_ENABLED` | [configuration](configuration.md#flag0001) |
| FLAG0002 | `AI_AUTONOMOUS_BOOKING_ENABLED` | [configuration](configuration.md#flag0002) |
| FLAG0003 | `AI_AUTO_SEND_LOW_RISK` | [configuration](configuration.md#flag0003) |
| FLAG0004 | `AI_BOOKING_DAILY_CAP` | [configuration](configuration.md#flag0004) |
| FLAG0005 | `AI_KNOWN_CUSTOMER_REVIEW_DRAFTS` | [configuration](configuration.md#flag0005) |
| FLAG0006 | `BROADCAST_ENABLED` | [configuration](configuration.md#flag0006) |
| FLAG0007 | `BROADCAST_MESSAGE_ENABLED` | [configuration](configuration.md#flag0007) |
| FLAG0008 | `CANCELLATION_WHATSAPP_ENABLED` | [configuration](configuration.md#flag0008) |
| FLAG0009 | `DATABASE_BACKUP_ENABLED` | [configuration](configuration.md#flag0009) |
| FLAG0010 | `EMERGENCY_REBOOKING_ENABLED` | [configuration](configuration.md#flag0010) |
| FLAG0011 | `EMERGENCY_REBOOKING_NOTIFICATION_ROUTE` | [configuration](configuration.md#flag0011) |
| FLAG0012 | `IOS_DEPOSITS_ENABLED` | [configuration](configuration.md#flag0012) |
| FLAG0013 | `IOS_PUSH_ENABLED` | [configuration](configuration.md#flag0013) |
| FLAG0014 | `MCP_CUSTOMER_AUTH_ENABLED` | [configuration](configuration.md#flag0014) |
| FLAG0015 | `MCP_CUSTOMER_ENABLED` | [configuration](configuration.md#flag0015) |
| FLAG0016 | `MCP_STAFF_ENABLED` | [configuration](configuration.md#flag0016) |
| FLAG0017 | `OFFSITE_BACKUP_ENABLED` | [configuration](configuration.md#flag0017) |
| FLAG0018 | `SLACK_ALERTS_DRY_RUN` | [configuration](configuration.md#flag0018) |
| FLAG0019 | `SLACK_ALERTS_ENABLED` | [configuration](configuration.md#flag0019) |
| FLAG0020 | `SQUARE_ENVIRONMENT` | [configuration](configuration.md#flag0020) |
| FLAG0021 | `SQUARE_TERMINAL_ENABLED` | [configuration](configuration.md#flag0021) |
| FLAG0022 | `STAFF_APNS_ENABLED` | [configuration](configuration.md#flag0022) |
| FLAG0023 | `STAFF_PUSH_ENABLED` | [configuration](configuration.md#flag0023) |
| FLAG0024 | `STAFF_RESCHEDULE_NOTIFICATION_ROUTE` | [configuration](configuration.md#flag0024) |
| FLAG0025 | `VITE_APP_INBOX_ENABLED` | [configuration](configuration.md#flag0025) |
| FLAG0026 | `VITE_BUILD_ID` | [configuration](configuration.md#flag0026) |
| FLAG0027 | `VITE_E2E_BOOKING_POLICY_RPC` | [configuration](configuration.md#flag0027) |
| FLAG0028 | `VITE_E2E_PENDING_SIGNUPS` | [configuration](configuration.md#flag0028) |
| FLAG0029 | `VITE_EMAILJS_PUBLIC_KEY` | [configuration](configuration.md#flag0029) |
| FLAG0030 | `VITE_EMAILJS_SERVICE_ID` | [configuration](configuration.md#flag0030) |
| FLAG0031 | `VITE_EMAILJS_TEMPLATE_ID` | [configuration](configuration.md#flag0031) |
| FLAG0032 | `VITE_EMERGENCY_REBOOKING_ENABLED` | [configuration](configuration.md#flag0032) |
| FLAG0033 | `VITE_FORCE_OFFLINE` | [configuration](configuration.md#flag0033) |
| FLAG0034 | `VITE_GA_MEASUREMENT_ID` | [configuration](configuration.md#flag0034) |
| FLAG0035 | `VITE_POSTHOG_HOST` | [configuration](configuration.md#flag0035) |
| FLAG0036 | `VITE_POSTHOG_KEY` | [configuration](configuration.md#flag0036) |
| FLAG0037 | `VITE_SENTRY_DSN` | [configuration](configuration.md#flag0037) |
| FLAG0038 | `VITE_SENTRY_ENVIRONMENT` | [configuration](configuration.md#flag0038) |
| FLAG0039 | `VITE_SENTRY_RELEASE` | [configuration](configuration.md#flag0039) |
| FLAG0040 | `VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED` | [configuration](configuration.md#flag0040) |
| FLAG0041 | `VITE_STAFF_SAMPLE_PREVIEW` | [configuration](configuration.md#flag0041) |
| FLAG0042 | `VITE_SUPABASE_ANON_KEY` | [configuration](configuration.md#flag0042) |
| FLAG0043 | `VITE_SUPABASE_PUBLISHABLE_KEY` | [configuration](configuration.md#flag0043) |
| FLAG0044 | `VITE_SUPABASE_URL` | [configuration](configuration.md#flag0044) |
| FLAG0045 | `VITE_TURNSTILE_SITE_KEY` | [configuration](configuration.md#flag0045) |
| FLAG0046 | `VITE_VAPID_PUBLIC_KEY` | [configuration](configuration.md#flag0046) |
| FLAG0047 | `WAITLIST_OFFERS_ENABLED` | [configuration](configuration.md#flag0047) |
| FLAG0048 | `WEBSITE_PUBLISHER_ENABLED` | [configuration](configuration.md#flag0048) |
| FLAG0049 | `WHATSAPP_BOOK_ENTRY_ENABLED` | [configuration](configuration.md#flag0049) |
| FLAG0050 | `WHATSAPP_MANAGE_BOOKING_ENABLED` | [configuration](configuration.md#flag0050) |

## FLOW

| ID | Name or binding | Location |
|---|---|---|
| FLOW0001 | `BOOKING_FAILED` | [features/whatsapp](features/whatsapp.md#flow0001) |
| FLOW0002 | `CONFIRM` | [features/whatsapp](features/whatsapp.md#flow0002) |
| FLOW0003 | `DOG_A` | [features/whatsapp](features/whatsapp.md#flow0003) |
| FLOW0004 | `DOG_B` | [features/whatsapp](features/whatsapp.md#flow0004) |
| FLOW0005 | `DOG_C` | [features/whatsapp](features/whatsapp.md#flow0005) |
| FLOW0006 | `DOG_D` | [features/whatsapp](features/whatsapp.md#flow0006) |
| FLOW0007 | `NO_PETS` | [features/whatsapp](features/whatsapp.md#flow0007) |
| FLOW0008 | `SELECT_DATE` | [features/whatsapp](features/whatsapp.md#flow0008) |
| FLOW0009 | `SELECT_PET` | [features/whatsapp](features/whatsapp.md#flow0009) |
| FLOW0010 | `SELECT_TIME` | [features/whatsapp](features/whatsapp.md#flow0010) |
| FLOW0011 | `SELECT_TIME_RETRY` | [features/whatsapp](features/whatsapp.md#flow0011) |
| FLOW0012 | `SUCCESS` | [features/whatsapp](features/whatsapp.md#flow0012) |
| FLOW0013 | `WELCOME` | [features/whatsapp](features/whatsapp.md#flow0013) |

## HTTP

| ID | Name or binding | Location |
|---|---|---|
| HTTP0001 | `/api/mcp/customer` | [functions/endpoints](functions/endpoints.md#http0001) |
| HTTP0002 | `/api/mcp/staff` | [functions/endpoints](functions/endpoints.md#http0002) |
| HTTP0003 | `/api/oauth-consent` | [functions/endpoints](functions/endpoints.md#http0003) |
| HTTP0004 | `/api/oauth-protected-resource` | [functions/endpoints](functions/endpoints.md#http0004) |

## INDEX

| ID | Name or binding | Location |
|---|---|---|
| INDEX0001 | `public.app_messages_conversation_created_idx` | [functions/schema](functions/schema.md#index0001) |
| INDEX0002 | `public.app_messages_customer_unread_idx` | [functions/schema](functions/schema.md#index0002) |
| INDEX0003 | `public.app_messages_staff_unread_idx` | [functions/schema](functions/schema.md#index0003) |
| INDEX0004 | `public.booking_capacity_audit_booking_id_idx` | [functions/schema](functions/schema.md#index0004) |
| INDEX0005 | `public.booking_capacity_audit_created_at_idx` | [functions/schema](functions/schema.md#index0005) |
| INDEX0006 | `public.booking_change_destinations_request_revision_idx` | [functions/schema](functions/schema.md#index0006) |
| INDEX0007 | `public.booking_change_one_held_destination` | [functions/schema](functions/schema.md#index0007) |
| INDEX0008 | `public.booking_change_requests_one_open_per_visit` | [functions/schema](functions/schema.md#index0008) |
| INDEX0009 | `public.booking_change_requests_pending_staff_queue_idx` | [functions/schema](functions/schema.md#index0009) |
| INDEX0010 | `public.booking_change_requests_proposed_received_idx` | [functions/schema](functions/schema.md#index0010) |
| INDEX0011 | `public.booking_change_requests_source_received_idx` | [functions/schema](functions/schema.md#index0011) |
| INDEX0012 | `public.booking_change_requests_target_booking_idx` | [functions/schema](functions/schema.md#index0012) |
| INDEX0013 | `public.booking_deposit_money_recon_one_open` | [functions/schema](functions/schema.md#index0013) |
| INDEX0014 | `public.booking_deposit_money_recon_open_idx` | [functions/schema](functions/schema.md#index0014) |
| INDEX0015 | `public.booking_deposit_recon_visit_time_idx` | [functions/schema](functions/schema.md#index0015) |
| INDEX0016 | `public.booking_deposit_transfer_one_active_source` | [functions/schema](functions/schema.md#index0016) |
| INDEX0017 | `public.booking_deposit_transfer_one_source_per_destination` | [functions/schema](functions/schema.md#index0017) |
| INDEX0018 | `public.booking_deposit_transfer_one_use_per_satisfaction` | [functions/schema](functions/schema.md#index0018) |
| INDEX0019 | `public.booking_events_visit_id_idx` | [functions/schema](functions/schema.md#index0019) |
| INDEX0020 | `public.booking_events_visit_outcome_unique` | [functions/schema](functions/schema.md#index0020) |
| INDEX0021 | `public.booking_financial_ledger_human_kind_idx` | [functions/schema](functions/schema.md#index0021) |
| INDEX0022 | `public.booking_financial_ledger_one_refund_settlement` | [functions/schema](functions/schema.md#index0022) |
| INDEX0023 | `public.booking_financial_ledger_refund_due_idx` | [functions/schema](functions/schema.md#index0023) |
| INDEX0024 | `public.booking_financial_ledger_refund_due_time_idx` | [functions/schema](functions/schema.md#index0024) |
| INDEX0025 | `public.booking_financial_ledger_related_visit_idx` | [functions/schema](functions/schema.md#index0025) |
| INDEX0026 | `public.booking_financial_ledger_settles_idx` | [functions/schema](functions/schema.md#index0026) |
| INDEX0027 | `public.booking_financial_ledger_visit_idx` | [functions/schema](functions/schema.md#index0027) |
| INDEX0028 | `public.booking_incident_audit_incident_time_idx` | [functions/schema](functions/schema.md#index0028) |
| INDEX0029 | `public.booking_late_deposit_one_open` | [functions/schema](functions/schema.md#index0029) |
| INDEX0030 | `public.booking_payment_history_booking_id_idx` | [functions/schema](functions/schema.md#index0030) |
| INDEX0031 | `public.booking_policy_audit_visit_idx` | [functions/schema](functions/schema.md#index0031) |
| INDEX0032 | `public.booking_policy_incidents_human_date_idx` | [functions/schema](functions/schema.md#index0032) |
| INDEX0033 | `public.booking_service_prepay_recon_open_idx` | [functions/schema](functions/schema.md#index0033) |
| INDEX0034 | `public.booking_service_prepayment_one_open` | [functions/schema](functions/schema.md#index0034) |
| INDEX0035 | `public.booking_service_recon_visit_time_idx` | [functions/schema](functions/schema.md#index0035) |
| INDEX0036 | `public.booking_visit_deposits_awaiting_idx` | [functions/schema](functions/schema.md#index0036) |
| INDEX0037 | `public.booking_visit_deposits_v1_reference_unique` | [functions/schema](functions/schema.md#index0037) |
| INDEX0038 | `public.booking_visit_service_payments_visit_revision_idx` | [functions/schema](functions/schema.md#index0038) |
| INDEX0039 | `public.booking_visits_active_confirmed_date_idx` | [functions/schema](functions/schema.md#index0039) |
| INDEX0040 | `public.booking_visits_date_lifecycle_idx` | [functions/schema](functions/schema.md#index0040) |
| INDEX0041 | `public.booking_visits_human_date_idx` | [functions/schema](functions/schema.md#index0041) |
| INDEX0042 | `public.booking_visits_human_lifecycle_date_idx` | [functions/schema](functions/schema.md#index0042) |
| INDEX0043 | `public.booking_visits_legacy_compat_identity` | [functions/schema](functions/schema.md#index0043) |
| INDEX0044 | `public.booking_visits_lineage_revision` | [functions/schema](functions/schema.md#index0044) |
| INDEX0045 | `public.booking_visits_one_active_lineage` | [functions/schema](functions/schema.md#index0045) |
| INDEX0046 | `public.booking_visits_one_cancellation_continuation` | [functions/schema](functions/schema.md#index0046) |
| INDEX0047 | `public.booking_visits_one_replacement` | [functions/schema](functions/schema.md#index0047) |
| INDEX0048 | `public.booking_visits_staff_approval_queue_idx` | [functions/schema](functions/schema.md#index0048) |
| INDEX0049 | `public.bookings_no_duplicate_dog_per_slot` | [functions/schema](functions/schema.md#index0049) |
| INDEX0050 | `public.bookings_one_active_per_dog_slot` | [functions/schema](functions/schema.md#index0050) |
| INDEX0051 | `public.bookings_one_dog_per_visit` | [functions/schema](functions/schema.md#index0051) |
| INDEX0052 | `public.bookings_status_idx` | [functions/schema](functions/schema.md#index0052) |
| INDEX0053 | `public.bookings_visit_id_idx` | [functions/schema](functions/schema.md#index0053) |
| INDEX0054 | `public.cancellation_recipient_claim` | [functions/schema](functions/schema.md#index0054) |
| INDEX0055 | `public.customer_booking_rule_overrides_one_current` | [functions/schema](functions/schema.md#index0055) |
| INDEX0056 | `public.customer_trusted_contacts_owner_idx` | [functions/schema](functions/schema.md#index0056) |
| INDEX0057 | `public.deposit_payments_booking_id` | [functions/schema](functions/schema.md#index0057) |
| INDEX0058 | `public.deposit_payments_one_live_per_booking` | [functions/schema](functions/schema.md#index0058) |
| INDEX0059 | `public.deposit_payments_refund_idempotency_key` | [functions/schema](functions/schema.md#index0059) |
| INDEX0060 | `public.deposit_payments_square_payment_id` | [functions/schema](functions/schema.md#index0060) |
| INDEX0061 | `public.deposit_payments_square_refund_id` | [functions/schema](functions/schema.md#index0061) |
| INDEX0062 | `public.device_tokens_apns_token_key` | [functions/schema](functions/schema.md#index0062) |
| INDEX0063 | `public.device_tokens_user_id_idx` | [functions/schema](functions/schema.md#index0063) |
| INDEX0064 | `public.emergency_closure_events_closure_time_idx` | [functions/schema](functions/schema.md#index0064) |
| INDEX0065 | `public.emergency_closure_reservations_closure_pos_idx` | [functions/schema](functions/schema.md#index0065) |
| INDEX0066 | `public.emergency_closure_reservations_one_active_date` | [functions/schema](functions/schema.md#index0066) |
| INDEX0067 | `public.emergency_closure_visits_closure_resolution_idx` | [functions/schema](functions/schema.md#index0067) |
| INDEX0068 | `public.emergency_closure_visits_human_idx` | [functions/schema](functions/schema.md#index0068) |
| INDEX0069 | `public.emergency_closure_visits_original_visit_idx` | [functions/schema](functions/schema.md#index0069) |
| INDEX0070 | `public.emergency_closures_one_active_per_date` | [functions/schema](functions/schema.md#index0070) |
| INDEX0071 | `public.emergency_closures_status_date_idx` | [functions/schema](functions/schema.md#index0071) |
| INDEX0072 | `public.humans_customer_user_id_idx` | [functions/schema](functions/schema.md#index0072) |
| INDEX0073 | `public.humans_phone_normalised_idx` | [functions/schema](functions/schema.md#index0073) |
| INDEX0074 | `public.humans_phone_unique` | [functions/schema](functions/schema.md#index0074) |
| INDEX0075 | `public.idx_ai_action_audit_conversation` | [functions/schema](functions/schema.md#index0075) |
| INDEX0076 | `public.idx_ai_action_audit_created` | [functions/schema](functions/schema.md#index0076) |
| INDEX0077 | `public.idx_ai_action_audit_outcome` | [functions/schema](functions/schema.md#index0077) |
| INDEX0078 | `public.idx_booking_denials_created` | [functions/schema](functions/schema.md#index0078) |
| INDEX0079 | `public.idx_booking_denials_date` | [functions/schema](functions/schema.md#index0079) |
| INDEX0080 | `public.idx_booking_denials_human_id` | [functions/schema](functions/schema.md#index0080) |
| INDEX0081 | `public.idx_booking_events_booking_id` | [functions/schema](functions/schema.md#index0081) |
| INDEX0082 | `public.idx_booking_events_occurred_at` | [functions/schema](functions/schema.md#index0082) |
| INDEX0083 | `public.idx_booking_funnel_created` | [functions/schema](functions/schema.md#index0083) |
| INDEX0084 | `public.idx_booking_funnel_events_human_id` | [functions/schema](functions/schema.md#index0084) |
| INDEX0085 | `public.idx_booking_funnel_session` | [functions/schema](functions/schema.md#index0085) |
| INDEX0086 | `public.idx_bookings_date` | [functions/schema](functions/schema.md#index0086) |
| INDEX0087 | `public.idx_bookings_deposit_awaiting` | [functions/schema](functions/schema.md#index0087) |
| INDEX0088 | `public.idx_bookings_dog_id` | [functions/schema](functions/schema.md#index0088) |
| INDEX0089 | `public.idx_bookings_group_id` | [functions/schema](functions/schema.md#index0089) |
| INDEX0090 | `public.idx_bookings_pickup_by_id` | [functions/schema](functions/schema.md#index0090) |
| INDEX0091 | `public.idx_bookings_staff_capacity_override_by` | [functions/schema](functions/schema.md#index0091) |
| INDEX0092 | `public.idx_bookings_whatsapp_conversation` | [functions/schema](functions/schema.md#index0092) |
| INDEX0093 | `public.idx_bookings_whatsapp_message_id` | [functions/schema](functions/schema.md#index0093) |
| INDEX0094 | `public.idx_calendar_feed_human` | [functions/schema](functions/schema.md#index0094) |
| INDEX0095 | `public.idx_calendar_feed_staff` | [functions/schema](functions/schema.md#index0095) |
| INDEX0096 | `public.idx_calendar_feed_token` | [functions/schema](functions/schema.md#index0096) |
| INDEX0097 | `public.idx_customer_phone_lookup_attempts_ip_time` | [functions/schema](functions/schema.md#index0097) |
| INDEX0098 | `public.idx_data_access_log_created` | [functions/schema](functions/schema.md#index0098) |
| INDEX0099 | `public.idx_data_access_log_staff` | [functions/schema](functions/schema.md#index0099) |
| INDEX0100 | `public.idx_dogs_active` | [functions/schema](functions/schema.md#index0100) |
| INDEX0101 | `public.idx_dogs_human_id` | [functions/schema](functions/schema.md#index0101) |
| INDEX0102 | `public.idx_groom_photos_booking_id` | [functions/schema](functions/schema.md#index0102) |
| INDEX0103 | `public.idx_groom_photos_dog_id` | [functions/schema](functions/schema.md#index0103) |
| INDEX0104 | `public.idx_human_trusted_contacts_trusted_id` | [functions/schema](functions/schema.md#index0104) |
| INDEX0105 | `public.idx_humans_active` | [functions/schema](functions/schema.md#index0105) |
| INDEX0106 | `public.idx_humans_customer_user_id` | [functions/schema](functions/schema.md#index0106) |
| INDEX0107 | `public.idx_humans_phone_unique_whatsapp_ai` | [functions/schema](functions/schema.md#index0107) |
| INDEX0108 | `public.idx_humans_preferred_channel` | [functions/schema](functions/schema.md#index0108) |
| INDEX0109 | `public.idx_notification_log_booking` | [functions/schema](functions/schema.md#index0109) |
| INDEX0110 | `public.idx_notification_log_human` | [functions/schema](functions/schema.md#index0110) |
| INDEX0111 | `public.idx_notification_log_idempotent` | [functions/schema](functions/schema.md#index0111) |
| INDEX0112 | `public.idx_notification_log_staff_dedupe` | [functions/schema](functions/schema.md#index0112) |
| INDEX0113 | `public.idx_notification_log_status` | [functions/schema](functions/schema.md#index0113) |
| INDEX0114 | `public.idx_retention_marks_created_by` | [functions/schema](functions/schema.md#index0114) |
| INDEX0115 | `public.idx_retention_marks_dog` | [functions/schema](functions/schema.md#index0115) |
| INDEX0116 | `public.idx_salon_todos_booking_visit_id` | [functions/schema](functions/schema.md#index0116) |
| INDEX0117 | `public.idx_salon_todos_human_id` | [functions/schema](functions/schema.md#index0117) |
| INDEX0118 | `public.idx_salon_todos_open_closure_date` | [functions/schema](functions/schema.md#index0118) |
| INDEX0119 | `public.idx_slack_alerts_created_at` | [functions/schema](functions/schema.md#index0119) |
| INDEX0120 | `public.idx_slack_alerts_key` | [functions/schema](functions/schema.md#index0120) |
| INDEX0121 | `public.idx_slack_alerts_queued` | [functions/schema](functions/schema.md#index0121) |
| INDEX0122 | `public.idx_staff_push_subscriptions_user` | [functions/schema](functions/schema.md#index0122) |
| INDEX0123 | `public.idx_waitlist_entries_human_id` | [functions/schema](functions/schema.md#index0123) |
| INDEX0124 | `public.idx_whatsapp_ai_action_audit_draft_id` | [functions/schema](functions/schema.md#index0124) |
| INDEX0125 | `public.idx_whatsapp_booking_actions_applied_booking_id` | [functions/schema](functions/schema.md#index0125) |
| INDEX0126 | `public.idx_whatsapp_booking_actions_awaiting_confirm` | [functions/schema](functions/schema.md#index0126) |
| INDEX0127 | `public.idx_whatsapp_booking_actions_confirm_msg` | [functions/schema](functions/schema.md#index0127) |
| INDEX0128 | `public.idx_whatsapp_booking_actions_conversation` | [functions/schema](functions/schema.md#index0128) |
| INDEX0129 | `public.idx_whatsapp_booking_actions_decided_by` | [functions/schema](functions/schema.md#index0129) |
| INDEX0130 | `public.idx_whatsapp_booking_actions_draft_id` | [functions/schema](functions/schema.md#index0130) |
| INDEX0131 | `public.idx_whatsapp_booking_actions_pending` | [functions/schema](functions/schema.md#index0131) |
| INDEX0132 | `public.idx_whatsapp_booking_actions_target` | [functions/schema](functions/schema.md#index0132) |
| INDEX0133 | `public.idx_whatsapp_conversations_closed_at` | [functions/schema](functions/schema.md#index0133) |
| INDEX0134 | `public.idx_whatsapp_conversations_closed_by` | [functions/schema](functions/schema.md#index0134) |
| INDEX0135 | `public.idx_whatsapp_conversations_closure_suggested` | [functions/schema](functions/schema.md#index0135) |
| INDEX0136 | `public.idx_whatsapp_conversations_human` | [functions/schema](functions/schema.md#index0136) |
| INDEX0137 | `public.idx_whatsapp_conversations_last_inbound` | [functions/schema](functions/schema.md#index0137) |
| INDEX0138 | `public.idx_whatsapp_conversations_state` | [functions/schema](functions/schema.md#index0138) |
| INDEX0139 | `public.idx_whatsapp_drafts_conversation` | [functions/schema](functions/schema.md#index0139) |
| INDEX0140 | `public.idx_whatsapp_drafts_decided_by` | [functions/schema](functions/schema.md#index0140) |
| INDEX0141 | `public.idx_whatsapp_drafts_handoff` | [functions/schema](functions/schema.md#index0141) |
| INDEX0142 | `public.idx_whatsapp_drafts_high_risk` | [functions/schema](functions/schema.md#index0142) |
| INDEX0143 | `public.idx_whatsapp_drafts_pending` | [functions/schema](functions/schema.md#index0143) |
| INDEX0144 | `public.idx_whatsapp_drafts_trigger_message_id` | [functions/schema](functions/schema.md#index0144) |
| INDEX0145 | `public.idx_whatsapp_events_meta_msg` | [functions/schema](functions/schema.md#index0145) |
| INDEX0146 | `public.idx_whatsapp_events_phone` | [functions/schema](functions/schema.md#index0146) |
| INDEX0147 | `public.idx_whatsapp_events_received` | [functions/schema](functions/schema.md#index0147) |
| INDEX0148 | `public.idx_whatsapp_events_status` | [functions/schema](functions/schema.md#index0148) |
| INDEX0149 | `public.idx_whatsapp_flow_sessions_booking_id` | [functions/schema](functions/schema.md#index0149) |
| INDEX0150 | `public.idx_whatsapp_flow_sessions_expires` | [functions/schema](functions/schema.md#index0150) |
| INDEX0151 | `public.idx_whatsapp_flow_sessions_human_id` | [functions/schema](functions/schema.md#index0151) |
| INDEX0152 | `public.idx_whatsapp_flow_sessions_phone` | [functions/schema](functions/schema.md#index0152) |
| INDEX0153 | `public.idx_whatsapp_messages_conversation` | [functions/schema](functions/schema.md#index0153) |
| INDEX0154 | `public.idx_whatsapp_messages_event_id` | [functions/schema](functions/schema.md#index0154) |
| INDEX0155 | `public.idx_whatsapp_messages_meta_msg` | [functions/schema](functions/schema.md#index0155) |
| INDEX0156 | `public.idx_whatsapp_messages_status` | [functions/schema](functions/schema.md#index0156) |
| INDEX0157 | `public.idx_whatsapp_templates_name` | [functions/schema](functions/schema.md#index0157) |
| INDEX0158 | `public.idx_whatsapp_templates_status` | [functions/schema](functions/schema.md#index0158) |
| INDEX0159 | `public.salon_todos_dog_id_idx` | [functions/schema](functions/schema.md#index0159) |
| INDEX0160 | `public.salon_todos_one_booking_change_request` | [functions/schema](functions/schema.md#index0160) |
| INDEX0161 | `public.salon_todos_one_closure_visit_date` | [functions/schema](functions/schema.md#index0161) |
| INDEX0162 | `public.salon_todos_one_open_per_dog` | [functions/schema](functions/schema.md#index0162) |
| INDEX0163 | `public.square_terminal_checkouts_booking` | [functions/schema](functions/schema.md#index0163) |
| INDEX0164 | `public.square_terminal_checkouts_one_open` | [functions/schema](functions/schema.md#index0164) |
| INDEX0165 | `public.staff_dog_care_booking` | [functions/schema](functions/schema.md#index0165) |
| INDEX0166 | `public.waitlist_by_day` | [functions/schema](functions/schema.md#index0166) |
| INDEX0167 | `public.whatsapp_conversations_phone_channel_key` | [functions/schema](functions/schema.md#index0167) |
| INDEX0168 | `public.whatsapp_drafts_one_opt_out_ack_per_stop` | [functions/schema](functions/schema.md#index0168) |
| INDEX0169 | `public.whatsapp_drafts_one_pending_opt_out_ack` | [functions/schema](functions/schema.md#index0169) |
| INDEX0170 | `public.whatsapp_manage_sessions_expires_idx` | [functions/schema](functions/schema.md#index0170) |
| INDEX0171 | `public.whatsapp_manage_sessions_human_status_idx` | [functions/schema](functions/schema.md#index0171) |
| INDEX0172 | `public.whatsapp_messages_in_reply_to_idx` | [functions/schema](functions/schema.md#index0172) |
| INDEX0173 | `public.whatsapp_stop_applications_conversation_id_idx` | [functions/schema](functions/schema.md#index0173) |
| INDEX0174 | `smarter_dog_private.booking_change_reviews_customer_idx` | [functions/schema](functions/schema.md#index0174) |
| INDEX0175 | `smarter_dog_private.customer_cancellation_receipts_lookup_idx` | [functions/schema](functions/schema.md#index0175) |
| INDEX0176 | `smarter_dog_private.emergency_rebooking_claims_lookup_idx` | [functions/schema](functions/schema.md#index0176) |
| INDEX0177 | `smarter_dog_private.emergency_rebooking_notification_attempts_notif_idx` | [functions/schema](functions/schema.md#index0177) |
| INDEX0178 | `smarter_dog_private.emergency_rebooking_notifications_closure_state_idx` | [functions/schema](functions/schema.md#index0178) |
| INDEX0179 | `smarter_dog_private.emergency_rebooking_notifications_provider_idx` | [functions/schema](functions/schema.md#index0179) |
| INDEX0180 | `smarter_dog_private.emergency_rebooking_one_active_invite_per_recipient` | [functions/schema](functions/schema.md#index0180) |
| INDEX0181 | `smarter_dog_private.emergency_rebooking_rate_limits_bucket_idx` | [functions/schema](functions/schema.md#index0181) |
| INDEX0182 | `smarter_dog_private.late_cancellation_history_customer_time` | [functions/schema](functions/schema.md#index0182) |
| INDEX0183 | `smarter_dog_private.staff_reschedule_delivery_review_queue` | [functions/schema](functions/schema.md#index0183) |
| INDEX0184 | `smarter_dog_private.staff_reschedule_sms_attempts` | [functions/schema](functions/schema.md#index0184) |

## IOSFUNC

| ID | Name or binding | Location |
|---|---|---|
| IOSFUNC0001 | `ios/SmarterDog/AdaptiveScreen.swift / adaptiveScreen(paired:) @1` | [functions/swift](functions/swift.md#iosfunc0001) |
| IOSFUNC0002 | `ios/SmarterDog/AdaptiveScreen.swift / adaptiveScreen(paired:) @2` | [functions/swift](functions/swift.md#iosfunc0002) |
| IOSFUNC0003 | `ios/SmarterDog/AdaptiveScreen.swift / body(content:) @1` | [functions/swift](functions/swift.md#iosfunc0003) |
| IOSFUNC0004 | `ios/SmarterDog/AppBookingSwitch.swift / appBookingEnabled() @1` | [functions/swift](functions/swift.md#iosfunc0004) |
| IOSFUNC0005 | `ios/SmarterDog/AppBookingSwitch.swift / refresh() @1` | [functions/swift](functions/swift.md#iosfunc0005) |
| IOSFUNC0006 | `ios/SmarterDog/AppFont.swift / appHeading(_:) @1` | [functions/swift](functions/swift.md#iosfunc0006) |
| IOSFUNC0007 | `ios/SmarterDog/AppFont.swift / appHero() @1` | [functions/swift](functions/swift.md#iosfunc0007) |
| IOSFUNC0008 | `ios/SmarterDog/AppFont.swift / caveatBold(relativeTo:size:) @1` | [functions/swift](functions/swift.md#iosfunc0008) |
| IOSFUNC0009 | `ios/SmarterDog/AppFont.swift / heading(_:) @1` | [functions/swift](functions/swift.md#iosfunc0009) |
| IOSFUNC0010 | `ios/SmarterDog/AppFont.swift / poppinsBlack(relativeTo:size:) @1` | [functions/swift](functions/swift.md#iosfunc0010) |
| IOSFUNC0011 | `ios/SmarterDog/AppFont.swift / poppinsBold(relativeTo:size:) @1` | [functions/swift](functions/swift.md#iosfunc0011) |
| IOSFUNC0012 | `ios/SmarterDog/AppFont.swift / poppinsSemiBold(relativeTo:size:) @1` | [functions/swift](functions/swift.md#iosfunc0012) |
| IOSFUNC0013 | `ios/SmarterDog/AppFont.swift / registerBundledFonts() @1` | [functions/swift](functions/swift.md#iosfunc0013) |
| IOSFUNC0014 | `ios/SmarterDog/AppFont.swift / text(_:) @1` | [functions/swift](functions/swift.md#iosfunc0014) |
| IOSFUNC0015 | `ios/SmarterDog/AppFont.swift / tracking(for:) @1` | [functions/swift](functions/swift.md#iosfunc0015) |
| IOSFUNC0016 | `ios/SmarterDog/AppMetrics.swift / appCardShadow() @1` | [functions/swift](functions/swift.md#iosfunc0016) |
| IOSFUNC0017 | `ios/SmarterDog/AppMetrics.swift / appControlChrome(focused:) @1` | [functions/swift](functions/swift.md#iosfunc0017) |
| IOSFUNC0018 | `ios/SmarterDog/AppMetrics.swift / body(content:) @1` | [functions/swift](functions/swift.md#iosfunc0018) |
| IOSFUNC0019 | `ios/SmarterDog/AppMetrics.swift / body(content:) @2` | [functions/swift](functions/swift.md#iosfunc0019) |
| IOSFUNC0020 | `ios/SmarterDog/AppPushDelegate.swift / application(_:didFailToRegisterForRemoteNotificationsWithError:) @3` | [functions/swift](functions/swift.md#iosfunc0020) |
| IOSFUNC0021 | `ios/SmarterDog/AppPushDelegate.swift / application(_:didFinishLaunchingWithOptions:) @1` | [functions/swift](functions/swift.md#iosfunc0021) |
| IOSFUNC0022 | `ios/SmarterDog/AppPushDelegate.swift / application(_:didRegisterForRemoteNotificationsWithDeviceToken:) @2` | [functions/swift](functions/swift.md#iosfunc0022) |
| IOSFUNC0023 | `ios/SmarterDog/AppPushDelegate.swift / disableCustomerPush() @1` | [functions/swift](functions/swift.md#iosfunc0023) |
| IOSFUNC0024 | `ios/SmarterDog/AppPushDelegate.swift / endCustomerPushSession() @1` | [functions/swift](functions/swift.md#iosfunc0024) |
| IOSFUNC0025 | `ios/SmarterDog/AppPushDelegate.swift / refreshCustomerPush() @1` | [functions/swift](functions/swift.md#iosfunc0025) |
| IOSFUNC0026 | `ios/SmarterDog/AppPushDelegate.swift / registerWithApple() @1` | [functions/swift](functions/swift.md#iosfunc0026) |
| IOSFUNC0027 | `ios/SmarterDog/AppPushDelegate.swift / requestCustomerPermission() @1` | [functions/swift](functions/swift.md#iosfunc0027) |
| IOSFUNC0028 | `ios/SmarterDog/AppPushDelegate.swift / requestPermissionAndRegister() @1` | [functions/swift](functions/swift.md#iosfunc0028) |
| IOSFUNC0029 | `ios/SmarterDog/AppPushDelegate.swift / syncAuthorizationAndRegisterIfAllowed() @1` | [functions/swift](functions/swift.md#iosfunc0029) |
| IOSFUNC0030 | `ios/SmarterDog/AppPushDelegate.swift / userNotificationCenter(_:didReceive:) @2` | [functions/swift](functions/swift.md#iosfunc0030) |
| IOSFUNC0031 | `ios/SmarterDog/AppPushDelegate.swift / userNotificationCenter(_:willPresent:) @1` | [functions/swift](functions/swift.md#iosfunc0031) |
| IOSFUNC0032 | `ios/SmarterDog/AuthModels.swift / hasRealName(name:surname:) @1` | [functions/swift](functions/swift.md#iosfunc0032) |
| IOSFUNC0033 | `ios/SmarterDog/AuthModels.swift / joined(name:surname:fallback:) @1` | [functions/swift](functions/swift.md#iosfunc0033) |
| IOSFUNC0034 | `ios/SmarterDog/AuthModels.swift / request(using:) @1` | [functions/swift](functions/swift.md#iosfunc0034) |
| IOSFUNC0035 | `ios/SmarterDog/AuthService.swift / checkPhone(_:) @1` | [functions/swift](functions/swift.md#iosfunc0035) |
| IOSFUNC0036 | `ios/SmarterDog/AuthService.swift / refreshAccount() @1` | [functions/swift](functions/swift.md#iosfunc0036) |
| IOSFUNC0037 | `ios/SmarterDog/AuthService.swift / sendCode(captchaToken:) @1` | [functions/swift](functions/swift.md#iosfunc0037) |
| IOSFUNC0038 | `ios/SmarterDog/AuthService.swift / signInStaff(email:password:captchaToken:) @1` | [functions/swift](functions/swift.md#iosfunc0038) |
| IOSFUNC0039 | `ios/SmarterDog/AuthService.swift / signInWithPassword(_:captchaToken:) @1` | [functions/swift](functions/swift.md#iosfunc0039) |
| IOSFUNC0040 | `ios/SmarterDog/AuthService.swift / signOut() @1` | [functions/swift](functions/swift.md#iosfunc0040) |
| IOSFUNC0041 | `ios/SmarterDog/AuthService.swift / verifyCode(_:) @1` | [functions/swift](functions/swift.md#iosfunc0041) |
| IOSFUNC0042 | `ios/SmarterDog/BookGroomView.swift / apply(to:) @1` | [functions/swift](functions/swift.md#iosfunc0042) |
| IOSFUNC0043 | `ios/SmarterDog/BookGroomView.swift / named(_:) @1` | [functions/swift](functions/swift.md#iosfunc0043) |
| IOSFUNC0044 | `ios/SmarterDog/BookGroomView.swift / samplePreset(_:) @1` | [functions/swift](functions/swift.md#iosfunc0044) |
| IOSFUNC0045 | `ios/SmarterDog/BookingAvailability.swift / blockedSeats(on:) @1` | [functions/swift](functions/swift.md#iosfunc0045) |
| IOSFUNC0046 | `ios/SmarterDog/BookingAvailability.swift / bookings(on:) @1` | [functions/swift](functions/swift.md#iosfunc0046) |
| IOSFUNC0047 | `ios/SmarterDog/BookingAvailability.swift / chunks(from:to:days:) @1` | [functions/swift](functions/swift.md#iosfunc0047) |
| IOSFUNC0048 | `ios/SmarterDog/BookingAvailability.swift / flaggedSlots(rows:on:) @1` | [functions/swift](functions/swift.md#iosfunc0048) |
| IOSFUNC0049 | `ios/SmarterDog/BookingAvailability.swift / grid(extras:) @1` | [functions/swift](functions/swift.md#iosfunc0049) |
| IOSFUNC0050 | `ios/SmarterDog/BookingAvailability.swift / isOpen(_:) @1` | [functions/swift](functions/swift.md#iosfunc0050) |
| IOSFUNC0051 | `ios/SmarterDog/BookingAvailability.swift / isOpenByDefault(_:) @1` | [functions/swift](functions/swift.md#iosfunc0051) |
| IOSFUNC0052 | `ios/SmarterDog/BookingAvailability.swift / lastMinute(rows:dogs:calendar:) @2` | [functions/swift](functions/swift.md#iosfunc0052) |
| IOSFUNC0053 | `ios/SmarterDog/BookingAvailability.swift / lastMinute(rows:size:calendar:) @1` | [functions/swift](functions/swift.md#iosfunc0053) |
| IOSFUNC0054 | `ios/SmarterDog/BookingAvailability.swift / options(for:dogs:calendar:) @1` | [functions/swift](functions/swift.md#iosfunc0054) |
| IOSFUNC0055 | `ios/SmarterDog/BookingAvailability.swift / options(for:size:calendar:) @2` | [functions/swift](functions/swift.md#iosfunc0055) |
| IOSFUNC0056 | `ios/SmarterDog/BookingAvailability.swift / page(_:index:) @1` | [functions/swift](functions/swift.md#iosfunc0056) |
| IOSFUNC0057 | `ios/SmarterDog/BookingAvailability.swift / pageCount(of:) @1` | [functions/swift](functions/swift.md#iosfunc0057) |
| IOSFUNC0058 | `ios/SmarterDog/BookingAvailability.swift / readRange(page:dates:today:) @1` | [functions/swift](functions/swift.md#iosfunc0058) |
| IOSFUNC0059 | `ios/SmarterDog/BookingAvailability.swift / state(of:dogs:calendar:) @2` | [functions/swift](functions/swift.md#iosfunc0059) |
| IOSFUNC0060 | `ios/SmarterDog/BookingAvailability.swift / state(of:size:calendar:) @1` | [functions/swift](functions/swift.md#iosfunc0060) |
| IOSFUNC0061 | `ios/SmarterDog/BookingAvailability.swift / weekStart(_:) @1` | [functions/swift](functions/swift.md#iosfunc0061) |
| IOSFUNC0062 | `ios/SmarterDog/BookingAvailability.swift / weeks(_:) @1` | [functions/swift](functions/swift.md#iosfunc0062) |
| IOSFUNC0063 | `ios/SmarterDog/BookingCancel.swift / canCancel(visit:allowCancellations:now:) @1` | [functions/swift](functions/swift.md#iosfunc0063) |
| IOSFUNC0064 | `ios/SmarterDog/BookingCancel.swift / earliestStart(of:) @1` | [functions/swift](functions/swift.md#iosfunc0064) |
| IOSFUNC0065 | `ios/SmarterDog/BookingCancel.swift / fitting(_:) @1` | [functions/swift](functions/swift.md#iosfunc0065) |
| IOSFUNC0066 | `ios/SmarterDog/BookingCancel.swift / isTimestamp(_:) @1` | [functions/swift](functions/swift.md#iosfunc0066) |
| IOSFUNC0067 | `ios/SmarterDog/BookingCancel.swift / isUUID(_:) @1` | [functions/swift](functions/swift.md#iosfunc0067) |
| IOSFUNC0068 | `ios/SmarterDog/BookingCancel.swift / isValid(for:) @1` | [functions/swift](functions/swift.md#iosfunc0068) |
| IOSFUNC0069 | `ios/SmarterDog/BookingCancel.swift / outcome(_:reread:) @1` | [functions/swift](functions/swift.md#iosfunc0069) |
| IOSFUNC0070 | `ios/SmarterDog/BookingCancel.swift / refusal(code:) @1` | [functions/swift](functions/swift.md#iosfunc0070) |
| IOSFUNC0071 | `ios/SmarterDog/BookingCancel.swift / sendResult(status:body:bookingId:) @1` | [functions/swift](functions/swift.md#iosfunc0071) |
| IOSFUNC0072 | `ios/SmarterDog/BookingCancel.swift / text(choice:other:) @1` | [functions/swift](functions/swift.md#iosfunc0072) |
| IOSFUNC0073 | `ios/SmarterDog/BookingCancel.swift / visit(of:in:) @1` | [functions/swift](functions/swift.md#iosfunc0073) |
| IOSFUNC0074 | `ios/SmarterDog/BookingConfirm.swift / endpoint(base:path:) @1` | [functions/swift](functions/swift.md#iosfunc0074) |
| IOSFUNC0075 | `ios/SmarterDog/BookingConfirm.swift / from(_:) @1` | [functions/swift](functions/swift.md#iosfunc0075) |
| IOSFUNC0076 | `ios/SmarterDog/BookingConfirm.swift / from(rows:expected:) @2` | [functions/swift](functions/swift.md#iosfunc0076) |
| IOSFUNC0077 | `ios/SmarterDog/BookingConfirm.swift / isStaging(_:) @1` | [functions/swift](functions/swift.md#iosfunc0077) |
| IOSFUNC0078 | `ios/SmarterDog/BookingConfirm.swift / neverLeftThePhone(_:) @1` | [functions/swift](functions/swift.md#iosfunc0078) |
| IOSFUNC0079 | `ios/SmarterDog/BookingConfirm.swift / recover(_:request:sentAt:) @1` | [functions/swift](functions/swift.md#iosfunc0079) |
| IOSFUNC0080 | `ios/SmarterDog/BookingConfirm.swift / refusal(message:details:) @1` | [functions/swift](functions/swift.md#iosfunc0080) |
| IOSFUNC0081 | `ios/SmarterDog/BookingConfirm.swift / sendResult(status:body:) @1` | [functions/swift](functions/swift.md#iosfunc0081) |
| IOSFUNC0082 | `ios/SmarterDog/BookingFlowModel.swift / advanceToSummary() @1` | [functions/swift](functions/swift.md#iosfunc0082) |
| IOSFUNC0083 | `ios/SmarterDog/BookingFlowModel.swift / back() @1` | [functions/swift](functions/swift.md#iosfunc0083) |
| IOSFUNC0084 | `ios/SmarterDog/BookingFlowModel.swift / checkOutcome() @1` | [functions/swift](functions/swift.md#iosfunc0084) |
| IOSFUNC0085 | `ios/SmarterDog/BookingFlowModel.swift / confirm() @1` | [functions/swift](functions/swift.md#iosfunc0085) |
| IOSFUNC0086 | `ios/SmarterDog/BookingFlowModel.swift / createBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0086) |
| IOSFUNC0087 | `ios/SmarterDog/BookingFlowModel.swift / createBooking(_:) @2` | [functions/swift](functions/swift.md#iosfunc0087) |
| IOSFUNC0088 | `ios/SmarterDog/BookingFlowModel.swift / findBookings(date:) @1` | [functions/swift](functions/swift.md#iosfunc0088) |
| IOSFUNC0089 | `ios/SmarterDog/BookingFlowModel.swift / findBookings(date:) @2` | [functions/swift](functions/swift.md#iosfunc0089) |
| IOSFUNC0090 | `ios/SmarterDog/BookingFlowModel.swift / loadBookings(ids:) @1` | [functions/swift](functions/swift.md#iosfunc0090) |
| IOSFUNC0091 | `ios/SmarterDog/BookingFlowModel.swift / loadBookings(ids:) @2` | [functions/swift](functions/swift.md#iosfunc0091) |
| IOSFUNC0092 | `ios/SmarterDog/BookingFlowModel.swift / loadCalendar(from:to:) @1` | [functions/swift](functions/swift.md#iosfunc0092) |
| IOSFUNC0093 | `ios/SmarterDog/BookingFlowModel.swift / loadDateStep() @1` | [functions/swift](functions/swift.md#iosfunc0093) |
| IOSFUNC0094 | `ios/SmarterDog/BookingFlowModel.swift / loadDogs() @1` | [functions/swift](functions/swift.md#iosfunc0094) |
| IOSFUNC0095 | `ios/SmarterDog/BookingFlowModel.swift / loadDogs() @2` | [functions/swift](functions/swift.md#iosfunc0095) |
| IOSFUNC0096 | `ios/SmarterDog/BookingFlowModel.swift / loadLastMinuteSlots() @1` | [functions/swift](functions/swift.md#iosfunc0096) |
| IOSFUNC0097 | `ios/SmarterDog/BookingFlowModel.swift / loadRules() @1` | [functions/swift](functions/swift.md#iosfunc0097) |
| IOSFUNC0098 | `ios/SmarterDog/BookingFlowModel.swift / loadTimes() @1` | [functions/swift](functions/swift.md#iosfunc0098) |
| IOSFUNC0099 | `ios/SmarterDog/BookingFlowModel.swift / move(_:) @1` | [functions/swift](functions/swift.md#iosfunc0099) |
| IOSFUNC0100 | `ios/SmarterDog/BookingFlowModel.swift / next() @1` | [functions/swift](functions/swift.md#iosfunc0100) |
| IOSFUNC0101 | `ios/SmarterDog/BookingFlowModel.swift / offeredServices(for:) @1` | [functions/swift](functions/swift.md#iosfunc0101) |
| IOSFUNC0102 | `ios/SmarterDog/BookingFlowModel.swift / priceLine(for:) @1` | [functions/swift](functions/swift.md#iosfunc0102) |
| IOSFUNC0103 | `ios/SmarterDog/BookingFlowModel.swift / priceLine(for:dogId:) @2` | [functions/swift](functions/swift.md#iosfunc0103) |
| IOSFUNC0104 | `ios/SmarterDog/BookingFlowModel.swift / reschedule(_:) @1` | [functions/swift](functions/swift.md#iosfunc0104) |
| IOSFUNC0105 | `ios/SmarterDog/BookingFlowModel.swift / reschedule(_:) @2` | [functions/swift](functions/swift.md#iosfunc0105) |
| IOSFUNC0106 | `ios/SmarterDog/BookingFlowModel.swift / select(date:) @4` | [functions/swift](functions/swift.md#iosfunc0106) |
| IOSFUNC0107 | `ios/SmarterDog/BookingFlowModel.swift / select(dog:) @1` | [functions/swift](functions/swift.md#iosfunc0107) |
| IOSFUNC0108 | `ios/SmarterDog/BookingFlowModel.swift / select(service:) @2` | [functions/swift](functions/swift.md#iosfunc0108) |
| IOSFUNC0109 | `ios/SmarterDog/BookingFlowModel.swift / select(service:for:) @3` | [functions/swift](functions/swift.md#iosfunc0109) |
| IOSFUNC0110 | `ios/SmarterDog/BookingFlowModel.swift / select(time:) @5` | [functions/swift](functions/swift.md#iosfunc0110) |
| IOSFUNC0111 | `ios/SmarterDog/BookingFlowModel.swift / selectLastMinute() @1` | [functions/swift](functions/swift.md#iosfunc0111) |
| IOSFUNC0112 | `ios/SmarterDog/BookingFlowModel.swift / selectedService(for:) @1` | [functions/swift](functions/swift.md#iosfunc0112) |
| IOSFUNC0113 | `ios/SmarterDog/BookingFlowModel.swift / showDatePage(_:) @1` | [functions/swift](functions/swift.md#iosfunc0113) |
| IOSFUNC0114 | `ios/SmarterDog/BookingFlowModel.swift / startAnother() @1` | [functions/swift](functions/swift.md#iosfunc0114) |
| IOSFUNC0115 | `ios/SmarterDog/BookingFlowModel.swift / toggle(dog:) @1` | [functions/swift](functions/swift.md#iosfunc0115) |
| IOSFUNC0116 | `ios/SmarterDog/BookingFlowView.swift / choiceHighlight(selected:) @1` | [functions/swift](functions/swift.md#iosfunc0116) |
| IOSFUNC0117 | `ios/SmarterDog/BookingFlowView.swift / loadCalendar(from:to:) @1` | [functions/swift](functions/swift.md#iosfunc0117) |
| IOSFUNC0118 | `ios/SmarterDog/BookingFlowView.swift / loadDogs() @1` | [functions/swift](functions/swift.md#iosfunc0118) |
| IOSFUNC0119 | `ios/SmarterDog/BookingFlowView.swift / loadLastMinuteSlots() @1` | [functions/swift](functions/swift.md#iosfunc0119) |
| IOSFUNC0120 | `ios/SmarterDog/BookingFlowView.swift / loadRules() @1` | [functions/swift](functions/swift.md#iosfunc0120) |
| IOSFUNC0121 | `ios/SmarterDog/BookingFlowView.swift / makeBody(configuration:) @1` | [functions/swift](functions/swift.md#iosfunc0121) |
| IOSFUNC0122 | `ios/SmarterDog/BookingModels.swift / customerMessage(message:details:) @1` | [functions/swift](functions/swift.md#iosfunc0122) |
| IOSFUNC0123 | `ios/SmarterDog/BookingModels.swift / dates(now:horizonDays:) @1` | [functions/swift](functions/swift.md#iosfunc0123) |
| IOSFUNC0124 | `ios/SmarterDog/BookingModels.swift / displayName(for:) @1` | [functions/swift](functions/swift.md#iosfunc0124) |
| IOSFUNC0125 | `ios/SmarterDog/BookingModels.swift / fromDatabase(_:) @1` | [functions/swift](functions/swift.md#iosfunc0125) |
| IOSFUNC0126 | `ios/SmarterDog/BookingModels.swift / isOffered(forSize:) @1` | [functions/swift](functions/swift.md#iosfunc0126) |
| IOSFUNC0127 | `ios/SmarterDog/BookingModels.swift / make(date:choices:gridSlots:) @1` | [functions/swift](functions/swift.md#iosfunc0127) |
| IOSFUNC0128 | `ios/SmarterDog/BookingModels.swift / parse(_:) @1` | [functions/swift](functions/swift.md#iosfunc0128) |
| IOSFUNC0129 | `ios/SmarterDog/BookingModels.swift / reason(message:details:) @1` | [functions/swift](functions/swift.md#iosfunc0129) |
| IOSFUNC0130 | `ios/SmarterDog/BookingReminder.swift / bookingId(in:) @1` | [functions/swift](functions/swift.md#iosfunc0130) |
| IOSFUNC0131 | `ios/SmarterDog/BookingReminder.swift / customerMessage(code:serverMessage:) @1` | [functions/swift](functions/swift.md#iosfunc0131) |
| IOSFUNC0132 | `ios/SmarterDog/BookingReminder.swift / isQuietFailure(_:) @1` | [functions/swift](functions/swift.md#iosfunc0132) |
| IOSFUNC0133 | `ios/SmarterDog/BookingServices.swift / formatPounds(_:) @1` | [functions/swift](functions/swift.md#iosfunc0133) |
| IOSFUNC0134 | `ios/SmarterDog/BookingServices.swift / offered(for:) @1` | [functions/swift](functions/swift.md#iosfunc0134) |
| IOSFUNC0135 | `ios/SmarterDog/BookingServices.swift / priceLabel(for:) @1` | [functions/swift](functions/swift.md#iosfunc0135) |
| IOSFUNC0136 | `ios/SmarterDog/BookingServices.swift / priceLine(for:) @1` | [functions/swift](functions/swift.md#iosfunc0136) |
| IOSFUNC0137 | `ios/SmarterDog/BookingServices.swift / pricePence(for:) @1` | [functions/swift](functions/swift.md#iosfunc0137) |
| IOSFUNC0138 | `ios/SmarterDog/BookingTimes.swift / arrangements(date:dogs:calendar:lastMinuteRows:isLastMinute:) @1` | [functions/swift](functions/swift.md#iosfunc0138) |
| IOSFUNC0139 | `ios/SmarterDog/BookingTimes.swift / groups(_:) @1` | [functions/swift](functions/swift.md#iosfunc0139) |
| IOSFUNC0140 | `ios/SmarterDog/BookingTimes.swift / hour(_:) @1` | [functions/swift](functions/swift.md#iosfunc0140) |
| IOSFUNC0141 | `ios/SmarterDog/BookingTimes.swift / label(_:) @1` | [functions/swift](functions/swift.md#iosfunc0141) |
| IOSFUNC0142 | `ios/SmarterDog/BookingTimes.swift / offered(date:size:calendar:lastMinuteRows:isLastMinute:) @1` | [functions/swift](functions/swift.md#iosfunc0142) |
| IOSFUNC0143 | `ios/SmarterDog/BookingWizard.swift / back() @1` | [functions/swift](functions/swift.md#iosfunc0143) |
| IOSFUNC0144 | `ios/SmarterDog/BookingWizard.swift / choose(allocation:offered:) @6` | [functions/swift](functions/swift.md#iosfunc0144) |
| IOSFUNC0145 | `ios/SmarterDog/BookingWizard.swift / choose(date:window:) @4` | [functions/swift](functions/swift.md#iosfunc0145) |
| IOSFUNC0146 | `ios/SmarterDog/BookingWizard.swift / choose(dog:) @1` | [functions/swift](functions/swift.md#iosfunc0146) |
| IOSFUNC0147 | `ios/SmarterDog/BookingWizard.swift / choose(service:) @2` | [functions/swift](functions/swift.md#iosfunc0147) |
| IOSFUNC0148 | `ios/SmarterDog/BookingWizard.swift / choose(service:for:) @3` | [functions/swift](functions/swift.md#iosfunc0148) |
| IOSFUNC0149 | `ios/SmarterDog/BookingWizard.swift / choose(time:offered:) @5` | [functions/swift](functions/swift.md#iosfunc0149) |
| IOSFUNC0150 | `ios/SmarterDog/BookingWizard.swift / clearDate() @1` | [functions/swift](functions/swift.md#iosfunc0150) |
| IOSFUNC0151 | `ios/SmarterDog/BookingWizard.swift / clearTime() @1` | [functions/swift](functions/swift.md#iosfunc0151) |
| IOSFUNC0152 | `ios/SmarterDog/BookingWizard.swift / go(to:) @1` | [functions/swift](functions/swift.md#iosfunc0152) |
| IOSFUNC0153 | `ios/SmarterDog/BookingWizard.swift / isComplete(_:) @1` | [functions/swift](functions/swift.md#iosfunc0153) |
| IOSFUNC0154 | `ios/SmarterDog/BookingWizard.swift / make(from:) @1` | [functions/swift](functions/swift.md#iosfunc0154) |
| IOSFUNC0155 | `ios/SmarterDog/BookingWizard.swift / names(_:) @1` | [functions/swift](functions/swift.md#iosfunc0155) |
| IOSFUNC0156 | `ios/SmarterDog/BookingWizard.swift / next() @1` | [functions/swift](functions/swift.md#iosfunc0156) |
| IOSFUNC0157 | `ios/SmarterDog/BookingWizard.swift / remove(dogId:) @1` | [functions/swift](functions/swift.md#iosfunc0157) |
| IOSFUNC0158 | `ios/SmarterDog/BookingWizard.swift / request(gridSlots:) @1` | [functions/swift](functions/swift.md#iosfunc0158) |
| IOSFUNC0159 | `ios/SmarterDog/BookingWizard.swift / setAddOn(_:on:) @1` | [functions/swift](functions/swift.md#iosfunc0159) |
| IOSFUNC0160 | `ios/SmarterDog/BookingWizard.swift / setAddOn(_:on:for:) @2` | [functions/swift](functions/swift.md#iosfunc0160) |
| IOSFUNC0161 | `ios/SmarterDog/BookingWizard.swift / toggle(dog:) @1` | [functions/swift](functions/swift.md#iosfunc0161) |
| IOSFUNC0162 | `ios/SmarterDog/CalendarEventSheet.swift / eventEditViewController(_:didCompleteWith:) @1` | [functions/swift](functions/swift.md#iosfunc0162) |
| IOSFUNC0163 | `ios/SmarterDog/CalendarEventSheet.swift / makeCoordinator() @1` | [functions/swift](functions/swift.md#iosfunc0163) |
| IOSFUNC0164 | `ios/SmarterDog/CalendarEventSheet.swift / makeUIViewController(context:) @1` | [functions/swift](functions/swift.md#iosfunc0164) |
| IOSFUNC0165 | `ios/SmarterDog/CalendarEventSheet.swift / updateUIViewController(_:context:) @1` | [functions/swift](functions/swift.md#iosfunc0165) |
| IOSFUNC0166 | `ios/SmarterDog/CancelFlowModel.swift / cancelBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0166) |
| IOSFUNC0167 | `ios/SmarterDog/CancelFlowModel.swift / checkAgain() @1` | [functions/swift](functions/swift.md#iosfunc0167) |
| IOSFUNC0168 | `ios/SmarterDog/CancelFlowModel.swift / reloadBooking(id:) @1` | [functions/swift](functions/swift.md#iosfunc0168) |
| IOSFUNC0169 | `ios/SmarterDog/CancelFlowModel.swift / send() @1` | [functions/swift](functions/swift.md#iosfunc0169) |
| IOSFUNC0170 | `ios/SmarterDog/CapacityEngine.swift / add(_:) @1` | [functions/swift](functions/swift.md#iosfunc0170) |
| IOSFUNC0171 | `ios/SmarterDog/CapacityEngine.swift / bookableSeatCount(_:slot:activeSlots:overrides:) @1` | [functions/swift](functions/swift.md#iosfunc0171) |
| IOSFUNC0172 | `ios/SmarterDog/CapacityEngine.swift / canBookSlot(_:slot:size:activeSlots:overrides:) @1` | [functions/swift](functions/swift.md#iosfunc0172) |
| IOSFUNC0173 | `ios/SmarterDog/CapacityEngine.swift / capacities(_:activeSlots:) @1` | [functions/swift](functions/swift.md#iosfunc0173) |
| IOSFUNC0174 | `ios/SmarterDog/CapacityEngine.swift / groupedAllocations(dogs:bookings:activeSlots:overrides:dailyCap:) @1` | [functions/swift](functions/swift.md#iosfunc0174) |
| IOSFUNC0175 | `ios/SmarterDog/CapacityEngine.swift / hasLargeDog(_:slot:) @1` | [functions/swift](functions/swift.md#iosfunc0175) |
| IOSFUNC0176 | `ios/SmarterDog/CapacityEngine.swift / holdsTogether(_:) @1` | [functions/swift](functions/swift.md#iosfunc0176) |
| IOSFUNC0177 | `ios/SmarterDog/CapacityEngine.swift / index(_:) @1` | [functions/swift](functions/swift.md#iosfunc0177) |
| IOSFUNC0178 | `ios/SmarterDog/CapacityEngine.swift / isDouble(_:) @1` | [functions/swift](functions/swift.md#iosfunc0178) |
| IOSFUNC0179 | `ios/SmarterDog/CapacityEngine.swift / isEarlyCloseActive(_:) @1` | [functions/swift](functions/swift.md#iosfunc0179) |
| IOSFUNC0180 | `ios/SmarterDog/CapacityEngine.swift / isTaken(_:) @1` | [functions/swift](functions/swift.md#iosfunc0180) |
| IOSFUNC0181 | `ios/SmarterDog/CapacityEngine.swift / maxSeats(slotIndex:seats:activeSlots:) @1` | [functions/swift](functions/swift.md#iosfunc0181) |
| IOSFUNC0182 | `ios/SmarterDog/CapacityEngine.swift / no(_:needsApproval:) @1` | [functions/swift](functions/swift.md#iosfunc0182) |
| IOSFUNC0183 | `ios/SmarterDog/CapacityEngine.swift / offeredSlots(size:bookings:activeSlots:overrides:dailyCap:) @1` | [functions/swift](functions/swift.md#iosfunc0183) |
| IOSFUNC0184 | `ios/SmarterDog/CapacityEngine.swift / record(_:) @1` | [functions/swift](functions/swift.md#iosfunc0184) |
| IOSFUNC0185 | `ios/SmarterDog/CapacityEngine.swift / seatStates(_:slot:activeSlots:overrides:) @1` | [functions/swift](functions/swift.md#iosfunc0185) |
| IOSFUNC0186 | `ios/SmarterDog/CapacityEngine.swift / seatsNeeded(_:slot:) @1` | [functions/swift](functions/swift.md#iosfunc0186) |
| IOSFUNC0187 | `ios/SmarterDog/CapacityEngine.swift / seatsUsed(_:slot:) @1` | [functions/swift](functions/swift.md#iosfunc0187) |
| IOSFUNC0188 | `ios/SmarterDog/CapacityEngine.swift / walk(_:_:_:) @1` | [functions/swift](functions/swift.md#iosfunc0188) |
| IOSFUNC0189 | `ios/SmarterDog/CustomerFeature.swift / bookable(_:) @1` | [functions/swift](functions/swift.md#iosfunc0189) |
| IOSFUNC0190 | `ios/SmarterDog/CustomerFeature.swift / isNailTrim(_:) @1` | [functions/swift](functions/swift.md#iosfunc0190) |
| IOSFUNC0191 | `ios/SmarterDog/CustomerPush.swift / didReceiveDeviceToken(_:) @1` | [functions/swift](functions/swift.md#iosfunc0191) |
| IOSFUNC0192 | `ios/SmarterDog/CustomerPush.swift / permissionBecame(_:) @1` | [functions/swift](functions/swift.md#iosfunc0192) |
| IOSFUNC0193 | `ios/SmarterDog/CustomerPush.swift / refresh(permission:) @1` | [functions/swift](functions/swift.md#iosfunc0193) |
| IOSFUNC0194 | `ios/SmarterDog/CustomerPush.swift / refresh(permission:registerWithApple:) @2` | [functions/swift](functions/swift.md#iosfunc0194) |
| IOSFUNC0195 | `ios/SmarterDog/CustomerPush.swift / setSessionActive(_:) @1` | [functions/swift](functions/swift.md#iosfunc0195) |
| IOSFUNC0196 | `ios/SmarterDog/CustomerPush.swift / setWanted(_:requestPermission:) @1` | [functions/swift](functions/swift.md#iosfunc0196) |
| IOSFUNC0197 | `ios/SmarterDog/CustomerPush.swift / signOut() @1` | [functions/swift](functions/swift.md#iosfunc0197) |
| IOSFUNC0198 | `ios/SmarterDog/CustomerPush.swift / signOut() @2` | [functions/swift](functions/swift.md#iosfunc0198) |
| IOSFUNC0199 | `ios/SmarterDog/CustomerPush.swift / tokenArrived(_:sessionActive:) @1` | [functions/swift](functions/swift.md#iosfunc0199) |
| IOSFUNC0200 | `ios/SmarterDog/CustomerPush.swift / turnOff() @1` | [functions/swift](functions/swift.md#iosfunc0200) |
| IOSFUNC0201 | `ios/SmarterDog/CustomerPush.swift / turnOn() @1` | [functions/swift](functions/swift.md#iosfunc0201) |
| IOSFUNC0202 | `ios/SmarterDog/CustomerPush.swift / uploadFinished(enabled:succeeded:) @1` | [functions/swift](functions/swift.md#iosfunc0202) |
| IOSFUNC0203 | `ios/SmarterDog/CustomerV2.swift / body(content:) @1` | [functions/swift](functions/swift.md#iosfunc0203) |
| IOSFUNC0204 | `ios/SmarterDog/CustomerV2.swift / custom(_:size:relativeTo:) @1` | [functions/swift](functions/swift.md#iosfunc0204) |
| IOSFUNC0205 | `ios/SmarterDog/CustomerV2.swift / install() @1` | [functions/swift](functions/swift.md#iosfunc0205) |
| IOSFUNC0206 | `ios/SmarterDog/CustomerV2.swift / kind(for:) @1` | [functions/swift](functions/swift.md#iosfunc0206) |
| IOSFUNC0207 | `ios/SmarterDog/CustomerV2.swift / makeBody(configuration:) @1` | [functions/swift](functions/swift.md#iosfunc0207) |
| IOSFUNC0208 | `ios/SmarterDog/CustomerV2.swift / path(in:) @1` | [functions/swift](functions/swift.md#iosfunc0208) |
| IOSFUNC0209 | `ios/SmarterDog/CustomerV2.swift / v2Card() @1` | [functions/swift](functions/swift.md#iosfunc0209) |
| IOSFUNC0210 | `ios/SmarterDog/CustomerV2.swift / v2Shadow(lift:) @1` | [functions/swift](functions/swift.md#iosfunc0210) |
| IOSFUNC0211 | `ios/SmarterDog/DepositCardForm.swift / collectToken() @1` | [functions/swift](functions/swift.md#iosfunc0211) |
| IOSFUNC0212 | `ios/SmarterDog/DepositCardForm.swift / makeDepositCardTokenProvider() @1` | [functions/swift](functions/swift.md#iosfunc0212) |
| IOSFUNC0213 | `ios/SmarterDog/DepositPayment.swift / charge(bookingId:sourceId:) @1` | [functions/swift](functions/swift.md#iosfunc0213) |
| IOSFUNC0214 | `ios/SmarterDog/DepositPayment.swift / collectToken() @1` | [functions/swift](functions/swift.md#iosfunc0214) |
| IOSFUNC0215 | `ios/SmarterDog/DepositPayment.swift / isOffered(isDebugBuild:arguments:) @1` | [functions/swift](functions/swift.md#iosfunc0215) |
| IOSFUNC0216 | `ios/SmarterDog/DepositPayment.swift / outcome(status:body:) @1` | [functions/swift](functions/swift.md#iosfunc0216) |
| IOSFUNC0217 | `ios/SmarterDog/DepositPayment.swift / pay() @1` | [functions/swift](functions/swift.md#iosfunc0217) |
| IOSFUNC0218 | `ios/SmarterDog/DogPhotoClient.swift / image(at:) @1` | [functions/swift](functions/swift.md#iosfunc0218) |
| IOSFUNC0219 | `ios/SmarterDog/DogPhotoClient.swift / replace(dogId:imageData:previousPath:) @1` | [functions/swift](functions/swift.md#iosfunc0219) |
| IOSFUNC0220 | `ios/SmarterDog/DogsModels.swift / addDog(_:humanId:) @1` | [functions/swift](functions/swift.md#iosfunc0220) |
| IOSFUNC0221 | `ios/SmarterDog/DogsModels.swift / birthdayToSend(original:hasBirthday:picked:edited:calendar:) @1` | [functions/swift](functions/swift.md#iosfunc0221) |
| IOSFUNC0222 | `ios/SmarterDog/DogsModels.swift / clipped(_:) @1` | [functions/swift](functions/swift.md#iosfunc0222) |
| IOSFUNC0223 | `ios/SmarterDog/DogsModels.swift / counter(_:) @1` | [functions/swift](functions/swift.md#iosfunc0223) |
| IOSFUNC0224 | `ios/SmarterDog/DogsModels.swift / date(fromISO:calendar:) @1` | [functions/swift](functions/swift.md#iosfunc0224) |
| IOSFUNC0225 | `ios/SmarterDog/DogsModels.swift / isMonthOnly(_:) @1` | [functions/swift](functions/swift.md#iosfunc0225) |
| IOSFUNC0226 | `ios/SmarterDog/DogsModels.swift / isoDate(_:calendar:) @1` | [functions/swift](functions/swift.md#iosfunc0226) |
| IOSFUNC0227 | `ios/SmarterDog/DogsModels.swift / items(from:) @1` | [functions/swift](functions/swift.md#iosfunc0227) |
| IOSFUNC0228 | `ios/SmarterDog/DogsModels.swift / loadDogs() @1` | [functions/swift](functions/swift.md#iosfunc0228) |
| IOSFUNC0229 | `ios/SmarterDog/DogsModels.swift / ownHumanId() @1` | [functions/swift](functions/swift.md#iosfunc0229) |
| IOSFUNC0230 | `ios/SmarterDog/DogsModels.swift / problem(_:today:) @1` | [functions/swift](functions/swift.md#iosfunc0230) |
| IOSFUNC0231 | `ios/SmarterDog/DogsModels.swift / saveGroomPreferences(dogId:text:) @1` | [functions/swift](functions/swift.md#iosfunc0231) |
| IOSFUNC0232 | `ios/SmarterDog/DogsModels.swift / saveGroomPreferences(dogId:text:) @2` | [functions/swift](functions/swift.md#iosfunc0232) |
| IOSFUNC0233 | `ios/SmarterDog/DogsModels.swift / script(sex:) @1` | [functions/swift](functions/swift.md#iosfunc0233) |
| IOSFUNC0234 | `ios/SmarterDog/DogsModels.swift / sectionTitle(sex:) @1` | [functions/swift](functions/swift.md#iosfunc0234) |
| IOSFUNC0235 | `ios/SmarterDog/DogsModels.swift / updateDog(id:_:) @1` | [functions/swift](functions/swift.md#iosfunc0235) |
| IOSFUNC0236 | `ios/SmarterDog/DogsView.swift / load() @1` | [functions/swift](functions/swift.md#iosfunc0236) |
| IOSFUNC0237 | `ios/SmarterDog/DogsView.swift / save(_:editing:) @1` | [functions/swift](functions/swift.md#iosfunc0237) |
| IOSFUNC0238 | `ios/SmarterDog/HomeModels.swift / assetName(forService:) @1` | [functions/swift](functions/swift.md#iosfunc0238) |
| IOSFUNC0239 | `ios/SmarterDog/HomeModels.swift / cancelTarget(for:in:names:now:) @1` | [functions/swift](functions/swift.md#iosfunc0239) |
| IOSFUNC0240 | `ios/SmarterDog/HomeModels.swift / dateText(_:withYear:) @1` | [functions/swift](functions/swift.md#iosfunc0240) |
| IOSFUNC0241 | `ios/SmarterDog/HomeModels.swift / dayMonth(_:) @1` | [functions/swift](functions/swift.md#iosfunc0241) |
| IOSFUNC0242 | `ios/SmarterDog/HomeModels.swift / dogSize(_:) @1` | [functions/swift](functions/swift.md#iosfunc0242) |
| IOSFUNC0243 | `ios/SmarterDog/HomeModels.swift / dogs(from:) @1` | [functions/swift](functions/swift.md#iosfunc0243) |
| IOSFUNC0244 | `ios/SmarterDog/HomeModels.swift / effectiveStatus(_:) @1` | [functions/swift](functions/swift.md#iosfunc0244) |
| IOSFUNC0245 | `ios/SmarterDog/HomeModels.swift / guidePrice(service:sizeLetter:) @1` | [functions/swift](functions/swift.md#iosfunc0245) |
| IOSFUNC0246 | `ios/SmarterDog/HomeModels.swift / interval(dateISO:slot:offsetMinutes:) @1` | [functions/swift](functions/swift.md#iosfunc0246) |
| IOSFUNC0247 | `ios/SmarterDog/HomeModels.swift / isoDate(_:in:) @1` | [functions/swift](functions/swift.md#iosfunc0247) |
| IOSFUNC0248 | `ios/SmarterDog/HomeModels.swift / loadHome() @1` | [functions/swift](functions/swift.md#iosfunc0248) |
| IOSFUNC0249 | `ios/SmarterDog/HomeModels.swift / loadPickupOffsetMinutes() @1` | [functions/swift](functions/swift.md#iosfunc0249) |
| IOSFUNC0250 | `ios/SmarterDog/HomeModels.swift / loadPickupOffsetMinutes() @2` | [functions/swift](functions/swift.md#iosfunc0250) |
| IOSFUNC0251 | `ios/SmarterDog/HomeModels.swift / londonDate(_:) @1` | [functions/swift](functions/swift.md#iosfunc0251) |
| IOSFUNC0252 | `ios/SmarterDog/HomeModels.swift / pastVisits(from:dogs:now:) @1` | [functions/swift](functions/swift.md#iosfunc0252) |
| IOSFUNC0253 | `ios/SmarterDog/HomeModels.swift / readyClock(slot:offsetMinutes:) @1` | [functions/swift](functions/swift.md#iosfunc0253) |
| IOSFUNC0254 | `ios/SmarterDog/HomeModels.swift / sizeLetter(_:) @1` | [functions/swift](functions/swift.md#iosfunc0254) |
| IOSFUNC0255 | `ios/SmarterDog/HomeModels.swift / snapshot(bookings:dogs:now:) @1` | [functions/swift](functions/swift.md#iosfunc0255) |
| IOSFUNC0256 | `ios/SmarterDog/HomeModels.swift / timeText(_:) @1` | [functions/swift](functions/swift.md#iosfunc0256) |
| IOSFUNC0257 | `ios/SmarterDog/HomeModels.swift / upcoming(from:dogs:now:) @1` | [functions/swift](functions/swift.md#iosfunc0257) |
| IOSFUNC0258 | `ios/SmarterDog/HomeView.swift / cardSurface() @1` | [functions/swift](functions/swift.md#iosfunc0258) |
| IOSFUNC0259 | `ios/SmarterDog/HomeView.swift / load() @1` | [functions/swift](functions/swift.md#iosfunc0259) |
| IOSFUNC0260 | `ios/SmarterDog/MessengerClient.swift / changes() @1` | [functions/swift](functions/swift.md#iosfunc0260) |
| IOSFUNC0261 | `ios/SmarterDog/MessengerClient.swift / changes() @2` | [functions/swift](functions/swift.md#iosfunc0261) |
| IOSFUNC0262 | `ios/SmarterDog/MessengerClient.swift / loadThread() @1` | [functions/swift](functions/swift.md#iosfunc0262) |
| IOSFUNC0263 | `ios/SmarterDog/MessengerClient.swift / loadThread() @2` | [functions/swift](functions/swift.md#iosfunc0263) |
| IOSFUNC0264 | `ios/SmarterDog/MessengerClient.swift / send(_:) @1` | [functions/swift](functions/swift.md#iosfunc0264) |
| IOSFUNC0265 | `ios/SmarterDog/MessengerClient.swift / send(_:) @2` | [functions/swift](functions/swift.md#iosfunc0265) |
| IOSFUNC0266 | `ios/SmarterDog/PhoneNumber.swift / nationalDisplay(from:) @1` | [functions/swift](functions/swift.md#iosfunc0266) |
| IOSFUNC0267 | `ios/SmarterDog/PhoneNumber.swift / normalisePhoneDigits(_:) @1` | [functions/swift](functions/swift.md#iosfunc0267) |
| IOSFUNC0268 | `ios/SmarterDog/PhoneNumber.swift / normaliseUKMobile(_:) @1` | [functions/swift](functions/swift.md#iosfunc0268) |
| IOSFUNC0269 | `ios/SmarterDog/RescheduleFlow.swift / call(target:dateISO:slot:canBook:gridSlots:) @1` | [functions/swift](functions/swift.md#iosfunc0269) |
| IOSFUNC0270 | `ios/SmarterDog/RescheduleFlow.swift / rescheduleTarget() @1` | [functions/swift](functions/swift.md#iosfunc0270) |
| IOSFUNC0271 | `ios/SmarterDog/SampleCancellationClient.swift / cancelBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0271) |
| IOSFUNC0272 | `ios/SmarterDog/SampleCancellationClient.swift / date(daysAhead:) @1` | [functions/swift](functions/swift.md#iosfunc0272) |
| IOSFUNC0273 | `ios/SmarterDog/SampleCancellationClient.swift / loadHome() @1` | [functions/swift](functions/swift.md#iosfunc0273) |
| IOSFUNC0274 | `ios/SmarterDog/SampleCancellationClient.swift / reloadBooking(id:) @1` | [functions/swift](functions/swift.md#iosfunc0274) |
| IOSFUNC0275 | `ios/SmarterDog/SecurityCheckView.swift / dismantleUIView(_:coordinator:) @1` | [functions/swift](functions/swift.md#iosfunc0275) |
| IOSFUNC0276 | `ios/SmarterDog/SecurityCheckView.swift / html(siteKey:) @1` | [functions/swift](functions/swift.md#iosfunc0276) |
| IOSFUNC0277 | `ios/SmarterDog/SecurityCheckView.swift / makeCoordinator() @1` | [functions/swift](functions/swift.md#iosfunc0277) |
| IOSFUNC0278 | `ios/SmarterDog/SecurityCheckView.swift / makeUIView(context:) @1` | [functions/swift](functions/swift.md#iosfunc0278) |
| IOSFUNC0279 | `ios/SmarterDog/SecurityCheckView.swift / updateUIView(_:context:) @1` | [functions/swift](functions/swift.md#iosfunc0279) |
| IOSFUNC0280 | `ios/SmarterDog/SecurityCheckView.swift / userContentController(_:didReceive:) @1` | [functions/swift](functions/swift.md#iosfunc0280) |
| IOSFUNC0281 | `ios/SmarterDog/SessionClient.swift / classifySalonFailure(code:message:httpStatus:) @1` | [functions/swift](functions/swift.md#iosfunc0281) |
| IOSFUNC0282 | `ios/SmarterDog/SessionClient.swift / linkHuman() @1` | [functions/swift](functions/swift.md#iosfunc0282) |
| IOSFUNC0283 | `ios/SmarterDog/SessionClient.swift / phoneOnFile(_:) @1` | [functions/swift](functions/swift.md#iosfunc0283) |
| IOSFUNC0284 | `ios/SmarterDog/SessionClient.swift / sendCode(phone:captchaToken:) @1` | [functions/swift](functions/swift.md#iosfunc0284) |
| IOSFUNC0285 | `ios/SmarterDog/SessionClient.swift / signIn(email:password:captchaToken:) @2` | [functions/swift](functions/swift.md#iosfunc0285) |
| IOSFUNC0286 | `ios/SmarterDog/SessionClient.swift / signIn(phone:password:captchaToken:) @1` | [functions/swift](functions/swift.md#iosfunc0286) |
| IOSFUNC0287 | `ios/SmarterDog/SessionClient.swift / signInFailureMessage(_:wrongSecret:) @1` | [functions/swift](functions/swift.md#iosfunc0287) |
| IOSFUNC0288 | `ios/SmarterDog/SessionClient.swift / signOut() @1` | [functions/swift](functions/swift.md#iosfunc0288) |
| IOSFUNC0289 | `ios/SmarterDog/SessionClient.swift / signupState(humanId:) @1` | [functions/swift](functions/swift.md#iosfunc0289) |
| IOSFUNC0290 | `ios/SmarterDog/SessionClient.swift / staffProfile(userId:) @1` | [functions/swift](functions/swift.md#iosfunc0290) |
| IOSFUNC0291 | `ios/SmarterDog/SessionClient.swift / verifyCode(phone:code:) @1` | [functions/swift](functions/swift.md#iosfunc0291) |
| IOSFUNC0292 | `ios/SmarterDog/SignInView.swift / makeBody(configuration:) @1` | [functions/swift](functions/swift.md#iosfunc0292) |
| IOSFUNC0293 | `ios/SmarterDog/SmarterDogApp.swift / ago(_:) @1` | [functions/swift](functions/swift.md#iosfunc0293) |
| IOSFUNC0294 | `ios/SmarterDog/SmarterDogApp.swift / argument(after:) @1` | [functions/swift](functions/swift.md#iosfunc0294) |
| IOSFUNC0295 | `ios/SmarterDog/SmarterDogApp.swift / booking(_:_:_:_:dog:checkedIn:ready:completed:reminder:confirmedVia:notes:cancelReason:) @1` | [functions/swift](functions/swift.md#iosfunc0295) |
| IOSFUNC0296 | `ios/SmarterDog/SmarterDogApp.swift / createBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0296) |
| IOSFUNC0297 | `ios/SmarterDog/SmarterDogApp.swift / loadBookings(ids:) @1` | [functions/swift](functions/swift.md#iosfunc0297) |
| IOSFUNC0298 | `ios/SmarterDog/SmarterDogApp.swift / loadCalendar(from:to:) @1` | [functions/swift](functions/swift.md#iosfunc0298) |
| IOSFUNC0299 | `ios/SmarterDog/SmarterDogApp.swift / loadCalendar(from:to:) @2` | [functions/swift](functions/swift.md#iosfunc0299) |
| IOSFUNC0300 | `ios/SmarterDog/SmarterDogApp.swift / loadDay(_:) @1` | [functions/swift](functions/swift.md#iosfunc0300) |
| IOSFUNC0301 | `ios/SmarterDog/SmarterDogApp.swift / loadDogs() @1` | [functions/swift](functions/swift.md#iosfunc0301) |
| IOSFUNC0302 | `ios/SmarterDog/SmarterDogApp.swift / loadDogs() @2` | [functions/swift](functions/swift.md#iosfunc0302) |
| IOSFUNC0303 | `ios/SmarterDog/SmarterDogApp.swift / loadHome() @1` | [functions/swift](functions/swift.md#iosfunc0303) |
| IOSFUNC0304 | `ios/SmarterDog/SmarterDogApp.swift / loadLastMinuteSlots() @1` | [functions/swift](functions/swift.md#iosfunc0304) |
| IOSFUNC0305 | `ios/SmarterDog/SmarterDogApp.swift / loadLastMinuteSlots() @2` | [functions/swift](functions/swift.md#iosfunc0305) |
| IOSFUNC0306 | `ios/SmarterDog/SmarterDogApp.swift / loadRules() @1` | [functions/swift](functions/swift.md#iosfunc0306) |
| IOSFUNC0307 | `ios/SmarterDog/SmarterDogApp.swift / loadRules() @2` | [functions/swift](functions/swift.md#iosfunc0307) |
| IOSFUNC0308 | `ios/SmarterDog/SmarterDogApp.swift / loadWeek(_:) @1` | [functions/swift](functions/swift.md#iosfunc0308) |
| IOSFUNC0309 | `ios/SmarterDog/SmarterDogApp.swift / updateBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0309) |
| IOSFUNC0310 | `ios/SmarterDog/StaffCheckout.swift / addonsTotal(_:on:) @1` | [functions/swift](functions/swift.md#iosfunc0310) |
| IOSFUNC0311 | `ios/SmarterDog/StaffCheckout.swift / adjust(_:by:) @1` | [functions/swift](functions/swift.md#iosfunc0311) |
| IOSFUNC0312 | `ios/SmarterDog/StaffCheckout.swift / allDigits(_:) @1` | [functions/swift](functions/swift.md#iosfunc0312) |
| IOSFUNC0313 | `ios/SmarterDog/StaffCheckout.swift / amountNote(amountDue:amount:) @1` | [functions/swift](functions/swift.md#iosfunc0313) |
| IOSFUNC0314 | `ios/SmarterDog/StaffCheckout.swift / buildTakings(bookings:configPricing:) @1` | [functions/swift](functions/swift.md#iosfunc0314) |
| IOSFUNC0315 | `ios/SmarterDog/StaffCheckout.swift / chain(step:amountDue:amount:) @1` | [functions/swift](functions/swift.md#iosfunc0315) |
| IOSFUNC0316 | `ios/SmarterDog/StaffCheckout.swift / checkoutPlan(for:method:amountTaken:) @1` | [functions/swift](functions/swift.md#iosfunc0316) |
| IOSFUNC0317 | `ios/SmarterDog/StaffCheckout.swift / collectedRows(bookings:date:configPricing:) @1` | [functions/swift](functions/swift.md#iosfunc0317) |
| IOSFUNC0318 | `ios/SmarterDog/StaffCheckout.swift / computePricing(for:configPricing:) @1` | [functions/swift](functions/swift.md#iosfunc0318) |
| IOSFUNC0319 | `ios/SmarterDog/StaffCheckout.swift / displayLabel(for:) @1` | [functions/swift](functions/swift.md#iosfunc0319) |
| IOSFUNC0320 | `ios/SmarterDog/StaffCheckout.swift / isTakeable(_:) @1` | [functions/swift](functions/swift.md#iosfunc0320) |
| IOSFUNC0321 | `ios/SmarterDog/StaffCheckout.swift / money(_:) @1` | [functions/swift](functions/swift.md#iosfunc0321) |
| IOSFUNC0322 | `ios/SmarterDog/StaffCheckout.swift / nextStep(buttonId:) @1` | [functions/swift](functions/swift.md#iosfunc0322) |
| IOSFUNC0323 | `ios/SmarterDog/StaffCheckout.swift / normalizeServiceForSize(_:size:) @1` | [functions/swift](functions/swift.md#iosfunc0323) |
| IOSFUNC0324 | `ios/SmarterDog/StaffCheckout.swift / parseAmount(_:) @1` | [functions/swift](functions/swift.md#iosfunc0324) |
| IOSFUNC0325 | `ios/SmarterDog/StaffCheckout.swift / priceSummary(usualPrice:depositPaid:) @1` | [functions/swift](functions/swift.md#iosfunc0325) |
| IOSFUNC0326 | `ios/SmarterDog/StaffCheckout.swift / resolveServicePricePence(serviceId:size:configPricing:) @1` | [functions/swift](functions/swift.md#iosfunc0326) |
| IOSFUNC0327 | `ios/SmarterDog/StaffCheckout.swift / takeAmount(amountDue:amount:) @1` | [functions/swift](functions/swift.md#iosfunc0327) |
| IOSFUNC0328 | `ios/SmarterDog/StaffCheckout.swift / toPence(_:) @1` | [functions/swift](functions/swift.md#iosfunc0328) |
| IOSFUNC0329 | `ios/SmarterDog/StaffCheckout.swift / undoAction(before:persisted:takingPayment:) @1` | [functions/swift](functions/swift.md#iosfunc0329) |
| IOSFUNC0330 | `ios/SmarterDog/StaffCollectionNotice.swift / attempt(for:) @1` | [functions/swift](functions/swift.md#iosfunc0330) |
| IOSFUNC0331 | `ios/SmarterDog/StaffCollectionNotice.swift / blocksCollectionNotice(status:) @1` | [functions/swift](functions/swift.md#iosfunc0331) |
| IOSFUNC0332 | `ios/SmarterDog/StaffCollectionNotice.swift / chooseSendMessage() @1` | [functions/swift](functions/swift.md#iosfunc0332) |
| IOSFUNC0333 | `ios/SmarterDog/StaffCollectionNotice.swift / formatPhoneForDisplay(_:) @1` | [functions/swift](functions/swift.md#iosfunc0333) |
| IOSFUNC0334 | `ios/SmarterDog/StaffCollectionNotice.swift / formattedDogNames(_:) @1` | [functions/swift](functions/swift.md#iosfunc0334) |
| IOSFUNC0335 | `ios/SmarterDog/StaffCollectionNotice.swift / heldMessage(readyDogNames:waitingDogNames:) @1` | [functions/swift](functions/swift.md#iosfunc0335) |
| IOSFUNC0336 | `ios/SmarterDog/StaffCollectionNotice.swift / isSmsCapableNumber(_:) @1` | [functions/swift](functions/swift.md#iosfunc0336) |
| IOSFUNC0337 | `ios/SmarterDog/StaffCollectionNotice.swift / isValidMinutes(_:) @1` | [functions/swift](functions/swift.md#iosfunc0337) |
| IOSFUNC0338 | `ios/SmarterDog/StaffCollectionNotice.swift / joinNames(_:) @1` | [functions/swift](functions/swift.md#iosfunc0338) |
| IOSFUNC0339 | `ios/SmarterDog/StaffCollectionNotice.swift / loadContacts() @1` | [functions/swift](functions/swift.md#iosfunc0339) |
| IOSFUNC0340 | `ios/SmarterDog/StaffCollectionNotice.swift / pushUnique(_:_:) @1` | [functions/swift](functions/swift.md#iosfunc0340) |
| IOSFUNC0341 | `ios/SmarterDog/StaffCollectionNotice.swift / readiness(bookings:ownerId:currentBookingId:) @1` | [functions/swift](functions/swift.md#iosfunc0341) |
| IOSFUNC0342 | `ios/SmarterDog/StaffCollectionNotice.swift / releasesHeldNotice(beforeStatus:afterStatus:) @1` | [functions/swift](functions/swift.md#iosfunc0342) |
| IOSFUNC0343 | `ios/SmarterDog/StaffCollectionNotice.swift / result(status:) @1` | [functions/swift](functions/swift.md#iosfunc0343) |
| IOSFUNC0344 | `ios/SmarterDog/StaffCollectionNotice.swift / route(for:whatsappUnreachable:) @1` | [functions/swift](functions/swift.md#iosfunc0344) |
| IOSFUNC0345 | `ios/SmarterDog/StaffCollectionNotice.swift / routeNote(_:phone:) @1` | [functions/swift](functions/swift.md#iosfunc0345) |
| IOSFUNC0346 | `ios/SmarterDog/StaffCollectionNotice.swift / send(to:) @1` | [functions/swift](functions/swift.md#iosfunc0346) |
| IOSFUNC0347 | `ios/SmarterDog/StaffCollectionNotice.swift / set(_:for:recipient:) @1` | [functions/swift](functions/swift.md#iosfunc0347) |
| IOSFUNC0348 | `ios/SmarterDog/StaffCollectionNotice.swift / smsText(dogNames:minutes:) @1` | [functions/swift](functions/swift.md#iosfunc0348) |
| IOSFUNC0349 | `ios/SmarterDog/StaffCollectionNotice.swift / state(for:recipient:) @1` | [functions/swift](functions/swift.md#iosfunc0349) |
| IOSFUNC0350 | `ios/SmarterDog/StaffCollectionNotice.swift / titleCase(_:) @1` | [functions/swift](functions/swift.md#iosfunc0350) |
| IOSFUNC0351 | `ios/SmarterDog/StaffCollectionNotice.swift / unreachableRecipients(in:) @1` | [functions/swift](functions/swift.md#iosfunc0351) |
| IOSFUNC0352 | `ios/SmarterDog/StaffCollectionNotice.swift / whatsappPreview(dogNames:minutes:) @1` | [functions/swift](functions/swift.md#iosfunc0352) |
| IOSFUNC0353 | `ios/SmarterDog/StaffDayActions.swift / encode(to:) @1` | [functions/swift](functions/swift.md#iosfunc0353) |
| IOSFUNC0354 | `ios/SmarterDog/StaffDayActions.swift / friendlyError(raw:fallback:) @1` | [functions/swift](functions/swift.md#iosfunc0354) |
| IOSFUNC0355 | `ios/SmarterDog/StaffDayActions.swift / isoTimestamp(_:) @1` | [functions/swift](functions/swift.md#iosfunc0355) |
| IOSFUNC0356 | `ios/SmarterDog/StaffDayActions.swift / legalActions(for:) @1` | [functions/swift](functions/swift.md#iosfunc0356) |
| IOSFUNC0357 | `ios/SmarterDog/StaffDayActions.swift / plan(action:for:now:) @1` | [functions/swift](functions/swift.md#iosfunc0357) |
| IOSFUNC0358 | `ios/SmarterDog/StaffDayActions.swift / reverseStatus(for:previousStatus:) @1` | [functions/swift](functions/swift.md#iosfunc0358) |
| IOSFUNC0359 | `ios/SmarterDog/StaffDayActions.swift / undoAction(for:before:persisted:) @1` | [functions/swift](functions/swift.md#iosfunc0359) |
| IOSFUNC0360 | `ios/SmarterDog/StaffDayModels.swift / accessibilityLabel(_:) @1` | [functions/swift](functions/swift.md#iosfunc0360) |
| IOSFUNC0361 | `ios/SmarterDog/StaffDayModels.swift / bookings(from:) @1` | [functions/swift](functions/swift.md#iosfunc0361) |
| IOSFUNC0362 | `ios/SmarterDog/StaffDayModels.swift / callURL(_:) @1` | [functions/swift](functions/swift.md#iosfunc0362) |
| IOSFUNC0363 | `ios/SmarterDog/StaffDayModels.swift / dateText(_:short:) @1` | [functions/swift](functions/swift.md#iosfunc0363) |
| IOSFUNC0364 | `ios/SmarterDog/StaffDayModels.swift / detailLine(_:) @1` | [functions/swift](functions/swift.md#iosfunc0364) |
| IOSFUNC0365 | `ios/SmarterDog/StaffDayModels.swift / dogName(_:) @1` | [functions/swift](functions/swift.md#iosfunc0365) |
| IOSFUNC0366 | `ios/SmarterDog/StaffDayModels.swift / hasLiveFailedReminder(_:) @1` | [functions/swift](functions/swift.md#iosfunc0366) |
| IOSFUNC0367 | `ios/SmarterDog/StaffDayModels.swift / headerDateText(_:isToday:) @1` | [functions/swift](functions/swift.md#iosfunc0367) |
| IOSFUNC0368 | `ios/SmarterDog/StaffDayModels.swift / isOpen(date:setting:) @1` | [functions/swift](functions/swift.md#iosfunc0368) |
| IOSFUNC0369 | `ios/SmarterDog/StaffDayModels.swift / iso(fromPickerDate:) @1` | [functions/swift](functions/swift.md#iosfunc0369) |
| IOSFUNC0370 | `ios/SmarterDog/StaffDayModels.swift / pickerDate(_:) @1` | [functions/swift](functions/swift.md#iosfunc0370) |
| IOSFUNC0371 | `ios/SmarterDog/StaffDayModels.swift / reminderState(_:) @1` | [functions/swift](functions/swift.md#iosfunc0371) |
| IOSFUNC0372 | `ios/SmarterDog/StaffDayModels.swift / safetySummary(_:) @1` | [functions/swift](functions/swift.md#iosfunc0372) |
| IOSFUNC0373 | `ios/SmarterDog/StaffDayModels.swift / shift(_:days:) @1` | [functions/swift](functions/swift.md#iosfunc0373) |
| IOSFUNC0374 | `ios/SmarterDog/StaffDayModels.swift / snapshot(read:date:now:) @1` | [functions/swift](functions/swift.md#iosfunc0374) |
| IOSFUNC0375 | `ios/SmarterDog/StaffDayModels.swift / tileParts(_:) @1` | [functions/swift](functions/swift.md#iosfunc0375) |
| IOSFUNC0376 | `ios/SmarterDog/StaffDayModels.swift / timeText(_:) @1` | [functions/swift](functions/swift.md#iosfunc0376) |
| IOSFUNC0377 | `ios/SmarterDog/StaffDayModels.swift / totals(_:) @1` | [functions/swift](functions/swift.md#iosfunc0377) |
| IOSFUNC0378 | `ios/SmarterDog/StaffDayModels.swift / weekday(_:) @1` | [functions/swift](functions/swift.md#iosfunc0378) |
| IOSFUNC0379 | `ios/SmarterDog/StaffDayStack.swift / build(bookings:date:now:) @1` | [functions/swift](functions/swift.md#iosfunc0379) |
| IOSFUNC0380 | `ios/SmarterDog/StaffDayStack.swift / cancelledRows(bookings:date:) @1` | [functions/swift](functions/swift.md#iosfunc0380) |
| IOSFUNC0381 | `ios/SmarterDog/StaffDayStack.swift / formatDuration(_:) @1` | [functions/swift](functions/swift.md#iosfunc0381) |
| IOSFUNC0382 | `ios/SmarterDog/StaffDayStack.swift / isConfirmedNoShow(_:) @1` | [functions/swift](functions/swift.md#iosfunc0382) |
| IOSFUNC0383 | `ios/SmarterDog/StaffDayStack.swift / isCountable(_:) @1` | [functions/swift](functions/swift.md#iosfunc0383) |
| IOSFUNC0384 | `ios/SmarterDog/StaffDayStack.swift / isNoShowReason(_:) @1` | [functions/swift](functions/swift.md#iosfunc0384) |
| IOSFUNC0385 | `ios/SmarterDog/StaffDayStack.swift / isUnconfirmed(_:) @1` | [functions/swift](functions/swift.md#iosfunc0385) |
| IOSFUNC0386 | `ios/SmarterDog/StaffDayStack.swift / londonClock(_:) @1` | [functions/swift](functions/swift.md#iosfunc0386) |
| IOSFUNC0387 | `ios/SmarterDog/StaffDayStack.swift / londonDate(_:) @1` | [functions/swift](functions/swift.md#iosfunc0387) |
| IOSFUNC0388 | `ios/SmarterDog/StaffDayStack.swift / minutesSince(_:now:) @1` | [functions/swift](functions/swift.md#iosfunc0388) |
| IOSFUNC0389 | `ios/SmarterDog/StaffDayStack.swift / needsConfirmation(_:) @1` | [functions/swift](functions/swift.md#iosfunc0389) |
| IOSFUNC0390 | `ios/SmarterDog/StaffDayStack.swift / number(_:) @1` | [functions/swift](functions/swift.md#iosfunc0390) |
| IOSFUNC0391 | `ios/SmarterDog/StaffDayStack.swift / orderSafetyFacts(_:) @1` | [functions/swift](functions/swift.md#iosfunc0391) |
| IOSFUNC0392 | `ios/SmarterDog/StaffDayStack.swift / ownerSurname(_:) @1` | [functions/swift](functions/swift.md#iosfunc0392) |
| IOSFUNC0393 | `ios/SmarterDog/StaffDayStack.swift / parseTimestamp(_:) @1` | [functions/swift](functions/swift.md#iosfunc0393) |
| IOSFUNC0394 | `ios/SmarterDog/StaffDayStack.swift / rank(_:) @1` | [functions/swift](functions/swift.md#iosfunc0394) |
| IOSFUNC0395 | `ios/SmarterDog/StaffDayStack.swift / rank(_:) @2` | [functions/swift](functions/swift.md#iosfunc0395) |
| IOSFUNC0396 | `ios/SmarterDog/StaffDayStack.swift / serviceLabel(_:) @1` | [functions/swift](functions/swift.md#iosfunc0396) |
| IOSFUNC0397 | `ios/SmarterDog/StaffDayStack.swift / slotMinutes(_:) @1` | [functions/swift](functions/swift.md#iosfunc0397) |
| IOSFUNC0398 | `ios/SmarterDog/StaffDayStack.swift / stage(of:) @1` | [functions/swift](functions/swift.md#iosfunc0398) |
| IOSFUNC0399 | `ios/SmarterDog/StaffDayStack.swift / subtitle(breed:service:) @1` | [functions/swift](functions/swift.md#iosfunc0399) |
| IOSFUNC0400 | `ios/SmarterDog/StaffDayStack.swift / tone(for:) @1` | [functions/swift](functions/swift.md#iosfunc0400) |
| IOSFUNC0401 | `ios/SmarterDog/StaffDiary.swift / accessibilityLabel(_:) @1` | [functions/swift](functions/swift.md#iosfunc0401) |
| IOSFUNC0402 | `ios/SmarterDog/StaffDiary.swift / applying(_:) @1` | [functions/swift](functions/swift.md#iosfunc0402) |
| IOSFUNC0403 | `ios/SmarterDog/StaffDiary.swift / closureText(_:) @1` | [functions/swift](functions/swift.md#iosfunc0403) |
| IOSFUNC0404 | `ios/SmarterDog/StaffDiary.swift / covers(_:) @1` | [functions/swift](functions/swift.md#iosfunc0404) |
| IOSFUNC0405 | `ios/SmarterDog/StaffDiary.swift / day(week:date:now:) @1` | [functions/swift](functions/swift.md#iosfunc0405) |
| IOSFUNC0406 | `ios/SmarterDog/StaffDiary.swift / dayRead(for:) @1` | [functions/swift](functions/swift.md#iosfunc0406) |
| IOSFUNC0407 | `ios/SmarterDog/StaffDiary.swift / groupText(_:) @1` | [functions/swift](functions/swift.md#iosfunc0407) |
| IOSFUNC0408 | `ios/SmarterDog/StaffDiary.swift / item(_:) @1` | [functions/swift](functions/swift.md#iosfunc0408) |
| IOSFUNC0409 | `ios/SmarterDog/StaffDiary.swift / monday(of:) @1` | [functions/swift](functions/swift.md#iosfunc0409) |
| IOSFUNC0410 | `ios/SmarterDog/StaffDiary.swift / seatOverrides(for:) @1` | [functions/swift](functions/swift.md#iosfunc0410) |
| IOSFUNC0411 | `ios/SmarterDog/StaffDiary.swift / seatText(_:) @1` | [functions/swift](functions/swift.md#iosfunc0411) |
| IOSFUNC0412 | `ios/SmarterDog/StaffDiary.swift / setting(for:) @1` | [functions/swift](functions/swift.md#iosfunc0412) |
| IOSFUNC0413 | `ios/SmarterDog/StaffDiary.swift / strip(monday:week:now:) @1` | [functions/swift](functions/swift.md#iosfunc0413) |
| IOSFUNC0414 | `ios/SmarterDog/StaffDiary.swift / summary(_:) @1` | [functions/swift](functions/swift.md#iosfunc0414) |
| IOSFUNC0415 | `ios/SmarterDog/StaffDiary.swift / weekDates(_:) @1` | [functions/swift](functions/swift.md#iosfunc0415) |
| IOSFUNC0416 | `ios/SmarterDog/StaffDiary.swift / weekTitle(_:) @1` | [functions/swift](functions/swift.md#iosfunc0416) |
| IOSFUNC0417 | `ios/SmarterDog/StaffDiaryModel.swift / listenForRealtimeUpdates(coalesceWindow:) @1` | [functions/swift](functions/swift.md#iosfunc0417) |
| IOSFUNC0418 | `ios/SmarterDog/StaffDiaryModel.swift / load() @1` | [functions/swift](functions/swift.md#iosfunc0418) |
| IOSFUNC0419 | `ios/SmarterDog/StaffDiaryModel.swift / loadWeek(_:) @1` | [functions/swift](functions/swift.md#iosfunc0419) |
| IOSFUNC0420 | `ios/SmarterDog/StaffDiaryModel.swift / prepareActions() @1` | [functions/swift](functions/swift.md#iosfunc0420) |
| IOSFUNC0421 | `ios/SmarterDog/StaffDiaryModel.swift / refreshQuietly() @1` | [functions/swift](functions/swift.md#iosfunc0421) |
| IOSFUNC0422 | `ios/SmarterDog/StaffDiaryModel.swift / row(id:) @1` | [functions/swift](functions/swift.md#iosfunc0422) |
| IOSFUNC0423 | `ios/SmarterDog/StaffDiaryModel.swift / show(_:) @1` | [functions/swift](functions/swift.md#iosfunc0423) |
| IOSFUNC0424 | `ios/SmarterDog/StaffDiaryModel.swift / showNextDay() @1` | [functions/swift](functions/swift.md#iosfunc0424) |
| IOSFUNC0425 | `ios/SmarterDog/StaffDiaryModel.swift / showNextWeek() @1` | [functions/swift](functions/swift.md#iosfunc0425) |
| IOSFUNC0426 | `ios/SmarterDog/StaffDiaryModel.swift / showPreviousDay() @1` | [functions/swift](functions/swift.md#iosfunc0426) |
| IOSFUNC0427 | `ios/SmarterDog/StaffDiaryModel.swift / showPreviousWeek() @1` | [functions/swift](functions/swift.md#iosfunc0427) |
| IOSFUNC0428 | `ios/SmarterDog/StaffDiaryModel.swift / showToday() @1` | [functions/swift](functions/swift.md#iosfunc0428) |
| IOSFUNC0429 | `ios/SmarterDog/StaffDiaryModel.swift / tick() @1` | [functions/swift](functions/swift.md#iosfunc0429) |
| IOSFUNC0430 | `ios/SmarterDog/StaffDiaryView.swift / accessibilityLabel(_:) @1` | [functions/swift](functions/swift.md#iosfunc0430) |
| IOSFUNC0431 | `ios/SmarterDog/StaffDiaryView.swift / sizeText(_:) @1` | [functions/swift](functions/swift.md#iosfunc0431) |
| IOSFUNC0432 | `ios/SmarterDog/StaffDiaryView.swift / trailingFact(_:) @1` | [functions/swift](functions/swift.md#iosfunc0432) |
| IOSFUNC0433 | `ios/SmarterDog/StaffPush.swift / activateStaffSession(bundleId:environment:) @1` | [functions/swift](functions/swift.md#iosfunc0433) |
| IOSFUNC0434 | `ios/SmarterDog/StaffPush.swift / consumePendingDestination() @1` | [functions/swift](functions/swift.md#iosfunc0434) |
| IOSFUNC0435 | `ios/SmarterDog/StaffPush.swift / didReceiveDeviceToken(_:bundleId:environment:) @1` | [functions/swift](functions/swift.md#iosfunc0435) |
| IOSFUNC0436 | `ios/SmarterDog/StaffPush.swift / disableOnSignOut(bundleId:environment:) @1` | [functions/swift](functions/swift.md#iosfunc0436) |
| IOSFUNC0437 | `ios/SmarterDog/StaffPush.swift / handleNotificationTap(userInfo:) @1` | [functions/swift](functions/swift.md#iosfunc0437) |
| IOSFUNC0438 | `ios/SmarterDog/StaffPush.swift / hexToken(from:) @1` | [functions/swift](functions/swift.md#iosfunc0438) |
| IOSFUNC0439 | `ios/SmarterDog/StaffPush.swift / registerDevice(_:) @1` | [functions/swift](functions/swift.md#iosfunc0439) |
| IOSFUNC0440 | `ios/SmarterDog/StaffPush.swift / route(from:) @1` | [functions/swift](functions/swift.md#iosfunc0440) |
| IOSFUNC0441 | `ios/SmarterDog/StaffPush.swift / sessionAction(for:) @1` | [functions/swift](functions/swift.md#iosfunc0441) |
| IOSFUNC0442 | `ios/SmarterDog/StaffPush.swift / settle(on:bundleId:environment:) @1` | [functions/swift](functions/swift.md#iosfunc0442) |
| IOSFUNC0443 | `ios/SmarterDog/StaffPush.swift / updateAuthorizationState(_:) @1` | [functions/swift](functions/swift.md#iosfunc0443) |
| IOSFUNC0444 | `ios/SmarterDog/StaffPush.swift / validISODate(_:) @1` | [functions/swift](functions/swift.md#iosfunc0444) |
| IOSFUNC0445 | `ios/SmarterDog/StaffStatusPalette.swift / resolve(status:cancelReason:confirmation:) @1` | [functions/swift](functions/swift.md#iosfunc0445) |
| IOSFUNC0446 | `ios/SmarterDog/StaffStatusPalette.swift / rgb(_:) @1` | [functions/swift](functions/swift.md#iosfunc0446) |
| IOSFUNC0447 | `ios/SmarterDog/StaffStatusPalette.swift / tone(_:) @1` | [functions/swift](functions/swift.md#iosfunc0447) |
| IOSFUNC0448 | `ios/SmarterDog/StaffStatusPalette.swift / unknown(_:) @1` | [functions/swift](functions/swift.md#iosfunc0448) |
| IOSFUNC0449 | `ios/SmarterDog/StaffTerminal.swift / apply(_:to:) @1` | [functions/swift](functions/swift.md#iosfunc0449) |
| IOSFUNC0450 | `ios/SmarterDog/StaffTerminal.swift / apply(_:to:now:) @2` | [functions/swift](functions/swift.md#iosfunc0450) |
| IOSFUNC0451 | `ios/SmarterDog/StaffTerminal.swift / applyCancel(_:to:) @1` | [functions/swift](functions/swift.md#iosfunc0451) |
| IOSFUNC0452 | `ios/SmarterDog/StaffTerminal.swift / canConfirmChecked(holdExpiresAt:expired:now:) @1` | [functions/swift](functions/swift.md#iosfunc0452) |
| IOSFUNC0453 | `ios/SmarterDog/StaffTerminal.swift / cancel(checkoutId:) @1` | [functions/swift](functions/swift.md#iosfunc0453) |
| IOSFUNC0454 | `ios/SmarterDog/StaffTerminal.swift / check(status:body:) @1` | [functions/swift](functions/swift.md#iosfunc0454) |
| IOSFUNC0455 | `ios/SmarterDog/StaffTerminal.swift / confirmChecked(checkoutId:) @1` | [functions/swift](functions/swift.md#iosfunc0455) |
| IOSFUNC0456 | `ios/SmarterDog/StaffTerminal.swift / find(bookingId:) @1` | [functions/swift](functions/swift.md#iosfunc0456) |
| IOSFUNC0457 | `ios/SmarterDog/StaffTerminal.swift / followUp(_:) @1` | [functions/swift](functions/swift.md#iosfunc0457) |
| IOSFUNC0458 | `ios/SmarterDog/StaffTerminal.swift / isEnabled() @1` | [functions/swift](functions/swift.md#iosfunc0458) |
| IOSFUNC0459 | `ios/SmarterDog/StaffTerminal.swift / lookup(status:body:) @1` | [functions/swift](functions/swift.md#iosfunc0459) |
| IOSFUNC0460 | `ios/SmarterDog/StaffTerminal.swift / openPayments() @1` | [functions/swift](functions/swift.md#iosfunc0460) |
| IOSFUNC0461 | `ios/SmarterDog/StaffTerminal.swift / openPayments(status:body:) @2` | [functions/swift](functions/swift.md#iosfunc0461) |
| IOSFUNC0462 | `ios/SmarterDog/StaffTerminal.swift / parseISO8601(_:) @1` | [functions/swift](functions/swift.md#iosfunc0462) |
| IOSFUNC0463 | `ios/SmarterDog/StaffTerminal.swift / pence(_:) @1` | [functions/swift](functions/swift.md#iosfunc0463) |
| IOSFUNC0464 | `ios/SmarterDog/StaffTerminal.swift / refusalText(_:status:) @1` | [functions/swift](functions/swift.md#iosfunc0464) |
| IOSFUNC0465 | `ios/SmarterDog/StaffTerminal.swift / reply(status:body:) @1` | [functions/swift](functions/swift.md#iosfunc0465) |
| IOSFUNC0466 | `ios/SmarterDog/StaffTerminal.swift / start(bookingId:amountPence:) @1` | [functions/swift](functions/swift.md#iosfunc0466) |
| IOSFUNC0467 | `ios/SmarterDog/StaffTerminal.swift / status(checkoutId:) @1` | [functions/swift](functions/swift.md#iosfunc0467) |
| IOSFUNC0468 | `ios/SmarterDog/StaffTodayLayout.swift / circleAction(for:canWrite:) @1` | [functions/swift](functions/swift.md#iosfunc0468) |
| IOSFUNC0469 | `ios/SmarterDog/StaffTodayLayout.swift / circleLabel(_:dogName:) @1` | [functions/swift](functions/swift.md#iosfunc0469) |
| IOSFUNC0470 | `ios/SmarterDog/StaffTodayLayout.swift / mark(for:) @1` | [functions/swift](functions/swift.md#iosfunc0470) |
| IOSFUNC0471 | `ios/SmarterDog/StaffTodayLayout.swift / statusLine(_:) @1` | [functions/swift](functions/swift.md#iosfunc0471) |
| IOSFUNC0472 | `ios/SmarterDog/StaffTodayLayout.swift / summary(_:) @1` | [functions/swift](functions/swift.md#iosfunc0472) |
| IOSFUNC0473 | `ios/SmarterDog/StaffTodayLayout.swift / title(_:isToday:) @1` | [functions/swift](functions/swift.md#iosfunc0473) |
| IOSFUNC0474 | `ios/SmarterDog/StaffTodayLayout.swift / toGo(_:) @1` | [functions/swift](functions/swift.md#iosfunc0474) |
| IOSFUNC0475 | `ios/SmarterDog/StaffTodayModel.swift / adopt(_:for:) @1` | [functions/swift](functions/swift.md#iosfunc0475) |
| IOSFUNC0476 | `ios/SmarterDog/StaffTodayModel.swift / cancelTerminal(bookingId:) @1` | [functions/swift](functions/swift.md#iosfunc0476) |
| IOSFUNC0477 | `ios/SmarterDog/StaffTodayModel.swift / checkTerminal() @1` | [functions/swift](functions/swift.md#iosfunc0477) |
| IOSFUNC0478 | `ios/SmarterDog/StaffTodayModel.swift / checkTerminalAgain(bookingId:) @1` | [functions/swift](functions/swift.md#iosfunc0478) |
| IOSFUNC0479 | `ios/SmarterDog/StaffTodayModel.swift / confirmTerminalChecked(bookingId:) @1` | [functions/swift](functions/swift.md#iosfunc0479) |
| IOSFUNC0480 | `ios/SmarterDog/StaffTodayModel.swift / dismissBanner() @1` | [functions/swift](functions/swift.md#iosfunc0480) |
| IOSFUNC0481 | `ios/SmarterDog/StaffTodayModel.swift / dismissTerminal(bookingId:) @1` | [functions/swift](functions/swift.md#iosfunc0481) |
| IOSFUNC0482 | `ios/SmarterDog/StaffTodayModel.swift / isBusy(_:) @1` | [functions/swift](functions/swift.md#iosfunc0482) |
| IOSFUNC0483 | `ios/SmarterDog/StaffTodayModel.swift / listenForRealtimeUpdates(coalesceWindow:) @1` | [functions/swift](functions/swift.md#iosfunc0483) |
| IOSFUNC0484 | `ios/SmarterDog/StaffTodayModel.swift / load() @1` | [functions/swift](functions/swift.md#iosfunc0484) |
| IOSFUNC0485 | `ios/SmarterDog/StaffTodayModel.swift / loadCollectionRecipients(ownerId:) @1` | [functions/swift](functions/swift.md#iosfunc0485) |
| IOSFUNC0486 | `ios/SmarterDog/StaffTodayModel.swift / loadCollectionRecipients(ownerId:) @2` | [functions/swift](functions/swift.md#iosfunc0486) |
| IOSFUNC0487 | `ios/SmarterDog/StaffTodayModel.swift / loadDay(_:) @1` | [functions/swift](functions/swift.md#iosfunc0487) |
| IOSFUNC0488 | `ios/SmarterDog/StaffTodayModel.swift / observeBookings() @1` | [functions/swift](functions/swift.md#iosfunc0488) |
| IOSFUNC0489 | `ios/SmarterDog/StaffTodayModel.swift / observeBookings() @2` | [functions/swift](functions/swift.md#iosfunc0489) |
| IOSFUNC0490 | `ios/SmarterDog/StaffTodayModel.swift / perform(_:on:) @1` | [functions/swift](functions/swift.md#iosfunc0490) |
| IOSFUNC0491 | `ios/SmarterDog/StaffTodayModel.swift / performCheckout(on:method:amountTaken:) @1` | [functions/swift](functions/swift.md#iosfunc0491) |
| IOSFUNC0492 | `ios/SmarterDog/StaffTodayModel.swift / performUndo(_:) @1` | [functions/swift](functions/swift.md#iosfunc0492) |
| IOSFUNC0493 | `ios/SmarterDog/StaffTodayModel.swift / refreshQuietly() @1` | [functions/swift](functions/swift.md#iosfunc0493) |
| IOSFUNC0494 | `ios/SmarterDog/StaffTodayModel.swift / refreshTerminal() @1` | [functions/swift](functions/swift.md#iosfunc0494) |
| IOSFUNC0495 | `ios/SmarterDog/StaffTodayModel.swift / retry(_:) @1` | [functions/swift](functions/swift.md#iosfunc0495) |
| IOSFUNC0496 | `ios/SmarterDog/StaffTodayModel.swift / row(id:) @1` | [functions/swift](functions/swift.md#iosfunc0496) |
| IOSFUNC0497 | `ios/SmarterDog/StaffTodayModel.swift / sendCollectionNotice(_:) @1` | [functions/swift](functions/swift.md#iosfunc0497) |
| IOSFUNC0498 | `ios/SmarterDog/StaffTodayModel.swift / sendCollectionNotice(_:) @2` | [functions/swift](functions/swift.md#iosfunc0498) |
| IOSFUNC0499 | `ios/SmarterDog/StaffTodayModel.swift / sendToTerminal(_:amount:) @1` | [functions/swift](functions/swift.md#iosfunc0499) |
| IOSFUNC0500 | `ios/SmarterDog/StaffTodayModel.swift / show(_:) @1` | [functions/swift](functions/swift.md#iosfunc0500) |
| IOSFUNC0501 | `ios/SmarterDog/StaffTodayModel.swift / showDate(_:) @1` | [functions/swift](functions/swift.md#iosfunc0501) |
| IOSFUNC0502 | `ios/SmarterDog/StaffTodayModel.swift / showNextDay() @1` | [functions/swift](functions/swift.md#iosfunc0502) |
| IOSFUNC0503 | `ios/SmarterDog/StaffTodayModel.swift / showPreviousDay() @1` | [functions/swift](functions/swift.md#iosfunc0503) |
| IOSFUNC0504 | `ios/SmarterDog/StaffTodayModel.swift / showToday() @1` | [functions/swift](functions/swift.md#iosfunc0504) |
| IOSFUNC0505 | `ios/SmarterDog/StaffTodayModel.swift / takeCollectionPrompt() @1` | [functions/swift](functions/swift.md#iosfunc0505) |
| IOSFUNC0506 | `ios/SmarterDog/StaffTodayModel.swift / terminalAttempt(for:) @1` | [functions/swift](functions/swift.md#iosfunc0506) |
| IOSFUNC0507 | `ios/SmarterDog/StaffTodayModel.swift / tick() @1` | [functions/swift](functions/swift.md#iosfunc0507) |
| IOSFUNC0508 | `ios/SmarterDog/StaffTodayModel.swift / updateBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0508) |
| IOSFUNC0509 | `ios/SmarterDog/StaffTodayModel.swift / updateBooking(_:) @2` | [functions/swift](functions/swift.md#iosfunc0509) |
| IOSFUNC0510 | `ios/SmarterDog/StaffTodayView.swift / attach() @1` | [functions/swift](functions/swift.md#iosfunc0510) |
| IOSFUNC0511 | `ios/SmarterDog/StaffTodayView.swift / didntShowAlert(for:isPresented:confirm:) @1` | [functions/swift](functions/swift.md#iosfunc0511) |
| IOSFUNC0512 | `ios/SmarterDog/StaffTodayView.swift / fieldText(_:) @1` | [functions/swift](functions/swift.md#iosfunc0512) |
| IOSFUNC0513 | `ios/SmarterDog/StaffTodayView.swift / forwardingTarget(for:) @1` | [functions/swift](functions/swift.md#iosfunc0513) |
| IOSFUNC0514 | `ios/SmarterDog/StaffTodayView.swift / leaveCheckoutAlert(for:isPresented:leave:) @1` | [functions/swift](functions/swift.md#iosfunc0514) |
| IOSFUNC0515 | `ios/SmarterDog/StaffTodayView.swift / makeBody(configuration:) @1` | [functions/swift](functions/swift.md#iosfunc0515) |
| IOSFUNC0516 | `ios/SmarterDog/StaffTodayView.swift / makeBody(configuration:) @2` | [functions/swift](functions/swift.md#iosfunc0516) |
| IOSFUNC0517 | `ios/SmarterDog/StaffTodayView.swift / makeUIViewController(context:) @1` | [functions/swift](functions/swift.md#iosfunc0517) |
| IOSFUNC0518 | `ios/SmarterDog/StaffTodayView.swift / presentationControllerDidAttemptToDismiss(_:) @1` | [functions/swift](functions/swift.md#iosfunc0518) |
| IOSFUNC0519 | `ios/SmarterDog/StaffTodayView.swift / presentationControllerDidDismiss(_:) @1` | [functions/swift](functions/swift.md#iosfunc0519) |
| IOSFUNC0520 | `ios/SmarterDog/StaffTodayView.swift / presentationControllerShouldDismiss(_:) @1` | [functions/swift](functions/swift.md#iosfunc0520) |
| IOSFUNC0521 | `ios/SmarterDog/StaffTodayView.swift / presentationControllerWillDismiss(_:) @1` | [functions/swift](functions/swift.md#iosfunc0521) |
| IOSFUNC0522 | `ios/SmarterDog/StaffTodayView.swift / responds(to:) @1` | [functions/swift](functions/swift.md#iosfunc0522) |
| IOSFUNC0523 | `ios/SmarterDog/StaffTodayView.swift / staffSheetDetents(_:) @1` | [functions/swift](functions/swift.md#iosfunc0523) |
| IOSFUNC0524 | `ios/SmarterDog/StaffTodayView.swift / updateUIViewController(_:context:) @1` | [functions/swift](functions/swift.md#iosfunc0524) |
| IOSFUNC0525 | `ios/SmarterDog/StaffTodayView.swift / viewWillAppear(_:) @1` | [functions/swift](functions/swift.md#iosfunc0525) |
| IOSFUNC0526 | `ios/SmarterDog/SupabaseBookingClient.swift / appBookingEnabled() @1` | [functions/swift](functions/swift.md#iosfunc0526) |
| IOSFUNC0527 | `ios/SmarterDog/SupabaseBookingClient.swift / cancelBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0527) |
| IOSFUNC0528 | `ios/SmarterDog/SupabaseBookingClient.swift / confirmBooking(id:) @1` | [functions/swift](functions/swift.md#iosfunc0528) |
| IOSFUNC0529 | `ios/SmarterDog/SupabaseBookingClient.swift / createBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0529) |
| IOSFUNC0530 | `ios/SmarterDog/SupabaseBookingClient.swift / findBookings(date:) @1` | [functions/swift](functions/swift.md#iosfunc0530) |
| IOSFUNC0531 | `ios/SmarterDog/SupabaseBookingClient.swift / loadBookings(ids:) @1` | [functions/swift](functions/swift.md#iosfunc0531) |
| IOSFUNC0532 | `ios/SmarterDog/SupabaseBookingClient.swift / loadCalendar(from:to:) @1` | [functions/swift](functions/swift.md#iosfunc0532) |
| IOSFUNC0533 | `ios/SmarterDog/SupabaseBookingClient.swift / loadDogs() @1` | [functions/swift](functions/swift.md#iosfunc0533) |
| IOSFUNC0534 | `ios/SmarterDog/SupabaseBookingClient.swift / loadLastMinuteSlots() @1` | [functions/swift](functions/swift.md#iosfunc0534) |
| IOSFUNC0535 | `ios/SmarterDog/SupabaseBookingClient.swift / loadRules() @1` | [functions/swift](functions/swift.md#iosfunc0535) |
| IOSFUNC0536 | `ios/SmarterDog/SupabaseBookingClient.swift / read(from:) @1` | [functions/swift](functions/swift.md#iosfunc0536) |
| IOSFUNC0537 | `ios/SmarterDog/SupabaseBookingClient.swift / reloadBooking(id:) @1` | [functions/swift](functions/swift.md#iosfunc0537) |
| IOSFUNC0538 | `ios/SmarterDog/SupabaseBookingClient.swift / reschedule(_:) @1` | [functions/swift](functions/swift.md#iosfunc0538) |
| IOSFUNC0539 | `ios/SmarterDog/SupabaseDepositClient.swift / charge(bookingId:sourceId:) @1` | [functions/swift](functions/swift.md#iosfunc0539) |
| IOSFUNC0540 | `ios/SmarterDog/SupabaseDogsClient.swift / addDog(_:humanId:) @1` | [functions/swift](functions/swift.md#iosfunc0540) |
| IOSFUNC0541 | `ios/SmarterDog/SupabaseDogsClient.swift / loadDogs() @1` | [functions/swift](functions/swift.md#iosfunc0541) |
| IOSFUNC0542 | `ios/SmarterDog/SupabaseDogsClient.swift / ownHumanId() @1` | [functions/swift](functions/swift.md#iosfunc0542) |
| IOSFUNC0543 | `ios/SmarterDog/SupabaseDogsClient.swift / saveGroomPreferences(dogId:text:) @1` | [functions/swift](functions/swift.md#iosfunc0543) |
| IOSFUNC0544 | `ios/SmarterDog/SupabaseDogsClient.swift / updateDog(id:_:) @1` | [functions/swift](functions/swift.md#iosfunc0544) |
| IOSFUNC0545 | `ios/SmarterDog/SupabaseHomeClient.swift / loadHome() @1` | [functions/swift](functions/swift.md#iosfunc0545) |
| IOSFUNC0546 | `ios/SmarterDog/SupabaseHomeClient.swift / loadPickupOffsetMinutes() @1` | [functions/swift](functions/swift.md#iosfunc0546) |
| IOSFUNC0547 | `ios/SmarterDog/SupabasePushClient.swift / registerDevice(_:) @1` | [functions/swift](functions/swift.md#iosfunc0547) |
| IOSFUNC0548 | `ios/SmarterDog/SupabaseSessionClient.swift / connected() @1` | [functions/swift](functions/swift.md#iosfunc0548) |
| IOSFUNC0549 | `ios/SmarterDog/SupabaseSessionClient.swift / linkHuman() @1` | [functions/swift](functions/swift.md#iosfunc0549) |
| IOSFUNC0550 | `ios/SmarterDog/SupabaseSessionClient.swift / make() @1` | [functions/swift](functions/swift.md#iosfunc0550) |
| IOSFUNC0551 | `ios/SmarterDog/SupabaseSessionClient.swift / phoneOnFile(_:) @1` | [functions/swift](functions/swift.md#iosfunc0551) |
| IOSFUNC0552 | `ios/SmarterDog/SupabaseSessionClient.swift / sendCode(phone:captchaToken:) @1` | [functions/swift](functions/swift.md#iosfunc0552) |
| IOSFUNC0553 | `ios/SmarterDog/SupabaseSessionClient.swift / signIn(email:password:captchaToken:) @2` | [functions/swift](functions/swift.md#iosfunc0553) |
| IOSFUNC0554 | `ios/SmarterDog/SupabaseSessionClient.swift / signIn(phone:password:captchaToken:) @1` | [functions/swift](functions/swift.md#iosfunc0554) |
| IOSFUNC0555 | `ios/SmarterDog/SupabaseSessionClient.swift / signOut() @1` | [functions/swift](functions/swift.md#iosfunc0555) |
| IOSFUNC0556 | `ios/SmarterDog/SupabaseSessionClient.swift / signupState(humanId:) @1` | [functions/swift](functions/swift.md#iosfunc0556) |
| IOSFUNC0557 | `ios/SmarterDog/SupabaseSessionClient.swift / staffProfile(userId:) @1` | [functions/swift](functions/swift.md#iosfunc0557) |
| IOSFUNC0558 | `ios/SmarterDog/SupabaseSessionClient.swift / verifyCode(phone:code:) @1` | [functions/swift](functions/swift.md#iosfunc0558) |
| IOSFUNC0559 | `ios/SmarterDog/SupabaseStaffDayClient.swift / cancel(checkoutId:) @1` | [functions/swift](functions/swift.md#iosfunc0559) |
| IOSFUNC0560 | `ios/SmarterDog/SupabaseStaffDayClient.swift / confirmChecked(checkoutId:) @1` | [functions/swift](functions/swift.md#iosfunc0560) |
| IOSFUNC0561 | `ios/SmarterDog/SupabaseStaffDayClient.swift / find(bookingId:) @1` | [functions/swift](functions/swift.md#iosfunc0561) |
| IOSFUNC0562 | `ios/SmarterDog/SupabaseStaffDayClient.swift / isEnabled() @1` | [functions/swift](functions/swift.md#iosfunc0562) |
| IOSFUNC0563 | `ios/SmarterDog/SupabaseStaffDayClient.swift / loadCollectionRecipients(ownerId:) @1` | [functions/swift](functions/swift.md#iosfunc0563) |
| IOSFUNC0564 | `ios/SmarterDog/SupabaseStaffDayClient.swift / loadDay(_:) @1` | [functions/swift](functions/swift.md#iosfunc0564) |
| IOSFUNC0565 | `ios/SmarterDog/SupabaseStaffDayClient.swift / observeBookings() @1` | [functions/swift](functions/swift.md#iosfunc0565) |
| IOSFUNC0566 | `ios/SmarterDog/SupabaseStaffDayClient.swift / openPayments() @1` | [functions/swift](functions/swift.md#iosfunc0566) |
| IOSFUNC0567 | `ios/SmarterDog/SupabaseStaffDayClient.swift / sendCollectionNotice(_:) @1` | [functions/swift](functions/swift.md#iosfunc0567) |
| IOSFUNC0568 | `ios/SmarterDog/SupabaseStaffDayClient.swift / start(bookingId:amountPence:) @1` | [functions/swift](functions/swift.md#iosfunc0568) |
| IOSFUNC0569 | `ios/SmarterDog/SupabaseStaffDayClient.swift / status(checkoutId:) @1` | [functions/swift](functions/swift.md#iosfunc0569) |
| IOSFUNC0570 | `ios/SmarterDog/SupabaseStaffDayClient.swift / updateBooking(_:) @1` | [functions/swift](functions/swift.md#iosfunc0570) |
| IOSFUNC0571 | `ios/SmarterDog/SupabaseStaffDiaryClient.swift / loadWeek(_:) @1` | [functions/swift](functions/swift.md#iosfunc0571) |

## LAUNCH

| ID | Name or binding | Location |
|---|---|---|
| LAUNCH0001 | `-liveBooking` | [configuration](configuration.md#launch0001) |
| LAUNCH0002 | `-liveStaffToday` | [configuration](configuration.md#launch0002) |
| LAUNCH0003 | `-sampleBookGroom` | [configuration](configuration.md#launch0003) |
| LAUNCH0004 | `-sampleBooked` | [configuration](configuration.md#launch0004) |
| LAUNCH0005 | `-sampleBookedGroup` | [configuration](configuration.md#launch0005) |
| LAUNCH0006 | `-sampleBooking` | [configuration](configuration.md#launch0006) |
| LAUNCH0007 | `-sampleCancellation` | [configuration](configuration.md#launch0007) |
| LAUNCH0008 | `-sampleHome` | [configuration](configuration.md#launch0008) |
| LAUNCH0009 | `-samplePreset` | [configuration](configuration.md#launch0009) |
| LAUNCH0010 | `-sampleStaffDiary` | [configuration](configuration.md#launch0010) |
| LAUNCH0011 | `-sampleStaffToday` | [configuration](configuration.md#launch0011) |
| LAUNCH0012 | `-sandboxDeclined` | [configuration](configuration.md#launch0012) |
| LAUNCH0013 | `-sandboxDeposits` | [configuration](configuration.md#launch0013) |

## MIGRATION

| ID | Name or binding | Location |
|---|---|---|
| MIGRATION0001 | `20260330095121_initial_schema` | [functions/migrations](functions/migrations.md#migration0001) |
| MIGRATION0002 | `20260330095135_auth_staff_profiles` | [functions/migrations](functions/migrations.md#migration0002) |
| MIGRATION0003 | `20260330095217_phase5_schema` | [functions/migrations](functions/migrations.md#migration0003) |
| MIGRATION0004 | `20260330095231_rls_policies` | [functions/migrations](functions/migrations.md#migration0004) |
| MIGRATION0005 | `20260330095239_restrict_role_escalation` | [functions/migrations](functions/migrations.md#migration0005) |
| MIGRATION0006 | `20260331083432_capacity_trigger` | [functions/migrations](functions/migrations.md#migration0006) |
| MIGRATION0007 | `20260401142945_phase2_booking` | [functions/migrations](functions/migrations.md#migration0007) |
| MIGRATION0008 | `20260403160647_notification_log` | [functions/migrations](functions/migrations.md#migration0008) |
| MIGRATION0009 | `20260403161032_staff_profile_phone` | [functions/migrations](functions/migrations.md#migration0009) |
| MIGRATION0010 | `20260404012036_revoke_demo_rpcs` | [functions/migrations](functions/migrations.md#migration0010) |
| MIGRATION0011 | `20260407212201_indexes_and_functions` | [functions/migrations](functions/migrations.md#migration0011) |
| MIGRATION0012 | `20260408013725_waitlist` | [functions/migrations](functions/migrations.md#migration0012) |
| MIGRATION0013 | `20260408013843_fix_waitlist_policies` | [functions/migrations](functions/migrations.md#migration0013) |
| MIGRATION0014 | `20260408032524_add_chain_id_to_bookings` | [functions/migrations](functions/migrations.md#migration0014) |
| MIGRATION0015 | `20260412122503_cron_and_waitlist_notify` | [functions/migrations](functions/migrations.md#migration0015) |
| MIGRATION0016 | `20260413135120_waitlist_pg_net_trigger` | [functions/migrations](functions/migrations.md#migration0016) |
| MIGRATION0017 | `20260413135853_cancel_reason` | [functions/migrations](functions/migrations.md#migration0017) |
| MIGRATION0018 | `20260413140454_security_hardening` | [functions/migrations](functions/migrations.md#migration0018) |
| MIGRATION0019 | `20260414022627_fix_staff_profiles_rls_recursion` | [functions/migrations](functions/migrations.md#migration0019) |
| MIGRATION0020 | `20260414022635_calendar_feed_tokens` | [functions/migrations](functions/migrations.md#migration0020) |
| MIGRATION0021 | `20260414022643_fix_calendar_token_search_path` | [functions/migrations](functions/migrations.md#migration0021) |
| MIGRATION0022 | `20260414134227_fix_waitlist_rls` | [functions/migrations](functions/migrations.md#migration0022) |
| MIGRATION0023 | `20260414163119_restrict_customer_self_update` | [functions/migrations](functions/migrations.md#migration0023) |
| MIGRATION0024 | `20260416084722_fix_waitlist_trigger_auth` | [functions/migrations](functions/migrations.md#migration0024) |
| MIGRATION0025 | `20260421115214_add_deposit_amount_to_bookings` | [functions/migrations](functions/migrations.md#migration0025) |
| MIGRATION0026 | `20260422004157_reminder_preferences` | [functions/migrations](functions/migrations.md#migration0026) |
| MIGRATION0027 | `20260422012809_groom_photos` | [functions/migrations](functions/migrations.md#migration0027) |
| MIGRATION0028 | `20260422013402_create_salon_todos_table` | [functions/migrations](functions/migrations.md#migration0028) |
| MIGRATION0029 | `20260422073008_secure_salon_todos` | [functions/migrations](functions/migrations.md#migration0029) |
| MIGRATION0030 | `20260422081058_performance_advisors` | [functions/migrations](functions/migrations.md#migration0030) |
| MIGRATION0031 | `20260422160125_trusted_relationship` | [functions/migrations](functions/migrations.md#migration0031) |
| MIGRATION0032 | `20260424001635_whatsapp_schema` | [functions/migrations](functions/migrations.md#migration0032) |
| MIGRATION0033 | `20260424001657_whatsapp_agent_trigger` | [functions/migrations](functions/migrations.md#migration0033) |
| MIGRATION0034 | `20260424003835_whatsapp_agent_config` | [functions/migrations](functions/migrations.md#migration0034) |
| MIGRATION0035 | `20260424021708_whatsapp_unread_count_fix` | [functions/migrations](functions/migrations.md#migration0035) |
| MIGRATION0036 | `20260424022138_whatsapp_draft_reject_reason` | [functions/migrations](functions/migrations.md#migration0036) |
| MIGRATION0037 | `20260427142614_whatsapp_realtime_publication` | [functions/migrations](functions/migrations.md#migration0037) |
| MIGRATION0038 | `20260427145146_whatsapp_last_outbound_at` | [functions/migrations](functions/migrations.md#migration0038) |
| MIGRATION0039 | `20260427151411_apply_whatsapp_booking_action` | [functions/migrations](functions/migrations.md#migration0039) |
| MIGRATION0040 | `20260428055019_whatsapp_agent_availability` | [functions/migrations](functions/migrations.md#migration0040) |
| MIGRATION0041 | `20260428224246_whatsapp_agent_large_dog_availability` | [functions/migrations](functions/migrations.md#migration0041) |
| MIGRATION0042 | `20260430090711_whatsapp_agent_availability_honour_seat_overrides` | [functions/migrations](functions/migrations.md#migration0042) |
| MIGRATION0043 | `20260430121357_whatsapp_agent_availability_overrides_coalesce` | [functions/migrations](functions/migrations.md#migration0043) |
| MIGRATION0044 | `20260505104132_whatsapp_agent_risk_and_state` | [functions/migrations](functions/migrations.md#migration0044) |
| MIGRATION0045 | `20260505202745_booking_status_notification_triggers` | [functions/migrations](functions/migrations.md#migration0045) |
| MIGRATION0046 | `20260505210120_webhook_secret_via_vault` | [functions/migrations](functions/migrations.md#migration0046) |
| MIGRATION0047 | `20260505210721_humans_opt_out_columns` | [functions/migrations](functions/migrations.md#migration0047) |
| MIGRATION0048 | `20260506153101_fix_security_notifications_status` | [functions/migrations](functions/migrations.md#migration0048) |
| MIGRATION0049 | `20260506220411_fix_codex_security_scan_findings` | [functions/migrations](functions/migrations.md#migration0049) |
| MIGRATION0050 | `20260507132300_performance_indexes` | [functions/migrations](functions/migrations.md#migration0050) |
| MIGRATION0051 | `20260507132400_dehardcode_notify_urls` | [functions/migrations](functions/migrations.md#migration0051) |
| MIGRATION0052 | `20260510235900_drop_supabase_url_fallback` | [functions/migrations](functions/migrations.md#migration0052) |
| MIGRATION0053 | `20260511000000_link_customer_to_human_session_only` | [functions/migrations](functions/migrations.md#migration0053) |
| MIGRATION0054 | `20260511093000_customer_phone_on_file` | [functions/migrations](functions/migrations.md#migration0054) |
| MIGRATION0055 | `20260511110000_customer_phone_lookup_rate_limit` | [functions/migrations](functions/migrations.md#migration0055) |
| MIGRATION0056 | `20260511150000_fix_customer_phone_normalisation_no_plus` | [functions/migrations](functions/migrations.md#migration0056) |
| MIGRATION0057 | `20260512000000_drop_customer_bookings_delete_policy` | [functions/migrations](functions/migrations.md#migration0057) |
| MIGRATION0058 | `20260512140000_whatsapp_autonomous_booking` | [functions/migrations](functions/migrations.md#migration0058) |
| MIGRATION0059 | `20260512160000_whatsapp_ai_humans_phone_unique` | [functions/migrations](functions/migrations.md#migration0059) |
| MIGRATION0060 | `20260513000000_whatsapp_booking_actions_realtime` | [functions/migrations](functions/migrations.md#migration0060) |
| MIGRATION0061 | `20260513070109_allow_customer_self_claim_user_id` | [functions/migrations](functions/migrations.md#migration0061) |
| MIGRATION0062 | `20260513120000_booking_breed_owner_snapshots` | [functions/migrations](functions/migrations.md#migration0062) |
| MIGRATION0063 | `20260513130000_whatsapp_auto_send_default_off` | [functions/migrations](functions/migrations.md#migration0063) |
| MIGRATION0064 | `20260513140000_link_bookings_to_whatsapp` | [functions/migrations](functions/migrations.md#migration0064) |
| MIGRATION0065 | `20260513150000_fix_null_surnames` | [functions/migrations](functions/migrations.md#migration0065) |
| MIGRATION0066 | `20260513170000_add_customer_trusted_human_rpc` | [functions/migrations](functions/migrations.md#migration0066) |
| MIGRATION0067 | `20260513180000_update_customer_dog_rpc` | [functions/migrations](functions/migrations.md#migration0067) |
| MIGRATION0068 | `20260517120000_allow_in_bath_and_completed_statuses` | [functions/migrations](functions/migrations.md#migration0068) |
| MIGRATION0069 | `20260518000000_capacity_trigger_staff_override_approval` | [functions/migrations](functions/migrations.md#migration0069) |
| MIGRATION0070 | `20260518100000_staff_capacity_override_column` | [functions/migrations](functions/migrations.md#migration0070) |
| MIGRATION0071 | `20260518150000_bookings_unique_dog_per_slot` | [functions/migrations](functions/migrations.md#migration0071) |
| MIGRATION0072 | `20260518160000_supabase_advisor_fixes` | [functions/migrations](functions/migrations.md#migration0072) |
| MIGRATION0073 | `20260518170000_clear_unknown_breeds` | [functions/migrations](functions/migrations.md#migration0073) |
| MIGRATION0074 | `20260518180000_restore_staff_bookings_delete_grant` | [functions/migrations](functions/migrations.md#migration0074) |
| MIGRATION0075 | `20260518190000_booking_dog_name_snapshot` | [functions/migrations](functions/migrations.md#migration0075) |
| MIGRATION0076 | `20260519000000_capacity_trigger_hardening` | [functions/migrations](functions/migrations.md#migration0076) |
| MIGRATION0077 | `20260519050000_capacity_trigger_advisory_lock_and_diag` | [functions/migrations](functions/migrations.md#migration0077) |
| MIGRATION0078 | `20260519055000_capacity_helpers_security_definer` | [functions/migrations](functions/migrations.md#migration0078) |
| MIGRATION0079 | `20260520100000_restore_mark_whatsapp_read_grant` | [functions/migrations](functions/migrations.md#migration0079) |
| MIGRATION0080 | `20260520100100_restore_apply_whatsapp_booking_action_grant` | [functions/migrations](functions/migrations.md#migration0080) |
| MIGRATION0081 | `20260520200000_inbox_closure_model` | [functions/migrations](functions/migrations.md#migration0081) |
| MIGRATION0082 | `20260520210000_messaging_channel` | [functions/migrations](functions/migrations.md#migration0082) |
| MIGRATION0083 | `20260520220000_ai_on_demand_default` | [functions/migrations](functions/migrations.md#migration0083) |
| MIGRATION0084 | `20260520230000_dashboard_summary_cache` | [functions/migrations](functions/migrations.md#migration0084) |
| MIGRATION0085 | `20260520240000_auto_supersede_stale_drafts` | [functions/migrations](functions/migrations.md#migration0085) |
| MIGRATION0086 | `20260520250000_booking_events` | [functions/migrations](functions/migrations.md#migration0086) |
| MIGRATION0087 | `20260521120000_whatsapp_ai_action_audit` | [functions/migrations](functions/migrations.md#migration0087) |
| MIGRATION0088 | `20260521130000_deactivate_calendar_tokens_on_unlink` | [functions/migrations](functions/migrations.md#migration0088) |
| MIGRATION0089 | `20260522120000_get_open_days_rpc` | [functions/migrations](functions/migrations.md#migration0089) |
| MIGRATION0090 | `20260525120000_fix_partial_owner_name_snapshot` | [functions/migrations](functions/migrations.md#migration0090) |
| MIGRATION0091 | `20260525130000_messaging_channel_email` | [functions/migrations](functions/migrations.md#migration0091) |
| MIGRATION0092 | `20260526120000_drop_booking_ready_trigger` | [functions/migrations](functions/migrations.md#migration0092) |
| MIGRATION0093 | `20260526130000_whatsapp_flow_sessions` | [functions/migrations](functions/migrations.md#migration0093) |
| MIGRATION0094 | `20260531120000_booking_reminder_confirmed` | [functions/migrations](functions/migrations.md#migration0094) |
| MIGRATION0095 | `20260531200942_raise_pg_net_timeout_in_fire_whatsapp_agent` | [functions/migrations](functions/migrations.md#migration0095) |
| MIGRATION0096 | `20260601031624_realtime_publication_dashboard_tables` | [functions/migrations](functions/migrations.md#migration0096) |
| MIGRATION0097 | `20260601120000_whatsapp_reaction_fields` | [functions/migrations](functions/migrations.md#migration0097) |
| MIGRATION0098 | `20260602090000_fix_calendar_feed_token_type_escalation` | [functions/migrations](functions/migrations.md#migration0098) |
| MIGRATION0099 | `20260602093000_capacity_revalidate_on_uncancel` | [functions/migrations](functions/migrations.md#migration0099) |
| MIGRATION0100 | `20260603120000_get_slot_occupancy_rpc` | [functions/migrations](functions/migrations.md#migration0100) |
| MIGRATION0101 | `20260603130000_lock_get_open_days_to_authenticated` | [functions/migrations](functions/migrations.md#migration0101) |
| MIGRATION0102 | `20260603140000_calendar_safe_booking_writes` | [functions/migrations](functions/migrations.md#migration0102) |
| MIGRATION0103 | `20260603140100_lock_customer_booking_inserts` | [functions/migrations](functions/migrations.md#migration0103) |
| MIGRATION0104 | `20260603150000_waitlist_combined_policies` | [functions/migrations](functions/migrations.md#migration0104) |
| MIGRATION0105 | `20260603160000_lock_day_settings_to_staff_and_rpc` | [functions/migrations](functions/migrations.md#migration0105) |
| MIGRATION0106 | `20260604120000_add_salon_config_settings` | [functions/migrations](functions/migrations.md#migration0106) |
| MIGRATION0107 | `20260608010000_drop_briefings_table` | [functions/migrations](functions/migrations.md#migration0107) |
| MIGRATION0108 | `20260608120000_merge_humans_rpc` | [functions/migrations](functions/migrations.md#migration0108) |
| MIGRATION0109 | `20260608130000_humans_archived_at` | [functions/migrations](functions/migrations.md#migration0109) |
| MIGRATION0110 | `20260608140000_search_humans_directory_rpc` | [functions/migrations](functions/migrations.md#migration0110) |
| MIGRATION0111 | `20260608145000_dogs_archived_at` | [functions/migrations](functions/migrations.md#migration0111) |
| MIGRATION0112 | `20260608150000_search_dogs_directory_rpc` | [functions/migrations](functions/migrations.md#migration0112) |
| MIGRATION0113 | `20260608160000_customer_profile_gate` | [functions/migrations](functions/migrations.md#migration0113) |
| MIGRATION0114 | `20260609100000_customer_password_auth` | [functions/migrations](functions/migrations.md#migration0114) |
| MIGRATION0115 | `20260609120000_fix_link_customer_phone_normalisation` | [functions/migrations](functions/migrations.md#migration0115) |
| MIGRATION0116 | `20260609140000_join_the_pack_signup` | [functions/migrations](functions/migrations.md#migration0116) |
| MIGRATION0117 | `20260609160000_prune_abandoned_signups` | [functions/migrations](functions/migrations.md#migration0117) |
| MIGRATION0118 | `20260609180000_prune_signups_cleanup_auth_users` | [functions/migrations](functions/migrations.md#migration0118) |
| MIGRATION0119 | `20260609200000_humans_directory_pending_filter` | [functions/migrations](functions/migrations.md#migration0119) |
| MIGRATION0120 | `20260610150000_replace_trusted_contacts_rpc` | [functions/migrations](functions/migrations.md#migration0120) |
| MIGRATION0121 | `20260614120000_clear_snooze_on_inbound` | [functions/migrations](functions/migrations.md#migration0121) |
| MIGRATION0122 | `20260614140000_staff_quick_book_from_conversation` | [functions/migrations](functions/migrations.md#migration0122) |
| MIGRATION0123 | `20260615120000_reminder_meta_template_and_sms_fallback` | [functions/migrations](functions/migrations.md#migration0123) |
| MIGRATION0124 | `20260615130000_lock_deactivate_calendar_tokens_fn_grants` | [functions/migrations](functions/migrations.md#migration0124) |
| MIGRATION0125 | `20260615140000_confirmation_fallback_and_pending_reaper` | [functions/migrations](functions/migrations.md#migration0125) |
| MIGRATION0126 | `20260615150000_security_revoke_dangerous_grants` | [functions/migrations](functions/migrations.md#migration0126) |
| MIGRATION0127 | `20260615160000_booking_integrity_hardening` | [functions/migrations](functions/migrations.md#migration0127) |
| MIGRATION0128 | `20260615170000_revoke_internal_function_grants` | [functions/migrations](functions/migrations.md#migration0128) |
| MIGRATION0129 | `20260615180000_revoke_internal_availability_helper_grants` | [functions/migrations](functions/migrations.md#migration0129) |
| MIGRATION0130 | `20260616120000_capacity_trigger_security_definer` | [functions/migrations](functions/migrations.md#migration0130) |
| MIGRATION0131 | `20260616140000_booking_notify_human_ids` | [functions/migrations](functions/migrations.md#migration0131) |
| MIGRATION0132 | `20260617120000_booking_events_actor` | [functions/migrations](functions/migrations.md#migration0132) |
| MIGRATION0133 | `20260617130000_humans_phone_mobile_shape_check` | [functions/migrations](functions/migrations.md#migration0133) |
| MIGRATION0134 | `20260618143000_revoke_validate_booking_capacity_execute` | [functions/migrations](functions/migrations.md#migration0134) |
| MIGRATION0135 | `20260618144000_drop_link_or_create_customer_human` | [functions/migrations](functions/migrations.md#migration0135) |
| MIGRATION0136 | `20260619120000_whatsapp_group_booking_rpc` | [functions/migrations](functions/migrations.md#migration0136) |
| MIGRATION0137 | `20260619130000_whatsapp_manage_booking` | [functions/migrations](functions/migrations.md#migration0137) |
| MIGRATION0138 | `20260622100000_daily_dog_cap` | [functions/migrations](functions/migrations.md#migration0138) |
| MIGRATION0139 | `20260622110000_get_occupancy_range_rpc` | [functions/migrations](functions/migrations.md#migration0139) |
| MIGRATION0140 | `20260623120000_whatsapp_last_message` | [functions/migrations](functions/migrations.md#migration0140) |
| MIGRATION0141 | `20260623130000_dog_pregnancy_gate` | [functions/migrations](functions/migrations.md#migration0141) |
| MIGRATION0142 | `20260624120000_notification_dismissals` | [functions/migrations](functions/migrations.md#migration0142) |
| MIGRATION0143 | `20260625090000_create_customer_dog_rpc` | [functions/migrations](functions/migrations.md#migration0143) |
| MIGRATION0144 | `20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles` | [functions/migrations](functions/migrations.md#migration0144) |
| MIGRATION0145 | `20260625130000_staff_web_push` | [functions/migrations](functions/migrations.md#migration0145) |
| MIGRATION0146 | `20260625140000_staff_web_push_triggers` | [functions/migrations](functions/migrations.md#migration0146) |
| MIGRATION0147 | `20260627120000_get_blocked_seats_rpc` | [functions/migrations](functions/migrations.md#migration0147) |
| MIGRATION0148 | `20260627130000_staff_push_trigger_guard` | [functions/migrations](functions/migrations.md#migration0148) |
| MIGRATION0149 | `20260627140000_humans_heard_about_us` | [functions/migrations](functions/migrations.md#migration0149) |
| MIGRATION0150 | `20260627150000_booking_creator` | [functions/migrations](functions/migrations.md#migration0150) |
| MIGRATION0151 | `20260627160000_booking_completion` | [functions/migrations](functions/migrations.md#migration0151) |
| MIGRATION0152 | `20260627170000_day_closure_broadcast` | [functions/migrations](functions/migrations.md#migration0152) |
| MIGRATION0153 | `20260630120000_booking_confirmation_channel` | [functions/migrations](functions/migrations.md#migration0153) |
| MIGRATION0154 | `20260630130000_day_closure_template_wording` | [functions/migrations](functions/migrations.md#migration0154) |
| MIGRATION0155 | `20260701213000_revoke_anon_trigger_grants_push_and_booking` | [functions/migrations](functions/migrations.md#migration0155) |
| MIGRATION0156 | `20260701230000_staff_booking_group_rpc` | [functions/migrations](functions/migrations.md#migration0156) |
| MIGRATION0157 | `20260702130000_last_minute_immediate_slots` | [functions/migrations](functions/migrations.md#migration0157) |
| MIGRATION0158 | `20260702150000_enforce_single_seat_blocks` | [functions/migrations](functions/migrations.md#migration0158) |
| MIGRATION0159 | `20260702170000_extra_slots_bookable` | [functions/migrations](functions/migrations.md#migration0159) |
| MIGRATION0160 | `20260702180000_booking_lifecycle_timestamps` | [functions/migrations](functions/migrations.md#migration0160) |
| MIGRATION0161 | `20260702181000_booking_denials` | [functions/migrations](functions/migrations.md#migration0161) |
| MIGRATION0162 | `20260702182000_retention_marks` | [functions/migrations](functions/migrations.md#migration0162) |
| MIGRATION0163 | `20260702183000_retention_interval_rpc` | [functions/migrations](functions/migrations.md#migration0163) |
| MIGRATION0164 | `20260704120000_booking_funnel_events` | [functions/migrations](functions/migrations.md#migration0164) |
| MIGRATION0165 | `20260704130000_payment_method_and_paid_at` | [functions/migrations](functions/migrations.md#migration0165) |
| MIGRATION0166 | `20260706120000_reset_reminder_on_reschedule` | [functions/migrations](functions/migrations.md#migration0166) |
| MIGRATION0167 | `20260707120000_validate_humans_phone_mobile_shape` | [functions/migrations](functions/migrations.md#migration0167) |
| MIGRATION0168 | `20260709120000_booking_completion_insert_coverage` | [functions/migrations](functions/migrations.md#migration0168) |
| MIGRATION0169 | `20260710120000_performance_advisor_fk_indexes_and_pk` | [functions/migrations](functions/migrations.md#migration0169) |
| MIGRATION0170 | `20260710130000_security_advisor_hardening` | [functions/migrations](functions/migrations.md#migration0170) |
| MIGRATION0171 | `20260710150000_booking_price_override_and_price_hygiene` | [functions/migrations](functions/migrations.md#migration0171) |
| MIGRATION0172 | `20260710160000_salon_config_pricing_pence` | [functions/migrations](functions/migrations.md#migration0172) |
| MIGRATION0173 | `20260711120000_whatsapp_inbound_media` | [functions/migrations](functions/migrations.md#migration0173) |
| MIGRATION0174 | `20260712115759_legal_risk_tranche1` | [functions/migrations](functions/migrations.md#migration0174) |
| MIGRATION0175 | `20260714120000_human_booking_rules_and_deposits` | [functions/migrations](functions/migrations.md#migration0175) |
| MIGRATION0176 | `20260714134037_grant_slots_are_hhmm_for_writes` | [functions/migrations](functions/migrations.md#migration0176) |
| MIGRATION0177 | `20260719182343_atomic_customer_reschedule` | [functions/migrations](functions/migrations.md#migration0177) |
| MIGRATION0178 | `20260721134152_hide_unfinished_self_signup_shells` | [functions/migrations](functions/migrations.md#migration0178) |
| MIGRATION0179 | `20260723090000_whatsapp_atomic_reschedule` | [functions/migrations](functions/migrations.md#migration0179) |
| MIGRATION0180 | `20260726144000_booking_visit_foundation` | [functions/migrations](functions/migrations.md#migration0180) |
| MIGRATION0181 | `20260726144001_authoritative_booking_policy_rules` | [functions/migrations](functions/migrations.md#migration0181) |
| MIGRATION0182 | `20260726144002_visit_deposits_incidents_credits` | [functions/migrations](functions/migrations.md#migration0182) |
| MIGRATION0183 | `20260726144003_refund_calendar_coverage_warnings` | [functions/migrations](functions/migrations.md#migration0183) |
| MIGRATION0184 | `20260726144004_customer_visit_commands` | [functions/migrations](functions/migrations.md#migration0184) |
| MIGRATION0185 | `20260726144005_staff_visit_policy_commands` | [functions/migrations](functions/migrations.md#migration0185) |
| MIGRATION0186 | `20260726144006_visit_policy_events` | [functions/migrations](functions/migrations.md#migration0186) |
| MIGRATION0187 | `20260726144007_staff_visit_write_commands` | [functions/migrations](functions/migrations.md#migration0187) |
| MIGRATION0188 | `20260726144008_staff_prepayment_and_terms_notice` | [functions/migrations](functions/migrations.md#migration0188) |
| MIGRATION0189 | `20260726144009_staff_terms_notice_and_transfer_legs` | [functions/migrations](functions/migrations.md#migration0189) |
| MIGRATION0190 | `20260726144010_booking_visit_data_quality` | [functions/migrations](functions/migrations.md#migration0190) |
| MIGRATION0191 | `20260726144011_customer_visit_projection` | [functions/migrations](functions/migrations.md#migration0191) |
| MIGRATION0192 | `20260726144012_data_quality_local_only` | [functions/migrations](functions/migrations.md#migration0192) |
| MIGRATION0193 | `20260726144013_staff_booking_policy_projections` | [functions/migrations](functions/migrations.md#migration0193) |
| MIGRATION0194 | `20260727120000_customer_canonical_breed_size` | [functions/migrations](functions/migrations.md#migration0194) |
| MIGRATION0195 | `20260727121000_ai_whatsapp_controls` | [functions/migrations](functions/migrations.md#migration0195) |
| MIGRATION0196 | `20260728133020_customer_override_reschedule_approval` | [functions/migrations](functions/migrations.md#migration0196) |
| MIGRATION0197 | `20260728214151_closure_integrity` | [functions/migrations](functions/migrations.md#migration0197) |
| MIGRATION0198 | `20260729062815_closure_legacy_active_task_repair` | [functions/migrations](functions/migrations.md#migration0198) |
| MIGRATION0199 | `20260731100000_revoke_anon_trigger_function_grants` | [functions/migrations](functions/migrations.md#migration0199) |
| MIGRATION0200 | `20260803120000_get_public_salon_facts_rpc` | [functions/migrations](functions/migrations.md#migration0200) |
| MIGRATION0201 | `20260803120100_get_public_open_days_rpc` | [functions/migrations](functions/migrations.md#migration0201) |
| MIGRATION0202 | `20260807120000_public_availability_calendar` | [functions/migrations](functions/migrations.md#migration0202) |
| MIGRATION0203 | `20260819170000_pin_search_path_slots_and_deposit_reference` | [functions/migrations](functions/migrations.md#migration0203) |
| MIGRATION0204 | `20260820090000_repair_capacity_message_encoding` | [functions/migrations](functions/migrations.md#migration0204) |
| MIGRATION0205 | `20260823080000_cap_get_occupancy_range` | [functions/migrations](functions/migrations.md#migration0205) |
| MIGRATION0206 | `20260823171500_funnel_step_ordering` | [functions/migrations](functions/migrations.md#migration0206) |
| MIGRATION0207 | `20260825100000_staff_booking_confirmation` | [functions/migrations](functions/migrations.md#migration0207) |
| MIGRATION0208 | `20260826120000_gate_reason_codes` | [functions/migrations](functions/migrations.md#migration0208) |
| MIGRATION0209 | `20260830120000_seat_blocked_reason` | [functions/migrations](functions/migrations.md#migration0209) |
| MIGRATION0210 | `20260830203000_funnel_blocked_reason` | [functions/migrations](functions/migrations.md#migration0210) |
| MIGRATION0211 | `20260830223000_funnel_confirm_failure` | [functions/migrations](functions/migrations.md#migration0211) |
| MIGRATION0212 | `20260902120000_link_pending_signup` | [functions/migrations](functions/migrations.md#migration0212) |
| MIGRATION0213 | `20260902150000_signup_claims_existing_customer` | [functions/migrations](functions/migrations.md#migration0213) |
| MIGRATION0214 | `20260905141035_scheduled_holiday_notices` | [functions/migrations](functions/migrations.md#migration0214) |
| MIGRATION0215 | `20260906080000_holiday_reopening_default_open` | [functions/migrations](functions/migrations.md#migration0215) |
| MIGRATION0216 | `20260906100000_change_deadline_preview` | [functions/migrations](functions/migrations.md#migration0216) |
| MIGRATION0217 | `20260906120000_late_reminder_pass` | [functions/migrations](functions/migrations.md#migration0217) |
| MIGRATION0218 | `20260909150000_telemetry_retention_90_days` | [functions/migrations](functions/migrations.md#migration0218) |
| MIGRATION0219 | `20260915120000_slack_alerts_ledger` | [functions/migrations](functions/migrations.md#migration0219) |
| MIGRATION0220 | `20260916090000_slack_alerts_triggers_and_cron` | [functions/migrations](functions/migrations.md#migration0220) |
| MIGRATION0221 | `20260916120000_guard_outbound_notification_triggers` | [functions/migrations](functions/migrations.md#migration0221) |
| MIGRATION0222 | `20260919090000_expand_booking_statuses` | [functions/migrations](functions/migrations.md#migration0222) |
| MIGRATION0223 | `20260919090100_no_show_frees_its_seat` | [functions/migrations](functions/migrations.md#migration0223) |
| MIGRATION0224 | `20260919090200_capacity_trigger_no_show` | [functions/migrations](functions/migrations.md#migration0224) |
| MIGRATION0225 | `20260919115000_no_show_is_not_an_uncancel` | [functions/migrations](functions/migrations.md#migration0225) |
| MIGRATION0226 | `20260919120000_contract_booking_statuses` | [functions/migrations](functions/migrations.md#migration0226) |
| MIGRATION0227 | `20260919130000_reconfirmed_from_customer_confirmation` | [functions/migrations](functions/migrations.md#migration0227) |
| MIGRATION0228 | `20260919140000_day_settings_closures` | [functions/migrations](functions/migrations.md#migration0228) |
| MIGRATION0229 | `20260927160000_booking_payment_history` | [functions/migrations](functions/migrations.md#migration0229) |
| MIGRATION0230 | `20260927204500_closed_day_guard_no_show_revival` | [functions/migrations](functions/migrations.md#migration0230) |
| MIGRATION0231 | `20260929170000_relock_internal_capacity_helpers` | [functions/migrations](functions/migrations.md#migration0231) |
| MIGRATION0232 | `20261001160000_late_cancellation_history` | [functions/migrations](functions/migrations.md#migration0232) |
| MIGRATION0233 | `20261002140000_whatsapp_agent_state_revision` | [functions/migrations](functions/migrations.md#migration0233) |
| MIGRATION0234 | `20261004120000_reconcile_humans_with_prod` | [functions/migrations](functions/migrations.md#migration0234) |
| MIGRATION0235 | `20261004121000_signup_claim_detects_existing_name` | [functions/migrations](functions/migrations.md#migration0235) |
| MIGRATION0236 | `20261005190000_drop_unused_humans_columns` | [functions/migrations](functions/migrations.md#migration0236) |
| MIGRATION0237 | `20261008120000_dog_size_check_todo` | [functions/migrations](functions/migrations.md#migration0237) |
| MIGRATION0238 | `20261010210000_dog_size_check_refresh` | [functions/migrations](functions/migrations.md#migration0238) |
| MIGRATION0239 | `20261012120000_notification_log_meta_failed_reconciliation` | [functions/migrations](functions/migrations.md#migration0239) |
| MIGRATION0240 | `20261014100000_cancelled_sms_fallback` | [functions/migrations](functions/migrations.md#migration0240) |
| MIGRATION0241 | `20261014120000_whatsapp_number_opt_out` | [functions/migrations](functions/migrations.md#migration0241) |
| MIGRATION0242 | `20261016120000_whatsapp_opt_out_followups` | [functions/migrations](functions/migrations.md#migration0242) |
| MIGRATION0243 | `20261017120000_whatsapp_stop_ack_guards` | [functions/migrations](functions/migrations.md#migration0243) |
| MIGRATION0244 | `20261019120000_customer_booking_refusal_codes` | [functions/migrations](functions/migrations.md#migration0244) |
| MIGRATION0245 | `20261019150000_availability_rpc_matches_trigger` | [functions/migrations](functions/migrations.md#migration0245) |
| MIGRATION0246 | `20261019160000_slack_alerts_ai_credit` | [functions/migrations](functions/migrations.md#migration0246) |
| MIGRATION0247 | `20261019170000_large_dog_availability_matches_trigger` | [functions/migrations](functions/migrations.md#migration0247) |
| MIGRATION0248 | `20261020100000_status_vocabulary_stragglers` | [functions/migrations](functions/migrations.md#migration0248) |
| MIGRATION0249 | `20261020110000_pipeline_health_line` | [functions/migrations](functions/migrations.md#migration0249) |
| MIGRATION0250 | `20261024110000_drop_large_dog_slots` | [functions/migrations](functions/migrations.md#migration0250) |
| MIGRATION0251 | `20261101120000_notification_log_reconcile_meta_delivery` | [functions/migrations](functions/migrations.md#migration0251) |
| MIGRATION0252 | `20261103120000_drop_enforce_capacity` | [functions/migrations](functions/migrations.md#migration0252) |
| MIGRATION0253 | `20261110140000_portal_switches_read_typed_settings` | [functions/migrations](functions/migrations.md#migration0253) |
| MIGRATION0254 | `20261113120000_preferred_contact_from_reminder_channels` | [functions/migrations](functions/migrations.md#migration0254) |
| MIGRATION0255 | `20261115120000_customer_dog_photos` | [functions/migrations](functions/migrations.md#migration0255) |
| MIGRATION0256 | `20261115120100_customer_trusted_contacts` | [functions/migrations](functions/migrations.md#migration0256) |
| MIGRATION0257 | `20261121120000_staff_upload_dog_photos` | [functions/migrations](functions/migrations.md#migration0257) |
| MIGRATION0258 | `20261122120000_ios_device_tokens` | [functions/migrations](functions/migrations.md#migration0258) |
| MIGRATION0259 | `20261122160000_no_show_sets_deposit_required` | [functions/migrations](functions/migrations.md#migration0259) |
| MIGRATION0260 | `20261122170000_app_messaging` | [functions/migrations](functions/migrations.md#migration0260) |
| MIGRATION0261 | `20261124200000_same_day_cancellation_is_no_show` | [functions/migrations](functions/migrations.md#migration0261) |
| MIGRATION0262 | `20261128120000_staff_collection_notice_claims` | [functions/migrations](functions/migrations.md#migration0262) |
| MIGRATION0263 | `20261128123000_staff_booking_revision` | [functions/migrations](functions/migrations.md#migration0263) |
| MIGRATION0264 | `20261129120000_reconfirmed_status_cancel_reschedule` | [functions/migrations](functions/migrations.md#migration0264) |
| MIGRATION0265 | `20261129120500_merge_humans_visits_app_conversations_deposits` | [functions/migrations](functions/migrations.md#migration0265) |
| MIGRATION0266 | `20261129121000_dehardcode_reminder_cron_urls` | [functions/migrations](functions/migrations.md#migration0266) |
| MIGRATION0267 | `20261130210000_no_show_window_through_london_today` | [functions/migrations](functions/migrations.md#migration0267) |
| MIGRATION0268 | `20261201160000_ios_customer_confirm_payment_reschedule` | [functions/migrations](functions/migrations.md#migration0268) |
| MIGRATION0269 | `20261201230000_restrict_apply_whatsapp_booking_action_callers` | [functions/migrations](functions/migrations.md#migration0269) |
| MIGRATION0270 | `20261205120000_ios_confirm_visit_and_approval_dates` | [functions/migrations](functions/migrations.md#migration0270) |
| MIGRATION0271 | `20261206100000_cancelled_sibling_guard_joins_only` | [functions/migrations](functions/migrations.md#migration0271) |
| MIGRATION0272 | `20261206154954_cross_breed_signup` | [functions/migrations](functions/migrations.md#migration0272) |
| MIGRATION0273 | `20261207200000_revoke_unneeded_table_privileges` | [functions/migrations](functions/migrations.md#migration0273) |
| MIGRATION0274 | `20261209070000_staff_booking_group_conversation_link` | [functions/migrations](functions/migrations.md#migration0274) |
| MIGRATION0275 | `20261210020000_merge_humans_visit_child_preflight` | [functions/migrations](functions/migrations.md#migration0275) |
| MIGRATION0276 | `20261211095900_staff_reschedule_notification_intents` | [functions/migrations](functions/migrations.md#migration0276) |
| MIGRATION0277 | `20261211102200_staff_reschedule_notification_transport` | [functions/migrations](functions/migrations.md#migration0277) |
| MIGRATION0278 | `20261211111932_staff_reschedule_reconciliation` | [functions/migrations](functions/migrations.md#migration0278) |
| MIGRATION0279 | `20261212153400_square_deposit_payments` | [functions/migrations](functions/migrations.md#migration0279) |
| MIGRATION0280 | `20261213120000_cancellation_retry_claims` | [functions/migrations](functions/migrations.md#migration0280) |
| MIGRATION0281 | `20261213160000_staff_reschedule_sms_retry` | [functions/migrations](functions/migrations.md#migration0281) |
| MIGRATION0282 | `20261214090000_customer_app_booking_switch` | [functions/migrations](functions/migrations.md#migration0282) |
| MIGRATION0283 | `20261214120000_harden_telemetry_rpcs` | [functions/migrations](functions/migrations.md#migration0283) |
| MIGRATION0284 | `20261215100000_emergency_rebooking_foundation` | [functions/migrations](functions/migrations.md#migration0284) |
| MIGRATION0285 | `20261215110000_emergency_rebooking_reservations_and_commands` | [functions/migrations](functions/migrations.md#migration0285) |
| MIGRATION0286 | `20261215120000_emergency_rebooking_invitation_recipients` | [functions/migrations](functions/migrations.md#migration0286) |
| MIGRATION0287 | `20261216100000_customer_waitlist` | [functions/migrations](functions/migrations.md#migration0287) |
| MIGRATION0288 | `20261216220000_staff_dog_care` | [functions/migrations](functions/migrations.md#migration0288) |
| MIGRATION0289 | `20261216220100_restrict_inbox_read_marker` | [functions/migrations](functions/migrations.md#migration0289) |
| MIGRATION0290 | `20261218120000_square_terminal_checkouts` | [functions/migrations](functions/migrations.md#migration0290) |
| MIGRATION0291 | `20261221210000_square_terminal_settlement_guard` | [functions/migrations](functions/migrations.md#migration0291) |
| MIGRATION0292 | `20261222020000_square_terminal_payment_hold` | [functions/migrations](functions/migrations.md#migration0292) |
| MIGRATION0293 | `20261222180000_mcp_oauth_isolation_and_confirmations` | [functions/migrations](functions/migrations.md#migration0293) |
| MIGRATION0294 | `20261223134500_mcp_customer_context_unassigned_grant` | [functions/migrations](functions/migrations.md#migration0294) |
| MIGRATION0295 | `20261223160000_mcp_oauth_default_deny` | [functions/migrations](functions/migrations.md#migration0295) |
| MIGRATION0296 | `20261224100000_square_terminal_staff_check` | [functions/migrations](functions/migrations.md#migration0296) |

## NATIVEFLAG

| ID | Name or binding | Location |
|---|---|---|
| NATIVEFLAG0001 | `booksSeveralDogs` | [configuration](configuration.md#nativeflag0001) |
| NATIVEFLAG0002 | `groomPreferencesEnabled` | [configuration](configuration.md#nativeflag0002) |
| NATIVEFLAG0003 | `nailTrimIsBookable` | [configuration](configuration.md#nativeflag0003) |
| NATIVEFLAG0004 | `reschedulesInApp` | [configuration](configuration.md#nativeflag0004) |
| NATIVEFLAG0005 | `showsVisitReminder` | [configuration](configuration.md#nativeflag0005) |

## NPM

| ID | Name or binding | Location |
|---|---|---|
| NPM0001 | `package.json / build` | [features/tooling](features/tooling.md#npm0001) |
| NPM0002 | `package.json / build:combined` | [features/tooling](features/tooling.md#npm0002) |
| NPM0003 | `package.json / build:mcp` | [features/tooling](features/tooling.md#npm0003) |
| NPM0004 | `package.json / check:advisors` | [features/tooling](features/tooling.md#npm0004) |
| NPM0005 | `package.json / check:captcha` | [features/tooling](features/tooling.md#npm0005) |
| NPM0006 | `package.json / check:db-types` | [features/tooling](features/tooling.md#npm0006) |
| NPM0007 | `package.json / check:design-sync` | [features/tooling](features/tooling.md#npm0007) |
| NPM0008 | `package.json / check:design-system` | [features/tooling](features/tooling.md#npm0008) |
| NPM0009 | `package.json / check:docs` | [features/tooling](features/tooling.md#npm0009) |
| NPM0010 | `package.json / check:edge-auth` | [features/tooling](features/tooling.md#npm0010) |
| NPM0011 | `package.json / check:edge-types` | [features/tooling](features/tooling.md#npm0011) |
| NPM0012 | `package.json / check:icons` | [features/tooling](features/tooling.md#npm0012) |
| NPM0013 | `package.json / check:migrations` | [features/tooling](features/tooling.md#npm0013) |
| NPM0014 | `package.json / check:sentry` | [features/tooling](features/tooling.md#npm0014) |
| NPM0015 | `package.json / coverage` | [features/tooling](features/tooling.md#npm0015) |
| NPM0016 | `package.json / customer-e2e` | [features/tooling](features/tooling.md#npm0016) |
| NPM0017 | `package.json / customer-e2e:prepare` | [features/tooling](features/tooling.md#npm0017) |
| NPM0018 | `package.json / customer-e2e:seed` | [features/tooling](features/tooling.md#npm0018) |
| NPM0019 | `package.json / dev` | [features/tooling](features/tooling.md#npm0019) |
| NPM0020 | `package.json / dev:live` | [features/tooling](features/tooling.md#npm0020) |
| NPM0021 | `package.json / dev:mcp` | [features/tooling](features/tooling.md#npm0021) |
| NPM0022 | `package.json / e2e` | [features/tooling](features/tooling.md#npm0022) |
| NPM0023 | `package.json / e2e:bootprobe` | [features/tooling](features/tooling.md#npm0023) |
| NPM0024 | `package.json / e2e:ui` | [features/tooling](features/tooling.md#npm0024) |
| NPM0025 | `package.json / flow:generate-keys` | [features/tooling](features/tooling.md#npm0025) |
| NPM0026 | `package.json / flow:publish` | [features/tooling](features/tooling.md#npm0026) |
| NPM0027 | `package.json / flow:send` | [features/tooling](features/tooling.md#npm0027) |
| NPM0028 | `package.json / icons:build` | [features/tooling](features/tooling.md#npm0028) |
| NPM0029 | `package.json / lint` | [features/tooling](features/tooling.md#npm0029) |
| NPM0030 | `package.json / migration:dispatch` | [features/tooling](features/tooling.md#npm0030) |
| NPM0031 | `package.json / migration:name` | [features/tooling](features/tooling.md#npm0031) |
| NPM0032 | `package.json / preview` | [features/tooling](features/tooling.md#npm0032) |
| NPM0033 | `package.json / release:execute` | [features/tooling](features/tooling.md#npm0033) |
| NPM0034 | `package.json / release:prepare` | [features/tooling](features/tooling.md#npm0034) |
| NPM0035 | `package.json / release:validate` | [features/tooling](features/tooling.md#npm0035) |
| NPM0036 | `package.json / seed` | [features/tooling](features/tooling.md#npm0036) |
| NPM0037 | `package.json / test` | [features/tooling](features/tooling.md#npm0037) |
| NPM0038 | `package.json / test:component` | [features/tooling](features/tooling.md#npm0038) |
| NPM0039 | `package.json / test:db` | [features/tooling](features/tooling.md#npm0039) |
| NPM0040 | `package.json / test:db:capacity-concurrency` | [features/tooling](features/tooling.md#npm0040) |
| NPM0041 | `package.json / test:db:concurrency` | [features/tooling](features/tooling.md#npm0041) |
| NPM0042 | `package.json / test:logic` | [features/tooling](features/tooling.md#npm0042) |
| NPM0043 | `package.json / test:release` | [features/tooling](features/tooling.md#npm0043) |
| NPM0044 | `package.json / test:release:db` | [features/tooling](features/tooling.md#npm0044) |
| NPM0045 | `package.json / test:watch` | [features/tooling](features/tooling.md#npm0045) |
| NPM0046 | `package.json / typecheck` | [features/tooling](features/tooling.md#npm0046) |
| NPM0047 | `package.json / vapid:generate` | [features/tooling](features/tooling.md#npm0047) |
| NPM0048 | `package.json / website:build` | [features/tooling](features/tooling.md#npm0048) |
| NPM0049 | `package.json / website:coverage` | [features/tooling](features/tooling.md#npm0049) |
| NPM0050 | `package.json / website:dev` | [features/tooling](features/tooling.md#npm0050) |
| NPM0051 | `package.json / website:e2e` | [features/tooling](features/tooling.md#npm0051) |
| NPM0052 | `package.json / website:install` | [features/tooling](features/tooling.md#npm0052) |
| NPM0053 | `package.json / website:lint` | [features/tooling](features/tooling.md#npm0053) |
| NPM0054 | `package.json / website:preview` | [features/tooling](features/tooling.md#npm0054) |
| NPM0055 | `package.json / website:test` | [features/tooling](features/tooling.md#npm0055) |
| NPM0056 | `website/package.json / build` | [features/tooling](features/tooling.md#npm0056) |
| NPM0057 | `website/package.json / build:analyze` | [features/tooling](features/tooling.md#npm0057) |
| NPM0058 | `website/package.json / dev` | [features/tooling](features/tooling.md#npm0058) |
| NPM0059 | `website/package.json / lint` | [features/tooling](features/tooling.md#npm0059) |
| NPM0060 | `website/package.json / preview` | [features/tooling](features/tooling.md#npm0060) |
| NPM0061 | `website/package.json / test` | [features/tooling](features/tooling.md#npm0061) |
| NPM0062 | `website/package.json / test:all` | [features/tooling](features/tooling.md#npm0062) |
| NPM0063 | `website/package.json / test:coverage` | [features/tooling](features/tooling.md#npm0063) |
| NPM0064 | `website/package.json / test:e2e` | [features/tooling](features/tooling.md#npm0064) |
| NPM0065 | `website/package.json / test:e2e:headed` | [features/tooling](features/tooling.md#npm0065) |
| NPM0066 | `website/package.json / test:e2e:report` | [features/tooling](features/tooling.md#npm0066) |
| NPM0067 | `website/package.json / test:e2e:ui` | [features/tooling](features/tooling.md#npm0067) |
| NPM0068 | `website/package.json / test:perf` | [features/tooling](features/tooling.md#npm0068) |
| NPM0069 | `website/package.json / test:run` | [features/tooling](features/tooling.md#npm0069) |
| NPM0070 | `website/package.json / test:ui` | [features/tooling](features/tooling.md#npm0070) |
| NPM0071 | `website/package.json / test:visual` | [features/tooling](features/tooling.md#npm0071) |
| NPM0072 | `website/package.json / test:visual:update` | [features/tooling](features/tooling.md#npm0072) |

## PAGE

| ID | Name or binding | Location |
|---|---|---|
| PAGE0001 | `*` | [features/website](features/website.md#page0001) |
| PAGE0002 | `/` | [features/website](features/website.md#page0002) |
| PAGE0003 | `/approach` | [features/website](features/website.md#page0003) |
| PAGE0004 | `/book` | [features/website](features/website.md#page0004) |
| PAGE0005 | `/community` | [features/website](features/website.md#page0005) |
| PAGE0006 | `/dog-de-shedding-ashton-under-lyne` | [features/website](features/website.md#page0006) |
| PAGE0007 | `/doodle-grooming-matted-coats` | [features/website](features/website.md#page0007) |
| PAGE0008 | `/faq` | [features/website](features/website.md#page0008) |
| PAGE0009 | `/houndsly` | [features/website](features/website.md#page0009) |
| PAGE0010 | `/independent-dog-groomer-vs-chain` | [features/website](features/website.md#page0010) |
| PAGE0011 | `/matted-coat-policy` | [features/website](features/website.md#page0011) |
| PAGE0012 | `/nervous-anxious-dog-grooming` | [features/website](features/website.md#page0012) |
| PAGE0013 | `/privacy` | [features/website](features/website.md#page0013) |
| PAGE0014 | `/senior-blind-deaf-dog-grooming` | [features/website](features/website.md#page0014) |
| PAGE0015 | `/sensitive-skin-dog-grooming-natural-shampoo` | [features/website](features/website.md#page0015) |
| PAGE0016 | `/services` | [features/website](features/website.md#page0016) |
| PAGE0017 | `/support` | [features/website](features/website.md#page0017) |
| PAGE0018 | `/terms` | [features/website](features/website.md#page0018) |

## PGTAP

| ID | Name or binding | Location |
|---|---|---|
| PGTAP0001 | `000_schema_smoke.test.sql` | [functions/migrations](functions/migrations.md#pgtap0001) |
| PGTAP0002 | `010_booking_gates.test.sql` | [functions/migrations](functions/migrations.md#pgtap0002) |
| PGTAP0003 | `020_rls_isolation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0003) |
| PGTAP0004 | `030_extra_slots.test.sql` | [functions/migrations](functions/migrations.md#pgtap0004) |
| PGTAP0005 | `035_capacity_behaviour.test.sql` | [functions/migrations](functions/migrations.md#pgtap0005) |
| PGTAP0006 | `036_capacity_parity.test.sql` | [functions/migrations](functions/migrations.md#pgtap0006) |
| PGTAP0007 | `040_booking_lifecycle_timestamps.test.sql` | [functions/migrations](functions/migrations.md#pgtap0007) |
| PGTAP0008 | `050_booking_denials.test.sql` | [functions/migrations](functions/migrations.md#pgtap0008) |
| PGTAP0009 | `060_retention.test.sql` | [functions/migrations](functions/migrations.md#pgtap0009) |
| PGTAP0010 | `070_booking_funnel.test.sql` | [functions/migrations](functions/migrations.md#pgtap0010) |
| PGTAP0011 | `080_payment_paid_at.test.sql` | [functions/migrations](functions/migrations.md#pgtap0011) |
| PGTAP0012 | `090_booking_completion_insert.test.sql` | [functions/migrations](functions/migrations.md#pgtap0012) |
| PGTAP0013 | `100_customer_write_permissions.test.sql` | [functions/migrations](functions/migrations.md#pgtap0013) |
| PGTAP0014 | `110_customer_cancellation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0014) |
| PGTAP0015 | `115_customer_cancellation_concurrency.test.sql` | [functions/migrations](functions/migrations.md#pgtap0015) |
| PGTAP0016 | `117_customer_reschedule.test.sql` | [functions/migrations](functions/migrations.md#pgtap0016) |
| PGTAP0017 | `120_trusted_contact_lock.test.sql` | [functions/migrations](functions/migrations.md#pgtap0017) |
| PGTAP0018 | `125_merge_humans_opt_outs.test.sql` | [functions/migrations](functions/migrations.md#pgtap0018) |
| PGTAP0019 | `130_human_booking_rules_permissions.test.sql` | [functions/migrations](functions/migrations.md#pgtap0019) |
| PGTAP0020 | `132_ai_whatsapp_controls.test.sql` | [functions/migrations](functions/migrations.md#pgtap0020) |
| PGTAP0021 | `135_humans_directory_visibility.test.sql` | [functions/migrations](functions/migrations.md#pgtap0021) |
| PGTAP0022 | `140_booking_visit_foundation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0022) |
| PGTAP0023 | `140_whatsapp_atomic_reschedule.test.sql` | [functions/migrations](functions/migrations.md#pgtap0023) |
| PGTAP0024 | `145_booking_policy_rules.test.sql` | [functions/migrations](functions/migrations.md#pgtap0024) |
| PGTAP0025 | `145_whatsapp_reschedule_notifications.test.sql` | [functions/migrations](functions/migrations.md#pgtap0025) |
| PGTAP0026 | `150_visit_deposits_incidents_credits.test.sql` | [functions/migrations](functions/migrations.md#pgtap0026) |
| PGTAP0027 | `155_customer_visit_commands.test.sql` | [functions/migrations](functions/migrations.md#pgtap0027) |
| PGTAP0028 | `160_staff_visit_policy_commands.test.sql` | [functions/migrations](functions/migrations.md#pgtap0028) |
| PGTAP0029 | `165_visit_policy_events.test.sql` | [functions/migrations](functions/migrations.md#pgtap0029) |
| PGTAP0030 | `168_refund_calendar_coverage.test.sql` | [functions/migrations](functions/migrations.md#pgtap0030) |
| PGTAP0031 | `170_staff_visit_write_commands.test.sql` | [functions/migrations](functions/migrations.md#pgtap0031) |
| PGTAP0032 | `172_booking_policy_projections.test.sql` | [functions/migrations](functions/migrations.md#pgtap0032) |
| PGTAP0033 | `173_staff_booking_policy_projections.test.sql` | [functions/migrations](functions/migrations.md#pgtap0033) |
| PGTAP0034 | `175_customer_override_reschedule_approval.test.sql` | [functions/migrations](functions/migrations.md#pgtap0034) |
| PGTAP0035 | `177_closure_integrity.test.sql` | [functions/migrations](functions/migrations.md#pgtap0035) |
| PGTAP0036 | `178_closure_legacy_task_repair.test.sql` | [functions/migrations](functions/migrations.md#pgtap0036) |
| PGTAP0037 | `179_trigger_function_grants.test.sql` | [functions/migrations](functions/migrations.md#pgtap0037) |
| PGTAP0038 | `180_public_read_rpcs.test.sql` | [functions/migrations](functions/migrations.md#pgtap0038) |
| PGTAP0039 | `181_staff_reminder_confirmation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0039) |
| PGTAP0040 | `182_gate_reason_codes.test.sql` | [functions/migrations](functions/migrations.md#pgtap0040) |
| PGTAP0041 | `183_link_pending_signup.test.sql` | [functions/migrations](functions/migrations.md#pgtap0041) |
| PGTAP0042 | `184_signup_claims_existing_customer.test.sql` | [functions/migrations](functions/migrations.md#pgtap0042) |
| PGTAP0043 | `220_holiday_notices.test.sql` | [functions/migrations](functions/migrations.md#pgtap0043) |
| PGTAP0044 | `221_change_deadline_preview.test.sql` | [functions/migrations](functions/migrations.md#pgtap0044) |
| PGTAP0045 | `222_telemetry_retention.test.sql` | [functions/migrations](functions/migrations.md#pgtap0045) |
| PGTAP0046 | `223_slack_alerts.test.sql` | [functions/migrations](functions/migrations.md#pgtap0046) |
| PGTAP0047 | `224_outbound_trigger_guards.test.sql` | [functions/migrations](functions/migrations.md#pgtap0047) |
| PGTAP0048 | `225_canonical_status_migration.test.sql` | [functions/migrations](functions/migrations.md#pgtap0048) |
| PGTAP0049 | `226_reconfirmed_from_confirmation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0049) |
| PGTAP0050 | `227_no_show_is_not_an_uncancel.test.sql` | [functions/migrations](functions/migrations.md#pgtap0050) |
| PGTAP0051 | `228_contract_migration_against_real_rows.test.sql` | [functions/migrations](functions/migrations.md#pgtap0051) |
| PGTAP0052 | `229_day_settings_closures.test.sql` | [functions/migrations](functions/migrations.md#pgtap0052) |
| PGTAP0053 | `230_booking_payment_history.test.sql` | [functions/migrations](functions/migrations.md#pgtap0053) |
| PGTAP0054 | `231_closed_day_guard_no_show_revival.test.sql` | [functions/migrations](functions/migrations.md#pgtap0054) |
| PGTAP0055 | `232_internal_capacity_helpers_locked.test.sql` | [functions/migrations](functions/migrations.md#pgtap0055) |
| PGTAP0056 | `235_late_cancellation_history.test.sql` | [functions/migrations](functions/migrations.md#pgtap0056) |
| PGTAP0057 | `236_whatsapp_agent_state_revision.test.sql` | [functions/migrations](functions/migrations.md#pgtap0057) |
| PGTAP0058 | `237_humans_prod_shape.test.sql` | [functions/migrations](functions/migrations.md#pgtap0058) |
| PGTAP0059 | `238_whatsapp_follow_up_todo.test.sql` | [functions/migrations](functions/migrations.md#pgtap0059) |
| PGTAP0060 | `239_dog_size_check_todo.test.sql` | [functions/migrations](functions/migrations.md#pgtap0060) |
| PGTAP0061 | `240_dog_size_check_race.test.sql` | [functions/migrations](functions/migrations.md#pgtap0061) |
| PGTAP0062 | `241_dog_size_check_refresh_race.test.sql` | [functions/migrations](functions/migrations.md#pgtap0062) |
| PGTAP0063 | `242_notification_log_meta_failed_reconciliation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0063) |
| PGTAP0064 | `243_cancelled_sms_fallback.test.sql` | [functions/migrations](functions/migrations.md#pgtap0064) |
| PGTAP0065 | `244_whatsapp_number_opt_out.test.sql` | [functions/migrations](functions/migrations.md#pgtap0065) |
| PGTAP0066 | `245_whatsapp_opt_out_ack_race.test.sql` | [functions/migrations](functions/migrations.md#pgtap0066) |
| PGTAP0067 | `246_whatsapp_opt_out_number_race.test.sql` | [functions/migrations](functions/migrations.md#pgtap0067) |
| PGTAP0068 | `247_whatsapp_merge_stop_provenance.test.sql` | [functions/migrations](functions/migrations.md#pgtap0068) |
| PGTAP0069 | `248_whatsapp_link_untick_guard.test.sql` | [functions/migrations](functions/migrations.md#pgtap0069) |
| PGTAP0070 | `249_whatsapp_stop_applications.test.sql` | [functions/migrations](functions/migrations.md#pgtap0070) |
| PGTAP0071 | `250_whatsapp_stop_ack_guards.test.sql` | [functions/migrations](functions/migrations.md#pgtap0071) |
| PGTAP0072 | `251_customer_booking_refusal_codes.test.sql` | [functions/migrations](functions/migrations.md#pgtap0072) |
| PGTAP0073 | `252_availability_rpc_matches_trigger.test.sql` | [functions/migrations](functions/migrations.md#pgtap0073) |
| PGTAP0074 | `253_availability_ignores_kill_switch.test.sql` | [functions/migrations](functions/migrations.md#pgtap0074) |
| PGTAP0075 | `254_large_dog_availability_matches_trigger.test.sql` | [functions/migrations](functions/migrations.md#pgtap0075) |
| PGTAP0076 | `255_status_vocabulary_stragglers.test.sql` | [functions/migrations](functions/migrations.md#pgtap0076) |
| PGTAP0077 | `256_pipeline_health_counts.test.sql` | [functions/migrations](functions/migrations.md#pgtap0077) |
| PGTAP0078 | `257_booking_confirmation_completes_conversation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0078) |
| PGTAP0079 | `258_drop_large_dog_slots.test.sql` | [functions/migrations](functions/migrations.md#pgtap0079) |
| PGTAP0080 | `259_notification_log_reconcile_meta_delivery.test.sql` | [functions/migrations](functions/migrations.md#pgtap0080) |
| PGTAP0081 | `260_drop_enforce_capacity.test.sql` | [functions/migrations](functions/migrations.md#pgtap0081) |
| PGTAP0082 | `261_portal_switches_read_typed_settings.test.sql` | [functions/migrations](functions/migrations.md#pgtap0082) |
| PGTAP0083 | `262_signup_unknown_dog_age.test.sql` | [functions/migrations](functions/migrations.md#pgtap0083) |
| PGTAP0084 | `263_customer_dog_photos.test.sql` | [functions/migrations](functions/migrations.md#pgtap0084) |
| PGTAP0085 | `264_customer_trusted_contacts.test.sql` | [functions/migrations](functions/migrations.md#pgtap0085) |
| PGTAP0086 | `265_staff_upload_dog_photos.test.sql` | [functions/migrations](functions/migrations.md#pgtap0086) |
| PGTAP0087 | `266_app_messaging.test.sql` | [functions/migrations](functions/migrations.md#pgtap0087) |
| PGTAP0088 | `266_device_tokens_rls.test.sql` | [functions/migrations](functions/migrations.md#pgtap0088) |
| PGTAP0089 | `266_no_show_sets_deposit_required.test.sql` | [functions/migrations](functions/migrations.md#pgtap0089) |
| PGTAP0090 | `266_square_deposit_payments.test.sql` | [functions/migrations](functions/migrations.md#pgtap0090) |
| PGTAP0091 | `267_same_day_cancellation_is_no_show.test.sql` | [functions/migrations](functions/migrations.md#pgtap0091) |
| PGTAP0092 | `268_staff_collection_notice_claims.test.sql` | [functions/migrations](functions/migrations.md#pgtap0092) |
| PGTAP0093 | `269_staff_booking_revision.test.sql` | [functions/migrations](functions/migrations.md#pgtap0093) |
| PGTAP0094 | `270_reconfirmed_cancel_reschedule.test.sql` | [functions/migrations](functions/migrations.md#pgtap0094) |
| PGTAP0095 | `271_merge_humans_visits_and_app_conversations.test.sql` | [functions/migrations](functions/migrations.md#pgtap0095) |
| PGTAP0096 | `272_no_show_window_through_london_today.test.sql` | [functions/migrations](functions/migrations.md#pgtap0096) |
| PGTAP0097 | `272_table_privilege_removal.test.sql` | [functions/migrations](functions/migrations.md#pgtap0097) |
| PGTAP0098 | `273_gated_function_authorisation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0098) |
| PGTAP0099 | `274_apply_whatsapp_booking_action_callers.test.sql` | [functions/migrations](functions/migrations.md#pgtap0099) |
| PGTAP0100 | `275_cross_breed_signup.test.sql` | [functions/migrations](functions/migrations.md#pgtap0100) |
| PGTAP0101 | `275_ios_customer_confirm_payment_reschedule.test.sql` | [functions/migrations](functions/migrations.md#pgtap0101) |
| PGTAP0102 | `276_ios_confirm_visit_and_approval_dates.test.sql` | [functions/migrations](functions/migrations.md#pgtap0102) |
| PGTAP0103 | `277_ios_confirm_reschedule_lock_order.test.sql` | [functions/migrations](functions/migrations.md#pgtap0103) |
| PGTAP0104 | `278_cancelled_sibling_guard_joins_only.test.sql` | [functions/migrations](functions/migrations.md#pgtap0104) |
| PGTAP0105 | `279_staff_booking_group_conversation_link.test.sql` | [functions/migrations](functions/migrations.md#pgtap0105) |
| PGTAP0106 | `280_merge_humans_pending_reschedule_request.test.sql` | [functions/migrations](functions/migrations.md#pgtap0106) |
| PGTAP0107 | `281_merge_humans_financial_child_preflight.test.sql` | [functions/migrations](functions/migrations.md#pgtap0107) |
| PGTAP0108 | `282_staff_reschedule_notification_intents.test.sql` | [functions/migrations](functions/migrations.md#pgtap0108) |
| PGTAP0109 | `283_staff_reschedule_undo_concurrency.test.sql` | [functions/migrations](functions/migrations.md#pgtap0109) |
| PGTAP0110 | `284_cancellation_retry_claims.test.sql` | [functions/migrations](functions/migrations.md#pgtap0110) |
| PGTAP0111 | `285_customer_app_booking_switch.test.sql` | [functions/migrations](functions/migrations.md#pgtap0111) |
| PGTAP0112 | `286_telemetry_rpc_hardening.test.sql` | [functions/migrations](functions/migrations.md#pgtap0112) |
| PGTAP0113 | `287_emergency_rebooking_lifecycle.test.sql` | [functions/migrations](functions/migrations.md#pgtap0113) |
| PGTAP0114 | `288_emergency_rebooking_reservations.test.sql` | [functions/migrations](functions/migrations.md#pgtap0114) |
| PGTAP0115 | `289_emergency_rebooking_auto_release_and_messaging.test.sql` | [functions/migrations](functions/migrations.md#pgtap0115) |
| PGTAP0116 | `290_emergency_rebooking_release_recloses_opened_days.test.sql` | [functions/migrations](functions/migrations.md#pgtap0116) |
| PGTAP0117 | `291_emergency_rebooking_invitation_delivery.test.sql` | [functions/migrations](functions/migrations.md#pgtap0117) |
| PGTAP0118 | `292_customer_waitlist.test.sql` | [functions/migrations](functions/migrations.md#pgtap0118) |
| PGTAP0119 | `293_staff_dog_care.test.sql` | [functions/migrations](functions/migrations.md#pgtap0119) |
| PGTAP0120 | `294_mcp_oauth_isolation.test.sql` | [functions/migrations](functions/migrations.md#pgtap0120) |
| PGTAP0121 | `294_square_terminal_checkouts.test.sql` | [functions/migrations](functions/migrations.md#pgtap0121) |
| PGTAP0122 | `295_square_terminal_settlement_guard.test.sql` | [functions/migrations](functions/migrations.md#pgtap0122) |
| PGTAP0123 | `296_square_terminal_payment_hold.test.sql` | [functions/migrations](functions/migrations.md#pgtap0123) |
| PGTAP0124 | `297_mcp_oauth_default_deny.test.sql` | [functions/migrations](functions/migrations.md#pgtap0124) |

## POLICY

| ID | Name or binding | Location |
|---|---|---|
| POLICY0001 | `public.app_conversations / app_conversations_select` | [functions/policies](functions/policies.md#policy0001) |
| POLICY0002 | `public.app_conversations / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0002) |
| POLICY0003 | `public.app_messages / app_messages_select` | [functions/policies](functions/policies.md#policy0003) |
| POLICY0004 | `public.app_messages / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0004) |
| POLICY0005 | `public.app_settings / service_role only` | [functions/policies](functions/policies.md#policy0005) |
| POLICY0006 | `public.booking_capacity_audit / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0006) |
| POLICY0007 | `public.booking_capacity_audit / staff can read audit` | [functions/policies](functions/policies.md#policy0007) |
| POLICY0008 | `public.booking_change_requests / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0008) |
| POLICY0009 | `public.booking_denials / booking_denials_staff_read` | [functions/policies](functions/policies.md#policy0009) |
| POLICY0010 | `public.booking_denials / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0010) |
| POLICY0011 | `public.booking_events / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0011) |
| POLICY0012 | `public.booking_events / staff_select_booking_events` | [functions/policies](functions/policies.md#policy0012) |
| POLICY0013 | `public.booking_funnel_events / booking_funnel_staff_read` | [functions/policies](functions/policies.md#policy0013) |
| POLICY0014 | `public.booking_funnel_events / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0014) |
| POLICY0015 | `public.booking_payment_history / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0015) |
| POLICY0016 | `public.booking_payment_history / staff_read_payment_history` | [functions/policies](functions/policies.md#policy0016) |
| POLICY0017 | `public.booking_policy_incidents / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0017) |
| POLICY0018 | `public.booking_visits / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0018) |
| POLICY0019 | `public.bookings / customer_select_own_bookings` | [functions/policies](functions/policies.md#policy0019) |
| POLICY0020 | `public.bookings / mcp_oauth_require_grant_select` | [functions/policies](functions/policies.md#policy0020) |
| POLICY0021 | `public.bookings / staff_delete_bookings` | [functions/policies](functions/policies.md#policy0021) |
| POLICY0022 | `public.bookings / staff_insert_bookings` | [functions/policies](functions/policies.md#policy0022) |
| POLICY0023 | `public.bookings / staff_select_bookings` | [functions/policies](functions/policies.md#policy0023) |
| POLICY0024 | `public.bookings / staff_update_bookings` | [functions/policies](functions/policies.md#policy0024) |
| POLICY0025 | `public.calendar_feed_tokens / manage_own_feed_tokens` | [functions/policies](functions/policies.md#policy0025) |
| POLICY0026 | `public.calendar_feed_tokens / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0026) |
| POLICY0027 | `public.customer_phone_lookup_attempts / service_role only` | [functions/policies](functions/policies.md#policy0027) |
| POLICY0028 | `public.customer_trusted_contacts / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0028) |
| POLICY0029 | `public.customer_trusted_contacts / staff_delete_customer_trusted_contacts` | [functions/policies](functions/policies.md#policy0029) |
| POLICY0030 | `public.customer_trusted_contacts / staff_select_customer_trusted_contacts` | [functions/policies](functions/policies.md#policy0030) |
| POLICY0031 | `public.dashboard_summary_cache / service_role only` | [functions/policies](functions/policies.md#policy0031) |
| POLICY0032 | `public.data_access_log / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0032) |
| POLICY0033 | `public.data_access_log / owner_select_data_access_log` | [functions/policies](functions/policies.md#policy0033) |
| POLICY0034 | `public.data_access_log / staff_insert_data_access_log` | [functions/policies](functions/policies.md#policy0034) |
| POLICY0035 | `public.day_settings / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0035) |
| POLICY0036 | `public.day_settings / staff_delete_day_settings` | [functions/policies](functions/policies.md#policy0036) |
| POLICY0037 | `public.day_settings / staff_insert_day_settings` | [functions/policies](functions/policies.md#policy0037) |
| POLICY0038 | `public.day_settings / staff_select_day_settings` | [functions/policies](functions/policies.md#policy0038) |
| POLICY0039 | `public.day_settings / staff_update_day_settings` | [functions/policies](functions/policies.md#policy0039) |
| POLICY0040 | `public.deposit_payments / deposit_payments_select` | [functions/policies](functions/policies.md#policy0040) |
| POLICY0041 | `public.deposit_payments / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0041) |
| POLICY0042 | `public.device_tokens / device_tokens_delete_own` | [functions/policies](functions/policies.md#policy0042) |
| POLICY0043 | `public.device_tokens / device_tokens_insert_own` | [functions/policies](functions/policies.md#policy0043) |
| POLICY0044 | `public.device_tokens / device_tokens_select_own` | [functions/policies](functions/policies.md#policy0044) |
| POLICY0045 | `public.device_tokens / device_tokens_update_own` | [functions/policies](functions/policies.md#policy0045) |
| POLICY0046 | `public.device_tokens / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0046) |
| POLICY0047 | `public.dogs / customer_select_own_dogs` | [functions/policies](functions/policies.md#policy0047) |
| POLICY0048 | `public.dogs / mcp_oauth_require_grant_select` | [functions/policies](functions/policies.md#policy0048) |
| POLICY0049 | `public.dogs / staff_delete_dogs` | [functions/policies](functions/policies.md#policy0049) |
| POLICY0050 | `public.dogs / staff_insert_dogs` | [functions/policies](functions/policies.md#policy0050) |
| POLICY0051 | `public.dogs / staff_select_dogs` | [functions/policies](functions/policies.md#policy0051) |
| POLICY0052 | `public.dogs / staff_update_dogs` | [functions/policies](functions/policies.md#policy0052) |
| POLICY0053 | `public.emergency_closure_events / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0053) |
| POLICY0054 | `public.emergency_closure_events / staff_select_emergency_closure_events` | [functions/policies](functions/policies.md#policy0054) |
| POLICY0055 | `public.emergency_closure_reservations / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0055) |
| POLICY0056 | `public.emergency_closure_reservations / staff_select_emergency_closure_reservations` | [functions/policies](functions/policies.md#policy0056) |
| POLICY0057 | `public.emergency_closure_visits / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0057) |
| POLICY0058 | `public.emergency_closure_visits / staff_select_emergency_closure_visits` | [functions/policies](functions/policies.md#policy0058) |
| POLICY0059 | `public.emergency_closures / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0059) |
| POLICY0060 | `public.emergency_closures / staff_select_emergency_closures` | [functions/policies](functions/policies.md#policy0060) |
| POLICY0061 | `public.groom_photos / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0061) |
| POLICY0062 | `public.groom_photos / staff_delete_groom_photos` | [functions/policies](functions/policies.md#policy0062) |
| POLICY0063 | `public.groom_photos / staff_insert_groom_photos` | [functions/policies](functions/policies.md#policy0063) |
| POLICY0064 | `public.groom_photos / staff_select_groom_photos` | [functions/policies](functions/policies.md#policy0064) |
| POLICY0065 | `public.groom_photos / staff_update_groom_photos` | [functions/policies](functions/policies.md#policy0065) |
| POLICY0066 | `public.human_trusted_contacts / customer_select_own_trusted_contacts` | [functions/policies](functions/policies.md#policy0066) |
| POLICY0067 | `public.human_trusted_contacts / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0067) |
| POLICY0068 | `public.human_trusted_contacts / staff_all_trusted_contacts` | [functions/policies](functions/policies.md#policy0068) |
| POLICY0069 | `public.humans / customer_select_own_human` | [functions/policies](functions/policies.md#policy0069) |
| POLICY0070 | `public.humans / mcp_oauth_require_grant_select` | [functions/policies](functions/policies.md#policy0070) |
| POLICY0071 | `public.humans / staff_delete_humans` | [functions/policies](functions/policies.md#policy0071) |
| POLICY0072 | `public.humans / staff_insert_humans` | [functions/policies](functions/policies.md#policy0072) |
| POLICY0073 | `public.humans / staff_select_humans` | [functions/policies](functions/policies.md#policy0073) |
| POLICY0074 | `public.humans / staff_update_humans` | [functions/policies](functions/policies.md#policy0074) |
| POLICY0075 | `public.notification_dismissals / Staff can select notification dismissals` | [functions/policies](functions/policies.md#policy0075) |
| POLICY0076 | `public.notification_dismissals / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0076) |
| POLICY0077 | `public.notification_log / customer_select_own_notifications` | [functions/policies](functions/policies.md#policy0077) |
| POLICY0078 | `public.notification_log / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0078) |
| POLICY0079 | `public.notification_log / staff_select_notification_log` | [functions/policies](functions/policies.md#policy0079) |
| POLICY0080 | `public.retention_marks / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0080) |
| POLICY0081 | `public.retention_marks / retention_marks_staff_all` | [functions/policies](functions/policies.md#policy0081) |
| POLICY0082 | `public.salon_config / customer_select_salon_config` | [functions/policies](functions/policies.md#policy0082) |
| POLICY0083 | `public.salon_config / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0083) |
| POLICY0084 | `public.salon_config / owner_delete_salon_config` | [functions/policies](functions/policies.md#policy0084) |
| POLICY0085 | `public.salon_config / owner_insert_salon_config` | [functions/policies](functions/policies.md#policy0085) |
| POLICY0086 | `public.salon_config / owner_update_salon_config` | [functions/policies](functions/policies.md#policy0086) |
| POLICY0087 | `public.salon_config / staff_select_salon_config` | [functions/policies](functions/policies.md#policy0087) |
| POLICY0088 | `public.salon_todos / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0088) |
| POLICY0089 | `public.salon_todos / staff_delete_salon_todos` | [functions/policies](functions/policies.md#policy0089) |
| POLICY0090 | `public.salon_todos / staff_insert_salon_todos` | [functions/policies](functions/policies.md#policy0090) |
| POLICY0091 | `public.salon_todos / staff_select_salon_todos` | [functions/policies](functions/policies.md#policy0091) |
| POLICY0092 | `public.salon_todos / staff_update_salon_todos` | [functions/policies](functions/policies.md#policy0092) |
| POLICY0093 | `public.signup_dog_photos / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0093) |
| POLICY0094 | `public.signup_dog_photos / staff_read_signup_dog_photos` | [functions/policies](functions/policies.md#policy0094) |
| POLICY0095 | `public.slack_alerts / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0095) |
| POLICY0096 | `public.slack_alerts / staff_select_slack_alerts` | [functions/policies](functions/policies.md#policy0096) |
| POLICY0097 | `public.square_terminal_checkouts / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0097) |
| POLICY0098 | `public.square_terminal_checkouts / staff_read_terminal_checkouts` | [functions/policies](functions/policies.md#policy0098) |
| POLICY0099 | `public.staff_alert_prefs / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0099) |
| POLICY0100 | `public.staff_alert_prefs / staff_delete_own_alert_prefs` | [functions/policies](functions/policies.md#policy0100) |
| POLICY0101 | `public.staff_alert_prefs / staff_insert_own_alert_prefs` | [functions/policies](functions/policies.md#policy0101) |
| POLICY0102 | `public.staff_alert_prefs / staff_select_own_alert_prefs` | [functions/policies](functions/policies.md#policy0102) |
| POLICY0103 | `public.staff_alert_prefs / staff_update_own_alert_prefs` | [functions/policies](functions/policies.md#policy0103) |
| POLICY0104 | `public.staff_dog_care / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0104) |
| POLICY0105 | `public.staff_dog_care / staff_approve_care` | [functions/policies](functions/policies.md#policy0105) |
| POLICY0106 | `public.staff_dog_care / staff_read_care` | [functions/policies](functions/policies.md#policy0106) |
| POLICY0107 | `public.staff_dog_care / staff_remove_care` | [functions/policies](functions/policies.md#policy0107) |
| POLICY0108 | `public.staff_profiles / Owners can update any profile` | [functions/policies](functions/policies.md#policy0108) |
| POLICY0109 | `public.staff_profiles / Staff can view all profiles` | [functions/policies](functions/policies.md#policy0109) |
| POLICY0110 | `public.staff_profiles / Users can update own profile` | [functions/policies](functions/policies.md#policy0110) |
| POLICY0111 | `public.staff_profiles / combined_update_staff_profiles` | [functions/policies](functions/policies.md#policy0111) |
| POLICY0112 | `public.staff_profiles / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0112) |
| POLICY0113 | `public.staff_push_subscriptions / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0113) |
| POLICY0114 | `public.staff_push_subscriptions / staff_delete_own_push_subscriptions` | [functions/policies](functions/policies.md#policy0114) |
| POLICY0115 | `public.staff_push_subscriptions / staff_insert_own_push_subscriptions` | [functions/policies](functions/policies.md#policy0115) |
| POLICY0116 | `public.staff_push_subscriptions / staff_select_own_push_subscriptions` | [functions/policies](functions/policies.md#policy0116) |
| POLICY0117 | `public.staff_push_subscriptions / staff_update_own_push_subscriptions` | [functions/policies](functions/policies.md#policy0117) |
| POLICY0118 | `public.waitlist_entries / combined_delete_waitlist_entries` | [functions/policies](functions/policies.md#policy0118) |
| POLICY0119 | `public.waitlist_entries / combined_insert_waitlist_entries` | [functions/policies](functions/policies.md#policy0119) |
| POLICY0120 | `public.waitlist_entries / combined_select_waitlist_entries` | [functions/policies](functions/policies.md#policy0120) |
| POLICY0121 | `public.waitlist_entries / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0121) |
| POLICY0122 | `public.waitlist_entries / waitlist_edit_preference` | [functions/policies](functions/policies.md#policy0122) |
| POLICY0123 | `public.whatsapp_ai_action_audit / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0123) |
| POLICY0124 | `public.whatsapp_ai_action_audit / staff_select_ai_action_audit` | [functions/policies](functions/policies.md#policy0124) |
| POLICY0125 | `public.whatsapp_booking_actions / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0125) |
| POLICY0126 | `public.whatsapp_booking_actions / staff_select_whatsapp_booking_actions` | [functions/policies](functions/policies.md#policy0126) |
| POLICY0127 | `public.whatsapp_booking_actions / staff_update_whatsapp_booking_actions` | [functions/policies](functions/policies.md#policy0127) |
| POLICY0128 | `public.whatsapp_conversations / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0128) |
| POLICY0129 | `public.whatsapp_conversations / staff_select_whatsapp_conversations` | [functions/policies](functions/policies.md#policy0129) |
| POLICY0130 | `public.whatsapp_conversations / staff_update_whatsapp_conversations` | [functions/policies](functions/policies.md#policy0130) |
| POLICY0131 | `public.whatsapp_drafts / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0131) |
| POLICY0132 | `public.whatsapp_drafts / staff_select_whatsapp_drafts` | [functions/policies](functions/policies.md#policy0132) |
| POLICY0133 | `public.whatsapp_drafts / staff_update_whatsapp_drafts` | [functions/policies](functions/policies.md#policy0133) |
| POLICY0134 | `public.whatsapp_events / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0134) |
| POLICY0135 | `public.whatsapp_events / staff_select_whatsapp_events` | [functions/policies](functions/policies.md#policy0135) |
| POLICY0136 | `public.whatsapp_flow_sessions / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0136) |
| POLICY0137 | `public.whatsapp_flow_sessions / staff read flow sessions` | [functions/policies](functions/policies.md#policy0137) |
| POLICY0138 | `public.whatsapp_manage_sessions / whatsapp_manage_sessions_service_role_only` | [functions/policies](functions/policies.md#policy0138) |
| POLICY0139 | `public.whatsapp_messages / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0139) |
| POLICY0140 | `public.whatsapp_messages / staff_select_whatsapp_messages` | [functions/policies](functions/policies.md#policy0140) |
| POLICY0141 | `public.whatsapp_opt_out_reenables / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0141) |
| POLICY0142 | `public.whatsapp_opt_out_reenables / staff_read_whatsapp_opt_out_reenables` | [functions/policies](functions/policies.md#policy0142) |
| POLICY0143 | `public.whatsapp_templates / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0143) |
| POLICY0144 | `public.whatsapp_templates / owner_update_whatsapp_templates` | [functions/policies](functions/policies.md#policy0144) |
| POLICY0145 | `public.whatsapp_templates / staff_select_whatsapp_templates` | [functions/policies](functions/policies.md#policy0145) |
| POLICY0146 | `storage.objects / customer_delete_dog_photos` | [functions/policies](functions/policies.md#policy0146) |
| POLICY0147 | `storage.objects / customer_read_dog_photos` | [functions/policies](functions/policies.md#policy0147) |
| POLICY0148 | `storage.objects / customer_upload_dog_photos` | [functions/policies](functions/policies.md#policy0148) |
| POLICY0149 | `storage.objects / mcp_oauth_block_unrelated` | [functions/policies](functions/policies.md#policy0149) |
| POLICY0150 | `storage.objects / staff_delete_dog_photos` | [functions/policies](functions/policies.md#policy0150) |
| POLICY0151 | `storage.objects / staff_delete_groom_photos` | [functions/policies](functions/policies.md#policy0151) |
| POLICY0152 | `storage.objects / staff_read_dog_photos` | [functions/policies](functions/policies.md#policy0152) |
| POLICY0153 | `storage.objects / staff_read_groom_photos` | [functions/policies](functions/policies.md#policy0153) |
| POLICY0154 | `storage.objects / staff_read_whatsapp_media` | [functions/policies](functions/policies.md#policy0154) |
| POLICY0155 | `storage.objects / staff_upload_dog_photos` | [functions/policies](functions/policies.md#policy0155) |
| POLICY0156 | `storage.objects / staff_upload_groom_photos` | [functions/policies](functions/policies.md#policy0156) |

## PROMPT

| ID | Name or binding | Location |
|---|---|---|
| PROMPT0001 | `prompts/README.md` | [features/tooling](features/tooling.md#prompt0001) |
| PROMPT0002 | `prompts/agents/implementation-agent.md` | [features/tooling](features/tooling.md#prompt0002) |
| PROMPT0003 | `prompts/agents/review-agent.md` | [features/tooling](features/tooling.md#prompt0003) |
| PROMPT0004 | `prompts/archive/README.md` | [features/tooling](features/tooling.md#prompt0004) |
| PROMPT0005 | `prompts/development/plan-audit.md` | [features/tooling](features/tooling.md#prompt0005) |
| PROMPT0006 | `prompts/evals/2026-10-01-whatsapp-grounded-replies.md` | [features/tooling](features/tooling.md#prompt0006) |
| PROMPT0007 | `prompts/evals/2026-10-01-whatsapp-review-drafts.md` | [features/tooling](features/tooling.md#prompt0007) |
| PROMPT0008 | `prompts/evals/2026-10-07-whatsapp-portal-trouble.md` | [features/tooling](features/tooling.md#prompt0008) |
| PROMPT0009 | `prompts/evals/codex-workflows.md` | [features/tooling](features/tooling.md#prompt0009) |
| PROMPT0010 | `prompts/evals/runtime-prompt-evaluation.md` | [features/tooling](features/tooling.md#prompt0010) |
| PROMPT0011 | `prompts/operations/release-verification.md` | [features/tooling](features/tooling.md#prompt0011) |
| PROMPT0012 | `prompts/product/runtime-prompt-inventory.md` | [features/tooling](features/tooling.md#prompt0012) |

## REALTIME

| ID | Name or binding | Location |
|---|---|---|
| REALTIME0001 | `app_conversations` | [data-model](data-model.md#realtime0001) |
| REALTIME0002 | `app_messages` | [data-model](data-model.md#realtime0002) |
| REALTIME0003 | `booking_events` | [data-model](data-model.md#realtime0003) |
| REALTIME0004 | `notification_dismissals` | [data-model](data-model.md#realtime0004) |
| REALTIME0005 | `notification_log` | [data-model](data-model.md#realtime0005) |
| REALTIME0006 | `salon_todos` | [data-model](data-model.md#realtime0006) |
| REALTIME0007 | `waitlist_entries` | [data-model](data-model.md#realtime0007) |
| REALTIME0008 | `whatsapp_booking_actions` | [data-model](data-model.md#realtime0008) |
| REALTIME0009 | `whatsapp_conversations` | [data-model](data-model.md#realtime0009) |
| REALTIME0010 | `whatsapp_drafts` | [data-model](data-model.md#realtime0010) |
| REALTIME0011 | `whatsapp_messages` | [data-model](data-model.md#realtime0011) |

## RESOURCE

| ID | Name or binding | Location |
|---|---|---|
| RESOURCE0001 | `booking-widget` | [functions/endpoints](functions/endpoints.md#resource0001) |
| RESOURCE0002 | `booking-widget-v2` | [functions/endpoints](functions/endpoints.md#resource0002) |

## ROUTE

| ID | Name or binding | Location |
|---|---|---|
| ROUTE0001 | `/book` | [features/routing](features/routing.md#route0001) |
| ROUTE0002 | `/book/*` | [features/routing](features/routing.md#route0002) |
| ROUTE0003 | `/book/new` | [features/routing](features/routing.md#route0003) |
| ROUTE0004 | `/book/rebook` | [features/routing](features/routing.md#route0004) |
| ROUTE0005 | `/book/rebook/:token` | [features/routing](features/routing.md#route0005) |
| ROUTE0006 | `/reset-password` | [features/routing](features/routing.md#route0006) |
| ROUTE0007 | `/staff` | [features/routing](features/routing.md#route0007) |
| ROUTE0008 | `/staff/` | [features/routing](features/routing.md#route0008) |
| ROUTE0009 | `/staff/*` | [features/routing](features/routing.md#route0009) |
| ROUTE0010 | `/staff/dev/booking-wizard-shell-preview` | [features/routing](features/routing.md#route0010) |
| ROUTE0011 | `/staff/dev/compose-preview` | [features/routing](features/routing.md#route0011) |
| ROUTE0012 | `/staff/dev/customer-dashboard-cards-preview` | [features/routing](features/routing.md#route0012) |
| ROUTE0013 | `/staff/dev/new-client` | [features/routing](features/routing.md#route0013) |
| ROUTE0014 | `/staff/dev/right-rail-preview` | [features/routing](features/routing.md#route0014) |
| ROUTE0015 | `/staff/dev/ui` | [features/routing](features/routing.md#route0015) |
| ROUTE0016 | `/staff/dogs` | [features/routing](features/routing.md#route0016) |
| ROUTE0017 | `/staff/dogs/:id` | [features/routing](features/routing.md#route0017) |
| ROUTE0018 | `/staff/humans` | [features/routing](features/routing.md#route0018) |
| ROUTE0019 | `/staff/humans/:id` | [features/routing](features/routing.md#route0019) |
| ROUTE0020 | `/staff/inbox` | [features/routing](features/routing.md#route0020) |
| ROUTE0021 | `/staff/needs-attention` | [features/routing](features/routing.md#route0021) |
| ROUTE0022 | `/staff/reports` | [features/routing](features/routing.md#route0022) |
| ROUTE0023 | `/staff/reports/cash-up` | [features/routing](features/routing.md#route0023) |
| ROUTE0024 | `/staff/reports/insights` | [features/routing](features/routing.md#route0024) |
| ROUTE0025 | `/staff/settings/:section?` | [features/routing](features/routing.md#route0025) |
| ROUTE0026 | `/staff/today` | [features/routing](features/routing.md#route0026) |
| ROUTE0027 | `/staff/whatsapp` | [features/routing](features/routing.md#route0027) |
| ROUTE0028 | `/stafflogin` | [features/routing](features/routing.md#route0028) |

## ROUTING

| ID | Name or binding | Location |
|---|---|---|
| ROUTING0001 | `redirects 1 /` | [features/routing](features/routing.md#routing0001) |
| ROUTING0002 | `redirects 10 /f-a-qs/` | [features/routing](features/routing.md#routing0002) |
| ROUTING0003 | `redirects 11 /raw-food` | [features/routing](features/routing.md#routing0003) |
| ROUTING0004 | `redirects 12 /raw-food/` | [features/routing](features/routing.md#routing0004) |
| ROUTING0005 | `redirects 13 /services/` | [features/routing](features/routing.md#routing0005) |
| ROUTING0006 | `redirects 14 /approach/` | [features/routing](features/routing.md#routing0006) |
| ROUTING0007 | `redirects 15 /faq/` | [features/routing](features/routing.md#routing0007) |
| ROUTING0008 | `redirects 16 /houndsly/` | [features/routing](features/routing.md#routing0008) |
| ROUTING0009 | `redirects 17 /privacy-policy` | [features/routing](features/routing.md#routing0009) |
| ROUTING0010 | `redirects 18 /privacy-policy/` | [features/routing](features/routing.md#routing0010) |
| ROUTING0011 | `redirects 19 /privacy/` | [features/routing](features/routing.md#routing0011) |
| ROUTING0012 | `redirects 2 /:path*` | [features/routing](features/routing.md#routing0012) |
| ROUTING0013 | `redirects 20 /terms/` | [features/routing](features/routing.md#routing0013) |
| ROUTING0014 | `redirects 21 /support/` | [features/routing](features/routing.md#routing0014) |
| ROUTING0015 | `redirects 22 /matted-coat-policy/` | [features/routing](features/routing.md#routing0015) |
| ROUTING0016 | `redirects 23 /community/` | [features/routing](features/routing.md#routing0016) |
| ROUTING0017 | `redirects 24 /nervous-anxious-dog-grooming/` | [features/routing](features/routing.md#routing0017) |
| ROUTING0018 | `redirects 25 /senior-blind-deaf-dog-grooming/` | [features/routing](features/routing.md#routing0018) |
| ROUTING0019 | `redirects 26 /doodle-grooming-matted-coats/` | [features/routing](features/routing.md#routing0019) |
| ROUTING0020 | `redirects 27 /dog-de-shedding-ashton-under-lyne/` | [features/routing](features/routing.md#routing0020) |
| ROUTING0021 | `redirects 28 /sensitive-skin-dog-grooming-natural-shampoo/` | [features/routing](features/routing.md#routing0021) |
| ROUTING0022 | `redirects 29 /independent-dog-groomer-vs-chain/` | [features/routing](features/routing.md#routing0022) |
| ROUTING0023 | `redirects 3 /home` | [features/routing](features/routing.md#routing0023) |
| ROUTING0024 | `redirects 30 /customer/book` | [features/routing](features/routing.md#routing0024) |
| ROUTING0025 | `redirects 31 /customer` | [features/routing](features/routing.md#routing0025) |
| ROUTING0026 | `redirects 32 /customer/:path*` | [features/routing](features/routing.md#routing0026) |
| ROUTING0027 | `redirects 33 /stafflogin` | [features/routing](features/routing.md#routing0027) |
| ROUTING0028 | `redirects 34 /today` | [features/routing](features/routing.md#routing0028) |
| ROUTING0029 | `redirects 35 /today/:path*` | [features/routing](features/routing.md#routing0029) |
| ROUTING0030 | `redirects 36 /dogs` | [features/routing](features/routing.md#routing0030) |
| ROUTING0031 | `redirects 37 /dogs/:path*` | [features/routing](features/routing.md#routing0031) |
| ROUTING0032 | `redirects 38 /humans` | [features/routing](features/routing.md#routing0032) |
| ROUTING0033 | `redirects 39 /humans/:path*` | [features/routing](features/routing.md#routing0033) |
| ROUTING0034 | `redirects 4 /home/` | [features/routing](features/routing.md#routing0034) |
| ROUTING0035 | `redirects 40 /inbox` | [features/routing](features/routing.md#routing0035) |
| ROUTING0036 | `redirects 41 /inbox/:path*` | [features/routing](features/routing.md#routing0036) |
| ROUTING0037 | `redirects 42 /reports` | [features/routing](features/routing.md#routing0037) |
| ROUTING0038 | `redirects 43 /reports/:path*` | [features/routing](features/routing.md#routing0038) |
| ROUTING0039 | `redirects 44 /settings` | [features/routing](features/routing.md#routing0039) |
| ROUTING0040 | `redirects 45 /settings/:path*` | [features/routing](features/routing.md#routing0040) |
| ROUTING0041 | `redirects 46 /whatsapp` | [features/routing](features/routing.md#routing0041) |
| ROUTING0042 | `redirects 47 /whatsapp/:path*` | [features/routing](features/routing.md#routing0042) |
| ROUTING0043 | `redirects 48 /needs-attention` | [features/routing](features/routing.md#routing0043) |
| ROUTING0044 | `redirects 49 /needs-attention/:path*` | [features/routing](features/routing.md#routing0044) |
| ROUTING0045 | `redirects 5 /about` | [features/routing](features/routing.md#routing0045) |
| ROUTING0046 | `redirects 50 /booking-workspace` | [features/routing](features/routing.md#routing0046) |
| ROUTING0047 | `redirects 51 /booking-workspace/:path*` | [features/routing](features/routing.md#routing0047) |
| ROUTING0048 | `redirects 52 /dev` | [features/routing](features/routing.md#routing0048) |
| ROUTING0049 | `redirects 53 /dev/:path*` | [features/routing](features/routing.md#routing0049) |
| ROUTING0050 | `redirects 6 /about/` | [features/routing](features/routing.md#routing0050) |
| ROUTING0051 | `redirects 7 /contact-us` | [features/routing](features/routing.md#routing0051) |
| ROUTING0052 | `redirects 8 /contact-us/` | [features/routing](features/routing.md#routing0052) |
| ROUTING0053 | `redirects 9 /f-a-qs` | [features/routing](features/routing.md#routing0053) |
| ROUTING0054 | `rewrites 1 /.well-known/oauth-protected-resource` | [features/routing](features/routing.md#routing0054) |
| ROUTING0055 | `rewrites 10 /reset-password/` | [features/routing](features/routing.md#routing0055) |
| ROUTING0056 | `rewrites 11 /services` | [features/routing](features/routing.md#routing0056) |
| ROUTING0057 | `rewrites 12 /approach` | [features/routing](features/routing.md#routing0057) |
| ROUTING0058 | `rewrites 13 /faq` | [features/routing](features/routing.md#routing0058) |
| ROUTING0059 | `rewrites 14 /houndsly` | [features/routing](features/routing.md#routing0059) |
| ROUTING0060 | `rewrites 15 /privacy` | [features/routing](features/routing.md#routing0060) |
| ROUTING0061 | `rewrites 16 /terms` | [features/routing](features/routing.md#routing0061) |
| ROUTING0062 | `rewrites 17 /support` | [features/routing](features/routing.md#routing0062) |
| ROUTING0063 | `rewrites 18 /matted-coat-policy` | [features/routing](features/routing.md#routing0063) |
| ROUTING0064 | `rewrites 19 /community` | [features/routing](features/routing.md#routing0064) |
| ROUTING0065 | `rewrites 2 /.well-known/oauth-protected-resource/:path*` | [features/routing](features/routing.md#routing0065) |
| ROUTING0066 | `rewrites 20 /nervous-anxious-dog-grooming` | [features/routing](features/routing.md#routing0066) |
| ROUTING0067 | `rewrites 21 /senior-blind-deaf-dog-grooming` | [features/routing](features/routing.md#routing0067) |
| ROUTING0068 | `rewrites 22 /doodle-grooming-matted-coats` | [features/routing](features/routing.md#routing0068) |
| ROUTING0069 | `rewrites 23 /dog-de-shedding-ashton-under-lyne` | [features/routing](features/routing.md#routing0069) |
| ROUTING0070 | `rewrites 24 /sensitive-skin-dog-grooming-natural-shampoo` | [features/routing](features/routing.md#routing0070) |
| ROUTING0071 | `rewrites 25 /independent-dog-groomer-vs-chain` | [features/routing](features/routing.md#routing0071) |
| ROUTING0072 | `rewrites 3 /oauth/consent` | [features/routing](features/routing.md#routing0072) |
| ROUTING0073 | `rewrites 4 /book` | [features/routing](features/routing.md#routing0073) |
| ROUTING0074 | `rewrites 5 /book/:path*` | [features/routing](features/routing.md#routing0074) |
| ROUTING0075 | `rewrites 6 /staff` | [features/routing](features/routing.md#routing0075) |
| ROUTING0076 | `rewrites 7 /staff/` | [features/routing](features/routing.md#routing0076) |
| ROUTING0077 | `rewrites 8 /staff/:path*` | [features/routing](features/routing.md#routing0077) |
| ROUTING0078 | `rewrites 9 /reset-password` | [features/routing](features/routing.md#routing0078) |

## RPC

| ID | Name or binding | Location |
|---|---|---|
| RPC0001 | `public.activate_emergency_closure(jsonb)` | [functions/database-1](functions/database-1.md#rpc0001) |
| RPC0002 | `public.active_slots()` | [functions/database-1](functions/database-1.md#rpc0002) |
| RPC0003 | `public.active_slots_for(date)` | [functions/database-1](functions/database-1.md#rpc0003) |
| RPC0004 | `public.apply_booking_visit_backfill_reconciliation(text,text,text,jsonb,text,uuid)` | [functions/database-1](functions/database-1.md#rpc0004) |
| RPC0005 | `public.apply_square_deposit_on_booking_status()` | [functions/database-1](functions/database-1.md#rpc0005) |
| RPC0006 | `public.apply_whatsapp_booking_action(uuid)` | [functions/database-1](functions/database-1.md#rpc0006) |
| RPC0007 | `public.apply_whatsapp_stop(uuid,text)` | [functions/database-1](functions/database-1.md#rpc0007) |
| RPC0008 | `public.approve_booking_visit(uuid,int,uuid,text)` | [functions/database-1](functions/database-1.md#rpc0008) |
| RPC0009 | `public.approve_customer_signup(uuid)` | [functions/database-1](functions/database-1.md#rpc0009) |
| RPC0010 | `public.assert_booking_dog_not_pregnant(uuid)` | [functions/database-1](functions/database-1.md#rpc0010) |
| RPC0011 | `public.attach_carried_square_deposit_on_insert()` | [functions/database-1](functions/database-1.md#rpc0011) |
| RPC0012 | `public.begin_square_deposit_refund(uuid)` | [functions/database-1](functions/database-1.md#rpc0012) |
| RPC0013 | `public.begin_square_terminal_checkout(uuid,int,text,uuid)` | [functions/database-1](functions/database-1.md#rpc0013) |
| RPC0014 | `public.booking_event_party(bookings)` | [functions/database-1](functions/database-1.md#rpc0014) |
| RPC0015 | `public.booking_occupies_seat(text)` | [functions/database-1](functions/database-1.md#rpc0015) |
| RPC0016 | `public.booking_payment_snapshot(public.bookings)` | [functions/database-1](functions/database-1.md#rpc0016) |
| RPC0017 | `public.booking_policy_runtime()` | [functions/database-1](functions/database-1.md#rpc0017) |
| RPC0018 | `public.booking_policy_runtime_at(timestamptz)` | [functions/database-1](functions/database-1.md#rpc0018) |
| RPC0019 | `public.booking_policy_runtime_status()` | [functions/database-1](functions/database-1.md#rpc0019) |
| RPC0020 | `public.booking_refund_calendar_status()` | [functions/database-1](functions/database-1.md#rpc0020) |
| RPC0021 | `public.booking_visit_data_quality(uuid)` | [functions/database-1](functions/database-1.md#rpc0021) |
| RPC0022 | `public.booking_visit_malformed_children(uuid)` | [functions/database-1](functions/database-1.md#rpc0022) |
| RPC0023 | `public.booking_visit_money_summary(uuid)` | [functions/database-1](functions/database-1.md#rpc0023) |
| RPC0024 | `public.booking_visit_reconciliation_snapshot(uuid[])` | [functions/database-1](functions/database-1.md#rpc0024) |
| RPC0025 | `public.bump_booking_visit_row_revision()` | [functions/database-1](functions/database-1.md#rpc0025) |
| RPC0026 | `public.bump_conversation_unread()` | [functions/database-1](functions/database-1.md#rpc0026) |
| RPC0027 | `public.bump_whatsapp_agent_state_revision()` | [functions/database-1](functions/database-1.md#rpc0027) |
| RPC0028 | `public.cancel_customer_booking(uuid,text)` | [functions/database-1](functions/database-1.md#rpc0028) |
| RPC0029 | `public.cancel_customer_booking_visit(uuid,uuid,uuid,text,text)` | [functions/database-1](functions/database-1.md#rpc0029) |
| RPC0030 | `public.cancel_customer_credit_refund(uuid,uuid)` | [functions/database-1](functions/database-1.md#rpc0030) |
| RPC0031 | `public.cancel_staff_booking_visit(uuid,int,uuid,text,text,text,bool,text,uuid,timestamptz)` | [functions/database-1](functions/database-1.md#rpc0031) |
| RPC0032 | `public.cancel_whatsapp_booking_by_id(uuid,uuid,text)` | [functions/database-1](functions/database-1.md#rpc0032) |
| RPC0033 | `public.cancel_whatsapp_booking_by_id_for_reschedule(uuid,uuid,text)` | [functions/database-1](functions/database-1.md#rpc0033) |
| RPC0034 | `public.cancel_whatsapp_booking_group(uuid,uuid,text)` | [functions/database-1](functions/database-1.md#rpc0034) |
| RPC0035 | `public.cancel_whatsapp_booking_group_for_reschedule(uuid,uuid,text)` | [functions/database-1](functions/database-1.md#rpc0035) |
| RPC0036 | `public.canonical_single_breed_size(text)` | [functions/database-1](functions/database-1.md#rpc0036) |
| RPC0037 | `public.change_deadline_for(text,date,text)` | [functions/database-1](functions/database-1.md#rpc0037) |
| RPC0038 | `public.check_booking_change_request()` | [functions/database-1](functions/database-1.md#rpc0038) |
| RPC0039 | `public.check_booking_contact_event()` | [functions/database-1](functions/database-1.md#rpc0039) |
| RPC0040 | `public.check_booking_deposit_transfer()` | [functions/database-1](functions/database-1.md#rpc0040) |
| RPC0041 | `public.check_booking_visit_axes()` | [functions/database-1](functions/database-1.md#rpc0041) |
| RPC0042 | `public.check_booking_visit_consistency()` | [functions/database-1](functions/database-1.md#rpc0042) |
| RPC0043 | `public.check_booking_visit_deposit_evidence()` | [functions/database-1](functions/database-1.md#rpc0043) |
| RPC0044 | `public.check_booking_visit_lineage_edges()` | [functions/database-1](functions/database-1.md#rpc0044) |
| RPC0045 | `public.check_customer_credit_reservation()` | [functions/database-1](functions/database-1.md#rpc0045) |
| RPC0046 | `public.claim_staff_collection_notice(uuid,uuid,text,text)` | [functions/database-1](functions/database-1.md#rpc0046) |
| RPC0047 | `public.close_day_with_rearrangement_tasks(date)` | [functions/database-1](functions/database-1.md#rpc0047) |
| RPC0048 | `public.compare_and_set_whatsapp_agent_state(uuid,bigint,jsonb)` | [functions/database-1](functions/database-1.md#rpc0048) |
| RPC0049 | `public.complete_closure_rearrangement_task(uuid)` | [functions/database-1](functions/database-1.md#rpc0049) |
| RPC0050 | `public.complete_customer_profile(text,text,text,text,text)` | [functions/database-1](functions/database-1.md#rpc0050) |
| RPC0051 | `public.confirm_customer_booking(uuid)` | [functions/database-2](functions/database-2.md#rpc0051) |
| RPC0052 | `public.confirm_square_terminal_checked(uuid,uuid)` | [functions/database-2](functions/database-2.md#rpc0052) |
| RPC0053 | `public.create_customer_booking_group(jsonb,date)` | [functions/database-2](functions/database-2.md#rpc0053) |
| RPC0054 | `public.create_customer_dog(text,text,text,uuid)` | [functions/database-2](functions/database-2.md#rpc0054) |
| RPC0055 | `public.create_pending_customer()` | [functions/database-2](functions/database-2.md#rpc0055) |
| RPC0056 | `public.create_staff_booking_from_conversation(uuid,jsonb)` | [functions/database-2](functions/database-2.md#rpc0056) |
| RPC0057 | `public.create_staff_booking_group(jsonb,date)` | [functions/database-2](functions/database-2.md#rpc0057) |
| RPC0058 | `public.create_staff_booking_visit(jsonb,date,uuid,uuid,text,text)` | [functions/database-2](functions/database-2.md#rpc0058) |
| RPC0059 | `public.create_staff_visit(uuid,date,text)` | [functions/database-2](functions/database-2.md#rpc0059) |
| RPC0060 | `public.create_whatsapp_booking_group(jsonb,date,uuid)` | [functions/database-2](functions/database-2.md#rpc0060) |
| RPC0061 | `public.current_booking_rules()` | [functions/database-2](functions/database-2.md#rpc0061) |
| RPC0062 | `public.current_customer_booking_rules()` | [functions/database-2](functions/database-2.md#rpc0062) |
| RPC0063 | `public.customer_app_booking_enabled()` | [functions/database-2](functions/database-2.md#rpc0063) |
| RPC0064 | `public.customer_change_deadline_preview(date,text)` | [functions/database-2](functions/database-2.md#rpc0064) |
| RPC0065 | `public.customer_credit_balance(uuid)` | [functions/database-2](functions/database-2.md#rpc0065) |
| RPC0066 | `public.customer_owns_dog_photo_path(text)` | [functions/database-2](functions/database-2.md#rpc0066) |
| RPC0067 | `public.customer_phone_login_state(text)` | [functions/database-2](functions/database-2.md#rpc0067) |
| RPC0068 | `public.customer_phone_lookup_attempts_cleanup()` | [functions/database-2](functions/database-2.md#rpc0068) |
| RPC0069 | `public.customer_phone_lookup_rate_limit(text,int,int)` | [functions/database-2](functions/database-2.md#rpc0069) |
| RPC0070 | `public.customer_phone_on_file(text)` | [functions/database-2](functions/database-2.md#rpc0070) |
| RPC0071 | `public.deactivate_calendar_tokens_on_customer_unlink()` | [functions/database-2](functions/database-2.md#rpc0071) |
| RPC0072 | `public.decide_booking_change_request(uuid,int,text,text,uuid,bool)` | [functions/database-2](functions/database-2.md#rpc0072) |
| RPC0073 | `public.decide_customer_override_reschedule_request(uuid,text,text)` | [functions/database-2](functions/database-2.md#rpc0073) |
| RPC0074 | `public.decline_booking_visit(uuid,int,text,uuid)` | [functions/database-2](functions/database-2.md#rpc0074) |
| RPC0075 | `public.deposit_due_by_for(timestamptz,date,text)` | [functions/database-2](functions/database-2.md#rpc0075) |
| RPC0076 | `public.deposit_payment_for_square_event(text,text)` | [functions/database-2](functions/database-2.md#rpc0076) |
| RPC0077 | `public.deposit_reference_for(uuid,date)` | [functions/database-2](functions/database-2.md#rpc0077) |
| RPC0078 | `public.derive_canonical_dog_size(text)` | [functions/database-2](functions/database-2.md#rpc0078) |
| RPC0079 | `public.dismiss_delivery_failure(uuid)` | [functions/database-2](functions/database-2.md#rpc0079) |
| RPC0080 | `public.dispatch_square_deposit_refund()` | [functions/database-2](functions/database-2.md#rpc0080) |
| RPC0081 | `public.dog_size_check_todo_text(text,text,text,text,text)` | [functions/database-2](functions/database-2.md#rpc0081) |
| RPC0082 | `public.dogs_size_check_todo()` | [functions/database-2](functions/database-2.md#rpc0082) |
| RPC0083 | `public.emergency_rebooking_delivery(uuid,text,jsonb)` | [functions/database-2](functions/database-2.md#rpc0083) |
| RPC0084 | `public.emergency_rebooking_issue_invitation(uuid,text,int,text,uuid,uuid)` | [functions/database-2](functions/database-2.md#rpc0084) |
| RPC0085 | `public.emergency_rebooking_rate_limit(text,int,int)` | [functions/database-2](functions/database-2.md#rpc0085) |
| RPC0086 | `public.emergency_rebooking_resolve_invitation(text,bool)` | [functions/database-2](functions/database-2.md#rpc0086) |
| RPC0087 | `public.emergency_rebooking_submit_choice(text,text,jsonb)` | [functions/database-2](functions/database-2.md#rpc0087) |
| RPC0088 | `public.emit_booking_created_event()` | [functions/database-2](functions/database-2.md#rpc0088) |
| RPC0089 | `public.emit_booking_update_event()` | [functions/database-2](functions/database-2.md#rpc0089) |
| RPC0090 | `public.emit_booking_visit_event(uuid,text,text,timestamptz,text)` | [functions/database-2](functions/database-2.md#rpc0090) |
| RPC0091 | `public.enforce_booking_calendar()` | [functions/database-2](functions/database-2.md#rpc0091) |
| RPC0092 | `public.enforce_dog_not_pregnant()` | [functions/database-2](functions/database-2.md#rpc0092) |
| RPC0093 | `public.enforce_human_slot_blocks()` | [functions/database-2](functions/database-2.md#rpc0093) |
| RPC0094 | `public.ensure_legacy_booking_visit()` | [functions/database-2](functions/database-2.md#rpc0094) |
| RPC0095 | `public.extend_refund_calendar(jsonb,text,date,text)` | [functions/database-2](functions/database-2.md#rpc0095) |
| RPC0096 | `public.find_or_create_legacy_visit(uuid,date,text)` | [functions/database-2](functions/database-2.md#rpc0096) |
| RPC0097 | `public.fire_whatsapp_agent()` | [functions/database-2](functions/database-2.md#rpc0097) |
| RPC0098 | `public.flag_deposit_after_no_show()` | [functions/database-2](functions/database-2.md#rpc0098) |
| RPC0099 | `public.get_ai_whatsapp_settings()` | [functions/database-2](functions/database-2.md#rpc0099) |
| RPC0100 | `public.get_blocked_seats(date,date)` | [functions/database-2](functions/database-2.md#rpc0100) |
| RPC0101 | `public.get_booking_visit_backfill_review()` | [functions/database-3](functions/database-3.md#rpc0101) |
| RPC0102 | `public.get_booking_visit_policy_events(date,date)` | [functions/database-3](functions/database-3.md#rpc0102) |
| RPC0103 | `public.get_customer_booking_visit_capabilities(uuid)` | [functions/database-3](functions/database-3.md#rpc0103) |
| RPC0104 | `public.get_customer_credit_balance()` | [functions/database-3](functions/database-3.md#rpc0104) |
| RPC0105 | `public.get_dog_grooming_intervals()` | [functions/database-3](functions/database-3.md#rpc0105) |
| RPC0106 | `public.get_emergency_closure_dashboard(uuid,date)` | [functions/database-3](functions/database-3.md#rpc0106) |
| RPC0107 | `public.get_immediate_slots()` | [functions/database-3](functions/database-3.md#rpc0107) |
| RPC0108 | `public.get_large_dog_day_availability(date,date)` | [functions/database-3](functions/database-3.md#rpc0108) |
| RPC0109 | `public.get_max_seats_for_slot(int,int[])` | [functions/database-3](functions/database-3.md#rpc0109) |
| RPC0110 | `public.get_my_role()` | [functions/database-3](functions/database-3.md#rpc0110) |
| RPC0111 | `public.get_occupancy_range(date,date)` | [functions/database-3](functions/database-3.md#rpc0111) |
| RPC0112 | `public.get_open_days(date,date)` | [functions/database-3](functions/database-3.md#rpc0112) |
| RPC0113 | `public.get_or_create_calendar_feed_token(text)` | [functions/database-3](functions/database-3.md#rpc0113) |
| RPC0114 | `public.get_public_holiday_notices()` | [functions/database-3](functions/database-3.md#rpc0114) |
| RPC0115 | `public.get_public_open_days()` | [functions/database-3](functions/database-3.md#rpc0115) |
| RPC0116 | `public.get_public_salon_facts()` | [functions/database-3](functions/database-3.md#rpc0116) |
| RPC0117 | `public.get_seats_needed(text,text)` | [functions/database-3](functions/database-3.md#rpc0117) |
| RPC0118 | `public.get_seats_used(date,text,uuid)` | [functions/database-3](functions/database-3.md#rpc0118) |
| RPC0119 | `public.get_slot_occupancy(date)` | [functions/database-3](functions/database-3.md#rpc0119) |
| RPC0120 | `public.get_small_medium_availability(date,date)` | [functions/database-3](functions/database-3.md#rpc0120) |
| RPC0121 | `public.get_staff_customer_credit_balance(uuid)` | [functions/database-3](functions/database-3.md#rpc0121) |
| RPC0122 | `public.get_staff_holidays()` | [functions/database-3](functions/database-3.md#rpc0122) |
| RPC0123 | `public.get_supabase_url()` | [functions/database-3](functions/database-3.md#rpc0123) |
| RPC0124 | `public.get_webhook_secret()` | [functions/database-3](functions/database-3.md#rpc0124) |
| RPC0125 | `public.guard_backfill_reconciliation_audit()` | [functions/database-3](functions/database-3.md#rpc0125) |
| RPC0126 | `public.guard_booking_change_request_destination()` | [functions/database-3](functions/database-3.md#rpc0126) |
| RPC0127 | `public.guard_booking_policy_ledger_rows()` | [functions/database-3](functions/database-3.md#rpc0127) |
| RPC0128 | `public.guard_booking_policy_versions()` | [functions/database-3](functions/database-3.md#rpc0128) |
| RPC0129 | `public.guard_booking_visit_linkage()` | [functions/database-3](functions/database-3.md#rpc0129) |
| RPC0130 | `public.guard_booking_visit_terms_acknowledgement()` | [functions/database-3](functions/database-3.md#rpc0130) |
| RPC0131 | `public.guard_booking_visit_terms_snapshot()` | [functions/database-3](functions/database-3.md#rpc0131) |
| RPC0132 | `public.guard_immutable_booking_row()` | [functions/database-3](functions/database-3.md#rpc0132) |
| RPC0133 | `public.guard_whatsapp_reschedule_receipt()` | [functions/database-3](functions/database-3.md#rpc0133) |
| RPC0134 | `public.has_large_dog(date,text,uuid)` | [functions/database-3](functions/database-3.md#rpc0134) |
| RPC0135 | `public.hold_payment_while_on_terminal()` | [functions/database-3](functions/database-3.md#rpc0135) |
| RPC0136 | `public.humans_apply_number_opt_out()` | [functions/database-3](functions/database-3.md#rpc0136) |
| RPC0137 | `public.humans_guard_whatsapp_reenable()` | [functions/database-3](functions/database-3.md#rpc0137) |
| RPC0138 | `public.humans_refresh_size_check_todos()` | [functions/database-3](functions/database-3.md#rpc0138) |
| RPC0139 | `public.increment_conversation_unread(uuid)` | [functions/database-3](functions/database-3.md#rpc0139) |
| RPC0140 | `public.is_large_dog_slot(text)` | [functions/database-3](functions/database-3.md#rpc0140) |
| RPC0141 | `public.is_owner()` | [functions/database-3](functions/database-3.md#rpc0141) |
| RPC0142 | `public.is_staff()` | [functions/database-3](functions/database-3.md#rpc0142) |
| RPC0143 | `public.large_dog_can_fit_on_day(date)` | [functions/database-3](functions/database-3.md#rpc0143) |
| RPC0144 | `public.large_dog_can_share(text)` | [functions/database-3](functions/database-3.md#rpc0144) |
| RPC0145 | `public.legacy_visit_change_deadline(date,text)` | [functions/database-3](functions/database-3.md#rpc0145) |
| RPC0146 | `public.legacy_visit_money_hash(uuid)` | [functions/database-3](functions/database-3.md#rpc0146) |
| RPC0147 | `public.link_customer_to_human()` | [functions/database-3](functions/database-3.md#rpc0147) |
| RPC0148 | `public.link_pending_signup(uuid,uuid)` | [functions/database-3](functions/database-3.md#rpc0148) |
| RPC0149 | `public.list_customer_booking_visits(bool)` | [functions/database-3](functions/database-3.md#rpc0149) |
| RPC0150 | `public.list_customer_trusted_contacts()` | [functions/database-3](functions/database-3.md#rpc0150) |
| RPC0151 | `public.list_customer_trusted_humans()` | [functions/database-4](functions/database-4.md#rpc0151) |
| RPC0152 | `public.list_emergency_closures(int)` | [functions/database-4](functions/database-4.md#rpc0152) |
| RPC0153 | `public.list_staff_booking_policy_attention()` | [functions/database-4](functions/database-4.md#rpc0153) |
| RPC0154 | `public.list_staff_booking_visit(uuid)` | [functions/database-4](functions/database-4.md#rpc0154) |
| RPC0155 | `public.list_staff_unified_inbox()` | [functions/database-4](functions/database-4.md#rpc0155) |
| RPC0156 | `public.list_staff_unified_thread(uuid,uuid)` | [functions/database-4](functions/database-4.md#rpc0156) |
| RPC0157 | `public.log_booking_capacity_event()` | [functions/database-4](functions/database-4.md#rpc0157) |
| RPC0158 | `public.log_booking_denial(text,text,date,text,text,text,int,text,bool,bool,uuid)` | [functions/database-4](functions/database-4.md#rpc0158) |
| RPC0159 | `public.log_funnel_event(uuid,text,uuid,int,int,timestamptz,text,text,text)` | [functions/database-4](functions/database-4.md#rpc0159) |
| RPC0160 | `public.mark_app_messages_read(uuid)` | [functions/database-4](functions/database-4.md#rpc0160) |
| RPC0161 | `public.mark_booking_visit_no_show(uuid,int,text,uuid)` | [functions/database-4](functions/database-4.md#rpc0161) |
| RPC0162 | `public.mark_reminder_confirmed(uuid)` | [functions/database-4](functions/database-4.md#rpc0162) |
| RPC0163 | `public.mark_whatsapp_conversation_read(uuid)` | [functions/database-4](functions/database-4.md#rpc0163) |
| RPC0164 | `public.mcp_confirm_booking_action(uuid,text)` | [functions/database-4](functions/database-4.md#rpc0164) |
| RPC0165 | `public.mcp_get_customer_context()` | [functions/database-4](functions/database-4.md#rpc0165) |
| RPC0166 | `public.mcp_guard_api_request()` | [functions/database-4](functions/database-4.md#rpc0166) |
| RPC0167 | `public.mcp_oauth_grant_active(text)` | [functions/database-4](functions/database-4.md#rpc0167) |
| RPC0168 | `public.mcp_prepare_booking_action(text,text,text,jsonb,jsonb)` | [functions/database-4](functions/database-4.md#rpc0168) |
| RPC0169 | `public.mcp_record_customer_consent(text,text,int)` | [functions/database-4](functions/database-4.md#rpc0169) |
| RPC0170 | `public.mcp_revoke_customer_grant(text)` | [functions/database-4](functions/database-4.md#rpc0170) |
| RPC0171 | `public.merge_humans(uuid,uuid)` | [functions/database-4](functions/database-4.md#rpc0171) |
| RPC0172 | `public.normalise_trusted_contact_phone(text)` | [functions/database-4](functions/database-4.md#rpc0172) |
| RPC0173 | `public.notify_on_booking_cancelled()` | [functions/database-4](functions/database-4.md#rpc0173) |
| RPC0174 | `public.notify_on_booking_insert()` | [functions/database-4](functions/database-4.md#rpc0174) |
| RPC0175 | `public.notify_on_booking_ready()` | [functions/database-4](functions/database-4.md#rpc0175) |
| RPC0176 | `public.notify_slack_booking_event()` | [functions/database-4](functions/database-4.md#rpc0176) |
| RPC0177 | `public.notify_staff_booking_event()` | [functions/database-4](functions/database-4.md#rpc0177) |
| RPC0178 | `public.notify_staff_inbound_message()` | [functions/database-4](functions/database-4.md#rpc0178) |
| RPC0179 | `public.notify_staff_signup_review()` | [functions/database-4](functions/database-4.md#rpc0179) |
| RPC0180 | `public.notify_staff_waitlist_joined()` | [functions/database-4](functions/database-4.md#rpc0180) |
| RPC0181 | `public.notify_waitlist_joined_trigger()` | [functions/database-4](functions/database-4.md#rpc0181) |
| RPC0182 | `public.offer_waitlist_entry(uuid,jsonb,jsonb,text)` | [functions/database-4](functions/database-4.md#rpc0182) |
| RPC0183 | `public.on_booking_completed_change()` | [functions/database-4](functions/database-4.md#rpc0183) |
| RPC0184 | `public.pipeline_health_counts(int,int)` | [functions/database-4](functions/database-4.md#rpc0184) |
| RPC0185 | `public.policy_for_confirmation(timestamptz)` | [functions/database-4](functions/database-4.md#rpc0185) |
| RPC0186 | `public.prepare_square_deposit_charge(uuid,uuid)` | [functions/database-4](functions/database-4.md#rpc0186) |
| RPC0187 | `public.prevent_customer_critical_column_update()` | [functions/database-4](functions/database-4.md#rpc0187) |
| RPC0188 | `public.preview_booking_visit_backfill_reconciliation(text,text,jsonb)` | [functions/database-4](functions/database-4.md#rpc0188) |
| RPC0189 | `public.preview_customer_cancel_visit(uuid)` | [functions/database-4](functions/database-4.md#rpc0189) |
| RPC0190 | `public.preview_emergency_closure(date,date[])` | [functions/database-4](functions/database-4.md#rpc0190) |
| RPC0191 | `public.preview_legacy_visit_opening_money(uuid,text,jsonb)` | [functions/database-4](functions/database-4.md#rpc0191) |
| RPC0192 | `public.prune_abandoned_signups()` | [functions/database-4](functions/database-4.md#rpc0192) |
| RPC0193 | `public.prune_measurement_telemetry()` | [functions/database-4](functions/database-4.md#rpc0193) |
| RPC0194 | `public.prune_slack_alerts()` | [functions/database-4](functions/database-4.md#rpc0194) |
| RPC0195 | `public.raise_dog_size_check_todo(uuid,uuid)` | [functions/database-4](functions/database-4.md#rpc0195) |
| RPC0196 | `public.reassign_deposit_payments_before_human_delete()` | [functions/database-4](functions/database-4.md#rpc0196) |
| RPC0197 | `public.reassign_legacy_booking_visit()` | [functions/database-4](functions/database-4.md#rpc0197) |
| RPC0198 | `public.recompute_legacy_booking_visit(uuid)` | [functions/database-4](functions/database-4.md#rpc0198) |
| RPC0199 | `public.reconcile_notification_log_on_meta_delivery()` | [functions/database-4](functions/database-4.md#rpc0199) |
| RPC0200 | `public.reconcile_notification_log_on_meta_failure()` | [functions/database-4](functions/database-4.md#rpc0200) |
| RPC0201 | `public.reconcile_notification_log_row_with_meta()` | [functions/database-5](functions/database-5.md#rpc0201) |
| RPC0202 | `public.reconcile_staff_collection_notice(uuid,text,text,text)` | [functions/database-5](functions/database-5.md#rpc0202) |
| RPC0203 | `public.record_booking_incident(uuid,int,text,text,uuid)` | [functions/database-5](functions/database-5.md#rpc0203) |
| RPC0204 | `public.record_booking_payment_history()` | [functions/database-5](functions/database-5.md#rpc0204) |
| RPC0205 | `public.record_customer_booking_contact(uuid,int,text,timestamptz,uuid,text)` | [functions/database-5](functions/database-5.md#rpc0205) |
| RPC0206 | `public.record_legacy_visit_opening_money(uuid,text,text,jsonb,text,uuid)` | [functions/database-5](functions/database-5.md#rpc0206) |
| RPC0207 | `public.record_square_terminal_checkout(uuid,text,text,text,int,text)` | [functions/database-5](functions/database-5.md#rpc0207) |
| RPC0208 | `public.record_visit_deposit_outcome(uuid,int,text,timestamptz,text,uuid,text)` | [functions/database-5](functions/database-5.md#rpc0208) |
| RPC0209 | `public.refresh_dog_size_check_todo(uuid)` | [functions/database-5](functions/database-5.md#rpc0209) |
| RPC0210 | `public.refund_calendar_coverage_for(timestamptz)` | [functions/database-5](functions/database-5.md#rpc0210) |
| RPC0211 | `public.refund_due_at(timestamptz)` | [functions/database-5](functions/database-5.md#rpc0211) |
| RPC0212 | `public.refund_due_at_verified(timestamptz)` | [functions/database-5](functions/database-5.md#rpc0212) |
| RPC0213 | `public.reject_customer_signup(uuid,text)` | [functions/database-5](functions/database-5.md#rpc0213) |
| RPC0214 | `public.remove_customer_trusted_contact(uuid)` | [functions/database-5](functions/database-5.md#rpc0214) |
| RPC0215 | `public.reopen_on_new_inbound()` | [functions/database-5](functions/database-5.md#rpc0215) |
| RPC0216 | `public.replace_trusted_contacts(uuid,jsonb)` | [functions/database-5](functions/database-5.md#rpc0216) |
| RPC0217 | `public.replay_whatsapp_reschedule_receipt(text,uuid)` | [functions/database-5](functions/database-5.md#rpc0217) |
| RPC0218 | `public.request_customer_credit_refund(int,uuid)` | [functions/database-5](functions/database-5.md#rpc0218) |
| RPC0219 | `public.request_customer_override_reschedule(uuid,jsonb,date,text)` | [functions/database-5](functions/database-5.md#rpc0219) |
| RPC0220 | `public.request_dog_size_check(uuid)` | [functions/database-5](functions/database-5.md#rpc0220) |
| RPC0221 | `public.reschedule_customer_booking(uuid,jsonb,date,text)` | [functions/database-5](functions/database-5.md#rpc0221) |
| RPC0222 | `public.reschedule_customer_booking_direct_unchecked(uuid,jsonb,date,text)` | [functions/database-5](functions/database-5.md#rpc0222) |
| RPC0223 | `public.reschedule_staff_booking_visit(uuid,int,date,jsonb,uuid,text)` | [functions/database-5](functions/database-5.md#rpc0223) |
| RPC0224 | `public.reschedule_whatsapp_booking_group(jsonb,date,uuid,uuid,uuid,uuid[],text,text,date,text,jsonb,jsonb)` | [functions/database-5](functions/database-5.md#rpc0224) |
| RPC0225 | `public.reset_reminder_on_reschedule()` | [functions/database-5](functions/database-5.md#rpc0225) |
| RPC0226 | `public.resolve_deposit_requirement(uuid,date,timestamptz,text)` | [functions/database-5](functions/database-5.md#rpc0226) |
| RPC0227 | `public.resolve_event_actor(text)` | [functions/database-5](functions/database-5.md#rpc0227) |
| RPC0228 | `public.resolve_visit_deposit_money(uuid,int,text,uuid,text)` | [functions/database-5](functions/database-5.md#rpc0228) |
| RPC0229 | `public.restore_booking_payment(uuid,bigint,bigint,text)` | [functions/database-5](functions/database-5.md#rpc0229) |
| RPC0230 | `public.revoke_calendar_feed_token(text)` | [functions/database-5](functions/database-5.md#rpc0230) |
| RPC0231 | `public.run_legacy_deposit_auto_release()` | [functions/database-5](functions/database-5.md#rpc0231) |
| RPC0232 | `public.salon_todos_keep_size_check_done()` | [functions/database-5](functions/database-5.md#rpc0232) |
| RPC0233 | `public.save_customer_trusted_contact(uuid,text,text,text,text)` | [functions/database-5](functions/database-5.md#rpc0233) |
| RPC0234 | `public.save_salon_holiday(uuid,int,date,date,date,bool)` | [functions/database-5](functions/database-5.md#rpc0234) |
| RPC0235 | `public.search_dogs_directory(text,text,bool,bool,text,text,int,int)` | [functions/database-5](functions/database-5.md#rpc0235) |
| RPC0236 | `public.search_humans_directory(text,bool,bool,bool,bool,bool,text,text,int,int)` | [functions/database-5](functions/database-5.md#rpc0236) |
| RPC0237 | `public.send_app_message(text,uuid)` | [functions/database-5](functions/database-5.md#rpc0237) |
| RPC0238 | `public.set_ai_whatsapp_enabled(bool)` | [functions/database-5](functions/database-5.md#rpc0238) |
| RPC0239 | `public.set_booking_completed_at()` | [functions/database-5](functions/database-5.md#rpc0239) |
| RPC0240 | `public.set_booking_creator()` | [functions/database-5](functions/database-5.md#rpc0240) |
| RPC0241 | `public.set_booking_deposit_received_at()` | [functions/database-5](functions/database-5.md#rpc0241) |
| RPC0242 | `public.set_booking_incident_waiver(uuid,int,bool,text,uuid)` | [functions/database-5](functions/database-5.md#rpc0242) |
| RPC0243 | `public.set_booking_lifecycle_timestamps()` | [functions/database-5](functions/database-5.md#rpc0243) |
| RPC0244 | `public.set_booking_paid_at()` | [functions/database-5](functions/database-5.md#rpc0244) |
| RPC0245 | `public.set_booking_snapshots()` | [functions/database-5](functions/database-5.md#rpc0245) |
| RPC0246 | `public.set_customer_booking_intake_enabled(bool,text)` | [functions/database-5](functions/database-5.md#rpc0246) |
| RPC0247 | `public.set_customer_deposit_override(uuid,text,text,uuid)` | [functions/database-5](functions/database-5.md#rpc0247) |
| RPC0248 | `public.set_customer_dog_photo(uuid,text)` | [functions/database-5](functions/database-5.md#rpc0248) |
| RPC0249 | `public.settle_booking_refund_due(uuid,timestamptz,text,uuid,text)` | [functions/database-5](functions/database-5.md#rpc0249) |
| RPC0250 | `public.settle_square_deposit_charge(uuid,text,text,int,text,text)` | [functions/database-5](functions/database-5.md#rpc0250) |
| RPC0251 | `public.settle_square_deposit_refund(uuid,text,text,text,int)` | [functions/database-6](functions/database-6.md#rpc0251) |
| RPC0252 | `public.settle_staff_collection_notice(uuid,text,text,bool)` | [functions/database-6](functions/database-6.md#rpc0252) |
| RPC0253 | `public.slots_are_hhmm(text[])` | [functions/database-6](functions/database-6.md#rpc0253) |
| RPC0254 | `public.staff_approve_emergency_notifications(uuid,uuid[])` | [functions/database-6](functions/database-6.md#rpc0254) |
| RPC0255 | `public.staff_customer_cancellation_history(uuid)` | [functions/database-6](functions/database-6.md#rpc0255) |
| RPC0256 | `public.staff_customer_no_show_history(uuid)` | [functions/database-6](functions/database-6.md#rpc0256) |
| RPC0257 | `public.staff_emergency_rebook_visit(uuid,date,jsonb,bool,text)` | [functions/database-6](functions/database-6.md#rpc0257) |
| RPC0258 | `public.staff_mark_emergency_visit_manual_assistance(uuid,text)` | [functions/database-6](functions/database-6.md#rpc0258) |
| RPC0259 | `public.staff_reenable_whatsapp_number(text,uuid[],timestamptz,text)` | [functions/database-6](functions/database-6.md#rpc0259) |
| RPC0260 | `public.staff_refund_booking_deposit(uuid,text)` | [functions/database-6](functions/database-6.md#rpc0260) |
| RPC0261 | `public.staff_reschedule_delivery(uuid,text,jsonb)` | [functions/database-6](functions/database-6.md#rpc0261) |
| RPC0262 | `public.staff_reschedule_notification(uuid,text,jsonb)` | [functions/database-6](functions/database-6.md#rpc0262) |
| RPC0263 | `public.staff_reschedule_reconciliation(text,jsonb)` | [functions/database-6](functions/database-6.md#rpc0263) |
| RPC0264 | `public.staff_resolve_emergency_visit(uuid,text,text,bool)` | [functions/database-6](functions/database-6.md#rpc0264) |
| RPC0265 | `public.staff_retry_or_reconcile_emergency_notification(uuid,text,jsonb)` | [functions/database-6](functions/database-6.md#rpc0265) |
| RPC0266 | `public.staff_waive_booking_deposit(uuid,text)` | [functions/database-6](functions/database-6.md#rpc0266) |
| RPC0267 | `public.staff_whatsapp_number_opt_out_scope(text)` | [functions/database-6](functions/database-6.md#rpc0267) |
| RPC0268 | `public.stamp_booking_deposit()` | [functions/database-6](functions/database-6.md#rpc0268) |
| RPC0269 | `public.stamp_opt_out_timestamps()` | [functions/database-6](functions/database-6.md#rpc0269) |
| RPC0270 | `public.submit_customer_signup(jsonb,jsonb)` | [functions/database-6](functions/database-6.md#rpc0270) |
| RPC0271 | `public.suggest_conversation_closures()` | [functions/database-6](functions/database-6.md#rpc0271) |
| RPC0272 | `public.supersede_drafts_on_conversation_close()` | [functions/database-6](functions/database-6.md#rpc0272) |
| RPC0273 | `public.supersede_drafts_on_new_inbound()` | [functions/database-6](functions/database-6.md#rpc0273) |
| RPC0274 | `public.sync_booking_visit_completion(uuid)` | [functions/database-6](functions/database-6.md#rpc0274) |
| RPC0275 | `public.sync_legacy_booking_visit()` | [functions/database-6](functions/database-6.md#rpc0275) |
| RPC0276 | `public.sync_visit_completion_from_child()` | [functions/database-6](functions/database-6.md#rpc0276) |
| RPC0277 | `public.sync_visit_completion_on_confirmation()` | [functions/database-6](functions/database-6.md#rpc0277) |
| RPC0278 | `public.sync_whatsapp_conversation_last_message()` | [functions/database-6](functions/database-6.md#rpc0278) |
| RPC0279 | `public.sync_whatsapp_conversation_last_outbound()` | [functions/database-6](functions/database-6.md#rpc0279) |
| RPC0280 | `public.update_booking_rules(jsonb)` | [functions/database-6](functions/database-6.md#rpc0280) |
| RPC0281 | `public.update_customer_contact_details(text,text,text,text,text,bool,text,text,text)` | [functions/database-6](functions/database-6.md#rpc0281) |
| RPC0282 | `public.update_customer_dog(uuid,text,text,text,text)` | [functions/database-6](functions/database-6.md#rpc0282) |
| RPC0283 | `public.update_modified_column()` | [functions/database-6](functions/database-6.md#rpc0283) |
| RPC0284 | `public.update_staff_booking_visit(uuid,int,jsonb,uuid,text)` | [functions/database-6](functions/database-6.md#rpc0284) |
| RPC0285 | `public.validate_booking_calendar(date,text)` | [functions/database-6](functions/database-6.md#rpc0285) |
| RPC0286 | `public.validate_booking_capacity()` | [functions/database-6](functions/database-6.md#rpc0286) |
| RPC0287 | `public.visit_actionability(uuid,text,timestamptz)` | [functions/database-6](functions/database-6.md#rpc0287) |
| RPC0288 | `public.visit_rows(uuid)` | [functions/database-6](functions/database-6.md#rpc0288) |
| RPC0289 | `public.visit_start_at(uuid)` | [functions/database-6](functions/database-6.md#rpc0289) |
| RPC0290 | `public.waive_late_cancellation(uuid,text)` | [functions/database-6](functions/database-6.md#rpc0290) |
| RPC0291 | `public.waive_visit_deposit_requirement(uuid,int,text,uuid)` | [functions/database-6](functions/database-6.md#rpc0291) |
| RPC0292 | `public.whatsapp_conversation_apply_opt_out()` | [functions/database-6](functions/database-6.md#rpc0292) |
| RPC0293 | `public.whatsapp_conversation_guard_stop()` | [functions/database-6](functions/database-6.md#rpc0293) |
| RPC0294 | `public.whatsapp_conversation_supersede_stop_acks()` | [functions/database-6](functions/database-6.md#rpc0294) |
| RPC0295 | `public.whatsapp_drafts_guard_stop_ack()` | [functions/database-6](functions/database-6.md#rpc0295) |
| RPC0296 | `public.whatsapp_meta_failure_summary(text)` | [functions/database-6](functions/database-6.md#rpc0296) |
| RPC0297 | `public.whatsapp_phone_key(text)` | [functions/database-6](functions/database-6.md#rpc0297) |
| RPC0298 | `public.whatsapp_stop_attempt_started_at()` | [functions/database-6](functions/database-6.md#rpc0298) |
| RPC0299 | `public.whatsapp_stop_marker_applied_at(text)` | [functions/database-6](functions/database-6.md#rpc0299) |
| RPC0300 | `public.withdraw_customer_booking_change_request(uuid,uuid)` | [functions/database-6](functions/database-6.md#rpc0300) |
| RPC0301 | `public.withdraw_customer_booking_visit(uuid,uuid,text)` | [functions/database-7](functions/database-7.md#rpc0301) |
| RPC0302 | `smarter_dog_private.advance_staff_booking_revision()` | [functions/database-7](functions/database-7.md#rpc0302) |
| RPC0303 | `smarter_dog_private.apply_square_deposit_outcome(uuid,text,text,date,text,timestamptz)` | [functions/database-7](functions/database-7.md#rpc0303) |
| RPC0304 | `smarter_dog_private.assert_customer_range(text,date,date)` | [functions/database-7](functions/database-7.md#rpc0304) |
| RPC0305 | `smarter_dog_private.attach_carried_square_deposit(uuid)` | [functions/database-7](functions/database-7.md#rpc0305) |
| RPC0306 | `smarter_dog_private.audit_late_cancellation()` | [functions/database-7](functions/database-7.md#rpc0306) |
| RPC0307 | `smarter_dog_private.begin_visit_command_context(uuid)` | [functions/database-7](functions/database-7.md#rpc0307) |
| RPC0308 | `smarter_dog_private.blocked_receipt(text,uuid,timestamptz,text)` | [functions/database-7](functions/database-7.md#rpc0308) |
| RPC0309 | `smarter_dog_private.booking_guide_price_pence(text,text)` | [functions/database-7](functions/database-7.md#rpc0309) |
| RPC0310 | `smarter_dog_private.booking_policy_due_at_or_before(timestamptz,timestamptz)` | [functions/database-7](functions/database-7.md#rpc0310) |
| RPC0311 | `smarter_dog_private.cancel_booking_impl(uuid,text,bool)` | [functions/database-7](functions/database-7.md#rpc0311) |
| RPC0312 | `smarter_dog_private.cancel_customer_visit_dispatch(uuid,uuid,uuid,text,text,timestamptz,text)` | [functions/database-7](functions/database-7.md#rpc0312) |
| RPC0313 | `smarter_dog_private.cancel_staff_visit_dispatch(uuid,int,uuid,text,text,text,bool,text,timestamptz,text,uuid,timestamptz)` | [functions/database-7](functions/database-7.md#rpc0313) |
| RPC0314 | `smarter_dog_private.cancellation_notice_hours()` | [functions/database-7](functions/database-7.md#rpc0314) |
| RPC0315 | `smarter_dog_private.check_cancellation_claim()` | [functions/database-7](functions/database-7.md#rpc0315) |
| RPC0316 | `smarter_dog_private.check_waitlist_join()` | [functions/database-7](functions/database-7.md#rpc0316) |
| RPC0317 | `smarter_dog_private.classify_same_day_customer_cancellation()` | [functions/database-7](functions/database-7.md#rpc0317) |
| RPC0318 | `smarter_dog_private.clear_cancellation_cause()` | [functions/database-7](functions/database-7.md#rpc0318) |
| RPC0319 | `smarter_dog_private.close_open_change_requests(uuid,uuid)` | [functions/database-7](functions/database-7.md#rpc0319) |
| RPC0320 | `smarter_dog_private.confirm_booking_visit_core(uuid,text,timestamptz,text,text,uuid,uuid[])` | [functions/database-7](functions/database-7.md#rpc0320) |
| RPC0321 | `smarter_dog_private.create_staff_visit_dispatch(jsonb,date,uuid,uuid,text,timestamptz,text,text)` | [functions/database-7](functions/database-7.md#rpc0321) |
| RPC0322 | `smarter_dog_private.create_staff_visit_v1(uuid,date,timestamptz,text,text)` | [functions/database-7](functions/database-7.md#rpc0322) |
| RPC0323 | `smarter_dog_private.customer_change_review_reason(text)` | [functions/database-7](functions/database-7.md#rpc0323) |
| RPC0324 | `smarter_dog_private.customer_quality_note(text)` | [functions/database-7](functions/database-7.md#rpc0324) |
| RPC0325 | `smarter_dog_private.destination_hash(date,jsonb)` | [functions/database-7](functions/database-7.md#rpc0325) |
| RPC0326 | `smarter_dog_private.emergency_closure_diary_fingerprint(date,date[])` | [functions/database-7](functions/database-7.md#rpc0326) |
| RPC0327 | `smarter_dog_private.emergency_rebooking_followup_todo(public.emergency_closure_visits,date,text)` | [functions/database-7](functions/database-7.md#rpc0327) |
| RPC0328 | `smarter_dog_private.emergency_rebooking_maybe_auto_release(uuid,text,uuid)` | [functions/database-7](functions/database-7.md#rpc0328) |
| RPC0329 | `smarter_dog_private.enforce_emergency_reservation()` | [functions/database-7](functions/database-7.md#rpc0329) |
| RPC0330 | `smarter_dog_private.finish_waitlist_offer()` | [functions/database-7](functions/database-7.md#rpc0330) |
| RPC0331 | `smarter_dog_private.guard_active_booking_on_closed_day()` | [functions/database-7](functions/database-7.md#rpc0331) |
| RPC0332 | `smarter_dog_private.guard_change_request_emergency_reserved()` | [functions/database-7](functions/database-7.md#rpc0332) |
| RPC0333 | `smarter_dog_private.guard_closure_rearrangement_task()` | [functions/database-7](functions/database-7.md#rpc0333) |
| RPC0334 | `smarter_dog_private.guard_day_closure_has_tasks()` | [functions/database-7](functions/database-7.md#rpc0334) |
| RPC0335 | `smarter_dog_private.guard_holiday_diary()` | [functions/database-7](functions/database-7.md#rpc0335) |
| RPC0336 | `smarter_dog_private.guard_oauth_write()` | [functions/database-7](functions/database-7.md#rpc0336) |
| RPC0337 | `smarter_dog_private.has_active_mcp_grant(text)` | [functions/database-7](functions/database-7.md#rpc0337) |
| RPC0338 | `smarter_dog_private.holiday_day_is_open(date,bool)` | [functions/database-7](functions/database-7.md#rpc0338) |
| RPC0339 | `smarter_dog_private.in_visit_command_context(uuid)` | [functions/database-7](functions/database-7.md#rpc0339) |
| RPC0340 | `smarter_dog_private.insert_staff_visit_rows(uuid,date,jsonb)` | [functions/database-7](functions/database-7.md#rpc0340) |
| RPC0341 | `smarter_dog_private.is_owner()` | [functions/database-7](functions/database-7.md#rpc0341) |
| RPC0342 | `smarter_dog_private.is_valid_booking_terms_url(text)` | [functions/database-7](functions/database-7.md#rpc0342) |
| RPC0343 | `smarter_dog_private.jwt_oauth_client_id()` | [functions/database-7](functions/database-7.md#rpc0343) |
| RPC0344 | `smarter_dog_private.merge_has_blocking_visit_children(uuid)` | [functions/database-7](functions/database-7.md#rpc0344) |
| RPC0345 | `smarter_dog_private.move_staff_booking_with_notification(uuid,uuid,int,date,text,bool)` | [functions/database-7](functions/database-7.md#rpc0345) |
| RPC0346 | `smarter_dog_private.no_show_count(uuid)` | [functions/database-7](functions/database-7.md#rpc0346) |
| RPC0347 | `smarter_dog_private.normalise_booking_terms_url(text)` | [functions/database-7](functions/database-7.md#rpc0347) |
| RPC0348 | `smarter_dog_private.owned_human_id()` | [functions/database-7](functions/database-7.md#rpc0348) |
| RPC0349 | `smarter_dog_private.payload_fingerprint(jsonb)` | [functions/database-7](functions/database-7.md#rpc0349) |
| RPC0350 | `smarter_dog_private.protect_waitlist_offer()` | [functions/database-7](functions/database-7.md#rpc0350) |
| RPC0351 | `smarter_dog_private.queue_staff_reschedule(uuid,public.bookings[],public.bookings[])` | [functions/database-8](functions/database-8.md#rpc0351) |
| RPC0352 | `smarter_dog_private.record_late_booking_change_core(uuid,text,text,timestamptz,text,text,date,jsonb,uuid)` | [functions/database-8](functions/database-8.md#rpc0352) |
| RPC0353 | `smarter_dog_private.record_late_cancellation()` | [functions/database-8](functions/database-8.md#rpc0353) |
| RPC0354 | `smarter_dog_private.record_staff_reschedule_attempt_event()` | [functions/database-8](functions/database-8.md#rpc0354) |
| RPC0355 | `smarter_dog_private.repair_legacy_active_closure_tasks()` | [functions/database-8](functions/database-8.md#rpc0355) |
| RPC0356 | `smarter_dog_private.replay_receipt(text,uuid,text)` | [functions/database-8](functions/database-8.md#rpc0356) |
| RPC0357 | `smarter_dog_private.require_staff()` | [functions/database-8](functions/database-8.md#rpc0357) |
| RPC0358 | `smarter_dog_private.reschedule_staff_visit_dispatch(uuid,int,date,jsonb,uuid,text,timestamptz,text)` | [functions/database-8](functions/database-8.md#rpc0358) |
| RPC0359 | `smarter_dog_private.square_deposit_outcome(text,text,date,text,timestamptz)` | [functions/database-8](functions/database-8.md#rpc0359) |
| RPC0360 | `smarter_dog_private.staff_reschedule_has_unresolved_predecessor(smarter_dog_private.staff_reschedule_operations,uuid)` | [functions/database-8](functions/database-8.md#rpc0360) |
| RPC0361 | `smarter_dog_private.staff_reschedule_sms_failure(smarter_dog_private.staff_reschedule_intents)` | [functions/database-8](functions/database-8.md#rpc0361) |
| RPC0362 | `smarter_dog_private.staff_visit_receipt(uuid,text,uuid,jsonb)` | [functions/database-8](functions/database-8.md#rpc0362) |
| RPC0363 | `smarter_dog_private.stamp_cancellation_event()` | [functions/database-8](functions/database-8.md#rpc0363) |
| RPC0364 | `smarter_dog_private.store_receipt(text,uuid,text,jsonb)` | [functions/database-8](functions/database-8.md#rpc0364) |
| RPC0365 | `smarter_dog_private.undo_staff_booking_move_with_notification(uuid)` | [functions/database-8](functions/database-8.md#rpc0365) |
| RPC0366 | `smarter_dog_private.update_staff_visit_dispatch(uuid,int,jsonb,uuid,text,timestamptz,text)` | [functions/database-8](functions/database-8.md#rpc0366) |
| RPC0367 | `smarter_dog_private.visit_fingerprint(uuid)` | [functions/database-8](functions/database-8.md#rpc0367) |
| RPC0368 | `smarter_dog_private.visit_receipt(uuid,text,uuid,jsonb,text)` | [functions/database-8](functions/database-8.md#rpc0368) |
| RPC0369 | `smarter_dog_private.waitlist_capacity(date)` | [functions/database-8](functions/database-8.md#rpc0369) |
| RPC0370 | `smarter_dog_private.withdraw_customer_visit_dispatch(uuid,uuid,text,timestamptz,text)` | [functions/database-8](functions/database-8.md#rpc0370) |

## SCRIPT

| ID | Name or binding | Location |
|---|---|---|
| SCRIPT0001 | `.claude/hooks/guard-supabase-apply-migration.sh` | [features/tooling](features/tooling.md#script0001) |
| SCRIPT0002 | `.claude/hooks/session-start.sh` | [features/tooling](features/tooling.md#script0002) |
| SCRIPT0003 | `.design-sync/build-css-entry.mjs` | [features/tooling](features/tooling.md#script0003) |
| SCRIPT0004 | `ci_scripts/ci_post_clone.sh` | [features/tooling](features/tooling.md#script0004) |
| SCRIPT0005 | `scripts/apply-hosted-migrations.sh` | [features/tooling](features/tooling.md#script0005) |
| SCRIPT0006 | `scripts/assert-playwright-pr-smoke-results.mjs` | [features/tooling](features/tooling.md#script0006) |
| SCRIPT0007 | `scripts/booking-mcp.ts` | [features/tooling](features/tooling.md#script0007) |
| SCRIPT0008 | `scripts/build-app-icon-svg.mjs` | [features/tooling](features/tooling.md#script0008) |
| SCRIPT0009 | `scripts/build-combined.mjs` | [features/tooling](features/tooling.md#script0009) |
| SCRIPT0010 | `scripts/build-mcp-functions.mjs` | [features/tooling](features/tooling.md#script0010) |
| SCRIPT0011 | `scripts/check-advisors.mjs` | [features/tooling](features/tooling.md#script0011) |
| SCRIPT0012 | `scripts/check-captcha-live.mjs` | [features/tooling](features/tooling.md#script0012) |
| SCRIPT0013 | `scripts/check-database-types.mjs` | [features/tooling](features/tooling.md#script0013) |
| SCRIPT0014 | `scripts/check-doc-links.mjs` | [features/tooling](features/tooling.md#script0014) |
| SCRIPT0015 | `scripts/check-duplicate-files.mjs` | [features/tooling](features/tooling.md#script0015) |
| SCRIPT0016 | `scripts/check-edge-function-auth.mjs` | [features/tooling](features/tooling.md#script0016) |
| SCRIPT0017 | `scripts/check-edge-function-types.mjs` | [features/tooling](features/tooling.md#script0017) |
| SCRIPT0018 | `scripts/check-hosted-supabase-targets.mjs` | [features/tooling](features/tooling.md#script0018) |
| SCRIPT0019 | `scripts/check-icons.mjs` | [features/tooling](features/tooling.md#script0019) |
| SCRIPT0020 | `scripts/check-import-extensions.mjs` | [features/tooling](features/tooling.md#script0020) |
| SCRIPT0021 | `scripts/check-lockfile-platform.mjs` | [features/tooling](features/tooling.md#script0021) |
| SCRIPT0022 | `scripts/check-migrations.mjs` | [features/tooling](features/tooling.md#script0022) |
| SCRIPT0023 | `scripts/check-sentry-live.mjs` | [features/tooling](features/tooling.md#script0023) |
| SCRIPT0024 | `scripts/customer-e2e/localStack.mjs` | [features/tooling](features/tooling.md#script0024) |
| SCRIPT0025 | `scripts/customer-e2e/localTarget.mjs` | [features/tooling](features/tooling.md#script0025) |
| SCRIPT0026 | `scripts/customer-e2e/localTarget.test.mjs` | [features/tooling](features/tooling.md#script0026) |
| SCRIPT0027 | `scripts/customer-e2e/prepare.mjs` | [features/tooling](features/tooling.md#script0027) |
| SCRIPT0028 | `scripts/customer-e2e/seed.mjs` | [features/tooling](features/tooling.md#script0028) |
| SCRIPT0029 | `scripts/customer-e2e/syntheticData.mjs` | [features/tooling](features/tooling.md#script0029) |
| SCRIPT0030 | `scripts/design-sync-snapshot.mjs` | [features/tooling](features/tooling.md#script0030) |
| SCRIPT0031 | `scripts/design-system-health.mjs` | [features/tooling](features/tooling.md#script0031) |
| SCRIPT0032 | `scripts/dev.mjs` | [features/tooling](features/tooling.md#script0032) |
| SCRIPT0033 | `scripts/ensure-linked-session-pooler.sh` | [features/tooling](features/tooling.md#script0033) |
| SCRIPT0034 | `scripts/generate-capacity-parity-cases.ts` | [features/tooling](features/tooling.md#script0034) |
| SCRIPT0035 | `scripts/generate-flow-keys.mjs` | [features/tooling](features/tooling.md#script0035) |
| SCRIPT0036 | `scripts/generate-launch-kit.mjs` | [features/tooling](features/tooling.md#script0036) |
| SCRIPT0037 | `scripts/generate-premium-launch-kit.mjs` | [features/tooling](features/tooling.md#script0037) |
| SCRIPT0038 | `scripts/generate-vapid-keys.mjs` | [features/tooling](features/tooling.md#script0038) |
| SCRIPT0039 | `scripts/guard-supabase-hook.sh` | [features/tooling](features/tooling.md#script0039) |
| SCRIPT0040 | `scripts/guard-supabase-migration.mjs` | [features/tooling](features/tooling.md#script0040) |
| SCRIPT0041 | `scripts/guard-supabase-pretool.mjs` | [features/tooling](features/tooling.md#script0041) |
| SCRIPT0042 | `scripts/late-cancellation/concurrency.py` | [features/tooling](features/tooling.md#script0042) |
| SCRIPT0043 | `scripts/late-cancellation/isolated-assertions.sql` | [features/tooling](features/tooling.md#script0043) |
| SCRIPT0044 | `scripts/late-cancellation/isolated-schema.sql` | [features/tooling](features/tooling.md#script0044) |
| SCRIPT0045 | `scripts/lex-migration-sql.pl` | [features/tooling](features/tooling.md#script0045) |
| SCRIPT0046 | `scripts/lib/combined-output.mjs` | [features/tooling](features/tooling.md#script0046) |
| SCRIPT0047 | `scripts/lib/load-env-local.mjs` | [features/tooling](features/tooling.md#script0047) |
| SCRIPT0048 | `scripts/lib/png-compare.mjs` | [features/tooling](features/tooling.md#script0048) |
| SCRIPT0049 | `scripts/lib/preview-guard.mjs` | [features/tooling](features/tooling.md#script0049) |
| SCRIPT0050 | `scripts/migration-ledger.mjs` | [features/tooling](features/tooling.md#script0050) |
| SCRIPT0051 | `scripts/migration-name.mjs` | [features/tooling](features/tooling.md#script0051) |
| SCRIPT0052 | `scripts/module-import-graph.mjs` | [features/tooling](features/tooling.md#script0052) |
| SCRIPT0053 | `scripts/moduleBoundaries.mjs` | [features/tooling](features/tooling.md#script0053) |
| SCRIPT0054 | `scripts/no-show-deposit-backfill.sql` | [features/tooling](features/tooling.md#script0054) |
| SCRIPT0055 | `scripts/operations/backup_freshness.py` | [features/tooling](features/tooling.md#script0055) |
| SCRIPT0056 | `scripts/operations/install-runner-package.sh` | [features/tooling](features/tooling.md#script0056) |
| SCRIPT0057 | `scripts/operations/storage_archive.py` | [features/tooling](features/tooling.md#script0057) |
| SCRIPT0058 | `scripts/operations/test_backup_freshness.py` | [features/tooling](features/tooling.md#script0058) |
| SCRIPT0059 | `scripts/operations/test_storage_archive.py` | [features/tooling](features/tooling.md#script0059) |
| SCRIPT0060 | `scripts/postgres-concurrency-driver.sh` | [features/tooling](features/tooling.md#script0060) |
| SCRIPT0061 | `scripts/prepare-db-test-project.mjs` | [features/tooling](features/tooling.md#script0061) |
| SCRIPT0062 | `scripts/production-ref-provenance.sh` | [features/tooling](features/tooling.md#script0062) |
| SCRIPT0063 | `scripts/publish-flow.mjs` | [features/tooling](features/tooling.md#script0063) |
| SCRIPT0064 | `scripts/release/automation-environment.mjs` | [features/tooling](features/tooling.md#script0064) |
| SCRIPT0065 | `scripts/release/build-helper.sh` | [features/tooling](features/tooling.md#script0065) |
| SCRIPT0066 | `scripts/release/credential-helper.swift` | [features/tooling](features/tooling.md#script0066) |
| SCRIPT0067 | `scripts/release/database.test.mjs` | [features/tooling](features/tooling.md#script0067) |
| SCRIPT0068 | `scripts/release/engine.mjs` | [features/tooling](features/tooling.md#script0068) |
| SCRIPT0069 | `scripts/release/format-migration-dispatch.mjs` | [features/tooling](features/tooling.md#script0069) |
| SCRIPT0070 | `scripts/release/local-release.mjs` | [features/tooling](features/tooling.md#script0070) |
| SCRIPT0071 | `scripts/release/manifest.mjs` | [features/tooling](features/tooling.md#script0071) |
| SCRIPT0072 | `scripts/release/merge-gate.mjs` | [features/tooling](features/tooling.md#script0072) |
| SCRIPT0073 | `scripts/release/migration-check.mjs` | [features/tooling](features/tooling.md#script0073) |
| SCRIPT0074 | `scripts/release/migration-security.test.mjs` | [features/tooling](features/tooling.md#script0074) |
| SCRIPT0075 | `scripts/release/migration-source.mjs` | [features/tooling](features/tooling.md#script0075) |
| SCRIPT0076 | `scripts/release/preflight.mjs` | [features/tooling](features/tooling.md#script0076) |
| SCRIPT0077 | `scripts/release/proposed-bootstrap.sql` | [features/tooling](features/tooling.md#script0077) |
| SCRIPT0078 | `scripts/release/release.test.mjs` | [features/tooling](features/tooling.md#script0078) |
| SCRIPT0079 | `scripts/release/source.test.mjs` | [features/tooling](features/tooling.md#script0079) |
| SCRIPT0080 | `scripts/render-icons.mjs` | [features/tooling](features/tooling.md#script0080) |
| SCRIPT0081 | `scripts/run-hosted-pgtap.sh` | [features/tooling](features/tooling.md#script0081) |
| SCRIPT0082 | `scripts/seed-first-owner.mjs` | [features/tooling](features/tooling.md#script0082) |
| SCRIPT0083 | `scripts/send-flow.mjs` | [features/tooling](features/tooling.md#script0083) |
| SCRIPT0084 | `scripts/square-terminal-sandbox.mjs` | [features/tooling](features/tooling.md#script0084) |
| SCRIPT0085 | `scripts/test-flow-endpoint.mjs` | [features/tooling](features/tooling.md#script0085) |
| SCRIPT0086 | `scripts/verify-cancellation-concurrency.sh` | [features/tooling](features/tooling.md#script0086) |
| SCRIPT0087 | `scripts/verify-capacity-concurrency.sh` | [features/tooling](features/tooling.md#script0087) |
| SCRIPT0088 | `scripts/verify-db-concurrency.sh` | [features/tooling](features/tooling.md#script0088) |
| SCRIPT0089 | `scripts/verify-emergency-rebooking-concurrency.py` | [features/tooling](features/tooling.md#script0089) |
| SCRIPT0090 | `scripts/verify-emergency-rebooking-concurrency.sh` | [features/tooling](features/tooling.md#script0090) |
| SCRIPT0091 | `scripts/verify-holiday-concurrency.py` | [features/tooling](features/tooling.md#script0091) |
| SCRIPT0092 | `scripts/verify-holiday-concurrency.sh` | [features/tooling](features/tooling.md#script0092) |
| SCRIPT0093 | `scripts/verify-mcp-concurrency.sh` | [features/tooling](features/tooling.md#script0093) |
| SCRIPT0094 | `scripts/verify-square-terminal-concurrency.sh` | [features/tooling](features/tooling.md#script0094) |
| SCRIPT0095 | `scripts/verify-trusted-contacts-concurrency.py` | [features/tooling](features/tooling.md#script0095) |
| SCRIPT0096 | `scripts/verify-trusted-contacts-concurrency.sh` | [features/tooling](features/tooling.md#script0096) |
| SCRIPT0097 | `scripts/verify-waitlist-concurrency.sh` | [features/tooling](features/tooling.md#script0097) |
| SCRIPT0098 | `scripts/verify-whatsapp-memory-concurrency.sh` | [features/tooling](features/tooling.md#script0098) |
| SCRIPT0099 | `scripts/verify-whatsapp-reschedule-concurrency.sh` | [features/tooling](features/tooling.md#script0099) |
| SCRIPT0100 | `scripts/whatsapp-eval/capture.ts` | [features/tooling](features/tooling.md#script0100) |
| SCRIPT0101 | `scripts/whatsapp-eval/compare.mjs` | [features/tooling](features/tooling.md#script0101) |
| SCRIPT0102 | `scripts/whatsapp-eval/compare.test.mjs` | [features/tooling](features/tooling.md#script0102) |
| SCRIPT0103 | `scripts/whatsapp-eval/prepare-recovery.mjs` | [features/tooling](features/tooling.md#script0103) |
| SCRIPT0104 | `website/scripts/assert-no-source-maps.mjs` | [features/tooling](features/tooling.md#script0104) |
| SCRIPT0105 | `website/scripts/assert-no-source-maps.test.js` | [features/tooling](features/tooling.md#script0105) |
| SCRIPT0106 | `website/scripts/convert-to-webp.js` | [features/tooling](features/tooling.md#script0106) |
| SCRIPT0107 | `website/scripts/prerender.mjs` | [features/tooling](features/tooling.md#script0107) |

## SETTING

| ID | Name or binding | Location |
|---|---|---|
| SETTING0001 | `account` | [features/staff](features/staff.md#setting0001) |
| SETTING0002 | `ai-messaging` | [features/staff](features/staff.md#setting0002) |
| SETTING0003 | `booking-rules` | [features/staff](features/staff.md#setting0003) |
| SETTING0004 | `business` | [features/staff](features/staff.md#setting0004) |
| SETTING0005 | `calendar` | [features/staff](features/staff.md#setting0005) |
| SETTING0006 | `capacity` | [features/staff](features/staff.md#setting0006) |
| SETTING0007 | `customer-portal` | [features/staff](features/staff.md#setting0007) |
| SETTING0008 | `holidays` | [features/staff](features/staff.md#setting0008) |
| SETTING0009 | `hours` | [features/staff](features/staff.md#setting0009) |
| SETTING0010 | `notifications` | [features/staff](features/staff.md#setting0010) |
| SETTING0011 | `pricing` | [features/staff](features/staff.md#setting0011) |
| SETTING0012 | `team` | [features/staff](features/staff.md#setting0012) |

## SHARED

| ID | Name or binding | Location |
|---|---|---|
| SHARED0001 | `agentContext` | [functions/shared](functions/shared.md#shared0001) |
| SHARED0002 | `agentDogMemory` | [functions/shared](functions/shared.md#shared0002) |
| SHARED0003 | `agentHelpers` | [functions/shared](functions/shared.md#shared0003) |
| SHARED0004 | `agentRisk` | [functions/shared](functions/shared.md#shared0004) |
| SHARED0005 | `agentStateConcurrency` | [functions/shared](functions/shared.md#shared0005) |
| SHARED0006 | `aiCreditAlert` | [functions/shared](functions/shared.md#shared0006) |
| SHARED0007 | `aiMessagingGate` | [functions/shared](functions/shared.md#shared0007) |
| SHARED0008 | `apns` | [functions/shared](functions/shared.md#shared0008) |
| SHARED0009 | `apnsChannel` | [functions/shared](functions/shared.md#shared0009) |
| SHARED0010 | `authManifest` | [functions/shared](functions/shared.md#shared0010) |
| SHARED0011 | `awaitingReply` | [functions/shared](functions/shared.md#shared0011) |
| SHARED0012 | `bookingEntry` | [functions/shared](functions/shared.md#shared0012) |
| SHARED0013 | `broadcast` | [functions/shared](functions/shared.md#shared0013) |
| SHARED0014 | `calendar-auth` | [functions/shared](functions/shared.md#shared0014) |
| SHARED0015 | `cancelReasons` | [functions/shared](functions/shared.md#shared0015) |
| SHARED0016 | `capacity` | [functions/shared](functions/shared.md#shared0016) |
| SHARED0017 | `captureFault` | [functions/shared](functions/shared.md#shared0017) |
| SHARED0018 | `channelPolicy` | [functions/shared](functions/shared.md#shared0018) |
| SHARED0019 | `closedDay` | [functions/shared](functions/shared.md#shared0019) |
| SHARED0020 | `collectionFallback` | [functions/shared](functions/shared.md#shared0020) |
| SHARED0021 | `confirmButtons` | [functions/shared](functions/shared.md#shared0021) |
| SHARED0022 | `cors` | [functions/shared](functions/shared.md#shared0022) |
| SHARED0023 | `customerName` | [functions/shared](functions/shared.md#shared0023) |
| SHARED0024 | `deliveryStatus` | [functions/shared](functions/shared.md#shared0024) |
| SHARED0025 | `denialCopy` | [functions/shared](functions/shared.md#shared0025) |
| SHARED0026 | `deviceTokens` | [functions/shared](functions/shared.md#shared0026) |
| SHARED0027 | `email` | [functions/shared](functions/shared.md#shared0027) |
| SHARED0028 | `emailHtml` | [functions/shared](functions/shared.md#shared0028) |
| SHARED0029 | `emergencyRebookingDelivery` | [functions/shared](functions/shared.md#shared0029) |
| SHARED0030 | `flowBooking` | [functions/shared](functions/shared.md#shared0030) |
| SHARED0031 | `flowCrypto` | [functions/shared](functions/shared.md#shared0031) |
| SHARED0032 | `flowMessage` | [functions/shared](functions/shared.md#shared0032) |
| SHARED0033 | `format` | [functions/shared](functions/shared.md#shared0033) |
| SHARED0034 | `http` | [functions/shared](functions/shared.md#shared0034) |
| SHARED0035 | `ics-generator` | [functions/shared](functions/shared.md#shared0035) |
| SHARED0036 | `inboundMessage` | [functions/shared](functions/shared.md#shared0036) |
| SHARED0037 | `internalInvoker` | [functions/shared](functions/shared.md#shared0037) |
| SHARED0038 | `log` | [functions/shared](functions/shared.md#shared0038) |
| SHARED0039 | `manageBooking` | [functions/shared](functions/shared.md#shared0039) |
| SHARED0040 | `optOut` | [functions/shared](functions/shared.md#shared0040) |
| SHARED0041 | `pipelineHealth` | [functions/shared](functions/shared.md#shared0041) |
| SHARED0042 | `recipients` | [functions/shared](functions/shared.md#shared0042) |
| SHARED0043 | `reminderConfirmation` | [functions/shared](functions/shared.md#shared0043) |
| SHARED0044 | `reminderPush` | [functions/shared](functions/shared.md#shared0044) |
| SHARED0045 | `salonConstants` | [functions/shared](functions/shared.md#shared0045) |
| SHARED0046 | `sendIdentity` | [functions/shared](functions/shared.md#shared0046) |
| SHARED0047 | `sendOutcome` | [functions/shared](functions/shared.md#shared0047) |
| SHARED0048 | `slackAlertThresholds` | [functions/shared](functions/shared.md#shared0048) |
| SHARED0049 | `slackAlertWindow` | [functions/shared](functions/shared.md#shared0049) |
| SHARED0050 | `slackMessage` | [functions/shared](functions/shared.md#shared0050) |
| SHARED0051 | `smsDelivery` | [functions/shared](functions/shared.md#shared0051) |
| SHARED0052 | `smsStop` | [functions/shared](functions/shared.md#shared0052) |
| SHARED0053 | `squareClient` | [functions/shared](functions/shared.md#shared0053) |
| SHARED0054 | `squareDepositRefund` | [functions/shared](functions/shared.md#shared0054) |
| SHARED0055 | `squareSignature` | [functions/shared](functions/shared.md#shared0055) |
| SHARED0056 | `squareTerminal` | [functions/shared](functions/shared.md#shared0056) |
| SHARED0057 | `staffCollectionClaim` | [functions/shared](functions/shared.md#shared0057) |
| SHARED0058 | `staffFollowUp` | [functions/shared](functions/shared.md#shared0058) |
| SHARED0059 | `staffPush` | [functions/shared](functions/shared.md#shared0059) |
| SHARED0060 | `statefulDb` | [functions/shared](functions/shared.md#shared0060) |
| SHARED0061 | `templates` | [functions/shared](functions/shared.md#shared0061) |
| SHARED0062 | `twilio` | [functions/shared](functions/shared.md#shared0062) |
| SHARED0063 | `twilioDelivery` | [functions/shared](functions/shared.md#shared0063) |
| SHARED0064 | `twilioSignature` | [functions/shared](functions/shared.md#shared0064) |
| SHARED0065 | `webhook-auth` | [functions/shared](functions/shared.md#shared0065) |
| SHARED0066 | `webpush` | [functions/shared](functions/shared.md#shared0066) |
| SHARED0067 | `webpush.proof` | [functions/shared](functions/shared.md#shared0067) |
| SHARED0068 | `whatsappMedia` | [functions/shared](functions/shared.md#shared0068) |

## SWIFT

| ID | Name or binding | Location |
|---|---|---|
| SWIFT0001 | `AppBookingSwitch` | [features/iphone-clients](features/iphone-clients.md#swift0001) |
| SWIFT0002 | `AppBookingSwitchClient` | [features/iphone-clients](features/iphone-clients.md#swift0002) |
| SWIFT0003 | `AppPushDelegate` | [features/iphone-clients](features/iphone-clients.md#swift0003) |
| SWIFT0004 | `AuthModels` | [features/iphone-clients](features/iphone-clients.md#swift0004) |
| SWIFT0005 | `AuthService` | [features/iphone-clients](features/iphone-clients.md#swift0005) |
| SWIFT0006 | `BookingAvailability` | [features/iphone-clients](features/iphone-clients.md#swift0006) |
| SWIFT0007 | `BookingCancel` | [features/iphone-clients](features/iphone-clients.md#swift0007) |
| SWIFT0008 | `BookingConfirm` | [features/iphone-clients](features/iphone-clients.md#swift0008) |
| SWIFT0009 | `BookingFlowModel` | [features/iphone-clients](features/iphone-clients.md#swift0009) |
| SWIFT0010 | `BookingFlowView` | [features/iphone-clients](features/iphone-clients.md#swift0010) |
| SWIFT0011 | `BookingModels` | [features/iphone-clients](features/iphone-clients.md#swift0011) |
| SWIFT0012 | `BookingReminder` | [features/iphone-clients](features/iphone-clients.md#swift0012) |
| SWIFT0013 | `BookingServices` | [features/iphone-clients](features/iphone-clients.md#swift0013) |
| SWIFT0014 | `BookingTimes` | [features/iphone-clients](features/iphone-clients.md#swift0014) |
| SWIFT0015 | `BookingWizard` | [features/iphone-clients](features/iphone-clients.md#swift0015) |
| SWIFT0016 | `CancelFlowModel` | [features/iphone-clients](features/iphone-clients.md#swift0016) |
| SWIFT0017 | `CapacityEngine` | [features/iphone-clients](features/iphone-clients.md#swift0017) |
| SWIFT0018 | `CardTokenProvider` | [features/iphone-clients](features/iphone-clients.md#swift0018) |
| SWIFT0019 | `CustomerPush` | [features/iphone-clients](features/iphone-clients.md#swift0019) |
| SWIFT0020 | `CustomerPushCoordinator` | [features/iphone-clients](features/iphone-clients.md#swift0020) |
| SWIFT0021 | `DepositChargeClient` | [features/iphone-clients](features/iphone-clients.md#swift0021) |
| SWIFT0022 | `DogPhotoClient` | [features/iphone-clients](features/iphone-clients.md#swift0022) |
| SWIFT0023 | `DogsModels` | [features/iphone-clients](features/iphone-clients.md#swift0023) |
| SWIFT0024 | `HomeModels` | [features/iphone-clients](features/iphone-clients.md#swift0024) |
| SWIFT0025 | `LiveBookingDebug` | [features/iphone-clients](features/iphone-clients.md#swift0025) |
| SWIFT0026 | `MessengerClient` | [features/iphone-clients](features/iphone-clients.md#swift0026) |
| SWIFT0027 | `PreviewBookingClient` | [features/iphone-clients](features/iphone-clients.md#swift0027) |
| SWIFT0028 | `RescheduleFlow` | [features/iphone-clients](features/iphone-clients.md#swift0028) |
| SWIFT0029 | `SalonBookingDataClient` | [features/iphone-clients](features/iphone-clients.md#swift0029) |
| SWIFT0030 | `SalonCancelClient` | [features/iphone-clients](features/iphone-clients.md#swift0030) |
| SWIFT0031 | `SalonClient` | [features/iphone-clients](features/iphone-clients.md#swift0031) |
| SWIFT0032 | `SalonDogsClient` | [features/iphone-clients](features/iphone-clients.md#swift0032) |
| SWIFT0033 | `SalonHomeClient` | [features/iphone-clients](features/iphone-clients.md#swift0033) |
| SWIFT0034 | `SalonMessengerClient` | [features/iphone-clients](features/iphone-clients.md#swift0034) |
| SWIFT0035 | `SalonSessionClient` | [features/iphone-clients](features/iphone-clients.md#swift0035) |
| SWIFT0036 | `SampleBookingClient` | [features/iphone-clients](features/iphone-clients.md#swift0036) |
| SWIFT0037 | `SampleCancellationClient` | [features/iphone-clients](features/iphone-clients.md#swift0037) |
| SWIFT0038 | `SampleGroupBookingClient` | [features/iphone-clients](features/iphone-clients.md#swift0038) |
| SWIFT0039 | `SampleHomeClient` | [features/iphone-clients](features/iphone-clients.md#swift0039) |
| SWIFT0040 | `SampleStaffDayClient` | [features/iphone-clients](features/iphone-clients.md#swift0040) |
| SWIFT0041 | `SandboxCardTokenProvider` | [features/iphone-clients](features/iphone-clients.md#swift0041) |
| SWIFT0042 | `SessionClient` | [features/iphone-clients](features/iphone-clients.md#swift0042) |
| SWIFT0043 | `StaffDayClient` | [features/iphone-clients](features/iphone-clients.md#swift0043) |
| SWIFT0044 | `StaffDayModels` | [features/iphone-clients](features/iphone-clients.md#swift0044) |
| SWIFT0045 | `StaffDiaryClient` | [features/iphone-clients](features/iphone-clients.md#swift0045) |
| SWIFT0046 | `StaffDiaryModel` | [features/iphone-clients](features/iphone-clients.md#swift0046) |
| SWIFT0047 | `StaffPush` | [features/iphone-clients](features/iphone-clients.md#swift0047) |
| SWIFT0048 | `StaffPushCoordinator` | [features/iphone-clients](features/iphone-clients.md#swift0048) |
| SWIFT0049 | `StaffPushRegistrationClient` | [features/iphone-clients](features/iphone-clients.md#swift0049) |
| SWIFT0050 | `StaffTerminal` | [features/iphone-clients](features/iphone-clients.md#swift0050) |
| SWIFT0051 | `StaffTerminalClient` | [features/iphone-clients](features/iphone-clients.md#swift0051) |
| SWIFT0052 | `StaffTodayModel` | [features/iphone-clients](features/iphone-clients.md#swift0052) |
| SWIFT0053 | `SupabaseBookingClient` | [features/iphone-clients](features/iphone-clients.md#swift0053) |
| SWIFT0054 | `SupabaseConfig` | [features/iphone-clients](features/iphone-clients.md#swift0054) |
| SWIFT0055 | `SupabaseDepositClient` | [features/iphone-clients](features/iphone-clients.md#swift0055) |
| SWIFT0056 | `SupabaseDogsClient` | [features/iphone-clients](features/iphone-clients.md#swift0056) |
| SWIFT0057 | `SupabaseHomeClient` | [features/iphone-clients](features/iphone-clients.md#swift0057) |
| SWIFT0058 | `SupabaseMessengerClient` | [features/iphone-clients](features/iphone-clients.md#swift0058) |
| SWIFT0059 | `SupabasePushClient` | [features/iphone-clients](features/iphone-clients.md#swift0059) |
| SWIFT0060 | `SupabaseSessionClient` | [features/iphone-clients](features/iphone-clients.md#swift0060) |
| SWIFT0061 | `SupabaseStaffDayClient` | [features/iphone-clients](features/iphone-clients.md#swift0061) |
| SWIFT0062 | `SupabaseStaffDiaryClient` | [features/iphone-clients](features/iphone-clients.md#swift0062) |
| SWIFT0063 | `SupabaseTerminalClient` | [features/iphone-clients](features/iphone-clients.md#swift0063) |

## SWIFTUI

| ID | Name or binding | Location |
|---|---|---|
| SWIFTUI0001 | `AccountErrorView` | [features/iphone-views](features/iphone-views.md#swiftui0001) |
| SWIFTUI0002 | `AccountView` | [features/iphone-views](features/iphone-views.md#swiftui0002) |
| SWIFTUI0003 | `ActionPane` | [features/iphone-views](features/iphone-views.md#swiftui0003) |
| SWIFTUI0004 | `AdaptivePair` | [features/iphone-views](features/iphone-views.md#swiftui0004) |
| SWIFTUI0005 | `AdaptiveScreen` | [features/iphone-views](features/iphone-views.md#swiftui0005) |
| SWIFTUI0006 | `AddToCalendarLink` | [features/iphone-views](features/iphone-views.md#swiftui0006) |
| SWIFTUI0007 | `AsyncDogPhoto` | [features/iphone-views](features/iphone-views.md#swiftui0007) |
| SWIFTUI0008 | `BookGroomView` | [features/iphone-views](features/iphone-views.md#swiftui0008) |
| SWIFTUI0009 | `BookedView` | [features/iphone-views](features/iphone-views.md#swiftui0009) |
| SWIFTUI0010 | `BookingFlowView` | [features/iphone-views](features/iphone-views.md#swiftui0010) |
| SWIFTUI0011 | `BrandLogo` | [features/iphone-views](features/iphone-views.md#swiftui0011) |
| SWIFTUI0012 | `BrandStripe` | [features/iphone-views](features/iphone-views.md#swiftui0012) |
| SWIFTUI0013 | `CalendarAddSheet` | [features/iphone-views](features/iphone-views.md#swiftui0013) |
| SWIFTUI0014 | `CancelSheet` | [features/iphone-views](features/iphone-views.md#swiftui0014) |
| SWIFTUI0015 | `ChatBubble` | [features/iphone-views](features/iphone-views.md#swiftui0015) |
| SWIFTUI0016 | `ConnectedRootView` | [features/iphone-views](features/iphone-views.md#swiftui0016) |
| SWIFTUI0017 | `CustomerHomeLoader` | [features/iphone-views](features/iphone-views.md#swiftui0017) |
| SWIFTUI0018 | `CustomerHomeScreen` | [features/iphone-views](features/iphone-views.md#swiftui0018) |
| SWIFTUI0019 | `CustomerHomeView` | [features/iphone-views](features/iphone-views.md#swiftui0019) |
| SWIFTUI0020 | `CustomerShell` | [features/iphone-views](features/iphone-views.md#swiftui0020) |
| SWIFTUI0021 | `DateChoiceRow` | [features/iphone-views](features/iphone-views.md#swiftui0021) |
| SWIFTUI0022 | `DateTile` | [features/iphone-views](features/iphone-views.md#swiftui0022) |
| SWIFTUI0023 | `DebugBookingsList` | [features/iphone-views](features/iphone-views.md#swiftui0023) |
| SWIFTUI0024 | `DepositPaymentView` | [features/iphone-views](features/iphone-views.md#swiftui0024) |
| SWIFTUI0025 | `DogChip` | [features/iphone-views](features/iphone-views.md#swiftui0025) |
| SWIFTUI0026 | `DogChoiceRow` | [features/iphone-views](features/iphone-views.md#swiftui0026) |
| SWIFTUI0027 | `DogEditorSheet` | [features/iphone-views](features/iphone-views.md#swiftui0027) |
| SWIFTUI0028 | `DogListRow` | [features/iphone-views](features/iphone-views.md#swiftui0028) |
| SWIFTUI0029 | `DogPhotoView` | [features/iphone-views](features/iphone-views.md#swiftui0029) |
| SWIFTUI0030 | `DogProfileView` | [features/iphone-views](features/iphone-views.md#swiftui0030) |
| SWIFTUI0031 | `DogRowView` | [features/iphone-views](features/iphone-views.md#swiftui0031) |
| SWIFTUI0032 | `DogWordmark` | [features/iphone-views](features/iphone-views.md#swiftui0032) |
| SWIFTUI0033 | `DogsView` | [features/iphone-views](features/iphone-views.md#swiftui0033) |
| SWIFTUI0034 | `ErrorNote` | [features/iphone-views](features/iphone-views.md#swiftui0034) |
| SWIFTUI0035 | `FlyerStripe` | [features/iphone-views](features/iphone-views.md#swiftui0035) |
| SWIFTUI0036 | `GroomCard` | [features/iphone-views](features/iphone-views.md#swiftui0036) |
| SWIFTUI0037 | `HandwrittenLine` | [features/iphone-views](features/iphone-views.md#swiftui0037) |
| SWIFTUI0038 | `HatchedFill` | [features/iphone-views](features/iphone-views.md#swiftui0038) |
| SWIFTUI0039 | `HeroTitle` | [features/iphone-views](features/iphone-views.md#swiftui0039) |
| SWIFTUI0040 | `HighlightedWord` | [features/iphone-views](features/iphone-views.md#swiftui0040) |
| SWIFTUI0041 | `Highlighter` | [features/iphone-views](features/iphone-views.md#swiftui0041) |
| SWIFTUI0042 | `IconCircle` | [features/iphone-views](features/iphone-views.md#swiftui0042) |
| SWIFTUI0043 | `LastMinuteRow` | [features/iphone-views](features/iphone-views.md#swiftui0043) |
| SWIFTUI0044 | `LiveBookingDebugView` | [features/iphone-views](features/iphone-views.md#swiftui0044) |
| SWIFTUI0045 | `LiveStaffTodayDebugView` | [features/iphone-views](features/iphone-views.md#swiftui0045) |
| SWIFTUI0046 | `MascotBadge` | [features/iphone-views](features/iphone-views.md#swiftui0046) |
| SWIFTUI0047 | `MascotCircle` | [features/iphone-views](features/iphone-views.md#swiftui0047) |
| SWIFTUI0048 | `MasterDetailPair` | [features/iphone-views](features/iphone-views.md#swiftui0048) |
| SWIFTUI0049 | `MessageScreen` | [features/iphone-views](features/iphone-views.md#swiftui0049) |
| SWIFTUI0050 | `MessagesView` | [features/iphone-views](features/iphone-views.md#swiftui0050) |
| SWIFTUI0051 | `NeedsConfigurationView` | [features/iphone-views](features/iphone-views.md#swiftui0051) |
| SWIFTUI0052 | `NoteRow` | [features/iphone-views](features/iphone-views.md#swiftui0052) |
| SWIFTUI0053 | `PageTitle` | [features/iphone-views](features/iphone-views.md#swiftui0053) |
| SWIFTUI0054 | `PaperScreen` | [features/iphone-views](features/iphone-views.md#swiftui0054) |
| SWIFTUI0055 | `PendingApprovalView` | [features/iphone-views](features/iphone-views.md#swiftui0055) |
| SWIFTUI0056 | `PrimaryButton` | [features/iphone-views](features/iphone-views.md#swiftui0056) |
| SWIFTUI0057 | `ReadingScroll` | [features/iphone-views](features/iphone-views.md#swiftui0057) |
| SWIFTUI0058 | `RootView` | [features/iphone-views](features/iphone-views.md#swiftui0058) |
| SWIFTUI0059 | `SampleCancellationView` | [features/iphone-views](features/iphone-views.md#swiftui0059) |
| SWIFTUI0060 | `ScreenPairReader` | [features/iphone-views](features/iphone-views.md#swiftui0060) |
| SWIFTUI0061 | `SectionLabel` | [features/iphone-views](features/iphone-views.md#swiftui0061) |
| SWIFTUI0062 | `SecurityCheckView` | [features/iphone-views](features/iphone-views.md#swiftui0062) |
| SWIFTUI0063 | `SelectionTick` | [features/iphone-views](features/iphone-views.md#swiftui0063) |
| SWIFTUI0064 | `ServiceChoiceRow` | [features/iphone-views](features/iphone-views.md#swiftui0064) |
| SWIFTUI0065 | `ServiceTile` | [features/iphone-views](features/iphone-views.md#swiftui0065) |
| SWIFTUI0066 | `SignInView` | [features/iphone-views](features/iphone-views.md#swiftui0066) |
| SWIFTUI0067 | `SizeChip` | [features/iphone-views](features/iphone-views.md#swiftui0067) |
| SWIFTUI0068 | `SmarterDogApp` | [features/iphone-views](features/iphone-views.md#swiftui0068) |
| SWIFTUI0069 | `StaffBannerView` | [features/iphone-views](features/iphone-views.md#swiftui0069) |
| SWIFTUI0070 | `StaffBrandBar` | [features/iphone-views](features/iphone-views.md#swiftui0070) |
| SWIFTUI0071 | `StaffCalendarSheet` | [features/iphone-views](features/iphone-views.md#swiftui0071) |
| SWIFTUI0072 | `StaffCheckoutAmountEditor` | [features/iphone-views](features/iphone-views.md#swiftui0072) |
| SWIFTUI0073 | `StaffCollectedDetail` | [features/iphone-views](features/iphone-views.md#swiftui0073) |
| SWIFTUI0074 | `StaffCollectedRowView` | [features/iphone-views](features/iphone-views.md#swiftui0074) |
| SWIFTUI0075 | `StaffCollectionNoticeSheet` | [features/iphone-views](features/iphone-views.md#swiftui0075) |
| SWIFTUI0076 | `StaffDayRowView` | [features/iphone-views](features/iphone-views.md#swiftui0076) |
| SWIFTUI0077 | `StaffDaySummaryPane` | [features/iphone-views](features/iphone-views.md#swiftui0077) |
| SWIFTUI0078 | `StaffDiaryCard` | [features/iphone-views](features/iphone-views.md#swiftui0078) |
| SWIFTUI0079 | `StaffDiarySummaryPane` | [features/iphone-views](features/iphone-views.md#swiftui0079) |
| SWIFTUI0080 | `StaffDiaryView` | [features/iphone-views](features/iphone-views.md#swiftui0080) |
| SWIFTUI0081 | `StaffDismissAttempt` | [features/iphone-views](features/iphone-views.md#swiftui0081) |
| SWIFTUI0082 | `StaffListDivider` | [features/iphone-views](features/iphone-views.md#swiftui0082) |
| SWIFTUI0083 | `StaffListSection` | [features/iphone-views](features/iphone-views.md#swiftui0083) |
| SWIFTUI0084 | `StaffMoreView` | [features/iphone-views](features/iphone-views.md#swiftui0084) |
| SWIFTUI0085 | `StaffRootView` | [features/iphone-views](features/iphone-views.md#swiftui0085) |
| SWIFTUI0086 | `StaffRowCircle` | [features/iphone-views](features/iphone-views.md#swiftui0086) |
| SWIFTUI0087 | `StaffRowDetail` | [features/iphone-views](features/iphone-views.md#swiftui0087) |
| SWIFTUI0088 | `StaffSheetCloseButton` | [features/iphone-views](features/iphone-views.md#swiftui0088) |
| SWIFTUI0089 | `StaffStatusPill` | [features/iphone-views](features/iphone-views.md#swiftui0089) |
| SWIFTUI0090 | `StaffSummaryCard` | [features/iphone-views](features/iphone-views.md#swiftui0090) |
| SWIFTUI0091 | `StaffTerminalPanel` | [features/iphone-views](features/iphone-views.md#swiftui0091) |
| SWIFTUI0092 | `StaffTodayRowView` | [features/iphone-views](features/iphone-views.md#swiftui0092) |
| SWIFTUI0093 | `StaffTodayView` | [features/iphone-views](features/iphone-views.md#swiftui0093) |
| SWIFTUI0094 | `StaffWebsiteLink` | [features/iphone-views](features/iphone-views.md#swiftui0094) |
| SWIFTUI0095 | `StatusPill` | [features/iphone-views](features/iphone-views.md#swiftui0095) |
| SWIFTUI0096 | `StatusScreen` | [features/iphone-views](features/iphone-views.md#swiftui0096) |
| SWIFTUI0097 | `StepDots` | [features/iphone-views](features/iphone-views.md#swiftui0097) |
| SWIFTUI0098 | `StepTitle` | [features/iphone-views](features/iphone-views.md#swiftui0098) |
| SWIFTUI0099 | `SummaryRow` | [features/iphone-views](features/iphone-views.md#swiftui0099) |
| SWIFTUI0100 | `SwashUnderline` | [features/iphone-views](features/iphone-views.md#swiftui0100) |
| SWIFTUI0101 | `TapedPolaroid` | [features/iphone-views](features/iphone-views.md#swiftui0101) |
| SWIFTUI0102 | `TextLink` | [features/iphone-views](features/iphone-views.md#swiftui0102) |
| SWIFTUI0103 | `TimeCapsule` | [features/iphone-views](features/iphone-views.md#swiftui0103) |
| SWIFTUI0104 | `TimeChoiceRow` | [features/iphone-views](features/iphone-views.md#swiftui0104) |
| SWIFTUI0105 | `TurnstileWebView` | [features/iphone-views](features/iphone-views.md#swiftui0105) |
| SWIFTUI0106 | `UpcomingGroomsSection` | [features/iphone-views](features/iphone-views.md#swiftui0106) |
| SWIFTUI0107 | `UpperPaneReader` | [features/iphone-views](features/iphone-views.md#swiftui0107) |
| SWIFTUI0108 | `V2Field` | [features/iphone-views](features/iphone-views.md#swiftui0108) |
| SWIFTUI0109 | `V2IconButton` | [features/iphone-views](features/iphone-views.md#swiftui0109) |
| SWIFTUI0110 | `V2Label` | [features/iphone-views](features/iphone-views.md#swiftui0110) |
| SWIFTUI0111 | `V2PrimaryButton` | [features/iphone-views](features/iphone-views.md#swiftui0111) |
| SWIFTUI0112 | `V2SizeChip` | [features/iphone-views](features/iphone-views.md#swiftui0112) |
| SWIFTUI0113 | `V2TextLink` | [features/iphone-views](features/iphone-views.md#swiftui0113) |
| SWIFTUI0114 | `WordmarkAccent` | [features/iphone-views](features/iphone-views.md#swiftui0114) |

## SWITCH

| ID | Name or binding | Location |
|---|---|---|
| SWITCH0001 | `public.ai_whatsapp_settings.enabled` | [configuration](configuration.md#switch0001) |
| SWITCH0002 | `public.ai_whatsapp_settings.singleton` | [configuration](configuration.md#switch0002) |
| SWITCH0003 | `public.app_booking_access.mode` | [configuration](configuration.md#switch0003) |
| SWITCH0004 | `public.app_booking_access.singleton` | [configuration](configuration.md#switch0004) |
| SWITCH0005 | `public.app_booking_testers.human_id` | [configuration](configuration.md#switch0005) |
| SWITCH0006 | `public.booking_capacity_audit.is_staff` | [configuration](configuration.md#switch0006) |
| SWITCH0007 | `public.booking_capacity_audit.staff_capacity_override` | [configuration](configuration.md#switch0007) |
| SWITCH0008 | `public.booking_capacity_audit.v_enforce` | [configuration](configuration.md#switch0008) |
| SWITCH0009 | `public.booking_capacity_audit.v_override` | [configuration](configuration.md#switch0009) |
| SWITCH0010 | `public.booking_denials.alternative_shown` | [configuration](configuration.md#switch0010) |
| SWITCH0011 | `public.booking_denials.alternative_taken` | [configuration](configuration.md#switch0011) |
| SWITCH0012 | `public.booking_policy_settings.allow_customer_cancellations` | [configuration](configuration.md#switch0012) |
| SWITCH0013 | `public.booking_policy_settings.allow_customer_rescheduling` | [configuration](configuration.md#switch0013) |
| SWITCH0014 | `public.booking_policy_settings.allow_repeat_booking` | [configuration](configuration.md#switch0014) |
| SWITCH0015 | `public.booking_policy_settings.auto_confirm` | [configuration](configuration.md#switch0015) |
| SWITCH0016 | `public.booking_policy_settings.customer_intake_enabled` | [configuration](configuration.md#switch0016) |
| SWITCH0017 | `public.booking_policy_settings.show_customer_history` | [configuration](configuration.md#switch0017) |
| SWITCH0018 | `public.booking_policy_settings.singleton` | [configuration](configuration.md#switch0018) |
| SWITCH0019 | `public.booking_visits.is_last_minute` | [configuration](configuration.md#switch0019) |
| SWITCH0020 | `public.bookings.confirmed` | [configuration](configuration.md#switch0020) |
| SWITCH0021 | `public.bookings.deposit_required` | [configuration](configuration.md#switch0021) |
| SWITCH0022 | `public.bookings.staff_capacity_override` | [configuration](configuration.md#switch0022) |
| SWITCH0023 | `public.calendar_feed_tokens.is_active` | [configuration](configuration.md#switch0023) |
| SWITCH0024 | `public.day_settings.is_open` | [configuration](configuration.md#switch0024) |
| SWITCH0025 | `public.device_tokens.notifications_enabled` | [configuration](configuration.md#switch0025) |
| SWITCH0026 | `public.dogs.is_pregnant` | [configuration](configuration.md#switch0026) |
| SWITCH0027 | `public.dogs.neutered` | [configuration](configuration.md#switch0027) |
| SWITCH0028 | `public.emergency_closure_reservations.opened_by_closure` | [configuration](configuration.md#switch0028) |
| SWITCH0029 | `public.emergency_closure_reservations.prior_day_is_open` | [configuration](configuration.md#switch0029) |
| SWITCH0030 | `public.emergency_closure_reservations.staffing_authorised` | [configuration](configuration.md#switch0030) |
| SWITCH0031 | `public.emergency_closure_reservations.was_normally_closed` | [configuration](configuration.md#switch0031) |
| SWITCH0032 | `public.emergency_closures.allow_partial_manual_resolution` | [configuration](configuration.md#switch0032) |
| SWITCH0033 | `public.humans.ai_whatsapp_allowed` | [configuration](configuration.md#switch0033) |
| SWITCH0034 | `public.humans.deposit_required` | [configuration](configuration.md#switch0034) |
| SWITCH0035 | `public.humans.email_opted_out` | [configuration](configuration.md#switch0035) |
| SWITCH0036 | `public.humans.sms` | [configuration](configuration.md#switch0036) |
| SWITCH0037 | `public.humans.sms_opted_out` | [configuration](configuration.md#switch0037) |
| SWITCH0038 | `public.humans.whatsapp` | [configuration](configuration.md#switch0038) |
| SWITCH0039 | `public.humans.whatsapp_opted_out` | [configuration](configuration.md#switch0039) |
| SWITCH0040 | `public.salon_config.enforce_server_capacity` | [configuration](configuration.md#switch0040) |
| SWITCH0041 | `public.salon_holidays.enabled` | [configuration](configuration.md#switch0041) |
| SWITCH0042 | `public.salon_todos.done` | [configuration](configuration.md#switch0042) |
| SWITCH0043 | `public.slack_alerts.dry_run` | [configuration](configuration.md#switch0043) |
| SWITCH0044 | `public.staff_alert_prefs.cancellation` | [configuration](configuration.md#switch0044) |
| SWITCH0045 | `public.staff_alert_prefs.messages` | [configuration](configuration.md#switch0045) |
| SWITCH0046 | `public.staff_alert_prefs.new_booking` | [configuration](configuration.md#switch0046) |
| SWITCH0047 | `public.staff_alert_prefs.new_client` | [configuration](configuration.md#switch0047) |
| SWITCH0048 | `public.staff_alert_prefs.reschedule` | [configuration](configuration.md#switch0048) |
| SWITCH0049 | `public.staff_alert_prefs.waitlist` | [configuration](configuration.md#switch0049) |
| SWITCH0050 | `public.staff_collection_notice_claims.recorded` | [configuration](configuration.md#switch0050) |
| SWITCH0051 | `public.whatsapp_conversations.auto_send_enabled` | [configuration](configuration.md#switch0051) |
| SWITCH0052 | `public.whatsapp_conversations.autonomous_booking_enabled` | [configuration](configuration.md#switch0052) |
| SWITCH0053 | `public.whatsapp_drafts.auto_send_eligible` | [configuration](configuration.md#switch0053) |
| SWITCH0054 | `public.whatsapp_drafts.handoff_required` | [configuration](configuration.md#switch0054) |
| SWITCH0055 | `public.whatsapp_drafts.requires_approval` | [configuration](configuration.md#switch0055) |
| SWITCH0056 | `public.whatsapp_events.signature_valid` | [configuration](configuration.md#switch0056) |
| SWITCH0057 | `smarter_dog_private.booking_change_reviews.auto_confirm` | [configuration](configuration.md#switch0057) |
| SWITCH0058 | `smarter_dog_private.staff_reschedule_operations.capacity_override` | [configuration](configuration.md#switch0058) |

## TABLE

| ID | Name or binding | Location |
|---|---|---|
| TABLE0001 | `public.ai_whatsapp_settings` | [data-model](data-model.md#table0001) |
| TABLE0002 | `public.app_booking_access` | [data-model](data-model.md#table0002) |
| TABLE0003 | `public.app_booking_testers` | [data-model](data-model.md#table0003) |
| TABLE0004 | `public.app_conversations` | [data-model](data-model.md#table0004) |
| TABLE0005 | `public.app_messages` | [data-model](data-model.md#table0005) |
| TABLE0006 | `public.app_settings` | [data-model](data-model.md#table0006) |
| TABLE0007 | `public.booking_capacity_audit` | [data-model](data-model.md#table0007) |
| TABLE0008 | `public.booking_change_destination_reservations` | [data-model](data-model.md#table0008) |
| TABLE0009 | `public.booking_change_requests` | [data-model](data-model.md#table0009) |
| TABLE0010 | `public.booking_customer_contact_events` | [data-model](data-model.md#table0010) |
| TABLE0011 | `public.booking_denials` | [data-model](data-model.md#table0011) |
| TABLE0012 | `public.booking_deposit_bank_instruction_versions` | [data-model](data-model.md#table0012) |
| TABLE0013 | `public.booking_deposit_money_reconciliations` | [data-model](data-model.md#table0013) |
| TABLE0014 | `public.booking_deposit_transfer_reservations` | [data-model](data-model.md#table0014) |
| TABLE0015 | `public.booking_events` | [data-model](data-model.md#table0015) |
| TABLE0016 | `public.booking_financial_ledger` | [data-model](data-model.md#table0016) |
| TABLE0017 | `public.booking_funnel_events` | [data-model](data-model.md#table0017) |
| TABLE0018 | `public.booking_late_deposit_satisfaction_requests` | [data-model](data-model.md#table0018) |
| TABLE0019 | `public.booking_legacy_money_audit` | [data-model](data-model.md#table0019) |
| TABLE0020 | `public.booking_lineages` | [data-model](data-model.md#table0020) |
| TABLE0021 | `public.booking_payment_history` | [data-model](data-model.md#table0021) |
| TABLE0022 | `public.booking_policy_audit` | [data-model](data-model.md#table0022) |
| TABLE0023 | `public.booking_policy_incident_audit` | [data-model](data-model.md#table0023) |
| TABLE0024 | `public.booking_policy_incidents` | [data-model](data-model.md#table0024) |
| TABLE0025 | `public.booking_policy_settings` | [data-model](data-model.md#table0025) |
| TABLE0026 | `public.booking_policy_settings_audit` | [data-model](data-model.md#table0026) |
| TABLE0027 | `public.booking_policy_versions` | [data-model](data-model.md#table0027) |
| TABLE0028 | `public.booking_refund_calendar_coverage` | [data-model](data-model.md#table0028) |
| TABLE0029 | `public.booking_refund_non_working_days` | [data-model](data-model.md#table0029) |
| TABLE0030 | `public.booking_service_prepayment_reconciliations` | [data-model](data-model.md#table0030) |
| TABLE0031 | `public.booking_terms_publication_versions` | [data-model](data-model.md#table0031) |
| TABLE0032 | `public.booking_visit_backfill_reconciliation_audit` | [data-model](data-model.md#table0032) |
| TABLE0033 | `public.booking_visit_deposits` | [data-model](data-model.md#table0033) |
| TABLE0034 | `public.booking_visit_service_payments` | [data-model](data-model.md#table0034) |
| TABLE0035 | `public.booking_visits` | [data-model](data-model.md#table0035) |
| TABLE0036 | `public.bookings` | [data-model](data-model.md#table0036) |
| TABLE0037 | `public.calendar_feed_tokens` | [data-model](data-model.md#table0037) |
| TABLE0038 | `public.customer_booking_rule_overrides` | [data-model](data-model.md#table0038) |
| TABLE0039 | `public.customer_credit_reservations` | [data-model](data-model.md#table0039) |
| TABLE0040 | `public.customer_phone_lookup_attempts` | [data-model](data-model.md#table0040) |
| TABLE0041 | `public.customer_trusted_contacts` | [data-model](data-model.md#table0041) |
| TABLE0042 | `public.dashboard_summary_cache` | [data-model](data-model.md#table0042) |
| TABLE0043 | `public.data_access_log` | [data-model](data-model.md#table0043) |
| TABLE0044 | `public.day_settings` | [data-model](data-model.md#table0044) |
| TABLE0045 | `public.deposit_payments` | [data-model](data-model.md#table0045) |
| TABLE0046 | `public.device_tokens` | [data-model](data-model.md#table0046) |
| TABLE0047 | `public.dogs` | [data-model](data-model.md#table0047) |
| TABLE0048 | `public.emergency_closure_events` | [data-model](data-model.md#table0048) |
| TABLE0049 | `public.emergency_closure_reservations` | [data-model](data-model.md#table0049) |
| TABLE0050 | `public.emergency_closure_visits` | [data-model](data-model.md#table0050) |
| TABLE0051 | `public.emergency_closures` | [data-model](data-model.md#table0051) |
| TABLE0052 | `public.groom_photos` | [data-model](data-model.md#table0052) |
| TABLE0053 | `public.human_trusted_contacts` | [data-model](data-model.md#table0053) |
| TABLE0054 | `public.humans` | [data-model](data-model.md#table0054) |
| TABLE0055 | `public.notification_dismissals` | [data-model](data-model.md#table0055) |
| TABLE0056 | `public.notification_log` | [data-model](data-model.md#table0056) |
| TABLE0057 | `public.retention_marks` | [data-model](data-model.md#table0057) |
| TABLE0058 | `public.salon_config` | [data-model](data-model.md#table0058) |
| TABLE0059 | `public.salon_holidays` | [data-model](data-model.md#table0059) |
| TABLE0060 | `public.salon_todos` | [data-model](data-model.md#table0060) |
| TABLE0061 | `public.signup_dog_photos` | [data-model](data-model.md#table0061) |
| TABLE0062 | `public.slack_alerts` | [data-model](data-model.md#table0062) |
| TABLE0063 | `public.square_terminal_checkouts` | [data-model](data-model.md#table0063) |
| TABLE0064 | `public.staff_alert_prefs` | [data-model](data-model.md#table0064) |
| TABLE0065 | `public.staff_collection_notice_claims` | [data-model](data-model.md#table0065) |
| TABLE0066 | `public.staff_dog_care` | [data-model](data-model.md#table0066) |
| TABLE0067 | `public.staff_profiles` | [data-model](data-model.md#table0067) |
| TABLE0068 | `public.staff_push_subscriptions` | [data-model](data-model.md#table0068) |
| TABLE0069 | `public.waitlist_entries` | [data-model](data-model.md#table0069) |
| TABLE0070 | `public.whatsapp_ai_action_audit` | [data-model](data-model.md#table0070) |
| TABLE0071 | `public.whatsapp_booking_actions` | [data-model](data-model.md#table0071) |
| TABLE0072 | `public.whatsapp_conversations` | [data-model](data-model.md#table0072) |
| TABLE0073 | `public.whatsapp_drafts` | [data-model](data-model.md#table0073) |
| TABLE0074 | `public.whatsapp_events` | [data-model](data-model.md#table0074) |
| TABLE0075 | `public.whatsapp_flow_sessions` | [data-model](data-model.md#table0075) |
| TABLE0076 | `public.whatsapp_manage_sessions` | [data-model](data-model.md#table0076) |
| TABLE0077 | `public.whatsapp_messages` | [data-model](data-model.md#table0077) |
| TABLE0078 | `public.whatsapp_opt_out_reenables` | [data-model](data-model.md#table0078) |
| TABLE0079 | `public.whatsapp_reschedule_receipts` | [data-model](data-model.md#table0079) |
| TABLE0080 | `public.whatsapp_stop_applications` | [data-model](data-model.md#table0080) |
| TABLE0081 | `public.whatsapp_templates` | [data-model](data-model.md#table0081) |
| TABLE0082 | `smarter_dog_private.booking_change_reviews` | [data-model](data-model.md#table0082) |
| TABLE0083 | `smarter_dog_private.booking_command_receipts` | [data-model](data-model.md#table0083) |
| TABLE0084 | `smarter_dog_private.customer_cancellation_receipts` | [data-model](data-model.md#table0084) |
| TABLE0085 | `smarter_dog_private.customer_reschedule_receipts` | [data-model](data-model.md#table0085) |
| TABLE0086 | `smarter_dog_private.emergency_rebooking_claims` | [data-model](data-model.md#table0086) |
| TABLE0087 | `smarter_dog_private.emergency_rebooking_invitations` | [data-model](data-model.md#table0087) |
| TABLE0088 | `smarter_dog_private.emergency_rebooking_notification_attempts` | [data-model](data-model.md#table0088) |
| TABLE0089 | `smarter_dog_private.emergency_rebooking_notifications` | [data-model](data-model.md#table0089) |
| TABLE0090 | `smarter_dog_private.emergency_rebooking_rate_limits` | [data-model](data-model.md#table0090) |
| TABLE0091 | `smarter_dog_private.emergency_rebooking_receipts` | [data-model](data-model.md#table0091) |
| TABLE0092 | `smarter_dog_private.late_cancellation_history` | [data-model](data-model.md#table0092) |
| TABLE0093 | `smarter_dog_private.late_cancellation_history_audit` | [data-model](data-model.md#table0093) |
| TABLE0094 | `smarter_dog_private.mcp_customer_grants` | [data-model](data-model.md#table0094) |
| TABLE0095 | `smarter_dog_private.mcp_pending_confirmations` | [data-model](data-model.md#table0095) |
| TABLE0096 | `smarter_dog_private.policy_milestones` | [data-model](data-model.md#table0096) |
| TABLE0097 | `smarter_dog_private.staff_reschedule_attempt_events` | [data-model](data-model.md#table0097) |
| TABLE0098 | `smarter_dog_private.staff_reschedule_intents` | [data-model](data-model.md#table0098) |
| TABLE0099 | `smarter_dog_private.staff_reschedule_operations` | [data-model](data-model.md#table0099) |
| TABLE0100 | `smarter_dog_private.staff_reschedule_reviews` | [data-model](data-model.md#table0100) |

## TOOL

| ID | Name or binding | Location |
|---|---|---|
| TOOL0001 | `confirm_booking` | [functions/endpoints](functions/endpoints.md#tool0001) |
| TOOL0002 | `confirm_cancel` | [functions/endpoints](functions/endpoints.md#tool0002) |
| TOOL0003 | `confirm_reschedule` | [functions/endpoints](functions/endpoints.md#tool0003) |
| TOOL0004 | `disconnect_account` | [functions/endpoints](functions/endpoints.md#tool0004) |
| TOOL0005 | `find_available_appointments` | [functions/endpoints](functions/endpoints.md#tool0005) |
| TOOL0006 | `get_profile` | [functions/endpoints](functions/endpoints.md#tool0006) |
| TOOL0007 | `get_salon_information` | [functions/endpoints](functions/endpoints.md#tool0007) |
| TOOL0008 | `list_my_dogs` | [functions/endpoints](functions/endpoints.md#tool0008) |
| TOOL0009 | `list_my_upcoming_bookings` | [functions/endpoints](functions/endpoints.md#tool0009) |
| TOOL0010 | `list_services_and_prices` | [functions/endpoints](functions/endpoints.md#tool0010) |
| TOOL0011 | `manage_bookings` | [functions/endpoints](functions/endpoints.md#tool0011) |
| TOOL0012 | `open_staff_diary` | [functions/endpoints](functions/endpoints.md#tool0012) |
| TOOL0013 | `prepare_booking` | [functions/endpoints](functions/endpoints.md#tool0013) |
| TOOL0014 | `prepare_cancel` | [functions/endpoints](functions/endpoints.md#tool0014) |
| TOOL0015 | `prepare_reschedule` | [functions/endpoints](functions/endpoints.md#tool0015) |
| TOOL0016 | `suggest_grooming_days` | [functions/endpoints](functions/endpoints.md#tool0016) |

## TRIGGER

| ID | Name or binding | Location |
|---|---|---|
| TRIGGER0001 | `public.app_conversations / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0001) |
| TRIGGER0002 | `public.app_conversations / app_conversations_updated` | [functions/triggers](functions/triggers.md#trigger0002) |
| TRIGGER0003 | `public.app_messages / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0003) |
| TRIGGER0004 | `public.booking_change_requests / ct_booking_change_request` | [functions/triggers](functions/triggers.md#trigger0004) |
| TRIGGER0005 | `public.booking_change_requests / trg_guard_booking_change_request_destination` | [functions/triggers](functions/triggers.md#trigger0005) |
| TRIGGER0006 | `public.booking_change_requests / trg_guard_change_request_emergency_reserved` | [functions/triggers](functions/triggers.md#trigger0006) |
| TRIGGER0007 | `public.booking_customer_contact_events / trg_check_booking_contact_event` | [functions/triggers](functions/triggers.md#trigger0007) |
| TRIGGER0008 | `public.booking_deposit_bank_instruction_versions / trg_guard_bank_instructions` | [functions/triggers](functions/triggers.md#trigger0008) |
| TRIGGER0009 | `public.booking_deposit_transfer_reservations / ct_booking_deposit_transfer` | [functions/triggers](functions/triggers.md#trigger0009) |
| TRIGGER0010 | `public.booking_events / trg_slack_alerts_booking_event` | [functions/triggers](functions/triggers.md#trigger0010) |
| TRIGGER0011 | `public.booking_events / trg_staff_push_booking_event` | [functions/triggers](functions/triggers.md#trigger0011) |
| TRIGGER0012 | `public.booking_financial_ledger / trg_guard_booking_financial_ledger` | [functions/triggers](functions/triggers.md#trigger0012) |
| TRIGGER0013 | `public.booking_legacy_money_audit / trg_guard_booking_legacy_money_audit` | [functions/triggers](functions/triggers.md#trigger0013) |
| TRIGGER0014 | `public.booking_lineages / booking_lineages_updated` | [functions/triggers](functions/triggers.md#trigger0014) |
| TRIGGER0015 | `public.booking_policy_audit / trg_guard_booking_policy_audit` | [functions/triggers](functions/triggers.md#trigger0015) |
| TRIGGER0016 | `public.booking_policy_incident_audit / trg_guard_booking_policy_incident_audit` | [functions/triggers](functions/triggers.md#trigger0016) |
| TRIGGER0017 | `public.booking_policy_settings_audit / trg_guard_booking_policy_settings_audit` | [functions/triggers](functions/triggers.md#trigger0017) |
| TRIGGER0018 | `public.booking_policy_versions / trg_guard_booking_policy_versions` | [functions/triggers](functions/triggers.md#trigger0018) |
| TRIGGER0019 | `public.booking_terms_publication_versions / trg_guard_terms_publications` | [functions/triggers](functions/triggers.md#trigger0019) |
| TRIGGER0020 | `public.booking_visit_backfill_reconciliation_audit / trg_guard_backfill_reconciliation_audit` | [functions/triggers](functions/triggers.md#trigger0020) |
| TRIGGER0021 | `public.booking_visit_deposits / booking_visit_deposits_updated` | [functions/triggers](functions/triggers.md#trigger0021) |
| TRIGGER0022 | `public.booking_visit_deposits / ct_booking_visit_deposit_evidence` | [functions/triggers](functions/triggers.md#trigger0022) |
| TRIGGER0023 | `public.booking_visit_service_payments / trg_guard_booking_visit_service_payments` | [functions/triggers](functions/triggers.md#trigger0023) |
| TRIGGER0024 | `public.booking_visits / booking_visits_row_revision` | [functions/triggers](functions/triggers.md#trigger0024) |
| TRIGGER0025 | `public.booking_visits / booking_visits_updated` | [functions/triggers](functions/triggers.md#trigger0025) |
| TRIGGER0026 | `public.booking_visits / ct_booking_visit_axes` | [functions/triggers](functions/triggers.md#trigger0026) |
| TRIGGER0027 | `public.booking_visits / ct_booking_visit_lineage_edges` | [functions/triggers](functions/triggers.md#trigger0027) |
| TRIGGER0028 | `public.booking_visits / trg_guard_booking_visit_linkage` | [functions/triggers](functions/triggers.md#trigger0028) |
| TRIGGER0029 | `public.booking_visits / trg_guard_booking_visit_terms_ack` | [functions/triggers](functions/triggers.md#trigger0029) |
| TRIGGER0030 | `public.booking_visits / trg_guard_booking_visit_terms_snapshot` | [functions/triggers](functions/triggers.md#trigger0030) |
| TRIGGER0031 | `public.booking_visits / zz_sync_visit_completion_on_confirmation` | [functions/triggers](functions/triggers.md#trigger0031) |
| TRIGGER0032 | `public.bookings / a_enforce_emergency_reservation` | [functions/triggers](functions/triggers.md#trigger0032) |
| TRIGGER0033 | `public.bookings / aa_classify_same_day_customer_cancellation` | [functions/triggers](functions/triggers.md#trigger0033) |
| TRIGGER0034 | `public.bookings / aa_ensure_legacy_booking_visit` | [functions/triggers](functions/triggers.md#trigger0034) |
| TRIGGER0035 | `public.bookings / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0035) |
| TRIGGER0036 | `public.bookings / aa_reassign_legacy_booking_visit` | [functions/triggers](functions/triggers.md#trigger0036) |
| TRIGGER0037 | `public.bookings / bookings_updated` | [functions/triggers](functions/triggers.md#trigger0037) |
| TRIGGER0038 | `public.bookings / clear_cancellation_cause` | [functions/triggers](functions/triggers.md#trigger0038) |
| TRIGGER0039 | `public.bookings / ct_booking_visit_consistency` | [functions/triggers](functions/triggers.md#trigger0039) |
| TRIGGER0040 | `public.bookings / finish_waitlist_offer` | [functions/triggers](functions/triggers.md#trigger0040) |
| TRIGGER0041 | `public.bookings / notify_booking_cancelled_trigger` | [functions/triggers](functions/triggers.md#trigger0041) |
| TRIGGER0042 | `public.bookings / stamp_cancellation_event` | [functions/triggers](functions/triggers.md#trigger0042) |
| TRIGGER0043 | `public.bookings / trg_apply_square_deposit_on_booking_status` | [functions/triggers](functions/triggers.md#trigger0043) |
| TRIGGER0044 | `public.bookings / trg_attach_carried_square_deposit` | [functions/triggers](functions/triggers.md#trigger0044) |
| TRIGGER0045 | `public.bookings / trg_bookings_advance_staff_revision` | [functions/triggers](functions/triggers.md#trigger0045) |
| TRIGGER0046 | `public.bookings / trg_bookings_set_snapshots` | [functions/triggers](functions/triggers.md#trigger0046) |
| TRIGGER0047 | `public.bookings / trg_emit_booking_created_event` | [functions/triggers](functions/triggers.md#trigger0047) |
| TRIGGER0048 | `public.bookings / trg_emit_booking_update_event` | [functions/triggers](functions/triggers.md#trigger0048) |
| TRIGGER0049 | `public.bookings / trg_enforce_booking_calendar` | [functions/triggers](functions/triggers.md#trigger0049) |
| TRIGGER0050 | `public.bookings / trg_enforce_dog_not_pregnant` | [functions/triggers](functions/triggers.md#trigger0050) |
| TRIGGER0051 | `public.bookings / trg_enforce_human_slot_blocks` | [functions/triggers](functions/triggers.md#trigger0051) |
| TRIGGER0052 | `public.bookings / trg_flag_deposit_after_no_show` | [functions/triggers](functions/triggers.md#trigger0052) |
| TRIGGER0053 | `public.bookings / trg_hold_payment_while_on_terminal` | [functions/triggers](functions/triggers.md#trigger0053) |
| TRIGGER0054 | `public.bookings / trg_log_booking_capacity_event` | [functions/triggers](functions/triggers.md#trigger0054) |
| TRIGGER0055 | `public.bookings / trg_notify_booking_insert` | [functions/triggers](functions/triggers.md#trigger0055) |
| TRIGGER0056 | `public.bookings / trg_on_booking_completed_change` | [functions/triggers](functions/triggers.md#trigger0056) |
| TRIGGER0057 | `public.bookings / trg_on_booking_completed_insert` | [functions/triggers](functions/triggers.md#trigger0057) |
| TRIGGER0058 | `public.bookings / trg_record_booking_payment_history` | [functions/triggers](functions/triggers.md#trigger0058) |
| TRIGGER0059 | `public.bookings / trg_reset_reminder_on_reschedule` | [functions/triggers](functions/triggers.md#trigger0059) |
| TRIGGER0060 | `public.bookings / trg_set_booking_completed_at` | [functions/triggers](functions/triggers.md#trigger0060) |
| TRIGGER0061 | `public.bookings / trg_set_booking_completed_at_insert` | [functions/triggers](functions/triggers.md#trigger0061) |
| TRIGGER0062 | `public.bookings / trg_set_booking_creator` | [functions/triggers](functions/triggers.md#trigger0062) |
| TRIGGER0063 | `public.bookings / trg_set_booking_deposit_received_at` | [functions/triggers](functions/triggers.md#trigger0063) |
| TRIGGER0064 | `public.bookings / trg_set_booking_lifecycle_timestamps` | [functions/triggers](functions/triggers.md#trigger0064) |
| TRIGGER0065 | `public.bookings / trg_set_booking_paid_at` | [functions/triggers](functions/triggers.md#trigger0065) |
| TRIGGER0066 | `public.bookings / trg_stamp_booking_deposit` | [functions/triggers](functions/triggers.md#trigger0066) |
| TRIGGER0067 | `public.bookings / trg_stamp_booking_deposit_reschedule` | [functions/triggers](functions/triggers.md#trigger0067) |
| TRIGGER0068 | `public.bookings / trg_validate_booking_capacity` | [functions/triggers](functions/triggers.md#trigger0068) |
| TRIGGER0069 | `public.bookings / z_waitlist_offer` | [functions/triggers](functions/triggers.md#trigger0069) |
| TRIGGER0070 | `public.bookings / zz_guard_active_booking_on_closed_day` | [functions/triggers](functions/triggers.md#trigger0070) |
| TRIGGER0071 | `public.bookings / zz_sync_legacy_booking_visit` | [functions/triggers](functions/triggers.md#trigger0071) |
| TRIGGER0072 | `public.bookings / zz_sync_visit_completion` | [functions/triggers](functions/triggers.md#trigger0072) |
| TRIGGER0073 | `public.calendar_feed_tokens / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0073) |
| TRIGGER0074 | `public.customer_credit_reservations / ct_customer_credit_reservation` | [functions/triggers](functions/triggers.md#trigger0074) |
| TRIGGER0075 | `public.customer_credit_reservations / customer_credit_reservations_updated` | [functions/triggers](functions/triggers.md#trigger0075) |
| TRIGGER0076 | `public.customer_trusted_contacts / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0076) |
| TRIGGER0077 | `public.customer_trusted_contacts / customer_trusted_contacts_updated` | [functions/triggers](functions/triggers.md#trigger0077) |
| TRIGGER0078 | `public.day_settings / aa_guard_holiday_diary` | [functions/triggers](functions/triggers.md#trigger0078) |
| TRIGGER0079 | `public.day_settings / day_settings_updated` | [functions/triggers](functions/triggers.md#trigger0079) |
| TRIGGER0080 | `public.day_settings / trg_guard_day_closure_has_tasks` | [functions/triggers](functions/triggers.md#trigger0080) |
| TRIGGER0081 | `public.deposit_payments / trg_dispatch_square_deposit_refund` | [functions/triggers](functions/triggers.md#trigger0081) |
| TRIGGER0082 | `public.device_tokens / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0082) |
| TRIGGER0083 | `public.device_tokens / device_tokens_updated` | [functions/triggers](functions/triggers.md#trigger0083) |
| TRIGGER0084 | `public.dogs / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0084) |
| TRIGGER0085 | `public.dogs / dogs_updated` | [functions/triggers](functions/triggers.md#trigger0085) |
| TRIGGER0086 | `public.dogs / trg_dogs_size_check_todo` | [functions/triggers](functions/triggers.md#trigger0086) |
| TRIGGER0087 | `public.emergency_closure_reservations / emergency_closure_reservations_updated` | [functions/triggers](functions/triggers.md#trigger0087) |
| TRIGGER0088 | `public.emergency_closure_visits / emergency_closure_visits_updated` | [functions/triggers](functions/triggers.md#trigger0088) |
| TRIGGER0089 | `public.emergency_closures / emergency_closures_updated` | [functions/triggers](functions/triggers.md#trigger0089) |
| TRIGGER0090 | `public.groom_photos / groom_photos_updated` | [functions/triggers](functions/triggers.md#trigger0090) |
| TRIGGER0091 | `public.humans / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0091) |
| TRIGGER0092 | `public.humans / humans_deactivate_tokens_on_unlink` | [functions/triggers](functions/triggers.md#trigger0092) |
| TRIGGER0093 | `public.humans / humans_stamp_opt_out_timestamps` | [functions/triggers](functions/triggers.md#trigger0093) |
| TRIGGER0094 | `public.humans / humans_updated` | [functions/triggers](functions/triggers.md#trigger0094) |
| TRIGGER0095 | `public.humans / trg_humans_apply_number_opt_out` | [functions/triggers](functions/triggers.md#trigger0095) |
| TRIGGER0096 | `public.humans / trg_humans_guard_whatsapp_reenable` | [functions/triggers](functions/triggers.md#trigger0096) |
| TRIGGER0097 | `public.humans / trg_humans_refresh_size_check_todos` | [functions/triggers](functions/triggers.md#trigger0097) |
| TRIGGER0098 | `public.humans / trg_prevent_customer_critical_update` | [functions/triggers](functions/triggers.md#trigger0098) |
| TRIGGER0099 | `public.humans / trg_reassign_deposit_payments_before_human_delete` | [functions/triggers](functions/triggers.md#trigger0099) |
| TRIGGER0100 | `public.notification_log / check_cancellation_claim` | [functions/triggers](functions/triggers.md#trigger0100) |
| TRIGGER0101 | `public.notification_log / trg_reconcile_notification_log_row_with_meta` | [functions/triggers](functions/triggers.md#trigger0101) |
| TRIGGER0102 | `public.retention_marks / retention_marks_updated` | [functions/triggers](functions/triggers.md#trigger0102) |
| TRIGGER0103 | `public.salon_config / salon_config_updated` | [functions/triggers](functions/triggers.md#trigger0103) |
| TRIGGER0104 | `public.salon_todos / trg_guard_closure_rearrangement_task` | [functions/triggers](functions/triggers.md#trigger0104) |
| TRIGGER0105 | `public.salon_todos / trg_salon_todos_keep_size_check_done` | [functions/triggers](functions/triggers.md#trigger0105) |
| TRIGGER0106 | `public.salon_todos / trg_staff_push_signup_review` | [functions/triggers](functions/triggers.md#trigger0106) |
| TRIGGER0107 | `public.staff_profiles / staff_profiles_updated` | [functions/triggers](functions/triggers.md#trigger0107) |
| TRIGGER0108 | `public.waitlist_entries / aa_guard_oauth_write` | [functions/triggers](functions/triggers.md#trigger0108) |
| TRIGGER0109 | `public.waitlist_entries / check_waitlist_join` | [functions/triggers](functions/triggers.md#trigger0109) |
| TRIGGER0110 | `public.waitlist_entries / on_waitlist_insert` | [functions/triggers](functions/triggers.md#trigger0110) |
| TRIGGER0111 | `public.waitlist_entries / trg_staff_push_waitlist_joined` | [functions/triggers](functions/triggers.md#trigger0111) |
| TRIGGER0112 | `public.whatsapp_booking_actions / whatsapp_booking_actions_updated` | [functions/triggers](functions/triggers.md#trigger0112) |
| TRIGGER0113 | `public.whatsapp_conversations / trg_supersede_drafts_on_conversation_close` | [functions/triggers](functions/triggers.md#trigger0113) |
| TRIGGER0114 | `public.whatsapp_conversations / trg_whatsapp_conversation_apply_opt_out` | [functions/triggers](functions/triggers.md#trigger0114) |
| TRIGGER0115 | `public.whatsapp_conversations / trg_whatsapp_conversation_guard_stop` | [functions/triggers](functions/triggers.md#trigger0115) |
| TRIGGER0116 | `public.whatsapp_conversations / trg_whatsapp_conversation_supersede_stop_acks` | [functions/triggers](functions/triggers.md#trigger0116) |
| TRIGGER0117 | `public.whatsapp_conversations / trg_whatsapp_conversations_reopen_on_new_inbound` | [functions/triggers](functions/triggers.md#trigger0117) |
| TRIGGER0118 | `public.whatsapp_conversations / whatsapp_agent_state_revision` | [functions/triggers](functions/triggers.md#trigger0118) |
| TRIGGER0119 | `public.whatsapp_conversations / whatsapp_conversations_updated` | [functions/triggers](functions/triggers.md#trigger0119) |
| TRIGGER0120 | `public.whatsapp_drafts / trg_whatsapp_drafts_guard_stop_ack` | [functions/triggers](functions/triggers.md#trigger0120) |
| TRIGGER0121 | `public.whatsapp_drafts / trg_whatsapp_drafts_guard_stop_ack_restore` | [functions/triggers](functions/triggers.md#trigger0121) |
| TRIGGER0122 | `public.whatsapp_drafts / whatsapp_drafts_updated` | [functions/triggers](functions/triggers.md#trigger0122) |
| TRIGGER0123 | `public.whatsapp_events / whatsapp_events_fire_agent` | [functions/triggers](functions/triggers.md#trigger0123) |
| TRIGGER0124 | `public.whatsapp_messages / trg_reconcile_notification_log_on_meta_delivery` | [functions/triggers](functions/triggers.md#trigger0124) |
| TRIGGER0125 | `public.whatsapp_messages / trg_reconcile_notification_log_on_meta_failure` | [functions/triggers](functions/triggers.md#trigger0125) |
| TRIGGER0126 | `public.whatsapp_messages / trg_staff_push_inbound_message` | [functions/triggers](functions/triggers.md#trigger0126) |
| TRIGGER0127 | `public.whatsapp_messages / trg_supersede_drafts_on_new_inbound` | [functions/triggers](functions/triggers.md#trigger0127) |
| TRIGGER0128 | `public.whatsapp_messages / trg_whatsapp_last_message` | [functions/triggers](functions/triggers.md#trigger0128) |
| TRIGGER0129 | `public.whatsapp_messages / whatsapp_messages_bump_unread` | [functions/triggers](functions/triggers.md#trigger0129) |
| TRIGGER0130 | `public.whatsapp_messages / whatsapp_messages_sync_last_outbound` | [functions/triggers](functions/triggers.md#trigger0130) |
| TRIGGER0131 | `public.whatsapp_reschedule_receipts / trg_guard_whatsapp_reschedule_receipt` | [functions/triggers](functions/triggers.md#trigger0131) |
| TRIGGER0132 | `public.whatsapp_templates / whatsapp_templates_updated` | [functions/triggers](functions/triggers.md#trigger0132) |
| TRIGGER0133 | `smarter_dog_private.emergency_rebooking_notifications / emergency_rebooking_notifications_updated` | [functions/triggers](functions/triggers.md#trigger0133) |
| TRIGGER0134 | `smarter_dog_private.late_cancellation_history / audit_late_cancellation` | [functions/triggers](functions/triggers.md#trigger0134) |
| TRIGGER0135 | `smarter_dog_private.staff_reschedule_intents / record_staff_reschedule_attempt_event` | [functions/triggers](functions/triggers.md#trigger0135) |

## UI

| ID | Name or binding | Location |
|---|---|---|
| UI0001 | `src/App.jsx / App` | [features/web-components](features/web-components.md#ui0001) |
| UI0002 | `src/App.jsx / AuthedApp` | [features/web-components](features/web-components.md#ui0002) |
| UI0003 | `src/App.jsx / LoginPage` | [features/web-components](features/web-components.md#ui0003) |
| UI0004 | `src/App.jsx / StaffAccessDeniedPage` | [features/web-components](features/web-components.md#ui0004) |
| UI0005 | `src/CustomerApp.jsx / BookingWizard` | [features/web-components](features/web-components.md#ui0005) |
| UI0006 | `src/CustomerApp.jsx / CustomerApp` | [features/web-components](features/web-components.md#ui0006) |
| UI0007 | `src/CustomerApp.jsx / CustomerAppContent` | [features/web-components](features/web-components.md#ui0007) |
| UI0008 | `src/CustomerApp.jsx / CustomerAuthedApp` | [features/web-components](features/web-components.md#ui0008) |
| UI0009 | `src/CustomerApp.jsx / CustomerDashboard` | [features/web-components](features/web-components.md#ui0009) |
| UI0010 | `src/CustomerApp.jsx / CustomerRoutes` | [features/web-components](features/web-components.md#ui0010) |
| UI0011 | `src/CustomerApp.jsx / EmergencyRebookPage` | [features/web-components](features/web-components.md#ui0011) |
| UI0012 | `src/CustomerApp.jsx / JoinThePackOnboarding` | [features/web-components](features/web-components.md#ui0012) |
| UI0013 | `src/CustomerApp.jsx / JoinThePackWelcome` | [features/web-components](features/web-components.md#ui0013) |
| UI0014 | `src/CustomerApp.jsx / PendingApprovalGate` | [features/web-components](features/web-components.md#ui0014) |
| UI0015 | `src/CustomerApp.jsx / ProfileGate` | [features/web-components](features/web-components.md#ui0015) |
| UI0016 | `src/CustomerApp.jsx / SetPasswordGate` | [features/web-components](features/web-components.md#ui0016) |
| UI0017 | `src/components/CustomerUnavailablePage.jsx / CustomerUnavailablePage` | [features/web-components](features/web-components.md#ui0017) |
| UI0018 | `src/components/StaffCare.jsx / StaffCare` | [features/web-components](features/web-components.md#ui0018) |
| UI0019 | `src/components/StaffMisconfiguredPage.jsx / StaffMisconfiguredPage` | [features/web-components](features/web-components.md#ui0019) |
| UI0020 | `src/components/StaffSearch.tsx / SearchDialog` | [features/web-components](features/web-components.md#ui0020) |
| UI0021 | `src/components/StaffSearch.tsx / StaffSearch` | [features/web-components](features/web-components.md#ui0021) |
| UI0022 | `src/components/auth/CustomerLoginPage.jsx / CustomerLoginPage` | [features/web-components](features/web-components.md#ui0022) |
| UI0023 | `src/components/auth/DogSilhouetteScatter.jsx / DogSilhouetteScatter` | [features/web-components](features/web-components.md#ui0023) |
| UI0024 | `src/components/auth/LoginPage.jsx / CaptchaUnavailable` | [features/web-components](features/web-components.md#ui0024) |
| UI0025 | `src/components/auth/LoginPage.jsx / LoginPage` | [features/web-components](features/web-components.md#ui0025) |
| UI0026 | `src/components/auth/LoginPage.jsx / PortalShell` | [features/web-components](features/web-components.md#ui0026) |
| UI0027 | `src/components/auth/ResetPasswordPage.jsx / ResetPasswordPage` | [features/web-components](features/web-components.md#ui0027) |
| UI0028 | `src/components/booking/BlockedSeatCell.jsx / BlockedSeatCell` | [features/web-components](features/web-components.md#ui0028) |
| UI0029 | `src/components/booking/BookingCardNew.jsx / AlertsPopover` | [features/web-components](features/web-components.md#ui0029) |
| UI0030 | `src/components/booking/BookingCardNew.jsx / BookingCardNew` | [features/web-components](features/web-components.md#ui0030) |
| UI0031 | `src/components/booking/BookingCardNew.jsx / BookingDetailModal` | [features/web-components](features/web-components.md#ui0031) |
| UI0032 | `src/components/booking/CapacityOverrideDialog.jsx / CapacityOverrideDialog` | [features/web-components](features/web-components.md#ui0032) |
| UI0033 | `src/components/booking/ClosureCard.jsx / ClosureCard` | [features/web-components](features/web-components.md#ui0033) |
| UI0034 | `src/components/booking/GhostSeat.jsx / BlockMenu` | [features/web-components](features/web-components.md#ui0034) |
| UI0035 | `src/components/booking/GhostSeat.jsx / GhostSeat` | [features/web-components](features/web-components.md#ui0035) |
| UI0036 | `src/components/booking/NeedsAttentionFrame.jsx / NeedsAttentionFrame` | [features/web-components](features/web-components.md#ui0036) |
| UI0037 | `src/components/booking/RearrangeFrame.jsx / RearrangeFrame` | [features/web-components](features/web-components.md#ui0037) |
| UI0038 | `src/components/booking/SlotGrid.jsx / SlotGrid` | [features/web-components](features/web-components.md#ui0038) |
| UI0039 | `src/components/booking/SlotRowMenu.jsx / SlotRowMenu` | [features/web-components](features/web-components.md#ui0039) |
| UI0040 | `src/components/customer/AddToCalendarButton.tsx / AddToCalendarButton` | [features/web-components](features/web-components.md#ui0040) |
| UI0041 | `src/components/customer/AppointmentsSection.jsx / AppointmentsSection` | [features/web-components](features/web-components.md#ui0041) |
| UI0042 | `src/components/customer/BookingCard.jsx / AppointmentCard` | [features/web-components](features/web-components.md#ui0042) |
| UI0043 | `src/components/customer/BookingCard.jsx / BookingCard` | [features/web-components](features/web-components.md#ui0043) |
| UI0044 | `src/components/customer/BookingCard.jsx / ChangeNote` | [features/web-components](features/web-components.md#ui0044) |
| UI0045 | `src/components/customer/BookingCard.jsx / NextSlotPanel` | [features/web-components](features/web-components.md#ui0045) |
| UI0046 | `src/components/customer/BookingCard.jsx / WhatsAppLink` | [features/web-components](features/web-components.md#ui0046) |
| UI0047 | `src/components/customer/CalendarSubscribeModal.tsx / CalendarSubscribeModal` | [features/web-components](features/web-components.md#ui0047) |
| UI0048 | `src/components/customer/CustomerDashboard.jsx / CustomerDashboard` | [features/web-components](features/web-components.md#ui0048) |
| UI0049 | `src/components/customer/DepositHoldInstructions.tsx / CopyDetails` | [features/web-components](features/web-components.md#ui0049) |
| UI0050 | `src/components/customer/DepositHoldInstructions.tsx / DepositHoldInstructions` | [features/web-components](features/web-components.md#ui0050) |
| UI0051 | `src/components/customer/DepositHoldInstructions.tsx / DepositNotices` | [features/web-components](features/web-components.md#ui0051) |
| UI0052 | `src/components/customer/DogsSection.jsx / DogAvatar` | [features/web-components](features/web-components.md#ui0052) |
| UI0053 | `src/components/customer/DogsSection.jsx / DogRow` | [features/web-components](features/web-components.md#ui0053) |
| UI0054 | `src/components/customer/DogsSection.jsx / DogsSection` | [features/web-components](features/web-components.md#ui0054) |
| UI0055 | `src/components/customer/MyDetailsCard.jsx / DetailRow` | [features/web-components](features/web-components.md#ui0055) |
| UI0056 | `src/components/customer/MyDetailsCard.jsx / MyDetailsCard` | [features/web-components](features/web-components.md#ui0056) |
| UI0057 | `src/components/customer/TrustedHumansSection.jsx / ContactForm` | [features/web-components](features/web-components.md#ui0057) |
| UI0058 | `src/components/customer/TrustedHumansSection.jsx / PersonRow` | [features/web-components](features/web-components.md#ui0058) |
| UI0059 | `src/components/customer/TrustedHumansSection.jsx / TrustedHumansList` | [features/web-components](features/web-components.md#ui0059) |
| UI0060 | `src/components/customer/TrustedHumansSection.jsx / TrustedHumansSection` | [features/web-components](features/web-components.md#ui0060) |
| UI0061 | `src/components/customer/booking/AddDogInline.tsx / AddDogInline` | [features/web-components](features/web-components.md#ui0061) |
| UI0062 | `src/components/customer/booking/BookedScreen.tsx / BookedScreen` | [features/web-components](features/web-components.md#ui0062) |
| UI0063 | `src/components/customer/booking/BookedScreen.tsx / SuccessFigure` | [features/web-components](features/web-components.md#ui0063) |
| UI0064 | `src/components/customer/booking/BookingConfirmation.tsx / BookingConfirmation` | [features/web-components](features/web-components.md#ui0064) |
| UI0065 | `src/components/customer/booking/BookingRecovery.tsx / BookingRecovery` | [features/web-components](features/web-components.md#ui0065) |
| UI0066 | `src/components/customer/booking/BookingSummarySidebar.tsx / BookingSummarySidebar` | [features/web-components](features/web-components.md#ui0066) |
| UI0067 | `src/components/customer/booking/BookingTerminalScreen.tsx / BookingTerminalScreen` | [features/web-components](features/web-components.md#ui0067) |
| UI0068 | `src/components/customer/booking/BookingWizard.tsx / BookingForm` | [features/web-components](features/web-components.md#ui0068) |
| UI0069 | `src/components/customer/booking/BookingWizard.tsx / BookingWizard` | [features/web-components](features/web-components.md#ui0069) |
| UI0070 | `src/components/customer/booking/CustomerWaitlist.tsx / CustomerWaitlist` | [features/web-components](features/web-components.md#ui0070) |
| UI0071 | `src/components/customer/booking/CustomerWaitlist.tsx / WaitlistDialog` | [features/web-components](features/web-components.md#ui0071) |
| UI0072 | `src/components/customer/booking/DateSelection.tsx / DateSelection` | [features/web-components](features/web-components.md#ui0072) |
| UI0073 | `src/components/customer/booking/DogSelection.tsx / DogPortrait` | [features/web-components](features/web-components.md#ui0073) |
| UI0074 | `src/components/customer/booking/DogSelection.tsx / DogSelection` | [features/web-components](features/web-components.md#ui0074) |
| UI0075 | `src/components/customer/booking/MobileBookingEstimate.tsx / MobileBookingEstimate` | [features/web-components](features/web-components.md#ui0075) |
| UI0076 | `src/components/customer/booking/NoticeScreens.tsx / InvalidRescheduleScreen` | [features/web-components](features/web-components.md#ui0076) |
| UI0077 | `src/components/customer/booking/NoticeScreens.tsx / RequestSentScreen` | [features/web-components](features/web-components.md#ui0077) |
| UI0078 | `src/components/customer/booking/NoticeScreens.tsx / WaitlistScreen` | [features/web-components](features/web-components.md#ui0078) |
| UI0079 | `src/components/customer/booking/RepeatBookingNotice.tsx / RepeatBookingNotice` | [features/web-components](features/web-components.md#ui0079) |
| UI0080 | `src/components/customer/booking/SavedBookingReceipt.tsx / SavedBookingReceipt` | [features/web-components](features/web-components.md#ui0080) |
| UI0081 | `src/components/customer/booking/ServiceSelection.tsx / ServiceSelection` | [features/web-components](features/web-components.md#ui0081) |
| UI0082 | `src/components/customer/booking/SlotSelection.tsx / SlotSelection` | [features/web-components](features/web-components.md#ui0082) |
| UI0083 | `src/components/customer/booking/SuccessShell.tsx / BackToDashboardButton` | [features/web-components](features/web-components.md#ui0083) |
| UI0084 | `src/components/customer/booking/SuccessShell.tsx / SuccessShell` | [features/web-components](features/web-components.md#ui0084) |
| UI0085 | `src/components/customer/booking/TerminalNotice.tsx / TerminalNotice` | [features/web-components](features/web-components.md#ui0085) |
| UI0086 | `src/components/customer/booking/WizardTick.tsx / WizardTick` | [features/web-components](features/web-components.md#ui0086) |
| UI0087 | `src/components/customer/onboarding/AddressPicker.jsx / AddressPicker` | [features/web-components](features/web-components.md#ui0087) |
| UI0088 | `src/components/customer/onboarding/AddressPicker.jsx / SearchAttribution` | [features/web-components](features/web-components.md#ui0088) |
| UI0089 | `src/components/customer/onboarding/JoinThePackOnboarding.jsx / JoinThePackOnboarding` | [features/web-components](features/web-components.md#ui0089) |
| UI0090 | `src/components/customer/onboarding/JoinThePackWelcome.jsx / JoinThePackWelcome` | [features/web-components](features/web-components.md#ui0090) |
| UI0091 | `src/components/customer/onboarding/PendingApprovalGate.jsx / PendingApprovalGate` | [features/web-components](features/web-components.md#ui0091) |
| UI0092 | `src/components/customer/onboarding/ProfileGate.jsx / ProfileGate` | [features/web-components](features/web-components.md#ui0092) |
| UI0093 | `src/components/customer/onboarding/SetPasswordGate.jsx / SetPasswordGate` | [features/web-components](features/web-components.md#ui0093) |
| UI0094 | `src/components/customer/rebook/EmergencyRebookPage.jsx / EmergencyRebookPage` | [features/web-components](features/web-components.md#ui0094) |
| UI0095 | `src/components/dashboard/AgentFailuresCard.jsx / AgentFailuresCard` | [features/web-components](features/web-components.md#ui0095) |
| UI0096 | `src/components/dashboard/BookingGridControls.jsx / BookingGridControls` | [features/web-components](features/web-components.md#ui0096) |
| UI0097 | `src/components/dashboard/BookingHistoryCard.jsx / BookingHistoryCard` | [features/web-components](features/web-components.md#ui0097) |
| UI0098 | `src/components/dashboard/BookingMainPanel.jsx / BookingMainPanel` | [features/web-components](features/web-components.md#ui0098) |
| UI0099 | `src/components/dashboard/CapacityCard.jsx / CapacityCard` | [features/web-components](features/web-components.md#ui0099) |
| UI0100 | `src/components/dashboard/DashboardShell.jsx / DashboardShell` | [features/web-components](features/web-components.md#ui0100) |
| UI0101 | `src/components/dashboard/DaySettingsDrawer.jsx / DaySettingsDrawer` | [features/web-components](features/web-components.md#ui0101) |
| UI0102 | `src/components/dashboard/DeliveryFailuresCard.jsx / DeliveryFailuresCard` | [features/web-components](features/web-components.md#ui0102) |
| UI0103 | `src/components/dashboard/EmptyDayPanel.jsx / EmptyDayPanel` | [features/web-components](features/web-components.md#ui0103) |
| UI0104 | `src/components/dashboard/LeftSidebar.jsx / LeftSidebar` | [features/web-components](features/web-components.md#ui0104) |
| UI0105 | `src/components/dashboard/MiniCalendarCard.jsx / MiniCalendarCard` | [features/web-components](features/web-components.md#ui0105) |
| UI0106 | `src/components/dashboard/OverviewDrawer.jsx / OverviewDrawer` | [features/web-components](features/web-components.md#ui0106) |
| UI0107 | `src/components/dashboard/RightRailCalmRow.jsx / RightRailCalmRow` | [features/web-components](features/web-components.md#ui0107) |
| UI0108 | `src/components/dashboard/RightRailCard.jsx / RightRailCard` | [features/web-components](features/web-components.md#ui0108) |
| UI0109 | `src/components/dashboard/RightWorkflowSidebar.jsx / RightWorkflowSidebar` | [features/web-components](features/web-components.md#ui0109) |
| UI0110 | `src/components/dashboard/SidebarCard.jsx / SidebarCard` | [features/web-components](features/web-components.md#ui0110) |
| UI0111 | `src/components/dashboard/StaffRescheduleReviews.tsx / ReviewForm` | [features/web-components](features/web-components.md#ui0111) |
| UI0112 | `src/components/dashboard/StaffRescheduleReviews.tsx / ReviewsPanel` | [features/web-components](features/web-components.md#ui0112) |
| UI0113 | `src/components/dashboard/StaffRescheduleReviews.tsx / StaffRescheduleReviews` | [features/web-components](features/web-components.md#ui0113) |
| UI0114 | `src/components/dashboard/TodoListCard.jsx / TodoListCard` | [features/web-components](features/web-components.md#ui0114) |
| UI0115 | `src/components/dashboard/TomorrowRemindersCard.jsx / TomorrowRemindersCard` | [features/web-components](features/web-components.md#ui0115) |
| UI0116 | `src/components/dashboard/UtilityTabs.jsx / UtilityTabs` | [features/web-components](features/web-components.md#ui0116) |
| UI0117 | `src/components/dashboard/WaitlistCard.jsx / WaitlistCard` | [features/web-components](features/web-components.md#ui0117) |
| UI0118 | `src/components/dashboard/WeekOverviewCard.jsx / WeekOverviewCard` | [features/web-components](features/web-components.md#ui0118) |
| UI0119 | `src/components/dashboard/WeeklyRevenueCard.jsx / WeeklyRevenueCard` | [features/web-components](features/web-components.md#ui0119) |
| UI0120 | `src/components/dashboard/WhatsAppInboxCard.jsx / WhatsAppInboxCard` | [features/web-components](features/web-components.md#ui0120) |
| UI0121 | `src/components/dashboard/WorkflowStatusStrip.jsx / WorkflowStatusStrip` | [features/web-components](features/web-components.md#ui0121) |
| UI0122 | `src/components/dev/BookingWizardShellPreview.jsx / BookingWizardShellPreview` | [features/web-components](features/web-components.md#ui0122) |
| UI0123 | `src/components/dev/ComposePreview.jsx / ComposePreview` | [features/web-components](features/web-components.md#ui0123) |
| UI0124 | `src/components/dev/CustomerDashboardCardsPreview.jsx / CustomerDashboardCardsPreview` | [features/web-components](features/web-components.md#ui0124) |
| UI0125 | `src/components/dev/DevConnectionBanner.jsx / DevConnectionBanner` | [features/web-components](features/web-components.md#ui0125) |
| UI0126 | `src/components/dev/NewClientPreview.jsx / NewClientPreview` | [features/web-components](features/web-components.md#ui0126) |
| UI0127 | `src/components/dev/RightRailPreview.jsx / RightRailPreview` | [features/web-components](features/web-components.md#ui0127) |
| UI0128 | `src/components/dev/UiKitchenSink.jsx / UiKitchenSink` | [features/web-components](features/web-components.md#ui0128) |
| UI0129 | `src/components/emergency/EmergencyClosureDashboardStage.jsx / EmergencyClosureDashboardStage` | [features/web-components](features/web-components.md#ui0129) |
| UI0130 | `src/components/emergency/EmergencyClosureSetupStages.jsx / EmergencyClosureSetupStages` | [features/web-components](features/web-components.md#ui0130) |
| UI0131 | `src/components/emergency/EmergencyRebookingModal.jsx / EmergencyRebookingModal` | [features/web-components](features/web-components.md#ui0131) |
| UI0132 | `src/components/layout/AppContextRow.jsx / AppContextRow` | [features/web-components](features/web-components.md#ui0132) |
| UI0133 | `src/components/layout/AppToolbar.jsx / AppToolbar` | [features/web-components](features/web-components.md#ui0133) |
| UI0134 | `src/components/layout/CalendarTabs.jsx / CalendarTabs` | [features/web-components](features/web-components.md#ui0134) |
| UI0135 | `src/components/layout/ClosedDayView.jsx / ClosedDayView` | [features/web-components](features/web-components.md#ui0135) |
| UI0136 | `src/components/layout/DayTab.jsx / DayTab` | [features/web-components](features/web-components.md#ui0136) |
| UI0137 | `src/components/layout/MobileNavStrip.jsx / MobileNavStrip` | [features/web-components](features/web-components.md#ui0137) |
| UI0138 | `src/components/layout/StaffModals.jsx / AddDogModal` | [features/web-components](features/web-components.md#ui0138) |
| UI0139 | `src/components/layout/StaffModals.jsx / BookingDetailModal` | [features/web-components](features/web-components.md#ui0139) |
| UI0140 | `src/components/layout/StaffModals.jsx / CollectionNoticeModal` | [features/web-components](features/web-components.md#ui0140) |
| UI0141 | `src/components/layout/StaffModals.jsx / DatePickerModal` | [features/web-components](features/web-components.md#ui0141) |
| UI0142 | `src/components/layout/StaffModals.jsx / DogCardModal` | [features/web-components](features/web-components.md#ui0142) |
| UI0143 | `src/components/layout/StaffModals.jsx / FreedSpaceWaitlistPrompt` | [features/web-components](features/web-components.md#ui0143) |
| UI0144 | `src/components/layout/StaffModals.jsx / HumanCardModal` | [features/web-components](features/web-components.md#ui0144) |
| UI0145 | `src/components/layout/StaffModals.jsx / NewBookingModal` | [features/web-components](features/web-components.md#ui0145) |
| UI0146 | `src/components/layout/StaffModals.jsx / NewClientWizard` | [features/web-components](features/web-components.md#ui0146) |
| UI0147 | `src/components/layout/StaffModals.jsx / StaffModals` | [features/web-components](features/web-components.md#ui0147) |
| UI0148 | `src/components/layout/StaffRoutes.jsx / BookingWizardShellPreview` | [features/web-components](features/web-components.md#ui0148) |
| UI0149 | `src/components/layout/StaffRoutes.jsx / CashUpView` | [features/web-components](features/web-components.md#ui0149) |
| UI0150 | `src/components/layout/StaffRoutes.jsx / ComposePreview` | [features/web-components](features/web-components.md#ui0150) |
| UI0151 | `src/components/layout/StaffRoutes.jsx / CustomerDashboardCardsPreview` | [features/web-components](features/web-components.md#ui0151) |
| UI0152 | `src/components/layout/StaffRoutes.jsx / DogsView` | [features/web-components](features/web-components.md#ui0152) |
| UI0153 | `src/components/layout/StaffRoutes.jsx / HumansView` | [features/web-components](features/web-components.md#ui0153) |
| UI0154 | `src/components/layout/StaffRoutes.jsx / InboxView` | [features/web-components](features/web-components.md#ui0154) |
| UI0155 | `src/components/layout/StaffRoutes.jsx / NeedsAttentionView` | [features/web-components](features/web-components.md#ui0155) |
| UI0156 | `src/components/layout/StaffRoutes.jsx / NewClientPreview` | [features/web-components](features/web-components.md#ui0156) |
| UI0157 | `src/components/layout/StaffRoutes.jsx / ReportsInsightsView` | [features/web-components](features/web-components.md#ui0157) |
| UI0158 | `src/components/layout/StaffRoutes.jsx / ReportsLayout` | [features/web-components](features/web-components.md#ui0158) |
| UI0159 | `src/components/layout/StaffRoutes.jsx / RightRailPreview` | [features/web-components](features/web-components.md#ui0159) |
| UI0160 | `src/components/layout/StaffRoutes.jsx / SettingsView` | [features/web-components](features/web-components.md#ui0160) |
| UI0161 | `src/components/layout/StaffRoutes.jsx / StaffRoutes` | [features/web-components](features/web-components.md#ui0161) |
| UI0162 | `src/components/layout/StaffRoutes.jsx / TodayView` | [features/web-components](features/web-components.md#ui0162) |
| UI0163 | `src/components/layout/StaffRoutes.jsx / WeekCalendarView` | [features/web-components](features/web-components.md#ui0163) |
| UI0164 | `src/components/layout/WeekCalendarView.jsx / BroadcastMessageModal` | [features/web-components](features/web-components.md#ui0164) |
| UI0165 | `src/components/layout/WeekCalendarView.jsx / CloseTimesDialog` | [features/web-components](features/web-components.md#ui0165) |
| UI0166 | `src/components/layout/WeekCalendarView.jsx / EmergencyRebookingModal` | [features/web-components](features/web-components.md#ui0166) |
| UI0167 | `src/components/layout/WeekCalendarView.jsx / RemindersModal` | [features/web-components](features/web-components.md#ui0167) |
| UI0168 | `src/components/layout/WeekCalendarView.jsx / TodoModal` | [features/web-components](features/web-components.md#ui0168) |
| UI0169 | `src/components/layout/WeekCalendarView.jsx / WaitlistModal` | [features/web-components](features/web-components.md#ui0169) |
| UI0170 | `src/components/layout/WeekCalendarView.jsx / WeekCalendarView` | [features/web-components](features/web-components.md#ui0170) |
| UI0171 | `src/components/modals/AddDogModal.jsx / AddDogModal` | [features/web-components](features/web-components.md#ui0171) |
| UI0172 | `src/components/modals/AddHumanModal.jsx / AddHumanModal` | [features/web-components](features/web-components.md#ui0172) |
| UI0173 | `src/components/modals/BookingDetailModal.jsx / BookingDetailModal` | [features/web-components](features/web-components.md#ui0173) |
| UI0174 | `src/components/modals/ChainBookingModal.jsx / ChainBookingModal` | [features/web-components](features/web-components.md#ui0174) |
| UI0175 | `src/components/modals/CloseTimesDialog.jsx / CloseTimesDialog` | [features/web-components](features/web-components.md#ui0175) |
| UI0176 | `src/components/modals/ConfirmDeleteModal.jsx / ConfirmDeleteModal` | [features/web-components](features/web-components.md#ui0176) |
| UI0177 | `src/components/modals/ConfirmDialog.jsx / ConfirmDialog` | [features/web-components](features/web-components.md#ui0177) |
| UI0178 | `src/components/modals/DatePickerModal.jsx / DatePickerModal` | [features/web-components](features/web-components.md#ui0178) |
| UI0179 | `src/components/modals/DogCardModal.jsx / DogCardModal` | [features/web-components](features/web-components.md#ui0179) |
| UI0180 | `src/components/modals/FreedSpaceWaitlistPrompt.jsx / FreedSpaceWaitlistPrompt` | [features/web-components](features/web-components.md#ui0180) |
| UI0181 | `src/components/modals/HumanCardModal.jsx / HumanCardModal` | [features/web-components](features/web-components.md#ui0181) |
| UI0182 | `src/components/modals/NewBookingModal.jsx / NewBookingModal` | [features/web-components](features/web-components.md#ui0182) |
| UI0183 | `src/components/modals/PhotoGalleryModal.jsx / PhotoGalleryModal` | [features/web-components](features/web-components.md#ui0183) |
| UI0184 | `src/components/modals/PhotoLightbox.jsx / PhotoLightbox` | [features/web-components](features/web-components.md#ui0184) |
| UI0185 | `src/components/modals/PhotoUploadModal.jsx / PhotoUploadModal` | [features/web-components](features/web-components.md#ui0185) |
| UI0186 | `src/components/modals/RecurringBookingModal.jsx / RecurringBookingModal` | [features/web-components](features/web-components.md#ui0186) |
| UI0187 | `src/components/modals/RemindersModal.jsx / RemindersModal` | [features/web-components](features/web-components.md#ui0187) |
| UI0188 | `src/components/modals/RescheduleModal.jsx / RescheduleModal` | [features/web-components](features/web-components.md#ui0188) |
| UI0189 | `src/components/modals/TodoModal.jsx / ClosureRearrangementTodo` | [features/web-components](features/web-components.md#ui0189) |
| UI0190 | `src/components/modals/TodoModal.jsx / RescheduleRequestTodo` | [features/web-components](features/web-components.md#ui0190) |
| UI0191 | `src/components/modals/TodoModal.jsx / TodoModal` | [features/web-components](features/web-components.md#ui0191) |
| UI0192 | `src/components/modals/TodoModal.jsx / UnavailableTypedTodo` | [features/web-components](features/web-components.md#ui0192) |
| UI0193 | `src/components/modals/WaitlistModal.jsx / WaitlistModal` | [features/web-components](features/web-components.md#ui0193) |
| UI0194 | `src/components/modals/booking-detail/AppointmentDetailsCard.jsx / AppointmentDetailsCard` | [features/web-components](features/web-components.md#ui0194) |
| UI0195 | `src/components/modals/booking-detail/BookingActions.jsx / BookingActions` | [features/web-components](features/web-components.md#ui0195) |
| UI0196 | `src/components/modals/booking-detail/BookingAlerts.jsx / BookingAlerts` | [features/web-components](features/web-components.md#ui0196) |
| UI0197 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / BookingDetailOverlays` | [features/web-components](features/web-components.md#ui0197) |
| UI0198 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / DatePickerModal` | [features/web-components](features/web-components.md#ui0198) |
| UI0199 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / PhotoUploadModal` | [features/web-components](features/web-components.md#ui0199) |
| UI0200 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / RecurringBookingModal` | [features/web-components](features/web-components.md#ui0200) |
| UI0201 | `src/components/modals/booking-detail/BookingDetailOverlays.jsx / RescheduleModal` | [features/web-components](features/web-components.md#ui0201) |
| UI0202 | `src/components/modals/booking-detail/BookingHeader.jsx / BookingHeader` | [features/web-components](features/web-components.md#ui0202) |
| UI0203 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / BookingMetaFooters` | [features/web-components](features/web-components.md#ui0203) |
| UI0204 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / ConfirmedFooter` | [features/web-components](features/web-components.md#ui0204) |
| UI0205 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / CreatedByFooter` | [features/web-components](features/web-components.md#ui0205) |
| UI0206 | `src/components/modals/booking-detail/BookingMetaFooters.jsx / OverrideAuditFooter` | [features/web-components](features/web-components.md#ui0206) |
| UI0207 | `src/components/modals/booking-detail/BookingReminderModal.jsx / BookingReminderModal` | [features/web-components](features/web-components.md#ui0207) |
| UI0208 | `src/components/modals/booking-detail/BookingReminderModal.jsx / SendReminderModal` | [features/web-components](features/web-components.md#ui0208) |
| UI0209 | `src/components/modals/booking-detail/BookingStatusBar.jsx / BookingStatusBar` | [features/web-components](features/web-components.md#ui0209) |
| UI0210 | `src/components/modals/booking-detail/DeliveryFailureCard.jsx / DeliveryFailureCard` | [features/web-components](features/web-components.md#ui0210) |
| UI0211 | `src/components/modals/booking-detail/DepositSection.jsx / DepositSection` | [features/web-components](features/web-components.md#ui0211) |
| UI0212 | `src/components/modals/booking-detail/ExitConfirmDialog.jsx / ExitConfirmDialog` | [features/web-components](features/web-components.md#ui0212) |
| UI0213 | `src/components/modals/booking-detail/PaymentHistoryPanel.jsx / PaymentHistoryPanel` | [features/web-components](features/web-components.md#ui0213) |
| UI0214 | `src/components/modals/booking-detail/PaymentStateSection.jsx / PaymentStateSection` | [features/web-components](features/web-components.md#ui0214) |
| UI0215 | `src/components/modals/booking-detail/PickupPersonField.jsx / PickupPersonField` | [features/web-components](features/web-components.md#ui0215) |
| UI0216 | `src/components/modals/booking-detail/ReminderCard.jsx / ReminderCard` | [features/web-components](features/web-components.md#ui0216) |
| UI0217 | `src/components/modals/booking-detail/ReminderCard.jsx / StatusIcon` | [features/web-components](features/web-components.md#ui0217) |
| UI0218 | `src/components/modals/booking-detail/ServicesAddonsCard.jsx / ServicesAddonsCard` | [features/web-components](features/web-components.md#ui0218) |
| UI0219 | `src/components/modals/booking-detail/ServicesPaymentCard.jsx / ServicesPaymentCard` | [features/web-components](features/web-components.md#ui0219) |
| UI0220 | `src/components/modals/booking-detail/shared.jsx / CardRow` | [features/web-components](features/web-components.md#ui0220) |
| UI0221 | `src/components/modals/booking-detail/shared.jsx / DetailRow` | [features/web-components](features/web-components.md#ui0221) |
| UI0222 | `src/components/modals/booking-detail/shared.jsx / FinanceLabel` | [features/web-components](features/web-components.md#ui0222) |
| UI0223 | `src/components/modals/booking-detail/shared.jsx / LogisticsLabel` | [features/web-components](features/web-components.md#ui0223) |
| UI0224 | `src/components/modals/booking-detail/shared.jsx / Row` | [features/web-components](features/web-components.md#ui0224) |
| UI0225 | `src/components/modals/booking-detail/shared.jsx / SectionCard` | [features/web-components](features/web-components.md#ui0225) |
| UI0226 | `src/components/modals/collection-notice/CollectionNoticeModal.jsx / CollectionNoticeModal` | [features/web-components](features/web-components.md#ui0226) |
| UI0227 | `src/components/modals/day-closure/BroadcastMessageModal.jsx / BroadcastMessageModal` | [features/web-components](features/web-components.md#ui0227) |
| UI0228 | `src/components/modals/dog-card/ConfirmReportedSize.jsx / ConfirmReportedSize` | [features/web-components](features/web-components.md#ui0228) |
| UI0229 | `src/components/modals/dog-card/DogCardActions.jsx / DogCardActions` | [features/web-components](features/web-components.md#ui0229) |
| UI0230 | `src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardLoading` | [features/web-components](features/web-components.md#ui0230) |
| UI0231 | `src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardNotFound` | [features/web-components](features/web-components.md#ui0231) |
| UI0232 | `src/components/modals/dog-card/DogCardHeader.jsx / DogCardHeader` | [features/web-components](features/web-components.md#ui0232) |
| UI0233 | `src/components/modals/dog-card/DogChainBooking.jsx / ChainBookingModal` | [features/web-components](features/web-components.md#ui0233) |
| UI0234 | `src/components/modals/dog-card/DogChainBooking.jsx / DogChainBooking` | [features/web-components](features/web-components.md#ui0234) |
| UI0235 | `src/components/modals/dog-card/DogDetailsSection.jsx / DogDetailsSection` | [features/web-components](features/web-components.md#ui0235) |
| UI0236 | `src/components/modals/dog-card/DogPhotoGallery.jsx / DogPhotoGallery` | [features/web-components](features/web-components.md#ui0236) |
| UI0237 | `src/components/modals/dog-card/DogProfile.jsx / AboutDog` | [features/web-components](features/web-components.md#ui0237) |
| UI0238 | `src/components/modals/dog-card/DogProfile.jsx / DogProfile` | [features/web-components](features/web-components.md#ui0238) |
| UI0239 | `src/components/modals/dog-card/DogProfile.jsx / HandlingAlerts` | [features/web-components](features/web-components.md#ui0239) |
| UI0240 | `src/components/modals/dog-card/GroomingHistory.jsx / GroomingHistory` | [features/web-components](features/web-components.md#ui0240) |
| UI0241 | `src/components/modals/dog-card/LastGroomPhoto.jsx / LastGroomPhoto` | [features/web-components](features/web-components.md#ui0241) |
| UI0242 | `src/components/modals/human-card/AiMessagingPanel.jsx / AiMessagingPanel` | [features/web-components](features/web-components.md#ui0242) |
| UI0243 | `src/components/modals/human-card/AtAGlanceStrip.jsx / AtAGlanceStrip` | [features/web-components](features/web-components.md#ui0243) |
| UI0244 | `src/components/modals/human-card/AtAGlanceStrip.jsx / Tile` | [features/web-components](features/web-components.md#ui0244) |
| UI0245 | `src/components/modals/human-card/BookingRulesPanel.jsx / BookingRulesPanel` | [features/web-components](features/web-components.md#ui0245) |
| UI0246 | `src/components/modals/human-card/BookingRulesPanel.jsx / SlotRow` | [features/web-components](features/web-components.md#ui0246) |
| UI0247 | `src/components/modals/human-card/BookingRulesPanel.jsx / SlotSection` | [features/web-components](features/web-components.md#ui0247) |
| UI0248 | `src/components/modals/human-card/CancellationHistoryPanel.tsx / CancellationHistoryPanel` | [features/web-components](features/web-components.md#ui0248) |
| UI0249 | `src/components/modals/human-card/ContactPanel.jsx / ContactPanel` | [features/web-components](features/web-components.md#ui0249) |
| UI0250 | `src/components/modals/human-card/ContactPanel.jsx / FieldInput` | [features/web-components](features/web-components.md#ui0250) |
| UI0251 | `src/components/modals/human-card/ContactPanel.jsx / InlineRow` | [features/web-components](features/web-components.md#ui0251) |
| UI0252 | `src/components/modals/human-card/DogPill.jsx / DogPill` | [features/web-components](features/web-components.md#ui0252) |
| UI0253 | `src/components/modals/human-card/DogsPanel.jsx / DogRow` | [features/web-components](features/web-components.md#ui0253) |
| UI0254 | `src/components/modals/human-card/DogsPanel.jsx / DogsPanel` | [features/web-components](features/web-components.md#ui0254) |
| UI0255 | `src/components/modals/human-card/HumanBookingHistory.jsx / HumanBookingHistory` | [features/web-components](features/web-components.md#ui0255) |
| UI0256 | `src/components/modals/human-card/HumanCardConfirmDialogs.jsx / HumanCardConfirmDialogs` | [features/web-components](features/web-components.md#ui0256) |
| UI0257 | `src/components/modals/human-card/HumanCardFallbacks.jsx / HumanCardPending` | [features/web-components](features/web-components.md#ui0257) |
| UI0258 | `src/components/modals/human-card/HumanEditFooter.jsx / HumanEditFooter` | [features/web-components](features/web-components.md#ui0258) |
| UI0259 | `src/components/modals/human-card/HumanEventTimeline.jsx / HumanEventTimeline` | [features/web-components](features/web-components.md#ui0259) |
| UI0260 | `src/components/modals/human-card/HumanHeader.jsx / HumanHeader` | [features/web-components](features/web-components.md#ui0260) |
| UI0261 | `src/components/modals/human-card/LinkDogActions.jsx / LinkDogActions` | [features/web-components](features/web-components.md#ui0261) |
| UI0262 | `src/components/modals/human-card/MergeHumanDialog.jsx / CompareColumn` | [features/web-components](features/web-components.md#ui0262) |
| UI0263 | `src/components/modals/human-card/MergeHumanDialog.jsx / MergeHumanDialog` | [features/web-components](features/web-components.md#ui0263) |
| UI0264 | `src/components/modals/human-card/MobileNewBookingBar.jsx / MobileNewBookingBar` | [features/web-components](features/web-components.md#ui0264) |
| UI0265 | `src/components/modals/human-card/NoShowHistoryPanel.tsx / NoShowHistoryPanel` | [features/web-components](features/web-components.md#ui0265) |
| UI0266 | `src/components/modals/human-card/NotesPanel.jsx / NotesPanel` | [features/web-components](features/web-components.md#ui0266) |
| UI0267 | `src/components/modals/human-card/PreferredContactPanel.jsx / Icon` | [features/web-components](features/web-components.md#ui0267) |
| UI0268 | `src/components/modals/human-card/PreferredContactPanel.jsx / PreferredContactPanel` | [features/web-components](features/web-components.md#ui0268) |
| UI0269 | `src/components/modals/human-card/RejectSignupDialog.jsx / RejectSignupDialog` | [features/web-components](features/web-components.md#ui0269) |
| UI0270 | `src/components/modals/human-card/SignupLinkDialogs.jsx / ClaimSignupDialog` | [features/web-components](features/web-components.md#ui0270) |
| UI0271 | `src/components/modals/human-card/SignupLinkDialogs.jsx / PhoneLinkSignupDialog` | [features/web-components](features/web-components.md#ui0271) |
| UI0272 | `src/components/modals/human-card/SignupLinkDialogs.jsx / SignupLinkDialogs` | [features/web-components](features/web-components.md#ui0272) |
| UI0273 | `src/components/modals/human-card/SocialMediaPanel.jsx / HandleInput` | [features/web-components](features/web-components.md#ui0273) |
| UI0274 | `src/components/modals/human-card/SocialMediaPanel.jsx / Pill` | [features/web-components](features/web-components.md#ui0274) |
| UI0275 | `src/components/modals/human-card/SocialMediaPanel.jsx / SocialMediaPanel` | [features/web-components](features/web-components.md#ui0275) |
| UI0276 | `src/components/modals/human-card/WhatsAppStopNotice.jsx / WhatsAppStopNotice` | [features/web-components](features/web-components.md#ui0276) |
| UI0277 | `src/components/modals/new-booking/AvailabilityCalendar.jsx / AvailabilityCalendar` | [features/web-components](features/web-components.md#ui0277) |
| UI0278 | `src/components/modals/new-booking/BookingActions.jsx / BookingActions` | [features/web-components](features/web-components.md#ui0278) |
| UI0279 | `src/components/modals/new-booking/BookingConfirmationSection.jsx / BookingConfirmationSection` | [features/web-components](features/web-components.md#ui0279) |
| UI0280 | `src/components/modals/new-booking/BookingFormFields.jsx / BookingFormFields` | [features/web-components](features/web-components.md#ui0280) |
| UI0281 | `src/components/modals/new-booking/BookingReceipt.jsx / BookingReceipt` | [features/web-components](features/web-components.md#ui0281) |
| UI0282 | `src/components/modals/new-booking/DogSearchSection.jsx / DogSearchSection` | [features/web-components](features/web-components.md#ui0282) |
| UI0283 | `src/components/modals/new-booking/NotifyRecipientsDialog.jsx / NotifyRecipientsDialog` | [features/web-components](features/web-components.md#ui0283) |
| UI0284 | `src/components/modals/new-booking/NotifyRecipientsDialog.jsx / Row` | [features/web-components](features/web-components.md#ui0284) |
| UI0285 | `src/components/modals/new-booking/TimeSlotPicker.jsx / TimeSlotPicker` | [features/web-components](features/web-components.md#ui0285) |
| UI0286 | `src/components/modals/new-client/NewClientWizard.jsx / NewClientWizard` | [features/web-components](features/web-components.md#ui0286) |
| UI0287 | `src/components/modals/new-client/ServiceAddonsPicker.jsx / ServiceAddonsPicker` | [features/web-components](features/web-components.md#ui0287) |
| UI0288 | `src/components/modals/new-client/StepCustomer.jsx / StepCustomer` | [features/web-components](features/web-components.md#ui0288) |
| UI0289 | `src/components/modals/new-client/StepDogs.jsx / StepDogs` | [features/web-components](features/web-components.md#ui0289) |
| UI0290 | `src/components/modals/new-client/StepFirstBooking.jsx / StepFirstBooking` | [features/web-components](features/web-components.md#ui0290) |
| UI0291 | `src/components/modals/send-reminder/EmailComposer.jsx / EmailComposer` | [features/web-components](features/web-components.md#ui0291) |
| UI0292 | `src/components/modals/send-reminder/SendReminderModal.jsx / ChannelPill` | [features/web-components](features/web-components.md#ui0292) |
| UI0293 | `src/components/modals/send-reminder/SendReminderModal.jsx / SendReminderModal` | [features/web-components](features/web-components.md#ui0293) |
| UI0294 | `src/components/modals/send-reminder/SmsComposer.jsx / SmsComposer` | [features/web-components](features/web-components.md#ui0294) |
| UI0295 | `src/components/modals/send-reminder/WhatsAppComposer.jsx / WhatsAppComposer` | [features/web-components](features/web-components.md#ui0295) |
| UI0296 | `src/components/modals/shared/TrustedHumansPanel.jsx / TrustedHumansPanel` | [features/web-components](features/web-components.md#ui0296) |
| UI0297 | `src/components/modals/shared/TrustedHumansPanel.jsx / TrustedRow` | [features/web-components](features/web-components.md#ui0297) |
| UI0298 | `src/components/modals/shell/HeaderIconButton.jsx / HeaderIconButton` | [features/web-components](features/web-components.md#ui0298) |
| UI0299 | `src/components/modals/shell/OverflowMenu.jsx / OverflowMenu` | [features/web-components](features/web-components.md#ui0299) |
| UI0300 | `src/components/modals/shell/PanelShell.jsx / PanelShell` | [features/web-components](features/web-components.md#ui0300) |
| UI0301 | `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx / ReenableMovedRecords` | [features/web-components](features/web-components.md#ui0301) |
| UI0302 | `src/components/modals/whatsapp-reenable/ReenableNotices.jsx / ReenableAlert` | [features/web-components](features/web-components.md#ui0302) |
| UI0303 | `src/components/modals/whatsapp-reenable/ReenableNotices.jsx / ReenableNotice` | [features/web-components](features/web-components.md#ui0303) |
| UI0304 | `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx / ReenableScopeList` | [features/web-components](features/web-components.md#ui0304) |
| UI0305 | `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx / ScopeRow` | [features/web-components](features/web-components.md#ui0305) |
| UI0306 | `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx / ReenableWhatsAppDialog` | [features/web-components](features/web-components.md#ui0306) |
| UI0307 | `src/components/shared/BreedCombobox.jsx / BreedCombobox` | [features/web-components](features/web-components.md#ui0307) |
| UI0308 | `src/components/shared/ConfirmDialog.jsx / ConfirmDialog` | [features/web-components](features/web-components.md#ui0308) |
| UI0309 | `src/components/shared/DrawerShell.tsx / DrawerShell` | [features/web-components](features/web-components.md#ui0309) |
| UI0310 | `src/components/shared/PullToRefresh.jsx / PullToRefresh` | [features/web-components](features/web-components.md#ui0310) |
| UI0311 | `src/components/shared/SkeletonCard.jsx / SkeletonCard` | [features/web-components](features/web-components.md#ui0311) |
| UI0312 | `src/components/shared/StaffDogPhoto.jsx / StaffDogPhoto` | [features/web-components](features/web-components.md#ui0312) |
| UI0313 | `src/components/shared/useReschedulePrompt.jsx / useReschedulePrompt` | [features/web-components](features/web-components.md#ui0313) |
| UI0314 | `src/components/ui/AccessibleModal.tsx / AccessibleModal` | [features/web-components](features/web-components.md#ui0314) |
| UI0315 | `src/components/ui/AccessibleModal.tsx / ModalDialog` | [features/web-components](features/web-components.md#ui0315) |
| UI0316 | `src/components/ui/Badge.jsx / Badge` | [features/web-components](features/web-components.md#ui0316) |
| UI0317 | `src/components/ui/BookingStatusBadge.tsx / BookingStatusBadge` | [features/web-components](features/web-components.md#ui0317) |
| UI0318 | `src/components/ui/BrandStripe.jsx / BrandStripe` | [features/web-components](features/web-components.md#ui0318) |
| UI0319 | `src/components/ui/Button.jsx / Button` | [features/web-components](features/web-components.md#ui0319) |
| UI0320 | `src/components/ui/Card.jsx / Card` | [features/web-components](features/web-components.md#ui0320) |
| UI0321 | `src/components/ui/DayCard.jsx / DayCard` | [features/web-components](features/web-components.md#ui0321) |
| UI0322 | `src/components/ui/DayCard.jsx / DayCardStep` | [features/web-components](features/web-components.md#ui0322) |
| UI0323 | `src/components/ui/EmptyState.jsx / EmptyState` | [features/web-components](features/web-components.md#ui0323) |
| UI0324 | `src/components/ui/ErrorBanner.jsx / ErrorBanner` | [features/web-components](features/web-components.md#ui0324) |
| UI0325 | `src/components/ui/ErrorBoundary.jsx / ErrorBoundary` | [features/web-components](features/web-components.md#ui0325) |
| UI0326 | `src/components/ui/Field.jsx / Field` | [features/web-components](features/web-components.md#ui0326) |
| UI0327 | `src/components/ui/IconButton.jsx / IconButton` | [features/web-components](features/web-components.md#ui0327) |
| UI0328 | `src/components/ui/InlineError.jsx / InlineError` | [features/web-components](features/web-components.md#ui0328) |
| UI0329 | `src/components/ui/Input.jsx / Input` | [features/web-components](features/web-components.md#ui0329) |
| UI0330 | `src/components/ui/LoadingSpinner.jsx / LoadingSpinner` | [features/web-components](features/web-components.md#ui0330) |
| UI0331 | `src/components/ui/MenuItem.jsx / MenuItem` | [features/web-components](features/web-components.md#ui0331) |
| UI0332 | `src/components/ui/MetricBar.jsx / MetricBar` | [features/web-components](features/web-components.md#ui0332) |
| UI0333 | `src/components/ui/ModalShell.jsx / ModalShell` | [features/web-components](features/web-components.md#ui0333) |
| UI0334 | `src/components/ui/NetworkOfflineBanner.jsx / NetworkOfflineBanner` | [features/web-components](features/web-components.md#ui0334) |
| UI0335 | `src/components/ui/OfflineDemoBanner.jsx / OfflineDemoBanner` | [features/web-components](features/web-components.md#ui0335) |
| UI0336 | `src/components/ui/PageHeader.jsx / PageHeader` | [features/web-components](features/web-components.md#ui0336) |
| UI0337 | `src/components/ui/PageShell.jsx / CenteredScreen` | [features/web-components](features/web-components.md#ui0337) |
| UI0338 | `src/components/ui/PageShell.jsx / PortalCard` | [features/web-components](features/web-components.md#ui0338) |
| UI0339 | `src/components/ui/ProfileStates.jsx / ProfileLoading` | [features/web-components](features/web-components.md#ui0339) |
| UI0340 | `src/components/ui/ProfileStates.jsx / ProfileUnavailable` | [features/web-components](features/web-components.md#ui0340) |
| UI0341 | `src/components/ui/SafetyAlertChip.jsx / SafetyAlertChip` | [features/web-components](features/web-components.md#ui0341) |
| UI0342 | `src/components/ui/ScribbleUnderline.jsx / ScribbleUnderline` | [features/web-components](features/web-components.md#ui0342) |
| UI0343 | `src/components/ui/SectionLabel.jsx / SectionLabel` | [features/web-components](features/web-components.md#ui0343) |
| UI0344 | `src/components/ui/Select.jsx / Select` | [features/web-components](features/web-components.md#ui0344) |
| UI0345 | `src/components/ui/ServiceMascot.jsx / ServiceMascot` | [features/web-components](features/web-components.md#ui0345) |
| UI0346 | `src/components/ui/SizeDot.jsx / SizeDot` | [features/web-components](features/web-components.md#ui0346) |
| UI0347 | `src/components/ui/SizeTag.jsx / SizeTag` | [features/web-components](features/web-components.md#ui0347) |
| UI0348 | `src/components/ui/Spinner.jsx / Spinner` | [features/web-components](features/web-components.md#ui0348) |
| UI0349 | `src/components/ui/StackPile.jsx / StackPile` | [features/web-components](features/web-components.md#ui0349) |
| UI0350 | `src/components/ui/StatusPill.jsx / StatusPill` | [features/web-components](features/web-components.md#ui0350) |
| UI0351 | `src/components/ui/Textarea.jsx / Textarea` | [features/web-components](features/web-components.md#ui0351) |
| UI0352 | `src/components/ui/ToggleChip.jsx / ToggleChip` | [features/web-components](features/web-components.md#ui0352) |
| UI0353 | `src/components/views/DogsView.jsx / DogsView` | [features/web-components](features/web-components.md#ui0353) |
| UI0354 | `src/components/views/HumansView.jsx / HumanDogPanel` | [features/web-components](features/web-components.md#ui0354) |
| UI0355 | `src/components/views/HumansView.jsx / HumansView` | [features/web-components](features/web-components.md#ui0355) |
| UI0356 | `src/components/views/NeedsAttentionView.jsx / NeedsAttentionView` | [features/web-components](features/web-components.md#ui0356) |
| UI0357 | `src/components/views/SettingsView.jsx / SettingsView` | [features/web-components](features/web-components.md#ui0357) |
| UI0358 | `src/components/views/TodayView.jsx / TodayView` | [features/web-components](features/web-components.md#ui0358) |
| UI0359 | `src/components/views/booking-workspace/BookingActionsPane.jsx / BookingActionsPane` | [features/web-components](features/web-components.md#ui0359) |
| UI0360 | `src/components/views/booking-workspace/BookingPane.jsx / BookingPane` | [features/web-components](features/web-components.md#ui0360) |
| UI0361 | `src/components/views/booking-workspace/DogServicePicker.jsx / DogServicePicker` | [features/web-components](features/web-components.md#ui0361) |
| UI0362 | `src/components/views/directory/AlphabetRail.jsx / AlphabetRail` | [features/web-components](features/web-components.md#ui0362) |
| UI0363 | `src/components/views/directory/DirectoryHeaderKey.jsx / DirectoryHeaderKey` | [features/web-components](features/web-components.md#ui0363) |
| UI0364 | `src/components/views/directory/DogDirectoryCard.jsx / DogDirectoryCard` | [features/web-components](features/web-components.md#ui0364) |
| UI0365 | `src/components/views/directory/SafetyAlertPopover.jsx / SafetyAlertPopover` | [features/web-components](features/web-components.md#ui0365) |
| UI0366 | `src/components/views/humans/SignupApprovalQueue.tsx / SignupApprovalQueue` | [features/web-components](features/web-components.md#ui0366) |
| UI0367 | `src/components/views/humans/SignupDecline.tsx / DeclineConfirm` | [features/web-components](features/web-components.md#ui0367) |
| UI0368 | `src/components/views/humans/SignupDecline.tsx / DeclineOutcome` | [features/web-components](features/web-components.md#ui0368) |
| UI0369 | `src/components/views/humans/SignupReviewPanel.tsx / SignupReviewPanel` | [features/web-components](features/web-components.md#ui0369) |
| UI0370 | `src/components/views/inbox/InitialsAvatar.jsx / InitialsAvatar` | [features/web-components](features/web-components.md#ui0370) |
| UI0371 | `src/components/views/inbox/MarkCompleteButton.jsx / MarkCompleteButton` | [features/web-components](features/web-components.md#ui0371) |
| UI0372 | `src/components/views/inbox/RiskPill.jsx / RiskPill` | [features/web-components](features/web-components.md#ui0372) |
| UI0373 | `src/components/views/inbox/appointment/AppointmentSummary.jsx / AppointmentSummary` | [features/web-components](features/web-components.md#ui0373) |
| UI0374 | `src/components/views/inbox/compose-new/ComposeNewModal.jsx / ComposeNewModal` | [features/web-components](features/web-components.md#ui0374) |
| UI0375 | `src/components/views/inbox/compose-new/ComposeNewModal.jsx / SMSComposer` | [features/web-components](features/web-components.md#ui0375) |
| UI0376 | `src/components/views/inbox/compose-new/ComposeNewModal.jsx / WindowOpenPanel` | [features/web-components](features/web-components.md#ui0376) |
| UI0377 | `src/components/views/inbox/conversation-list/ConversationListItem.jsx / ConversationListItem` | [features/web-components](features/web-components.md#ui0377) |
| UI0378 | `src/components/views/inbox/customer-context/CustomerContextPanel.jsx / CustomerContextPanel` | [features/web-components](features/web-components.md#ui0378) |
| UI0379 | `src/components/views/inbox/customer-context/CustomerContextPanel.jsx / NoteCard` | [features/web-components](features/web-components.md#ui0379) |
| UI0380 | `src/components/views/inbox/customer-context/DogSummaryCard.jsx / DogSummaryCard` | [features/web-components](features/web-components.md#ui0380) |
| UI0381 | `src/components/views/inbox/customer-context/GroomTimeline.jsx / GroomTimeline` | [features/web-components](features/web-components.md#ui0381) |
| UI0382 | `src/components/views/inbox/customer-context/TrustedHumansChips.jsx / TrustedHumansChips` | [features/web-components](features/web-components.md#ui0382) |
| UI0383 | `src/components/views/inbox/thread/BookingActionPanel.jsx / BookingActionPanel` | [features/web-components](features/web-components.md#ui0383) |
| UI0384 | `src/components/views/inbox/thread/BookingCapacityPreview.jsx / BookingCapacityPreview` | [features/web-components](features/web-components.md#ui0384) |
| UI0385 | `src/components/views/inbox/thread/BookingCreatedCard.jsx / BookingCreatedCard` | [features/web-components](features/web-components.md#ui0385) |
| UI0386 | `src/components/views/inbox/thread/CareReview.jsx / CareReview` | [features/web-components](features/web-components.md#ui0386) |
| UI0387 | `src/components/views/inbox/thread/ComposePanel.jsx / ComposePanel` | [features/web-components](features/web-components.md#ui0387) |
| UI0388 | `src/components/views/inbox/thread/DraftPanel.jsx / DraftPanel` | [features/web-components](features/web-components.md#ui0388) |
| UI0389 | `src/components/views/inbox/thread/FlowBookingCard.jsx / FlowBookingCard` | [features/web-components](features/web-components.md#ui0389) |
| UI0390 | `src/components/views/inbox/thread/GenerateReplyButton.jsx / GenerateReplyButton` | [features/web-components](features/web-components.md#ui0390) |
| UI0391 | `src/components/views/inbox/thread/InboundMediaAudio.jsx / InboundMediaAudio` | [features/web-components](features/web-components.md#ui0391) |
| UI0392 | `src/components/views/inbox/thread/InboundMediaImage.jsx / InboundMediaImage` | [features/web-components](features/web-components.md#ui0392) |
| UI0393 | `src/components/views/inbox/thread/InboundMediaLoader.jsx / InboundMediaLoader` | [features/web-components](features/web-components.md#ui0393) |
| UI0394 | `src/components/views/inbox/thread/InboundMediaVideo.jsx / InboundMediaVideo` | [features/web-components](features/web-components.md#ui0394) |
| UI0395 | `src/components/views/inbox/thread/MediaChip.jsx / MediaChip` | [features/web-components](features/web-components.md#ui0395) |
| UI0396 | `src/components/views/inbox/thread/MessageBubble.jsx / MessageBubble` | [features/web-components](features/web-components.md#ui0396) |
| UI0397 | `src/components/views/inbox/thread/NumberStoppedBanner.jsx / NumberStoppedBanner` | [features/web-components](features/web-components.md#ui0397) |
| UI0398 | `src/components/views/inbox/thread/ReactionLine.jsx / ReactionLine` | [features/web-components](features/web-components.md#ui0398) |
| UI0399 | `src/components/views/inbox/thread/StaffBookedNote.jsx / StaffBookedNote` | [features/web-components](features/web-components.md#ui0399) |
| UI0400 | `src/components/views/inbox/thread/StoredInboundMedia.jsx / StoredInboundMedia` | [features/web-components](features/web-components.md#ui0400) |
| UI0401 | `src/components/views/inbox/thread/TemplatePicker.jsx / TemplatePicker` | [features/web-components](features/web-components.md#ui0401) |
| UI0402 | `src/components/views/inbox/thread/UnstoredInboundMedia.jsx / UnstoredInboundMedia` | [features/web-components](features/web-components.md#ui0402) |
| UI0403 | `src/components/views/inbox/thread/WhyHeldExplainer.jsx / WhyHeldExplainer` | [features/web-components](features/web-components.md#ui0403) |
| UI0404 | `src/components/views/inbox/thread/WindowClosedBanner.jsx / WindowClosedBanner` | [features/web-components](features/web-components.md#ui0404) |
| UI0405 | `src/components/views/inbox/workspace/BookingCustomerPane.jsx / BookingCustomerPane` | [features/web-components](features/web-components.md#ui0405) |
| UI0406 | `src/components/views/inbox/workspace/ConversationPane.jsx / ConversationPane` | [features/web-components](features/web-components.md#ui0406) |
| UI0407 | `src/components/views/inbox/workspace/InboxMenu.jsx / InboxMenu` | [features/web-components](features/web-components.md#ui0407) |
| UI0408 | `src/components/views/inbox/workspace/InboxWorkspaceController.jsx / InboxView` | [features/web-components](features/web-components.md#ui0408) |
| UI0409 | `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx / InboxWorkspaceShell` | [features/web-components](features/web-components.md#ui0409) |
| UI0410 | `src/components/views/inbox/workspace/SelectionSummary.jsx / SelectionSummary` | [features/web-components](features/web-components.md#ui0410) |
| UI0411 | `src/components/views/inbox/workspace/ThreadPane.jsx / ThreadPane` | [features/web-components](features/web-components.md#ui0411) |
| UI0412 | `src/components/views/reports/BookingHealth.jsx / BookingHealth` | [features/web-components](features/web-components.md#ui0412) |
| UI0413 | `src/components/views/reports/CapacityPreventedReport.jsx / CapacityPreventedReport` | [features/web-components](features/web-components.md#ui0413) |
| UI0414 | `src/components/views/reports/CashUpView.jsx / CashUpView` | [features/web-components](features/web-components.md#ui0414) |
| UI0415 | `src/components/views/reports/CollectedByMethodReport.jsx / CollectedByMethodReport` | [features/web-components](features/web-components.md#ui0415) |
| UI0416 | `src/components/views/reports/CustomerRanking.jsx / CustomerRanking` | [features/web-components](features/web-components.md#ui0416) |
| UI0417 | `src/components/views/reports/DemandPattern.jsx / DemandPattern` | [features/web-components](features/web-components.md#ui0417) |
| UI0418 | `src/components/views/reports/FunnelReport.jsx / FunnelReport` | [features/web-components](features/web-components.md#ui0418) |
| UI0419 | `src/components/views/reports/KeyInsights.jsx / KeyInsights` | [features/web-components](features/web-components.md#ui0419) |
| UI0420 | `src/components/views/reports/OutcomesReport.jsx / OutcomesReport` | [features/web-components](features/web-components.md#ui0420) |
| UI0421 | `src/components/views/reports/ReportsBacklog.jsx / ReportsBacklog` | [features/web-components](features/web-components.md#ui0421) |
| UI0422 | `src/components/views/reports/ReportsInsightsView.jsx / ReportsInsightsView` | [features/web-components](features/web-components.md#ui0422) |
| UI0423 | `src/components/views/reports/ReportsLayout.jsx / ReportsLayout` | [features/web-components](features/web-components.md#ui0423) |
| UI0424 | `src/components/views/reports/RetentionReport.jsx / RetentionReport` | [features/web-components](features/web-components.md#ui0424) |
| UI0425 | `src/components/views/reports/RevenueTrend.jsx / RevenueTrend` | [features/web-components](features/web-components.md#ui0425) |
| UI0426 | `src/components/views/reports/ServiceMix.jsx / ServiceMix` | [features/web-components](features/web-components.md#ui0426) |
| UI0427 | `src/components/views/reports/ServiceValueReport.jsx / ServiceValueReport` | [features/web-components](features/web-components.md#ui0427) |
| UI0428 | `src/components/views/reports/SlotFillReport.jsx / SlotFillReport` | [features/web-components](features/web-components.md#ui0428) |
| UI0429 | `src/components/views/reports/SourceMixReport.jsx / SourceMixReport` | [features/web-components](features/web-components.md#ui0429) |
| UI0430 | `src/components/views/reports/WeeklyCashUp.jsx / CashUpDayCard` | [features/web-components](features/web-components.md#ui0430) |
| UI0431 | `src/components/views/reports/WeeklyCashUp.jsx / WeeklyCashUp` | [features/web-components](features/web-components.md#ui0431) |
| UI0432 | `src/components/views/settings/AccountSettings.jsx / AccountSettings` | [features/web-components](features/web-components.md#ui0432) |
| UI0433 | `src/components/views/settings/AiWhatsAppSettings.jsx / AiWhatsAppSettings` | [features/web-components](features/web-components.md#ui0433) |
| UI0434 | `src/components/views/settings/BookingRulesSettings.jsx / BookingRulesSettings` | [features/web-components](features/web-components.md#ui0434) |
| UI0435 | `src/components/views/settings/BusinessSettings.jsx / BusinessSettings` | [features/web-components](features/web-components.md#ui0435) |
| UI0436 | `src/components/views/settings/CalendarSettings.jsx / CalendarSettings` | [features/web-components](features/web-components.md#ui0436) |
| UI0437 | `src/components/views/settings/CapacitySettings.jsx / CapacitySettings` | [features/web-components](features/web-components.md#ui0437) |
| UI0438 | `src/components/views/settings/CustomerPortalSettings.jsx / CustomerPortalSettings` | [features/web-components](features/web-components.md#ui0438) |
| UI0439 | `src/components/views/settings/DeviceNotifications.jsx / DeviceNotifications` | [features/web-components](features/web-components.md#ui0439) |
| UI0440 | `src/components/views/settings/HolidaySettings.tsx / HolidaySettings` | [features/web-components](features/web-components.md#ui0440) |
| UI0441 | `src/components/views/settings/HoursSettings.jsx / HoursSettings` | [features/web-components](features/web-components.md#ui0441) |
| UI0442 | `src/components/views/settings/NotificationSettings.jsx / NotificationSettings` | [features/web-components](features/web-components.md#ui0442) |
| UI0443 | `src/components/views/settings/PricingSettings.jsx / PricingSettings` | [features/web-components](features/web-components.md#ui0443) |
| UI0444 | `src/components/views/settings/TeamSettings.jsx / TeamSettings` | [features/web-components](features/web-components.md#ui0444) |
| UI0445 | `src/components/views/settings/shared.jsx / Card` | [features/web-components](features/web-components.md#ui0445) |
| UI0446 | `src/components/views/today/AvailabilityModal.jsx / AvailabilityModal` | [features/web-components](features/web-components.md#ui0446) |
| UI0447 | `src/components/views/today/AwaitingDepositsCard.jsx / AwaitingDepositsCard` | [features/web-components](features/web-components.md#ui0447) |
| UI0448 | `src/components/views/today/ClosingChecklist.jsx / ClosingChecklist` | [features/web-components](features/web-components.md#ui0448) |
| UI0449 | `src/components/views/today/ClosingChecklist.jsx / TodoModal` | [features/web-components](features/web-components.md#ui0449) |
| UI0450 | `src/components/views/today/EndOfDayFacts.jsx / EndOfDayFacts` | [features/web-components](features/web-components.md#ui0450) |
| UI0451 | `src/components/views/today/MiniInvoiceModal.jsx / MiniInvoiceModal` | [features/web-components](features/web-components.md#ui0451) |
| UI0452 | `src/components/views/today/MissingSizeNotice.jsx / MissingSizeNotice` | [features/web-components](features/web-components.md#ui0452) |
| UI0453 | `src/components/views/today/NeedsAttentionSummary.jsx / NeedsAttentionSummary` | [features/web-components](features/web-components.md#ui0453) |
| UI0454 | `src/components/views/today/TodayEmptyState.jsx / TodayEmptyState` | [features/web-components](features/web-components.md#ui0454) |
| UI0455 | `src/components/views/today/TodayHeader.jsx / TodayHeader` | [features/web-components](features/web-components.md#ui0455) |
| UI0456 | `src/components/views/today/UnknownStatusRecovery.jsx / UnknownStatusRecovery` | [features/web-components](features/web-components.md#ui0456) |
| UI0457 | `src/components/views/today/WaitlistStrip.jsx / WaitlistStrip` | [features/web-components](features/web-components.md#ui0457) |
| UI0458 | `src/components/views/today/stack/CheckoutChain.jsx / CheckoutChain` | [features/web-components](features/web-components.md#ui0458) |
| UI0459 | `src/components/views/today/stack/CollectedSummary.jsx / CollectedSummary` | [features/web-components](features/web-components.md#ui0459) |
| UI0460 | `src/components/views/today/stack/DayStack.jsx / DayStack` | [features/web-components](features/web-components.md#ui0460) |
| UI0461 | `src/components/views/today/stack/HouseholdCard.jsx / HouseholdCard` | [features/web-components](features/web-components.md#ui0461) |
| UI0462 | `src/components/views/today/stack/HouseholdCard.jsx / PaymentDialog` | [features/web-components](features/web-components.md#ui0462) |
| UI0463 | `src/components/views/today/stack/PriceField.jsx / PriceField` | [features/web-components](features/web-components.md#ui0463) |
| UI0464 | `src/components/views/today/stack/StackActions.jsx / StackActions` | [features/web-components](features/web-components.md#ui0464) |
| UI0465 | `src/components/views/today/stack/StackCard.jsx / StackCard` | [features/web-components](features/web-components.md#ui0465) |
| UI0466 | `src/contexts/SalonContext.tsx / SalonContext` | [features/web-components](features/web-components.md#ui0466) |
| UI0467 | `src/contexts/ToastContext.jsx / ToastContext` | [features/web-components](features/web-components.md#ui0467) |
| UI0468 | `src/index.jsx / App` | [features/web-components](features/web-components.md#ui0468) |
| UI0469 | `src/index.jsx / CustomerApp` | [features/web-components](features/web-components.md#ui0469) |
| UI0470 | `src/index.jsx / ResetPasswordPage` | [features/web-components](features/web-components.md#ui0470) |
| UI0471 | `website/src/App.jsx / App` | [features/web-components](features/web-components.md#ui0471) |
| UI0472 | `website/src/App.jsx / MarketingApp` | [features/web-components](features/web-components.md#ui0472) |
| UI0473 | `website/src/components/BackgroundSticker.jsx / BackgroundSticker` | [features/web-components](features/web-components.md#ui0473) |
| UI0474 | `website/src/components/CookieConsent.jsx / CookieConsent` | [features/web-components](features/web-components.md#ui0474) |
| UI0475 | `website/src/components/DogSilhouette.jsx / DogSilhouette` | [features/web-components](features/web-components.md#ui0475) |
| UI0476 | `website/src/components/ErrorBoundary.jsx / ErrorBoundary` | [features/web-components](features/web-components.md#ui0476) |
| UI0477 | `website/src/components/ExternalRedirect.jsx / ExternalRedirect` | [features/web-components](features/web-components.md#ui0477) |
| UI0478 | `website/src/components/FadeIn.jsx / FadeIn` | [features/web-components](features/web-components.md#ui0478) |
| UI0479 | `website/src/components/GoogleReviews.jsx / GoogleReviews` | [features/web-components](features/web-components.md#ui0479) |
| UI0480 | `website/src/components/GoogleReviews.jsx / ReviewCard` | [features/web-components](features/web-components.md#ui0480) |
| UI0481 | `website/src/components/GuideLinks.jsx / GuideLinks` | [features/web-components](features/web-components.md#ui0481) |
| UI0482 | `website/src/components/HolidayNoticeCard.jsx / HolidayNoticeCard` | [features/web-components](features/web-components.md#ui0482) |
| UI0483 | `website/src/components/LandingPopup.jsx / BankHolidayPopup` | [features/web-components](features/web-components.md#ui0483) |
| UI0484 | `website/src/components/LandingPopup.jsx / LandingPopup` | [features/web-components](features/web-components.md#ui0484) |
| UI0485 | `website/src/components/MagneticButton.jsx / MagneticButton` | [features/web-components](features/web-components.md#ui0485) |
| UI0486 | `website/src/components/MobileQuickActions.jsx / MobileQuickActions` | [features/web-components](features/web-components.md#ui0486) |
| UI0487 | `website/src/components/OpenDaysCalendar.jsx / OpenDaysCalendar` | [features/web-components](features/web-components.md#ui0487) |
| UI0488 | `website/src/components/ParallaxSection.jsx / ParallaxSection` | [features/web-components](features/web-components.md#ui0488) |
| UI0489 | `website/src/components/PawPrint.jsx / PawPrint` | [features/web-components](features/web-components.md#ui0489) |
| UI0490 | `website/src/components/PolaroidImage.jsx / PolaroidImage` | [features/web-components](features/web-components.md#ui0490) |
| UI0491 | `website/src/components/ProcessTimeline.jsx / ProcessTimeline` | [features/web-components](features/web-components.md#ui0491) |
| UI0492 | `website/src/components/ResponsiveImage.jsx / ResponsiveImage` | [features/web-components](features/web-components.md#ui0492) |
| UI0493 | `website/src/components/ScrollRestoration.jsx / ScrollRestoration` | [features/web-components](features/web-components.md#ui0493) |
| UI0494 | `website/src/components/ScrollToTop.jsx / ScrollToTop` | [features/web-components](features/web-components.md#ui0494) |
| UI0495 | `website/src/components/SectionDivider.jsx / SectionDivider` | [features/web-components](features/web-components.md#ui0495) |
| UI0496 | `website/src/components/ServiceCard.jsx / ServiceCard` | [features/web-components](features/web-components.md#ui0496) |
| UI0497 | `website/src/components/SmarterDogHomepage.jsx / SmarterDogHomepage` | [features/web-components](features/web-components.md#ui0497) |
| UI0498 | `website/src/components/pages/CommunityPage.jsx / CommunityPage` | [features/web-components](features/web-components.md#ui0498) |
| UI0499 | `website/src/components/pages/CommunityPage.jsx / ListingCard` | [features/web-components](features/web-components.md#ui0499) |
| UI0500 | `website/src/components/pages/FAQPage.jsx / FAQPage` | [features/web-components](features/web-components.md#ui0500) |
| UI0501 | `website/src/components/pages/MattedCoatPolicyPage.jsx / MattedCoatPolicyPage` | [features/web-components](features/web-components.md#ui0501) |
| UI0502 | `website/src/components/pages/NeedGuide.jsx / NeedGuide` | [features/web-components](features/web-components.md#ui0502) |
| UI0503 | `website/src/components/pages/NotFoundPage.jsx / NotFoundPage` | [features/web-components](features/web-components.md#ui0503) |
| UI0504 | `website/src/components/pages/OurApproachPage.jsx / OurApproachPage` | [features/web-components](features/web-components.md#ui0504) |
| UI0505 | `website/src/components/pages/PrivacyPolicyPage.jsx / PrivacyPolicyPage` | [features/web-components](features/web-components.md#ui0505) |
| UI0506 | `website/src/components/pages/ServicesPage.jsx / ServicesPage` | [features/web-components](features/web-components.md#ui0506) |
| UI0507 | `website/src/components/pages/ServicesPage.jsx / SizePicker` | [features/web-components](features/web-components.md#ui0507) |
| UI0508 | `website/src/components/pages/ServicesPage.jsx / StickerSheet` | [features/web-components](features/web-components.md#ui0508) |
| UI0509 | `website/src/components/pages/SupportPage.jsx / SupportPage` | [features/web-components](features/web-components.md#ui0509) |
| UI0510 | `website/src/components/pages/TermsPage.jsx / TermsPage` | [features/web-components](features/web-components.md#ui0510) |
| UI0511 | `website/src/components/sections/AIConciergeSection.jsx / AIConciergeSection` | [features/web-components](features/web-components.md#ui0511) |
| UI0512 | `website/src/components/sections/AftercareGuidesSection.jsx / AftercareGuidesSection` | [features/web-components](features/web-components.md#ui0512) |
| UI0513 | `website/src/components/sections/CTASection.jsx / CTASection` | [features/web-components](features/web-components.md#ui0513) |
| UI0514 | `website/src/components/sections/FooterSection.jsx / FooterSection` | [features/web-components](features/web-components.md#ui0514) |
| UI0515 | `website/src/components/sections/GallerySection.jsx / GallerySection` | [features/web-components](features/web-components.md#ui0515) |
| UI0516 | `website/src/components/sections/HeroSection.jsx / HeroSection` | [features/web-components](features/web-components.md#ui0516) |
| UI0517 | `website/src/components/sections/HoundslySection.jsx / HoundslySection` | [features/web-components](features/web-components.md#ui0517) |
| UI0518 | `website/src/components/sections/LocationCredibilitySection.jsx / LocationCredibilitySection` | [features/web-components](features/web-components.md#ui0518) |
| UI0519 | `website/src/components/sections/Navigation.jsx / Navigation` | [features/web-components](features/web-components.md#ui0519) |
| UI0520 | `website/src/components/sections/ServicesSection.jsx / ServicesSection` | [features/web-components](features/web-components.md#ui0520) |
| UI0521 | `website/src/components/sections/TestimonialsSection.jsx / TestimonialsSection` | [features/web-components](features/web-components.md#ui0521) |
| UI0522 | `website/src/components/sections/TrustSection.jsx / TrustSection` | [features/web-components](features/web-components.md#ui0522) |

## VIEW

| ID | Name or binding | Location |
|---|---|---|
| VIEW0001 | `public.booking_visit_backfill_review` | [data-model](data-model.md#view0001) |
| VIEW0002 | `public.booking_visit_bill_summary` | [data-model](data-model.md#view0002) |
| VIEW0003 | `public.booking_visit_policy_events` | [data-model](data-model.md#view0003) |
