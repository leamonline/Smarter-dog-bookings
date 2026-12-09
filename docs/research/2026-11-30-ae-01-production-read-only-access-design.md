# AE-01 technically enforced read-only production access (design)

**Status:** Proposal for owner approval. Nothing here has been changed.
**Issue:** [#1324](https://github.com/leamonline/Smarter-dog-bookings/issues/1324) Stage 1; programme [#1346](https://github.com/leamonline/Smarter-dog-bookings/issues/1346)
**Observed:** 30 November 2026
**Decision recorded:** production read-only access must be enforced by something other than agent instructions.

## The gap, as observed

An agent session in this project had a Supabase connector that reached both the production and staging projects and offered mutating tools (`apply_migration`, `execute_sql`, `deploy_edge_function`, `create_edge_function_secret`, `merge_branch`, `restore_project` and others). The repository's `.mcp.json` pins production to `read_only=true`, and the `.claude` and `.agents` hooks block mutation, but those only govern sessions that load the repository's configuration. A connector attached at account level, a personal token in another tool, or a `--bare` launch is outside them. Today the only thing between such a session and a production write is the agent following instructions.

I used `execute_sql` for catalogue `SELECT`s only. Whether the connector would have refused a write is **unverified**, and I did not test it.

## Layers, by who enforces them

| Layer | Enforced by | Covers | Does not cover |
|---|---|---|---|
| Repository hooks and `.mcp.json` `read_only=true` | The agent host, client side | Sessions that load repo config | Account-level connectors, other tools, `--bare` |
| Connector tool permissions (claude.ai → Customize → Connectors, per-tool allow/off; an organisation admin can cap them) | The Claude platform, before the call leaves | Every Claude session using that connector | Other agents (Codex, Antigravity) and personal tokens |
| Database role that cannot write | PostgreSQL | Any client that connects with that role's credential, whichever agent | Management API operations (deploy, secrets, restore), which are not database writes |
| Token and account scope on Supabase | Supabase | Any client using that token | Depends on plan and available scopes: **unverified** |
| Separate organisation for production with a read-only member for agents | Supabase | Everything an agent account can reach | Plan-dependent: **unverified** on the current plan |

No single layer covers both SQL and management operations for every agent, so the design stacks them.

## Recommended design

1. **Split the connector by capability (Claude platform, no cost, reversible).** For the account-level Supabase connector, turn off the mutating tools: `apply_migration`, `deploy_edge_function`, `create_edge_function_secret`, `create_branch`, `merge_branch`, `rebase_branch`, `reset_branch`, `delete_branch`, `restore_project`, `pause_project`, `create_project`. Keep read tools (`get_advisors`, `list_*`, `search_docs`, `get_logs`). This is enforced by the platform, not by agent behaviour.
2. **Remove production SQL from agent sessions, or make it read-only at the database.** `execute_sql` can run any statement, so it cannot be left on and called read-only. Either turn it off for the production connection, or give agents a connection that PostgreSQL itself makes read-only (step 3).
3. **Dedicated read-only database role (needs a production migration and a credential, so owner approval).** A login role such as `agent_readonly` with `default_transaction_read_only = on`, no `BYPASSRLS`, and `SELECT` only on non-customer views or catalogue objects the diagnostics need. It would not be granted `SELECT` on customer tables. Its password lives outside agents and CI. This is the only layer that stops a write whichever tool or agent connects. Any new role is a production change: design and pgTAP first, application only on explicit authorisation.
4. **Scope or separate the tokens (owner check).** Confirm what scopes the Supabase plan offers for personal access tokens and organisation members. If production can sit in its own organisation with agents holding read-only membership, do that. If not, record that the plan cannot enforce it and rely on layers 1 to 3.
5. **Keep the repository controls**, and add a note to `AGENTS.md` that they are a second line, not the first.
6. **Prove it.** For each layer, a negative test: a harmless write attempt (against staging for layer 1 and the platform layer; a rolled-back `CREATE TEMP TABLE` or `SELECT set_config` style probe for the role) that must be refused, with the refusal recorded as evidence. Do not test with production writes.

## Residual risks

- Other agents' credentials (Codex, Antigravity, personal tokens) need the Stage 1 inventory in #1324, which is owner-only because it touches personal accounts.
- GitHub environment secrets for the production workflows are intentionally write-capable and are gated by their own environment rules, not by this design.
- A read-only SQL role can still read whatever it is granted, so its grants are the real boundary. Keep them to non-customer objects.

## Decisions needed

A. Approve steps 1 and 2 now (platform tool permissions, reversible, no production change). **Recommended.**
B. Also approve designing step 3 (read-only role) with tests, to be applied only after separate authorisation.
C. Owner to check plan and token scope for step 4 and report.

Steps 1 and 2 are settings the owner changes at [claude.ai/customize/connectors](https://claude.ai/customize/connectors); an agent cannot and should not change its own permissions.
