# Tooling and prompt register

These are source references, not instructions to run the tools. A script may write to a hosted target, invoke a provider or require owner approval. See [operating boundaries](../workflows/operations.md) before use. File names that generate credentials denote tools, never credential contents.

### NPM0001

**`package.json / build`** · `package.json`

Script references · not determined. Command families · `vite`.

### NPM0002

**`package.json / build:combined`** · `package.json`

Script references · `scripts/build-combined.mjs`. Command families · `node`.

### NPM0003

**`package.json / build:mcp`** · `package.json`

Script references · `scripts/build-mcp-functions.mjs`. Command families · `node`.

### NPM0004

**`package.json / check:advisors`** · `package.json`

Script references · `scripts/check-advisors.mjs`. Command families · `node`.

### NPM0005

**`package.json / check:captcha`** · `package.json`

Script references · `scripts/check-captcha-live.mjs`. Command families · `node`.

### NPM0006

**`package.json / check:db-types`** · `package.json`

Script references · `scripts/check-database-types.mjs`. Command families · `node`.

### NPM0007

**`package.json / check:design-sync`** · `package.json`

Script references · `scripts/design-sync-snapshot.mjs`. Command families · `node`.

### NPM0008

**`package.json / check:design-system`** · `package.json`

Script references · `scripts/design-system-health.mjs`. Command families · `node`.

### NPM0009

**`package.json / check:docs`** · `package.json`

Script references · `scripts/check-doc-links.mjs`. Command families · `node`.

### NPM0010

**`package.json / check:edge-auth`** · `package.json`

Script references · `scripts/check-edge-function-auth.mjs`. Command families · `node`.

### NPM0011

**`package.json / check:edge-types`** · `package.json`

Script references · `scripts/check-edge-function-types.mjs`. Command families · `node`.

### NPM0012

**`package.json / check:icons`** · `package.json`

Script references · `scripts/check-icons.mjs`. Command families · `node`.

### NPM0013

**`package.json / check:migrations`** · `package.json`

Script references · `scripts/check-migrations.mjs`. Command families · `node`.

### NPM0014

**`package.json / check:sentry`** · `package.json`

Script references · `scripts/check-sentry-live.mjs`. Command families · `node`.

### NPM0015

**`package.json / coverage`** · `package.json`

Script references · not determined. Command families · `vitest`.

### NPM0016

**`package.json / customer-e2e`** · `package.json`

Script references · not determined. Command families · `playwright`.

### NPM0017

**`package.json / customer-e2e:prepare`** · `package.json`

Script references · `scripts/customer-e2e/prepare.mjs`. Command families · `node`.

### NPM0018

**`package.json / customer-e2e:seed`** · `package.json`

Script references · `scripts/customer-e2e/seed.mjs`. Command families · `node`.

### NPM0019

**`package.json / dev`** · `package.json`

Script references · `scripts/dev.mjs`. Command families · `node`.

### NPM0020

**`package.json / dev:live`** · `package.json`

Script references · `scripts/dev.mjs`. Command families · `node`.

### NPM0021

**`package.json / dev:mcp`** · `package.json`

Script references · `scripts/booking-mcp.ts`. Command families · `tsx`.

### NPM0022

**`package.json / e2e`** · `package.json`

Script references · not determined. Command families · `playwright`.

### NPM0023

**`package.json / e2e:bootprobe`** · `package.json`

Script references · not determined. Command families · `playwright`.

### NPM0024

**`package.json / e2e:ui`** · `package.json`

Script references · not determined. Command families · `playwright`.

### NPM0025

**`package.json / flow:generate-keys`** · `package.json`

Script references · `scripts/generate-flow-keys.mjs`. Command families · `node`.

### NPM0026

**`package.json / flow:publish`** · `package.json`

Script references · `scripts/publish-flow.mjs`. Command families · `node`.

### NPM0027

**`package.json / flow:send`** · `package.json`

Script references · `scripts/send-flow.mjs`. Command families · `node`.

### NPM0028

**`package.json / icons:build`** · `package.json`

Script references · `scripts/build-app-icon-svg.mjs`, `scripts/render-icons.mjs`. Command families · `node`.

### NPM0029

**`package.json / lint`** · `package.json`

Script references · `scripts/check-duplicate-files.mjs`, `scripts/check-hosted-supabase-targets.mjs`, `scripts/check-icons.mjs`, `scripts/check-import-extensions.mjs`, `scripts/check-lockfile-platform.mjs`. Command families · `eslint`, `node`, `supabase`.

### NPM0030

**`package.json / migration:dispatch`** · `package.json`

Script references · `scripts/release/format-migration-dispatch.mjs`. Command families · `node`.

### NPM0031

**`package.json / migration:name`** · `package.json`

Script references · `scripts/migration-name.mjs`. Command families · `node`.

### NPM0032

**`package.json / preview`** · `package.json`

Script references · not determined. Command families · `vite`.

### NPM0033

**`package.json / release:execute`** · `package.json`

