Status: Active
Issue: Unassigned (local-only request, no remote claim)
Base: main 12f864e010c177c1ee2a5cd681435209a0750349
Last verified: 2026-12-16
Owners: CI workflows and security fixtures
Dependencies: None
Related requirements: [GOAL-04](../../../PROJECT.md), [A4a](../../../ROADMAP.md)
Related ADRs: [ADR 009](../../architecture/decisions/009-independent-applications-in-one-repository.md)

## Goal
Reduce individually rounded runner minutes without reducing the validation of any revision.

## Why
The owner reports allowance exhaustion on 14 December. [PR 1490](https://github.com/leamonline/Smarter-dog-bookings/pull/1490) already reduced browser waits and build duplication.

## Current behaviour
[CI](../../../.github/workflows/ci.yml) has two default-checkout booking builds and a separate exact-head image lookup. Website runs Vitest twice. Shared main groups can replace pending evidence even without in-progress cancellation. See [cancelled run](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49445260588).

## Desired behaviour
One fresh combined build, one instrumented website suite and a mandatory browser check even on dependency failure. Supersede only PR validation.

## Scope
CI, DB Tests, website and main validation concurrency, plus src/security tests.

## Non-goals
No deployment, billing, product, threshold, database or release policy changes.

## Relevant code
[Combined builder](../../../scripts/build-combined.mjs) owns both app builds and output checks. [Container tests](../../../src/security/playwrightContainerCi.test.ts) pin image selection. [Isolation tests](../../../src/security/websiteWorkflowIsolation.test.ts) pin required contexts and triggers.

## Architecture
Keep separate lockfiles and build tools. Verify merged sources for release tests and build. Read the browser lock as data from the exact tested commit before running repository code.

## Data/database changes
None.

## API changes
None.

## UI changes
None.

## Security/privacy considerations
Use synthetic local inputs, no credentials, restricted checkout and strict version parsing. Preserve migration and authentication checks. Never cache installed trees or credentials.

## Dependencies
Node 24, locked packages, matching browsers, Deno 2, local PostgreSQL. Confirm Protect main before any approved rollout.

## Risks
Skipped downstream checks can look green. Reject missing or malformed outputs and exercise dependency failure. Additional main runs cost minutes. Never parallelise deployments.

## Migration/rollout
Local patch only. After approval compare job logs and per-SHA evidence before wider use. Revert workflow and test changes together if validation regresses.

## Implementation sequence
1. Inspect rules, history, job consumers and timings. Baseline worker counts and inventories.
2. Exercise exact-head selection, release failure and combined output parity. Consolidate only verified duplicates.
3. Isolate main groups and supersede DB PRs. Compare website reports before removing the second pass.
4. Profile caches, Swift and browsers. Retain only verified gains. Re-run gates and record limitations.

## Testing
Run npm run check:docs, npm run lint, npm run typecheck, npm run check:migrations, npm run test, npm run coverage, npm run build, npm run build:combined, npm run test:release and npm run test:release:db with socket-only PostgreSQL. Run npm run check:edge-types, npm run check:edge-auth, deno test --node-modules-dir=none --allow-env supabase/functions/, both PR browser projects, npm run e2e and npm run e2e:bootprobe. Exercise stale heads, lock changes, broken output and cache misses.

## Observability
Compare job seconds and sum ceiling(seconds / 60) per attempt. Separate cancellations, retries and required evidence. Compare discovered tests and coverage thresholds.

## Documentation updates
Maintain this plan and workflow comments. No product, ADR or runtime prompt change.

Scope update, 16 December 2026. The owner approved adding [push and retry guidance](../../../AGENTS.md#before-pushing-or-retrying-ci) to the local patch. [Claude Code](../../../CLAUDE.md#run-it) follows the same procedure. [Version 1](../../../prompts/README.md#development-guidance) covers batching, transient retries, changed heads and migration boundaries. Evaluate future savings using actual avoided repeat jobs separately from consolidation estimates.

## Definition of done
Reviewed patch, matching inventories plus regression tests, green local gates and subsequently approved hosted evidence for all five required contexts.

## Open questions
Which remote issue and rollout window will the owner authorise?

## Checkpoint
Local branch local/ci-minutes at the base above. Ruleset 22452064 checked. Hosted verification awaits approval.

### Local evidence on 16 December

The candidate keeps the release merge checkout and reads the head lock from its Git objects. A depth-two clone resolved both parents' context without switching the worktree. Both browser jobs retain the failure-aware condition and reject an unsuccessful prerequisite. A fixed build ID gave byte-identical booking output across 208 files. The combined directory held 391 files. Missing entrypoints, robots, sitemap, a collision and unsafe preview modes failed local controls.

The uninstrumented suite and two- and three-worker coverage runs each passed 6,637 tests across 593 files. No baseline test disappeared. Nine regression tests were added. Both website commands passed the same 239 tests. Desktop passed 143, isolated WebKit passed 32, the full matrix passed 444 with 30 viewport skips and the boot probe passed. The Edge suite passed 891 tests on both cold and warm runs. A four-worker constrained run had one component failure. WebKit also hit timeouts under concurrent load. Neither worker settings nor thresholds changed. Frozen Deno verification found stale workspace metadata. No lock, cache or Swift change is included.

Review the local billing replay before authorising publication. The next external evidence is a separately approved run on the exact proposed revision. Keep the plan active until review, check results and rollout evidence are available.
