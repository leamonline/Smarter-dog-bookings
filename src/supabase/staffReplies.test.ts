import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fetchReplyToken, fetchStaffReplyHolds, NO_ANSWER, replyNeedsReload, sendReplyInApp, sendReplyThroughFunction,
} from "./staffReplies";

const httpError = (status: number, body: unknown) => ({
  data: null,
  error: { message: "non-2xx", context: { status, json: async () => body } },
});
const lost = { data: null, error: { message: "Failed to send a request to the Edge Function", context: new TypeError("Failed to fetch") } };
const ok = { data: { ok: true }, error: null };

let nextText = 0;
/** Kept IDs live for the page, so every test uses its own words. */
const words = () => `reply ${++nextText}`;

function sender(...answers: unknown[]) {
  const invoke = vi.fn();
  for (const answer of answers) invoke.mockResolvedValueOnce(answer);
  const client = { functions: { invoke }, auth: {} } as never;
  const text = words();
  return {
    send: (body = text, token: string | null = "seen") =>
      sendReplyThroughFunction(client, "whatsapp-send", { mode: "manual", conversation_id: "c1", text: body }, { freshnessToken: token, fallback: "Send failed" }),
    ids: () => invoke.mock.calls.map((call) => call[1].body.request_id as string),
    invoke,
  };
}

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T10:00:00Z") }); });
afterEach(() => { vi.useRealTimers(); });

describe("request IDs", () => {
  it("asks about the same reply again after a lost answer, and starts afresh once it is settled", async () => {
    const { send, ids } = sender(lost, ok, ok);
    expect(await send()).toMatchObject({ ok: false, outcome: "unknown", reason: NO_ANSWER });
    expect((await send()).ok).toBe(true);
    await send();
    const [first, second, third] = ids();
    expect(second).toBe(first);
    expect(third).not.toBe(first);
  });

  it("gives different words their own ID", async () => {
    const { send, ids } = sender(lost, ok);
    await send();
    await send(words());
    expect(ids()[1]).not.toBe(ids()[0]);
  });

  it("starts afresh once the server says this reply is finished with", async () => {
    const { send, ids } = sender(
      httpError(502, { outcome: "not_sent", code: "provider_rejected", error: "Refused.", closed: true }),
      httpError(409, { outcome: "unknown", code: "reply_already_handled", error: "The owner carried on without knowing.", closed: true }),
      ok,
    );
    await send(); await send(); await send();
    expect(new Set(ids()).size).toBe(3);
  });

  // The first went, its hold closed, and only the answer was lost.
  it.each([
    ["reply_hold_check_failed", 503], ["reply_held", 409], ["conversation_changed", 409], ["opt_out_check_failed", 503],
  ])("a later 'not sent' (%s) is about that press only, so the first reply is still asked about", async (code, status) => {
    const { send, ids } = sender(
      lost,
      httpError(status, { outcome: "not_sent", code, error: "Nothing was sent." }),
      { data: { ok: true, code: "reply_already_handled" }, error: null },
    );
    await send(); await send();
    expect(await send()).toMatchObject({ ok: true, code: "reply_already_handled" });
    expect(new Set(ids()).size).toBe(1);
  });

  it("keeps asking about the first reply until its outcome is known, so a late receipt cannot lead to a second", async () => {
    const { send, ids } = sender(
      lost,
      httpError(409, { outcome: "unknown", code: "reply_already_handled", error: "Tried already." }),
      { data: { ok: true, code: "reply_already_handled" }, error: null },
    );
    await send(); await send();
    expect(await send()).toMatchObject({ ok: true, code: "reply_already_handled" });
    expect(new Set(ids()).size).toBe(1);
  });

  it("waiting does not turn a lost reply into a second one: staff are told, then the same words are a new message", async () => {
    const { send, ids } = sender(lost, { data: { ok: true, code: "reply_already_handled" }, error: null }, ok);
    await send();
    vi.setSystemTime(new Date("2027-01-02T10:00:00Z"));
    expect(await send()).toMatchObject({ ok: true, code: "reply_already_handled" });
    await send();
    expect(ids()[1]).toBe(ids()[0]);
    expect(ids()[2]).not.toBe(ids()[0]);
  });
});

