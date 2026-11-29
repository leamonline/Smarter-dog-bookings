// Tests for notify-staff fan-out (Web Push + native iOS APNs).
// No database and no real network calls.
import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";

Deno.env.set("SUPABASE_URL", "http://localhost:54321");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "test-service-role-key");

const { createNotifyStaffHandler } = await import("./handler.ts");
import type { NotifyStaffAdminClient } from "./handler.ts";
import type { ApnsAlert, ApnsSendResult } from "../_shared/apns.ts";
import type { StaffAlertPrefsRow, StaffDeviceTokenRow, StaffSubscriptionRow } from "../_shared/staffPush.ts";

const BUNDLE = "uk.co.smarterdog.app";
const NOW = new Date("2026-11-29T10:00:00.000Z");
const LIVE_TOKEN = "ab".repeat(32);
const DEAD_TOKEN = "cd".repeat(32);
const STALE_TOKEN = "ef".repeat(32);

interface LogRow {
  id: string;
  channel: "webpush" | "apns";
  trigger_type: string;
  status: string;
  dedupe_key: string | null;
  sent_at: string | null;
  error_message?: string | null;
}

function world(opts: {
  webPushEnabled?: boolean;
  apnsEnabled?: boolean;
  apnsConfigured?: boolean;
  vapidConfigured?: boolean;
  tokens?: StaffDeviceTokenRow[];
  subs?: StaffSubscriptionRow[];
  prefs?: StaffAlertPrefsRow[];
  apnsResults?: Record<string, ApnsSendResult>;
} = {}) {
  const logs: LogRow[] = [];
  const webCalls: Array<{ endpoint: string; body: string }> = [];
  const apnsCalls: ApnsAlert[] = [];
  const tokens: StaffDeviceTokenRow[] = (opts.tokens ?? [
    {
      id: "tok-live",
      user_id: "staff-1",
      role: "staff",
      apns_token: LIVE_TOKEN,
      environment: "production",
      bundle_id: BUNDLE,
      last_seen_at: "2026-11-28T10:00:00.000Z",
      notifications_enabled: true,
    },
  ]).map((t) => ({ ...t }));
  const subs: StaffSubscriptionRow[] = (opts.subs ?? []).map((s) => ({ ...s }));
  let seq = 0;

  const admin: NotifyStaffAdminClient = {
    claimNotificationLog(row) {
      if (
        row.dedupe_key &&
        logs.some((existing) => existing.dedupe_key === row.dedupe_key)
      ) {
        return Promise.resolve({ id: null, duplicate: true, errorMessage: null });
      }
      const created: LogRow = {
        id: `log-${++seq}`,
        channel: row.channel,
        trigger_type: row.trigger_type,
        status: row.status,
        dedupe_key: row.dedupe_key,
        sent_at: null,
      };
      logs.push(created);
      return Promise.resolve({ id: created.id, duplicate: false, errorMessage: null });
    },
    updateNotificationLog(id, patch) {
      const target = logs.find((l) => l.id === id);
      if (target) {
        target.status = patch.status;
        target.sent_at = patch.sent_at;
        target.error_message = patch.error_message;
      }
      return Promise.resolve();
    },
    loadAlertPrefs() {
      return Promise.resolve(opts.prefs ?? []);
    },
    loadWebPushSubscriptions() {
      return Promise.resolve(subs);
    },
    deleteWebPushSubscriptions(ids) {
      for (const id of ids) {
        const idx = subs.findIndex((s) => s.id === id);
        if (idx >= 0) subs.splice(idx, 1);
      }
      return Promise.resolve();
    },
    markWebPushSubscriptionsUsed() {
      return Promise.resolve();
    },
    bumpWebPushSubscriptionFailures() {
      return Promise.resolve();
    },
    loadStaffDeviceTokens() {
      return Promise.resolve(tokens.filter((t) => t.role === "staff" && t.notifications_enabled));
    },
    deleteDeviceTokens(ids) {
      for (const id of ids) {
        const idx = tokens.findIndex((t) => t.id === id);
        if (idx >= 0) tokens.splice(idx, 1);
      }
      return Promise.resolve();
    },
  };

  const handle = createNotifyStaffHandler({
    webPushEnabled: () => opts.webPushEnabled === true,
    apnsEnabled: () => opts.apnsEnabled === true,
    webhookSecret: () => "hook-secret",
    internalSecret: () => "internal-secret",
    vapid: () => opts.vapidConfigured === false ? null : { publicKey: "pub", privateKey: "priv", subject: "mailto:x@example.com" },
    apnsBundleId: () => opts.apnsConfigured === false ? null : BUNDLE,
    apnsSecrets: () => opts.apnsConfigured === false ? null : { keyId: "KEY", teamId: "TEAM", privateKeyPem: "PEM" },
    makeAdminClient: () => admin,
    sendWebPush(sub, body) {
      webCalls.push({ endpoint: sub.endpoint, body });
      return Promise.resolve({ success: true });
    },
    sendApns(alert) {
      apnsCalls.push(alert);
      const custom = opts.apnsResults?.[alert.deviceToken];
      return Promise.resolve(custom ?? { kind: "sent", apnsId: "apns-1" });
    },
    now: () => NOW,
  });

  return { handle, logs, webCalls, apnsCalls, tokens };
}

