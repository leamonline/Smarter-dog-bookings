# AE-08.1 index review

**Status:** Recommendation only. No index is added or dropped here.
**Issue:** [#1353](https://github.com/leamonline/Smarter-dog-bookings/issues/1353) (AE-08.1)
**Baseline:** [`supabase/advisors/baseline.json`](../../supabase/advisors/baseline.json), `recorded_at` 2026-12-01, the hand acceptance in [#1387](https://github.com/leamonline/Smarter-dog-bookings/pull/1387). See [supabase-advisors.md](../supabase-advisors.md).
**Evidence:** index and foreign-key definitions in `supabase/migrations/`, and queries in `src/`, `ios/` and `supabase/functions/`. Stats say an index has not been scanned. A zero scan is not, by itself, a reason to drop an index that a real query still uses: a small table is often a sequential scan, and a dark-launched path has no traffic yet.

This page does not change the baseline. Eight `unused_index` rows that the 30 November audit reported as resolved, without naming them, are still in the file. They are classified with the rest. A `--update` from someone with a Management API token is what removes them.

## Counts

| Class | Unused indexes | Unindexed foreign keys | Total |
|---|---:|---:|---:|
| Keep | 37 | 65 | 102 |
| Candidate to drop | 17 | 0 | 17 |
| Candidate to add | 0 | 0 | 0 |
| Total findings | 54 | 65 | 119 |

Nothing here is a migration. Index changes still go through the [migration release procedure](../migrations.md).

## How a finding was classed

**Keep** (an unused index): a query in `src/`, `ios/`, `supabase/functions/` or a still-deployed SQL function filters, orders or joins on the index's leading columns; or the index is the covering index for a foreign key, so dropping it would put that key back on the unindexed list and make a parent delete scan the child; or the index serves the dormant visit-policy SQL, which stays until AE-02.2 decides the substrate's fate.

**Candidate to drop** (an unused index): no remaining query uses that shape. The column may still be written or selected. Dropping it does not remove a foreign-key covering index.

**Keep** (an unindexed foreign key): leave it unindexed. The child is small, the column is an audit actor with no list-by-actor query, the key is already accepted in [supabase-advisors.md](../supabase-advisors.md), or the child belongs to the inactive visit substrate. `merge_humans` does delete the losing human, which makes Postgres check every foreign key that points at `humans`. Those checks are cheap while the visit tables are not on a live write path. Index them in the change that activates the substrate, not as a blanket migration now.

**Candidate to add:** a missing foreign-key index that a current read, or a parent delete or update on a table the live app fills, would actually scan. None of the 65 meet that bar.

## Candidate to drop (17)

| Index | Table | Why |
|---|---|---|
| `idx_humans_preferred_channel` | `humans (preferred_channel)` where not null | [bookingConfirmationRepo.ts](../../src/supabase/repositories/bookingConfirmationRepo.ts) says the column is deliberately not read. The creating comment in `20260520210000` hoped the agent would filter on it. No query in `src/`, `ios/` or `supabase/functions/` does. Channel choice lives in [channelPolicy.ts](../../supabase/functions/_shared/channelPolicy.ts), not this column. |
| `idx_booking_denials_date` | `booking_denials (requested_date)` | [useDenialsData.ts](../../src/hooks/useDenialsData.ts) filters and orders `created_at`. `requested_date` is selected and written by `log_booking_denial`, never a predicate. `idx_booking_denials_created` is the index that scan, and it is not on the unused list. |
| `idx_data_access_log_created` | `data_access_log (created_at)` | The table is defined in `20260413140454` and has no reader in `src/`, `ios/` or `supabase/functions/`. The owner policy does not filter `created_at`. `idx_data_access_log_staff` is the foreign-key index and is not flagged unused. |
| `idx_ai_action_audit_created` | `whatsapp_ai_action_audit (created_at desc)` | The live count is `countRecentStagedActions` in [whatsapp-agent/handler.ts](../../supabase/functions/whatsapp-agent/handler.ts): `conversation_id`, `outcome = 'staged'`, `created_at >= since`. That shape matches the conversation index, which is not flagged unused. Nothing lists the whole audit by `created_at` alone. |
| `idx_ai_action_audit_outcome` | `whatsapp_ai_action_audit (outcome, created_at desc)` | Same query. `outcome` is not the leading filter; `conversation_id` is. No report filters `outcome` across conversations. |
| `idx_whatsapp_booking_actions_confirm_msg` | `whatsapp_booking_actions (customer_confirm_message_id)` where not null | The column comment in `20260512140000` says button replies are routed by this id. [whatsapp-agent/handler.ts](../../supabase/functions/whatsapp-agent/handler.ts) now matches `button_reply.id` to a uuid followed by `:yes` or `:no` and calls `apply-customer-confirm` with that action id. The column is still written by [confirmButtons.ts](../../supabase/functions/_shared/confirmButtons.ts). Nothing looks a row up by it. |
| `idx_whatsapp_booking_actions_awaiting_confirm` | `(state, customer_confirm_expires_at)` where `state = 'awaiting_customer_confirm'` | Expiry is checked on the action row after it is loaded by id (`apply-customer-confirm`) or by `conversation_id` (`hasLiveCancelAction`). There is no sweep of every awaiting row by `customer_confirm_expires_at`. Put this index back if that sweep is added. |
| `idx_whatsapp_conversations_state` | `whatsapp_conversations (state)` | Created with the table in `20260424001635`. Inbox and dashboard reads order by `last_message_at` or `last_inbound_at` ([inboxFetchers.ts](../../src/supabase/hooks/inbox/inboxFetchers.ts), [useWhatsAppSummary.ts](../../src/supabase/hooks/useWhatsAppSummary.ts)). No query filters `whatsapp_conversations.state`. The one `state = 'ai_handling'` update is a past data fix in `20260520220000`. |
| `idx_whatsapp_conversations_closed_at` | `(closed_at desc)` where `closed_at` is not null | [useAwaitingReply.ts](../../src/supabase/hooks/useAwaitingReply.ts) (named `useWhatsAppUnread.ts` at the review) filters `closed_at is null`, which this partial index cannot serve. The list is split into open and closed in [inboxListModel.ts](../../src/components/views/inbox/workspace/inboxListModel.ts) after the `last_message_at` read. |
| `idx_whatsapp_conversations_closure_suggested` | `(closure_suggested_at desc)` where suggested and not closed | `20260520200000` built it for a review sort. The closure pass updates rows whose `closure_suggested_at` is null, the opposite predicate. The inbox does not order by this column. |
| `idx_whatsapp_drafts_handoff` | `(state, created_at desc)` where `handoff_required` | [confirmationCompletes.ts](../../supabase/functions/whatsapp-send/confirmationCompletes.ts) and the agent look up drafts by `conversation_id` first, then `state` and `handoff_required`. The dashboard pending count filters `state = 'pending'` only. No global handoff queue uses this shape. |
| `idx_whatsapp_drafts_high_risk` | `(state, created_at desc)` where `risk_level = 'high'` | `risk_level` is selected and written. No query filters it. The inbox computes "needs a person" in memory from the drafts already loaded for one conversation. |
| `idx_whatsapp_templates_status` | `whatsapp_templates (status)` | [broadcast-message](../../supabase/functions/broadcast-message/index.ts) and [whatsapp-admin](../../supabase/functions/whatsapp-admin/index.ts) look up `name` and `language`, then read `status` in the result. The webhook updates `status`. The table is a handful of template rows. |
| `idx_whatsapp_flow_sessions_phone` | `whatsapp_flow_sessions (phone_e164)` | Sessions are loaded and updated by `flow_token` ([db.ts](../../supabase/functions/whatsapp-flow-endpoint/db.ts), the reschedule SQL in `20260723090000` and `20261129120000`). `phone_e164` is stored identity, not a lookup. The foreign-key indexes on `human_id` and `booking_id` are separate and are not on the unused list. |
| `idx_whatsapp_flow_sessions_expires` | `whatsapp_flow_sessions (expires_at)` | Expiry is read after the token lookup (`expires_at <= now()` on that one row). No job deletes expired sessions by `expires_at`. |
| `whatsapp_manage_sessions_expires_idx` | `whatsapp_manage_sessions (expires_at)` | The agent loads a session by its nonce id ([whatsapp-agent/handler.ts](../../supabase/functions/whatsapp-agent/handler.ts)). `20260619130000` says a cron can prune expired rows later. That cron was not added. `whatsapp_manage_sessions_human_status_idx` is the index the human/status lookup uses, and it is not flagged unused. |
| `whatsapp_messages_in_reply_to_idx` | `whatsapp_messages (in_reply_to_meta_id)` where not null | `20260601120000` says it is for "reactions for this message". Inbound code writes the column ([inboundMessage.ts](../../supabase/functions/_shared/inboundMessage.ts)). The inbox selects it with the conversation's messages ([inboxFetchers.ts](../../src/supabase/hooks/inbox/inboxFetchers.ts)) and does not filter on it. |

## Keep — unused indexes that a live query still uses (17)

| Index | Why it stays |
|---|---|
| `app_messages_conversation_created_idx` | [MessengerClient.swift](../../ios/SmarterDog/MessengerClient.swift) reads `app_messages` by `conversation_id` ordered by `created_at`. The index is `(conversation_id, created_at desc)`. The inbox is dark-launched, so a zero scan is expected. |
| `app_messages_customer_unread_idx` | Partial index for staff messages the customer has not read. `mark_app_messages_read` in `20261122170000` updates `customer_read_at` where it is null. Same dark launch. |
| `app_messages_staff_unread_idx` | The staff half of that read mark (`sender = 'customer'` and `staff_read_at` is null). |
| `booking_payment_history_booking_id_idx` | [useBookingPaymentHistory.ts](../../src/supabase/hooks/useBookingPaymentHistory.ts) filters `booking_id` and orders `id desc`, which is this index. Young ledger; already accepted on 6 October 2026. |
| `device_tokens_user_id_idx` | [deviceTokens.ts](../../supabase/functions/_shared/deviceTokens.ts) filters `user_id`. It is also the foreign-key index. Push is off, so it stays unused until then. Already accepted on 1 December 2026. |
| `idx_salon_todos_human_id` | [staffFollowUp.ts](../../supabase/functions/_shared/staffFollowUp.ts) looks for an open to-do with `.eq("human_id", humanId)`. `merge_humans` updates `waitlist` and other children by `human_id`; this index is also the foreign-key cover added in `20260710120000`. The to-do list itself loads every row, which is why the planner can ignore the index on a short list. |
| `idx_salon_todos_booking_visit_id` | Foreign-key cover. Closure SQL in `20260728214151` matches tasks on `booking_visit_id` and `closure_date`. |
| `idx_salon_todos_open_closure_date` | Partial index `(closure_date)` where `kind = 'closure_rearrangement'` and not done. `close_day_with_rearrangement_tasks` and `complete_closure_rearrangement_task` filter `closure_date` on those open tasks. |
| `salon_todos_dog_id_idx` | Full index behind `salon_todos_dog_id_fkey`, added in `20261010210000` because the partial open-to-do index cannot serve the foreign key. Dog-size SQL updates and deletes by `dog_id`. Already accepted on 10 October 2026. A delete of a dog is rare, so a zero scan is expected. |
| `idx_slack_alerts_queued` | `(created_at)` where `state = 'queued'`. `flushQueue` in [slack-alerts/index.ts](../../supabase/functions/slack-alerts/index.ts) is `.eq("state", "queued").order("created_at")`. Alerts are dark-launched. |
| `idx_waitlist_entries_human_id` | Foreign-key cover. The latest `merge_humans` (`20261129120500`) runs `update public.waitlist_entries … where human_id = p_loser`. |
| `idx_whatsapp_ai_action_audit_draft_id` | Covering index for the `draft_id` foreign key, added in `20260710120000` for parent deletes. The cap query does not need it. Dropping it would recreate an unindexed foreign key. |
| `idx_whatsapp_booking_actions_applied_booking_id` | Same migration: covering index for `applied_booking_id`. |
| `idx_whatsapp_booking_actions_decided_by` | Same migration: covering index for `decided_by` (an `auth.users` actor). The column is written, not listed. |
| `idx_whatsapp_booking_actions_draft_id` | Same migration: covering index for `draft_id`. |
| `idx_whatsapp_drafts_trigger_message_id` | Same migration: covering index for `trigger_message_id`. |
| `whatsapp_stop_applications_conversation_id_idx` | Foreign-key index on a table that gains one row per STOP. Already accepted on 23 October 2026. |

## Keep — unused indexes on the dormant visit substrate (20)

These tables are the visit-policy substrate. It is deployed and inactive: live callers stay on the v1 commands, and AE-02.2 has not removed the SQL. The indexes below match filters in that SQL (staff queues, visit history, refund-due sweeps, bill revisions, proposal lookups). They show as unused because that SQL is not called. Dropping them is an AE-02.2 decision, made with the substrate, not a performance tidy-up on its own.

- `booking_change_destinations_request_revision_idx`
- `booking_change_requests_pending_staff_queue_idx`
- `booking_change_requests_proposed_received_idx`
- `booking_change_requests_source_received_idx`
- `booking_change_reviews_customer_idx` (`smarter_dog_private.booking_change_reviews`)
- `booking_deposit_recon_visit_time_idx`
- `booking_events_visit_id_idx` (partial, `visit_id` not null; live booking events leave `visit_id` empty, so this index is the visit link only)
- `booking_financial_ledger_refund_due_idx`
- `booking_financial_ledger_refund_due_time_idx`
- `booking_financial_ledger_related_visit_idx`
- `booking_financial_ledger_settles_idx`
- `booking_financial_ledger_visit_idx`
- `booking_incident_audit_incident_time_idx`
- `booking_policy_audit_visit_idx`
- `booking_policy_incidents_human_date_idx`
- `booking_service_recon_visit_time_idx`
- `booking_visit_deposits_awaiting_idx`
- `booking_visit_service_payments_visit_revision_idx`
- `booking_visits_active_confirmed_date_idx`
- `booking_visits_staff_approval_queue_idx`

## Keep — unindexed foreign keys (65)

No candidate to add. The groups below are every `unindexed_foreign_keys` row in the baseline.

### Already accepted, and still right (5)

Left unindexed on purpose in [supabase-advisors.md](../supabase-advisors.md). Re-checked against current queries.

| Constraint | Why it stays unindexed |
|---|---|
| `humans_claims_human_id_fkey` | One claim pointer on `humans`. The signup writer sets `claims_human_id`. The table is the customer directory, not a large child of itself. |
| `booking_payment_history_restored_from_fkey` | Self-pointer. History is read by `booking_id` (`booking_payment_history_booking_id_idx`), not by `restored_from`. |
| `slack_alerts_booking_id_fkey` | The sweep reads `state = 'queued'` and `id`. It does not join alerts back to a booking. Bookings are cancelled, not deleted, on the live path. |
| `slack_alerts_conversation_id_fkey` | Same ledger. No query filters `conversation_id`. |
| `app_messages_staff_user_id_fkey` | Staff-sender column. Messages are read by `conversation_id`. The table is new and dark-launched. A staff-account delete would scan it; that is not a current path, and the table is still small. |

### Audit actors, no list-by-actor query (19)

Each references the staff user who recorded, decided, resolved, waived or published a row (`recorded_by`, `decided_by`, `actor_id`, `waived_by`, `updated_by`, `terms_notice_by`, `resolved_by`). Nothing in `src/`, `ios/` or `supabase/functions/` lists children by that column. Deleting an `auth.users` row is rare. A covering index would only speed that rare delete.

- `booking_change_requests_decided_by_fkey`
- `booking_customer_contact_events_recorded_by_fkey`
- `booking_deposit_bank_instruction_versions_recorded_by_fkey`
- `booking_deposit_money_reconciliations_resolved_by_fkey`
- `booking_financial_ledger_recorded_by_fkey`
- `booking_late_deposit_satisfaction_requests_decided_by_fkey`
- `booking_policy_audit_actor_id_fkey`
- `booking_policy_incident_audit_actor_id_fkey`
- `booking_policy_incidents_recorded_by_fkey`
- `booking_policy_incidents_waived_by_fkey`
- `booking_policy_settings_audit_actor_id_fkey`
- `booking_policy_settings_updated_by_fkey`
- `booking_refund_calendar_coverage_recorded_by_fkey`
- `booking_service_prepayment_reconciliations_resolved_by_fkey`
- `booking_terms_publication_versions_recorded_by_fkey`
- `booking_visit_deposits_recorded_by_fkey`
- `booking_visit_service_payments_recorded_by_fkey`
- `booking_visits_terms_notice_by_fkey`
- `customer_booking_rule_overrides_recorded_by_fkey` (`customer_booking_rule_overrides.human_id` is already indexed; `merge_humans` updates that column. This finding is the staff actor only.)

### Visit substrate, index with activation (41)

These keys sit on visit-policy tables, or on a visit column of a live table that v1 does not filter. No live query joins through them. Add the covering indexes in the migration that activates the substrate (AE-02.2), when the child tables will actually hold rows and `merge_humans`' delete of the loser will have something to find. Adding them now is the blanket index migration [supabase-advisors.md](../supabase-advisors.md) already declined.

`booking_events_policy_code_fkey` is the one key on a table the live app writes. Live events do not filter `policy_code`, and nothing deletes `booking_policy_versions`. It joins this group until a policy-version delete becomes a real path.

- `booking_change_destination_re_request_id_human_id_source_v_fkey`
- `booking_change_destination_reservations_human_id_fkey`
- `booking_change_requests_human_id_fkey`
- `booking_change_requests_source_visit_id_human_id_fkey`
- `booking_customer_contact_events_visit_id_fkey`
- `booking_deposit_money_reconciliations_human_id_fkey`
- `booking_deposit_money_reconciliations_resolution_event_id_fkey`
- `booking_deposit_money_reconciliations_visit_id_human_id_fkey`
- `booking_deposit_transfer_rese_destination_visit_id_human_i_fkey`
- `booking_deposit_transfer_reservat_source_visit_id_human_id_fkey`
- `booking_deposit_transfer_reservations_human_id_fkey`
- `booking_events_policy_code_fkey`
- `booking_financial_ledger_coverage_fk`
- `booking_financial_ledger_related_visit_id_human_id_fkey`
- `booking_financial_ledger_visit_id_human_id_fkey`
- `booking_late_deposit_satisfaction_req_terms_publication_id_fkey`
- `booking_late_deposit_satisfaction_reques_visit_id_human_id_fkey`
- `booking_late_deposit_satisfaction_requests_human_id_fkey`
- `booking_legacy_money_audit_visit_id_fkey`
- `booking_lineages_human_id_fkey`
- `booking_policy_audit_human_id_fkey`
- `booking_policy_incidents_visit_id_human_id_fkey`
- `booking_policy_settings_current_bank_instruction_id_fkey`
- `booking_policy_settings_current_terms_publication_id_fkey`
- `booking_service_prepayment_reconc_target_visit_id_human_id_fkey`
- `booking_service_prepayment_reconciliat_obligation_event_id_fkey`
- `booking_service_prepayment_reconciliatio_visit_id_human_id_fkey`
- `booking_service_prepayment_reconciliations_human_id_fkey`
- `booking_service_prepayment_reconciliations_target_visit_id_fkey`
- `booking_visit_deposits_bank_instruction_id_fkey`
- `booking_visit_deposits_disposition_event_id_fkey`
- `booking_visit_deposits_satisfaction_event_id_fkey`
- `booking_visit_deposits_terms_publication_id_fkey`
- `booking_visit_service_payments_human_id_fkey`
- `booking_visit_service_payments_visit_id_human_id_fkey`
- `booking_visits_eligibility_policy_code_fkey`
- `booking_visits_lineage_id_human_id_fkey`
- `booking_visits_policy_code_fkey`
- `booking_visits_terms_publication_id_fkey`
- `customer_credit_reservations_human_id_fkey`
- `customer_credit_reservations_visit_id_human_id_fkey`
