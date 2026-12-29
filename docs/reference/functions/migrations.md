# Migration and pgTAP register

A count credits the last CREATE per surviving key. Subsequent grants and alters have their own evidence. Migration numbers are filename prefixes. Test references include helpers and setup. This register does not show deployment state or passing results.

### MIGRATION0001

**`20260330095121_initial_schema`** · `supabase/migrations/20260330095121_initial_schema.sql`

1 INDEX · 1 RPC · 6 TABLE · 5 TRIGGER

### MIGRATION0002

**`20260330095135_auth_staff_profiles`** · `supabase/migrations/20260330095135_auth_staff_profiles.sql`

1 TABLE · 1 TRIGGER · Alters `public.staff_profiles`

### MIGRATION0003

**`20260330095217_phase5_schema`** · `supabase/migrations/20260330095217_phase5_schema.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`, `public.dogs`

### MIGRATION0004

**`20260330095231_rls_policies`** · `supabase/migrations/20260330095231_rls_policies.sql`

1 INDEX · 9 POLICY · Alters `public.bookings`, `public.day_settings`, `public.dogs`, `public.human_trusted_contacts`, `public.humans`, `public.salon_config`

### MIGRATION0005

**`20260330095239_restrict_role_escalation`** · `supabase/migrations/20260330095239_restrict_role_escalation.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0006

**`20260331083432_capacity_trigger`** · `supabase/migrations/20260331083432_capacity_trigger.sql`

5 RPC · 1 TRIGGER · Alters `public.salon_config`

### MIGRATION0007

**`20260401142945_phase2_booking`** · `supabase/migrations/20260401142945_phase2_booking.sql`

1 INDEX · 1 POLICY · Alters `public.bookings`

### MIGRATION0008

**`20260403160647_notification_log`** · `supabase/migrations/20260403160647_notification_log.sql`

3 INDEX · 1 POLICY · 1 TABLE · Alters `public.notification_log`

### MIGRATION0009

**`20260403161032_staff_profile_phone`** · `supabase/migrations/20260403161032_staff_profile_phone.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.staff_profiles`

### MIGRATION0010

**`20260404012036_revoke_demo_rpcs`** · `supabase/migrations/20260404012036_revoke_demo_rpcs.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0011

**`20260407212201_indexes_and_functions`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

4 INDEX · 9 POLICY

### MIGRATION0012

**`20260408013725_waitlist`** · `supabase/migrations/20260408013725_waitlist.sql`

1 TABLE · Alters `public.waitlist_entries`

### MIGRATION0013

**`20260408013843_fix_waitlist_policies`** · `supabase/migrations/20260408013843_fix_waitlist_policies.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0014

**`20260408032524_add_chain_id_to_bookings`** · `supabase/migrations/20260408032524_add_chain_id_to_bookings.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0015

**`20260412122503_cron_and_waitlist_notify`** · `supabase/migrations/20260412122503_cron_and_waitlist_notify.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.notification_log`

### MIGRATION0016

**`20260413135120_waitlist_pg_net_trigger`** · `supabase/migrations/20260413135120_waitlist_pg_net_trigger.sql`

1 TRIGGER

### MIGRATION0017

**`20260413135853_cancel_reason`** · `supabase/migrations/20260413135853_cancel_reason.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0018

**`20260413140454_security_hardening`** · `supabase/migrations/20260413140454_security_hardening.sql`

2 INDEX · 4 POLICY · 1 TABLE · Alters `public.data_access_log`

### MIGRATION0019

**`20260414022627_fix_staff_profiles_rls_recursion`** · `supabase/migrations/20260414022627_fix_staff_profiles_rls_recursion.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0020

**`20260414022635_calendar_feed_tokens`** · `supabase/migrations/20260414022635_calendar_feed_tokens.sql`

3 INDEX · 1 RPC · 1 TABLE · Alters `public.calendar_feed_tokens`

### MIGRATION0021

**`20260414022643_fix_calendar_token_search_path`** · `supabase/migrations/20260414022643_fix_calendar_token_search_path.sql`

1 RPC

### MIGRATION0022

**`20260414134227_fix_waitlist_rls`** · `supabase/migrations/20260414134227_fix_waitlist_rls.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0023

**`20260414163119_restrict_customer_self_update`** · `supabase/migrations/20260414163119_restrict_customer_self_update.sql`

1 TRIGGER

### MIGRATION0024

**`20260416084722_fix_waitlist_trigger_auth`** · `supabase/migrations/20260416084722_fix_waitlist_trigger_auth.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0025

**`20260421115214_add_deposit_amount_to_bookings`** · `supabase/migrations/20260421115214_add_deposit_amount_to_bookings.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0026

**`20260422004157_reminder_preferences`** · `supabase/migrations/20260422004157_reminder_preferences.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`

### MIGRATION0027

**`20260422012809_groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

1 BUCKET · 2 INDEX · 7 POLICY · 1 TABLE · 1 TRIGGER · Alters `public.groom_photos`

### MIGRATION0028

**`20260422013402_create_salon_todos_table`** · `supabase/migrations/20260422013402_create_salon_todos_table.sql`

1 REALTIME · 1 TABLE · Alters `public.salon_todos`

### MIGRATION0029

**`20260422073008_secure_salon_todos`** · `supabase/migrations/20260422073008_secure_salon_todos.sql`

4 POLICY

### MIGRATION0030

**`20260422081058_performance_advisors`** · `supabase/migrations/20260422081058_performance_advisors.sql`

1 INDEX · 1 POLICY

### MIGRATION0031

**`20260422160125_trusted_relationship`** · `supabase/migrations/20260422160125_trusted_relationship.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.human_trusted_contacts`

### MIGRATION0032

**`20260424001635_whatsapp_schema`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

17 INDEX · 10 POLICY · 6 TABLE · 4 TRIGGER · Alters `public.salon_config`, `public.whatsapp_booking_actions`, `public.whatsapp_conversations`, `public.whatsapp_drafts`, `public.whatsapp_events`, `public.whatsapp_messages`, `public.whatsapp_templates`

### MIGRATION0033

**`20260424001657_whatsapp_agent_trigger`** · `supabase/migrations/20260424001657_whatsapp_agent_trigger.sql`

1 RPC · 1 TRIGGER

### MIGRATION0034

**`20260424003835_whatsapp_agent_config`** · `supabase/migrations/20260424003835_whatsapp_agent_config.sql`

1 TABLE · Alters `public.app_settings`

### MIGRATION0035

**`20260424021708_whatsapp_unread_count_fix`** · `supabase/migrations/20260424021708_whatsapp_unread_count_fix.sql`

2 RPC · 1 TRIGGER

### MIGRATION0036

**`20260424022138_whatsapp_draft_reject_reason`** · `supabase/migrations/20260424022138_whatsapp_draft_reject_reason.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.whatsapp_drafts`

### MIGRATION0037

**`20260427142614_whatsapp_realtime_publication`** · `supabase/migrations/20260427142614_whatsapp_realtime_publication.sql`

3 REALTIME

### MIGRATION0038

**`20260427145146_whatsapp_last_outbound_at`** · `supabase/migrations/20260427145146_whatsapp_last_outbound_at.sql`

1 RPC · 1 TRIGGER

### MIGRATION0039

**`20260427151411_apply_whatsapp_booking_action`** · `supabase/migrations/20260427151411_apply_whatsapp_booking_action.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0040

**`20260428055019_whatsapp_agent_availability`** · `supabase/migrations/20260428055019_whatsapp_agent_availability.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0041

**`20260428224246_whatsapp_agent_large_dog_availability`** · `supabase/migrations/20260428224246_whatsapp_agent_large_dog_availability.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0042

**`20260430090711_whatsapp_agent_availability_honour_seat_overrides`** · `supabase/migrations/20260430090711_whatsapp_agent_availability_honour_seat_overrides.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0043

**`20260430121357_whatsapp_agent_availability_overrides_coalesce`** · `supabase/migrations/20260430121357_whatsapp_agent_availability_overrides_coalesce.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0044

**`20260505104132_whatsapp_agent_risk_and_state`** · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql`

2 INDEX · Alters `public.whatsapp_conversations`, `public.whatsapp_drafts`

### MIGRATION0045

**`20260505202745_booking_status_notification_triggers`** · `supabase/migrations/20260505202745_booking_status_notification_triggers.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.notification_log`

### MIGRATION0046

**`20260505210120_webhook_secret_via_vault`** · `supabase/migrations/20260505210120_webhook_secret_via_vault.sql`

1 RPC

### MIGRATION0047

**`20260505210721_humans_opt_out_columns`** · `supabase/migrations/20260505210721_humans_opt_out_columns.sql`

1 RPC · 1 TRIGGER · Alters `public.humans`

### MIGRATION0048

**`20260506153101_fix_security_notifications_status`** · `supabase/migrations/20260506153101_fix_security_notifications_status.sql`

1 TRIGGER · Alters `public.bookings`, `public.notification_log`

### MIGRATION0049

**`20260506220411_fix_codex_security_scan_findings`** · `supabase/migrations/20260506220411_fix_codex_security_scan_findings.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0050

**`20260507132300_performance_indexes`** · `supabase/migrations/20260507132300_performance_indexes.sql`

2 INDEX

### MIGRATION0051

**`20260507132400_dehardcode_notify_urls`** · `supabase/migrations/20260507132400_dehardcode_notify_urls.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0052

**`20260510235900_drop_supabase_url_fallback`** · `supabase/migrations/20260510235900_drop_supabase_url_fallback.sql`

1 RPC

### MIGRATION0053

**`20260511000000_link_customer_to_human_session_only`** · `supabase/migrations/20260511000000_link_customer_to_human_session_only.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0054

**`20260511093000_customer_phone_on_file`** · `supabase/migrations/20260511093000_customer_phone_on_file.sql`

1 RPC

### MIGRATION0055

**`20260511110000_customer_phone_lookup_rate_limit`** · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql`

1 INDEX · 2 RPC · 1 TABLE · Alters `public.customer_phone_lookup_attempts`

### MIGRATION0056

**`20260511150000_fix_customer_phone_normalisation_no_plus`** · `supabase/migrations/20260511150000_fix_customer_phone_normalisation_no_plus.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0057

**`20260512000000_drop_customer_bookings_delete_policy`** · `supabase/migrations/20260512000000_drop_customer_bookings_delete_policy.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0058

**`20260512140000_whatsapp_autonomous_booking`** · `supabase/migrations/20260512140000_whatsapp_autonomous_booking.sql`

2 INDEX · Alters `public.bookings`, `public.humans`, `public.whatsapp_booking_actions`, `public.whatsapp_conversations`

### MIGRATION0059

**`20260512160000_whatsapp_ai_humans_phone_unique`** · `supabase/migrations/20260512160000_whatsapp_ai_humans_phone_unique.sql`

1 INDEX

### MIGRATION0060

**`20260513000000_whatsapp_booking_actions_realtime`** · `supabase/migrations/20260513000000_whatsapp_booking_actions_realtime.sql`

1 REALTIME

### MIGRATION0061

**`20260513070109_allow_customer_self_claim_user_id`** · `supabase/migrations/20260513070109_allow_customer_self_claim_user_id.sql`

1 RPC

### MIGRATION0062

**`20260513120000_booking_breed_owner_snapshots`** · `supabase/migrations/20260513120000_booking_breed_owner_snapshots.sql`

1 TRIGGER · Alters `public.bookings`

### MIGRATION0063