Script references · `scripts/release/local-release.mjs`. Command families · `node`.

### NPM0034

**`package.json / release:prepare`** · `package.json`

Script references · `scripts/release/local-release.mjs`. Command families · `node`.

### NPM0035

**`package.json / release:validate`** · `package.json`

Script references · `scripts/release/local-release.mjs`. Command families · `node`.

### NPM0036

**`package.json / seed`** · `package.json`

Script references · `src/supabase/seed.ts`. Command families · `supabase`, `tsx`.

### NPM0037

**`package.json / test`** · `package.json`

Script references · not determined. Command families · `vitest`.

### NPM0038

**`package.json / test:component`** · `package.json`

Script references · not determined. Command families · `vitest`.

### NPM0039

**`package.json / test:db`** · `package.json`

Script references · not determined. Command families · `supabase`.

### NPM0040

**`package.json / test:db:capacity-concurrency`** · `package.json`

Script references · `scripts/verify-capacity-concurrency.sh`. Command families · `bash`.

### NPM0041

**`package.json / test:db:concurrency`** · `package.json`

Script references · `scripts/verify-db-concurrency.sh`. Command families · `bash`.

### NPM0042

**`package.json / test:logic`** · `package.json`

Script references · not determined. Command families · `vitest`.

### NPM0043

**`package.json / test:release`** · `package.json`

Script references · `scripts/release/migration-security.test.mjs`, `scripts/release/release.test.mjs`, `scripts/release/source.test.mjs`. Command families · `node`.

### NPM0044

**`package.json / test:release:db`** · `package.json`

Script references · `scripts/release/database.test.mjs`. Command families · `node`.

### NPM0045

**`package.json / test:watch`** · `package.json`

Script references · not determined. Command families · `vitest`.

### NPM0046

**`package.json / typecheck`** · `package.json`

Script references · not determined. Command families · `node`, `tsc`.

### NPM0047

**`package.json / vapid:generate`** · `package.json`

Script references · `scripts/generate-vapid-keys.mjs`. Command families · `node`.

### NPM0048

**`package.json / website:build`** · `package.json`

Script references · not determined. Command families · `npm`.

### NPM0049

**`package.json / website:coverage`** · `package.json`

Script references · not determined. Command families · `npm`.

### NPM0050

**`package.json / website:dev`** · `package.json`

Script references · not determined. Command families · `npm`.

### NPM0051

**`package.json / website:e2e`** · `package.json`

Script references · not determined. Command families · `npm`.

### NPM0052

**`package.json / website:install`** · `package.json`

Script references · not determined. Command families · `npm`.

### NPM0053

**`package.json / website:lint`** · `package.json`

Script references · not determined. Command families · `npm`.

### NPM0054

**`package.json / website:preview`** · `package.json`

Script references · not determined. Command families · `npm`.

### NPM0055

**`package.json / website:test`** · `package.json`

Script references · not determined. Command families · `npm`.

### NPM0056

**`website/package.json / build`** · `website/package.json`

Script references · not determined. Command families · `node`, `vite`.

### NPM0057

**`website/package.json / build:analyze`** · `website/package.json`

Script references · not determined. Command families · `vite`.

### NPM0058

**`website/package.json / dev`** · `website/package.json`

Script references · not determined. Command families · `vite`.

### NPM0059

**`website/package.json / lint`** · `website/package.json`

Script references · not determined. Command families · `eslint`.

### NPM0060

**`website/package.json / preview`** · `website/package.json`

Script references · not determined. Command families · `vite`.

### NPM0061

**`website/package.json / test`** · `website/package.json`

Script references · not determined. Command families · `vitest`.

### NPM0062

**`website/package.json / test:all`** · `website/package.json`

Script references · not determined. Command families · `npm`.

### NPM0063

**`website/package.json / test:coverage`** · `website/package.json`

Script references · not determined. Command families · `vitest`.

### NPM0064

**`website/package.json / test:e2e`** · `website/package.json`

Script references · not determined. Command families · `playwright`.

### NPM0065

**`website/package.json / test:e2e:headed`** · `website/package.json`

Script references · not determined. Command families · `playwright`.

### NPM0066

**`website/package.json / test:e2e:report`** · `website/package.json`

Script references · not determined. Command families · `playwright`.

### NPM0067

**`website/package.json / test:e2e:ui`** · `website/package.json`

Script references · not determined. Command families · `playwright`.

### NPM0068

**`website/package.json / test:perf`** · `website/package.json`

Script references · not determined. Command families · `playwright`.

### NPM0069

**`website/package.json / test:run`** · `website/package.json`

Script references · not determined. Command families · `vitest`.

### NPM0070

**`website/package.json / test:ui`** · `website/package.json`

Script references · not determined. Command families · `vitest`.

### NPM0071

**`website/package.json / test:visual`** · `website/package.json`

Script references · not determined. Command families · `playwright`.

### NPM0072

**`website/package.json / test:visual:update`** · `website/package.json`

Script references · not determined. Command families · `playwright`.

### SCRIPT0001

