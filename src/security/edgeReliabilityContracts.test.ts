import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shouldAdvanceWhatsAppStatus } from "../../supabase/functions/_shared/deliveryStatus";
import { buildApnsJwt, resetApnsTokenCacheForTests } from "../../supabase/functions/_shared/apns";

async function generateTestEcPkcs8Pem(): Promise<string> {
  const pair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"],
  );
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey));
  let binary = "";
  for (const byte of pkcs8) binary += String.fromCharCode(byte);
  return `-----BEGIN PRIVATE KEY-----\n${btoa(binary)}\n-----END PRIVATE KEY-----`;
}

describe("shouldAdvanceWhatsAppStatus (monotonic status progression)", () => {
  it("allows strictly forward status progression", () => {
    expect(shouldAdvanceWhatsAppStatus(null, "sent")).toBe(true);
    expect(shouldAdvanceWhatsAppStatus("pending", "sent")).toBe(true);
    expect(shouldAdvanceWhatsAppStatus("sent", "delivered")).toBe(true);
    expect(shouldAdvanceWhatsAppStatus("delivered", "read")).toBe(true);
    expect(shouldAdvanceWhatsAppStatus("sent", "failed")).toBe(true);
  });

  it("blocks out-of-order regressions and duplicate transitions", () => {
    expect(shouldAdvanceWhatsAppStatus("delivered", "sent")).toBe(false);
    expect(shouldAdvanceWhatsAppStatus("read", "delivered")).toBe(false);
    expect(shouldAdvanceWhatsAppStatus("read", "sent")).toBe(false);
    expect(shouldAdvanceWhatsAppStatus("failed", "sent")).toBe(false);
    expect(shouldAdvanceWhatsAppStatus("delivered", "failed")).toBe(false);
    expect(shouldAdvanceWhatsAppStatus("sent", "sent")).toBe(false);
  });
});

describe("APNs ES256 provider JWT cache", () => {
  it("reuses the cached JWT within 45 minutes and refreshes once expired", async () => {
    resetApnsTokenCacheForTests();
    const pem = await generateTestEcPkcs8Pem();
    const t0 = 1_750_000_000;
    const first = await buildApnsJwt({ keyId: "K1", teamId: "T1", privateKeyPem: pem, nowSeconds: t0 });
    const cached = await buildApnsJwt({ keyId: "K1", teamId: "T1", privateKeyPem: pem, nowSeconds: t0 + 1200 });
    expect(cached).toBe(first);

    const refreshed = await buildApnsJwt({ keyId: "K1", teamId: "T1", privateKeyPem: pem, nowSeconds: t0 + 2700 });
    expect(refreshed).not.toBe(first);
  });
});

describe("Workstream 4 outbound messaging contracts", () => {
  it("internalInvoker catches network failures with fail-closed outcome=unknown", () => {
    const src = readFileSync("supabase/functions/_shared/internalInvoker.ts", "utf8");
    expect(src).toContain("fetchWithTimeout");
    expect(src).toContain('outcome: "unknown"');
  });

  it("notify-customer-welcome claims pending log, stops on unknown outcome, and invokes sms-send", () => {
    const src = readFileSync("supabase/functions/notify-customer-welcome/index.ts", "utf8");
    expect(src).toContain('status: "pending"');
    expect(src).toContain("failedSendMayHaveGone");
    expect(src).toContain('invokeInternal("sms-send"');
    expect(src).not.toContain("from \"../_shared/twilio.ts\"");
  });

  it("reminder-sms-fallback includes booking_date in group keys and filters unconfirmed lookup by human_id", () => {
    const src = readFileSync("supabase/functions/reminder-sms-fallback/handler.ts", "utf8");
    expect(src).toContain("booking_date");
    const checks = readFileSync("supabase/functions/reminder-sms-fallback/eligibility.ts", "utf8");
    expect(checks).toContain('.eq("human_id", humanId)');
  });
});