**`20260513130000_whatsapp_auto_send_default_off`** · `supabase/migrations/20260513130000_whatsapp_auto_send_default_off.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.whatsapp_conversations`

### MIGRATION0064

**`20260513140000_link_bookings_to_whatsapp`** · `supabase/migrations/20260513140000_link_bookings_to_whatsapp.sql`

1 INDEX · Alters `public.bookings`

### MIGRATION0065

**`20260513150000_fix_null_surnames`** · `supabase/migrations/20260513150000_fix_null_surnames.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`

### MIGRATION0066

**`20260513170000_add_customer_trusted_human_rpc`** · `supabase/migrations/20260513170000_add_customer_trusted_human_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0067

**`20260513180000_update_customer_dog_rpc`** · `supabase/migrations/20260513180000_update_customer_dog_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0068

**`20260517120000_allow_in_bath_and_completed_statuses`** · `supabase/migrations/20260517120000_allow_in_bath_and_completed_statuses.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0069

**`20260518000000_capacity_trigger_staff_override_approval`** · `supabase/migrations/20260518000000_capacity_trigger_staff_override_approval.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0070

**`20260518100000_staff_capacity_override_column`** · `supabase/migrations/20260518100000_staff_capacity_override_column.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0071

**`20260518150000_bookings_unique_dog_per_slot`** · `supabase/migrations/20260518150000_bookings_unique_dog_per_slot.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0072

**`20260518160000_supabase_advisor_fixes`** · `supabase/migrations/20260518160000_supabase_advisor_fixes.sql`

2 POLICY · Alters `public.stamp_opt_out_timestamps()`, `public.validate_booking_capacity()`

### MIGRATION0073

**`20260518170000_clear_unknown_breeds`** · `supabase/migrations/20260518170000_clear_unknown_breeds.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.dogs`

### MIGRATION0074

**`20260518180000_restore_staff_bookings_delete_grant`** · `supabase/migrations/20260518180000_restore_staff_bookings_delete_grant.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0075

**`20260518190000_booking_dog_name_snapshot`** · `supabase/migrations/20260518190000_booking_dog_name_snapshot.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0076

**`20260519000000_capacity_trigger_hardening`** · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql`

2 INDEX · 1 POLICY · 1 TABLE · 1 TRIGGER · Alters `public.booking_capacity_audit`, `public.bookings`

### MIGRATION0077

**`20260519050000_capacity_trigger_advisory_lock_and_diag`** · `supabase/migrations/20260519050000_capacity_trigger_advisory_lock_and_diag.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.booking_capacity_audit`

### MIGRATION0078

**`20260519055000_capacity_helpers_security_definer`** · `supabase/migrations/20260519055000_capacity_helpers_security_definer.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0079

**`20260520100000_restore_mark_whatsapp_read_grant`** · `supabase/migrations/20260520100000_restore_mark_whatsapp_read_grant.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0080

**`20260520100100_restore_apply_whatsapp_booking_action_grant`** · `supabase/migrations/20260520100100_restore_apply_whatsapp_booking_action_grant.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0081

**`20260520200000_inbox_closure_model`** · `supabase/migrations/20260520200000_inbox_closure_model.sql`

1 CRON · 2 INDEX · Alters `public.whatsapp_conversations`

### MIGRATION0082

**`20260520210000_messaging_channel`** · `supabase/migrations/20260520210000_messaging_channel.sql`

2 INDEX · Alters `public.humans`, `public.whatsapp_conversations`, `public.whatsapp_messages`

### MIGRATION0083

**`20260520220000_ai_on_demand_default`** · `supabase/migrations/20260520220000_ai_on_demand_default.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.whatsapp_conversations`

### MIGRATION0084

**`20260520230000_dashboard_summary_cache`** · `supabase/migrations/20260520230000_dashboard_summary_cache.sql`

1 POLICY · 1 TABLE · Alters `public.dashboard_summary_cache`

### MIGRATION0085

**`20260520240000_auto_supersede_stale_drafts`** · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql`

2 RPC · 2 TRIGGER

### MIGRATION0086

**`20260520250000_booking_events`** · `supabase/migrations/20260520250000_booking_events.sql`

2 INDEX · 1 POLICY · 1 RPC · 1 TABLE · Alters `public.booking_events`

### MIGRATION0087

**`20260521120000_whatsapp_ai_action_audit`** · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql`

3 INDEX · 1 POLICY · 1 TABLE · Alters `public.whatsapp_ai_action_audit`

### MIGRATION0088

**`20260521130000_deactivate_calendar_tokens_on_unlink`** · `supabase/migrations/20260521130000_deactivate_calendar_tokens_on_unlink.sql`

1 RPC · 1 TRIGGER

### MIGRATION0089

**`20260522120000_get_open_days_rpc`** · `supabase/migrations/20260522120000_get_open_days_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0090

**`20260525120000_fix_partial_owner_name_snapshot`** · `supabase/migrations/20260525120000_fix_partial_owner_name_snapshot.sql`

1 RPC · Alters `public.bookings`

### MIGRATION0091

**`20260525130000_messaging_channel_email`** · `supabase/migrations/20260525130000_messaging_channel_email.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`, `public.whatsapp_conversations`, `public.whatsapp_messages`

### MIGRATION0092

**`20260526120000_drop_booking_ready_trigger`** · `supabase/migrations/20260526120000_drop_booking_ready_trigger.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0093

**`20260526130000_whatsapp_flow_sessions`** · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql`

2 INDEX · 1 POLICY · 1 TABLE · Alters `public.whatsapp_flow_sessions`

### MIGRATION0094

**`20260531120000_booking_reminder_confirmed`** · `supabase/migrations/20260531120000_booking_reminder_confirmed.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0095

**`20260531200942_raise_pg_net_timeout_in_fire_whatsapp_agent`** · `supabase/migrations/20260531200942_raise_pg_net_timeout_in_fire_whatsapp_agent.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0096

**`20260601031624_realtime_publication_dashboard_tables`** · `supabase/migrations/20260601031624_realtime_publication_dashboard_tables.sql`

3 REALTIME

### MIGRATION0097

**`20260601120000_whatsapp_reaction_fields`** · `supabase/migrations/20260601120000_whatsapp_reaction_fields.sql`

1 INDEX · Alters `public.whatsapp_messages`

### MIGRATION0098

**`20260602090000_fix_calendar_feed_token_type_escalation`** · `supabase/migrations/20260602090000_fix_calendar_feed_token_type_escalation.sql`

1 POLICY

### MIGRATION0099

**`20260602093000_capacity_revalidate_on_uncancel`** · `supabase/migrations/20260602093000_capacity_revalidate_on_uncancel.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0100

**`20260603120000_get_slot_occupancy_rpc`** · `supabase/migrations/20260603120000_get_slot_occupancy_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0101

**`20260603130000_lock_get_open_days_to_authenticated`** · `supabase/migrations/20260603130000_lock_get_open_days_to_authenticated.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0102

**`20260603140000_calendar_safe_booking_writes`** · `supabase/migrations/20260603140000_calendar_safe_booking_writes.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0103

**`20260603140100_lock_customer_booking_inserts`** · `supabase/migrations/20260603140100_lock_customer_booking_inserts.sql`

1 POLICY

### MIGRATION0104

**`20260603150000_waitlist_combined_policies`** · `supabase/migrations/20260603150000_waitlist_combined_policies.sql`

3 POLICY

### MIGRATION0105

**`20260603160000_lock_day_settings_to_staff_and_rpc`** · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql`

4 POLICY · Alters `public.day_settings`

### MIGRATION0106

**`20260604120000_add_salon_config_settings`** · `supabase/migrations/20260604120000_add_salon_config_settings.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.salon_config`

### MIGRATION0107

**`20260608010000_drop_briefings_table`** · `supabase/migrations/20260608010000_drop_briefings_table.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0108

**`20260608120000_merge_humans_rpc`** · `supabase/migrations/20260608120000_merge_humans_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0109

**`20260608130000_humans_archived_at`** · `supabase/migrations/20260608130000_humans_archived_at.sql`

1 INDEX · Alters `public.humans`

### MIGRATION0110

**`20260608140000_search_humans_directory_rpc`** · `supabase/migrations/20260608140000_search_humans_directory_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0111

**`20260608145000_dogs_archived_at`** · `supabase/migrations/20260608145000_dogs_archived_at.sql`

1 INDEX · Alters `public.dogs`

### MIGRATION0112

**`20260608150000_search_dogs_directory_rpc`** · `supabase/migrations/20260608150000_search_dogs_directory_rpc.sql`

1 RPC

### MIGRATION0113

**`20260608160000_customer_profile_gate`** · `supabase/migrations/20260608160000_customer_profile_gate.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`

### MIGRATION0114

**`20260609100000_customer_password_auth`** · `supabase/migrations/20260609100000_customer_password_auth.sql`

1 RPC

### MIGRATION0115

**`20260609120000_fix_link_customer_phone_normalisation`** · `supabase/migrations/20260609120000_fix_link_customer_phone_normalisation.sql`

1 RPC

### MIGRATION0116

**`20260609140000_join_the_pack_signup`** · `supabase/migrations/20260609140000_join_the_pack_signup.sql`

2 RPC · Alters `public.dogs`, `public.humans`, `public.notification_log`, `public.salon_todos`

### MIGRATION0117

**`20260609160000_prune_abandoned_signups`** · `supabase/migrations/20260609160000_prune_abandoned_signups.sql`

1 CRON

### MIGRATION0118

**`20260609180000_prune_signups_cleanup_auth_users`** · `supabase/migrations/20260609180000_prune_signups_cleanup_auth_users.sql`

1 RPC

### MIGRATION0119

**`20260609200000_humans_directory_pending_filter`** · `supabase/migrations/20260609200000_humans_directory_pending_filter.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0120

**`20260610150000_replace_trusted_contacts_rpc`** · `supabase/migrations/20260610150000_replace_trusted_contacts_rpc.sql`

1 RPC

### MIGRATION0121

**`20260614120000_clear_snooze_on_inbound`** · `supabase/migrations/20260614120000_clear_snooze_on_inbound.sql`

1 RPC · 1 TRIGGER

### MIGRATION0122

**`20260614140000_staff_quick_book_from_conversation`** · `supabase/migrations/20260614140000_staff_quick_book_from_conversation.sql`

1 RPC

### MIGRATION0123

**`20260615120000_reminder_meta_template_and_sms_fallback`** · `supabase/migrations/20260615120000_reminder_meta_template_and_sms_fallback.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.notification_log`

### MIGRATION0124

**`20260615130000_lock_deactivate_calendar_tokens_fn_grants`** · `supabase/migrations/20260615130000_lock_deactivate_calendar_tokens_fn_grants.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0125

**`20260615140000_confirmation_fallback_and_pending_reaper`** · `supabase/migrations/20260615140000_confirmation_fallback_and_pending_reaper.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.notification_log`

### MIGRATION0126

**`20260615150000_security_revoke_dangerous_grants`** · `supabase/migrations/20260615150000_security_revoke_dangerous_grants.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0127

**`20260615160000_booking_integrity_hardening`** · `supabase/migrations/20260615160000_booking_integrity_hardening.sql`

1 RPC · 1 TRIGGER

### MIGRATION0128

**`20260615170000_revoke_internal_function_grants`** · `supabase/migrations/20260615170000_revoke_internal_function_grants.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0129

**`20260615180000_revoke_internal_availability_helper_grants`** · `supabase/migrations/20260615180000_revoke_internal_availability_helper_grants.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0130

