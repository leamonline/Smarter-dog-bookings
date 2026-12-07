-- Migration: dehardcode_reminder_cron_urls
-- Reschedule daily-booking-reminder-1400-utc, daily-booking-reminder-1500-utc,
-- and reminder-sms-fallback-hourly to read the base project URL from
-- public.get_supabase_url() instead of the hardcoded production project ref
-- re-introduced in 20260615120000_reminder_meta_template_and_sms_fallback.sql.

set local lock_timeout = '5s';

select cron.unschedule(jobid)
from cron.job
where jobname in (
  'daily-booking-reminder-1400-utc',
  'daily-booking-reminder-1500-utc',
  'reminder-sms-fallback-hourly'
);

select cron.schedule(
  'daily-booking-reminder-1400-utc',
  '0 14 * * *',
  $cron$
    select net.http_post(
      url := public.get_supabase_url() || '/functions/v1/notify-booking-reminder',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || coalesce(public.get_webhook_secret(), '')
      ),
      body := '{"at_hour_uk": 15}'::jsonb
    );
  $cron$
);

select cron.schedule(
  'daily-booking-reminder-1500-utc',
  '0 15 * * *',
  $cron$
    select net.http_post(
      url := public.get_supabase_url() || '/functions/v1/notify-booking-reminder',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || coalesce(public.get_webhook_secret(), '')
      ),
      body := '{"at_hour_uk": 15}'::jsonb
    );
  $cron$
);

select cron.schedule(
  'reminder-sms-fallback-hourly',
  '15 * * * *',
  $cron$
    select net.http_post(
      url := public.get_supabase_url() || '/functions/v1/reminder-sms-fallback',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || coalesce(public.get_webhook_secret(), '')
      ),
      body := '{}'::jsonb
    );
  $cron$
);
