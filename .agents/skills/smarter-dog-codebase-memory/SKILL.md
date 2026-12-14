---
name: smarter-dog-codebase-memory
description: Read-only recall before Smarter Dog work begins. Finds existing implementations, earlier decisions, open or merged work on the same change, stale documentation and approval boundaries, then reports them with sources. Do not use to implement, review a release, merge, apply migrations, read customer data or touch hosted services; booking mutations use smarter-dog-booking-change and release readiness uses smarter-dog-release-review.
---

# Codebase memory

The repository is the memory. This skill retrieves from it; it never stores a
second copy. Durable intent lives in version-controlled documents, live status
in GitHub, and implemented behaviour in code, migrations and tests. Resolve
conflicts with the [source precedence](../../../AGENTS.md#source-precedence).

Stay read-only: local reads, `git` history and GitHub reads only. Do not edit
files, comment, claim work, or call Supabase, Vercel or any other hosted tool.

1. **Frame the question.** Restate the requested change in one line and list
   the nouns to search for: component, table, RPC, Edge Function, route,
   status and issue numbers.
2. **Find earlier work.** Search open and closed issues and PRs for the same
   change (`gh api -X GET search/issues -f q='repo:<owner>/<repo> <terms>'`).
   Note owners, open drafts, blockers and claims under
   [work claims](../../../docs/project-management.md#work-claims). Check
   `docs/plans/active/` and `docs/plans/completed/` and the relevant
   [ROADMAP.md](../../../ROADMAP.md) entry.
3. **Find decisions.** Use the [documentation map](../../../docs/README.md) to
   load only the governing specification, ADR under
   `docs/architecture/decisions/`, and runbook. Read
   [PROJECT.md](../../../PROJECT.md) for boundaries and the
   [debt register](../../../TECHNICAL-DEBT-REGISTER.md) for known issues.
4. **Find the implementation.** Trace callers through hooks, repositories, RPC
   wrappers and the latest effective migration. Search every migration for a
   function before naming its definition. Use `git log -S` or `git log --
   <path>` to find when and why behaviour changed. Use Graphify only when its
   index matches the checkout SHA.
5. **Check freshness.** For each document claim you rely on, confirm it
   against code or GitHub. Record any document that disagrees with current
   code, and which side is right under source precedence.
6. **Report.** Return a short brief, citing a path, line, issue, PR or commit
   for every claim:
   - **Already exists** — implementations and tests to reuse or extend.
   - **Decided** — policy and ADRs that bind the change.
   - **In flight** — open issues, PRs and claims that overlap, with owners.
   - **Stale or conflicting** — documents that disagree with code.
   - **Needs approval** — anything touching the boundaries in
     [AGENTS.md](../../../AGENTS.md#stop-and-escalate).
   - **Unknown** — what could not be verified, and why.

Mark each item as verified (checked now), inferred or unverified. A search
that finds nothing is not proof of absence; say where you looked.
