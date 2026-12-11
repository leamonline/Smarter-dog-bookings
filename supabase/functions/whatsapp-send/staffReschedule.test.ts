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