**`.claude/hooks/guard-supabase-apply-migration.sh`** · `.claude/hooks/guard-supabase-apply-migration.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0002

**`.claude/hooks/session-start.sh`** · `.claude/hooks/session-start.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · `find_node24`, `log`.

### SCRIPT0003

**`.design-sync/build-css-entry.mjs`** · `.design-sync/build-css-entry.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0004

**`ci_scripts/ci_post_clone.sh`** · `ci_scripts/ci_post_clone.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · `jwt_payload_has_service_role`.

### SCRIPT0005

**`scripts/apply-hosted-migrations.sh`** · `scripts/apply-hosted-migrations.sh`

Referenced by · `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`. Entry points and helpers · `cleanup`.

### SCRIPT0006

**`scripts/assert-playwright-pr-smoke-results.mjs`** · `scripts/assert-playwright-pr-smoke-results.mjs`

Referenced by · `.github/workflows/ci.yml`. Entry points and helpers · `collectTests`.

### SCRIPT0007

**`scripts/booking-mcp.ts`** · `scripts/booking-mcp.ts`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0008

**`scripts/build-app-icon-svg.mjs`** · `scripts/build-app-icon-svg.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0009

**`scripts/build-combined.mjs`** · `scripts/build-combined.mjs`

Referenced by · `.github/workflows/ci.yml`, `package.json`. Entry points and helpers · `assert`, `filesIn`.

### SCRIPT0010

**`scripts/build-mcp-functions.mjs`** · `scripts/build-mcp-functions.mjs`

Referenced by · `package.json`. Entry points and helpers · `buildMcpFunctions`.

### SCRIPT0011

**`scripts/check-advisors.mjs`** · `scripts/check-advisors.mjs`

Referenced by · `.github/workflows/check-advisors-drift.yml`, `package.json`. Entry points and helpers · `buildBaseline`, `countByName`, `diffAdvisors`, `fetchLints`, `formatReport`, `hasNewFindings`, `main`, `normaliseLints`, `readBaseline`.

### SCRIPT0012

**`scripts/check-captcha-live.mjs`** · `scripts/check-captcha-live.mjs`

Referenced by · `package.json`. Entry points and helpers · `classifyCaptchaResponse`, `main`, `probe`, `probeVerify`, `readFlag`.

### SCRIPT0013

**`scripts/check-database-types.mjs`** · `scripts/check-database-types.mjs`

Referenced by · `.github/workflows/db-tests.yml`, `package.json`. Entry points and helpers · `assertValidGeneratedTypes`, `compareDatabaseTypes`, `extractInternalSupabaseHeader`, `mergeDatabaseTypes`, `normaliseDatabaseTypes`, `normaliseLineEndings`, `printUsage`, `runCli`.

### SCRIPT0014

**`scripts/check-doc-links.mjs`** · `scripts/check-doc-links.mjs`

Referenced by · `package.json`. Entry points and helpers · `checkDocumentation`, `discoverGovernedMarkdownFiles`, `filterGovernedMarkdownFiles`, `headingSlug`, `lineNumber`, `markdownAnchors`, `markdownOutsideCode`, `markdownOutsideFences`, `normaliseReference`, `recordFailure`, `repositoryPath`, `run`.

### SCRIPT0015

**`scripts/check-duplicate-files.mjs`** · `scripts/check-duplicate-files.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0016

**`scripts/check-edge-function-auth.mjs`** · `scripts/check-edge-function-auth.mjs`

Referenced by · `package.json`. Entry points and helpers · `analyzeVerdictFlow`, `ascendsThrough`, `checkDeployWorkflowPremise`, `collectBoundNames`, `collectNamedCalls`, `collectPrimitiveCalls`, `detectOriginPolicy`, `detectServiceRole`, `enclosingScope`, `findIdentifierUses`, `followBinding`, `followCarrier`.

### SCRIPT0017

**`scripts/check-edge-function-types.mjs`** · `scripts/check-edge-function-types.mjs`

Referenced by · `package.json`. Entry points and helpers · `main`.

### SCRIPT0018

**`scripts/check-hosted-supabase-targets.mjs`** · `scripts/check-hosted-supabase-targets.mjs`

Referenced by · `package.json`. Entry points and helpers · `previousMeaningfulLine`, `trackedFiles`.

### SCRIPT0019

**`scripts/check-icons.mjs`** · `scripts/check-icons.mjs`

Referenced by · `package.json`. Entry points and helpers · `pngSize`.

### SCRIPT0020

**`scripts/check-import-extensions.mjs`** · `scripts/check-import-extensions.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0021

**`scripts/check-lockfile-platform.mjs`** · `scripts/check-lockfile-platform.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0022

**`scripts/check-migrations.mjs`** · `scripts/check-migrations.mjs`

