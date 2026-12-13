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

type Outcome = "sent" | "unknown" | "not_sent";

async function dispatchGroup(whatsapp: Outcome, sms: Outcome = "sent") {
  const calls: string[] = [];
  let failureCode: string | undefined;
  const claim = {
    attemptId: "attempt", kind: "move", dogId: "luna", recipientId: "owner", preference: "auto",
    channel: "whatsapp", date: "2026-12-11", slot: "09:30",
    lines: [
      { dogId: "luna", date: "2026-12-11", slot: "09:30" },
      { dogId: "max", date: "2026-12-11", slot: "14:00" },
    ],
  };
  const claims = [claim];
  const payloads: unknown[] = [];
  const admin = {
    rpc(_name: string, input: { p_action: string; p_input: { state?: string; failureCode?: string } }) {
      if (input.p_action === "settle") failureCode = input.p_input.failureCode;
      calls.push(input.p_input.state ?? input.p_action);
      if (input.p_action !== "claim") return Promise.resolve({ data: true });
      return Promise.resolve({ data: claims.shift() ?? null });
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
            ? { in: () => Promise.resolve({ data: [{ id: "max", name: "Max" }, { id: "luna", name: "Luna" }] }) }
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
    invokeInternal(name, payload) {
      calls.push(name);
      payloads.push(payload);
      if (name === "whatsapp-send" && whatsapp === "not_sent") {
        claims.push({ ...claim, channel: "sms", attemptId: "fallback" });
      }
      const outcome = name === "sms-send" ? sms : whatsapp;
      const body = outcome === "sent"
        ? name === "sms-send" ? { twilio_sid: "synthetic-sid" } : { meta_message_id: "synthetic-id" }
        : { outcome, code: "provider_rejected" };
      return Promise.resolve({ ok: outcome === "sent", status: outcome === "sent" ? 200 : 502, body });
    },
  });
  return { calls, payloads, failureCode };
}

Deno.test("an uncertain WhatsApp attempt is settled as unknown without trying SMS", async () => {
  const { calls } = await dispatchGroup("unknown");
  assertEquals(calls, ["claim", "whatsapp-send", "delivery_unknown", "claim"]);
});

Deno.test("one approved WhatsApp message pairs each dog with its saved time", async () => {
  const { calls, payloads } = await dispatchGroup("sent");
  assertEquals(calls, ["claim", "whatsapp-send", "sent", "claim"]);
  assertEquals((payloads[0] as { params: string[] }).params, [
    "Ada", "Luna and Max", "new appointment times are Luna: Fri 11 Dec at 9:30am; Max: Fri 11 Dec at 2:00pm",
  ]);
});

for (const sms of ["sent", "unknown", "not_sent"] as const) {
  Deno.test(`a definitive WhatsApp refusal tries SMS once with outcome ${sms}`, async () => {
    const { calls, payloads, failureCode } = await dispatchGroup("not_sent", sms);
    assertEquals(failureCode, sms === "not_sent" ? "provider_rejected" : undefined);
    const state = sms === "unknown" ? "delivery_unknown" : sms === "not_sent" ? "unsent" : "sent";
    assertEquals(calls, ["claim", "whatsapp-send", "fallback_sms", "claim", "sms-send", state, "claim"]);
    assertEquals((payloads[1] as { text: string }).text,
      "Smarter Dog: New appointment times: Luna: Fri 11 Dec at 9:30am; Max: Fri 11 Dec at 2:00pm.");
  });
}
