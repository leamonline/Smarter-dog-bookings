import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";

function setSupabase(value) {
  globalThis.__supabaseMockOutbound = value;
}

vi.mock("../../client", () => ({
  get supabase() {
    return globalThis.__supabaseMockOutbound;
  },
}));

const { useOutboundSender } = await import("./useOutboundSender");
const { dispatchSmsRetry } = await import("../../../components/views/inbox/workspace/smsRetryDispatch");

function makeStub({ invokeResult = { error: null } } = {}) {
  return {
    functions: {
      invoke: vi.fn(() => Promise.resolve(invokeResult)),
    },
  };
}

describe("useOutboundSender", () => {
  beforeEach(() => {
    setSupabase(undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sendOutboundSMS rejects missing recipient up front", async () => {
    setSupabase(makeStub());
    const refreshList = vi.fn();
    const { result } = renderHook(() => useOutboundSender({ refreshList }));

    let res;
    await act(async () => {
      res = await result.current.sendOutboundSMS({
        phoneE164: "",
        text: "hi",
      });
    });
    expect(res).toEqual({ ok: false, reason: "missing recipient or text" });
    expect(refreshList).not.toHaveBeenCalled();
  });

  it("sendOutboundSMS posts to sms-send and refreshes the list on success", async () => {
    const stub = makeStub();
    setSupabase(stub);
    const refreshList = vi.fn();
    const { result } = renderHook(() => useOutboundSender({ refreshList }));

    let res;
    await act(async () => {
      res = await result.current.sendOutboundSMS({
        humanId: "h1",
        phoneE164: "+447700900111",
        text: "Hi Sarah",
      });
    });

    expect(res).toEqual({ ok: true });
    expect(stub.functions.invoke).toHaveBeenCalledWith("sms-send", {
      body: {
        mode: "manual",
        to: "+447700900111",
        text: "Hi Sarah",
        human_id: "h1",
        request_id: expect.any(String),
      },
    });
    expect(refreshList).toHaveBeenCalledTimes(1);
  });

  it("sendOutboundSMS includes the SMS conversation when a retry names one", async () => {
    const stub = makeStub();
    setSupabase(stub);
    const { result } = renderHook(() => useOutboundSender({ refreshList: vi.fn() }));

    await act(async () => {
      await result.current.sendOutboundSMS({
        humanId: "h1",
        phoneE164: "+447700900111",
        text: "See you at 9",
        conversationId: "conv-sms",
      });
    });

    expect(stub.functions.invoke).toHaveBeenCalledWith("sms-send", {
      body: {
        mode: "manual",
        to: "+447700900111",
        text: "See you at 9",
        human_id: "h1",
        conversation_id: "conv-sms",
        request_id: expect.any(String),
      },
    });
  });

  it("posts a typed SMS-thread reply as sms-send manual mode on that conversation", async () => {
    const stub = makeStub();
    setSupabase(stub);
    const { result } = renderHook(() => useOutboundSender({ refreshList: vi.fn() }));

    await act(async () => {
      await dispatchSmsRetry(
        { phone_e164: "+447700900111", channel: "sms", human_id: "human-1" },
        "conv-sms",
        "See you at 9",
        result.current.sendOutboundSMS,
      );
    });

    expect(stub.functions.invoke).toHaveBeenCalledTimes(1);
    expect(stub.functions.invoke).toHaveBeenCalledWith("sms-send", {
      body: {
        mode: "manual",
        to: "+447700900111",
        text: "See you at 9",
        human_id: "human-1",
        conversation_id: "conv-sms",
        request_id: expect.any(String),
      },
    });
  });

  it("asks about a new message whose answer was lost when the same words are sent again from its chat", async () => {
    const lost = { data: null, error: { message: "Failed to send a request", context: new TypeError("Failed to fetch") } };
    const stub = makeStub({ invokeResult: lost });
    setSupabase(stub);
    const { result } = renderHook(() => useOutboundSender({ refreshList: vi.fn() }));
    const sent = () => stub.functions.invoke.mock.calls.map((call) => call[1].body.request_id);
    await act(async () => {
      await result.current.sendOutboundSMS({ humanId: "h1", phoneE164: "+44 7700 900144", text: "Ready at 3 " });
      await result.current.sendOutboundSMS({ humanId: null, phoneE164: "+447700900144", text: "Ready at 3", conversationId: "conv-sms", freshnessToken: "t2" });
      await result.current.sendOutboundSMS({ humanId: "h1", phoneE164: "+447700900145", text: "Ready at 3" });
      await result.current.sendOutboundSMS({ humanId: "h1", phoneE164: "+447700900144", text: "Ready at 4" });
    });
    expect(sent()[1]).toBe(sent()[0]);
    expect(new Set(sent()).size).toBe(3);
  });

  it("sendOutboundSMS surfaces the function error's structured detail", async () => {
    const error = {
      message: "Edge Function returned a non-2xx status code",
      context: {
        json: () => Promise.resolve({ error: "twilio_rate_limited", detail: "try later" }),
      },
    };
    setSupabase(makeStub({ invokeResult: { error } }));
    const refreshList = vi.fn();
    const { result } = renderHook(() => useOutboundSender({ refreshList }));

    let res;
    await act(async () => {
      res = await result.current.sendOutboundSMS({
        phoneE164: "+447700900111",
        text: "hi",
      });
    });
    expect(res).toEqual({
      ok: false,
      reason: "twilio_rate_limited: try later",
    });
    expect(refreshList).not.toHaveBeenCalled();
  });

  /** A database with one SMS thread for the number, and these open holds. */
  function composeStub({ invokeResult, threadId = "shared-thread", holds = [] } = {}) {
    const stub = makeStub({ invokeResult });
    const asked = {};
    const query = {
      select: () => query,
      eq: (column, value) => { asked[column] = value; return query; },
      maybeSingle: async () => ({ data: threadId ? { id: threadId } : null, error: null }),
    };
    stub.from = vi.fn(() => query);
    stub.rpc = vi.fn(async (name) => ({ data: name === "list_staff_reply_holds" ? holds : "fresh", error: null }));
    setSupabase(stub);
    return { stub, asked };
  }

  it("takes the token for the customer staff chose and the thread sms-send will use, together", async () => {
    const { stub, asked } = composeStub();
    const { result } = renderHook(() => useOutboundSender({ refreshList: vi.fn() }));
    await act(async () => {
      await result.current.sendOutboundSMS({ humanId: "h1", phoneE164: "07700 900111", text: "New message" });
    });
    expect(asked).toEqual({ channel: "sms", phone_e164: "+447700900111" });
    expect(stub.rpc).toHaveBeenCalledWith("get_staff_reply_token", { p_human_id: "h1", p_conversation_id: "shared-thread" });
    expect(stub.functions.invoke.mock.calls[0][1].body).toMatchObject({ human_id: "h1", freshness_token: "fresh" });
  });

  it("says which thread holds a first text whose answer was lost", async () => {
    composeStub({
      threadId: null,
      invokeResult: { data: null, error: { message: "Failed to fetch", context: new TypeError("Failed to fetch") } },
      holds: [{ attempt_id: "a1", conversation_id: "new-thread" }],
    });
    const list = [{ id: "new-thread" }];
    const { result } = renderHook(() => useOutboundSender({ refreshList: async () => list }));
    let res;
    await act(async () => {
      res = await result.current.sendOutboundSMS({ humanId: "h1", phoneE164: "07700 900111", text: "First text" });
    });
    expect(res).toMatchObject({ ok: false, outcome: "unknown", heldIn: "new-thread", conversations: list });
  });

  it("passes on the notice of a text that went with a warning", async () => {
    setSupabase(makeStub({ invokeResult: { data: { ok: true, warnings: ["message_not_recorded"] }, error: null } }));
    const { result } = renderHook(() => useOutboundSender({ refreshList: vi.fn() }));
    let res;
    await act(async () => { res = await result.current.sendOutboundSMS({ phoneE164: "+447700900111", text: "Hi", freshnessToken: "seen" }); });
    expect(res).toMatchObject({ ok: true, notice: expect.stringContaining("may not show") });
  });

  it("uses the token it is given for a reply in an open thread", async () => {
    const stub = makeStub();
    stub.rpc = vi.fn();
    setSupabase(stub);
    const { result } = renderHook(() => useOutboundSender({ refreshList: vi.fn() }));
    await act(async () => {
      await result.current.sendOutboundSMS({ humanId: "h1", phoneE164: "+447700900111", text: "In the thread", freshnessToken: "seen" });
    });
    expect(stub.rpc).not.toHaveBeenCalled();
    expect(stub.functions.invoke.mock.calls[0][1].body.freshness_token).toBe("seen");
  });

  it("sendOutboundTemplate rejects when template is missing", async () => {
    setSupabase(makeStub());
    const refreshList = vi.fn();
    const { result } = renderHook(() => useOutboundSender({ refreshList }));

    let res;
    await act(async () => {
      res = await result.current.sendOutboundTemplate({
        humanId: "h1",
        phoneE164: "+447700900111",
        template: null,
      });
    });
    expect(res).toEqual({
      ok: false,
      reason: "missing recipient or template",
    });
  });

  it("sendOutboundTemplate posts to whatsapp-send with template params and refreshes on success", async () => {
    const stub = makeStub();
    setSupabase(stub);
    const refreshList = vi.fn();
    const { result } = renderHook(() => useOutboundSender({ refreshList }));

    let res;
    await act(async () => {
      res = await result.current.sendOutboundTemplate({
        humanId: "h1",
        phoneE164: "+447700900111",
        template: {
          name: "booking_reminder",
          language: "en_GB",
          // Minimal shape buildTemplateParams accepts; the test
          // doesn't care about the exact param mapping.
          params: [],
        },
        paramValues: {},
      });
    });

    expect(res).toEqual({ ok: true });
    expect(stub.functions.invoke).toHaveBeenCalledWith(
      "whatsapp-send",
      expect.objectContaining({
        body: expect.objectContaining({
          mode: "template",
          to: "+447700900111",
          template_name: "booking_reminder",
          language: "en_GB",
          human_id: "h1",
        }),
      }),
    );
    expect(refreshList).toHaveBeenCalledTimes(1);
  });

  it("sendOutboundSMS refreshes a stale session and retries once after a 401", async () => {
    const invoke = vi
      .fn()
      .mockResolvedValueOnce({ data: null, error: { message: "non-2xx", context: { status: 401 } } })
      .mockResolvedValueOnce({ data: null, error: null });
    const refreshSession = vi.fn(() => Promise.resolve({ data: { session: {} }, error: null }));
    setSupabase({ functions: { invoke }, auth: { refreshSession } });
    const refreshList = vi.fn(() => Promise.resolve([]));
    const { result } = renderHook(() => useOutboundSender({ refreshList }));

    let res;
    await act(async () => {
      res = await result.current.sendOutboundSMS({ phoneE164: "+447700900111", text: "Hi" });
    });
    expect(refreshSession).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledTimes(2);
    expect(res.ok).toBe(true);
  });

  it("sendOutboundSMS asks staff to sign in again when the refresh also fails", async () => {
    const invoke = vi.fn(() =>
      Promise.resolve({ data: null, error: { message: "non-2xx", context: { status: 401 } } }),
    );
    const refreshSession = vi.fn(() => Promise.resolve({ data: { session: null }, error: { message: "revoked" } }));
    setSupabase({ functions: { invoke }, auth: { refreshSession } });
    const { result } = renderHook(() => useOutboundSender({ refreshList: vi.fn() }));

    let res;
    await act(async () => {
      res = await result.current.sendOutboundSMS({ phoneE164: "+447700900111", text: "Hi" });
    });
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(res).toEqual({ ok: false, reason: "Your login has expired. Please sign in again." });
  });
});