**`20260616120000_capacity_trigger_security_definer`** · `supabase/migrations/20260616120000_capacity_trigger_security_definer.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.validate_booking_capacity()`

### MIGRATION0131

**`20260616140000_booking_notify_human_ids`** · `supabase/migrations/20260616140000_booking_notify_human_ids.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0132

**`20260617120000_booking_events_actor`** · `supabase/migrations/20260617120000_booking_events_actor.sql`

2 RPC · 2 TRIGGER · Alters `public.booking_events`

### MIGRATION0133

**`20260617130000_humans_phone_mobile_shape_check`** · `supabase/migrations/20260617130000_humans_phone_mobile_shape_check.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`

### MIGRATION0134

**`20260618143000_revoke_validate_booking_capacity_execute`** · `supabase/migrations/20260618143000_revoke_validate_booking_capacity_execute.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0135

**`20260618144000_drop_link_or_create_customer_human`** · `supabase/migrations/20260618144000_drop_link_or_create_customer_human.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0136

**`20260619120000_whatsapp_group_booking_rpc`** · `supabase/migrations/20260619120000_whatsapp_group_booking_rpc.sql`

1 RPC

### MIGRATION0137

**`20260619130000_whatsapp_manage_booking`** · `supabase/migrations/20260619130000_whatsapp_manage_booking.sql`

2 INDEX · 1 TABLE · Alters `public.whatsapp_manage_sessions`

### MIGRATION0138

**`20260622100000_daily_dog_cap`** · `supabase/migrations/20260622100000_daily_dog_cap.sql`

1 RPC · Alters `public.booking_capacity_audit`, `public.salon_config`

### MIGRATION0139

**`20260622110000_get_occupancy_range_rpc`** · `supabase/migrations/20260622110000_get_occupancy_range_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0140

**`20260623120000_whatsapp_last_message`** · `supabase/migrations/20260623120000_whatsapp_last_message.sql`

1 RPC · 1 TRIGGER · Alters `public.whatsapp_conversations`

### MIGRATION0141

**`20260623130000_dog_pregnancy_gate`** · `supabase/migrations/20260623130000_dog_pregnancy_gate.sql`

1 RPC · 1 TRIGGER · Alters `public.dogs`

### MIGRATION0142

**`20260624120000_notification_dismissals`** · `supabase/migrations/20260624120000_notification_dismissals.sql`

1 POLICY · 1 REALTIME · 1 RPC · 1 TABLE · Alters `public.notification_dismissals`

### MIGRATION0143

**`20260625090000_create_customer_dog_rpc`** · `supabase/migrations/20260625090000_create_customer_dog_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0144

**`20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles`** · `supabase/migrations/20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.groom_photos / staff_delete_groom_photos`, `public.groom_photos / staff_insert_groom_photos`, `public.groom_photos / staff_select_groom_photos`, `public.groom_photos / staff_update_groom_photos`

### MIGRATION0145

**`20260625130000_staff_web_push`** · `supabase/migrations/20260625130000_staff_web_push.sql`

2 INDEX · 8 POLICY · 2 TABLE · Alters `public.notification_log`, `public.staff_alert_prefs`, `public.staff_push_subscriptions`

### MIGRATION0146

**`20260625140000_staff_web_push_triggers`** · `supabase/migrations/20260625140000_staff_web_push_triggers.sql`

1 RPC · 4 TRIGGER

### MIGRATION0147

**`20260627120000_get_blocked_seats_rpc`** · `supabase/migrations/20260627120000_get_blocked_seats_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0148

**`20260627130000_staff_push_trigger_guard`** · `supabase/migrations/20260627130000_staff_push_trigger_guard.sql`

3 RPC

### MIGRATION0149

**`20260627140000_humans_heard_about_us`** · `supabase/migrations/20260627140000_humans_heard_about_us.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`

### MIGRATION0150

**`20260627150000_booking_creator`** · `supabase/migrations/20260627150000_booking_creator.sql`

1 RPC · 1 TRIGGER · Alters `public.bookings`

### MIGRATION0151

**`20260627160000_booking_completion`** · `supabase/migrations/20260627160000_booking_completion.sql`

2 RPC · 2 TRIGGER · Alters `public.booking_events`, `public.bookings`, `public.dogs`

### MIGRATION0152

**`20260627170000_day_closure_broadcast`** · `supabase/migrations/20260627170000_day_closure_broadcast.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.notification_log`

### MIGRATION0153

**`20260630120000_booking_confirmation_channel`** · `supabase/migrations/20260630120000_booking_confirmation_channel.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0154

**`20260630130000_day_closure_template_wording`** · `supabase/migrations/20260630130000_day_closure_template_wording.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0155

**`20260701213000_revoke_anon_trigger_grants_push_and_booking`** · `supabase/migrations/20260701213000_revoke_anon_trigger_grants_push_and_booking.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0156

**`20260701230000_staff_booking_group_rpc`** · `supabase/migrations/20260701230000_staff_booking_group_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0157

**`20260702130000_last_minute_immediate_slots`** · `supabase/migrations/20260702130000_last_minute_immediate_slots.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.day_settings`

### MIGRATION0158

**`20260702150000_enforce_single_seat_blocks`** · `supabase/migrations/20260702150000_enforce_single_seat_blocks.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0159

**`20260702170000_extra_slots_bookable`** · `supabase/migrations/20260702170000_extra_slots_bookable.sql`

1 RPC

### MIGRATION0160

**`20260702180000_booking_lifecycle_timestamps`** · `supabase/migrations/20260702180000_booking_lifecycle_timestamps.sql`

1 TRIGGER · Alters `public.bookings`

### MIGRATION0161

**`20260702181000_booking_denials`** · `supabase/migrations/20260702181000_booking_denials.sql`

2 INDEX · 1 POLICY · 1 TABLE · Alters `public.booking_denials`

### MIGRATION0162

**`20260702182000_retention_marks`** · `supabase/migrations/20260702182000_retention_marks.sql`

1 INDEX · 1 POLICY · 1 TABLE · 1 TRIGGER · Alters `public.retention_marks`

### MIGRATION0163

**`20260702183000_retention_interval_rpc`** · `supabase/migrations/20260702183000_retention_interval_rpc.sql`

1 RPC

### MIGRATION0164

**`20260704120000_booking_funnel_events`** · `supabase/migrations/20260704120000_booking_funnel_events.sql`

2 INDEX · 1 POLICY · 1 TABLE · Alters `public.booking_funnel_events`

### MIGRATION0165

**`20260704130000_payment_method_and_paid_at`** · `supabase/migrations/20260704130000_payment_method_and_paid_at.sql`

1 RPC · 1 TRIGGER · Alters `public.bookings`

### MIGRATION0166

**`20260706120000_reset_reminder_on_reschedule`** · `supabase/migrations/20260706120000_reset_reminder_on_reschedule.sql`

1 TRIGGER

### MIGRATION0167

**`20260707120000_validate_humans_phone_mobile_shape`** · `supabase/migrations/20260707120000_validate_humans_phone_mobile_shape.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`

### MIGRATION0168

**`20260709120000_booking_completion_insert_coverage`** · `supabase/migrations/20260709120000_booking_completion_insert_coverage.sql`

2 TRIGGER

### MIGRATION0169

**`20260710120000_performance_advisor_fk_indexes_and_pk`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

16 INDEX · Alters `public.customer_phone_lookup_attempts`

### MIGRATION0170

**`20260710130000_security_advisor_hardening`** · `supabase/migrations/20260710130000_security_advisor_hardening.sql`

1 POLICY

### MIGRATION0171

**`20260710150000_booking_price_override_and_price_hygiene`** · `supabase/migrations/20260710150000_booking_price_override_and_price_hygiene.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`, `public.dogs`

### MIGRATION0172

**`20260710160000_salon_config_pricing_pence`** · `supabase/migrations/20260710160000_salon_config_pricing_pence.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0173

**`20260711120000_whatsapp_inbound_media`** · `supabase/migrations/20260711120000_whatsapp_inbound_media.sql`

1 BUCKET · 1 POLICY · Alters `public.whatsapp_messages`

### MIGRATION0174

**`20260712115759_legal_risk_tranche1`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

1 INDEX · 4 POLICY · 4 RPC · 1 TABLE · Alters `public.dogs`

### MIGRATION0175

**`20260714120000_human_booking_rules_and_deposits`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

1 INDEX · 3 RPC · 4 TRIGGER · Alters `public.bookings`, `public.humans`

### MIGRATION0176

**`20260714134037_grant_slots_are_hhmm_for_writes`** · `supabase/migrations/20260714134037_grant_slots_are_hhmm_for_writes.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0177

**`20260719182343_atomic_customer_reschedule`** · `supabase/migrations/20260719182343_atomic_customer_reschedule.sql`

1 TABLE

### MIGRATION0178

**`20260721134152_hide_unfinished_self_signup_shells`** · `supabase/migrations/20260721134152_hide_unfinished_self_signup_shells.sql`

1 RPC

### MIGRATION0179

**`20260723090000_whatsapp_atomic_reschedule`** · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql`

2 RPC · 1 TABLE · 1 TRIGGER · Alters `public.whatsapp_reschedule_receipts`

### MIGRATION0180

**`20260726144000_booking_visit_foundation`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

8 INDEX · 19 RPC · 4 TABLE · 12 TRIGGER · 1 VIEW · Alters `public.booking_lineages`, `public.booking_policy_versions`, `public.booking_visit_backfill_reconciliation_audit`, `public.booking_visits`, `public.bookings`

### MIGRATION0181

**`20260726144001_authoritative_booking_policy_rules`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

15 RPC · 4 TABLE · 4 TRIGGER · Alters `public.booking_deposit_bank_instruction_versions`, `public.booking_policy_settings`, `public.booking_policy_settings_audit`, `public.booking_terms_publication_versions`, `public.booking_visits`

### MIGRATION0182

**`20260726144002_visit_deposits_incidents_credits`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

1 CRON · 16 INDEX · 19 RPC · 19 TABLE · 13 TRIGGER · 1 VIEW · Alters `public.booking_change_destination_reservations`, `public.booking_change_requests`, `public.booking_customer_contact_events`, `public.booking_deposit_money_reconciliations`, `public.booking_deposit_transfer_reservations`, `public.booking_financial_ledger`, `public.booking_late_deposit_satisfaction_requests`, `public.booking_legacy_money_audit`, `public.booking_policy_audit`, `public.booking_policy_incident_audit`, `public.booking_policy_incidents`, `public.booking_refund_calendar_coverage`, `public.booking_refund_non_working_days`, `public.booking_service_prepayment_reconciliations`, `public.booking_visit_deposits`, `public.booking_visit_service_payments`, `public.customer_booking_rule_overrides`, `public.customer_credit_reservations`

### MIGRATION0183

**`20260726144003_refund_calendar_coverage_warnings`** · `supabase/migrations/20260726144003_refund_calendar_coverage_warnings.sql`

3 RPC

### MIGRATION0184

**`20260726144004_customer_visit_commands`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

1 INDEX · 19 RPC · 1 TABLE

### MIGRATION0185

**`20260726144005_staff_visit_policy_commands`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

13 RPC

### MIGRATION0186

**`20260726144006_visit_policy_events`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

2 INDEX · 7 RPC · 2 TRIGGER · 1 VIEW · Alters `public.booking_events`

### MIGRATION0187

**`20260726144007_staff_visit_write_commands`** · `supabase/migrations/20260726144007_staff_visit_write_commands.sql`

6 RPC

