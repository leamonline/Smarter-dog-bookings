# Hosted Supabase target guard

**Status:** Active
**Authority:** Executable repository target-control contract
**Issue:** [#618](https://github.com/leamonline/Smarter-dog-bookings/issues/618)
**Last verified:** 15 November 2026 (inventory), 14 December 2026 (agent approval policy)

## Rule

Every hosted Supabase command must have an unambiguous target before it can
touch that target. Commands supporting `--project-ref` receive it explicitly.
The linked-only database commands below first assert the value stored in
`supabase/.temp/project-ref`; that assertion is read-only and immediately
precedes the hosted command.

`npm run lint` runs `scripts/check-hosted-supabase-targets.mjs`. It scans all
tracked repository files apart from private and archived history, including
runbook code blocks, and fails if it finds a hosted `--linked` command without
that adjacent assertion. A command cannot inherit a check intended for a
previous operation.

This guard does not grant authority for a production operation. Production
migrations, data access, function deployment and secret changes still require
the separate human authority defined in [ADR 006](architecture/decisions/006-manual-target-verified-database-rollout.md).

## Agent approvals

[Issue #1324](https://github.com/leamonline/Smarter-dog-bookings/issues/1324)
and [AGENTS.md](../AGENTS.md#supabase-access-for-every-agent) apply across
Codex, Claude Code, Antigravity and any other client.

| Operation | Staging | Production |
|---|---|---|
| Schema and sanitised diagnostics | Scoped reads | Scoped reads |
| Customer records | Synthetic fixtures only | Specific owner approval |
| Unrestricted SQL, migration, function deployment, secret change or restore | Specific owner approval | Specific owner approval and existing release controls |

Use the matching HTTP secret (`SUPABASE_STAGING_DIAGNOSTICS_TOKEN` or
`SUPABASE_PROD_DIAGNOSTICS_TOKEN`) only with `api.supabase.com`. Production
diagnostics do not include Database access. Use versioned schema evidence or
a separately approved limited metadata route if a live check is unavailable.
Keep the two credentials separate. Neither changes the OAuth grants on a
general connector. Never record tokens, raw query results or personal data.

### Before an elevated operation

1. Name the project, exact operation, affected data or revision, impact,
   validation and recovery. Record the owner's approval for that scope.
2. Use an independently controlled route. Production migrations still require
   the [manual workflow](migrations.md). Verify effective branch protections,
   dispatch rights and required reviewers in GitHub before release. A main-only
   rule does not require a second person. On 14 December the private repo's
   Production environment reported only a branch policy, superseding the
   7 December public-repository observation.
3. If the host can silently approve or skip a prompt, keep elevated credentials
   out of that session. Have the owner execute the reviewed operation separately.
   Record the outcome, revoke temporary access and obtain fresh approval for
   changes to scope. Never override a guard denial via another agent.

### Host configuration and evidence

The [Codex hook](../.codex/hooks.json) and Claude adapter run the
[supervisor](../scripts/guard-supabase-pretool.mjs) for Bash and MCP events.
It gives the [shared launcher](../scripts/guard-supabase-hook.sh) four seconds
within the ten-second host deadline and checks the response against the
decision for the original input. An empty object only passes for unrelated
requests. Review the command and checkout before trusting them.
Where supported, an owner can configure the Supabase app in personal Codex
settings using the following template. Replace the placeholder with the
verified app identifier for that host. An installed plugin ID alone does
not prove a match. Do not change global approval defaults.

```toml
[apps."<verified-supabase-app-id>"]
default_tools_approval_mode = "prompt"
approvals_reviewer = "user"
```

See [Codex configuration](https://developers.openai.com/codex/config-reference/).
The personal prompt setting is an additional safeguard. Codex CLI
0.172.0-alpha.2 ignored hook `ask` on a pre-approved mock tool. The Codex
adapter therefore denies covered operations including staging and general
connector reads. Approval in chat cannot override this denial. Use the scoped
diagnostics route above or have the owner execute an authorised operation
separately through the existing release or access procedure. Claude requests
approval for staging and general reads. Both deny direct production mutations.
A connector does not have to be named `supabase`. SQL, migration,
function-deploy and function-secret tools are guarded under any server name.
A server listed under an ID is also guarded for branch tools and for any call
that targets the staging or production project ref. Other calls from an
ID-named server, such as creating a project, are not recognised.
Shell matching covers selected direct CLI and Management API
commands. Hooks cannot mediate arbitrary scripts, code-mode calls, unregistered
aliases, connectors on other hosts or indirect releases via GitHub.

Run `npm test -- src/security/migrationGuardHooks.test.ts` for local decisions.
For each host, separately use a fresh session with **only** a disposable mock
MCP server, synthetic references and a call counter. Test staging approval
and refusal, direct production denial, missing targets, a broken launcher,
timeout and malformed output. Check the prompt reaches a human. Require zero
mock invocations on refusal or failure. Require exactly one on approved
staging calls where supported. Codex must deny even with tool pre-approval
and record zero calls. Repeat with the launcher missing, returning truncated
JSON, exiting nonzero and sleeping beyond the deadline. Test only in a
disposable copy. A skipped or stalled supervisor remains a host-level risk. Record host version, trust state, candidate SHA, observed prompts,
invocation counts and gaps. If the host skips dispatch or permits a failed
hook, keep it restricted and record the limitation on #1324. Never use a
production write to prove a denial.

## Current inventory

| Location | Command | Target control | Capability | Authority boundary |
|---|---|---|---|---|
| `scripts/run-hosted-pgtap.sh` | `supabase db dump --linked --schema public --dry-run` | Caller ref must equal the hard-coded staging ref and differ from production; adjacent link-state assertion | Retrieves ephemeral connection details for staging pgTAP | Script accepts staging only |
| `.github/workflows/staging-apply-migrations.yml` | `supabase link --project-ref "$STAGING_PROJECT_REF"` | Explicit staging ref; staging ref must differ from production | Sets local link state | Named `staging` GitHub environment and manual exact-ref confirmation |
| `.github/workflows/staging-apply-migrations.yml` | `supabase migration list --linked` | Adjacent assertion of `STAGING_PROJECT_REF` | Hosted migration-state read | Named `staging` environment |
| `scripts/ensure-linked-session-pooler.sh` (called by the staging apply workflow) | `GET /v1/projects/{ref}/config/database/pooler` | Explicit ref argument, which must equal `supabase/.temp/project-ref` before the request | Reads the shared pooler host, port, mode and user. When `supabase link` saved no `pooler-url`, writes a password-less session URL on port 5432 so the later linked commands can use the existing short-lived login | Named `staging` environment; the same access token `link` already uses. No database password is stored or written |
| `scripts/apply-hosted-migrations.sh` | `supabase db dump --linked --schema public --dry-run` | Caller ref must equal the hard-coded ref of the declared target: staging by default, production only with `HOSTED_MIGRATION_TARGET=production` and a matching `CONFIRM_PRODUCTION_REF`; the two refs must differ; adjacent link-state assertion | Retrieves ephemeral connection details, then applies the named committed migration files with `psql`, one transaction per file including its ledger row, and fails unless every requested name is recorded afterwards | Staging by default; production only through the manual-only workflow under the `production` environment |
| `.github/workflows/production-apply-migrations.yml` | `supabase link --project-ref "$PRODUCTION_PROJECT_REF"` | Explicit production ref, typed again by the operator as the first step before checkout | Sets local link state | Named `production` GitHub environment whose deployment branch rule is exactly `main`, plus the environment-only `PRODUCTION_SUPABASE_ACCESS_TOKEN` secret (the first step fails closed without either); manual-only dispatch. Required reviewers are not used: a private repository on the current plan cannot have them |
| `.github/workflows/production-apply-migrations.yml` | `supabase migration list --linked` (before and after the apply) | Adjacent assertion of `PRODUCTION_PROJECT_REF` | Hosted migration-state read | Named `production` environment |
| `.github/workflows/database-backup.yml` | `supabase link --project-ref "$PRODUCTION_PROJECT_REF"` | Explicit production ref; staging ref must differ; the environment's reviewers (manual runs), its main-only branch policy and both environment secrets checked before checkout | Sets local link state | Manual runs: named `production` environment with required reviewers. Scheduled runs: `production-scheduled-backup`, no reviewers, deployable only from `main` and only by the `schedule` event. Each holds its own environment-only `PRODUCTION_SUPABASE_ACCESS_TOKEN`; skipped unless repository variable `DATABASE_BACKUP_ENABLED` is `true` |
| `.github/workflows/database-backup.yml` | `supabase migration list --linked` | Adjacent assertion of `PRODUCTION_PROJECT_REF` | Hosted migration-state read, recorded inside the encrypted bundle | `production` (manual) or `production-scheduled-backup` (scheduled) |
| `.github/workflows/database-backup.yml` | `supabase db dump --linked` (schema, then `--data-only`) | Adjacent assertion of `PRODUCTION_PROJECT_REF` before each | Production schema and data read, encrypted on the runner with `age` before upload ([`operations.md`](operations.md)) | Read-only; no production write; the artifact is customer data and its download needs separate authority |
| `.github/workflows/deploy-edge-functions.yml` | `supabase functions deploy "$fn" --project-ref "$SUPABASE_PROJECT_REF"` | Explicit ref | Production Edge Function deployment after a merge to `main` | Existing main-merge release policy; not a database migration authority |
| `scripts/generate-flow-keys.mjs`, `scripts/generate-vapid-keys.mjs` and operational runbooks | `supabase secrets set --project-ref "<project-ref>" …` | Explicit placeholder ref that the operator must replace and record | Hosted secret write | Separate human authority and no secret values in evidence |
| Operational runbooks and Edge Function source comments | `supabase functions deploy … --project-ref "<project-ref>"` | Explicit placeholder ref that the operator must replace and record | Hosted function deployment | Separate release authority |

The repository's `supabase test db`, `supabase start`, `supabase status`,
`supabase db reset`, and `supabase gen types … --local` commands are explicitly
local-only. Historical material under `docs/archive/` records past actions and
is not an executable instruction surface.

## Required evidence record

For any authorised hosted operation, record the following without credentials,
SQL containing customer data, or secret values:

```text
environment=<named environment>
expected_project_ref=<exact project ref>
observed_project_ref=<exact linked ref, where linked mode is used>
operation=<exact CLI command class>
head_sha=<reviewed commit>
authorisation=<human approval reference>
result=<pass or failure before write>
```

For linked-only migration operations, fail before the command unless the named
environment is approved, the expected ref is known for that environment, the
link-state file exists and is non-empty, and its value equals that expected
ref. The staging and production workflows and the hosted pgTAP adapter are the
executable examples; do not substitute a local link or a ref from another
environment.

## Draft local release wrapper (adoption and operator acceptance pending)

The hosted production workflow remains the current route. Since 3 November
2026 its confirmation is the typed production project ref and a deployment
branch rule of exactly `main`, because a private repository on this plan
cannot store a required reviewer. This draft alternative does not replace it.

The [local release runbook](local-production-release.md) governs
`scripts/release/local-release.mjs`. Preparation and validation use only Git/GitHub.
Execution fixes the target to `nlzhllhkigmsvrzduefz`, requires a signed interactive
Keychain helper, links a clean temporary Supabase project and asserts its ref
immediately before obtaining a short-lived database login. The Node wrapper passes
argument arrays rather than shell fragments; its target assertion is exercised by
release tests rather than the shell-line scanner. It refuses transaction-pooling
ports and uses certificate verification for PostgreSQL. Its shared engine is also
used by the existing staging and production workflows and holds one database-wide
advisory lock across their complete apply sequences.

`scripts/release/merge-gate.mjs` is a read-only Management API consumer. It refuses
any project other than the explicit production ref and checks local attempt status
before the migration gate can pass. Old workflow provenance requires no new table;
local provenance with an absent or unknown attempt fails closed. The proposed
bootstrap SQL is never automatically applied. Human unlock, installation, bootstrap
and staging acceptance remain separate requirements, not grants from this guard.
