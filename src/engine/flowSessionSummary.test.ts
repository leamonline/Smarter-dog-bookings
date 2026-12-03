import { describe, expect, it } from "vitest";
import {
  bookingReference,
  dropOffLabel,
  flowSummariesForThread,
  shortDateLabel,
  summariseFlowSession,
  type FlowSessionRow,
} from "./flowSessionSummary";

const BOOKING_ID = "1a2b3c4d-0000-4000-8000-000000000001";

function session(overrides: Partial<FlowSessionRow> = {}): FlowSessionRow {
  return {
    flow_token: "tok-1",
    flow_type: "appointment_booking",
    status: "completed",
    state: {
      dog_ids: ["dog-a", "dog-b"],
      dog_meta: { "dog-a": { name: "Bella" }, "dog-b": { name: "Rex" } },
      services: { "dog-a": "full-groom", "dog-b": "bath-and-brush" },
      date: "2026-12-08",
      drop_off: "09:00",
    },
    booking_id: BOOKING_ID,
    created_at: "2026-12-02T16:07:00Z",
    updated_at: "2026-12-02T16:10:00Z",
    ...overrides,
  };
}

describe("labels", () => {
  it("formats the reference exactly as the customer saw it", () => {
    expect(bookingReference(BOOKING_ID)).toBe("SD-1A2B3C");
  });

  it("formats drop-off times in 12-hour form", () => {
    expect(dropOffLabel("09:00")).toBe("9:00am");
    expect(dropOffLabel("12:30")).toBe("12:30pm");
    expect(dropOffLabel("13:00")).toBe("1:00pm");
    expect(dropOffLabel("odd")).toBe("odd");
  });

  it("formats the day without shifting it", () => {
    expect(shortDateLabel("2026-12-08")).toBe("Tue 8 Dec");
    expect(shortDateLabel("not-a-date")).toBe("not-a-date");
  });
});

describe("summariseFlowSession", () => {
  it("summarises a completed booking with dogs, services, day, time and a link", () => {
    expect(summariseFlowSession(session())).toEqual({
      key: "tok-1",
      outcome: "booked",
      at: "2026-12-02T16:10:00Z",
      title: "Booked through WhatsApp",
      dogLines: ["Bella · Full Groom", "Rex · Bath & Brush"],
      whenLine: "Tue 8 Dec · 9:00am drop-off",
      reference: "SD-1A2B3C",
      href: `/today?booking=${BOOKING_ID}&date=2026-12-08`,
    });
  });

  it("calls a reschedule a move", () => {
    const row = session({ state: { ...session().state, flow_mode: "reschedule" } });
    expect(summariseFlowSession(row)?.outcome).toBe("moved");
    expect(summariseFlowSession(row)?.title).toBe("Moved through WhatsApp");
  });

  it("shows an abandoned form with whatever was picked, and no link", () => {
    const row = session({
      status: "expired",
      booking_id: null,
      state: { dog_ids: ["dog-a"], dog_meta: { "dog-a": { name: "Bella" } } },
    });
    expect(summariseFlowSession(row)).toMatchObject({
      outcome: "unfinished",
      title: "Opened the booking form but didn't finish",
      dogLines: ["Bella"],
      whenLine: "",
      reference: null,
      href: null,
    });
  });

  it("marks a refused booking as failed", () => {
    const row = session({ status: "failed", booking_id: null });
    expect(summariseFlowSession(row)?.outcome).toBe("failed");
  });

  it("copes with an empty state and an unknown service id", () => {
    expect(summariseFlowSession(session({ state: null, booking_id: null, status: "active" }))).toMatchObject({
      dogLines: [],
      whenLine: "",
    });
    const odd = session({ state: { dog_ids: ["x"], services: { x: "mystery" } } });
    expect(summariseFlowSession(odd)?.dogLines).toEqual(["A dog · mystery"]);
  });

  it("ignores other form types and rows with no time", () => {
    expect(summariseFlowSession(session({ flow_type: "new_client_intake" }))).toBeNull();
    expect(summariseFlowSession(session({ created_at: null, updated_at: null }))).toBeNull();
  });
});

describe("flowSummariesForThread", () => {
  const now = new Date("2026-12-03T18:00:00Z");

  it("returns cards oldest first", () => {
    const rows = [
      session({ flow_token: "late", updated_at: "2026-12-02T18:00:00Z" }),
      session({ flow_token: "early", updated_at: "2026-12-01T10:00:00Z" }),
    ];
    expect(flowSummariesForThread(rows, now).map((s) => s.key)).toEqual(["early", "late"]);
  });

  it("drops an unfinished attempt that a later attempt turned into a booking", () => {
    const rows = [
      session({ flow_token: "gave-up", status: "expired", booking_id: null, updated_at: "2026-12-02T16:08:00Z" }),
      session({ flow_token: "booked", updated_at: "2026-12-02T18:12:00Z" }),
    ];
    expect(flowSummariesForThread(rows, now).map((s) => s.key)).toEqual(["booked"]);
  });

  it("keeps an unfinished attempt made after the last booking", () => {
    const rows = [
      session({ flow_token: "booked", updated_at: "2026-12-01T10:00:00Z" }),
      session({ flow_token: "gave-up", status: "expired", booking_id: null, updated_at: "2026-12-02T18:12:00Z" }),
    ];
    expect(flowSummariesForThread(rows, now).map((s) => s.key)).toEqual(["booked", "gave-up"]);
  });

  it("hides a form the customer may still be filling in", () => {
    const rows = [
      session({ flow_token: "open", status: "active", booking_id: null, updated_at: "2026-12-03T17:50:00Z" }),
    ];
    expect(flowSummariesForThread(rows, now)).toEqual([]);
  });

  it("handles no rows", () => {
    expect(flowSummariesForThread(null, now)).toEqual([]);
    expect(flowSummariesForThread([], now)).toEqual([]);
  });
});