### MIGRATION0188

**`20260726144008_staff_prepayment_and_terms_notice`** · `supabase/migrations/20260726144008_staff_prepayment_and_terms_notice.sql`

1 RPC · 1 TRIGGER · Alters `public.booking_visits`

### MIGRATION0189

**`20260726144009_staff_terms_notice_and_transfer_legs`** · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql`

5 RPC · Alters `public.booking_visits`

### MIGRATION0190

**`20260726144010_booking_visit_data_quality`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

7 INDEX · 2 RPC

### MIGRATION0191

**`20260726144011_customer_visit_projection`** · `supabase/migrations/20260726144011_customer_visit_projection.sql`

3 RPC

### MIGRATION0192

**`20260726144012_data_quality_local_only`** · `supabase/migrations/20260726144012_data_quality_local_only.sql`

1 RPC

### MIGRATION0193

**`20260726144013_staff_booking_policy_projections`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

11 INDEX · 3 RPC

### MIGRATION0194

**`20260727120000_customer_canonical_breed_size`** · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql`

4 RPC

### MIGRATION0195

**`20260727121000_ai_whatsapp_controls`** · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql`

2 RPC · 1 TABLE · Alters `public.ai_whatsapp_settings`, `public.humans`

### MIGRATION0196

**`20260728133020_customer_override_reschedule_approval`** · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql`

2 INDEX · 1 RPC · Alters `public.booking_change_requests`, `public.reschedule_customer_booking_direct_unchecked(uuid,jsonb,date,text)`, `public.salon_todos`

### MIGRATION0197

**`20260728214151_closure_integrity`** · `supabase/migrations/20260728214151_closure_integrity.sql`

3 INDEX · 4 RPC · 3 TRIGGER · Alters `public.salon_todos`

### MIGRATION0198

**`20260729062815_closure_legacy_active_task_repair`** · `supabase/migrations/20260729062815_closure_legacy_active_task_repair.sql`

1 RPC

### MIGRATION0199

**`20260731100000_revoke_anon_trigger_function_grants`** · `supabase/migrations/20260731100000_revoke_anon_trigger_function_grants.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0200

**`20260803120000_get_public_salon_facts_rpc`** · `supabase/migrations/20260803120000_get_public_salon_facts_rpc.sql`

1 RPC

### MIGRATION0201

**`20260803120100_get_public_open_days_rpc`** · `supabase/migrations/20260803120100_get_public_open_days_rpc.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0202

**`20260807120000_public_availability_calendar`** · `supabase/migrations/20260807120000_public_availability_calendar.sql`

1 RPC

### MIGRATION0203

**`20260819170000_pin_search_path_slots_and_deposit_reference`** · `supabase/migrations/20260819170000_pin_search_path_slots_and_deposit_reference.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.deposit_reference_for(uuid,date)`, `public.slots_are_hhmm(text[])`

### MIGRATION0204

**`20260820090000_repair_capacity_message_encoding`** · `supabase/migrations/20260820090000_repair_capacity_message_encoding.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0205

**`20260823080000_cap_get_occupancy_range`** · `supabase/migrations/20260823080000_cap_get_occupancy_range.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0206

**`20260823171500_funnel_step_ordering`** · `supabase/migrations/20260823171500_funnel_step_ordering.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.booking_funnel_events`

### MIGRATION0207

**`20260825100000_staff_booking_confirmation`** · `supabase/migrations/20260825100000_staff_booking_confirmation.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.bookings`

### MIGRATION0208

**`20260826120000_gate_reason_codes`** · `supabase/migrations/20260826120000_gate_reason_codes.sql`

2 RPC

### MIGRATION0209

**`20260830120000_seat_blocked_reason`** · `supabase/migrations/20260830120000_seat_blocked_reason.sql`

1 RPC

### MIGRATION0210

**`20260830203000_funnel_blocked_reason`** · `supabase/migrations/20260830203000_funnel_blocked_reason.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.booking_funnel_events`

### MIGRATION0211

**`20260830223000_funnel_confirm_failure`** · `supabase/migrations/20260830223000_funnel_confirm_failure.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.booking_funnel_events`

### MIGRATION0212

**`20260902120000_link_pending_signup`** · `supabase/migrations/20260902120000_link_pending_signup.sql`

1 RPC

### MIGRATION0213

**`20260902150000_signup_claims_existing_customer`** · `supabase/migrations/20260902150000_signup_claims_existing_customer.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`

### MIGRATION0214

**`20260905141035_scheduled_holiday_notices`** · `supabase/migrations/20260905141035_scheduled_holiday_notices.sql`

1 RPC · 1 TABLE · Alters `public.salon_holidays`

### MIGRATION0215

**`20260906080000_holiday_reopening_default_open`** · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql`

4 RPC · 1 TRIGGER

### MIGRATION0216

**`20260906100000_change_deadline_preview`** · `supabase/migrations/20260906100000_change_deadline_preview.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0217

**`20260906120000_late_reminder_pass`** · `supabase/migrations/20260906120000_late_reminder_pass.sql`

2 CRON

### MIGRATION0218

**`20260909150000_telemetry_retention_90_days`** · `supabase/migrations/20260909150000_telemetry_retention_90_days.sql`

1 CRON · 1 RPC

### MIGRATION0219

**`20260915120000_slack_alerts_ledger`** · `supabase/migrations/20260915120000_slack_alerts_ledger.sql`

3 INDEX · 1 POLICY · 1 TABLE · Alters `public.slack_alerts`

### MIGRATION0220

**`20260916090000_slack_alerts_triggers_and_cron`** · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`

4 CRON · 2 RPC · 1 TRIGGER

### MIGRATION0221

**`20260916120000_guard_outbound_notification_triggers`** · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql`

5 RPC

### MIGRATION0222

**`20260919090000_expand_booking_statuses`** · `supabase/migrations/20260919090000_expand_booking_statuses.sql`

2 INDEX · Alters `public.bookings`

### MIGRATION0223

**`20260919090100_no_show_frees_its_seat`** · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql`

5 RPC

### MIGRATION0224

**`20260919090200_capacity_trigger_no_show`** · `supabase/migrations/20260919090200_capacity_trigger_no_show.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0225

**`20260919115000_no_show_is_not_an_uncancel`** · `supabase/migrations/20260919115000_no_show_is_not_an_uncancel.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0226

**`20260919120000_contract_booking_statuses`** · `supabase/migrations/20260919120000_contract_booking_statuses.sql`

1 RPC · Alters `public.bookings`

### MIGRATION0227

**`20260919130000_reconfirmed_from_customer_confirmation`** · `supabase/migrations/20260919130000_reconfirmed_from_customer_confirmation.sql`

2 RPC

### MIGRATION0228

**`20260919140000_day_settings_closures`** · `supabase/migrations/20260919140000_day_settings_closures.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.day_settings`

### MIGRATION0229

**`20260927160000_booking_payment_history`** · `supabase/migrations/20260927160000_booking_payment_history.sql`

1 INDEX · 1 POLICY · 3 RPC · 1 TABLE · 1 TRIGGER · Alters `public.booking_payment_history`

### MIGRATION0230

**`20260927204500_closed_day_guard_no_show_revival`** · `supabase/migrations/20260927204500_closed_day_guard_no_show_revival.sql`

1 RPC

### MIGRATION0231

**`20260929170000_relock_internal_capacity_helpers`** · `supabase/migrations/20260929170000_relock_internal_capacity_helpers.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0232

**`20261001160000_late_cancellation_history`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

1 INDEX · 7 RPC · 2 TABLE · 2 TRIGGER · Alters `public.bookings`

### MIGRATION0233

**`20261002140000_whatsapp_agent_state_revision`** · `supabase/migrations/20261002140000_whatsapp_agent_state_revision.sql`

2 RPC · 1 TRIGGER · Alters `public.whatsapp_conversations`

### MIGRATION0234

**`20261004120000_reconcile_humans_with_prod`** · `supabase/migrations/20261004120000_reconcile_humans_with_prod.sql`

2 INDEX · Alters `public.humans`

### MIGRATION0235

**`20261004121000_signup_claim_detects_existing_name`** · `supabase/migrations/20261004121000_signup_claim_detects_existing_name.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0236

**`20261005190000_drop_unused_humans_columns`** · `supabase/migrations/20261005190000_drop_unused_humans_columns.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.humans`

### MIGRATION0237

**`20261008120000_dog_size_check_todo`** · `supabase/migrations/20261008120000_dog_size_check_todo.sql`

1 INDEX · 2 RPC · 3 TRIGGER · Alters `public.salon_todos`

### MIGRATION0238

**`20261010210000_dog_size_check_refresh`** · `supabase/migrations/20261010210000_dog_size_check_refresh.sql`

1 INDEX · 5 RPC

### MIGRATION0239

**`20261012120000_notification_log_meta_failed_reconciliation`** · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql`

3 RPC · 2 TRIGGER

### MIGRATION0240

**`20261014100000_cancelled_sms_fallback`** · `supabase/migrations/20261014100000_cancelled_sms_fallback.sql`

1 CRON · Alters `public.notification_log`

### MIGRATION0241

**`20261014120000_whatsapp_number_opt_out`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

1 INDEX · 1 POLICY · 6 RPC · 1 TABLE · 4 TRIGGER · Alters `public.humans`, `public.whatsapp_conversations`, `public.whatsapp_opt_out_reenables`

### MIGRATION0242

**`20261016120000_whatsapp_opt_out_followups`** · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql`

1 INDEX · 3 RPC · 1 TABLE · 1 TRIGGER · Alters `public.whatsapp_stop_applications`

### MIGRATION0243

**`20261017120000_whatsapp_stop_ack_guards`** · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql`

1 INDEX · 3 RPC · 2 TRIGGER

### MIGRATION0244

**`20261019120000_customer_booking_refusal_codes`** · `supabase/migrations/20261019120000_customer_booking_refusal_codes.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0245

**`20261019150000_availability_rpc_matches_trigger`** · `supabase/migrations/20261019150000_availability_rpc_matches_trigger.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0246

**`20261019160000_slack_alerts_ai_credit`** · `supabase/migrations/20261019160000_slack_alerts_ai_credit.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.slack_alerts`

### MIGRATION0247

**`20261019170000_large_dog_availability_matches_trigger`** · `supabase/migrations/20261019170000_large_dog_availability_matches_trigger.sql`

1 RPC

### MIGRATION0248

**`20261020100000_status_vocabulary_stragglers`** · `supabase/migrations/20261020100000_status_vocabulary_stragglers.sql`

2 RPC

### MIGRATION0249

**`20261020110000_pipeline_health_line`** · `supabase/migrations/20261020110000_pipeline_health_line.sql`

2 CRON · 1 RPC · Alters `public.slack_alerts`

### MIGRATION0250

**`20261024110000_drop_large_dog_slots`** · `supabase/migrations/20261024110000_drop_large_dog_slots.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.salon_config`

### MIGRATION0251

**`20261101120000_notification_log_reconcile_meta_delivery`** · `supabase/migrations/20261101120000_notification_log_reconcile_meta_delivery.sql`

1 RPC · 1 TRIGGER

### MIGRATION0252

**`20261103120000_drop_enforce_capacity`** · `supabase/migrations/20261103120000_drop_enforce_capacity.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed. · Alters `public.salon_config`

### MIGRATION0253

**`20261110140000_portal_switches_read_typed_settings`** · `supabase/migrations/20261110140000_portal_switches_read_typed_settings.sql`

1 RPC

### MIGRATION0254

**`20261113120000_preferred_contact_from_reminder_channels`** · `supabase/migrations/20261113120000_preferred_contact_from_reminder_channels.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0255