function req(body: unknown, secret: string | null = "internal-secret") {
  return new Request("http://localhost/notify-staff", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(secret ? { "x-internal-secret": secret } : {}),
    },
    body: JSON.stringify(body),
  });
}

Deno.test("when both switches are off, unauthenticated callers still receive 401", async () => {
  const { handle, webCalls, apnsCalls, logs } = world();
  const res = await handle(req({ event_type: "new_booking" }, null));
  assertEquals(res.status, 401);
  assertEquals(webCalls, []);
  assertEquals(apnsCalls, []);
  assertEquals(logs, []);
});

Deno.test("when both switches are off, authorised calls return 200 skipped", async () => {
  const { handle, webCalls, apnsCalls, logs } = world();
  const res = await handle(req({ event_type: "new_booking" }));
  assertEquals(res.status, 200);
  const json = await res.json();
  assertEquals(json.skipped, true);
  assertEquals(webCalls, []);
  assertEquals(apnsCalls, []);
  assertEquals(logs, []);
});

Deno.test("unauthorized caller is refused when APNs is enabled", async () => {
  const { handle, apnsCalls } = world({ apnsEnabled: true });
  const res = await handle(req({ event_type: "new_booking" }, "wrong"));
  assertEquals(res.status, 401);
  assertEquals(apnsCalls, []);
});

Deno.test("STAFF_APNS_ENABLED=false leaves Web Push running with zero APNs calls", async () => {
  const { handle, webCalls, apnsCalls } = world({
    webPushEnabled: true,
    apnsEnabled: false,
    subs: [{ id: "s1", user_id: "staff-1", endpoint: "https://web/1", p256dh: "p", auth: "a" }],
  });
  const res = await handle(req({ event_type: "new_booking", dedupe_key: "k1" }));
  assertEquals(res.status, 200);
  assertEquals(webCalls.length, 1);
  assertEquals(apnsCalls.length, 0);
});

Deno.test("APNs sends generic lock-screen copy with zero customer PII across all 6 events", async () => {
  const events = ["message", "new_booking", "cancellation", "reschedule", "new_client", "waitlist"] as const;
  for (const eventType of events) {
    const { handle, apnsCalls, webCalls } = world({ apnsEnabled: true });
    const res = await handle(req({
      event_type: eventType,
      dedupe_key: `d-${eventType}`,
      context: {
        customerName: "Jane Doe",
        dogName: "Biscuit",
        senderName: "Jane 07700900123",
        service: "Full Groom",
        bookingDate: "2026-12-01",
        bookingId: "11111111-1111-4111-8111-111111111111",
      },
    }));
    assertEquals(res.status, 200);
    assertEquals(webCalls.length, 0);
    assertEquals(apnsCalls.length, 1);
    const serialised = JSON.stringify(apnsCalls[0]);
    assert(!serialised.includes("Jane"), `leaked customer name on ${eventType}`);
    assert(!serialised.includes("Doe"), `leaked surname on ${eventType}`);
    assert(!serialised.includes("Biscuit"), `leaked dog name on ${eventType}`);
    assert(!serialised.includes("07700900123"), `leaked phone on ${eventType}`);
    assertEquals(apnsCalls[0].data?.kind, "staff_alert");
    assertEquals(apnsCalls[0].data?.event_type, eventType);
  }
});

