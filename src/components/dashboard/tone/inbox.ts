import type { ToneRecord } from "./types";

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export type InboxToneInput = {
  awaitingReply: number;
  oldestUnansweredAt: string | null;
  now?: Date;
};

export function resolveInboxTone({
  awaitingReply,
  oldestUnansweredAt,
  now,
}: InboxToneInput): ToneRecord {
  if (!awaitingReply || awaitingReply <= 0) {
    return {
      tone: "calm",
      pillLabel: null,
      primaryNumber: null,
      primaryLine: "Inbox clear",
      subtitle: null,
      ariaSummary: "WhatsApp inbox, clear",
      urgency: 0,
      progress: null,
    };
  }

  const nowMs = (now ?? new Date()).getTime();
  const oldestMs = oldestUnansweredAt
    ? new Date(oldestUnansweredAt).getTime()
    : Number.NaN;
  const ageMs = Number.isFinite(oldestMs) ? Math.max(0, nowMs - oldestMs) : 0;
  // How long the oldest has waited is shown in the Inbox only. Here it picks
  // the tone and the running order.
  const urgency = ageMs / 3600000;
  const ariaSummary = `WhatsApp inbox, ${awaitingReply} awaiting reply`;

  if (ageMs >= TWO_HOURS_MS) {
    return {
      tone: "attention",
      pillLabel: "Needs reply",
      primaryNumber: awaitingReply,
      primaryLine: null,
      subtitle: "awaiting reply",
      ariaSummary,
      urgency,
      progress: null,
    };
  }

  return {
    tone: "active",
    pillLabel: "Open",
    primaryNumber: awaitingReply,
    primaryLine: null,
    subtitle: "awaiting reply",
    ariaSummary,
    urgency,
    progress: null,
  };
}
