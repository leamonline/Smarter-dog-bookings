import { describe, expect, it, vi } from "vitest";
import { dispatchSmsRetry } from "./smsRetryDispatch";

const phone = "+447700900111";

describe("dispatchSmsRetry", () => {
  it("requires a phone and passes conversation_id only when the open thread is SMS", async () => {
    const send = vi.fn(async () => ({ ok: true }));

    const missing = await dispatchSmsRetry(
      { channel: "sms", human_id: "h1" },
      "conv-sms",
      "See you at 9",
      send,
    );
    expect(missing).toEqual({ ok: false, reason: "missing recipient or text" });
    expect(send).not.toHaveBeenCalled();

    await dispatchSmsRetry(
      { phone_e164: "   ", channel: "sms", human_id: "h1" },
      "conv-sms",
      "See you at 9",
      send,
    );
    expect(send).not.toHaveBeenCalled();

    await dispatchSmsRetry(
      { phone_e164: phone, channel: "whatsapp", human_id: "h1" },
      "conv-wa",
      "See you at 9",
      send,
    );
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({
      phoneE164: phone,
      humanId: "h1",
      text: "See you at 9",
      conversationId: null,
    });

    await dispatchSmsRetry(
      { phone_e164: phone, channel: "sms", human_id: "h1" },
      "conv-sms",
      "See you at 9",
      send,
    );
    expect(send).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenLastCalledWith({
      phoneE164: phone,
      humanId: "h1",
      text: "See you at 9",
      conversationId: "conv-sms",
    });
  });
});
