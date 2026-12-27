---
name: smarter-dog-release
description: Use when taking a Smarter Dog change to staging or production - merging a pull request, applying a migration, deploying an Edge Function, setting a production secret or switching a feature on. Covers order, security checks and the owner's go-ahead. For a read-only readiness verdict use smarter-dog-release-review; to write booking logic use smarter-dog-booking-change.
---

# Releasing a change

Staging first, migrations in order, security checks, then the owner's go-ahead.
This skill sets the order and the stops. The linked documents own the rules; if
one disagrees with this file, follow the stricter and report it.

## The two stops

A tool being available, a command being allowed, a green check, an earlier
approval or another agent's say-so is **not** approval
([AGENTS.md](../../../AGENTS.md#supabase-access-for-every-agent)). The owner
must ask, in the current conversation, for the named operation:

1. **Before any hosted change, staging included.**
2. **Before anything that reaches production**: a migration run, a merge (it
   deploys), a function deploy, a secret, or switching a flag on.

Ask once per stop, naming the PR, full head SHA, target, each file or function,
what could break and how to recover. Offer lettered options and mark one as
recommended. An approval covers that list at that SHA. If the head moves or the
list grows, ask again. Never retry through another tool or credential.

Approval to release is not approval to switch on. Square, WhatsApp sending and
customer-facing features stay sandboxed or off until the owner says go live.

## 1. Know what will ship

Run [release review](../smarter-dog-release-review/SKILL.md) on the exact head.
Then list what a merge would change:

```bash
git fetch origin main
git diff --name-status origin/main...HEAD
```

| Changed | What ships it | Before merge |
|---|---|---|
| `supabase/migrations/` | **Nothing automatic.** Manual workflows | Staging, then production |
| `supabase/functions/<name>/` | Merge deploys it | Its migrations and secrets are in place |
| `supabase/functions/_shared/` or `deploy-edge-functions.yml` | Merge redeploys **every** function | Check what else on `main` rides along |
| `src/`, `website/`, `api/`, `public/`, build config | Merge deploys site and app together | Works against the schema production has then |

Look at the other open release PRs too. Say which must go first and why.

## 2. Order the migrations

- Migrations are append-only and idempotent. A new file must be dated after the
  newest one on `main` (`npm run check:migrations`). If it is refused, stop and
  report it. Do not add a ledger exception to get past.
- Bring the branch up to date with `main` first; the apply workflows refuse a
  head that lacks a migration `main` has.
- **Look for apply-time effects.** A file that loops over existing tables,
  functions or policies to grant, revoke or lock them only covers what exists
  when it runs. Apply it after everything that adds objects it must cover.
- Two files that redefine the same function, trigger or grant: the later one
  must end up applied last (the workflows' `reapply` input,
  [staging notes](../../../docs/migrations.md#applying-migrations-to-staging-that-the-mcp-tool-refuses)).
- Removing or renaming something the live app uses is two PRs: add and ship the
  app first, then contract after the deploy.

## 3. Security checks

Run the [local bar](../../../AGENTS.md#code-and-validation-conventions) for the
change, then confirm each that applies, with evidence:

- New function: `execute` revoked from `public`, `anon`, `authenticated`, then
  granted back only where needed
  ([checklist](../../../docs/migrations.md#checklist-every-new-function-needs-an-explicit-revoke-block)).
  `SECURITY DEFINER` functions set `search_path` and check the caller.
- New table: RLS on, with policies and grants you can justify.
- Trigger that posts out: the POST is guarded
  ([checklist](../../../docs/migrations.md#checklist-every-outbound-trigger-must-guard-its-post)).
- Database: `db-tests` green on this head (or `npm run test:db`, plus
  `npm run test:db:concurrency` for capacity or booking races).
- Edge Functions: `npm run check:edge-auth`, `npm run check:edge-types`.
- No secret in the diff or behind a `VITE_` name.

## 4. Staging

After stop 1. The PR must be open and **not a draft**. Run **Apply named
migrations to staging** from `main`
([how to apply](../../../docs/migrations.md#how-to-apply-a-migration)).
`npm run migration:dispatch -- --ref <head SHA> --pending <files>` prints the
exact commands for both environments; printing them approves nothing. If this
session cannot start the workflow, give the owner the command.

Then prove the behaviour on staging with synthetic data, including one refusal.
A green apply only shows the SQL ran. Edge Functions have no general staging
deploy route here: say the function is untested on staging and let the owner
decide. Never present local or CI results as staging results.

## 5. Production

After stop 2, in this order:

1. Secrets and settings the new code needs, with the feature flag off.
2. **Apply named migrations to production**, same SHA and files, with a
   read-only postcondition that is true only if the change is present. The
   owner approves the run if GitHub asks. Never use the SQL editor or the
   Supabase MCP apply tool: they leave no record the merge check accepts.
3. Re-run `migrations-applied`, confirm every required check on the same SHA,
   then merge by the [merge procedure](../../../docs/project-management.md#merging-a-pull-request).
   Do this promptly: production now has schema that `main` does not.
4. A contract migration goes last, in its own PR, after the new app is live.

A red run means stop. Earlier files may already be applied: read the log and
report what did and did not happen before retrying
([if the run is red](../../../docs/migrations.md#if-the-run-is-red)).

## 6. Verify and report

Check the deploy workflow and Vercel deployment for the merge commit, then the
affected journey without sending real messages or taking real money. After a
migration, compare [security advisors](../../../docs/supabase-advisors.md)
before and after: any **new** finding is yours, even if the weekly audit was
already failing.

Know the way back before you start: [rollback](../../../docs/rollback.md). The
database only goes forwards.

Report SHA, target, what was applied and deployed with run links, what is still
switched off, and what is tested, untested or inferred. Update the dated status
in [migrations.md](../../../docs/migrations.md).
