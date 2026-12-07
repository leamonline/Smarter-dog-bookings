import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (relPath: string) => readFileSync(join(root, relPath), "utf8");

describe("Reconfirmed status parity across cancellation, reschedule, broadcast, and no-show alerts", () => {
  it("keeps SQL cancel and reschedule RPCs accepting both Booked and Reconfirmed", () => {
    const sql = read("supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql");
    expect(sql).toContain("b.status in ('Booked', 'Reconfirmed')");
    expect(sql).not.toMatch(/b\.status\s*=\s*'Booked'/);
  });

  it("includes Reconfirmed across WhatsApp agent, Flow endpoint, apply-customer-confirm, broadcast, and Slack sweep", () => {
    const agent = read("supabase/functions/whatsapp-agent/handler.ts");
    expect(agent).toContain('.in("status", ["Booked", "Reconfirmed"])');

    const flowDb = read("supabase/functions/whatsapp-flow-endpoint/db.ts");
    expect(flowDb).toContain('.in("status", ["Booked", "Reconfirmed"])');

    const confirm = read("supabase/functions/apply-customer-confirm/handler.ts");
    expect(confirm).toContain('const MOVABLE_BOOKING_STATUSES = ["Booked", "Reconfirmed"] as const;');
    expect(confirm).not.toMatch(/\.eq\("status",\s*"Booked"\)/);
    expect(confirm).not.toMatch(/existing\.status\s*!==\s*"Booked"/);

    const broadcast = read("supabase/functions/broadcast-message/index.ts");
    expect(broadcast).toContain('.or(\'status.is.null,status.in.("Booked","Reconfirmed")\')');
    expect(broadcast).not.toMatch(/\.eq\("status",\s*"Booked"\)/);

    const slack = read("supabase/functions/slack-alerts/index.ts");
    expect(slack).toContain(".in(\"status\", [BOOKING_STATUS_BOOKED, BOOKING_STATUS_RECONFIRMED])");
    expect(slack).not.toMatch(/\.eq\("status",\s*BOOKING_STATUS_BOOKED\)/);
  });
});
