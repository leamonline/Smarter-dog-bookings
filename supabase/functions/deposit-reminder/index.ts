import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isAuthorizedWebhook } from "../_shared/webhook-auth.ts";
import { handleSend } from "../sms-send/handler.ts";
import { dispatchReminder } from "./dispatch.ts";

Deno.serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (req.method !== "POST" || !secret ||
      !isAuthorizedWebhook(req.headers.get("Authorization"), secret)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const id = body?.case_id;
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id)) {
    return new Response("Invalid case", { status: 400 });
  }
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const configured = Deno.env.get("DEPOSIT_REMINDERS_ENABLED") === "true" &&
    !!Deno.env.get("TWILIO_AUTH_TOKEN") && !!Deno.env.get("TWILIO_STATUS_CALLBACK_URL");
  try {
    await dispatchReminder(id, configured, async (name, payload) => {
      const { data, error } = await db.rpc("deposit_reminder_event", { p_event: name, p_data: payload });
      if (error) throw new Error("Deposit event unavailable");
      return data ?? {};
    }, (message, accepted, beforeProvider) => handleSend(req, db, message, accepted, beforeProvider));
    return new Response(null, { status: 204 });
  } catch {
    // The durable task was opened before pg_net. No retry on an unknown send.
    return new Response("Deposit review required", { status: 503 });
  }
});
