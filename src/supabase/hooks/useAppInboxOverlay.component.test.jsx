import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { staffReplyNote, useAppInboxOverlay } from "./useAppInboxOverlay";

function lazyClient(executed) {
  return {
    rpc(name, args) {
      return {
        then(resolve, reject) {
          executed.push({ name, args });
          return Promise.resolve({ data: [], error: null }).then(resolve, reject);
        },
      };
    },
    channel() {
      return {
        on() { return this; },
        subscribe() {},
      };
    },
    removeChannel() {},
  };
}

describe("useAppInboxOverlay mark read", () => {
  it("actually runs mark_app_messages_read when an app thread is opened", async () => {
    const executed = [];
    const client = lazyClient(executed);
    renderHook(() => useAppInboxOverlay({
      enabled: true,
      conversations: [{
        id: "app:app-1",
        human_id: "human-1",
        channel: "app",
        channels: ["app"],
        app_conversation_id: "app-1",
      }],
      messages: [],
      selectedId: "app:app-1",
      client,
    }));

    await waitFor(() => {
      expect(executed.some((call) => call.name === "mark_app_messages_read" && call.args.p_conversation_id === "app-1")).toBe(true);
    });
  });
});

function deferredClient(calls) {
  return {
    rpc(name, args) {
      // Asked for before every thread load (#1694).
      if (name === "get_staff_reply_token") return Promise.resolve({ data: `token:${args.p_human_id}`, error: null });
      let settle;
      const promise = new Promise((resolve) => { settle = resolve; });
      calls.push({ name, args, settle });
      return promise;
    },
    channel() {
      return {
        on() { return this; },
        subscribe() {},
      };
    },
    removeChannel() {},
  };
}

function threadRow(id, overrides = {}) {
  return {
    id,
    channel: "app",
    direction: "inbound",
    body: id,
    sent_at: "2026-11-22T10:00:00.000Z",
    status: "sent",
    sender: "customer",
    staff_user_id: null,
    error_message: null,
    reaction_emoji: null,
    media_path: null,
    media_mime: null,
    meta_message_id: null,
    in_reply_to_meta_id: null,
    ...overrides,
  };
}

const appA = { id: "app:app-a", human_id: "human-a", channel: "app", channels: ["app"], app_conversation_id: "app-a" };
const appB = { id: "app:app-b", human_id: "human-b", channel: "app", channels: ["app"], app_conversation_id: "app-b" };

