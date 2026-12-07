// ============================================================
// src/engine/flowSessionSummary.ts
//
// Turns a WhatsApp booking-form session (whatsapp_flow_sessions) into
// what staff need to read in the conversation: which dogs, which
// services, which day and drop-off time, and whether a booking was
// actually made.
//
// WHY: when a customer finishes the in-WhatsApp booking form, Meta sends
// back an `interactive` / `nfm_reply` message. Ingestion stores that as
// "[interactive message — no text content]", which the thread showed as
// a bare "Attachment" chip. The booking is made at the form's CONFIRM
// step by whatsapp-flow-endpoint, and everything chosen lives on the
// session row, so the thread reads it from there instead.
//
// Pure: no React, no Supabase. See flowSessionSummary.test.ts.
// ============================================================

import { SERVICES } from "../constants/salon";

/** The whatsapp_flow_sessions columns the inbox reads (staff RLS: select). */
export interface FlowSessionRow {
  flow_token: string;
  flow_type?: string | null;
  status: string;
  screen?: string | null;
  state?: FlowSessionState | null;
  booking_id?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/** The subset of the endpoint's FlowState (whatsapp-flow-endpoint/db.ts) we show. */
export interface FlowSessionState {
  dog_ids?: string[];
  dog_meta?: Record<string, { name?: string } | undefined>;
  services?: Record<string, string>;
  date?: string;
  drop_off?: string;
  flow_mode?: string;
}

export type FlowOutcome = "booked" | "moved" | "unfinished" | "failed";

export interface FlowSummary {
  key: string;
  outcome: FlowOutcome;
  /** When to place the card in the thread (last activity on the form). */
  at: string;
  /** Short heading, e.g. "Booked through WhatsApp". */
  title: string;
  /** One line per dog: "Bella · Full Groom". */
  dogLines: string[];
  /** "Mon 8 Dec · 9:00am drop-off", or "" when no day was picked yet. */
  whenLine: string;
  /** Booking reference as the customer saw it ("SD-1A2B3C"), or null. */
  reference: string | null;
  /** Link into the staff app to open the booking, or null. */
  href: string | null;
}

const SERVICE_NAME = new Map(SERVICES.map((s) => [s.id, s.name]));

/** Same reference the customer sees on the form's success screen (flowBooking.ts bookingRef). */
export function bookingReference(bookingId: string): string {
  return `SD-${bookingId.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}

/** "09:00" → "9:00am", "13:30" → "1:30pm". Unknown shapes pass through. */
export function dropOffLabel(slot: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(slot.trim());
  if (!match) return slot;
  const h = Number(match[1]);
  const suffix = h < 12 ? "am" : "pm";
  const hh = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hh}:${match[2]}${suffix}`;
}

/** "2026-12-08" → "Mon 8 Dec". Read as a calendar day, never shifted by time zone. */
export function shortDateLabel(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(d);
}

function outcomeOf(row: FlowSessionRow, state: FlowSessionState): FlowOutcome {
  if (row.booking_id) return state.flow_mode === "reschedule" ? "moved" : "booked";
  if (row.status === "failed") return "failed";
  return "unfinished";
}

const TITLES: Record<FlowOutcome, string> = {
  booked: "Booked through WhatsApp",
  moved: "Moved through WhatsApp",
  unfinished: "Opened the booking form but didn't finish",
  failed: "Tried to book through WhatsApp, but it didn't go through",
};

/** Summarise one session. Returns null for a form type the inbox doesn't show. */
export function summariseFlowSession(row: FlowSessionRow): FlowSummary | null {
  if (row.flow_type && row.flow_type !== "appointment_booking") return null;
  const at = row.updated_at || row.created_at;
  if (!at) return null;

  const state = row.state ?? {};
  const outcome = outcomeOf(row, state);
  const services = state.services ?? {};
  const meta = state.dog_meta ?? {};

  const dogLines = (state.dog_ids ?? []).map((id) => {
    const name = meta[id]?.name?.trim() || "A dog";
    const serviceId = services[id];
    const service = serviceId ? SERVICE_NAME.get(serviceId) ?? serviceId : null;
    return service ? `${name} · ${service}` : name;
  });

  const whenParts: string[] = [];
  if (state.date) whenParts.push(shortDateLabel(state.date));
  if (state.drop_off) whenParts.push(`${dropOffLabel(state.drop_off)} drop-off`);

  const bookingId = row.booking_id ?? null;
  return {
    key: row.flow_token,
    outcome,
    at,
    title: TITLES[outcome],
    dogLines,
    whenLine: whenParts.join(" · "),
    reference: bookingId ? bookingReference(bookingId) : null,
    // useBookingDeepLink opens the booking's detail modal; the date moves
    // the calendar there first so a booking outside this week still opens.
    href: bookingId
      ? `/today?booking=${encodeURIComponent(bookingId)}${
          state.date ? `&date=${encodeURIComponent(state.date)}` : ""
        }`
      : null,
  };
}

// A form left open less than this long ago may still be in progress, so
// it isn't called "didn't finish" yet.
const STILL_OPEN_MS = 30 * 60 * 1000;

/**
 * Summaries to show in a thread, oldest first.
 *
 * - Completed bookings and moves always show.
 * - An unfinished or failed attempt shows only when no later attempt in
 *   the same thread made a booking: a customer who tapped "Book my dogs"
 *   twice and finished the second time only needs the booking card.
 * - An unfinished form touched in the last 30 minutes is skipped, as the
 *   customer may still be filling it in.
 */
export function flowSummariesForThread(
  rows: FlowSessionRow[] | null | undefined,
  now: Date = new Date(),
): FlowSummary[] {
  const summaries = (rows ?? [])
    .map(summariseFlowSession)
    .filter((s): s is FlowSummary => s !== null)
    .sort((a, b) => a.at.localeCompare(b.at));

  return summaries.filter((s, index) => {
    if (s.outcome === "booked" || s.outcome === "moved") return true;
    if (s.outcome === "unfinished" && now.getTime() - new Date(s.at).getTime() < STILL_OPEN_MS) {
      return false;
    }
    const laterBooking = summaries
      .slice(index + 1)
      .some((later) => later.outcome === "booked" || later.outcome === "moved");
    return !laterBooking;
  });
}