Referenced by · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/ci.yml`, `.github/workflows/production-apply-migrations.yml`, `package.json`. Entry points and helpers · `readOutOfOrderExceptions`.

### SCRIPT0023

**`scripts/check-sentry-live.mjs`** · `scripts/check-sentry-live.mjs`

Referenced by · `package.json`. Entry points and helpers · `absolute`, `classifySentryChunk`, `classifySentryResponse`, `classifyServiceWorkerResponse`, `fetchText`, `findSentryChunk`, `main`, `precachedAssets`.

### SCRIPT0024

**`scripts/customer-e2e/localStack.mjs`** · `scripts/customer-e2e/localStack.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `psqlInvocation`, `readLocalStack`.

### SCRIPT0025

**`scripts/customer-e2e/localTarget.mjs`** · `scripts/customer-e2e/localTarget.mjs`

Referenced by · `.github/workflows/customer-journeys.yml`. Entry points and helpers · `assertLoopbackUrl`.

### SCRIPT0026

**`scripts/customer-e2e/localTarget.test.mjs`** · `scripts/customer-e2e/localTarget.test.mjs`

Referenced by · `.github/workflows/customer-journeys.yml`. Entry points and helpers · top-level or declarative.

### SCRIPT0027

**`scripts/customer-e2e/prepare.mjs`** · `scripts/customer-e2e/prepare.mjs`

Referenced by · `.github/workflows/customer-journeys.yml`, `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0028

**`scripts/customer-e2e/seed.mjs`** · `scripts/customer-e2e/seed.mjs`

Referenced by · `package.json`. Entry points and helpers · `buildResetSql`, `buildSeedSql`, `ensureAuthUser`, `runSql`.

### SCRIPT0029

**`scripts/customer-e2e/syntheticData.mjs`** · `scripts/customer-e2e/syntheticData.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `customer`.

### SCRIPT0030

**`scripts/design-sync-snapshot.mjs`** · `scripts/design-sync-snapshot.mjs`

Referenced by · `package.json`. Entry points and helpers · `describe`, `diffMaps`, `diffSnapshots`, `fromCommit`, `fromWorkingTree`, `main`, `parseCustomProperties`, `snapshotOf`.

### SCRIPT0031

**`scripts/design-system-health.mjs`** · `scripts/design-system-health.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0032

**`scripts/dev.mjs`** · `scripts/dev.mjs`

Referenced by · `package.json`. Entry points and helpers · `main`, `resolveDevLaunch`.

### SCRIPT0033

**`scripts/ensure-linked-session-pooler.sh`** · `scripts/ensure-linked-session-pooler.sh`

Referenced by · `.github/workflows/staging-apply-migrations.yml`. Entry points and helpers · `cleanup`.

### SCRIPT0034

**`scripts/generate-capacity-parity-cases.ts`** · `scripts/generate-capacity-parity-cases.ts`

Referenced by · no direct package or workflow path match. Entry points and helpers · `buildCases`, `observe`, `render`, `setupSql`.

### SCRIPT0035

**`scripts/generate-flow-keys.mjs`** · `scripts/generate-flow-keys.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0036

**`scripts/generate-launch-kit.mjs`** · `scripts/generate-launch-kit.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `appIcon`, `buildFontCss`, `burst`, `calendarIcon`, `chatStack`, `dashboardMockup`, `dogMark`, `emailBanner`, `esc`, `featurePill`, `launchIconDataUrl`, `logoLockup`.

### SCRIPT0037

**`scripts/generate-premium-launch-kit.mjs`** · `scripts/generate-premium-launch-kit.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `accentBar`, `browserProduct`, `buildFontCss`, `button`, `chip`, `dog`, `esc`, `lines`, `logo`, `main`, `phonePortal`, `posterCard`.

### SCRIPT0038

**`scripts/generate-vapid-keys.mjs`** · `scripts/generate-vapid-keys.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0039

**`scripts/guard-supabase-hook.sh`** · `scripts/guard-supabase-hook.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · `emit_deny`, `find_node`.

### SCRIPT0040

**`scripts/guard-supabase-migration.mjs`** · `scripts/guard-supabase-migration.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `antigravityResponse`, `classifyProjectRef`, `claudeResponse`, `evaluateAntigravityPayload`, `evaluateBashCommandForSupabase`, `evaluateClaudePayload`, `evaluateMigrationGuard`, `evaluateSupabaseTool`, `isApplyMigrationToolName`, `isPlainObject`, `isSupabaseCall`, `isSupabaseServerName`.

### SCRIPT0041

**`scripts/guard-supabase-pretool.mjs`** · `scripts/guard-supabase-pretool.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `checkedDecision`.

### SCRIPT0042

**`scripts/late-cancellation/concurrency.py`** · `scripts/late-cancellation/concurrency.py`

Referenced by · no direct package or workflow path match. Entry points and helpers · `sql`.

### SCRIPT0043

**`scripts/late-cancellation/isolated-assertions.sql`** · `scripts/late-cancellation/isolated-assertions.sql`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0044

**`scripts/late-cancellation/isolated-schema.sql`** · `scripts/late-cancellation/isolated-schema.sql`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0045

**`scripts/lex-migration-sql.pl`** · `scripts/lex-migration-sql.pl`

