---
name: work-package
description: Turn one GitHub issue into a filled-in implementation work package from prompts/agents/implementation-agent.md, confirm it with the owner, then carry it out on a branch off main.
argument-hint: "[issue-number]"
disable-model-invocation: true
---

# Work package for issue #$ARGUMENTS

1. Read the issue with `gh issue view $ARGUMENTS --comments`, its blockers and any active plan under `docs/plans/active/` that it links. Follow the [task workflow](../../../docs/project-management.md#authorised-development-and-session-recovery).
2. Unless the change is small and well understood, run the read-only `@codebase-memory` subagent first and use its brief.
3. Fill every bracketed input in [the implementation prompt](../../../prompts/agents/implementation-agent.md) from evidence, not from memory: repository and base SHA (`git rev-parse origin/main`), issue and plan, one observable objective, owned paths, shared or forbidden paths, frozen contracts, and the exact checks to run.
4. Show the filled inputs and stop. Do not edit anything until the owner says go.
5. Once approved, create a branch off `main` and follow the implementation prompt's instructions, constraints and output contract. A booking, capacity, cancellation or rescheduling change also follows the `smarter-dog-booking-change` skill. RLS, auth, the capacity engine and booking write paths are high-risk: explain the change before making it.
6. Do not push, open a pull request, apply a migration or touch a hosted service without separate authorisation. Return the implementation prompt's output contract.