describe("useAppInboxOverlay thread loads", () => {
  it("ignores a slow reply for the conversation staff have just left", async () => {
    const calls = [];
    const client = deferredClient(calls);
    const { result, rerender } = renderHook(
      ({ selectedId }) => useAppInboxOverlay({
        enabled: true,
        conversations: [appA, appB],
        messages: [],
        selectedId,
        client,
      }),
      { initialProps: { selectedId: "app:app-a" } },
    );
    const threadCall = (humanId) => calls.find(
      (call) => call.name === "list_staff_unified_thread" && call.args.p_human_id === humanId,
    );
    await waitFor(() => expect(threadCall("human-a")).toBeTruthy());

    rerender({ selectedId: "app:app-b" });
    await waitFor(() => expect(threadCall("human-b")).toBeTruthy());

    await act(async () => {
      threadCall("human-b").settle({ data: [threadRow("message-b")], error: null });
    });
    await act(async () => {
      threadCall("human-a").settle({ data: [threadRow("message-a")], error: null });
    });

    expect(result.current.loadingThread).toBe(false);
    expect(result.current.messages.map((message) => message.id)).toEqual(["message-b"]);
    expect(result.current.replyToken).toBe("token:human-b");
  });

  it("takes a new token after a WhatsApp reply, without waiting for realtime", async () => {
    let version = 0;
    const client = {
      ...deferredClient([]),
      rpc: async (name) => ({
        data: name === "get_staff_reply_token" ? `token-${++version}` : name === "list_staff_unified_thread" ? [threadRow("m")] : [],
        error: null,
      }),
    };
    const { result } = renderHook(() => useAppInboxOverlay({
      enabled: true, conversations: [appA], messages: [], selectedId: "app:app-a", client,
    }));
    await waitFor(() => expect(result.current.replyToken).toBe("token-1"));
    await act(async () => { await result.current.afterReply({ ok: false, outcome: "not_sent", code: "reply_held" }); });
    expect(result.current.replyToken).toBe("token-1");
    await act(async () => { await result.current.afterReply({ ok: true }); });
    expect(result.current.replyToken).toBe("token-2");
    await act(async () => { await result.current.afterReply({ ok: false, code: "conversation_changed" }); });
    expect(result.current.replyToken).toBe("token-3");
  });

  it.each(["afterReply", "sendAppReply"])("%s for the last customer leaves this one's thread and token in place", async (kind) => {
    let finish;
    const client = {
      ...deferredClient([]),
      rpc: (name, args) => {
        if (name === "send_staff_app_reply") return new Promise((resolve) => { finish = () => resolve({ data: { state: "stored" }, error: null }); });
        const data = name === "get_staff_reply_token" ? `token:${args.p_human_id}`
          : name === "list_staff_unified_thread" ? [threadRow(`message:${args.p_human_id}`)] : [];
        return Promise.resolve({ data, error: null });
      },
    };
    const { result, rerender } = renderHook(
      ({ selectedId }) => useAppInboxOverlay({ enabled: true, conversations: [appA, appB], messages: [], selectedId, client }),
      { initialProps: { selectedId: appA.id } },
    );
    await waitFor(() => expect(result.current.replyToken).toBe("token:human-a"));
    const old = result.current;
    let sending;
    if (kind === "sendAppReply") act(() => { sending = old.sendAppReply({ text: "Hello", freshnessToken: "token:human-a" }); });
    rerender({ selectedId: appB.id });
    await waitFor(() => expect(result.current.replyToken).toBe("token:human-b"));
    await act(async () => {
      if (sending) { finish(); await sending; } else await old.afterReply({ ok: true });
    });
    expect(result.current.loadingThread).toBe(false);
    expect(result.current.replyToken).toBe("token:human-b");
    expect(result.current.messages.map((message) => message.id)).toEqual(["message:human-b"]);
  });

  it("only offers Retry on a failed message the open conversation owns", async () => {
    const calls = [];
    const client = deferredClient(calls);
    const waAlice = {
      id: "wa-alice",
      human_id: "alice",
      channel: "whatsapp",
      channels: ["whatsapp", "sms", "app"],
      app_conversation_id: "app-alice",
    };
    const { result } = renderHook(() => useAppInboxOverlay({
      enabled: true,
      conversations: [waAlice],
      // The open conversation's own WhatsApp detail.
      messages: [{ id: "failed-own", channel: "whatsapp", status: "failed" }],
      selectedId: "wa-alice",
      client,
    }));
    const threadCall = () => calls.find((call) => call.name === "list_staff_unified_thread");
    await waitFor(() => expect(threadCall()).toBeTruthy());
    await act(async () => {
      threadCall().settle({
        data: [
          threadRow("failed-own", { channel: "whatsapp", direction: "outbound", status: "failed" }),
          threadRow("failed-sibling", { channel: "sms", direction: "outbound", status: "failed" }),
          threadRow("app-latest"),
        ],
        error: null,
      });
    });

    const byId = Object.fromEntries(result.current.messages.map((message) => [message.id, message]));
    expect(byId["failed-own"].retry_elsewhere).toBeUndefined();
    expect(byId["failed-sibling"].retry_elsewhere).toBe(true);
    expect(byId["app-latest"].retry_elsewhere).toBeUndefined();
  });

});

describe("staffReplyNote", () => {
  const ready = { active: true, threadReady: true, channels: ["sms", "app"] };

  it("names a text message on an SMS thread that also has the app, and the app when the reply is in-app", () => {
    expect(staffReplyNote({ ...ready, replyChannel: null, channel: "sms" })).toBe(
      "This reply goes by text message.",
    );
    expect(staffReplyNote({ ...ready, replyChannel: "app", channel: "sms" })).toBe(
      "This reply goes to their app, not WhatsApp.",
    );
    expect(staffReplyNote({ ...ready, replyChannel: null, channel: "whatsapp", channels: ["whatsapp", "app"] })).toBe(
      "This reply goes on WhatsApp.",
    );
  });
});