Referenced by · `.github/workflows/production-apply-migrations.yml`. Entry points and helpers · top-level or declarative.

### SCRIPT0046

**`scripts/lib/combined-output.mjs`** · `scripts/lib/combined-output.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `disallowsEverything`, `findCollisions`, `mergeRobots`.

### SCRIPT0047

**`scripts/lib/load-env-local.mjs`** · `scripts/lib/load-env-local.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `loadEnvLocal`.

### SCRIPT0048

**`scripts/lib/png-compare.mjs`** · `scripts/lib/png-compare.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `comparePixels`, `decodePng`, `paeth`.

### SCRIPT0049

**`scripts/lib/preview-guard.mjs`** · `scripts/lib/preview-guard.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `combinedBuildEnvironment`, `isHostedSamplePreview`, `previewDataGuard`.

### SCRIPT0050

**`scripts/migration-ledger.mjs`** · `scripts/migration-ledger.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `committedMigrations`, `compareLedgers`, `formatMarkdown`, `main`, `normaliseLedger`, `parseFile`, `readExceptions`, `validateExceptions`.

### SCRIPT0051

**`scripts/migration-name.mjs`** · `scripts/migration-name.mjs`

Referenced by · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/check-migrations-drift.yml`, `.github/workflows/production-apply-migrations.yml`, `package.json`. Entry points and helpers · `addedOutOfOrder`, `deriveMigrationName`, `duplicateMigrationNames`, `main`.

### SCRIPT0052

**`scripts/module-import-graph.mjs`** · `scripts/module-import-graph.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `repoPath`, `scriptKind`, `specifiers`, `visit`, `walk`.

### SCRIPT0053

**`scripts/moduleBoundaries.mjs`** · `scripts/moduleBoundaries.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `areaOf`, `classifySpecifier`, `indexFile`, `isAllowed`, `isBoundaryExempt`, `looksLikeFile`, `repoRelative`, `resolveRelativeSpecifier`.

### SCRIPT0054

**`scripts/no-show-deposit-backfill.sql`** · `scripts/no-show-deposit-backfill.sql`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0055

**`scripts/operations/backup_freshness.py`** · `scripts/operations/backup_freshness.py`

Referenced by · `.github/workflows/backup-watchdog.yml`. Entry points and helpers · `_get`, `_pick`, `_successful`, `_t`, `evaluate`, `main`.

### SCRIPT0056

**`scripts/operations/install-runner-package.sh`** · `scripts/operations/install-runner-package.sh`

Referenced by · `.github/workflows/database-backup.yml`, `.github/workflows/ios-auth.yml`. Entry points and helpers · top-level or declarative.

### SCRIPT0057

**`scripts/operations/storage_archive.py`** · `scripts/operations/storage_archive.py`

Referenced by · `.github/workflows/database-backup.yml`. Entry points and helpers · `backup`, `inventory`, `main`, `project_key`, `recipient_args`, `restore`, `storage_request`, `validate_archive`.

### SCRIPT0058

**`scripts/operations/test_backup_freshness.py`** · `scripts/operations/test_backup_freshness.py`

Referenced by · no direct package or workflow path match. Entry points and helpers · `arts`, `check`, `get`, `run`, `test_compare_across_two_failed_runs`, `test_empty_first_backup`, `test_expired_artifact`, `test_failed_latest`, `test_healthy`, `test_missing_storage_artifact`, `test_no_runs_is_missing`, `test_shrunk_artifact`.

### SCRIPT0059

**`scripts/operations/test_storage_archive.py`** · `scripts/operations/test_storage_archive.py`

Referenced by · no direct package or workflow path match. Entry points and helpers · `command_with_encryptor`, `create`, `empty_backup`, `encrypt`, `setUp`, `test_archive_contains_exact_file_bytes_and_encrypted_manifest_inputs`, `test_ciphertext_is_published_only_after_success`, `test_corruption_is_rejected_before_restore_network_access`, `test_download_size_mismatch_fails`, `test_every_configured_recipient_is_passed_to_age`, `test_existing_output_is_never_overwritten`, `test_failed_encryption_never_publishes_output`.

### SCRIPT0060

**`scripts/postgres-concurrency-driver.sh`** · `scripts/postgres-concurrency-driver.sh`

Referenced by · `.github/workflows/db-tests.yml`. Entry points and helpers · `concurrency_cleanup_tracked_psql_sessions`, `concurrency_fail`, `concurrency_init_local_supabase`, `concurrency_mark_psql_pid_reaped`, `concurrency_psql_pid_is_reaped`, `concurrency_psql_pid_is_tracked`, `concurrency_quote_application_names`, `concurrency_reap_psql_session`, `concurrency_sql`, `concurrency_start_psql_session`, `concurrency_start_watchdog`, `concurrency_stop_watchdog`.

### SCRIPT0061

**`scripts/prepare-db-test-project.mjs`** · `scripts/prepare-db-test-project.mjs`

