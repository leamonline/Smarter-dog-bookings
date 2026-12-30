# Scheduled work

[GitHub schedules](../features/operations.md) run independently. Paired UTC jobs cover both UK clock offsets. The reminder handler filters by London hour. Recovery ticks revisit durable work and must not be treated as permission to send again.

### CRON0001

**`daily-booking-reminder-1400-utc`** · `supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql`

**Reachable** schedule · `0 14 * * *` UTC under pg_cron. Queues `notify-booking-reminder` · [EDGE0012](edge.md#edge0012). The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0002

**`daily-booking-reminder-1500-utc`** · `supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql`

**Reachable** schedule · `0 15 * * *` UTC under pg_cron. Queues `notify-booking-reminder` · [EDGE0012](edge.md#edge0012). The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0003

**`daily-booking-reminder-late-1800-utc`** · `supabase/migrations/20260906120000_late_reminder_pass.sql`

**Reachable** schedule · `0 18 * * *` UTC under pg_cron. Queues `notify-booking-reminder` · [EDGE0012](edge.md#edge0012). The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0004

**`daily-booking-reminder-late-1900-utc`** · `supabase/migrations/20260906120000_late_reminder_pass.sql`

**Reachable** schedule · `0 19 * * *` UTC under pg_cron. Queues `notify-booking-reminder` · [EDGE0012](edge.md#edge0012). The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0005

**`deposit-auto-release`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** schedule · `20 * * * *` UTC under pg_cron. Runs in the scheduler database role. SQL errors fail this run. Cancels qualifying overdue legacy holds. See [money](../workflows/money.md). Returns zero under active visit policy, otherwise targets legacy_compat.

SQL dependencies · [RPC0231](database-5.md#rpc0231) `public.run_legacy_deposit_auto_release`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0006

**`emergency-rebooking-notification-recovery`** · `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql`

**Reachable** schedule · `*/2 * * * *` UTC under pg_cron. Queues `notify-booking-confirmed` · [EDGE0011](edge.md#edge0011). The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome. Checks pending or stale reserved and sending work after two minutes. Payload flag · emergency_rebooking_recovery.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0007

**`notification-pending-reaper`** · `supabase/migrations/20261014100000_cancelled_sms_fallback.sql`

**Reachable** schedule · `*/15 * * * *` UTC under pg_cron. Runs in the scheduler database role. SQL errors fail this run. Marks notification_log pending over ten minutes failed, retaining any existing error. An interrupted provider call can still have succeeded.

SQL dependencies · direct UPDATE. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0008

**`prune_abandoned_signups_daily`** · `supabase/migrations/20260609160000_prune_abandoned_signups.sql`

**Reachable** schedule · `15 3 * * *` UTC under pg_cron. Runs in the scheduler database role. SQL errors fail this run. Deletes eligible incomplete applications and attempts orphan login cleanup. Requires a self-signup over seven days old, no approval, no submission and no dogs.

SQL dependencies · [RPC0192](database-4.md#rpc0192) `public.prune_abandoned_signups`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0009

**`prune_measurement_telemetry_daily`** · `supabase/migrations/20260909150000_telemetry_retention_90_days.sql`

**Reachable** schedule · `25 3 * * *` UTC under pg_cron. Runs in the scheduler database role. SQL errors fail this run. Prunes old measurement rows. Retention threshold is 90 days.

SQL dependencies · [RPC0193](database-4.md#rpc0193) `public.prune_measurement_telemetry`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0010

**`prune_slack_alerts_daily`** · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`

**Reachable** schedule · `30 3 * * *` UTC under pg_cron. Runs in the scheduler database role. SQL errors fail this run. Removes aged Slack alert records. Retention threshold is 90 days.

SQL dependencies · [RPC0194](database-4.md#rpc0194) `public.prune_slack_alerts`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0011

**`reminder-sms-fallback-hourly`** · `supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql`

**Reachable** schedule · `15 * * * *` UTC under pg_cron. Queues `reminder-sms-fallback` · [EDGE0019](edge.md#edge0019). The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0012

**`slack-alerts-pipeline-health-0600-utc`** · `supabase/migrations/20261020110000_pipeline_health_line.sql`

**Reachable** schedule · `0 6 * * *` UTC under pg_cron. Queues `slack-alerts` · [EDGE0021](edge.md#edge0021) `pipeline_health`. The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0013

**`slack-alerts-pipeline-health-0700-utc`** · `supabase/migrations/20261020110000_pipeline_health_line.sql`

**Reachable** schedule · `0 7 * * *` UTC under pg_cron. Queues `slack-alerts` · [EDGE0021](edge.md#edge0021) `pipeline_health`. The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0014

**`slack-alerts-summary-0715-utc`** · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`

**Reachable** schedule · `15 7 * * 1-3` UTC under pg_cron. Queues `slack-alerts` · [EDGE0021](edge.md#edge0021) `summary`. The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0015

**`slack-alerts-summary-0815-utc`** · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`

**Reachable** schedule · `15 8 * * 1-3` UTC under pg_cron. Queues `slack-alerts` · [EDGE0021](edge.md#edge0021) `summary`. The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0016

**`slack-alerts-sweep`** · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`

**Reachable** schedule · `*/5 7-15 * * 1-3` UTC under pg_cron. Queues `slack-alerts` · [EDGE0021](edge.md#edge0021) `sweep`. The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0017

**`staff-reschedule-notification-recovery`** · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql`

**Reachable** schedule · `*/2 * * * *` UTC under pg_cron. Queues `notify-booking-confirmed` · [EDGE0011](edge.md#edge0011). The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome. Checks pending or stale reserved and sending work after two minutes. Payload flag · staff_reschedule_recovery.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0018

**`suggest_conversation_closures_daily`** · `supabase/migrations/20260520200000_inbox_closure_model.sql`

**Reachable** schedule · `0 3 * * *` UTC under pg_cron. Runs in the scheduler database role. SQL errors fail this run. Marks candidate conversations for closure. Open, unsuggested conversations only. Checks a qualifying booking after seven days of silence, staleness over 30 days or cancellation over 24 hours after the last inbound message.

SQL dependencies · [RPC0271](database-6.md#rpc0271) `public.suggest_conversation_closures`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.

### CRON0019

**`waitlist-offers`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

**Reachable** schedule · `*/2 * * * *` UTC under pg_cron. Queues `waitlist-offers` · [EDGE0030](edge.md#edge0030). The webhook credential is read server-side. The queue result is a request ID. A later HTTP error is separate from the scheduler outcome. Requires a future London date, non-empty requested services and no previous offer deadline.

SQL dependencies · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`. No user input. Each tick is a fresh execution. Inspect the linked handler or SQL claim before repeating a failed delivery. The schedule alone does not prove that the job is active.
