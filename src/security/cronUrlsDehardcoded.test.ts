import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("reminder and sms-fallback pg_cron schedules", () => {
  it("reschedules the three reminder jobs using public.get_supabase_url() with no hardcoded project ref", () => {
    const sql = readFileSync(
      join(root, "supabase/migrations/20261129121000_dehardcode_reminder_cron_urls.sql"),
      "utf8",
    );
    expect(sql).toContain("'daily-booking-reminder-1400-utc'");
    expect(sql).toContain("'daily-booking-reminder-1500-utc'");
    expect(sql).toContain("'reminder-sms-fallback-hourly'");
    expect(sql).toContain("public.get_supabase_url() || '/functions/v1/notify-booking-reminder'");
    expect(sql).toContain("public.get_supabase_url() || '/functions/v1/reminder-sms-fallback'");
    expect(sql).not.toContain("nlzhllhkigmsvrzduefz");
  });
});
