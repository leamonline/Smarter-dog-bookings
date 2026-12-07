import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { BOOKING_STATUS, keepingNullStatusOr } from "../../constants/salon";
import type { Database } from "../database.types";
import { buildReminderSentMap, selectTomorrowReminderBookings } from "./useTomorrowReminders";

type Call = { method: string; args: unknown[] };

function fakeQuery() {
  const calls: Call[] = [];
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "eq", "or", "not", "order"]) {
    builder[method] = vi.fn((...args: unknown[]) => {
      calls.push({ method, args });
      return builder;
    });
  }
  const from = vi.fn(() => builder);
  return { client: { from } as unknown as SupabaseClient<Database>, calls };
}

const argsOf = (calls: Call[], method: string) => calls.filter((c) => c.method === method).map((c) => c.args);

describe("selectTomorrowReminderBookings", () => {
  it("keeps a NULL status and still excludes Cancelled and Completed", () => {
    const { client, calls } = fakeQuery();

    selectTomorrowReminderBookings(client, "2026-11-04");

    expect(argsOf(calls, "eq")).toEqual([["booking_date", "2026-11-04"]]);
    expect(keepingNullStatusOr([BOOKING_STATUS.CANCELLED, BOOKING_STATUS.COMPLETED])).toBe(
      'status.is.null,status.not.in.("Cancelled","Completed")',
    );
    expect(argsOf(calls, "or")).toEqual([
      [keepingNullStatusOr([BOOKING_STATUS.CANCELLED, BOOKING_STATUS.COMPLETED])],
    ]);
    expect(argsOf(calls, "not")).toEqual([]);
    expect(argsOf(calls, "order")).toEqual([["slot", { ascending: true }]]);
  });
});

describe("buildReminderSentMap", () => {
  it("ignores failed logs, prefers sent over pending, and keeps the latest sent", () => {
    const map = buildReminderSentMap([
      { booking_id: "b1", status: "sent", sent_at: "2026-11-03T09:00:00Z", channel: "whatsapp" },
      { booking_id: "b1", status: "pending", sent_at: "2026-11-03T09:01:00Z", channel: "sms" },
      { booking_id: "b1", status: "failed", sent_at: "2026-11-03T09:02:00Z", channel: "sms" },
      { booking_id: "b2", status: "pending", sent_at: "2026-11-03T09:00:00Z", channel: "whatsapp" },
      { booking_id: "b2", status: "sent", sent_at: "2026-11-03T09:05:00Z", channel: "sms" },
      { booking_id: "b3", status: "failed", sent_at: "2026-11-03T09:00:00Z", channel: "whatsapp" },
    ]);

    expect(map.get("b1")?.status).toBe("sent");
    expect(map.get("b1")?.channel).toBe("whatsapp");
    expect(map.get("b2")?.status).toBe("sent");
    expect(map.get("b2")?.channel).toBe("sms");
    expect(map.get("b3")).toBeUndefined();
  });
});
