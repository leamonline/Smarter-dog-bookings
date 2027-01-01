import { operationalChannelAvailable } from "../_shared/channelPolicy.ts";

export type Event = (name: string, data: Record<string, string>) => Promise<Record<string, unknown>>;
type Send = (
  body: { mode: "template"; human_id: string; to: string; text: string },
  accepted: (sid: string | null) => Promise<void>,
  beforeProvider: () => Promise<boolean>,
) => Promise<Response>;

// The webhook contains only a case ID. Never use a caller-supplied number,
// amount, deadline, provider ID or message. The DB rechecks on claim, after
// sms-send's number-wide STOP lookup, immediately before the provider call.
export async function dispatchReminder(
  id: string, configured: boolean, event: Event, send: Send,
): Promise<void> {
  const data = { case: id };
  const item = await event("preview", data);
  if (!item.phone) return; // Already claimed, changed, or otherwise held.
  const { phone, owner, date, slot, reference } = item;
  if (!configured || typeof phone !== "string" || typeof owner !== "string" ||
      typeof date !== "string" || typeof slot !== "string" || typeof reference !== "string" ||
      !operationalChannelAvailable({ phone }, "sms")) {
    await event("failed", data);
    return;
  }

  let attempted = false;
  let lostClaim = false;
  let accepted = false;
  try {
    const response = await send({
      mode: "template",
      human_id: owner,
      to: phone,
      text: `Smarter Dog: your deposit for ${date} at ${slot} (ref ${reference}) is overdue. ` +
        "Please pay within six hours of this reminder to keep your booking. " +
        "If already paid or payment is pending, please contact the salon. Do not pay twice.",
    }, async (sid) => {
      if (!attempted || !sid) return;
      const saved = await event("accepted", { ...data, sid });
      accepted = saved.state === "submitted";
    }, async () => {
      if (attempted || lostClaim) return false;
      attempted = (await event("claim", { ...data, phone })).claimed === true;
      lostClaim = !attempted;
      return attempted;
    });
    // A competing worker is responsible for its own result.
    if (lostClaim || accepted) return;
    if (!response.ok || !attempted) {
      await event("failed", data);
      return;
    }
  } catch {
    if (lostClaim || accepted) return;
  }
  // No retries after the provider boundary, even if persistence failed.
  await event("failed", data);
}

// Called only downstream of twilio-status's signature check. The sender's
// success, inbox status and notification_log are never proof of delivery.
export async function recordReminderReceipt(
  event: Event, sid: string, phone: string, outcome: string,
): Promise<void> {
  if (!phone || !sid) return;
  if (outcome === "delivered") await event("delivered", { sid, phone });
  if (outcome === "failed" || outcome === "undelivered") {
    await event("undelivered", { sid, phone });
  }
}
