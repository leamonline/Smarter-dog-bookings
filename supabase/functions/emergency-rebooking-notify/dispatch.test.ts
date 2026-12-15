// Synthetic recipients and mock providers only: no network, no real numbers.
import { assert, assertEquals, assertMatch, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import type { RecipientHuman } from "../_shared/recipients.ts";
import {
  EMERGENCY_TEMPLATE_BODY,
  EMERGENCY_TEMPLATE_BUTTON_URL,
  hashInvitationToken,
} from "../_shared/emergencyRebookingDelivery.ts";
import { verifyEmergencyInvitationToken } from "../emergency-rebooking-invite/handler.ts";
import {
  drainEmergencyClosure,
  type EmergencyClaim,
  invitationSmsText,
  invitationTemplateParams,
  recoverEmergencyInvitations,
} from "./dispatch.ts";

const CLOSURE = "29000000-0000-4000-8000-000000000001";
const VISIT = "29000000-0000-4000-8000-000000000002";
const OWNER = "29000000-0000-4000-8000-000000000003";
const INVITATION = "29000000-0000-4000-8000-000000000004";
const TOKEN = "synthetic_token_0123456789abcdefghijklmnopq";

function claim(overrides: Partial<EmergencyClaim> = {}): EmergencyClaim {
  return {
    notificationId: "29000000-0000-4000-8000-000000000005",
    attemptId: "29000000-0000-4000-8000-000000000006",
    closureId: CLOSURE,
    affectedVisitId: VISIT,
    recipientId: OWNER,
    preferredChannel: "auto",
    channel: "whatsapp",
    closureDate: "2099-05-04",
    dogNames: "Luna",
    ...overrides,
  };
}

function human(overrides: Partial<RecipientHuman> = {}): RecipientHuman {
  return {
    id: OWNER, name: "Ada Example", phone: "+447700900123", whatsapp: true, sms: false, email: null,
    whatsapp_opted_out: false, sms_opted_out: false, email_opted_out: false, ...overrides,
  };
}

const READY_TEMPLATE = {
  meta_id: "meta-template-1",
  status: "approved",
  category: "UTILITY",
  components: [
    { type: "BODY", text: EMERGENCY_TEMPLATE_BODY },
    { type: "BUTTONS", buttons: [{ type: "URL", text: "Choose new appointment", url: EMERGENCY_TEMPLATE_BUTTON_URL }] },
  ],
};

type Rpc = { name: string; action?: string; args: Record<string, unknown> };

function harness(opts: {
  claims: EmergencyClaim[];
  recipient?: RecipientHuman;
  template?: unknown;
  send?: (fn: string, payload: Record<string, unknown>) => { ok: boolean; status: number; body: Record<string, unknown> };
  issueError?: boolean;
  recover?: string[];
}) {
  const rpcs: Rpc[] = [];
  const sends: Array<{ fn: string; payload: Record<string, unknown> }> = [];
  const claims = [...opts.claims];
  const admin = {
    rpc(name: string, args: Record<string, unknown>) {
      const action = args.p_action as string | undefined;
      rpcs.push({ name, action, args });
      if (name === "emergency_rebooking_issue_invitation") {
        return Promise.resolve(opts.issueError ? { data: null, error: { code: "22023" } } : { data: INVITATION, error: null });
      }
      if (action === "claim") return Promise.resolve({ data: claims.shift() ?? null, error: null });
      if (action === "recover") return Promise.resolve({ data: opts.recover ?? [], error: null });
      return Promise.resolve({ data: true, error: null });
    },
    from() {
      const chain = {
        select: () => chain, eq: () => chain, order: () => chain, limit: () => chain,
        maybeSingle: () => Promise.resolve({ data: opts.template ?? null, error: null }),
      };
      return chain;
    },
  } as unknown as SupabaseClient;
  const deps = {
    admin,
    templateId: opts.template ? "meta-template-1" : "",
    route: "whatsapp_sms",
    newToken: () => TOKEN,
    fetchHumans: () => Promise.resolve(new Map(opts.recipient ? [[OWNER, opts.recipient]] : [])),
    invokeInternal: (fn: string, payload: unknown) => {
      sends.push({ fn, payload: payload as Record<string, unknown> });
      const result = opts.send?.(fn, payload as Record<string, unknown>) ??
        { ok: true, status: 200, body: fn === "sms-send" ? { twilio_sid: "SM-synthetic" } : { meta_message_id: "wamid.synthetic" } };
      return Promise.resolve(result);
    },
  };
  const trail = () => rpcs.map((r) => r.action ?? r.name);
  return { deps, rpcs, sends, trail };
}

Deno.test("template params greet by first name and name the dogs and the closed day", () => {
  assertEquals(invitationTemplateParams(claim({ dogNames: "Luna and Max" }), "Ada Example"), [
    "Ada", "Luna and Max", "Monday, 4 May 2099",
  ]);
  assertEquals(invitationTemplateParams(claim({ dogNames: null }), "")[1], "your dog");
});

Deno.test("the SMS carries exactly one rebooking link and stays short", () => {
  const text = invitationSmsText(claim(), TOKEN);
  assertStringIncludes(text, `https://smarterdog.co.uk/book/rebook/${TOKEN}`);
  assertStringIncludes(text, "Luna's appointment");
  assert(text.length <= 306, `two SMS segments at most, got ${text.length}`);
});

Deno.test("a disabled route claims nothing and contacts no provider", async () => {
  const h = harness({ claims: [claim()], recipient: human() });
  assertEquals(await drainEmergencyClosure(CLOSURE, { ...h.deps, route: "" }), "unavailable");
  assertEquals(h.rpcs.length, 0);
  assertEquals(h.sends.length, 0);
});

Deno.test("WhatsApp: a fresh link is issued for this recipient and only its hash reaches the database", async () => {
  const h = harness({ claims: [claim()], recipient: human(), template: READY_TEMPLATE });
  assertEquals(await drainEmergencyClosure(CLOSURE, h.deps), "complete");
  assertEquals(h.trail(), ["claim", "emergency_rebooking_issue_invitation", "settle", "claim"]);

  const issue = h.rpcs.find((r) => r.name === "emergency_rebooking_issue_invitation")!;
  assertEquals(issue.args.p_token_hash, await hashInvitationToken(TOKEN));
  assertEquals(issue.args.p_recipient_id, OWNER);
  assert(!JSON.stringify(h.rpcs).includes(TOKEN), "the raw token must never be sent to the database");

  assertEquals(h.sends.length, 1);
  const { fn, payload } = h.sends[0];
  assertEquals(fn, "whatsapp-send");
  assertEquals(payload.template_name, "emergency_rebooking_invite_v1");
  assertEquals(payload.language, "en_GB");
  assertEquals(payload.button_url_param, TOKEN);
  assertEquals(payload.emergency_attempt, { closureId: CLOSURE, attemptId: claim().attemptId, invitationId: INVITATION });

  const settle = h.rpcs.find((r) => r.action === "settle")!;
  assertEquals(settle.args.p_input, {
    attemptId: claim().attemptId, state: "sent", providerId: "wamid.synthetic", invitationId: INVITATION,
  });
});

Deno.test("WhatsApp is not used until the approved template matches word for word", async () => {
  const drifted = { ...READY_TEMPLATE, components: [{ type: "BODY", text: "Hi {{1}}" }, READY_TEMPLATE.components[1]] };
  for (const template of [drifted, { ...READY_TEMPLATE, status: "pending" }, { ...READY_TEMPLATE, meta_id: "other" }]) {
    const h = harness({ claims: [claim()], recipient: human({ sms: true }), template });
    await drainEmergencyClosure(CLOSURE, h.deps);
    assertEquals(h.sends.length, 0);
    assertEquals(h.trail(), ["claim", "fallback_sms", "claim"]);
  }
});

Deno.test("unusable WhatsApp falls back to SMS once, and the SMS carries its own link", async () => {
  const h = harness({ claims: [claim(), claim({ channel: "sms" })], recipient: human({ whatsapp_opted_out: true }) });
  assertEquals(await drainEmergencyClosure(CLOSURE, h.deps), "complete");
  assertEquals(h.trail(), ["claim", "fallback_sms", "claim", "emergency_rebooking_issue_invitation", "settle", "claim"]);
  assertEquals(h.rpcs[1].args.p_input, { attemptId: claim().attemptId, failureCode: "no_eligible_channel" });
  assertEquals(h.sends.map((s) => s.fn), ["sms-send"]);
  assertEquals(h.sends[0].payload.template_name, "emergency_rebooking_invite_sms");
  assertStringIncludes(h.sends[0].payload.text as string, TOKEN);
});

Deno.test("a definite WhatsApp refusal falls back to SMS; an SMS refusal settles failed with its code", async () => {
  const h = harness({
    claims: [claim(), claim({ channel: "sms" })],
    recipient: human(),
    template: READY_TEMPLATE,
    send: (fn) => ({ ok: false, status: 502, body: { outcome: "not_sent", code: "provider_rejected", fn } }),
  });
  assertEquals(await drainEmergencyClosure(CLOSURE, h.deps), "complete");
  assertEquals(h.sends.map((s) => s.fn), ["whatsapp-send", "sms-send"]);
  const settles = h.rpcs.filter((r) => r.action === "settle" || r.action === "fallback_sms");
  assertEquals(settles.map((r) => [r.action, (r.args.p_input as Record<string, unknown>).failureCode]), [
    ["fallback_sms", "provider_rejected"],
    ["settle", "provider_rejected"],
  ]);
  assertEquals((settles[1].args.p_input as Record<string, unknown>).state, "failed");
});

Deno.test("an uncertain WhatsApp result is recorded delivery_unknown and never retried by SMS", async () => {
  const h = harness({
    claims: [claim()],
    recipient: human(),
    template: READY_TEMPLATE,
    send: () => ({ ok: false, status: 599, body: { error: "network_error", outcome: "unknown" } }),
  });
  assertEquals(await drainEmergencyClosure(CLOSURE, h.deps), "complete");
  assertEquals(h.sends.map((s) => s.fn), ["whatsapp-send"]);
  assertEquals(h.trail(), ["claim", "emergency_rebooking_issue_invitation", "settle", "claim"]);
  assertEquals((h.rpcs[2].args.p_input as Record<string, unknown>).state, "delivery_unknown");
});

Deno.test("a stale claim (another run took it) sends nothing more and settles nothing", async () => {
  const h = harness({
    claims: [claim()],
    recipient: human(),
    template: READY_TEMPLATE,
    send: () => ({ ok: false, status: 409, body: { ok: false, code: "emergency_attempt_inactive" } }),
  });
  assertEquals(await drainEmergencyClosure(CLOSURE, h.deps), "complete");
  assertEquals(h.trail(), ["claim", "emergency_rebooking_issue_invitation", "claim"]);
});

Deno.test("no reachable channel: nothing is issued or sent, and the reason is recorded", async () => {
  const h = harness({
    claims: [claim({ channel: "sms", preferredChannel: "sms" })],
    recipient: human({ sms_opted_out: true }),
    template: READY_TEMPLATE,
  });
  assertEquals(await drainEmergencyClosure(CLOSURE, h.deps), "complete");
  assertEquals(h.sends.length, 0);
  assertEquals(h.trail(), ["claim", "settle", "claim"]);
  assertEquals(h.rpcs[1].args.p_input, { attemptId: claim().attemptId, state: "failed", failureCode: "no_eligible_channel" });
});

Deno.test("an SMS-only customer is never sent WhatsApp, and 'none' is never sent anything", async () => {
  const sms = harness({ claims: [claim({ channel: "sms", preferredChannel: "sms" })], recipient: human(), template: READY_TEMPLATE });
  await drainEmergencyClosure(CLOSURE, sms.deps);
  assertEquals(sms.sends.map((s) => s.fn), ["sms-send"]);

  const none = harness({ claims: [claim({ preferredChannel: "none" })], recipient: human(), template: READY_TEMPLATE });
  await drainEmergencyClosure(CLOSURE, none.deps);
  assertEquals(none.sends.length, 0);
  assertEquals((none.rpcs[1].args.p_input as Record<string, unknown>).failureCode, "customer_preference_none");
});

Deno.test("if the link cannot be issued, nothing is sent", async () => {
  const h = harness({ claims: [claim({ channel: "sms" })], recipient: human(), issueError: true });
  await drainEmergencyClosure(CLOSURE, h.deps);
  assertEquals(h.sends.length, 0);
  assertEquals((h.rpcs.at(-2)!.args.p_input as Record<string, unknown>).failureCode, "invitation_unavailable");
});

Deno.test("recovery drains each closure the database names, and ignores anything that is not a closure id", async () => {
  const h = harness({ claims: [], recover: [CLOSURE, "not-a-uuid"] });
  assertEquals(await recoverEmergencyInvitations(h.deps), { recovered: 1 });
  assertEquals(h.trail(), ["recover", "claim"]);
  assertEquals(await recoverEmergencyInvitations({ ...h.deps, route: "" }), { recovered: 0 });
});

Deno.test("generated tokens pass the invite page's verifier", async () => {
  const { generateInvitationToken } = await import("../_shared/emergencyRebookingDelivery.ts");
  const token = generateInvitationToken();
  assertMatch(token, /^[A-Za-z0-9_-]{43}$/);
  assertEquals(verifyEmergencyInvitationToken(token), token);
  assert(generateInvitationToken() !== token);
});
