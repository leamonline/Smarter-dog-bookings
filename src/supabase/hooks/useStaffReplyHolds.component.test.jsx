import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ rpc: null, resume: [] }));
vi.mock("../client", () => ({ supabase: { rpc: (...args) => db.rpc(...args) } }));
vi.mock("../refreshOnResume.js", () => ({ registerResume: (callback) => { db.resume.push(callback); return () => {}; } }));

const { useStaffReplyHolds } = await import("./useStaffReplyHolds");

const row = (overrides = {}) => ({
  attempt_id: "a1", request_id: "r1", channel: "whatsapp", kind: "typed", human_id: "h1", conversation_id: "c1",
  body: "Hello", staff_name: "Sam", created_at: "2027-01-01T10:00:00Z", sender: "claimed", provider: "not_called",
  delivery: "unknown", can_stop: true, can_confirm: false, owner_exit_from: null, history: [], ...overrides,
});

/** A small stand-in for the database: one hold, which a command can end. */
function fakeDatabase({ hold = row(), answers = {} } = {}) {
  let open = hold;
  const calls = [];
  db.rpc = vi.fn(async (name, args) => {
    calls.push({ name, args });
    if (name === "list_staff_reply_holds") return { data: open ? [open] : [], error: null };
    const answer = answers[name];
    if (answer?.ends) open = null;
    return answer?.error ? { data: null, error: answer.error } : { data: answer?.data, error: null };
  });
  return { calls, end: () => { open = null; } };
}

const show = (props = {}) => renderHook((next) => useStaffReplyHolds(next), {
  initialProps: { humanId: "h1", conversationId: "c1", refreshKey: 0, ...props },
});

describe("useStaffReplyHolds", () => {
  beforeEach(() => { db.resume = []; });
  afterEach(() => { vi.useRealTimers(); });

  it("stops a reply with its own request ID, and the card goes", async () => {
    const { calls } = fakeDatabase({ answers: { stop_staff_reply: { data: { state: "stopped" }, ends: true } } });
    const { result } = show();
    await waitFor(() => expect(result.current.holds).toHaveLength(1));
    let answer;
    await act(async () => { answer = await result.current.act("stop", result.current.holds[0]); });
    expect(answer).toMatchObject({ ok: true, closed: true });
    expect(calls.find((call) => call.name === "stop_staff_reply").args).toEqual({
      p_request_id: "r1", p_channel: "whatsapp", p_human_id: "h1", p_conversation_id: "c1",
    });
    expect(result.current.holds).toEqual([]);
  });

  it.each([
    ["stop", "stop_staff_reply", { state: "too_late", open: false }, { ok: false, closed: true }],
    ["stop", "stop_staff_reply", { state: "too_late", open: true }, { ok: false }],
    ["confirm", "confirm_staff_reply_match", { state: "already_closed" }, { ok: true, closed: true }],
    ["acceptRisk", "accept_staff_reply_risk", { state: "too_soon" }, { ok: false }],
    ["askOwner", "add_staff_reply_note", { state: "noted" }, { ok: true }],
    ["note", "add_staff_reply_note", { state: "a_new_answer" }, { ok: false }],
  ])("%s: never claims more than the database said (%#)", async (action, name, data, expected) => {
    fakeDatabase({ answers: { [name]: { data } } });
    const { result } = show();
    await waitFor(() => expect(result.current.holds).toHaveLength(1));
    let answer;
    await act(async () => { answer = await result.current.act(action, result.current.holds[0], "words"); });
    expect(answer).toMatchObject(expected);
    expect(answer.closed).toBe(expected.closed);
    expect(answer.message).toBeTruthy();
  });

  it("says when the signed-in account is not an owner", async () => {
    fakeDatabase({ answers: { accept_staff_reply_risk: { error: { code: "42501", message: "owner_only" } } } });
    const { result } = show();
    await waitFor(() => expect(result.current.holds).toHaveLength(1));
    let answer;
    await act(async () => { answer = await result.current.act("acceptRisk", result.current.holds[0], "why"); });
    expect(answer).toEqual({ ok: false, message: expect.stringContaining("Only the owner") });
  });

  it("keeps showing a hold when it cannot be read again", async () => {
    fakeDatabase();
    const { result } = show();
    await waitFor(() => expect(result.current.holds).toHaveLength(1));
    db.rpc = vi.fn(async () => ({ data: null, error: { code: "", message: "Failed to fetch" } }));
    await act(async () => { await result.current.refresh(); });
    expect(result.current.holds).toHaveLength(1);
    expect(result.current.loadFailed).toBe(true);
  });

  it("never shows one customer's hold on another", async () => {
    const settle = {};
    db.rpc = vi.fn((_name, args) => new Promise((resolve) => { settle[args.p_human_id] = resolve; }));
    const { result, rerender } = show();
    rerender({ humanId: "h2", conversationId: "c2", refreshKey: 0 });
    await act(async () => { settle.h2({ data: [], error: null }); });
    await act(async () => { settle.h1({ data: [row()], error: null }); });
    expect(result.current.holds).toEqual([]);
  });

  it("a slow action for the last customer does not hide this one's hold, or stop watching it", async () => {
    vi.useFakeTimers();
    let finish;
    const reads = [];
    db.rpc = vi.fn(async (name, args) => {
      if (name === "add_staff_reply_note") return new Promise((resolve) => { finish = resolve; });
      reads.push(args.p_human_id);
      return { data: [row({ attempt_id: args.p_human_id, human_id: args.p_human_id })], error: null };
    });
    const { result, rerender } = show();
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    let note;
    act(() => { note = result.current.act("note", result.current.holds[0], "words"); });
    rerender({ humanId: "h2", conversationId: "c2", refreshKey: 0 });
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    await act(async () => { finish({ data: { state: "noted" }, error: null }); await note; });
    expect(result.current.holds.map((hold) => hold.attemptId)).toEqual(["h2"]);
    reads.length = 0;
    await act(async () => { await vi.advanceTimersByTimeAsync(15_000); });
    expect(reads).toEqual(["h2"]);
  });

  it("lists every open hold when asked for all of them, and keeps looking for new ones", async () => {
    vi.useFakeTimers();
    let open = [];
    const asked = [];
    db.rpc = vi.fn(async (_name, args) => { asked.push(args); return { data: open, error: null }; });
    const { result } = show({ humanId: null, conversationId: null, all: true });
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    open = [row({ customer_name: "Ann Lee" })];
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(result.current.holds).toMatchObject([{ customerName: "Ann Lee" }]);
    expect(asked[0]).toEqual({ p_human_id: undefined, p_conversation_id: undefined });
  });

  it("looks again after each reply, on waking, and every 15 seconds only while one is open", async () => {
    vi.useFakeTimers();
    const fake = fakeDatabase();
    const { rerender } = show();
    const reads = () => fake.calls.length;
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(reads()).toBe(1);
    rerender({ humanId: "h1", conversationId: "c1", refreshKey: 1 });
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(reads()).toBe(2);
    await act(async () => { db.resume.at(-1)(); await vi.advanceTimersByTimeAsync(0); });
    expect(reads()).toBe(3);
    fake.end();
    await act(async () => { await vi.advanceTimersByTimeAsync(15_000); });
    expect(reads()).toBe(4);
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(reads()).toBe(4);
  });
});