**`20261115120000_customer_dog_photos`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

1 BUCKET · 5 POLICY · 2 RPC · Alters `public.dogs`

### MIGRATION0256

**`20261115120100_customer_trusted_contacts`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

1 INDEX · 2 POLICY · 4 RPC · 1 TABLE · 1 TRIGGER · Alters `public.customer_trusted_contacts`

### MIGRATION0257

**`20261121120000_staff_upload_dog_photos`** · `supabase/migrations/20261121120000_staff_upload_dog_photos.sql`

1 POLICY

### MIGRATION0258

**`20261122120000_ios_device_tokens`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

2 INDEX · 4 POLICY · 1 TABLE · 1 TRIGGER · Alters `public.device_tokens`, `public.notification_log`

### MIGRATION0259

**`20261122160000_no_show_sets_deposit_required`** · `supabase/migrations/20261122160000_no_show_sets_deposit_required.sql`

1 TRIGGER · Alters `public.humans`

### MIGRATION0260

**`20261122170000_app_messaging`** · `supabase/migrations/20261122170000_app_messaging.sql`

3 INDEX · 2 POLICY · 2 REALTIME · 4 RPC · 2 TABLE · 1 TRIGGER · Alters `public.app_conversations`, `public.app_messages`

### MIGRATION0261

**`20261124200000_same_day_cancellation_is_no_show`** · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql`

3 RPC · 1 TABLE · 2 TRIGGER · Alters `smarter_dog_private.policy_milestones`

### MIGRATION0262

**`20261128120000_staff_collection_notice_claims`** · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql`

3 RPC · 1 TABLE · Alters `public.staff_collection_notice_claims`

### MIGRATION0263

**`20261128123000_staff_booking_revision`** · `supabase/migrations/20261128123000_staff_booking_revision.sql`

1 RPC · 1 TRIGGER · Alters `public.bookings`

### MIGRATION0264

**`20261129120000_reconfirmed_status_cancel_reschedule`** · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql`

5 RPC

### MIGRATION0265

**`20261129120500_merge_humans_visits_app_conversations_deposits`** · `supabase/migrations/20261129120500_merge_humans_visits_app_conversations_deposits.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0266

**`20261129121000_dehardcode_reminder_cron_urls`** · `supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql`

3 CRON

### MIGRATION0267

**`20261130210000_no_show_window_through_london_today`** · `supabase/migrations/20261130210000_no_show_window_through_london_today.sql`

3 RPC

### MIGRATION0268

**`20261201160000_ios_customer_confirm_payment_reschedule`** · `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql`

3 RPC

### MIGRATION0269

**`20261201230000_restrict_apply_whatsapp_booking_action_callers`** · `supabase/migrations/20261201230000_restrict_apply_whatsapp_booking_action_callers.sql`

1 RPC

### MIGRATION0270

**`20261205120000_ios_confirm_visit_and_approval_dates`** · `supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql`

3 RPC

### MIGRATION0271

**`20261206100000_cancelled_sibling_guard_joins_only`** · `supabase/migrations/20261206100000_cancelled_sibling_guard_joins_only.sql`

1 RPC

### MIGRATION0272

**`20261206154954_cross_breed_signup`** · `supabase/migrations/20261206154954_cross_breed_signup.sql`

1 POLICY · 1 RPC · 1 TABLE · Alters `public.signup_dog_photos`

### MIGRATION0273

**`20261207200000_revoke_unneeded_table_privileges`** · `supabase/migrations/20261207200000_revoke_unneeded_table_privileges.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0274

**`20261209070000_staff_booking_group_conversation_link`** · `supabase/migrations/20261209070000_staff_booking_group_conversation_link.sql`

1 RPC

### MIGRATION0275

**`20261210020000_merge_humans_visit_child_preflight`** · `supabase/migrations/20261210020000_merge_humans_visit_child_preflight.sql`

2 RPC

### MIGRATION0276

**`20261211095900_staff_reschedule_notification_intents`** · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql`

2 RPC · 2 TABLE · Alters `smarter_dog_private.staff_reschedule_intents`, `smarter_dog_private.staff_reschedule_operations`

### MIGRATION0277

**`20261211102200_staff_reschedule_notification_transport`** · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql`

1 CRON · 4 RPC · 1 TABLE · 1 TRIGGER · Alters `smarter_dog_private.staff_reschedule_attempt_events`, `smarter_dog_private.staff_reschedule_intents`

### MIGRATION0278

**`20261211111932_staff_reschedule_reconciliation`** · `supabase/migrations/20261211111932_staff_reschedule_reconciliation.sql`

1 INDEX · 1 TABLE · Alters `smarter_dog_private.staff_reschedule_reviews`

### MIGRATION0279

**`20261212153400_square_deposit_payments`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

5 INDEX · 1 POLICY · 15 RPC · 1 TABLE · 4 TRIGGER · Alters `public.deposit_payments`

### MIGRATION0280

**`20261213120000_cancellation_retry_claims`** · `supabase/migrations/20261213120000_cancellation_retry_claims.sql`

2 INDEX · 2 RPC · 2 TRIGGER · Alters `public.bookings`, `public.notification_log`

### MIGRATION0281

**`20261213160000_staff_reschedule_sms_retry`** · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql`

1 INDEX · 3 RPC · Alters `smarter_dog_private.staff_reschedule_attempt_events`

### MIGRATION0282

**`20261214090000_customer_app_booking_switch`** · `supabase/migrations/20261214090000_customer_app_booking_switch.sql`

1 RPC · 2 TABLE · Alters `public.app_booking_access`, `public.app_booking_testers`

### MIGRATION0283

**`20261214120000_harden_telemetry_rpcs`** · `supabase/migrations/20261214120000_harden_telemetry_rpcs.sql`

2 RPC · Alters `public.booking_denials`, `public.booking_funnel_events`

### MIGRATION0284

**`20261215100000_emergency_rebooking_foundation`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

13 INDEX · 4 POLICY · 6 RPC · 10 TABLE · 4 TRIGGER · Alters `public.emergency_closure_events`, `public.emergency_closure_reservations`, `public.emergency_closure_visits`, `public.emergency_closures`, `smarter_dog_private.emergency_rebooking_claims`, `smarter_dog_private.emergency_rebooking_invitations`, `smarter_dog_private.emergency_rebooking_notification_attempts`, `smarter_dog_private.emergency_rebooking_notifications`, `smarter_dog_private.emergency_rebooking_rate_limits`, `smarter_dog_private.emergency_rebooking_receipts`

### MIGRATION0285

**`20261215110000_emergency_rebooking_reservations_and_commands`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

16 RPC · 2 TRIGGER

### MIGRATION0286

**`20261215120000_emergency_rebooking_invitation_recipients`** · `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql`

1 CRON · 1 INDEX · 1 RPC · Alters `smarter_dog_private.emergency_rebooking_invitations`

### MIGRATION0287

**`20261216100000_customer_waitlist`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

1 CRON · 1 INDEX · 1 POLICY · 6 RPC · 3 TRIGGER · Alters `public.waitlist_entries`

### MIGRATION0288

**`20261216220000_staff_dog_care`** · `supabase/migrations/20261216220000_staff_dog_care.sql`

1 INDEX · 3 POLICY · 1 TABLE · Alters `public.staff_dog_care`

### MIGRATION0289

**`20261216220100_restrict_inbox_read_marker`** · `supabase/migrations/20261216220100_restrict_inbox_read_marker.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0290

**`20261218120000_square_terminal_checkouts`** · `supabase/migrations/20261218120000_square_terminal_checkouts.sql`

2 INDEX · 1 POLICY · 1 TABLE · Alters `public.square_terminal_checkouts`

### MIGRATION0291

**`20261221210000_square_terminal_settlement_guard`** · `supabase/migrations/20261221210000_square_terminal_settlement_guard.sql`

Earlier definition, data, privileges or alteration only. No surviving primary definition attributed.

### MIGRATION0292

**`20261222020000_square_terminal_payment_hold`** · `supabase/migrations/20261222020000_square_terminal_payment_hold.sql`

1 RPC · 1 TRIGGER

### MIGRATION0293

**`20261222180000_mcp_oauth_isolation_and_confirmations`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

16 POLICY · 9 RPC · 2 TABLE · 9 TRIGGER · Alters `smarter_dog_private.mcp_customer_grants`, `smarter_dog_private.mcp_pending_confirmations`

### MIGRATION0294

**`20261223134500_mcp_customer_context_unassigned_grant`** · `supabase/migrations/20261223134500_mcp_customer_context_unassigned_grant.sql`

1 RPC

### MIGRATION0295

**`20261223160000_mcp_oauth_default_deny`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

32 POLICY · 4 RPC

### MIGRATION0296

**`20261224100000_square_terminal_staff_check`** · `supabase/migrations/20261224100000_square_terminal_staff_check.sql`

3 RPC · Alters `public.square_terminal_checkouts`

### PGTAP0001

**`000_schema_smoke.test.sql`** · `supabase/tests/000_schema_smoke.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0002

**`010_booking_gates.test.sql`** · `supabase/tests/010_booking_gates.test.sql`

Named SQL dependencies · `public.is_staff`. Static test evidence only.

### PGTAP0003

**`020_rls_isolation.test.sql`** · `supabase/tests/020_rls_isolation.test.sql`

Named SQL dependencies · `public.is_staff`. Static test evidence only.

### PGTAP0004

**`030_extra_slots.test.sql`** · `supabase/tests/030_extra_slots.test.sql`

Named SQL dependencies · `public.get_supabase_url`, `public.is_staff`. Static test evidence only.

### PGTAP0005

**`035_capacity_behaviour.test.sql`** · `supabase/tests/035_capacity_behaviour.test.sql`

Named SQL dependencies · `public.create_customer_booking_group`, `public.is_staff`, `public.validate_booking_capacity`. Static test evidence only.

### PGTAP0006

**`036_capacity_parity.test.sql`** · `supabase/tests/036_capacity_parity.test.sql`

Named SQL dependencies · `public.validate_booking_capacity`. Static test evidence only.

### PGTAP0007

**`040_booking_lifecycle_timestamps.test.sql`** · `supabase/tests/040_booking_lifecycle_timestamps.test.sql`

Named SQL dependencies · `public.get_supabase_url`. Static test evidence only.

### PGTAP0008

**`050_booking_denials.test.sql`** · `supabase/tests/050_booking_denials.test.sql`

Named SQL dependencies · `public.log_booking_denial`. Static test evidence only.

### PGTAP0009

**`060_retention.test.sql`** · `supabase/tests/060_retention.test.sql`

Named SQL dependencies · `public.get_dog_grooming_intervals`. Static test evidence only.

### PGTAP0010

**`070_booking_funnel.test.sql`** · `supabase/tests/070_booking_funnel.test.sql`

Named SQL dependencies · `public.log_funnel_event`. Static test evidence only.

### PGTAP0011