describe("an answer that comes late", () => {
  const mismatch = httpError(409, { outcome: "not_sent", code: "request_mismatch", error: "Mismatch." });
  const late = () => {
    let answer: (value: unknown) => void = () => {};
    return { promise: new Promise((resolve) => { answer = resolve; }), answer: (value: unknown) => answer(value) };
  };

  it("settles only its own reply, not a newer one with the same words that is still unclear", async () => {
    const old = late();
    const { send, ids } = sender(old.promise, mismatch, lost, { data: { ok: true, code: "reply_already_handled" }, error: null }, ok);
    const first = send();
    await send(); // the first ID is finished with
    await send(); // a second ID, whose answer is lost
    old.answer(ok);
    await first;
    await send(); // must ask about the second
    await send(); // and only now is it a new message
    const [one, two, three, four, five] = ids();
    expect(two).toBe(one);
    expect(three).not.toBe(one);
    expect(four).toBe(three);
    expect(five).not.toBe(three);
  });

  it("is the same in the app", async () => {
    const old = late();
    const rpc = vi.fn()
      .mockReturnValueOnce(old.promise)
      .mockResolvedValueOnce({ data: { state: "request_mismatch" }, error: null })
      .mockResolvedValueOnce({ data: null, error: { code: "", message: "TypeError: Failed to fetch" } })
      .mockResolvedValue({ data: { state: "handled", closed_as: "sent" }, error: null });
    const text = words();
    const send = () => sendReplyInApp({ rpc }, { humanId: "h1", text, freshnessToken: "seen", describeError: (m) => m });
    const first = send();
    await send(); await send();
    old.answer({ data: { state: "stored" }, error: null });
    await first;
    await send();
    const sent = rpc.mock.calls.map((call) => call[1].p_request_id);
    expect(sent[3]).toBe(sent[2]);
  });
});

describe("answers", () => {
  it("leaves the token out when there is none", async () => {
    const { send, invoke } = sender(ok);
    await send(undefined, null);
    expect(invoke.mock.calls[0][1].body).not.toHaveProperty("freshness_token");
  });

  it("says what changed in its own words and asks for a reload", async () => {
    const { send } = sender(httpError(409, { outcome: "not_sent", code: "conversation_changed", error: "Reload it." }));
    const result = await send();
    expect(result).toMatchObject({ ok: false, code: "conversation_changed", reason: expect.stringContaining("nothing was sent") });
    expect(replyNeedsReload(result)).toBe(true);
  });

  it("treats a server error that says nothing as a reply that may have gone", async () => {
    const gateway = { data: null, error: { message: "non-2xx", context: { status: 504, json: async () => { throw new Error("html"); } } } };
    expect(await sender(gateway).send()).toMatchObject({ ok: false, outcome: "unknown", reason: NO_ANSWER });
  });

  it("keeps the sender's own reason for other refusals, without a reload", async () => {
    const result = await sender(httpError(409, { outcome: "not_sent", code: "window_closed", error: "The window has closed." })).send();
    expect(result).toMatchObject({ ok: false, reason: "The window has closed." });
    expect(replyNeedsReload(result)).toBe(false);
  });

  it("passes on that a repeated reply had already gone", async () => {
    expect(await sender({ data: { ok: true, code: "reply_already_handled" }, error: null }).send())
      .toMatchObject({ ok: true, code: "reply_already_handled" });
  });
});

describe("a reply that went with a warning", () => {
  const went = (...warnings: string[]) => sender({ data: { ok: true, warnings }, error: null }).send();

  it.each([
    ["message_not_recorded", /may not show/],
    ["conversation_unavailable", /may not show/],
    ["hold_not_released", /still held/],
    ["delivery_not_recorded", /may not have arrived/],
    ["human_phone_mismatch", /different number/],
    ["conversation_phone_mismatch", /different number/],
    ["draft_supersede_failed", /older suggested replies/],
  ])("%s is still sent, with a notice that says not to send it again", async (warning, says) => {
    const result = await went(warning);
    expect(result).toMatchObject({ ok: true, notice: expect.stringMatching(says) });
    expect((result as { notice: string }).notice).toMatch(/Don’t send it again/);
  });

  it("says both when both happen, and nothing for a warning staff can do nothing about", async () => {
    const both = await went("hold_not_released", "message_not_recorded") as { notice: string };
    expect(both.notice).toMatch(/may not show/);
    expect(both.notice).toMatch(/still held/);
    expect(await went("conversation_not_updated", "conversation_human_conflict")).not.toHaveProperty("notice");
  });

  it("does not pass off a chat linked to someone else as a shared number when the number cannot be compared", async () => {
    for (const unproven of ["human_phone_invalid", "human_not_found"]) {
      expect(await went(unproven, "conversation_human_conflict")).toMatchObject({ notice: expect.stringMatching(/someone else/) });
    }
    expect(await went("human_phone_invalid")).not.toHaveProperty("notice");
  });
});

