import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { rescheduleTemplateParams } from "./staffReschedule.ts";

Deno.test("reschedule correction names the one dog and states the restored appointment", () => {
  const claim = {
    attemptId: "attempt",
    kind: "correction" as const,
    dogId: "luna",
    recipientId: "owner",
    channel: "whatsapp",
    date: "2026-12-11",
    slot: "09:30",
  };
  assertEquals(rescheduleTemplateParams(claim, "Ada Example", "Luna"), [
    "Ada", "Luna", "the previous change has been reversed. The appointment is back to Friday, 11 December 2026 at 9:30am",
  ]);
  assertEquals(rescheduleTemplateParams({ ...claim, kind: "move", slot: "14:00" }, "Ada Example", "Luna"), [
    "Ada", "Luna", "the appointment has moved to Friday, 11 December 2026 at 2:00pm",
  ]);
});

Deno.test("an unconfigured route leaves the intent untouched and does not contact Meta", async () => {
  const calls: string[] = [];
  const staff = {
    rpc(name: string) {
      calls.push(name);
      return Promise.resolve({ data: { intents: [{ kind: "move", state: "pending" }] } });
    },
  } as unknown as import("https://esm.sh/@supabase/supabase-js@2").SupabaseClient;

  const { dispatchStaffReschedule } = await import("./staffReschedule.ts");
  const response = await dispatchStaffReschedule({
    input: { mode: "staff_reschedule", operation_id: "60400000-0000-4000-8000-000000000001" },
    staff,
    admin: {} as typeof staff,
    reply: (body) => Response.json(body),
    invokeInternal: () => {
      throw new Error("A disabled route must never contact Meta");
    },
    templateId: "",
    route: "",
  });

  assertEquals(await response.json(), { ok: false, unavailable: true });
  assertEquals(calls, ["staff_reschedule_notification"]);
});

Deno.test("unavailable WhatsApp switches once to SMS and preserves the same dog's message", async () => {
  const calls: string[] = [];
  const claim = {
    attemptId: "attempt",
    kind: "correction",
    dogId: "luna",
    recipientId: "owner",
    preference: "whatsapp",
    date: "2026-12-11",
    slot: "09:30",
  };
  const claims = [{ ...claim, channel: "whatsapp" }, { ...claim, channel: "sms" }];
  const admin = {
    rpc(_name: string, input: { p_action: string }) {
      calls.push(input.p_action);
      return Promise.resolve({ data: input.p_action === "claim" ? claims.shift() : true });
    },
    from(table: string) {
      return {
        select() {
          return table === "dogs"
            ? { eq: () => ({ maybeSingle: () => Promise.resolve({ data: { name: "Luna" } }) }) }
            : { in: () => Promise.resolve({ data: [{
              id: "owner", name: "Ada", phone: "+447700900000", whatsapp: true,
              whatsapp_opted_out: false, sms: true, sms_opted_out: false,
            }] }) };
        },
      };
    },
  } as unknown as import("https://esm.sh/@supabase/supabase-js@2").SupabaseClient;
  const staff = {
    rpc: () => Promise.resolve({ data: { intents: [] } }),
  } as unknown as typeof admin;

  const { dispatchStaffReschedule } = await import("./staffReschedule.ts");
  const response = await dispatchStaffReschedule({
    input: { mode: "staff_reschedule", operation_id: "60400000-0000-4000-8000-000000000001" },
    staff, admin, reply: (body) => Response.json(body), templateId: "", route: "whatsapp_sms",
    invokeInternal(name, input) {
      calls.push(name);
      const message = input as { text: string };
      assertEquals(message.text.includes("Luna's appointment is back to"), true);
      return Promise.resolve({ ok: true, status: 200, body: { twilio_sid: "synthetic-sid" } });
    },
  });

  assertEquals(await response.json(), { ok: true, intents: [] });
  assertEquals(calls, ["claim", "fallback_sms", "claim", "sms-send", "settle", "claim"]);
});

Deno.test("an uncertain WhatsApp attempt is settled as unknown without trying SMS", async () => {
  const calls: string[] = [];
  const claim = {
    attemptId: "attempt", kind: "move", dogId: "luna", recipientId: "owner", preference: "auto",
    channel: "whatsapp", date: "2026-12-11", slot: "09:30",
  };
  let reserved = false;
  const admin = {
    rpc(_name: string, input: { p_action: string; p_input: { state?: string } }) {
      calls.push(input.p_input.state ?? input.p_action);
      if (input.p_action !== "claim") return Promise.resolve({ data: true });
      if (reserved) return Promise.resolve({ data: null });
      reserved = true;
      return Promise.resolve({ data: claim });
    },
    from(table: string) {
      if (table === "whatsapp_templates") {
        return {
          select() { return this; },
          eq() { return this; },
          order() { return this; },
          limit() { return this; },
          maybeSingle() {
            return Promise.resolve({ data: {
              meta_id: "synthetic-template", category: "UTILITY", status: "approved",
              components: [{
                type: "BODY",
                text: "Hi {{1}}, a quick update on {{2}}'s booking: {{3}}. If this isn't right or you have any questions, just reply here.",
              }],
            } });
          },
        };
      }
      return {
        select() {
          return table === "dogs"
            ? { eq: () => ({ maybeSingle: () => Promise.resolve({ data: { name: "Luna" } }) }) }
            : { in: () => Promise.resolve({ data: [{
              id: "owner", name: "Ada", phone: "+447700900000", whatsapp: true,
              whatsapp_opted_out: false, sms: true, sms_opted_out: false,
            }] }) };
        },
      };
    },
  } as unknown as import("https://esm.sh/@supabase/supabase-js@2").SupabaseClient;

  const { dispatchStaffReschedule } = await import("./staffReschedule.ts");
  await dispatchStaffReschedule({
    input: { mode: "staff_reschedule", operation_id: "60400000-0000-4000-8000-000000000001" },
    staff: { rpc: () => Promise.resolve({ data: { intents: [] } }) } as unknown as typeof admin,
    admin, reply: (body) => Response.json(body), templateId: "synthetic-template", route: "whatsapp_sms",
    invokeInternal(name) {
      calls.push(name);
      return Promise.resolve({ ok: false, status: 502, body: { outcome: "unknown" } });
    },
  });

  assertEquals(calls, ["claim", "whatsapp-send", "delivery_unknown", "claim"]);
});
