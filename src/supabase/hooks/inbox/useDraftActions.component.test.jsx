import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";

function setSupabase(value) {
  globalThis.__supabaseMockDraft = value;
}

vi.mock("../../client", () => ({
  get supabase() {
    return globalThis.__supabaseMockDraft;
  },
}));

const { useDraftActions } = await import("./useDraftActions");

function makeStub({
  invokeResult = { data: { ok: true }, error: null },
  updateResult = { error: null },
} = {}) {
  const update = vi.fn(() => {
    const builder = {};
    builder.eq = vi.fn(() => builder);
    builder.then = (resolve) => Promise.resolve(updateResult).then(resolve);
    return builder;
  });
  return {
    functions: {
      invoke: vi.fn(() => Promise.resolve(invokeResult)),
    },
    from: vi.fn(() => ({ update })),
    _update: update,
  };
}

function setup({
  stub,
  draft = { id: "d-1" },
  selectedId = "c-1",
  ...rest
} = {}) {
  setSupabase(stub ?? makeStub());
  const setActionInFlight = vi.fn();
  const setDraft = vi.fn();
  const setConversations = vi.fn();
  const { result } = renderHook(() =>
    useDraftActions({
      draft,
      actionInFlight: false,
      selectedId,
      setActionInFlight,
      setDraft,
      setConversations,
      ...rest,
    }),
  );
  return { result, setDraft, setConversations };
}