Deno.test("APNs filters actor, category opt-outs, stale tokens, and wrong bundle ids", async () => {
  const { handle, apnsCalls } = world({
    apnsEnabled: true,
    tokens: [
      { id: "actor", user_id: "staff-actor", role: "staff", apns_token: "11".repeat(32), environment: "production", bundle_id: BUNDLE, last_seen_at: "2026-11-28T10:00:00Z", notifications_enabled: true },
      { id: "opted-out", user_id: "staff-optout", role: "staff", apns_token: "22".repeat(32), environment: "production", bundle_id: BUNDLE, last_seen_at: "2026-11-28T10:00:00Z", notifications_enabled: true },
      { id: "stale", user_id: "staff-stale", role: "staff", apns_token: STALE_TOKEN, environment: "production", bundle_id: BUNDLE, last_seen_at: "2026-11-10T10:00:00Z", notifications_enabled: true },
      { id: "wrong-bundle", user_id: "staff-other", role: "staff", apns_token: "33".repeat(32), environment: "production", bundle_id: "uk.co.other", last_seen_at: "2026-11-28T10:00:00Z", notifications_enabled: true },
      { id: "valid", user_id: "staff-ok", role: "staff", apns_token: LIVE_TOKEN, environment: "sandbox", bundle_id: BUNDLE, last_seen_at: "2026-11-28T10:00:00Z", notifications_enabled: true },
    ],
    prefs: [
      { user_id: "staff-optout", messages: false, new_booking: true, cancellation: true, reschedule: true, new_client: true, waitlist: true },
    ],
  });

  const res = await handle(req({ event_type: "message", actor_id: "staff-actor" }));
  assertEquals(res.status, 200);
  assertEquals(apnsCalls.map((a) => a.deviceToken), [LIVE_TOKEN]);
});

Deno.test("dead APNs tokens are deleted while unavailable or rejected tokens stay", async () => {
  const { handle, tokens } = world({
    apnsEnabled: true,
    tokens: [
      { id: "tok-dead", user_id: "s1", role: "staff", apns_token: DEAD_TOKEN, environment: "production", bundle_id: BUNDLE, last_seen_at: "2026-11-28T10:00:00Z", notifications_enabled: true },
      { id: "tok-503", user_id: "s2", role: "staff", apns_token: LIVE_TOKEN, environment: "production", bundle_id: BUNDLE, last_seen_at: "2026-11-28T10:00:00Z", notifications_enabled: true },
      { id: "tok-403", user_id: "s3", role: "staff", apns_token: STALE_TOKEN, environment: "production", bundle_id: BUNDLE, last_seen_at: "2026-11-28T10:00:00Z", notifications_enabled: true },
    ],
    apnsResults: {
      [DEAD_TOKEN]: { kind: "invalid_token", status: 410, reason: "Unregistered" },
      [LIVE_TOKEN]: { kind: "unavailable", status: 503, reason: "ServiceUnavailable" },
      [STALE_TOKEN]: { kind: "rejected", status: 403, reason: "InvalidProviderToken" },
    },
  });

  const res = await handle(req({ event_type: "cancellation" }));
  assertEquals(res.status, 200);
  assertEquals(tokens.map((t) => t.id), ["tok-503", "tok-403"]);
});

Deno.test("dedupe coalesces APNs and Web Push independently", async () => {
  const { handle, webCalls, apnsCalls, logs } = world({
    webPushEnabled: true,
    apnsEnabled: true,
    subs: [{ id: "s1", user_id: "staff-1", endpoint: "https://web/1", p256dh: "p", auth: "a" }],
  });

  const first = await handle(req({ event_type: "new_booking", dedupe_key: "same-key" }));
  assertEquals(first.status, 200);
  assertEquals(webCalls.length, 1);
  assertEquals(apnsCalls.length, 1);
  assertEquals(logs.map((l) => `${l.channel}:${l.dedupe_key}`), ["webpush:same-key", "apns:same-key:apns"]);

  const second = await handle(req({ event_type: "new_booking", dedupe_key: "same-key" }));
  assertEquals(second.status, 200);
  assertEquals(webCalls.length, 1);
  assertEquals(apnsCalls.length, 1);
});
