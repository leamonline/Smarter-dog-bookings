# Working in Smarter Dog Bookings

These instructions apply to every human or AI agent working in this repository.
They complement narrower instructions in a task, issue or implementation plan.

## Read before significant work

1. Read [PROJECT.md](PROJECT.md) for product intent, boundaries and source-of-truth routing.
2. Read [ROADMAP.md](ROADMAP.md) and the linked GitHub issue for priority and dependencies.
3. Use [docs/README.md](docs/README.md) to find the governing requirement, specification, architecture decision and runbook.
4. For substantial or high-risk work, create or update an executable plan under `docs/plans/active/` using [.agent/PLANS.md](.agent/PLANS.md).
5. Verify claims against the current branch and code. A missing search result is not proof that a concept does not exist.
6. Before planning substantial or unfamiliar work, run the read-only [codebase memory](.agents/skills/smarter-dog-codebase-memory/SKILL.md) skill (`@codebase-memory` in Claude Code) to find existing implementations, earlier decisions, overlapping issues and PRs, and stale documentation. Skip it for small, well-understood changes.

GitHub Issues and the repository Project own live status, assignment and blockers. Version-controlled documents own durable intent, decisions, contracts and verified history. Do not copy live checklists between them.

## Source precedence

When sources disagree, prefer:

1. current code, migrations and tests for what is implemented;
2. accepted product specifications and architecture decision records for intended policy;
3. `PROJECT.md` and stable requirements for project boundaries;
4. active implementation plans for the authorised route from current to desired behaviour;
5. issues and the GitHub Project for execution state;
6. archived and historical documents for context only.

Implementation does not silently overrule signed product policy. Record a material discrepancy and ask for a product decision where intent is ambiguous.

## Safe change workflow

