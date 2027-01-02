/**
 * Staff inbox overlay for in-app messages.
 *
 * With the flag off, or with no Supabase client (sample data, tests), every
 * value passed in is returned unchanged and nothing is fetched. With the flag
 * on, the list and the open thread come from list_staff_unified_inbox and
 * list_staff_unified_thread. A failure leaves the WhatsApp list in place.
 *
 * TODO(app-push): a new app message is not pushed. Realtime refreshes this
 * inbox; APNs and staff Web Push stay with the work that owns them.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../client";
import { logger } from "../../lib/logger";
import { uniqueChannelName, CHANNELS } from "../realtimeChannels";
import {
  applyUnifiedInbox,
  isAppThreadId,
  parseAppThreadId,
  replyChannelForMessages,
  sendAppReplyWithClient,
  toInboxMessage,
  type UnifiedInboxRow,
  type UnifiedThreadMessage,
} from "../appInbox";
import type { InboxMessage } from "./inbox/inboxTypes";
import { fetchReplyToken, replyNeedsReload } from "../staffReplies";

/** The sentence above the composer. An SMS row that also has the app must
 *  not claim the reply is going on WhatsApp when it is not going in the app. */
export function staffReplyNote({
  replyChannel,
  active,
  threadReady,
  channel,
  channels,
}: {
  replyChannel: "app" | "pending" | null;
  active: boolean;
  threadReady: boolean;
  channel?: string | null;
  channels?: readonly string[] | null;
}): string | null {
  if (replyChannel === "app") return "This reply goes to their app, not WhatsApp.";
  if (replyChannel === "pending") return "Checking whether this reply goes in the app or on WhatsApp.";
  if (active && threadReady && channels?.includes("app")) {
    return channel === "sms"
      ? "This reply goes by text message."
      : "This reply goes on WhatsApp.";
  }
  return null;
}

interface OverlayConversation {
  id: string;
  human_id?: string | null;
  channel?: string | null;
  channels?: string[] | null;
  app_conversation_id?: string | null;
  reply_channel?: string | null;
}

interface OverlayClient {
  rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  channel: (name: string) => {
    on: (event: string, filter: Record<string, string>, callback: () => void) => OverlayChannel;
    subscribe: () => void;
  };
  removeChannel: (channel: unknown) => void;
}

interface OverlayChannel {
  on: (event: string, filter: Record<string, string>, callback: () => void) => OverlayChannel;
  subscribe: () => void;
}

export interface UseAppInboxOverlayArgs<C extends OverlayConversation, M> {
  enabled: boolean;
  conversations: C[];
  messages: M[];
  selectedId: string | null | undefined;
  client?: OverlayClient | null;
}

