import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useInboxActionHandlers } from "./useInboxActionHandlers";

function inboxStub(sendManualReply = vi.fn(async () => ({ ok: true }))) {
  return {
    approveDraft: vi.fn(),
    rejectDraft: vi.fn(),
    sendManualReply,
    applyBookingAction: vi.fn(),
    rejectBookingAction: vi.fn(),
    resolveConversation: vi.fn(),
    reopenConversation: vi.fn(),
    bulkResolveConversations: vi.fn(),
    bulkReopenConversations: vi.fn(),
    generateReplyForConversation: vi.fn(),
    updateNotesFromConversation: vi.fn(),
  };
}

function setup({ sendManualReply, sendSms, selectedConversation = { last_inbound_at: new Date().toISOString() } } = {}) {
  const manual = sendManualReply ?? vi.fn(async () => ({ ok: true }));
  const sms = sendSms ?? vi.fn(async () => ({ ok: true }));
  const toast = { show: vi.fn() };
  const hook = renderHook(() => useInboxActionHandlers({
    inbox: inboxStub(manual),
    selectedId: "conv-sms",
    selectedConversation,
    toast,
    clearDraft: vi.fn(),
    sendSms: sms,
  }));
  return { ...hook, manual, sms, toast };
}

describe("retryMessage channel", () => {
  it("sends a failed SMS again by SMS, not through the WhatsApp reply", async () => {
    const { result, manual, sms, toast } = setup();

    let outcome;
    await act(async () => {
      outcome = await result.current.retryMessage({
        channel: "sms",
        content: "  See you at 9  ",
      });
    });

    expect(outcome).toEqual({ ok: true });
    expect(sms).toHaveBeenCalledTimes(1);
    expect(sms).toHaveBeenCalledWith({ text: "See you at 9" });
    expect(manual).not.toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledWith("SMS sent", "success");
  });

  it("texts the rendered SMS template body and leaves the marker out", async () => {
    const { result, manual, sms } = setup();

    await act(async () => {
      await result.current.retryMessage({
        channel: "sms",
        content: "[template:booking_confirmed_v1] Hi Cooper, your Full Groom is confirmed.",
      });
    });

    expect(sms).toHaveBeenCalledWith({
      text: "Hi Cooper, your Full Groom is confirmed.",
    });
    expect(manual).not.toHaveBeenCalled();
  });

  it("does not send when a failed SMS has no text to repeat", async () => {
    const { result, manual, sms, toast } = setup();

    let outcome;
    await act(async () => {
      outcome = await result.current.retryMessage({
        channel: "sms",
        content: "[template:booking_confirmed_v1]",
      });
    });

    expect(outcome?.ok).toBe(false);
    expect(sms).not.toHaveBeenCalled();
    expect(manual).not.toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledWith(expect.any(String), "error");
  });

  it("refuses an SMS retry when no SMS sender is wired, and does not use WhatsApp", async () => {
    const manual = vi.fn(async () => ({ ok: true }));
    const toast = { show: vi.fn() };
    const { result } = renderHook(() => useInboxActionHandlers({
      inbox: inboxStub(manual),
      selectedId: "conv-sms",
      toast,
      clearDraft: vi.fn(),
    }));

    let outcome;
    await act(async () => {
      outcome = await result.current.retryMessage({ channel: "sms", content: "See you at 9" });
    });

    expect(outcome).toEqual({ ok: false, reason: "SMS retry is unavailable." });
    expect(manual).not.toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledWith("SMS retry is unavailable.", "error");
  });

  it("keeps a WhatsApp retry on the WhatsApp reply, including when SMS send is available", async () => {
    const { result, manual, sms } = setup();

    await act(async () => {
      await result.current.retryMessage({
        channel: "whatsapp",
        content: "See you at 9",
      });
    });

    expect(manual).toHaveBeenCalledWith({ text: "See you at 9" });
    expect(sms).not.toHaveBeenCalled();
  });

  it("does not send a second SMS while the first retry is still in progress", async () => {
    let release;
    const sms = vi.fn(() => new Promise((resolve) => {
      release = resolve;
    }));
    const setActionInFlight = vi.fn();
    const { result } = renderHook(() => useInboxActionHandlers({
      inbox: inboxStub(),
      selectedId: "conv-sms",
      toast: { show: vi.fn() },
      clearDraft: vi.fn(),
      sendSms: sms,
      setActionInFlight,
    }));

    let first;
    act(() => {
      first = result.current.retryMessage({ channel: "sms", content: "See you at 9" });
    });

    let second;
    await act(async () => {
      second = await result.current.retryMessage({ channel: "sms", content: "See you at 9" });
    });

    expect(sms).toHaveBeenCalledTimes(1);
    expect(second).toEqual({ ok: false, reason: "no conversation selected or action in flight" });
    expect(setActionInFlight).toHaveBeenCalledWith(true);

    await act(async () => {
      release({ ok: true });
      await first;
    });
    expect(setActionInFlight).toHaveBeenCalledWith(false);
  });

  it("keeps a message with no stored channel on the existing WhatsApp reply", async () => {
    const { result, manual, sms } = setup();

    await act(async () => {
      await result.current.retryMessage({ content: "See you at 9" });
    });

    expect(manual).toHaveBeenCalledWith({ text: "See you at 9" });
    expect(sms).not.toHaveBeenCalled();
  });
});

