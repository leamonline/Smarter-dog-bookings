import { describe, expect, it } from "vitest";
import { describeSendFailure } from "./describeSendFailure";

const now = Date.parse("2026-12-09T12:00:00Z");
const open = { last_inbound_at: "2026-12-09T11:00:00Z" };

describe("WhatsApp send failure", () => {
  it("routes a re-engagement failure to templates even with a recent inbound", () => {
    const raw = '[{"code":131047,"message":"Provider details"}]';
    expect(describeSendFailure({ error_message: raw }, open, now)).toEqual({
      headline: "WhatsApp didn't deliver this",
      detail: "You can only send a free message within 24 hours of the customer's last message.",
      action: "template",
      rawDetail: raw,
    });
  });

  it.each(['[{"code":99999}]', "{ malformed", "Provider text"])("handles generic diagnostics safely: %s", (raw) => {
    expect(describeSendFailure({ error_message: raw }, open, now)).toEqual({
      headline: "WhatsApp didn't deliver this message.",
      detail: null,
      action: "retry",
      rawDetail: raw,
    });
  });

  it("routes any failure outside the window to templates and gives STOP priority", () => {
    const elapsed = { last_inbound_at: "2026-12-08T12:00:00Z" };
    expect(describeSendFailure({}, elapsed, now).action).toBe("template");
    expect(describeSendFailure({}, { ...elapsed, whatsapp_opted_out_at: "2026-12-09T09:00:00Z" }, now).action).toBe("none");
  });

  it("gives STOP priority over a re-engagement failure inside the window", () => {
    const raw = '[{"code":131047}]';
    const stopped = { ...open, whatsapp_opted_out_at: "2026-12-09T09:00:00Z" };
    expect(describeSendFailure({ error_message: raw }, stopped, now)).toMatchObject({
      headline: "WhatsApp didn't deliver this",
      action: "none",
      rawDetail: raw,
    });
  });

  it.each(["null", "[null, 131047]", '{"code":131047}', '[{"code":"131047"}]', ""])(
    "treats JSON that is not a list of coded errors as a generic failure: %s",
    (raw) => {
      expect(describeSendFailure({ error_message: raw }, open, now)).toMatchObject({
        headline: "WhatsApp didn't deliver this message.",
        action: "retry",
      });
    },
  );

  it("does not resend stored template markers as free text", () => {
    expect(describeSendFailure({ content: "[template:hello] Hello" }, open, now).action).toBe("template");
  });
});
