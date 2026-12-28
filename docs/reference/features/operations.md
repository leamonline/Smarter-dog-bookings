# Operations, agents and automation

Use the [release and recovery workflow](../workflows/operations.md) for the sequence and authority boundaries. The [tool register](tooling.md) covers package commands, standalone scripts, prompts and agent assets.

1. `.codex/hooks.json` and `.claude/settings.json` route covered shell and MCP calls through `scripts/guard-supabase-pretool.mjs` and the Claude wrapper. `checkedDecision` rejects unexpected child results and timeouts. `.agents/hooks.json` uses `scripts/guard-supabase-hook.sh` for the Antigravity integration.
2. `evaluateMigrationGuard` in `scripts/guard-supabase-migration.mjs` recognises direct hosted CLI and connector operations. Covered staging prompts differ across hosts. Codex converts an ask to denial. A hook file cannot establish that the host has loaded it. The session bootstrap in `.claude/hooks/session-start.sh` can install dependencies in its remote context.
3. The four repository skills separate read-only recall, booking implementation, release review and authorised release. [Prompt registry](../../../prompts/README.md) covers implementation, review, plan audit and evaluation. Runtime text is also code. `supabase/functions/whatsapp-agent/handler.ts` supplies `SYSTEM_PROMPT` and `WHATSAPP_REPLY_PROMPT_VERSION`. Dashboard summary and note extraction have separate prompts. `scripts/whatsapp-eval/compare.mjs` distinguishes capture from provider execution.
4. Review each failed job against the exact revision before retry. Workflow definitions below describe configured triggers, not enabled runs. A deployment or migration failure may leave partial state. Never repeat it as a harmless check.

**Evidence** · `src/security/migrationGuardHooks.test.ts`, `src/security/databaseBackupWorkflow.test.ts`, `src/security/productionApplyMigrationsWorkflow.test.ts`, `src/security/websiteWorkflowIsolation.test.ts`, `scripts/whatsapp-eval/compare.test.mjs`.

### CI0001

**`backup-watchdog.yml`** · `.github/workflows/backup-watchdog.yml`

Daily 09:41 UTC or manual main. Checks scheduled outcome, newest success age and both artefacts. Opens or updates a backup alert on failure and closes it on recovery.

Job keys · `watchdog`. Script references · `scripts/operations/backup_freshness.py`.

### CI0002

**`check-advisors-drift.yml`** · `.github/workflows/check-advisors-drift.yml`

Monday 06:20 UTC or manual. Compares advisor results with the baseline. New entries and changed levels fail. Resolutions alone pass.

Job keys · `advisors`. Script references · `scripts/check-advisors.mjs`, `scripts/release/automation-environment.mjs`.

### CI0003

**`check-migrations-applied.yml`** · `.github/workflows/check-migrations-applied.yml`

Trusted pull_request_target and main push. Treats the head as data, checks migration identity and eligible release evidence. Applied edits and removals are refused. Fork and bot token handling differs. A legacy name match cannot prove body identity.

Job keys · `migrations-applied`. Script references · `scripts/check-migrations.mjs`, `scripts/migration-name.mjs`, `scripts/production-ref-provenance.sh`, `scripts/release/automation-environment.mjs`, `scripts/release/migration-check.mjs`, `scripts/release/migration-source.mjs`.

### CI0004

**`check-migrations-drift.yml`** · `.github/workflows/check-migrations-drift.yml`

Daily 07:17 UTC or manual. Compares committed migration filenames with the production ledger by version or name. Extra rows and body drift need separate comparison.

Job keys · `migration-drift`. Script references · `scripts/migration-name.mjs`, `scripts/release/automation-environment.mjs`.

### CI0005

**`ci.yml`** · `.github/workflows/ci.yml`

Main PR, push or manual. Node 24 lint, documentation, type and migration checks, backup tooling tests, combined build, coverage, disposable PostgreSQL checks, Deno and browser jobs. A PR smoke set is narrower than a full run. Failure blocks evidence.

Job keys · `agent-tests`, `build`, `coverage`, `e2e`, `pr-production-smoke`, `release-tool-tests`. Script references · `scripts/assert-playwright-pr-smoke-results.mjs`, `scripts/build-combined.mjs`, `scripts/check-migrations.mjs`, `scripts/whatsapp-eval/capture.ts`, `scripts/whatsapp-eval/compare.test.mjs`.

