/** What the inbox keeps and does so that replies obey the reply holds (#1694). */
import { useCallback, useRef, useState, type MutableRefObject } from "react";
import { replyNeedsReload } from "../../staffReplies";

export function useReplyFollowUp({ selectedIdRef }: {
  selectedIdRef: MutableRefObject<string | null>;
}) {
  // Set together with the messages on screen, which it vouches for.
  const [replyToken, setReplyToken] = useState<string | null>(null);
  // Counts finished replies, so the reply holds are read again after each.
  const [repliesTried, setRepliesTried] = useState(0);

  // Our own reply also makes the screen's token out of date, so the thread is
  // loaded again before the buttons unlock. Otherwise a second message sent
  // straight after the first would be refused as "changed".
  const refreshDetailRef = useRef<(id: string | null) => Promise<void>>(async () => {});
  const afterReply = useCallback(async (result: { ok: boolean; outcome?: string; code?: string }) => {
    setRepliesTried((count) => count + 1);
    if (replyNeedsReload(result)) await refreshDetailRef.current(selectedIdRef.current);
  }, [selectedIdRef]);

  return { replyToken, setReplyToken, repliesTried, afterReply, refreshDetailRef };
}
