import { describe, expect, it } from "vitest";
import { followUpTodoText } from "../../../supabase/functions/_shared/staffFollowUp.ts";
import { isUncertainDeliveryLogMessage, unknownOutcomeLogMessage } from "../../../supabase/functions/_shared/sendOutcome.ts";
import { TWILIO_WHATSAPP_UNCONFIRMED } from "../../../supabase/functions/_shared/twilioDelivery.ts";
import { deliveryIsUncertain } from "../../supabase/hooks/useDeliveryFailures";

describe("uncertain delivery", () => {
  it.each([
    unknownOutcomeLogMessage(),
    TWILIO_WHATSAPP_UNCONFIRMED,
    "reaped: stuck pending >10min (send interrupted before finalise)",
  ])("is not called a failure: %s", (note) => {
    expect(isUncertainDeliveryLogMessage(note)).toBe(true);
    expect(deliveryIsUncertain(note)).toBe(true);
  });

  it.each([null, undefined, "", "Delivery failed — check provider logs", "WhatsApp could not deliver this message."])(
    "leaves a definite failure alone: %s",
    (note) => expect(isUncertainDeliveryLogMessage(note)).toBe(false),
  );

  it("tells staff we don't know, and that no text went", () => {
    const text = followUpTodoText("Jo Example", "whatsapp_unconfirmed", "none", "reminder for 2027-01-04", "log-1");
    expect(text).toBe(
      "Delivery not confirmed: Jo Example's reminder for 2027-01-04 may not have arrived on WhatsApp. " +
        "We haven't texted them, in case it did. Check the chat, and ring them if it's still not showing as delivered. (Ref log-1)",
    );
  });
});
