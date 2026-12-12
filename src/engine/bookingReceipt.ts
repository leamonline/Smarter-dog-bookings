import type { ServiceId, WizardDog } from "../types/index";

/**
 * Everything the customer booking wizard's terminal screens say, kept out of
 * the markup so it can be tested directly. Moved out of BookingWizard.tsx
 * unchanged, quirks included (see the notes on buildTerminalSummary).
 */

/** Read-only identity for this history entry. Payment data is never cached. */
export interface SavedBooking {
  humanId: string;
  bookingIds: string[];
  dogIds: string[];
}

export function restoredBooking(state: unknown, humanId: string): SavedBooking | null {
  const saved = (state as { savedBooking?: SavedBooking } | null)?.savedBooking;
  if (saved?.humanId !== humanId) return null;
  const validIds = (ids: unknown): ids is string[] =>
    Array.isArray(ids) && ids.every(id => typeof id === "string" && id.trim().length > 0);
  if (!validIds(saved.bookingIds) || !validIds(saved.dogIds)) return null;
  return saved;
}

/**
 * The parts of the server's change-deadline answer the receipt reads. Kept
 * structural so the engine does not import the Supabase layer; the real
 * `ChangeDeadlinePreview` and `CustomerPortalPolicy` satisfy it as they are.
 */
export interface ChangeGuidancePreview {
  allowCancellations?: boolean | null;
  allowRescheduling?: boolean | null;
  passed?: boolean;
}

export interface ChangeGuidancePolicy {
  allowCancellations: boolean | null;
}

// What the receipt says about changing the booking just made. It reads the
// same server answer as the confirm step's warning — the change deadline for
// this exact visit — so the dashboard is suggested only when it can actually
// move or cancel the booking, and WhatsApp when it cannot. With no answer,
// both routes are offered rather than a guess.
export function receiptChangeGuidance(
  preview: ChangeGuidancePreview | null,
  policy: ChangeGuidancePolicy,
): string {
  const cancelOff = preview?.allowCancellations === false || policy.allowCancellations === false;
  // Moving has its own switch. A server that does not report it (null) is the
  // older one, where moving followed the cancellation answer.
  const moveOff =
    preview?.allowRescheduling === false ||
    (preview?.allowRescheduling == null && cancelOff);
  if (cancelOff && (moveOff || preview?.passed === true)) {
    return "Need to change something? Message us on WhatsApp.";
  }
  if (cancelOff) {
    return "Need to move it? You can do that from your dashboard. To cancel, message us on WhatsApp.";
  }
  if (preview?.allowCancellations === true) {
    if (preview.passed) {
      return "It's too close to the day to change online, so if anything comes up, message us on WhatsApp.";
    }
    return moveOff
      ? "Need to cancel? You can do that from your dashboard. To move it, message us on WhatsApp."
      : "Need to change something? You can move or cancel it from your dashboard.";
  }
  return "Need to change something? Head to your dashboard, or message us on WhatsApp.";
}

export type TerminalKind = "booked" | "waitlisted" | "requestSent";

/**
 * Which terminal screen to show, from the wizard's three end-of-flow flags.
 * `requestSent` wins; `waitlistJoined` shows only if nothing was booked;
 * otherwise `booked`; null while the flow is still running. This is the only
 * place that interprets the three flags together.
 */
export function terminalKind(flags: {
  booked: boolean;
  waitlistJoined: boolean;
  requestSent: boolean;
}): TerminalKind | null {
  if (!flags.booked && !flags.waitlistJoined && !flags.requestSent) return null;
  if (flags.requestSent) return "requestSent";
  if (flags.waitlistJoined && !flags.booked) return "waitlisted";
  return "booked";
}

export interface TerminalSummary {
  dogNameStr: string;
  dateLabel: string;
  timeLabel: string;
}

/**
 * The wording shared by the terminal screens.
 *
 * Two quirks are preserved on purpose, because this is a move and not a fix:
 * with no slot the time label is built from an empty string, and with no dogs
 * the name string comes out as " & undefined". Neither is reachable today (a
 * terminal screen needs a chosen slot and at least one dog).
 */
export function buildTerminalSummary(input: {
  dogNames: string[];
  selectedDate: string | null;
  dropOffTime: string | undefined;
}): TerminalSummary {
  const { dogNames, selectedDate } = input;
  const dateLabel = selectedDate
    ? new Date(selectedDate + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "";
  const dropOff = input.dropOffTime || "";
  const fmtTime = (s: string) => { const [h, m] = s.split(":").map(Number); return `${h > 12 ? h - 12 : h}:${String(m).padStart(2, "0")}${h >= 12 ? "pm" : "am"}`; };
  const dogNameStr = dogNames.length === 1
    ? dogNames[0]
    : dogNames.slice(0, -1).join(", ") + " & " + dogNames[dogNames.length - 1];
  return { dogNameStr, dateLabel, timeLabel: fmtTime(dropOff) };
}

/**
 * The first chosen dog with a photo is the polaroid's subject; its service
 * picks the mascot. With no photo anywhere, the first dog's service does.
 */
export function pickHero(
  selectedDogs: WizardDog[],
  listed: { id: string; photoPath?: string | null }[],
  services: Record<string, ServiceId>,
): { photoPath: string | null; serviceId: string | null } {
  const photoDog = selectedDogs
    .map((d) => listed.find((dog) => dog.id === d.dogId))
    .find((dog) => !!dog?.photoPath);
  const heroDogId = photoDog?.id ?? selectedDogs[0]?.dogId ?? null;
  return {
    photoPath: photoDog?.photoPath ?? null,
    serviceId: heroDogId ? services[heroDogId] ?? null : null,
  };
}