export function useAppInboxOverlay<C extends OverlayConversation, M>({
  enabled,
  conversations,
  messages,
  selectedId,
  client,
}: UseAppInboxOverlayArgs<C, M>) {
  const db = (client === undefined ? supabase : client) as OverlayClient | null;
  const active = Boolean(enabled && db);
  const [unified, setUnified] = useState<UnifiedInboxRow[] | null>(null);
  const [thread, setThread] = useState<InboxMessage[] | null>(null);
  const [threadFor, setThreadFor] = useState<string | null>(null);
  // Set together with `thread`, which it vouches for (#1694).
  const [threadToken, setThreadToken] = useState<string | null>(null);
  const [repliesTried, setRepliesTried] = useState(0);
  const [threadError, setThreadError] = useState<string | null>(null);
  const [listReady, setListReady] = useState(false);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  // Only the newest thread request may write the thread. Switching
  // conversations, a realtime refresh and a send each start a new one, so a
  // slow reply for an earlier selection cannot replace the open thread.
  const threadRequestRef = useRef(0);

  const merged = useMemo(
    () => (active && unified ? applyUnifiedInbox(conversations, unified) : conversations),
    [active, unified, conversations],
  );
  const selectedRow = useMemo(
    () => (active ? merged.find((row) => row.id === selectedId) ?? null : null),
    [active, merged, selectedId],
  );

  const loadList = useCallback(async () => {
    if (!db || !enabled) return;
    const { data, error } = await db.rpc("list_staff_unified_inbox");
    setListReady(true);
    if (error) {
      logger.warn("app inbox list failed; showing WhatsApp only", {
        tags: { hook: "useAppInboxOverlay", op: "list" },
        extra: { message: error.message },
      });
      return;
    }
    setUnified((data as UnifiedInboxRow[] | null) ?? []);
  }, [db, enabled]);

  const humanId = selectedRow?.human_id ?? null;
  const whatsappId = isAppThreadId(selectedId) ? null : (selectedId ?? null);
  const appConversationId = parseAppThreadId(selectedId) ?? selectedRow?.app_conversation_id ?? null;

  const loadThread = useCallback(async () => {
    const request = ++threadRequestRef.current;
    if (!enabled || !db || !selectedId) return;
    if (!humanId && !whatsappId) return;
    const requested = selectedId;
    // First, so it can never vouch for a message that is not shown.
    const token = await fetchReplyToken(db, { humanId, conversationId: whatsappId });
    if (request !== threadRequestRef.current) return;
    const { data, error } = await db.rpc("list_staff_unified_thread", {
      p_human_id: humanId,
      p_whatsapp_conversation_id: whatsappId,
    });
    if (request !== threadRequestRef.current) return;
    if (error) {
      logger.warn("app inbox thread failed", {
        tags: { hook: "useAppInboxOverlay", op: "thread" },
        extra: { message: error.message },
      });
      setThreadError("Couldn't load this conversation.");
      return;
    }
    setThreadError(null);
    setThread(((data as UnifiedThreadMessage[] | null) ?? []).map(toInboxMessage));
    setThreadFor(requested);
    setThreadToken(token);
  }, [db, enabled, selectedId, humanId, whatsappId]);

  const loadListRef = useRef(loadList);
  const loadThreadRef = useRef(loadThread);
  loadListRef.current = loadList;
  loadThreadRef.current = loadThread;

  useEffect(() => {
    if (!active) return undefined;
    void loadList();
    return undefined;
  }, [active, loadList]);

  useEffect(() => {
    if (!active) return undefined;
    setThread(null);
    setThreadFor(null);
    setThreadError(null);
    void loadThread();
    return undefined;
  }, [active, loadThread]);

  useEffect(() => {
    if (!active || !db || !appConversationId) return undefined;
    let cancelled = false;
    void (async () => {
      const { error } = await db.rpc("mark_app_messages_read", {
        p_conversation_id: appConversationId,
      });
      if (!cancelled && error) {
        logger.warn("app inbox mark-read failed", {
          tags: { hook: "useAppInboxOverlay", op: "markRead" },
          extra: { message: error.message },
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [active, db, appConversationId]);

  useEffect(() => {
    if (!active || !db) return undefined;
    let channel: OverlayChannel;
    try {
      channel = db.channel(uniqueChannelName(CHANNELS.appInbox));
      const refreshBoth = () => {
        void loadListRef.current();
        void loadThreadRef.current();
      };
      channel
        .on("postgres_changes", { event: "*", schema: "public", table: "app_messages" }, refreshBoth)
        .on("postgres_changes", { event: "*", schema: "public", table: "app_conversations" }, () => {
          void loadListRef.current();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "whatsapp_messages" }, refreshBoth)
        .on("postgres_changes", { event: "*", schema: "public", table: "whatsapp_conversations" }, () => {
          void loadListRef.current();
        })
        .subscribe();
    } catch (err) {
      logger.warn("app inbox realtime failed", {
        tags: { hook: "useAppInboxOverlay", op: "realtime" },
        extra: { message: err instanceof Error ? err.message : String(err) },
      });
      return undefined;
    }
    return () => {
      db.removeChannel(channel);
    };
  }, [active, db]);

  // The unified thread shows every WhatsApp/SMS conversation of the customer,
  // but Retry sends through the open one. A failed message the open
  // conversation does not own is marked, so it is retried from its own row
  // (a row with a failed send always stays in the list) and goes back to the
  // number it failed on. `messages` is the open conversation's own detail,
  // the same latest 200 as the unified thread, so an owned message is in it.
  const ownMessageIds = useMemo(
    () => new Set((messages as { id?: string | null }[]).map((message) => message?.id).filter(Boolean)),
    [messages],
  );
  const shownMessages = useMemo(() => {
    if (!(active && thread && threadFor === selectedId)) return messages;
    return thread.map((message) => (
      message.status === "failed" && message.channel !== "app" && !ownMessageIds.has(message.id)
        ? { ...message, retry_elsewhere: true }
        : message
    )) as unknown as M[];
  }, [active, thread, threadFor, selectedId, messages, ownMessageIds]);
  const appOnly = isAppThreadId(selectedId) || selectedRow?.channel === "app";
  const mixed = Boolean(
    active
    && !appOnly
    && selectedRow?.channels?.includes("app"),
  );
  const threadReady = threadFor === selectedId && thread != null;
  const replyChannel: "app" | "pending" | null = !active
    ? null
    : appOnly
      ? "app"
      : mixed && (!threadReady || threadError)
        ? "pending"
        : mixed && replyChannelForMessages(shownMessages as InboxMessage[]) === "app"
          ? "app"
          : null;
  const replyNote = staffReplyNote({
    replyChannel,
    active,
    threadReady,
    channel: selectedRow?.channel,
    channels: selectedRow?.channels,
  });

  const refresh = useCallback(() => {
    void loadList();
    void loadThread();
  }, [loadList, loadThread]);

  /** A WhatsApp or text reply goes through the other hook, but this thread and
   *  its token are the ones on screen, so they are read again too (#1694). The
   *  thread on screen now, not the one the reply was sent from. */
  const afterReply = useCallback(async (result: { ok?: boolean; outcome?: string; code?: string }) => {
    if (active && replyNeedsReload(result)) await loadThreadRef.current();
  }, [active]);

  const sendAppReply = useCallback(async ({ text, freshnessToken }: { text?: string | null; freshnessToken?: string | null } = {}) => {
    if (!db) return { ok: false, reason: "Not connected" };
    if (sendingRef.current) return { ok: false, reason: "Already sending" };
    sendingRef.current = true;
    setSending(true);
    try {
      const result = await sendAppReplyWithClient(db, selectedRow?.human_id, text, freshnessToken);
      setRepliesTried((count) => count + 1);
      if (replyNeedsReload(result)) {
        await loadThreadRef.current();
        await loadListRef.current();
      }
      return result;
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }, [db, selectedRow?.human_id]);

  const loadingThread = Boolean((appOnly || mixed) && !threadReady && !threadError);

  if (!active) {
    return {
      conversations,
      messages,
      selectedConversation: null as C | null,
      replyChannel: null as "app" | "pending" | null,
      replyNote: null as string | null,
      loadingThread: false,
      threadError: null as string | null,
      sending: false,
      listReady: true,
      replyToken: undefined as string | null | undefined,
      repliesTried,
      afterReply,
      sendAppReply,
      refresh,
    };
  }

  return {
    conversations: merged,
    messages: shownMessages,
    selectedConversation: selectedRow,
    replyChannel,
    replyNote,
    loadingThread,
    threadError,
    sending,
    listReady,
    // Undefined while the WhatsApp thread is what staff are looking at.
    replyToken: threadReady ? threadToken : undefined,
    repliesTried,
    afterReply,
    sendAppReply,
    refresh,
  };
}
