# Supabase advisors: the accepted baseline

**Status:** Active (assessment item 2.6, 2 September 2026)

The hosted project's [security](https://supabase.com/docs/guides/database/database-advisors)
and performance advisors report roughly two hundred findings. Every one has
been read and either fixed or accepted with a reason. That judgement is
recorded as a file, [`supabase/advisors/baseline.json`](../supabase/advisors/baseline.json),
so a new finding shows up as a diff rather than being lost among the known ones.

## Running the check

```bash
SUPABASE_ACCESS_TOKEN=… npm run check:advisors             # diff live vs baseline
SUPABASE_ACCESS_TOKEN=… npm run check:advisors -- --update  # rewrite the baseline
```

The token is a Supabase Management API token (the same secret the migration
workflows use). The project ref comes from the baseline file; set
`SUPABASE_PROJECT_REF` to point somewhere else.

| Outcome | Exit code | What to do |
|---|---|---|
| Live matches the baseline | 0 | Nothing |
| A baseline finding is no longer reported | 0, with a note | Run `--update` and commit the smaller baseline |
| A finding is live that the baseline does not know, or its level rose | 1 | Fix it, or accept it below with a reason, then `--update` |

`--update` rewrites the file from the live advisors. Review the diff before
committing: the point of the check is that every accepted finding was
accepted by someone, so never refresh just to make it pass.

The [Advisor Drift Audit](../.github/workflows/check-advisors-drift.yml)
workflow runs the same check every Monday and on demand; like the migration
drift audit it is an alarm, not a merge gate.

## What the baseline accepts, and why

Counts below are the rows in the baseline file on 27 December 2026 (first baseline 2 September 2026; refreshed on 9 September after the 7 September drift audit, on 6 October after the audit had been red on every run since 21 September as the Slack-alerts, payment-history and late-cancellation migrations landed, on 23 October after the 19 October audit flagged four findings from the WhatsApp opt-out migrations, and on 1 December after the [30 November audit](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/46368686511) flagged fifteen findings from the iPhone-era migrations). The 1 December change was a hand acceptance of those fifteen, not a `--update` from the Management API, so eight `unused_index` rows the audit reported as resolved — without naming them — stay in the file. The check passes with them present and only notes that they are resolved. Its 5 October run listed the eight findings noted in the October text below. The linter names link to Supabase's
explanation of each rule.