describe("useDraftActions", () => {
  beforeEach(() => {
    setSupabase(undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("approveDraft posts whatsapp-send with draft mode and clears local draft on success", async () => {
    const stub = makeStub();
    const { result, setDraft, setConversations } = setup({ stub });

    let outcome;
    await act(async () => {
      outcome = await result.current.approveDraft({ editedText: "edited" });
    });
    expect(outcome.ok).toBe(true);
    expect(stub.functions.invoke).toHaveBeenCalledWith("whatsapp-send", {
      body: { mode: "draft", draft_id: "d-1", edited_text: "edited", request_id: expect.any(String) },
    });
    expect(setDraft.mock.calls[0][0]({ id: "d-1" })).toBeNull();
    expect(setConversations).toHaveBeenCalledTimes(1);
  });

  it("approveDraft skips edited_text when not provided", async () => {
    const stub = makeStub();
    const { result } = setup({ stub });

    await act(async () => {
      await result.current.approveDraft();
    });
    expect(stub.functions.invoke).toHaveBeenCalledWith("whatsapp-send", {
      body: { mode: "draft", draft_id: "d-1", request_id: expect.any(String) },
    });
  });

  it("approveDraft returns the error when whatsapp-send returns an error envelope", async () => {
    const stub = makeStub({
      invokeResult: { data: { error: "24h_window_expired" }, error: null },
    });
    const { result, setDraft } = setup({ stub });

    let outcome;
    await act(async () => {
      outcome = await result.current.approveDraft();
    });
    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toBe("24h_window_expired");
    expect(setDraft).not.toHaveBeenCalled();
  });

  it("rejectDraft writes state=rejected with the trimmed reason", async () => {
    const stub = makeStub();
    const { result, setDraft } = setup({ stub });

    let outcome;
    await act(async () => {
      outcome = await result.current.rejectDraft({ reason: "  too formal  " });
    });
    expect(outcome.ok).toBe(true);
    expect(stub._update).toHaveBeenCalledWith(
      expect.objectContaining({
        state: "rejected",
        rejected_reason: "too formal",
        decided_at: expect.any(String),
      }),
    );
    expect(setDraft.mock.calls[0][0]({ id: "d-1" })).toBeNull();
  });

  it("rejectDraft accepts null reason for self-explanatory rejects", async () => {
    const stub = makeStub();
    const { result } = setup({ stub });

    await act(async () => {
      await result.current.rejectDraft();
    });
    expect(stub._update).toHaveBeenCalledWith(
      expect.objectContaining({ rejected_reason: null }),
    );
  });

  it("sendManualReply trims whitespace and rejects empty messages without hitting Supabase", async () => {
    const stub = makeStub();
    const { result } = setup({ stub });

    let outcome;
    await act(async () => {
      outcome = await result.current.sendManualReply({ text: "   " });
    });
    expect(outcome).toEqual({ ok: false, reason: "empty message" });
    expect(stub.functions.invoke).not.toHaveBeenCalled();
  });

  it("sendManualReply posts whatsapp-send with mode=manual and trimmed text", async () => {
    const stub = makeStub();
    const { result } = setup({ stub });

    let outcome;
    await act(async () => {
      outcome = await result.current.sendManualReply({ text: "  hello there  " });
    });
    expect(outcome.ok).toBe(true);
    expect(stub.functions.invoke).toHaveBeenCalledWith("whatsapp-send", {
      body: { mode: "manual", conversation_id: "c-1", text: "hello there", request_id: expect.any(String) },
    });
  });

  it("sendManualReply no-ops when there's no selectedId", async () => {
    const stub = makeStub();
    const { result } = setup({ stub, selectedId: null });

    let outcome;
    await act(async () => {
      outcome = await result.current.sendManualReply({ text: "hi" });
    });
    expect(outcome.ok).toBe(false);
    expect(stub.functions.invoke).not.toHaveBeenCalled();
  });
  // whatsapp-send answers an opted-out customer with a 409 and a JSON body;
  // supabase-js wraps that in a FunctionsHttpError whose message is generic,
  // so the reason must be read from the response (#1016 review).
  const optOutError = () => ({
    message: "Edge Function returned a non-2xx status code",
    context: {
      json: () => Promise.resolve({
        error: "This customer has opted out of WhatsApp messages",
        reason: "whatsapp_opted_out",
      }),
    },
  });

  it("approveDraft surfaces the function's own reason for a non-2xx, not the generic message", async () => {
    const stub = makeStub({ invokeResult: { data: null, error: optOutError() } });
    const { result, setDraft } = setup({ stub });
    let outcome;
    await act(async () => {
      outcome = await result.current.approveDraft();
    });
    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toContain("opted out of WhatsApp messages");
    expect(outcome.reason).not.toContain("non-2xx");
    expect(setDraft).not.toHaveBeenCalled();
  });

  it("sendManualReply surfaces the function's own reason for a non-2xx", async () => {
    const stub = makeStub({ invokeResult: { data: null, error: optOutError() } });
    const { result } = setup({ stub });
    let outcome;
    await act(async () => {
      outcome = await result.current.sendManualReply({ text: "hello" });
    });
    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toContain("opted out of WhatsApp messages");
  });

  it("says the reply may have gone when the call never got a response", async () => {
    const stub = makeStub({ invokeResult: { data: null, error: { message: "Failed to send a request" } } });
    const { result } = setup({ stub });
    let outcome;
    await act(async () => {
      outcome = await result.current.approveDraft();
    });
    expect(outcome).toMatchObject({ ok: false, outcome: "unknown", reason: expect.stringContaining("may or may not have been sent") });
  });

  it("sends the screen's token, and reloads the thread before the buttons unlock", async () => {
    const stub = makeStub();
    const order = [];
    const { result } = setup({
      stub,
      replyToken: "seen-1",
      afterReply: async (answer) => { order.push(answer.ok ? "reloaded" : "failed"); },
    });
    await act(async () => { await result.current.sendManualReply({ text: "With a token" }); });
    expect(stub.functions.invoke.mock.calls[0][1].body).toMatchObject({ freshness_token: "seen-1" });
    expect(order).toEqual(["reloaded"]);
  });

  it("keeps a held draft, so it can be approved later", async () => {
    const stub = makeStub({ invokeResult: { data: null, error: {
      message: "non-2xx",
      context: { status: 409, json: async () => ({ ok: false, outcome: "not_sent", code: "reply_held", error: "An earlier reply is unclear." }) },
    } } });
    const { result, setDraft } = setup({ stub });
    let outcome;
    await act(async () => { outcome = await result.current.approveDraft(); });
    expect(outcome).toMatchObject({ ok: false, code: "reply_held", reason: "An earlier reply is unclear." });
    expect(setDraft).not.toHaveBeenCalled();
  });

  it("passes on the notice of a reply that went with a warning", async () => {
    const { result } = setup({ stub: makeStub({ invokeResult: { data: { ok: true, warnings: ["hold_not_released"] }, error: null } }) });
    let res;
    await act(async () => { res = await result.current.sendManualReply({ text: "Went with a warning" }); });
    expect(res).toMatchObject({ ok: true, notice: expect.stringContaining("still held") });
  });

  it("an approval that finishes after staff move on leaves the next customer's draft alone", async () => {
    const { result, setDraft, setConversations } = setup();
    await act(async () => { await result.current.approveDraft(); });
    const next = { id: "d-2" };
    expect(setDraft.mock.calls[0][0](next)).toBe(next);
    expect(setDraft.mock.calls[0][0]({ id: "d-1" })).toBeNull();
    const rows = [{ id: "c-1", has_pending_draft: true }, { id: "c-2", has_pending_draft: true }];
    expect(setConversations.mock.calls[0][0](rows).map((row) => row.has_pending_draft)).toEqual([false, true]);
  });

  it("a slow Reject clears only the draft it was for", async () => {
    const { result, setDraft, setConversations } = setup({ selectedId: "c-1" });
    await act(async () => { await result.current.rejectDraft(); });
    const clear = setDraft.mock.calls[0][0];
    expect(clear({ id: "d-1" })).toBeNull();
    expect(clear({ id: "d-2" })).toEqual({ id: "d-2" });
    const rows = setConversations.mock.calls[0][0]([{ id: "c-1", has_pending_draft: true }, { id: "c-2", has_pending_draft: true }]);
    expect(rows.map((c) => c.has_pending_draft)).toEqual([false, true]);
  });
});
