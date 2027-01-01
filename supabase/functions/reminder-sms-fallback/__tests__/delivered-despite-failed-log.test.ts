// A WhatsApp that Meta says was delivered/read must not be chased by SMS just
// because its notification_log row says 'failed'. Meta can attach a spurious
// 131026 to a message it then delivers; the log row stays 'failed', and the
// fallback used to trust it without asking whatsapp_messages.
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { inWorld, isoAgo, notice, type Row, world } from "./fakeDatabase.ts";

for (const [key, value] of Object.entries({
  SUPABASE_URL: "http://supabase.test",
  SUPABASE_SERVICE_ROLE_KEY: "test-key",
  WEBHOOK_SECRET: "test-webhook",
  SEND_INTERNAL_SECRET: "test-send",
})) Deno.env.set(key, value);
const { handleSmsFallback } = await import("../handler.ts?delivered-despite-failed");

const failedReminder: Row = notice({ provider_message_id: "wamid.REMINDER", status: "failed", created_at: isoAgo(2) });

async function sweep(messages: { meta_message_id: string; status: string }[], row = failedReminder) {
  const w = world({
    notification_log: [{ ...row }],
    whatsapp_messages: messages.map((m) => ({ ...m, direction: "outbound" })),
  });
  const response = await inWorld(w, () => handleSmsFallback(new Request("http://fallback.test", { method: "POST", headers: { Authorization: "Bearer test-webhook" } })));
  assertEquals(response.status, 200);
  return { json: await response.json(), smsCalls: w.sms };
}

Deno.test("a 'failed' log row whose WhatsApp Meta shows as read is not chased by SMS", async () => {
  const { json, smsCalls } = await sweep([{ meta_message_id: "wamid.REMINDER", status: "read" }]);
  assertEquals(json.sms_sent, 0);
  assertEquals(smsCalls.length, 0);
});

Deno.test("a 'failed' log row whose WhatsApp Meta shows as delivered is not chased by SMS", async () => {
  const { json, smsCalls } = await sweep([{ meta_message_id: "wamid.REMINDER", status: "delivered" }]);
  assertEquals(json.sms_sent, 0);
  assertEquals(smsCalls.length, 0);
});

Deno.test("a 'failed' log row that Meta also failed is still chased", async () => {
  const { json, smsCalls } = await sweep([{ meta_message_id: "wamid.REMINDER", status: "failed" }]);
  assertEquals(json.sms_sent, 1);
  assertEquals(smsCalls.length, 1);
});

Deno.test("a 'failed' log row with no delivery record is still chased", async () => {
  const { json } = await sweep([]);
  assertEquals(json.sms_sent, 1);
});

Deno.test("a send-time failure with no Meta id is still chased", async () => {
  const { json } = await sweep([], { ...failedReminder, provider_message_id: null });
  assertEquals(json.sms_sent, 1);
});