Referenced by · `.github/workflows/customer-journeys.yml`, `.github/workflows/db-tests.yml`. Entry points and helpers · `canonicaliseProspectivePath`, `fail`.

### SCRIPT0062

**`scripts/production-ref-provenance.sh`** · `scripts/production-ref-provenance.sh`

Referenced by · `.github/workflows/check-migrations-applied.yml`, `.github/workflows/production-apply-migrations.yml`, `.github/workflows/staging-apply-migrations.yml`. Entry points and helpers · top-level or declarative.

### SCRIPT0063

**`scripts/publish-flow.mjs`** · `scripts/publish-flow.mjs`

Referenced by · `package.json`. Entry points and helpers · `createFlow`, `deploy`, `fail`, `graph`, `need`, `publishFlow`, `setPublicKey`, `status`, `updateEndpoint`, `uploadJson`.

### SCRIPT0064

**`scripts/release/automation-environment.mjs`** · `scripts/release/automation-environment.mjs`

Referenced by · `.github/workflows/check-advisors-drift.yml`, `.github/workflows/check-migrations-applied.yml`, `.github/workflows/check-migrations-drift.yml`, `.github/workflows/deploy-edge-functions.yml`, `.github/workflows/verify-supabase-credential-isolation.yml`. Entry points and helpers · `assertMainOnlyEnvironment`, `verifyAutomationEnvironment`.

### SCRIPT0065

**`scripts/release/build-helper.sh`** · `scripts/release/build-helper.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0066

**`scripts/release/credential-helper.swift`** · `scripts/release/credential-helper.swift`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0067

**`scripts/release/database.test.mjs`** · `scripts/release/database.test.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0068

**`scripts/release/engine.mjs`** · `scripts/release/engine.mjs`

Referenced by · `.github/workflows/production-apply-migrations.yml`. Entry points and helpers · `apply`, `compile`, `executable`, `literal`, `postcondition`.

### SCRIPT0069

**`scripts/release/format-migration-dispatch.mjs`** · `scripts/release/format-migration-dispatch.mjs`

Referenced by · `.github/workflows/check-migrations-applied.yml`, `package.json`. Entry points and helpers · `buildDispatchPlan`, `detectLocalAddedMigrations`, `formatDispatchMarkdown`, `formatDispatchText`, `formatGhCommand`, `normaliseMigrationList`, `parseArgs`, `runCli`.

### SCRIPT0070

**`scripts/release/local-release.mjs`** · `scripts/release/local-release.mjs`

Referenced by · `package.json`. Entry points and helpers · `assertApprovedPackage`, `execute`, `main`, `parseCredentials`, `privateCommand`, `trustedTooling`, `unlock`.

### SCRIPT0071

**`scripts/release/manifest.mjs`** · `scripts/release/manifest.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `canonical`, `hash`, `integer`, `makeManifest`, `readPackage`, `seal`, `sha`, `shape`, `string`, `unique`.

### SCRIPT0072

**`scripts/release/merge-gate.mjs`** · `scripts/release/merge-gate.mjs`

Referenced by · `.github/workflows/check-migrations-applied.yml`. Entry points and helpers · `assertSucceeded`, `releaseDigests`, `verifyActionsReleases`, `verifyLocalReleases`.

### SCRIPT0073

**`scripts/release/migration-check.mjs`** · `scripts/release/migration-check.mjs`

Referenced by · `.github/workflows/check-migrations-applied.yml`. Entry points and helpers · `api`, `assertTrustedMigrationRun`, `publishMigrationCheck`.

### SCRIPT0074

**`scripts/release/migration-security.test.mjs`** · `scripts/release/migration-security.test.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0075

**`scripts/release/migration-source.mjs`** · `scripts/release/migration-source.mjs`

Referenced by · `.github/workflows/check-migrations-applied.yml`. Entry points and helpers · `prepareMigrationSource`, `tree`.

### SCRIPT0076

**`scripts/release/preflight.mjs`** · `scripts/release/preflight.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `assertSnapshot`, `command`, `githubSnapshot`, `pages`, `refresh`, `sources`, `stagingEvidence`, `verifyGateException`.

### SCRIPT0077

**`scripts/release/proposed-bootstrap.sql`** · `scripts/release/proposed-bootstrap.sql`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0078

**`scripts/release/release.test.mjs`** · `scripts/release/release.test.mjs`

Referenced by · `package.json`. Entry points and helpers · `fixture`.

### SCRIPT0079

**`scripts/release/source.test.mjs`** · `scripts/release/source.test.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0080

**`scripts/render-icons.mjs`** · `scripts/render-icons.mjs`

Referenced by · `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0081

**`scripts/run-hosted-pgtap.sh`** · `scripts/run-hosted-pgtap.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · `cleanup`.

### SCRIPT0082

