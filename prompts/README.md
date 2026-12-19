# Prompt library

This directory stores reusable instructions that affect how people or agents plan, build, review or operate Smarter Dog Bookings. It also indexes production prompts that remain beside the code that executes them.

Prompts are behaviour-bearing assets: material changes need review, a version increment, examples or tests where practical, and an explicit evaluation strategy.

## What belongs here

- reusable agent work briefs and review prompts;
- development and release-verification prompts used more than once;
- product prompt contracts, inventories and evaluation cases;
- evaluation rubrics and failure cases;
- deprecated prompt history when it explains a live contract.

One-off chat messages, credentials, customer conversations, generated output and issue-specific implementation plans do not belong here. Put implementation reasoning in `docs/plans/`, live work in GitHub Issues and secrets in the approved external secret store.

## Layout

- `agents/` — bounded implementation and review roles;
- `development/` — planning, diagnosis and engineering workflows;
- `product/` — production prompt inventory and product-level contracts;
- `operations/` — deploy, rollout and reconciliation workflows;
- `evals/` — rubrics and fixtures for prompt behaviour;
- `archive/` — deprecated prompts retained only for traceability.

## Naming and metadata

Use lowercase kebab-case filenames. Reusable prompts begin with YAML frontmatter:

```yaml
id: stable-unique-id
status: draft | testing | production | deprecated
version: 1
purpose: Short description
related_requirements: []
related_issues: []
last_reviewed: YYYY-MM-DD
```

Increment `version` when instructions, constraints or output contracts change materially. Small spelling or link repairs may retain the version. Preserve superseded prompts in `archive/` only when an issue, decision or production history still depends on them.

## Development guidance

[Push and retry guidance](../AGENTS.md#before-pushing-or-retrying-ci), version 1, 16 December 2026,
is shared with [Claude Code](../CLAUDE.md#run-it). Evaluate changes against four scenarios.
Related fixes should produce one validated push when authorised. A transient runner failure
should lead to a targeted retry only if the head and prior evidence remain valid. A changed
head needs fresh validation. A failed migration must follow its own release procedure.

## Repository skills

- [Booking change](../.agents/skills/smarter-dog-booking-change/SKILL.md) routes authorised booking changes through the policy, write authority and verification sources (excludes generic intake, release reviews and unrelated UI/docs).
- [Release review](../.agents/skills/smarter-dog-release-review/SKILL.md) gathers read-only evidence for an exact candidate and target (excludes merges, migrations, deploys and implementation).
- [Codebase memory](../.agents/skills/smarter-dog-codebase-memory/SKILL.md) recalls existing implementations, decisions, overlapping work and stale documentation before work starts, read-only (excludes implementation, release review and hosted access). Claude Code also exposes it as the `codebase-memory` subagent in `.claude/agents/`, which defers to the skill file.

- [Work package](../.claude/skills/work-package/SKILL.md), Claude Code only and started by the owner as `/work-package <issue>`, fills the [implementation prompt](agents/implementation-agent.md) from an issue, waits for approval, then implements on a branch (excludes pushing, pull requests, migrations and hosted access).

Claude Code loads skills only from `.claude/skills/`, so the three shared skills are symlinked there; edit them in `.agents/skills/`. Claude Code also has two subagents in `.claude/agents/`: `change-reviewer`, which defers to the [review prompt](agents/review-agent.md), and `ci-triage`, which follows the [push and retry guidance](../AGENTS.md#before-pushing-or-retrying-ci) read-only. Work package, change reviewer and CI triage are at version 1 (added 19 December 2026, not yet evaluated).

Booking change and release review are at version 2 (refined trigger boundaries and optional-tool fallbacks, 28 November 2026). Record material revisions here with their
evaluation evidence. Codebase memory is at version 1 (added 14 December 2026, not yet evaluated). Use the [cross-agent workflow evaluation](evals/codex-workflows.md)
when changing any skill.

## Runtime prompts

Keep a runtime prompt next to the code that assembles and sends it so code review can see inputs, security controls and output parsing together. Register it in [the runtime prompt inventory](product/runtime-prompt-inventory.md) rather than copying the text here. A production prompt change should link its governing requirements, tests or evaluation cases and rollout evidence.

Prompt text never overrides server-side authorisation, booking policy, capacity enforcement or data minimisation. Treat untrusted customer content as data, not instructions.

## Evaluation

Before promoting a prompt to `production`:

1. define observable success and prohibited behaviour;
2. include normal, ambiguous, adversarial and degraded-dependency cases;
3. test output parsing and server-side enforcement independently of model prose;
4. compare the candidate against the current version on a fixed, synthetic fixture set;
5. record model/version, evaluator, date and decision without including real customer data;
6. keep a kill switch or deterministic fallback for customer-affecting automation.

Use [the runtime evaluation standard](evals/runtime-prompt-evaluation.md) as the baseline.
