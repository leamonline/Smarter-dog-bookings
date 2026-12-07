import { parseMessageContent } from "./messageContent";

type ThreadMessage = {
  content?: string | null;
  meta_message_id?: string | null;
  in_reply_to_meta_id?: string | null;
  reaction_emoji?: string | null;
};

export function groupThreadReactions<T extends ThreadMessage>(messages: T[]) {
  const classified = messages.map((message) => {
    const parsed = parseMessageContent(message.content);
    return { message, isReaction: message.reaction_emoji != null || parsed.kind === "reaction" };
  });
  const targets = new Set(classified.flatMap(({ message, isReaction }) =>
    !isReaction && message.meta_message_id ? [message.meta_message_id] : [],
  ));
  const visibleMessages: T[] = [];
  const reactionsByTarget = new Map<string, T[]>();
  for (const { message, isReaction } of classified) {
    const target = message.in_reply_to_meta_id;
    if (isReaction && target && targets.has(target)) {
      const reactions = reactionsByTarget.get(target);
      if (reactions) reactions.push(message);
      else reactionsByTarget.set(target, [message]);
    } else {
      visibleMessages.push(message);
    }
  }
  return { visibleMessages, reactionsByTarget };
}