describe("in the app", () => {
  const send = (rpc: unknown, freshnessToken: string | null = "seen", text = words()) =>
    sendReplyInApp({ rpc }, { humanId: "h1", text, freshnessToken, describeError: (message) => `plain: ${message}` });

  it("stores the reply with its own ID when it has a token", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { state: "stored" }, error: null });
    expect(await send(rpc, "seen", "Hello Bo")).toEqual({ ok: true });
    expect(rpc).toHaveBeenCalledWith("send_staff_app_reply", {
      p_request_id: expect.any(String), p_token: "seen", p_human_id: "h1", p_body: "Hello Bo",
    });
  });

  it("sends nothing without a token, and asks for a reload", async () => {
    const rpc = vi.fn();
    const result = await send(rpc, null);
    expect(result).toMatchObject({ ok: false, code: "app_out_of_date", outcome: "not_sent" });
    expect(replyNeedsReload(result)).toBe(true);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("keeps the ID of a lost reply when the next token cannot be had", async () => {
    const rpc = vi.fn()
      .mockResolvedValueOnce({ data: null, error: { code: "", message: "TypeError: Failed to fetch" } })
      .mockResolvedValueOnce({ data: { state: "handled", closed_as: "sent" }, error: null });
    const text = words();
    await send(rpc, "seen", text);
    await send(rpc, null, text);
    expect(await send(rpc, "seen again", text)).toMatchObject({ ok: true, code: "reply_already_handled" });
    expect(rpc.mock.calls.map((call) => call[0])).toEqual(["send_staff_app_reply", "send_staff_app_reply"]);
    expect(rpc.mock.calls[1][1].p_request_id).toBe(rpc.mock.calls[0][1].p_request_id);
  });

  it("keeps the ID of a lost reply when the next answer is not about it", async () => {
    const rpc = vi.fn()
      .mockResolvedValueOnce({ data: null, error: { code: "", message: "TypeError: Failed to fetch" } })
      .mockResolvedValueOnce({ data: { state: "changed" }, error: null })
      .mockResolvedValueOnce({ data: { state: "handled", closed_as: "sent" }, error: null });
    const text = words();
    await send(rpc, "seen", text); await send(rpc, "seen", text); await send(rpc, "seen", text);
    expect(new Set(rpc.mock.calls.map((call) => call[1].p_request_id)).size).toBe(1);
  });

  it.each([
    ["held", "reply_held"],
    ["changed", "conversation_changed"],
    ["upgrade_required", "app_out_of_date"],
    ["not_found", "customer_not_found"],
  ])("turns %s into a refusal staff can read", async (state, code) => {
    const rpc = vi.fn().mockResolvedValue({ data: { state }, error: null });
    expect(await send(rpc)).toMatchObject({ ok: false, code, reason: expect.stringMatching(/not sent|nothing was sent/) });
  });

  it("keeps the ID when the connection drops, so the repeat cannot store a second copy", async () => {
    const rpc = vi.fn()
      .mockResolvedValueOnce({ data: null, error: { code: "", message: "TypeError: Failed to fetch" } })
      .mockResolvedValueOnce({ data: { state: "handled", closed_as: "sent" }, error: null });
    const text = words();
    expect(await send(rpc, "seen", text)).toMatchObject({ ok: false, outcome: "unknown" });
    expect(await send(rpc, "seen", text)).toEqual({ ok: true, code: "reply_already_handled" });
    expect(rpc.mock.calls[1][1].p_request_id).toBe(rpc.mock.calls[0][1].p_request_id);
  });
});

describe("in the app, a reply whose customer was deleted", () => {
  it("is not called stopped or not sent, because nobody knows", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { state: "handled", closed_as: "customer_deleted" }, error: null });
    expect(await sendReplyInApp({ rpc }, { humanId: "h1", text: words(), freshnessToken: "seen", describeError: (m) => m }))
      .toMatchObject({ ok: false, outcome: "unknown" });
  });
});

describe("reading", () => {
  it("has no token when the database cannot give one", async () => {
    expect(await fetchReplyToken({ rpc: async () => ({ data: null, error: { code: "PGRST202" } }) }, { humanId: "h1" })).toBeNull();
    expect(await fetchReplyToken({ rpc: () => { throw new Error("offline"); } }, { humanId: "h1" })).toBeNull();
  });

  it("does not keep the thread waiting for a slow token", async () => {
    vi.useFakeTimers();
    const pending = fetchReplyToken({ rpc: () => new Promise(() => {}) }, { humanId: "h1" });
    await vi.advanceTimersByTimeAsync(3_000);
    expect(await pending).toBeNull();
  });

  it("tells no holds apart from holds it could not read", async () => {
    const read = (answer: unknown) => fetchStaffReplyHolds({ rpc: async () => answer }, { humanId: "h1" });
    expect(await read({ data: [], error: null })).toEqual([]);
    expect(await read({ data: null, error: { code: "PGRST202", message: "no function" } })).toEqual([]);
    expect(await read({ data: null, error: { code: "", message: "Failed to fetch" } })).toBeNull();
  });
});