**`scripts/seed-first-owner.mjs`** · `scripts/seed-first-owner.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · `main`.

### SCRIPT0083

**`scripts/send-flow.mjs`** · `scripts/send-flow.mjs`

Referenced by · `package.json`. Entry points and helpers · `arg`.

### SCRIPT0084

**`scripts/square-terminal-sandbox.mjs`** · `scripts/square-terminal-sandbox.mjs`

Referenced by · `.github/workflows/staging-square-terminal.yml`. Entry points and helpers · top-level or declarative.

### SCRIPT0085

**`scripts/test-flow-endpoint.mjs`** · `scripts/test-flow-endpoint.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0086

**`scripts/verify-cancellation-concurrency.sh`** · `scripts/verify-cancellation-concurrency.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · `cleanup_fixture`.

### SCRIPT0087

**`scripts/verify-capacity-concurrency.sh`** · `scripts/verify-capacity-concurrency.sh`

Referenced by · `.github/workflows/db-tests.yml`, `package.json`. Entry points and helpers · `cleanup_fixtures`, `cleanup_on_exit`, `fixture_marker_exists`, `reserved_marker_exists`, `sql`, `terminate_named_backends`, `trim`.

### SCRIPT0088

**`scripts/verify-db-concurrency.sh`** · `scripts/verify-db-concurrency.sh`

Referenced by · `.github/workflows/db-tests.yml`, `package.json`. Entry points and helpers · top-level or declarative.

### SCRIPT0089

**`scripts/verify-emergency-rebooking-concurrency.py`** · `scripts/verify-emergency-rebooking-concurrency.py`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0090

**`scripts/verify-emergency-rebooking-concurrency.sh`** · `scripts/verify-emergency-rebooking-concurrency.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0091

**`scripts/verify-holiday-concurrency.py`** · `scripts/verify-holiday-concurrency.py`

Referenced by · no direct package or workflow path match. Entry points and helpers · `sql`, `start`, `until`.

### SCRIPT0092

**`scripts/verify-holiday-concurrency.sh`** · `scripts/verify-holiday-concurrency.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0093

**`scripts/verify-mcp-concurrency.sh`** · `scripts/verify-mcp-concurrency.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · `cleanup`.

### SCRIPT0094

**`scripts/verify-square-terminal-concurrency.sh`** · `scripts/verify-square-terminal-concurrency.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · `assert_no_deadlock`, `cleanup`, `sql`, `wait_for_booking_lock`.

### SCRIPT0095

**`scripts/verify-trusted-contacts-concurrency.py`** · `scripts/verify-trusted-contacts-concurrency.py`

Referenced by · `.github/workflows/db-tests.yml`. Entry points and helpers · `add`, `sql`, `start`, `until`.

### SCRIPT0096

**`scripts/verify-trusted-contacts-concurrency.sh`** · `scripts/verify-trusted-contacts-concurrency.sh`

Referenced by · `.github/workflows/db-tests.yml`. Entry points and helpers · top-level or declarative.

### SCRIPT0097

**`scripts/verify-waitlist-concurrency.sh`** · `scripts/verify-waitlist-concurrency.sh`

Referenced by · no direct package or workflow path match. Entry points and helpers · `cleanup_waitlist_fixture`, `sql`.

### SCRIPT0098

**`scripts/verify-whatsapp-memory-concurrency.sh`** · `scripts/verify-whatsapp-memory-concurrency.sh`

Referenced by · `.github/workflows/db-tests.yml`. Entry points and helpers · `cleanup`.

### SCRIPT0099

**`scripts/verify-whatsapp-reschedule-concurrency.sh`** · `scripts/verify-whatsapp-reschedule-concurrency.sh`

Referenced by · `.github/workflows/db-tests.yml`. Entry points and helpers · `cleanup`, `dump_activity`, `dump_client_outputs`, `restore_trigger_mode`, `sql`, `terminate_named_backends`, `trim`, `wait_for_pg_net_quiet`.

### SCRIPT0100

**`scripts/whatsapp-eval/capture.ts`** · `scripts/whatsapp-eval/capture.ts`

Referenced by · `.github/workflows/ci.yml`. Entry points and helpers · top-level or declarative.

### SCRIPT0101

**`scripts/whatsapp-eval/compare.mjs`** · `scripts/whatsapp-eval/compare.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0102

**`scripts/whatsapp-eval/compare.test.mjs`** · `scripts/whatsapp-eval/compare.test.mjs`

Referenced by · `.github/workflows/ci.yml`. Entry points and helpers · top-level or declarative.

### SCRIPT0103

**`scripts/whatsapp-eval/prepare-recovery.mjs`** · `scripts/whatsapp-eval/prepare-recovery.mjs`

Referenced by · no direct package or workflow path match. Entry points and helpers · top-level or declarative.

### SCRIPT0104

**`website/scripts/assert-no-source-maps.mjs`** · `website/scripts/assert-no-source-maps.mjs`

Referenced by · `website/package.json`. Entry points and helpers · `assertNoSourceMaps`, `findSourceMaps`, `invokedDirectly`.

### SCRIPT0105

**`website/scripts/assert-no-source-maps.test.js`** · `website/scripts/assert-no-source-maps.test.js`

Referenced by · no direct package or workflow path match. Entry points and helpers · `tempDir`.