| Rule | Count | Level | Why it is accepted |
|---|---|---|---|
| [`authenticated_security_definer_function_executable`](https://supabase.com/docs/guides/database/database-linter?lint=0021_authenticated_security_definer_function_executable) | 119 | WARN | The customer and staff write paths are `SECURITY DEFINER` RPCs by design: customers cannot `INSERT` bookings directly, only through `create_customer_booking_group` and its siblings, which validate ownership and take the authoritative dog size (see CLAUDE.md, "Customers cannot raw-INSERT bookings"). Each function's authorisation is inside its body; the linter cannot see that, so it flags the grant. Any *new* entry here needs the same review before it is accepted. Accepted 9 September 2026 after that review: `save_salon_holiday`, `get_staff_holidays` and `get_public_holiday_notices` (holiday notices, ADR 010; staff-only bodies check `is_staff()`), `customer_change_deadline_preview` (read-only preview of the caller's own change deadline) and `link_pending_signup` (staff-only, #774). Accepted 6 October 2026 after the same review: `restore_booking_payment` (booking payment history, migration `20260927160000`) and `waive_late_cancellation` and `staff_customer_cancellation_history` (late-cancellation history, migration `20261001160000`). All three revoke `EXECUTE` from every role, grant it back to `authenticated` only, and refuse the call unless `is_staff()` holds. Accepted 8 October 2026 after the same review: `request_dog_size_check` (dog size check to-do, migration `20261008120000`), a customer RPC that refuses unless the dog belongs to the caller's linked human, never sets `dogs.size`, and only writes or refreshes one staff to-do per dog; its internal writer `raise_dog_size_check_todo` is revoked from every API role. Accepted 23 October 2026 after the same review: `staff_reenable_whatsapp_number` and `staff_whatsapp_number_opt_out_scope` (WhatsApp number-level opt-out, migration `20261014120000`). Both set `search_path`, revoke `EXECUTE` from `public` and `anon`, grant it to `authenticated` only, and refuse the call (`42501`) unless `is_staff()` holds, as their first statement. `staff_whatsapp_number_opt_out_scope` only reads. `staff_reenable_whatsapp_number` is the one audited way to undo a customer's STOP: it needs a recorded permission note, changes nothing unless the records and last-STOP time staff saw still match, and writes an audit row to `whatsapp_opt_out_reenables`. Accepted 1 December 2026 after the same review of the eight functions in the table below. |
| [`anon_security_definer_function_executable`](https://supabase.com/docs/guides/database/database-linter?lint=0021_authenticated_security_definer_function_executable) | 6 | WARN | Five read-only public facts the portal and website show before login: `get_public_open_days()`, `get_public_salon_facts()`, `booking_policy_runtime()`, `booking_policy_runtime_status()` and, since 9 September 2026, `get_public_holiday_notices()` (the website holiday card; returns only verified closure and reopening dates, never customer rows). They return salon-wide configuration (open days, published policy), never customer rows. A new entry here is the one to look at hardest. |
| [`rls_enabled_no_policy`](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy) | 43 | INFO | RLS enabled with no policy means no direct access for `anon`/`authenticated` at all. These are the booking-policy, deposit, ledger and audit tables (`booking_visits`, `booking_financial_ledger`, `booking_policy_*`, `booking_deposit_*`, `customer_credit_reservations`, …): they are read through the `SECURITY DEFINER` projections and written by RPCs, triggers and the service role, so a direct client policy would only widen the surface. That is the intended lock, not an oversight. `salon_holidays` (9 September 2026) follows the same pattern: written only by `save_salon_holiday`, read through `get_staff_holidays` and `get_public_holiday_notices`. `whatsapp_stop_applications` (23 October 2026, migration `20261016120000`) follows the same pattern: one row per Meta message whose STOP has been applied, so a replayed STOP applies once. Table privileges are revoked from every API role, and only `apply_whatsapp_stop` (executable by `service_role` alone) writes it. Accepted 1 December 2026 on the same lock: `staff_collection_notice_claims` and `smarter_dog_private.policy_milestones` (table below). |
| [`auth_leaked_password_protection`](https://supabase.com/docs/guides/database/database-linter?lint=auth_leaked_password_protection) | 1 | WARN | Needs the Pro plan; the in-app HaveIBeenPwned check at password-set time is the compensating control (README, "Manual Supabase dashboard settings"). Revisit on upgrade. |
| [`unindexed_foreign_keys`](https://supabase.com/docs/guides/database/database-linter?lint=0001_unindexed_foreign_keys) | 93 | INFO | Scoped database work, not one blanket migration — assessment item 2.4 prioritises the keys on tables that are read or cascaded through at volume. `humans_claims_human_id_fkey` (9 September 2026) is a one-row-per-claim link on a small table; it joins the batch rather than getting its own migration. So do `booking_payment_history_restored_from_fkey`, `slack_alerts_booking_id_fkey` and `slack_alerts_conversation_id_fkey` (6 October 2026): both tables are small, append-only ledgers that are read by their own keys. `app_messages_staff_user_id_fkey` (1 December 2026) joins that batch: a staff-sender link on a new, still-small table. |
| [`unused_index`](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index) | 41 | INFO | Reviewed after a further month of statistics before any drop — assessment item 2.5. Some cover dark-launched or seasonal features. `booking_payment_history_booking_id_idx` and `idx_slack_alerts_queued` (6 October 2026) are under a month old on tables only now accumulating rows; they are reviewed with the rest once there are statistics to read. `salon_todos_dog_id_idx` (10 October 2026, migration `20261010210000`) is the full index behind `salon_todos_dog_id_fkey`, added after the partial one-open-per-dog index proved unable to serve the foreign key; it is read by the cascade when a dog is deleted, which is rare, so it is expected to stay listed. `whatsapp_stop_applications_conversation_id_idx` (23 October 2026, migration `20261016120000`) is the foreign-key index on a table that gains one row per STOP message, so it is expected to stay unused for a long while; it is reviewed with the rest. The four indexes accepted on 1 December 2026 (table below) are under a month old on dark-launched tables, so they are expected to stay unused until there is traffic to measure. Some `unused_index` entries that the hosted advisors no longer report (three at the 19 October audit, five by 23 October, and eight unnamed ones on 30 November) are left in until someone with a Management API token runs `--update` and prunes them; the check passes with them present and only notes that they are resolved. |
| [`auth_rls_initplan`](https://supabase.com/docs/guides/database/database-linter?lint=0003_auth_rls_initplan) | 47 | WARN | The `mcp_oauth_*` restrictive policies (migrations `20261222180000` and `20261223160000`) read the token once per row. They refuse ChatGPT-style tokens and do not widen access; this is a speed warning only. Accepted **for now**, 27 December 2026, on tables that are small today. Wrapping `auth.jwt()` in `(select …)` clears them and should go in the next database change; remove this row when it does. |
| [`auth_db_connections_absolute`](https://supabase.com/docs/guides/deployment/going-into-prod) | 1 | INFO | The Auth server's connection limit is a hosted project setting, not something a migration owns. It matters only if the instance size is increased; review it then. |

### Accepted 1 December 2026

The [30 November Advisor Drift Audit](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/46368686511) reported these fifteen findings. Each was read from the migration that defines it. None was excluded.

| Finding | Migration | Why it is accepted |
|---|---|---|
| `customer_owns_dog_photo_path(p_name text)` | `20261115120000` | `SECURITY DEFINER` with `search_path` set; the caller is `auth.uid()`; `EXECUTE` revoked from `public` and `anon`. |
| `set_customer_dog_photo(p_dog_id, p_photo_path)` | `20261115120000` | Same pin and revoke; the dog must belong to the human linked to `auth.uid()`. |
| `list_customer_trusted_contacts()` | `20261115120100` | Same pin and revoke; returns only contacts owned by `auth.uid()`. |
| `save_customer_trusted_contact(...)` | `20261115120100` | Same pin and revoke; writes only the caller's own row, derived from `auth.uid()`. |
| `remove_customer_trusted_contact(p_id)` | `20261115120100` | Same pin and revoke; deletes only when the row's owner is the human linked to `auth.uid()`. |
| `send_app_message(p_body, p_human_id)` | `20261122170000` | Same pin and revoke; a customer-supplied human id is ignored, and staff must pass `is_staff()`. |
| `mark_app_messages_read(p_conversation_id)` | `20261122170000` | Same pin and revoke; a customer can mark only the conversation owned by `auth.uid()`. |
| `staff_customer_no_show_history(p_human_id)` | `20261130210000` | `search_path` set; the first statement refuses unless `is_staff()`; `EXECUTE` revoked from `public`, `anon` and `service_role`. |
| `staff_collection_notice_claims` | `20261128120000` | RLS on, no policy; table privileges revoked from `public`, `anon` and `authenticated`; granted to `service_role` only. |
| `smarter_dog_private.policy_milestones` | `20261124200000` | RLS on, no policy; table privileges revoked from `public`, `anon` and `authenticated`. |
| `app_messages_staff_user_id_fkey` | `20261122170000` | Unindexed foreign key on a new, still-small table; joins the existing index batch. |
| `app_messages_conversation_created_idx` | `20261122170000` | Young index on a dark-launched table; reviewed with the other unused indexes once it has traffic. |
| `app_messages_staff_unread_idx` | `20261122170000` | Same: young partial index, expected to stay unused until the inbox is used. |
| `app_messages_customer_unread_idx` | `20261122170000` | Same: young partial index, expected to stay unused until the inbox is used. |
| `device_tokens_user_id_idx` | `20261122120000` | Foreign-key index on a dark-launched device-token table; expected to stay unused until push is on. |

The two `function_search_path_mutable` findings that used to sit alongside
these were fixed rather than accepted (the changelog's "111 rather than 113").

### Accepted 27 December 2026

The audit had failed on every run since 16 November. This pass read the live advisors on 27 December (through the Supabase connector, so the baseline was rebuilt from that output rather than with `--update`) and checked each new security finding against the newest migration that defines it. This is a check of grants, `search_path` and caller checks, not a full security review.

| Findings | Migration | Why they are accepted |
|---|---|---|
| Emergency closure functions: `preview_emergency_closure`, `activate_emergency_closure`, `get_emergency_closure_dashboard`, `list_emergency_closures`, `staff_emergency_rebook_visit`, `staff_resolve_emergency_visit`, `staff_mark_emergency_visit_manual_assistance`, `staff_approve_emergency_notifications`, `staff_retry_or_reconcile_emergency_notification` | `20261215100000`, `20261215110000` | Empty `search_path`; `EXECUTE` revoked from every API role and granted back to `authenticated`; each refuses unless `is_staff()`. |
| `staff_reschedule_notification`, `staff_reschedule_reconciliation` | `20261211102200`, `20261213160000` | Same pin and grants; refuse unless `is_staff()`. |
| `staff_refund_booking_deposit`, `staff_waive_booking_deposit` | `20261212153400` | `search_path` set; revoked from `public` and `anon`; refuse unless `is_staff()`. |
| `confirm_customer_booking` | `20261205120000` | `search_path` set; the booking's dog must belong to the human linked to `auth.uid()`. |
| `customer_app_booking_enabled` | `20261214090000` | Read-only yes or no for the caller; `authenticated` only. |
| `mcp_get_customer_context`, `mcp_prepare_booking_action`, `mcp_confirm_booking_action`, `mcp_record_customer_consent`, `mcp_revoke_customer_grant`, `mcp_oauth_grant_active` | `20261222180000`, `20261223134500` | `search_path` set; `authenticated` only. All work from `auth.uid()`; booking actions also need an active write grant and the caller's own pending confirmation; consent cannot be recorded with an OAuth token or by staff. |
| `mcp_guard_api_request` (both `anon` and `authenticated`) | `20261223160000` | The Data API request check itself, so every role must be able to run it. Empty `search_path`; it returns at once for tokens without a `client_id` and otherwise only restricts. |
| `app_booking_access`, `app_booking_testers` | `20261214090000` | RLS on, no policy; table privileges revoked from `public`, `anon` and `authenticated`. |
| Tables in `smarter_dog_private`: emergency rebooking, staff reschedule and MCP grant tables | as above | RLS on, no policy, in a schema `anon` and `authenticated` cannot use. |
| New `unindexed_foreign_keys` and `unused_index` rows | the same releases | Small tables on new or switched-off features; they join the existing index batch. |

Findings the advisors no longer report were dropped from the file. `unused_index` follows live traffic, so a new one can appear later without any change to the repository.

## Index recommendation (2 December 2026)

[#1353](https://github.com/leamonline/Smarter-dog-bookings/issues/1353) AE-08.1 classified every `unused_index` and `unindexed_foreign_keys` row in this baseline against the migrations and the queries in `src/`, `ios/` and `supabase/functions/`. The recommendation is [the AE-08.1 review](research/2026-12-02-ae-08-index-review.md): 102 keep, 17 candidates to drop, 0 candidates to add. It does not change this file or the baseline, and it does not add or drop an index.

## When a new finding appears

1. Read the linter's explanation and the object it names.
2. If it is a mistake — a new table without RLS, a helper that should be
   `SECURITY INVOKER` — fix it with a migration, applied to production
   before the code that depends on it (see [migrations.md](migrations.md)).
3. If it is deliberate, add the reason to the table above (or extend an
   existing row's rationale if it is another instance of the same design),
   then `--update` and commit the baseline and this page together.
