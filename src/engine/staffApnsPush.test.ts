import { describe, expect, it } from "vitest";
import {
  buildStaffApnsMessage,
  selectApnsRecipients,
  STAFF_EVENT_TYPES,
  type StaffAlertPrefsRow,
  type StaffDeviceTokenRow,
} from "../../supabase/functions/_shared/staffPush";

const BUNDLE = "uk.co.smarterdog.app";
const NOW = new Date("2026-11-29T10:00:00.000Z");

describe("buildStaffApnsMessage", () => {
  it("never leaks customer names, dog names, phone numbers, or notes across all 6 event types", () => {
    for (const eventType of STAFF_EVENT_TYPES) {
      const msg = buildStaffApnsMessage(eventType, {
        customerName: "Jane Doe",
        dogName: "Biscuit",
        senderName: "Jane 07700900123",
        service: "Full Groom",
        bookingDate: "2026-12-01",
        bookingId: "11111111-1111-4111-8111-111111111111",
      });
      const serialized = JSON.stringify(msg);
      expect(serialized).not.toContain("Jane");
      expect(serialized).not.toContain("Doe");
      expect(serialized).not.toContain("Biscuit");
      expect(serialized).not.toContain("07700900123");
      expect(msg.data.kind).toBe("staff_alert");
      expect(msg.data.event_type).toBe(eventType);
      expect(msg.data.booking_date).toBe("2026-12-01");
      expect(msg.data.booking_id).toBe("11111111-1111-4111-8111-111111111111");
      expect(msg.triggerType).toBe(`staff_${eventType}`);
    }
  });

  it("drops malformed bookingDate or bookingId from APNs data", () => {
    const msg = buildStaffApnsMessage("new_booking", {
      bookingDate: "not-a-date",
      bookingId: "bad-id",
    });
    expect(msg.data.booking_date).toBeUndefined();
    expect(msg.data.booking_id).toBeUndefined();
  });
});

describe("selectApnsRecipients", () => {
  const token = (overrides: Partial<StaffDeviceTokenRow> = {}): StaffDeviceTokenRow => ({
    id: "t1",
    user_id: "staff-1",
    role: "staff",
    apns_token: "ab".repeat(32),
    environment: "production",
    bundle_id: BUNDLE,
    last_seen_at: "2026-11-28T10:00:00.000Z",
    notifications_enabled: true,
    ...overrides,
  });

  const prefs = (user: string, overrides: Partial<StaffAlertPrefsRow> = {}): StaffAlertPrefsRow => ({
    user_id: user,
    messages: true,
    new_booking: true,
    cancellation: true,
    reschedule: true,
    new_client: true,
    waitlist: true,
    ...overrides,
  });

  it("keeps fresh staff tokens matching the bundle id, honours prefs, and suppresses actor", () => {
    const tokens = [
      token({ id: "ok", user_id: "staff-ok" }),
      token({ id: "customer", user_id: "cust-1", role: "customer" }),
      token({ id: "disabled", user_id: "staff-off", notifications_enabled: false }),
      token({ id: "stale", user_id: "staff-stale", last_seen_at: "2026-11-14T09:59:59.000Z" }),
      token({ id: "boundary", user_id: "staff-14d", last_seen_at: "2026-11-15T10:00:00.000Z" }),
      token({ id: "bundle", user_id: "staff-b", bundle_id: "uk.co.other" }),
      token({ id: "actor", user_id: "staff-actor" }),
      token({ id: "pref-off", user_id: "staff-pref-off" }),
    ];
    const map = new Map<string, StaffAlertPrefsRow>([
      ["staff-pref-off", prefs("staff-pref-off", { reschedule: false })],
    ]);

    const picked = selectApnsRecipients(tokens, map, "reschedule", "staff-actor", BUNDLE, NOW);
    expect(picked.map((t) => t.id)).toEqual(["ok", "boundary"]);
  });
});