### SCRIPT0106

**`website/scripts/convert-to-webp.js`** · `website/scripts/convert-to-webp.js`

Referenced by · no direct package or workflow path match. Entry points and helpers · `convertToWebP`.

### SCRIPT0107

**`website/scripts/prerender.mjs`** · `website/scripts/prerender.mjs`

Referenced by · `website/package.json`. Entry points and helpers · `assertOutput`, `writeHtml`.

### PROMPT0001

**`prompts/README.md`** · `prompts/README.md`

Instruction or evaluation asset. Prompt library See [operations](operations.md).

### PROMPT0002

**`prompts/agents/implementation-agent.md`** · `prompts/agents/implementation-agent.md`

Instruction or evaluation asset. Purpose See [operations](operations.md).

### PROMPT0003

**`prompts/agents/review-agent.md`** · `prompts/agents/review-agent.md`

Instruction or evaluation asset. Purpose See [operations](operations.md).

### PROMPT0004

**`prompts/archive/README.md`** · `prompts/archive/README.md`

Instruction or evaluation asset. Archived prompts See [operations](operations.md).

### PROMPT0005

**`prompts/development/plan-audit.md`** · `prompts/development/plan-audit.md`

Instruction or evaluation asset. Purpose See [operations](operations.md).

### PROMPT0006

**`prompts/evals/2026-10-01-whatsapp-grounded-replies.md`** · `prompts/evals/2026-10-01-whatsapp-grounded-replies.md`

Instruction or evaluation asset. Grounded replies follow-up See [operations](operations.md).

### PROMPT0007

**`prompts/evals/2026-10-01-whatsapp-review-drafts.md`** · `prompts/evals/2026-10-01-whatsapp-review-drafts.md`

Instruction or evaluation asset. Candidate and comparison See [operations](operations.md).

### PROMPT0008

**`prompts/evals/2026-10-07-whatsapp-portal-trouble.md`** · `prompts/evals/2026-10-07-whatsapp-portal-trouble.md`

Instruction or evaluation asset. Booking-page trouble See [operations](operations.md).

### PROMPT0009

**`prompts/evals/codex-workflows.md`** · `prompts/evals/codex-workflows.md`

Instruction or evaluation asset. Cross-agent workflow evaluation See [operations](operations.md).

### PROMPT0010

**`prompts/evals/runtime-prompt-evaluation.md`** · `prompts/evals/runtime-prompt-evaluation.md`

Instruction or evaluation asset. Evaluation set See [operations](operations.md).

### PROMPT0011

**`prompts/operations/release-verification.md`** · `prompts/operations/release-verification.md`

Instruction or evaluation asset. Purpose See [operations](operations.md).

### PROMPT0012

**`prompts/product/runtime-prompt-inventory.md`** · `prompts/product/runtime-prompt-inventory.md`

Instruction or evaluation asset. Runtime prompt inventory See [operations](operations.md).

### AGENT0001

**`.agent/PLANS.md`** · `.agent/PLANS.md`

Instruction or evaluation asset. Implementation planning standard See [operations](operations.md).

### AGENT0002

**`.agents/hooks.json`** · `.agents/hooks.json`

Instruction or evaluation asset. Tool invocation policy. Verify host loading separately. See [operations](operations.md).

### AGENT0003

**`.agents/skills/smarter-dog-booking-change/SKILL.md`** · `.agents/skills/smarter-dog-booking-change/SKILL.md`

Instruction or evaluation asset. Booking changes See [operations](operations.md).

### AGENT0004

**`.agents/skills/smarter-dog-codebase-memory/SKILL.md`** · `.agents/skills/smarter-dog-codebase-memory/SKILL.md`

Instruction or evaluation asset. Codebase memory See [operations](operations.md).

### AGENT0005

**`.agents/skills/smarter-dog-release-review/SKILL.md`** · `.agents/skills/smarter-dog-release-review/SKILL.md`

Instruction or evaluation asset. Release readiness See [operations](operations.md).

### AGENT0006

**`.agents/skills/smarter-dog-release/SKILL.md`** · `.agents/skills/smarter-dog-release/SKILL.md`

Instruction or evaluation asset. Releasing a change See [operations](operations.md).

### AGENT0007

**`.claude/agents/codebase-memory.md`** · `.claude/agents/codebase-memory.md`

Instruction or evaluation asset. codebase-memory See [operations](operations.md).

### AGENT0008

**`.claude/settings.json`** · `.claude/settings.json`

Instruction or evaluation asset. Tool invocation policy. Verify host loading separately. See [operations](operations.md).

### AGENT0009

**`.claude/skills/smarter-dog-release/SKILL.md`** · `.claude/skills/smarter-dog-release/SKILL.md`

Instruction or evaluation asset. SKILL See [operations](operations.md).

### AGENT0010

**`.codex/hooks.json`** · `.codex/hooks.json`

Instruction or evaluation asset. Tool invocation policy. Verify host loading separately. See [operations](operations.md).