**`080_payment_paid_at.test.sql`** · `supabase/tests/080_payment_paid_at.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0012

**`090_booking_completion_insert.test.sql`** · `supabase/tests/090_booking_completion_insert.test.sql`

Named SQL dependencies · `public.get_supabase_url`. Static test evidence only.

### PGTAP0013

**`100_customer_write_permissions.test.sql`** · `supabase/tests/100_customer_write_permissions.test.sql`

Named SQL dependencies · `public.approve_customer_signup`, `public.complete_customer_profile`, `public.create_customer_booking_group`, `public.create_customer_dog`, `public.submit_customer_signup`, `public.update_customer_contact_details`, `public.update_customer_dog`. Static test evidence only.

### PGTAP0014

**`110_customer_cancellation.test.sql`** · `supabase/tests/110_customer_cancellation.test.sql`

Named SQL dependencies · `public.cancel_customer_booking`. Static test evidence only.

### PGTAP0015

**`115_customer_cancellation_concurrency.test.sql`** · `supabase/tests/115_customer_cancellation_concurrency.test.sql`

Named SQL dependencies · `public.cancel_customer_booking`. Static test evidence only.

### PGTAP0016

**`117_customer_reschedule.test.sql`** · `supabase/tests/117_customer_reschedule.test.sql`

Named SQL dependencies · `public.reschedule_customer_booking`. Static test evidence only.

### PGTAP0017

**`120_trusted_contact_lock.test.sql`** · `supabase/tests/120_trusted_contact_lock.test.sql`

Named SQL dependencies · `public.list_customer_trusted_humans`. Static test evidence only.

### PGTAP0018

**`125_merge_humans_opt_outs.test.sql`** · `supabase/tests/125_merge_humans_opt_outs.test.sql`

Named SQL dependencies · `public.merge_humans`. Static test evidence only.

### PGTAP0019

**`130_human_booking_rules_permissions.test.sql`** · `supabase/tests/130_human_booking_rules_permissions.test.sql`

Named SQL dependencies · `public.slots_are_hhmm`. Static test evidence only.

### PGTAP0020

**`132_ai_whatsapp_controls.test.sql`** · `supabase/tests/132_ai_whatsapp_controls.test.sql`

Named SQL dependencies · `public.get_ai_whatsapp_settings`, `public.set_ai_whatsapp_enabled`. Static test evidence only.

### PGTAP0021

**`135_humans_directory_visibility.test.sql`** · `supabase/tests/135_humans_directory_visibility.test.sql`

Named SQL dependencies · `public.search_humans_directory`. Static test evidence only.

### PGTAP0022

**`140_booking_visit_foundation.test.sql`** · `supabase/tests/140_booking_visit_foundation.test.sql`

Named SQL dependencies · `public.apply_booking_visit_backfill_reconciliation`, `public.create_staff_booking_group`, `public.get_booking_visit_backfill_review`, `public.preview_booking_visit_backfill_reconciliation`, `public.visit_rows`, `public.visit_start_at`. Static test evidence only.

### PGTAP0023

**`140_whatsapp_atomic_reschedule.test.sql`** · `supabase/tests/140_whatsapp_atomic_reschedule.test.sql`

Named SQL dependencies · `public.replay_whatsapp_reschedule_receipt`, `public.reschedule_whatsapp_booking_group`. Static test evidence only.

### PGTAP0024

**`145_booking_policy_rules.test.sql`** · `supabase/tests/145_booking_policy_rules.test.sql`

Named SQL dependencies · `public.booking_policy_runtime`, `public.booking_policy_runtime_at`, `public.change_deadline_for`, `public.current_booking_rules`, `public.current_customer_booking_rules`, `public.get_customer_booking_visit_capabilities`, `public.get_open_days`, `public.set_customer_booking_intake_enabled`, `public.update_booking_rules`, `public.visit_actionability`, `smarter_dog_private.is_valid_booking_terms_url`, `smarter_dog_private.normalise_booking_terms_url`. Static test evidence only.

### PGTAP0025

**`145_whatsapp_reschedule_notifications.test.sql`** · `supabase/tests/145_whatsapp_reschedule_notifications.test.sql`

Named SQL dependencies · `public.notify_on_booking_cancelled`, `public.notify_on_booking_insert`, `public.reschedule_whatsapp_booking_group`. Static test evidence only.

### PGTAP0026

**`150_visit_deposits_incidents_credits.test.sql`** · `supabase/tests/150_visit_deposits_incidents_credits.test.sql`

Named SQL dependencies · `public.customer_credit_balance`, `public.legacy_visit_change_deadline`, `public.refund_calendar_coverage_for`, `public.refund_due_at`, `public.resolve_deposit_requirement`, `public.run_legacy_deposit_auto_release`, `public.update_booking_rules`, `smarter_dog_private.booking_guide_price_pence`. Static test evidence only.

### PGTAP0027

**`155_customer_visit_commands.test.sql`** · `supabase/tests/155_customer_visit_commands.test.sql`

Named SQL dependencies · `public.booking_policy_runtime`, `public.cancel_customer_booking_visit`, `public.change_deadline_for`, `public.preview_customer_cancel_visit`, `public.request_customer_credit_refund`, `public.withdraw_customer_booking_change_request`, `public.withdraw_customer_booking_visit`, `smarter_dog_private.cancel_customer_visit_dispatch`, `smarter_dog_private.confirm_booking_visit_core`, `smarter_dog_private.record_late_booking_change_core`, `smarter_dog_private.visit_fingerprint`, `smarter_dog_private.withdraw_customer_visit_dispatch`. Static test evidence only.

### PGTAP0028

**`160_staff_visit_policy_commands.test.sql`** · `supabase/tests/160_staff_visit_policy_commands.test.sql`

Named SQL dependencies · `public.approve_booking_visit`, `public.booking_policy_runtime`, `public.change_deadline_for`, `public.decide_booking_change_request`, `public.decline_booking_visit`, `public.mark_booking_visit_no_show`, `public.record_booking_incident`, `public.record_visit_deposit_outcome`, `public.set_booking_incident_waiver`, `public.set_customer_deposit_override`, `public.update_booking_rules`, `public.waive_visit_deposit_requirement`. Static test evidence only.

### PGTAP0029

**`165_visit_policy_events.test.sql`** · `supabase/tests/165_visit_policy_events.test.sql`

Named SQL dependencies · `public.change_deadline_for`, `public.emit_booking_visit_event`. Static test evidence only.

### PGTAP0030

**`168_refund_calendar_coverage.test.sql`** · `supabase/tests/168_refund_calendar_coverage.test.sql`

Named SQL dependencies · `public.booking_refund_calendar_status`, `public.extend_refund_calendar`, `public.refund_due_at`, `public.refund_due_at_verified`. Static test evidence only.

### PGTAP0031

**`170_staff_visit_write_commands.test.sql`** · `supabase/tests/170_staff_visit_write_commands.test.sql`

Named SQL dependencies · `public.booking_policy_runtime`, `public.create_staff_booking_visit`, `public.update_booking_rules`, `smarter_dog_private.cancel_staff_visit_dispatch`, `smarter_dog_private.create_staff_visit_dispatch`, `smarter_dog_private.reschedule_staff_visit_dispatch`, `smarter_dog_private.update_staff_visit_dispatch`, `smarter_dog_private.visit_fingerprint`. Static test evidence only.

### PGTAP0032

**`172_booking_policy_projections.test.sql`** · `supabase/tests/172_booking_policy_projections.test.sql`

Named SQL dependencies · `public.booking_visit_data_quality`, `public.change_deadline_for`, `public.list_customer_booking_visits`, `public.refund_due_at_verified`, `public.update_booking_rules`. Static test evidence only.

### PGTAP0033

**`173_staff_booking_policy_projections.test.sql`** · `supabase/tests/173_staff_booking_policy_projections.test.sql`

Named SQL dependencies · `public.change_deadline_for`, `public.list_staff_booking_policy_attention`, `public.list_staff_booking_visit`, `public.refund_due_at_verified`, `smarter_dog_private.booking_policy_due_at_or_before`. Static test evidence only.

### PGTAP0034

**`175_customer_override_reschedule_approval.test.sql`** · `supabase/tests/175_customer_override_reschedule_approval.test.sql`

Named SQL dependencies · `public.create_staff_booking_group`, `public.decide_customer_override_reschedule_request`, `public.request_customer_override_reschedule`, `public.reschedule_customer_booking`, `public.reschedule_customer_booking_direct_unchecked`, `public.staff_reschedule_notification`. Static test evidence only.

### PGTAP0035

**`177_closure_integrity.test.sql`** · `supabase/tests/177_closure_integrity.test.sql`

Named SQL dependencies · `public.close_day_with_rearrangement_tasks`, `public.complete_closure_rearrangement_task`, `public.create_staff_booking_group`. Static test evidence only.

### PGTAP0036

**`178_closure_legacy_task_repair.test.sql`** · `supabase/tests/178_closure_legacy_task_repair.test.sql`

Named SQL dependencies · `public.complete_closure_rearrangement_task`, `public.create_staff_booking_group`, `smarter_dog_private.repair_legacy_active_closure_tasks`. Static test evidence only.

### PGTAP0037

**`179_trigger_function_grants.test.sql`** · `supabase/tests/179_trigger_function_grants.test.sql`

Named SQL dependencies · `public.booking_policy_runtime_status`, `public.guard_immutable_booking_row`. Static test evidence only.

### PGTAP0038

**`180_public_read_rpcs.test.sql`** · `supabase/tests/180_public_read_rpcs.test.sql`

Named SQL dependencies · `public.get_open_days`, `public.get_public_open_days`, `public.get_public_salon_facts`. Static test evidence only.

### PGTAP0039

**`181_staff_reminder_confirmation.test.sql`** · `supabase/tests/181_staff_reminder_confirmation.test.sql`

Named SQL dependencies · `public.mark_reminder_confirmed`. Static test evidence only.

### PGTAP0040

**`182_gate_reason_codes.test.sql`** · `supabase/tests/182_gate_reason_codes.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0041

**`183_link_pending_signup.test.sql`** · `supabase/tests/183_link_pending_signup.test.sql`

Named SQL dependencies · `public.link_pending_signup`. Static test evidence only.

### PGTAP0042

**`184_signup_claims_existing_customer.test.sql`** · `supabase/tests/184_signup_claims_existing_customer.test.sql`

Named SQL dependencies · `public.link_pending_signup`, `public.submit_customer_signup`. Static test evidence only.

### PGTAP0043

**`220_holiday_notices.test.sql`** · `supabase/tests/220_holiday_notices.test.sql`

Named SQL dependencies · `public.get_public_holiday_notices`, `public.get_staff_holidays`, `public.save_salon_holiday`. Static test evidence only.

### PGTAP0044

**`221_change_deadline_preview.test.sql`** · `supabase/tests/221_change_deadline_preview.test.sql`

Named SQL dependencies · `public.customer_change_deadline_preview`. Static test evidence only.

### PGTAP0045

**`222_telemetry_retention.test.sql`** · `supabase/tests/222_telemetry_retention.test.sql`

Named SQL dependencies · `public.prune_measurement_telemetry`. Static test evidence only.

### PGTAP0046

**`223_slack_alerts.test.sql`** · `supabase/tests/223_slack_alerts.test.sql`

Named SQL dependencies · `public.notify_slack_booking_event`, `public.prune_slack_alerts`. Static test evidence only.

### PGTAP0047

**`224_outbound_trigger_guards.test.sql`** · `supabase/tests/224_outbound_trigger_guards.test.sql`

Named SQL dependencies · `public.get_supabase_url`. Static test evidence only.

### PGTAP0048

