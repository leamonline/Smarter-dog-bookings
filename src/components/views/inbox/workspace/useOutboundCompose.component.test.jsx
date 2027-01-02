import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useOutboundCompose } from "./useOutboundCompose";

async function sendFrom(answer) {
  const toast = { show: vi.fn() };
  const selectConversation = vi.fn();
  const { result } = renderHook(() => useOutboundCompose({
    conversations: [], selectConversation, toast, sendOutboundTemplate: vi.fn(), sendOutboundSMS: async () => answer,
  }));
  act(() => result.current.openCompose("h1"));
  await act(async () => { await result.current.handleComposeSMSSent({ phoneE164: "07700 900111" }); });
  return { toast, selectConversation, open: result.current.composeOpen };
}

describe("a new text from the composer", () => {
  it("that may have gone takes staff to the thread that holds it", async () => {
    const { toast, selectConversation, open } = await sendFrom({
      ok: false, outcome: "unknown", reason: "It may have gone.", heldIn: "c1", conversations: [{ id: "c1", channel: "sms" }],
    });
    expect(selectConversation).toHaveBeenCalledWith("c1");
    expect(toast.show).toHaveBeenCalledWith("It may have gone.", "error");
    expect(open).toBe(false);
  });

  it("that did not go keeps the composer and its words", async () => {
    const { selectConversation, open } = await sendFrom({ ok: false, outcome: "not_sent", code: "reply_held", reason: "Held." });
    expect(selectConversation).not.toHaveBeenCalled();
    expect(open).toBe(true);
  });

  it("that went with a warning says so separately from the success", async () => {
    const { toast } = await sendFrom({ ok: true, notice: "It may not show in the chat.", conversations: [] });
    expect(toast.show.mock.calls.map((call) => call.slice(0, 2))).toEqual([
      ["SMS sent. The thread will appear in the inbox shortly.", "success"], ["It may not show in the chat.", "info"],
    ]);
  });

  it.each([
    ["unclear", { ok: false, outcome: "unknown", reason: "It may have gone.", heldIn: "c1", conversations: [{ id: "c1", channel: "sms" }] }],
    ["sent", { ok: true, conversations: [{ id: "c1", channel: "sms", phone_e164: "07700 900111" }] }],
  ])("a slow %s answer for one customer leaves the composer since opened for another alone", async (_, answer) => {
    let finish;
    const toast = { show: vi.fn() };
    const selectConversation = vi.fn();
    const { result } = renderHook(() => useOutboundCompose({
      conversations: [], selectConversation, toast, sendOutboundTemplate: vi.fn(),
      sendOutboundSMS: () => new Promise((resolve) => { finish = resolve; }),
    }));
    act(() => result.current.openCompose("h1"));
    let sending;
    act(() => { sending = result.current.handleComposeSMSSent({ phoneE164: "07700 900111" }); });
    act(() => result.current.closeCompose());
    act(() => result.current.openCompose("h2"));
    await act(async () => { finish(answer); await sending; });
    expect([result.current.composeOpen, result.current.composeInitialHumanId]).toEqual([true, "h2"]);
    expect(selectConversation).not.toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledWith(expect.stringContaining("07700 900111"), expect.anything());
  });
});
