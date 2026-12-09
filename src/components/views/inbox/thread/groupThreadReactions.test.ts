import { describe, expect, it } from "vitest";
import { groupThreadReactions } from "./groupThreadReactions";

describe("groupThreadReactions", () => {
  it("associates multiple reactions only by their exact provider target", () => {
    const target = { id: "A", content: "First", meta_message_id: "wa.1" };
    const later = { id: "B", content: "Second", meta_message_id: "wa.2" };
    const smile = { id: "C", reaction_emoji: "😊", in_reply_to_meta_id: "wa.1" };
    const heart = { id: "D", reaction_emoji: "❤️", in_reply_to_meta_id: "wa.1" };
    const { visibleMessages, reactionsByTarget } = groupThreadReactions([target, later, smile, heart]);
    expect(visibleMessages).toEqual([target, later]);
    expect(reactionsByTarget.get("wa.1")).toEqual([smile, heart]);
    expect(reactionsByTarget.has("wa.2")).toBe(false);
  });

  it("keeps unmatched and legacy reactions, and does not group normal quoted replies", () => {
    const target = { id: "A", content: "First", meta_message_id: "wa.1" };
    const text = { id: "B", content: "A normal reply", in_reply_to_meta_id: "wa.1" };
    const missing = { id: "C", reaction_emoji: "👍", in_reply_to_meta_id: "wa.missing" };
    const legacy = { id: "D", content: "[reaction message — no text content]" };
    const messages = [target, text, missing, legacy];
    expect(groupThreadReactions(messages).visibleMessages).toEqual(messages);
    expect(groupThreadReactions(messages).reactionsByTarget.size).toBe(0);
  });
});
