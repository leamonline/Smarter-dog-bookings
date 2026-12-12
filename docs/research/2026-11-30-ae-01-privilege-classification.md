# AE-01 database privilege classification and environment isolation

**Status:** Research. Findings and recommendations, not a decision. No change was made to any system.
**Issue:** [#1346](https://github.com/leamonline/Smarter-dog-bookings/issues/1346) (epic [#1344](https://github.com/leamonline/Smarter-dog-bookings/issues/1344))
**Base:** AE-00 branch on `main@76505a002d3a32dde6ae4b74502814b04c4070d4`
**Observed:** 30 November 2026
**Method:** read-only catalogue `SELECT`s (`pg_proc`, `pg_policy`, privilege functions) against the production and staging projects through the session's Supabase connector, plus repository reading. No customer rows were read, and nothing was written, granted or migrated. The connector's own read-only status was not verified (see Isolation).

## Summary

- **No confirmed vulnerability, and no function is proven secure.** This is a *source classification*: for each of the 97 functions I read how it appears to be gated and sorted it by practical exposure. It is not *behavioural verification*. No function was called, and no negative test (a non-staff or wrong-owner caller being refused) was run for most of them. Nothing here was exploited or tested for exploitability, so "none found by reading" is the strongest honest claim.
- **The advisor count is a grant count, not a risk count.** 97 functions are executable (5 by `anon`, 92 by `authenticated` only). The committed baseline of 23 October records 94 warnings, so about three newer functions have not been through the baseline review. All three are classified below.
- **One real excess-privilege finding, low practical exposure:** `anon` holds `TRUNCATE`, `TRIGGER` and `REFERENCES` (plus full DML) on 27 of 71 public tables, and `authenticated` holds `TRUNCATE` on 30. This is confirmed on production, which closes the open question in audit item T9 (it was not just the local image). RLS does not govern `TRUNCATE`, but the API has no way to issue it, so this is defence in depth, not an open door.
- **Environment isolation is good in code and thin in infrastructure.** Dev and preview guards exist in the repository. Staging is a separate project with no Edge Functions, so migration rehearsal works but integration testing does not.

## Fact, inference, unverified

| Claim | Status |
|---|---|
| 97 `SECURITY DEFINER` functions in `public` executable by `anon` or `authenticated` (5 and 92) | Confirmed: catalogue query, 30 Nov 2026 |
| All 71 public tables have RLS; the only policy naming `anon` is a `false` deny-all on `whatsapp_manage_sessions` | Confirmed: `pg_class`, `pg_policy` |
| Every exposed function sets `search_path`; none of the `public` or `smarter_dog_private` definers lacks it | Confirmed |
| `anon` and `authenticated` have no `USAGE` on `smarter_dog_private`, and cannot execute its dispatchers | Confirmed |
| Gate class per function (appendix) | Source classification only: inferred from function text and first statements. Not behaviourally verified and not a line-by-line audit of 97 bodies |
| A gate check sits before any write in every gated function | Not verified |
| Practical reachability of `TRUNCATE` grants | Inference: PostgREST exposes no truncate verb; `anon` and `authenticated` cannot log in to Postgres directly |
| Vercel Preview variables, per-function `*_ALLOWED_ORIGINS` secrets | Not inspected |

## Classification

| Class | Count | Practical exposure |
|---|---|---|
| Public read (`anon`) | 5 | Salon-wide facts and the published policy state. Matches the five accepted in [supabase-advisors.md](../supabase-advisors.md). Lowest risk if they stay read-only; highest scrutiny if the set grows |
| Staff-gated | 39 | Reachable by any signed-in user but refused unless `is_staff()` or `require_staff()` holds. A customer account can call them and receive an error. Risk is a bug in the gate, not the grant |
| Customer-owned | 27 | Ownership is derived from `auth.uid()` or `owned_human_id()`, not passed in. Risk is a missed ownership join |
| Mixed staff/customer | 12 | Branch on `is_staff()`. Highest review value because a wrong branch crosses the staff/customer line (messaging, calendar feed tokens, signup approval) |
| Authenticated read, salon-wide | 7 | Occupancy, open days, rules. No customer rows. Needed before login completes for some, but `anon` cannot call them |
| Owner/role-gated | 3 | `update_booking_rules`, `extend_refund_calendar`, `set_customer_booking_intake_enabled`. Role check in body |
| Caller-state helper | 2 | `is_staff()` and `is_owner()` answer only for the caller. Required by RLS policies |
| Authenticated telemetry write | 2 | `log_booking_denial`, `log_funnel_event`. See finding F2 |

The per-function list is in the [appendix](#appendix-per-function-classification).

## Findings

| ID | Severity (inference) | Finding | Evidence | Recommendation |
|---|---|---|---|---|
| F1 | Low | `anon` holds `TRUNCATE`, `TRIGGER`, `REFERENCES` and DML on 27 public tables; `authenticated` holds `TRUNCATE` on 30. Effective access is nil today only because RLS has no `anon` policies and every table has RLS on | Privilege and policy queries | Revoke `TRUNCATE`, `TRIGGER`, `REFERENCES` from both roles, and all `anon` table privileges, in a small migration with pgTAP coverage. Also set default privileges so new tables do not inherit them (default ACLs were not inspected). Needs owner approval (G1, high-risk surface) |
| F2 | Low | `log_booking_denial` and `log_funnel_event` insert caller-supplied values, including `p_human_id`, with no ownership check. `log_booking_denial` also stores `p_reason_detail` unbounded. A signed-in customer could write misleading analytics rows or bloat the table. `log_funnel_event` trims its own text and whitelists codes | Function source | Validate `p_human_id` against the caller and bound `reason_detail`. Not tested, because testing means writing |
| F3 | Process | The advisor baseline is three functions behind (97 against 94), and its prose lists only functions accepted individually | Baseline against catalogue | Re-run the advisor check, review the newest migrations' functions (app messaging, trusted contacts, dog photos, booking revision) and refresh the baseline in one reviewed commit |
| F4 | Info | `anon` can also execute five `SECURITY INVOKER` capacity helpers (`get_max_seats_for_slot`, `get_seats_needed` and similar). Pure functions | Catalogue | None needed. Record as accepted |
| F5 | Info | Audit item T9 said `anon` could execute seven definers. Today it is five, all accepted. The "dead" `increment_conversation_unread` is not in the `anon` list | Catalogue | Close the function half of T9; keep the table-grant half under F1 |

Rejected as a finding: "94 executable `SECURITY DEFINER` functions is a vulnerability." The customer write path is deliberately RPC-only (CLAUDE.md), so these grants are the design. The useful work is proving each gate, not removing the grant.

## Owner decisions recorded (30 November 2026)

| Decision | Effect |
|---|---|
| F1: option A | A narrow migration is prepared, not applied: [plan](../plans/active/2026-11-30-ae-01-table-privilege-removal.md). Production application needs separate authorisation |
| F2 | Telemetry ownership and unbounded input become separate small packages |
| Verification level | Do not call the 97 functions proven secure. Prioritise negative authorisation tests for the highest-risk functions |
| Production catalogue reads | Accepted for this occasion: no customer records, no writes. Not a permission for future write-capable production connector use |
| #1324 | Production read-only access must be technically enforced, not instruction-dependent: [design](2026-11-30-ae-01-production-read-only-access-design.md) |

### Negative-test priority queue (package N1)

A rough text search of `supabase/tests` found a refusal assertion (`throws_ok` naming the function) for 32 of the 54 staff-gated, mixed and owner-gated functions. The 22 with none found are the starting queue. The search is a heuristic and can miss tests that call a function indirectly. Order by consequence:

1. Destructive or money-moving: `merge_humans`, `settle_booking_refund_due`, `resolve_visit_deposit_money`, `record_legacy_visit_opening_money`, `preview_legacy_visit_opening_money`.
2. Customer data and communications: `reject_customer_signup`, `replace_trusted_contacts`, `create_staff_booking_from_conversation`, `apply_whatsapp_booking_action`, `mark_whatsapp_conversation_read`, `get_staff_customer_credit_balance`.
3. Token-issuing: `get_or_create_calendar_feed_token`, `revoke_calendar_feed_token`.
4. Visit lifecycle: `decide_booking_change_request`, `record_customer_booking_contact`, `cancel_staff_booking_visit`, `reschedule_staff_booking_visit`, `update_staff_booking_visit`, `create_staff_visit`.
5. Reads: `booking_refund_calendar_status`, `get_booking_visit_policy_events`, `dismiss_delivery_failure`.

Each test should call as a signed-in non-staff customer and as a different customer where the function takes an id, and expect `42501` or the function's documented refusal.

## Environment isolation assessment

| Control | State | Evidence |
|---|---|---|
| Separate Supabase projects | Production `nlzhllhkigmsvrzduefz`, staging `btjnxvgkpdbfrrqxvkfj`, same organisation | Project listing |
| Staging contents | No Edge Functions deployed (verified). Data and secrets not inspected | `list_edge_functions` on staging |
| Dev server defaults | Offline sample data; live needs `dev:live` and shows a banner | CLAUDE.md, #875 plan |
| Preview builds | Build guard in `scripts/lib/preview-guard.mjs` fails a preview that would reach production. The Vercel Preview variable the guard needs was not inspected | Repository |
| CORS | `localhost` removed from the default allow-list. Per-function `*_ALLOWED_ORIGINS` secrets could still re-add it; not listed | `_shared/cors.ts` |
| Migrations | Manual, target-verified, named environments with separate tokens | [hosted-supabase-target-guard.md](../hosted-supabase-target-guard.md) |
| Hard-coded production ref in cron | Addressed by `20261129121000_dehardcode_reminder_cron_urls.sql` (not re-verified in the live cron table) | Migration filename and CLAUDE.md |
| Agent and connector access | **Gap.** This session's Supabase connector could reach both projects, including mutating tools. The repository hook (#1324) guards only the repository's own `.mcp.json`. A user-level connector in any other session is outside it | Tool list |

### What staging can and cannot rehearse

| Programme need | Staging today |
|---|---|
| Rehearse a migration on the real schema | Yes: `staging-apply-migrations.yml` and hosted pgTAP |
| Rehearse backup restore | Possible into staging; not tested here (AE-07) |
| Integration-test Edge Functions, webhooks, `pg_net` triggers | **No.** No functions, and the triggers resolve their target from `get_supabase_url()`, so they would call a project with nothing deployed |
| Test the job mechanism ADR (AE-03) | Not without deploying functions and separate secrets. This is the decision the owner declined on 28 September; it returns when AE-03 needs it |

## Recommendations

1. **Owner decision (lettered).** A: approve a small F1 migration, expand-only, with pgTAP, applied by the named production workflow. B: defer until AE-03 settles the grant model. C: do nothing. **Recommended: A**, because it removes a standing privilege that nothing uses and reverses with one `GRANT`.
2. **Do not revoke `EXECUTE` on the 92 authenticated functions.** Moving gates is the real work, and the customer app depends on them.
3. **Refresh the advisor baseline** after a reviewed pass over the three newest functions (F3). Read-only, can be a docs and JSON change.
4. **Isolate agent credentials.** Production read-only access must be technically enforced. The [design](2026-11-30-ae-01-production-read-only-access-design.md) stacks platform tool permissions, a database role and token scope under #1324.
5. **Re-verify next:** the Vercel Preview variable, `*_ALLOWED_ORIGINS` secret names, default ACLs, and the live cron URLs. Each is a read-only owner or admin check.

## Limits

- Classification is by source text, not execution. No function was called.
- The Vercel project was not inspected; its environment variables can carry secret values, so reading them needs an explicit decision.
- Staging data and secrets were not inspected.
- Production reads used a connector that was not confirmed read-only. Only catalogue `SELECT`s ran. The owner should confirm this was acceptable under the repository's "no standing production authority" rule.

## Appendix: per-function classification

| Function | Class | Gate evidence |
|---|---|---|
| `booking_policy_runtime` | Public read (anon) | Salon-wide facts only; no customer rows |
| `booking_policy_runtime_status` | Public read (anon) | Salon-wide facts only; no customer rows |
| `get_public_holiday_notices` | Public read (anon) | Salon-wide facts only; no customer rows |
| `get_public_open_days` | Public read (anon) | Salon-wide facts only; no customer rows |
| `get_public_salon_facts` | Public read (anon) | Salon-wide facts only; no customer rows |
| `cancel_customer_booking` | Customer-owned | Delegates to a dispatcher that derives ownership from `auth.uid()` |
| `cancel_customer_booking_visit` | Customer-owned | Delegates to a dispatcher that derives ownership from `auth.uid()` |
| `cancel_customer_credit_refund` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `complete_customer_profile` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `create_customer_booking_group` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `create_customer_dog` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `create_pending_customer` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `customer_owns_dog_photo_path` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `get_customer_booking_visit_capabilities` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `get_customer_credit_balance` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `link_customer_to_human` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `list_customer_booking_visits` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `list_customer_trusted_contacts` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `list_customer_trusted_humans` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `preview_customer_cancel_visit` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `remove_customer_trusted_contact` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `request_customer_credit_refund` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `request_customer_override_reschedule` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `request_dog_size_check` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `reschedule_customer_booking` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `save_customer_trusted_contact` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `set_customer_dog_photo` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `submit_customer_signup` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `update_customer_contact_details` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `update_customer_dog` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `withdraw_customer_booking_change_request` | Customer-owned | Ownership derived from `auth.uid()` or `owned_human_id()` |
| `withdraw_customer_booking_visit` | Customer-owned | Delegates to a dispatcher that derives ownership from `auth.uid()` |
| `is_owner` | Caller-state helper | Returns whether the caller is staff or owner |
| `is_staff` | Caller-state helper | Returns whether the caller is staff or owner |
| `apply_whatsapp_booking_action` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `approve_customer_signup` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `dismiss_delivery_failure` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `get_or_create_calendar_feed_token` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `link_pending_signup` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `mark_app_messages_read` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `record_legacy_visit_opening_money` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `revoke_calendar_feed_token` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `send_app_message` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `set_ai_whatsapp_enabled` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `staff_reenable_whatsapp_number` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `waive_late_cancellation` | Mixed staff/customer | `is_staff()` and `auth.uid()` branches |
| `extend_refund_calendar` | Owner/role-gated | Role check in body |
| `set_customer_booking_intake_enabled` | Owner/role-gated | Role check in body |
| `update_booking_rules` | Owner/role-gated | Role check in body |
| `current_customer_booking_rules` | Authenticated read, salon-wide | Occupancy or rules; no customer rows returned |
| `customer_change_deadline_preview` | Authenticated read, salon-wide | Occupancy or rules; no customer rows returned |
| `get_blocked_seats` | Authenticated read, salon-wide | Occupancy or rules; no customer rows returned |
| `get_immediate_slots` | Authenticated read, salon-wide | Occupancy or rules; no customer rows returned |
| `get_occupancy_range` | Authenticated read, salon-wide | Occupancy or rules; no customer rows returned |
| `get_open_days` | Authenticated read, salon-wide | Occupancy or rules; no customer rows returned |
| `get_slot_occupancy` | Authenticated read, salon-wide | Occupancy or rules; no customer rows returned |
| `approve_booking_visit` | Staff-gated | `require_staff()` is the first statement |
| `booking_refund_calendar_status` | Staff-gated | `is_staff()` in body |
| `cancel_staff_booking_visit` | Staff-gated | Delegates to a dispatcher whose body calls `require_staff()` |
| `create_staff_booking_from_conversation` | Staff-gated | `is_staff()` in body |
| `create_staff_booking_visit` | Staff-gated | Delegates to a dispatcher whose body calls `require_staff()` |
| `create_staff_visit` | Staff-gated | `is_staff()` in body |
| `current_booking_rules` | Staff-gated | `is_staff()` in body |
| `decide_booking_change_request` | Staff-gated | `require_staff()` is the first statement |
| `decide_customer_override_reschedule_request` | Staff-gated | `require_staff()` is the first statement |
| `decline_booking_visit` | Staff-gated | `require_staff()` is the first statement |
| `get_ai_whatsapp_settings` | Staff-gated | `is_staff()` in body |
| `get_booking_visit_backfill_review` | Staff-gated | `is_staff()` in body |
| `get_booking_visit_policy_events` | Staff-gated | `is_staff()` in body |
| `get_staff_customer_credit_balance` | Staff-gated | `is_staff()` in body |
| `get_staff_holidays` | Staff-gated | `is_staff()` in body |
| `list_staff_booking_policy_attention` | Staff-gated | `require_staff()` is the first statement |
| `list_staff_booking_visit` | Staff-gated | `require_staff()` is the first statement |
| `mark_booking_visit_no_show` | Staff-gated | `require_staff()` is the first statement |
| `mark_whatsapp_conversation_read` | Staff-gated | `is_staff()` in body |
| `merge_humans` | Staff-gated | `is_staff()` in body |
| `preview_booking_visit_backfill_reconciliation` | Staff-gated | `is_staff()` in body |
| `preview_legacy_visit_opening_money` | Staff-gated | `is_staff()` in body |
| `record_booking_incident` | Staff-gated | `require_staff()` is the first statement |
| `record_customer_booking_contact` | Staff-gated | `require_staff()` is the first statement |
| `record_visit_deposit_outcome` | Staff-gated | `require_staff()` is the first statement |
| `reject_customer_signup` | Staff-gated | `is_staff()` in body |
| `replace_trusted_contacts` | Staff-gated | `is_staff()` in body |
| `reschedule_staff_booking_visit` | Staff-gated | Delegates to a dispatcher whose body calls `require_staff()` |
| `resolve_visit_deposit_money` | Staff-gated | `require_staff()` is the first statement |
| `restore_booking_payment` | Staff-gated | `is_staff()` in body |
| `save_salon_holiday` | Staff-gated | `is_staff()` in body |
| `set_booking_incident_waiver` | Staff-gated | `require_staff()` is the first statement |
| `set_customer_deposit_override` | Staff-gated | `require_staff()` is the first statement |
| `settle_booking_refund_due` | Staff-gated | `require_staff()` is the first statement |
| `staff_customer_cancellation_history` | Staff-gated | `is_staff()` in body |
| `staff_customer_no_show_history` | Staff-gated | `is_staff()` in body |
| `staff_whatsapp_number_opt_out_scope` | Staff-gated | `is_staff()` in body |
| `update_staff_booking_visit` | Staff-gated | Delegates to a dispatcher whose body calls `require_staff()` |
| `waive_visit_deposit_requirement` | Staff-gated | `require_staff()` is the first statement |
| `log_booking_denial` | Authenticated telemetry write | No caller check; inserts caller-supplied values |
| `log_funnel_event` | Authenticated telemetry write | No caller check; inserts caller-supplied values |