describe("typed SMS reply", () => {
  it("sends the trimmed text through the SMS sender and clears that draft", async () => {
    const clearDraft = vi.fn();
    const manual = vi.fn(async () => ({ ok: true }));
    const sms = vi.fn(async () => ({ ok: true }));
    const toast = { show: vi.fn() };
    const { result } = renderHook(() => useInboxActionHandlers({
      inbox: inboxStub(manual),
      selectedId: "conv-sms",
      toast,
      clearDraft,
      sendSms: sms,
    }));

    let outcome;
    await act(async () => {
      outcome = await result.current.sendSmsDraft({ text: "  See you at 9  " });
    });

    expect(outcome).toEqual({ ok: true });
    expect(sms).toHaveBeenCalledTimes(1);
    expect(sms).toHaveBeenCalledWith({ text: "See you at 9" });
    expect(manual).not.toHaveBeenCalled();
    expect(clearDraft).toHaveBeenCalledWith("conv-sms");
    expect(toast.show).toHaveBeenCalledWith("SMS sent", "success");
  });

  it("uses the chosen SMS thread for a new reply, not for retries", async () => {
    const original = vi.fn(async () => ({ ok: true }));
    const explicit = vi.fn(async () => ({ ok: true }));
    const { result } = renderHook(() => useInboxActionHandlers({
      inbox: inboxStub(),
      selectedId: "wa-thread",
      toast: { show: vi.fn() },
      clearDraft: vi.fn(),
      sendSms: original,
      sendSmsReply: explicit,
    }));
    await act(async () => {
      await result.current.sendSmsDraft({ text: "New SMS" });
      await result.current.retryMessage({ channel: "sms", content: "Retry old SMS" });
    });
    expect(explicit).toHaveBeenCalledExactlyOnceWith({ text: "New SMS" });
    expect(original).toHaveBeenCalledExactlyOnceWith({ text: "Retry old SMS" });
  });

  it("does not send a second SMS reply while the first is still in progress", async () => {
    let release;
    const sms = vi.fn(() => new Promise((resolve) => {
      release = resolve;
    }));
    const setActionInFlight = vi.fn();
    const toast = { show: vi.fn() };
    const { result } = renderHook(() => useInboxActionHandlers({
      inbox: inboxStub(),
      selectedId: "conv-sms",
      toast,
      clearDraft: vi.fn(),
      sendSms: sms,
      setActionInFlight,
    }));

    let first;
    act(() => {
      first = result.current.sendSmsDraft({ text: "See you at 9" });
    });

    let second;
    await act(async () => {
      second = await result.current.sendSmsDraft({ text: "See you at 9" });
    });

    expect(sms).toHaveBeenCalledTimes(1);
    expect(second).toEqual({ ok: true });
    expect(setActionInFlight).toHaveBeenCalledWith(true);
    expect(toast.show).not.toHaveBeenCalled();

    let retry;
    await act(async () => {
      retry = await result.current.retryMessage({ channel: "sms", content: "See you at 9" });
    });
    expect(sms).toHaveBeenCalledTimes(1);
    expect(retry).toEqual({ ok: false, reason: "no conversation selected or action in flight" });

    await act(async () => {
      release({ ok: true });
      await first;
    });
    expect(setActionInFlight).toHaveBeenCalledWith(false);
    expect(toast.show).toHaveBeenCalledTimes(1);
    expect(toast.show).toHaveBeenCalledWith("SMS sent", "success");
  });

  it("refuses a typed SMS reply while another inbox action is in flight", async () => {
    const sms = vi.fn(async () => ({ ok: true }));
    const { result } = renderHook(() => useInboxActionHandlers({
      inbox: inboxStub(),
      selectedId: "conv-sms",
      toast: { show: vi.fn() },
      clearDraft: vi.fn(),
      sendSms: sms,
      actionInFlight: true,
    }));

    let outcome;
    await act(async () => {
      outcome = await result.current.sendSmsDraft({ text: "See you at 9" });
    });

    expect(outcome).toEqual({ ok: false, reason: "no conversation selected or action in flight" });
    expect(sms).not.toHaveBeenCalled();
  });

  it("keeps a WhatsApp compose send on the WhatsApp reply", async () => {
    const { result, manual, sms } = setup();

    await act(async () => {
      await result.current.sendDraft({ text: "See you at 9" });
    });

    expect(manual).toHaveBeenCalledWith({ text: "See you at 9" });
    expect(sms).not.toHaveBeenCalled();
  });
});

it("checks the reply window again when a WhatsApp retry is confirmed", async () => {
  const { result, manual } = setup({ selectedConversation: { last_inbound_at: "2026-01-01T00:00:00Z" } });
  await act(async () => {
    expect(await result.current.retryMessage({ channel: "whatsapp", content: "Hi" })).toEqual({ ok: false });
  });
  expect(manual).not.toHaveBeenCalled();
});

it.each(["sendDraft", "sendSmsDraft"])("%s: a reply that went with a warning clears the box and shows a separate notice", async (action) => {
  const went = vi.fn(async () => ({ ok: true, notice: "That reply was sent, but it may not show in the chat." }));
  const toast = { show: vi.fn() };
  const clearDraft = vi.fn();
  const { result } = renderHook(() => useInboxActionHandlers({
    inbox: inboxStub(went), selectedId: "c1", toast, clearDraft, sendSms: went,
  }));
  await act(async () => { await result.current[action]({ text: "Hello" }); });
  expect(clearDraft).toHaveBeenCalledWith("c1");
  expect(toast.show.mock.calls.map((call) => call[1])).toEqual(["success", "info"]);
  expect(went).toHaveBeenCalledTimes(1);
});