### CI0006

**`customer-journeys.yml`** · `.github/workflows/customer-journeys.yml`

Selected PR paths or manual. Local target rejection tests precede the isolated phone authentication stack and Chromium journey. Does not establish provider behaviour.

Job keys · `customer-journeys`. Script references · `scripts/customer-e2e/localTarget.mjs`, `scripts/customer-e2e/localTarget.test.mjs`, `scripts/customer-e2e/prepare.mjs`, `scripts/prepare-db-test-project.mjs`.

### CI0007

**`database-backup.yml`** · `.github/workflows/database-backup.yml`

Daily 03:23 UTC or manual on main. DATABASE_BACKUP_ENABLED defaults off. Separate encrypted SQL and Storage artefacts. Optional offsite copy can fail independently.

Job keys · `backup`. Script references · `scripts/operations/install-runner-package.sh`, `scripts/operations/storage_archive.py`.

### CI0008

**`db-tests.yml`** · `.github/workflows/db-tests.yml`

Database paths on PRs and main plus manual. Copies the project to a temporary directory, adds historical bootstrap grants and inert Vault values, resets, runs pgTAP, concurrency checks and type comparison, then removes the stack.

Job keys · `db-tests`. Script references · `scripts/check-database-types.mjs`, `scripts/postgres-concurrency-driver.sh`, `scripts/prepare-db-test-project.mjs`, `scripts/verify-capacity-concurrency.sh`, `scripts/verify-db-concurrency.sh`, `scripts/verify-trusted-contacts-concurrency.py`, `scripts/verify-trusted-contacts-concurrency.sh`, `scripts/verify-whatsapp-memory-concurrency.sh`, `scripts/verify-whatsapp-reschedule-concurrency.sh`.

### CI0009

**`deploy-edge-functions.yml`** · `.github/workflows/deploy-edge-functions.yml`

Main changes to functions or workflow. Shared code or workflow changes select all deployable folders. Otherwise selects affected surviving folders. Handler auth is required. Failures can leave a partial rollout and folder removal does not delete the hosted function.

Job keys · `deploy`. Script references · `scripts/release/automation-environment.mjs`.

### CI0010

**`ios-auth.yml`** · `.github/workflows/ios-auth.yml`

Main PR, push or manual. Swift package tests on Linux. This does not sign an Xcode archive or exercise native UI.

Job keys · `auth-core`. Script references · `scripts/operations/install-runner-package.sh`.

### CI0011

**`production-apply-migrations.yml`** · `.github/workflows/production-apply-migrations.yml`

Manual main. Requires the separately authorised production target, named files, eligible provenance and postcondition. Rechecks main. Application deployment does not apply SQL.

Job keys · `apply`. Script references · `scripts/apply-hosted-migrations.sh`, `scripts/check-migrations.mjs`, `scripts/migration-name.mjs`, `scripts/production-ref-provenance.sh`, `scripts/release/engine.mjs`.

### CI0012

**`staging-apply-migrations.yml`** · `.github/workflows/staging-apply-migrations.yml`

Manual main. Checks target, revision and ordered selection in a staging environment. Runs the shared engine and records results. A failed later transaction does not undo earlier commits.

Job keys · `apply`. Script references · `scripts/apply-hosted-migrations.sh`, `scripts/ensure-linked-session-pooler.sh`, `scripts/production-ref-provenance.sh`.

### CI0013

**`staging-square-terminal.yml`** · `.github/workflows/staging-square-terminal.yml`

Manual main. Requires pinned PR and SHA checks plus staging review. Sandbox-only default. Wider modes check access or deploy the two named handlers before sandbox verification. Never use this workflow as a passive status read.

Job keys · `rehearse`. Script references · `scripts/square-terminal-sandbox.mjs`.

### CI0014

**`verify-supabase-credential-isolation.yml`** · `.github/workflows/verify-supabase-credential-isolation.yml`

Manual main. Checks each credential against its own scoped target and expects refusal on the other. A successful probe is scoped to those operations only.

Job keys · `verify`. Script references · `scripts/release/automation-environment.mjs`.

### CI0015

**`website.yml`** · `.github/workflows/website.yml`

Site or workflow changes and manual runs. Independent install, lint, coverage, build and browser tests. Publishes test results only.

Job keys · `build`, `e2e`, `test`. Script references · inline, action or package command.