**`225_canonical_status_migration.test.sql`** · `supabase/tests/225_canonical_status_migration.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0049

**`226_reconfirmed_from_confirmation.test.sql`** · `supabase/tests/226_reconfirmed_from_confirmation.test.sql`

Named SQL dependencies · `public.mark_reminder_confirmed`. Static test evidence only.

### PGTAP0050

**`227_no_show_is_not_an_uncancel.test.sql`** · `supabase/tests/227_no_show_is_not_an_uncancel.test.sql`

Named SQL dependencies · `public.validate_booking_capacity`. Static test evidence only.

### PGTAP0051

**`228_contract_migration_against_real_rows.test.sql`** · `supabase/tests/228_contract_migration_against_real_rows.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0052

**`229_day_settings_closures.test.sql`** · `supabase/tests/229_day_settings_closures.test.sql`

Named SQL dependencies · `public.get_blocked_seats`. Static test evidence only.

### PGTAP0053

**`230_booking_payment_history.test.sql`** · `supabase/tests/230_booking_payment_history.test.sql`

Named SQL dependencies · `public.booking_payment_snapshot`, `public.restore_booking_payment`. Static test evidence only.

### PGTAP0054

**`231_closed_day_guard_no_show_revival.test.sql`** · `supabase/tests/231_closed_day_guard_no_show_revival.test.sql`

Named SQL dependencies · `public.create_staff_booking_group`. Static test evidence only.

### PGTAP0055

**`232_internal_capacity_helpers_locked.test.sql`** · `supabase/tests/232_internal_capacity_helpers_locked.test.sql`

Named SQL dependencies · `public.get_large_dog_day_availability`, `public.get_occupancy_range`, `public.get_seats_used`, `public.get_slot_occupancy`, `public.get_small_medium_availability`, `public.has_large_dog`, `public.large_dog_can_fit_on_day`. Static test evidence only.

### PGTAP0056

**`235_late_cancellation_history.test.sql`** · `supabase/tests/235_late_cancellation_history.test.sql`

Named SQL dependencies · `public.cancel_customer_booking`, `public.cancel_whatsapp_booking_by_id`, `public.cancel_whatsapp_booking_by_id_for_reschedule`, `public.merge_humans`, `public.staff_customer_cancellation_history`, `public.staff_customer_no_show_history`, `public.waive_late_cancellation`, `smarter_dog_private.cancel_booking_impl`. Static test evidence only.

### PGTAP0057

**`236_whatsapp_agent_state_revision.test.sql`** · `supabase/tests/236_whatsapp_agent_state_revision.test.sql`

Named SQL dependencies · `public.compare_and_set_whatsapp_agent_state`. Static test evidence only.

### PGTAP0058

**`237_humans_prod_shape.test.sql`** · `supabase/tests/237_humans_prod_shape.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0059

**`238_whatsapp_follow_up_todo.test.sql`** · `supabase/tests/238_whatsapp_follow_up_todo.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0060

**`239_dog_size_check_todo.test.sql`** · `supabase/tests/239_dog_size_check_todo.test.sql`

Named SQL dependencies · `public.create_customer_dog`, `public.merge_humans`, `public.raise_dog_size_check_todo`, `public.request_dog_size_check`, `public.update_customer_dog`. Static test evidence only.

### PGTAP0061

**`240_dog_size_check_race.test.sql`** · `supabase/tests/240_dog_size_check_race.test.sql`

Named SQL dependencies · `public.request_dog_size_check`. Static test evidence only.

### PGTAP0062

**`241_dog_size_check_refresh_race.test.sql`** · `supabase/tests/241_dog_size_check_refresh_race.test.sql`

Named SQL dependencies · `public.refresh_dog_size_check_todo`. Static test evidence only.

### PGTAP0063

**`242_notification_log_meta_failed_reconciliation.test.sql`** · `supabase/tests/242_notification_log_meta_failed_reconciliation.test.sql`

Named SQL dependencies · `public.reconcile_notification_log_on_meta_failure`, `public.reconcile_notification_log_row_with_meta`, `public.whatsapp_meta_failure_summary`. Static test evidence only.

### PGTAP0064

**`243_cancelled_sms_fallback.test.sql`** · `supabase/tests/243_cancelled_sms_fallback.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0065

**`244_whatsapp_number_opt_out.test.sql`** · `supabase/tests/244_whatsapp_number_opt_out.test.sql`

Named SQL dependencies · `public.humans_apply_number_opt_out`, `public.humans_guard_whatsapp_reenable`, `public.staff_reenable_whatsapp_number`, `public.staff_whatsapp_number_opt_out_scope`, `public.whatsapp_conversation_apply_opt_out`, `public.whatsapp_conversation_guard_stop`, `public.whatsapp_phone_key`. Static test evidence only.

### PGTAP0066

**`245_whatsapp_opt_out_ack_race.test.sql`** · `supabase/tests/245_whatsapp_opt_out_ack_race.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0067

**`246_whatsapp_opt_out_number_race.test.sql`** · `supabase/tests/246_whatsapp_opt_out_number_race.test.sql`

Named SQL dependencies · `public.staff_reenable_whatsapp_number`. Static test evidence only.

### PGTAP0068

**`247_whatsapp_merge_stop_provenance.test.sql`** · `supabase/tests/247_whatsapp_merge_stop_provenance.test.sql`

Named SQL dependencies · `public.merge_humans`. Static test evidence only.

### PGTAP0069

**`248_whatsapp_link_untick_guard.test.sql`** · `supabase/tests/248_whatsapp_link_untick_guard.test.sql`

Named SQL dependencies · `public.staff_reenable_whatsapp_number`. Static test evidence only.

### PGTAP0070

**`249_whatsapp_stop_applications.test.sql`** · `supabase/tests/249_whatsapp_stop_applications.test.sql`

Named SQL dependencies · `public.apply_whatsapp_stop`, `public.staff_reenable_whatsapp_number`, `public.whatsapp_conversation_supersede_stop_acks`. Static test evidence only.

### PGTAP0071

**`250_whatsapp_stop_ack_guards.test.sql`** · `supabase/tests/250_whatsapp_stop_ack_guards.test.sql`

Named SQL dependencies · `public.staff_reenable_whatsapp_number`, `public.whatsapp_drafts_guard_stop_ack`, `public.whatsapp_stop_attempt_started_at`, `public.whatsapp_stop_marker_applied_at`. Static test evidence only.

### PGTAP0072

**`251_customer_booking_refusal_codes.test.sql`** · `supabase/tests/251_customer_booking_refusal_codes.test.sql`

Named SQL dependencies · `public.create_customer_booking_group`. Static test evidence only.

### PGTAP0073

**`252_availability_rpc_matches_trigger.test.sql`** · `supabase/tests/252_availability_rpc_matches_trigger.test.sql`

Named SQL dependencies · `public.get_small_medium_availability`, `public.validate_booking_capacity`. Static test evidence only.

### PGTAP0074

**`253_availability_ignores_kill_switch.test.sql`** · `supabase/tests/253_availability_ignores_kill_switch.test.sql`

Named SQL dependencies · `public.get_large_dog_day_availability`, `public.get_small_medium_availability`, `public.validate_booking_capacity`. Static test evidence only.

### PGTAP0075

**`254_large_dog_availability_matches_trigger.test.sql`** · `supabase/tests/254_large_dog_availability_matches_trigger.test.sql`

Named SQL dependencies · `public.get_large_dog_day_availability`, `public.large_dog_can_fit_on_day`, `public.validate_booking_capacity`. Static test evidence only.

### PGTAP0076

**`255_status_vocabulary_stragglers.test.sql`** · `supabase/tests/255_status_vocabulary_stragglers.test.sql`

Named SQL dependencies · `public.recompute_legacy_booking_visit`, `public.suggest_conversation_closures`. Static test evidence only.

### PGTAP0077

**`256_pipeline_health_counts.test.sql`** · `supabase/tests/256_pipeline_health_counts.test.sql`

Named SQL dependencies · `public.pipeline_health_counts`. Static test evidence only.

### PGTAP0078

**`257_booking_confirmation_completes_conversation.test.sql`** · `supabase/tests/257_booking_confirmation_completes_conversation.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0079

**`258_drop_large_dog_slots.test.sql`** · `supabase/tests/258_drop_large_dog_slots.test.sql`

Named SQL dependencies · `public.get_public_salon_facts`. Static test evidence only.

### PGTAP0080

**`259_notification_log_reconcile_meta_delivery.test.sql`** · `supabase/tests/259_notification_log_reconcile_meta_delivery.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0081

**`260_drop_enforce_capacity.test.sql`** · `supabase/tests/260_drop_enforce_capacity.test.sql`

Named SQL dependencies · `public.get_public_salon_facts`. Static test evidence only.

### PGTAP0082

**`261_portal_switches_read_typed_settings.test.sql`** · `supabase/tests/261_portal_switches_read_typed_settings.test.sql`

Named SQL dependencies · `public.cancel_customer_booking`, `public.customer_change_deadline_preview`, `public.reschedule_customer_booking`, `public.update_booking_rules`. Static test evidence only.

### PGTAP0083

**`262_signup_unknown_dog_age.test.sql`** · `supabase/tests/262_signup_unknown_dog_age.test.sql`

Named SQL dependencies · `public.submit_customer_signup`. Static test evidence only.

### PGTAP0084

**`263_customer_dog_photos.test.sql`** · `supabase/tests/263_customer_dog_photos.test.sql`

Named SQL dependencies · `public.customer_owns_dog_photo_path`, `public.set_customer_dog_photo`. Static test evidence only.

### PGTAP0085

**`264_customer_trusted_contacts.test.sql`** · `supabase/tests/264_customer_trusted_contacts.test.sql`

Named SQL dependencies · `public.list_customer_trusted_contacts`, `public.merge_humans`, `public.remove_customer_trusted_contact`, `public.save_customer_trusted_contact`. Static test evidence only.

### PGTAP0086

**`265_staff_upload_dog_photos.test.sql`** · `supabase/tests/265_staff_upload_dog_photos.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0087

**`266_app_messaging.test.sql`** · `supabase/tests/266_app_messaging.test.sql`

Named SQL dependencies · `public.list_staff_unified_inbox`, `public.list_staff_unified_thread`, `public.mark_app_messages_read`, `public.send_app_message`. Static test evidence only.

### PGTAP0088

**`266_device_tokens_rls.test.sql`** · `supabase/tests/266_device_tokens_rls.test.sql`

Named SQL dependencies · `public.is_staff`. Static test evidence only.

### PGTAP0089

**`266_no_show_sets_deposit_required.test.sql`** · `supabase/tests/266_no_show_sets_deposit_required.test.sql`

Named SQL dependencies · `public.create_staff_booking_group`, `public.flag_deposit_after_no_show`. Static test evidence only.

### PGTAP0090

**`266_square_deposit_payments.test.sql`** · `supabase/tests/266_square_deposit_payments.test.sql`

Named SQL dependencies · `public.deposit_payment_for_square_event`, `public.prepare_square_deposit_charge`, `public.settle_square_deposit_charge`, `public.settle_square_deposit_refund`, `public.staff_refund_booking_deposit`, `public.staff_waive_booking_deposit`, `smarter_dog_private.attach_carried_square_deposit`, `smarter_dog_private.square_deposit_outcome`. Static test evidence only.

### PGTAP0091

**`267_same_day_cancellation_is_no_show.test.sql`** · `supabase/tests/267_same_day_cancellation_is_no_show.test.sql`

Named SQL dependencies · `public.cancel_customer_booking`, `public.cancel_whatsapp_booking_by_id`, `public.staff_customer_no_show_history`, `smarter_dog_private.classify_same_day_customer_cancellation`. Static test evidence only.

### PGTAP0092

**`268_staff_collection_notice_claims.test.sql`** · `supabase/tests/268_staff_collection_notice_claims.test.sql`

Named SQL dependencies · `public.claim_staff_collection_notice`, `public.reconcile_staff_collection_notice`, `public.settle_staff_collection_notice`. Static test evidence only.

### PGTAP0093

**`269_staff_booking_revision.test.sql`** · `supabase/tests/269_staff_booking_revision.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0094