- Use [task intake and recovery](docs/project-management.md#authorised-development-and-session-recovery) to check ownership, select skills and resume from existing evidence.
- Make routine engineering decisions within the authorised issue. Obtain separate approval for business, authentication or security policy changes, production database changes or deployments (including deploy-triggering merges), payment activation, destructive operations, customer-facing communications, live convergence decisions and material architecture changes outside scope.
- Work from an up-to-date branch off `main`; `main` deploys the frontend and changed Edge Functions.
- Before merging, applying a migration, deploying or switching anything on, follow the [release skill](.agents/skills/smarter-dog-release/SKILL.md).
- Find or create the corresponding issue. Check its blockers before implementation.
- Claim the work on its issue before writing, and release or hand it over before stopping ([work claims](docs/project-management.md#work-claims)).
- Give each parallel agent exclusive ownership. Do not assign simultaneous writers to migrations, generated database types, shared RPC wrappers, hooks, configuration or the same UI integration point.
- Keep changes within the issue and plan. Preserve unrelated user changes in a dirty worktree.
- Do not introduce a major architectural pattern or change a settled boundary without an ADR.
- Do not silently change product policy, customer-facing promises, capacity rules, data-retention rules or notification semantics.
- Record implementation discoveries that invalidate a plan in the plan and issue before continuing.
- Link the issue, plan, requirements and ADRs in the pull request where they govern the change.

## Supabase access for every agent

- Verify the project and operation before using any connector, shell, saved
  credential or workflow. Use the matching scoped diagnostics credential for
  routine structure and sanitised advisor checks where its grants permit.
  Staging fixtures must be synthetic. Stop if their origin is uncertain.
- Obtain explicit owner approval for the exact environment, purpose and scope
  before production customer reads, unrestricted SQL, migrations, deployments,
  secret management, restores or other hosted changes on either project.
  Explain impact, validation and recovery first. Approval ends with the
  specified operation. Do not infer it from tool availability or past work.
- Keep release gates intact. If approval cannot be enforced, stop and hand
  the operation to the owner. Never retry through a broader credential.
  Record only sanitised evidence. Follow the [access procedure](docs/hosted-supabase-target-guard.md#agent-approvals).

## Repository invariants

- PostgreSQL is the final capacity and booking-conflict authority. Browser and Deno checks are preflight only; keep all governed implementations and tests in parity.
- Database changes are append-only migrations under `supabase/migrations/`. Never edit applied migration history, use an implicit production link, or assume merge applies a migration.
- Use an explicit, verified Supabase project target for every production command. Production data reads or writes require the authority and data scope stated by the task.
- RLS, RPC grants and server-side validation define security boundaries. Client-side hiding or validation is never sufficient.
- Customer booking writes go through the authorised RPC path; do not restore raw customer inserts.
- The visit-based booking-policy substrate is deployed but inactive. Do not activate `previous_day_1500_v1`, remove a command from `V1_ONLY_COMMANDS`, or route a live caller to a dormant visit command unless the same reviewed change satisfies its activation, compatibility and rollback plan.
- Existing `CustomerVisitSuccessReceipt` identity fields are part of the current command contract. Extend receipts only for a demonstrated consumer; do not invent replacement identifiers from a planning sketch.
- Customer notification delivery must never be inferred from an attempted provider call. Ambiguous outcomes fail closed and require reconciliation before automated retry.
- Never commit credentials, `.env*`, private keys or identifiable customer data. Do not inspect `.env.local`, flow keys or `docs/private/` unless the task explicitly requires it.
- `VITE_` values are public browser configuration, never secrets.
- Tests and `npm run dev` use deterministic sample data. `npm run dev:live` connects to the configured hosted project. Use synthetic data for development and verification.

## Code and validation conventions

- Install with `npm ci`. Use `npm install` only when intentionally changing dependencies.
- Put new logic-heavy code in TypeScript where practical; keep database row transformations in repositories and raw SQL names out of components.
- Use constants for statuses and dog sizes, `resolveBookingDisplay()` for booking labels and `src/lib/logger.ts` instead of bare `console` calls in `src/`.
- Schema changes require pgTAP coverage and, for concurrency-sensitive behaviour, a database-level concurrency test.
- New behaviour requires proportionate automated tests. Test observable outcomes and failure paths, not only implementation details.
- A test covering a write path asserts the **row that was written**, not the arguments handed to the writer. See [CONTRIBUTING.md](CONTRIBUTING.md#two-standing-rules); this rule exists because a payment-destroying write shipped green under an assertion pinned to the exact value that caused it.
- Replacing a screen is not complete until every state the old screen displayed has been inventoried and checked off against the new one. Same reference; the worked example is a collected-but-unpaid booking, which the replacement made invisible.
- Investigate failures; never weaken or delete a test merely to make CI green.
- Before claiming completion run the relevant focused checks, then the repository bar where the change warrants it:

  ```bash
  npm run check:docs
  npm run lint
  npm run typecheck
  npm run check:migrations
  npm run test
  npm run build
  ```

- Edge Function changes also require `npm run check:edge-types` and the relevant Deno tests. Database changes require `npm run test:db`; capacity races also require `npm run test:db:concurrency`.
- A green build alone is not completion. Confirm acceptance criteria, migration/rollout readiness, documentation and observable behaviour.

## Before pushing or retrying CI

- Keep related fixes in local commits and send them together in one reviewable push when authorised. Keep unrelated work separate. Do not push speculative fixes or empty commits to restart CI.
- Review the final diff, run focused checks and the applicable validation bar above, and resolve local failures first. Include coverage for test discovery or coverage changes, the combined build for output changes and the relevant browser, database and Edge checks. Record the tested revision and results. If a check needs a hosted runner, record what remains unverified and why. Local results never replace a required check.
- Inspect the failing job log and confirm the PR head SHA before retrying. For a confirmed transient runner failure on the same SHA, prefer an authorised rerun of failed jobs and any jobs that depend on them when earlier passes remain valid. Preserve any gate that needs fresh evidence for the same run attempt. Never retry a deployment or migration under this guidance.
- If the head changes, validate the new revision. Before merging, verify all required and applicable checks under the [merge procedure](docs/project-management.md#merging-a-pull-request). Preserve validation for every deployed main commit.

## When asked to merge

Treat “merge” as authorisation to finish merging the named pull request or the
single open pull request for the current branch. Follow the [merge procedure](docs/project-management.md#merging-a-pull-request),
including waiting for checks and verifying the merge on GitHub. If the target
is ambiguous, ask which pull request to merge.

## Documentation and prompts

- Update requirements, specifications, architecture, user flows and operations documentation when behaviour changes.
- Use relative repository links and run `npm run check:docs`.
- Move a verified implementation plan to `docs/plans/completed/` without rewriting its historical decisions or evidence.
- Reusable and runtime prompts are behaviour-bearing assets. Register them through [prompts/README.md](prompts/README.md), version material changes and provide an evaluation strategy.
- Use UK English in repository prose and customer-facing copy unless an external protocol requires exact wording.

## Stop and escalate

Stop rather than infer permission when work would require a production write, customer-data access, credential use, policy decision, external account change, destructive migration, bypass of a release control or an expansion beyond the issue's accepted scope.

## Mission Control handovers

Codex, Claude Code and Antigravity follow this file. Start at the repository
root. These instructions do not synchronise sessions or grant permissions.

1. **Start or resume.** Read the task, latest handover and relevant decisions.
   Check the branch, base, HEAD, working tree and overlapping issues or PRs.
   Verify inherited claims against current evidence. Repeat affected checks
   after drift. If ownership conflicts, leave the disputed files untouched.
2. **Work.** Identify the writer by tool and session, with one writer per
   overlapping change. Keep review read-only unless ownership transfers.
   Preserve unrelated edits. Record failed and skipped checks as well as passes.
3. **Hand over.** Use the fields below in the existing task record when
   authorised, otherwise return them to the requester. Keep one current
   checkpoint. Never infer approval from a claim, passing test or deployment.

- **Scope** — task, tool/session, branch, base and candidate revision, paths
  changed and any uncommitted work.
- **Outcome** — what changed, what was only reported and what remains open.
- **Evidence** — date, environment, checks, results and safe references.
  Separate implementation, testing, deployment, real-world verification and
  owner acceptance. Mark missing evidence as unknown or untested.
- **Next** — blocker, decision or approval needed, one concrete next step
  and who holds or receives the work. A proposed recipient must confirm
  ownership before editing.

Use the [work claim and release procedure](docs/project-management.md#work-claims)
before writing and when stopping. Put the fields above in the existing
[checkpoint](.agent/PLANS.md#checkpoint-and-recovery), then release or hand
over the claim. If you cannot claim, stay read-only. Keep customer details
and credentials out of reports. Record deployment and customer enablement
separately. A synthetic booking test cannot establish live availability.