**`270_reconfirmed_cancel_reschedule.test.sql`** · `supabase/tests/270_reconfirmed_cancel_reschedule.test.sql`

Named SQL dependencies · `public.cancel_customer_booking`, `public.cancel_whatsapp_booking_by_id`, `public.cancel_whatsapp_booking_group`, `public.reschedule_whatsapp_booking_group`. Static test evidence only.

### PGTAP0095

**`271_merge_humans_visits_and_app_conversations.test.sql`** · `supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql`

Named SQL dependencies · `public.merge_humans`. Static test evidence only.

### PGTAP0096

**`272_no_show_window_through_london_today.test.sql`** · `supabase/tests/272_no_show_window_through_london_today.test.sql`

Named SQL dependencies · `public.staff_customer_no_show_history`, `smarter_dog_private.no_show_count`. Static test evidence only.

### PGTAP0097

**`272_table_privilege_removal.test.sql`** · `supabase/tests/272_table_privilege_removal.test.sql`

Named SQL dependencies · `public.booking_policy_runtime`, `public.current_customer_booking_rules`, `public.get_public_open_days`, `public.get_public_salon_facts`. Static test evidence only.

### PGTAP0098

**`273_gated_function_authorisation.test.sql`** · `supabase/tests/273_gated_function_authorisation.test.sql`

Named SQL dependencies · `public.apply_whatsapp_booking_action`, `public.booking_refund_calendar_status`, `public.cancel_staff_booking_visit`, `public.create_staff_booking_from_conversation`, `public.create_staff_visit`, `public.decide_booking_change_request`, `public.dismiss_delivery_failure`, `public.get_booking_visit_policy_events`, `public.get_or_create_calendar_feed_token`, `public.get_staff_customer_credit_balance`, `public.mark_whatsapp_conversation_read`, `public.merge_humans`, `public.preview_legacy_visit_opening_money`, `public.record_customer_booking_contact`, `public.record_legacy_visit_opening_money`, `public.reject_customer_signup`, `public.replace_trusted_contacts`, `public.reschedule_staff_booking_visit`, `public.resolve_visit_deposit_money`, `public.revoke_calendar_feed_token`, `public.settle_booking_refund_due`, `public.update_staff_booking_visit`. Static test evidence only.

### PGTAP0099

**`274_apply_whatsapp_booking_action_callers.test.sql`** · `supabase/tests/274_apply_whatsapp_booking_action_callers.test.sql`

Named SQL dependencies · `public.apply_whatsapp_booking_action`. Static test evidence only.

### PGTAP0100

**`275_cross_breed_signup.test.sql`** · `supabase/tests/275_cross_breed_signup.test.sql`

Named SQL dependencies · `public.submit_customer_signup`. Static test evidence only.

### PGTAP0101

**`275_ios_customer_confirm_payment_reschedule.test.sql`** · `supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql`

Named SQL dependencies · `public.confirm_customer_booking`, `public.create_customer_booking_group`, `public.create_staff_booking_group`, `public.decide_customer_override_reschedule_request`, `public.request_customer_override_reschedule`, `public.reschedule_customer_booking`. Static test evidence only.

### PGTAP0102

**`276_ios_confirm_visit_and_approval_dates.test.sql`** · `supabase/tests/276_ios_confirm_visit_and_approval_dates.test.sql`

Named SQL dependencies · `public.confirm_customer_booking`, `public.create_staff_booking_group`, `public.decide_customer_override_reschedule_request`, `public.request_customer_override_reschedule`, `public.reschedule_customer_booking`. Static test evidence only.

### PGTAP0103

**`277_ios_confirm_reschedule_lock_order.test.sql`** · `supabase/tests/277_ios_confirm_reschedule_lock_order.test.sql`

Named SQL dependencies · `public.cancel_customer_booking`, `public.confirm_customer_booking`, `public.create_staff_booking_group`, `public.merge_humans`, `public.reschedule_customer_booking`. Static test evidence only.

### PGTAP0104

**`278_cancelled_sibling_guard_joins_only.test.sql`** · `supabase/tests/278_cancelled_sibling_guard_joins_only.test.sql`

Named SQL dependencies · `public.validate_booking_capacity`. Static test evidence only.

### PGTAP0105

**`279_staff_booking_group_conversation_link.test.sql`** · `supabase/tests/279_staff_booking_group_conversation_link.test.sql`

Named SQL dependencies · `public.create_staff_booking_group`. Static test evidence only.

### PGTAP0106

**`280_merge_humans_pending_reschedule_request.test.sql`** · `supabase/tests/280_merge_humans_pending_reschedule_request.test.sql`

Named SQL dependencies · `public.create_staff_booking_group`, `public.merge_humans`, `public.request_customer_override_reschedule`. Static test evidence only.

### PGTAP0107

**`281_merge_humans_financial_child_preflight.test.sql`** · `supabase/tests/281_merge_humans_financial_child_preflight.test.sql`

Named SQL dependencies · `public.create_staff_booking_group`, `public.merge_humans`. Static test evidence only.

### PGTAP0108

**`282_staff_reschedule_notification_intents.test.sql`** · `supabase/tests/282_staff_reschedule_notification_intents.test.sql`

Named SQL dependencies · `public.staff_reschedule_delivery`, `public.staff_reschedule_notification`, `public.staff_reschedule_reconciliation`, `smarter_dog_private.move_staff_booking_with_notification`, `smarter_dog_private.undo_staff_booking_move_with_notification`. Static test evidence only.

### PGTAP0109

**`283_staff_reschedule_undo_concurrency.test.sql`** · `supabase/tests/283_staff_reschedule_undo_concurrency.test.sql`

Named SQL dependencies · `public.staff_reschedule_reconciliation`, `smarter_dog_private.undo_staff_booking_move_with_notification`. Static test evidence only.

### PGTAP0110

**`284_cancellation_retry_claims.test.sql`** · `supabase/tests/284_cancellation_retry_claims.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0111

**`285_customer_app_booking_switch.test.sql`** · `supabase/tests/285_customer_app_booking_switch.test.sql`

Named SQL dependencies · `public.customer_app_booking_enabled`. Static test evidence only.

### PGTAP0112

**`286_telemetry_rpc_hardening.test.sql`** · `supabase/tests/286_telemetry_rpc_hardening.test.sql`

Named SQL dependencies · `public.log_booking_denial`, `public.log_funnel_event`, `smarter_dog_private.owned_human_id`. Static test evidence only.

### PGTAP0113

**`287_emergency_rebooking_lifecycle.test.sql`** · `supabase/tests/287_emergency_rebooking_lifecycle.test.sql`

Named SQL dependencies · `public.activate_emergency_closure`, `public.create_staff_booking_group`, `public.get_emergency_closure_dashboard`, `public.preview_emergency_closure`. Static test evidence only.

### PGTAP0114

**`288_emergency_rebooking_reservations.test.sql`** · `supabase/tests/288_emergency_rebooking_reservations.test.sql`

Named SQL dependencies · `public.activate_emergency_closure`, `public.confirm_customer_booking`, `public.create_customer_booking_group`, `public.create_staff_booking_group`, `public.emergency_rebooking_issue_invitation`, `public.emergency_rebooking_resolve_invitation`, `public.emergency_rebooking_submit_choice`, `public.get_large_dog_day_availability`, `public.get_open_days`, `public.get_small_medium_availability`, `public.reschedule_customer_booking`, `public.save_salon_holiday`. Static test evidence only.

### PGTAP0115

**`289_emergency_rebooking_auto_release_and_messaging.test.sql`** · `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`

Named SQL dependencies · `public.activate_emergency_closure`, `public.create_staff_booking_group`, `public.emergency_rebooking_delivery`, `public.emergency_rebooking_issue_invitation`, `public.emergency_rebooking_submit_choice`, `public.staff_approve_emergency_notifications`, `public.staff_emergency_rebook_visit`, `public.staff_resolve_emergency_visit`, `public.staff_retry_or_reconcile_emergency_notification`, `smarter_dog_private.emergency_rebooking_maybe_auto_release`. Static test evidence only.

### PGTAP0116

**`290_emergency_rebooking_release_recloses_opened_days.test.sql`** · `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`

Named SQL dependencies · `public.activate_emergency_closure`, `public.create_customer_booking_group`, `public.create_staff_booking_group`, `public.get_open_days`, `public.get_small_medium_availability`, `public.staff_emergency_rebook_visit`, `public.staff_mark_emergency_visit_manual_assistance`, `public.staff_resolve_emergency_visit`, `smarter_dog_private.holiday_day_is_open`. Static test evidence only.

### PGTAP0117

**`291_emergency_rebooking_invitation_delivery.test.sql`** · `supabase/tests/291_emergency_rebooking_invitation_delivery.test.sql`

Named SQL dependencies · `public.activate_emergency_closure`, `public.create_staff_booking_group`, `public.emergency_rebooking_delivery`, `public.emergency_rebooking_issue_invitation`, `public.staff_approve_emergency_notifications`. Static test evidence only.

### PGTAP0118

**`292_customer_waitlist.test.sql`** · `supabase/tests/292_customer_waitlist.test.sql`

Named SQL dependencies · `public.offer_waitlist_entry`. Static test evidence only.

### PGTAP0119

**`293_staff_dog_care.test.sql`** · `supabase/tests/293_staff_dog_care.test.sql`

Named SQL dependencies · none matched. Static test evidence only.

### PGTAP0120

**`294_mcp_oauth_isolation.test.sql`** · `supabase/tests/294_mcp_oauth_isolation.test.sql`

Named SQL dependencies · `public.create_customer_booking_group`, `public.is_staff`, `public.mcp_confirm_booking_action`, `public.mcp_get_customer_context`, `public.mcp_prepare_booking_action`, `public.mcp_record_customer_consent`, `public.mcp_revoke_customer_grant`, `public.update_customer_contact_details`. Static test evidence only.

### PGTAP0121

**`294_square_terminal_checkouts.test.sql`** · `supabase/tests/294_square_terminal_checkouts.test.sql`

Named SQL dependencies · `public.begin_square_terminal_checkout`, `public.record_square_terminal_checkout`. Static test evidence only.

### PGTAP0122

**`295_square_terminal_settlement_guard.test.sql`** · `supabase/tests/295_square_terminal_settlement_guard.test.sql`

Named SQL dependencies · `public.begin_square_terminal_checkout`, `public.record_square_terminal_checkout`. Static test evidence only.

### PGTAP0123

**`296_square_terminal_payment_hold.test.sql`** · `supabase/tests/296_square_terminal_payment_hold.test.sql`

Named SQL dependencies · `public.begin_square_terminal_checkout`, `public.confirm_square_terminal_checked`, `public.hold_payment_while_on_terminal`, `public.record_square_terminal_checkout`. Static test evidence only.

### PGTAP0124

**`297_mcp_oauth_default_deny.test.sql`** · `supabase/tests/297_mcp_oauth_default_deny.test.sql`

Named SQL dependencies · `public.is_owner`, `public.mcp_guard_api_request`, `public.set_customer_booking_intake_enabled`. Static test evidence only.
