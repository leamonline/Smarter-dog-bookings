// ============================================================
// supabase/functions/whatsapp-flow-endpoint/index.ts
//
// The WhatsApp Flows Data Endpoint. Meta POSTs an ENCRYPTED request for
// every screen transition of an endpoint-driven Flow; we decrypt it,
// run the screen state machine, and return the ENCRYPTED next screen.
//
// Pipeline per request:
//   1. (optional) verify X-Hub-Signature-256 with META_APP_SECRET
//   2. RSA-OAEP + AES-GCM decrypt (FLOW_PRIVATE_KEY / FLOW_PASSPHRASE)
//   3. route by action: ping | INIT | BACK | data_exchange
//   4. drive the Flow A (appointment booking) screens off the
//      whatsapp_flow_sessions row keyed by flow_token
//   5. AES-GCM encrypt the response (flipped IV), return text/plain 200
//
// Booking is written at the CONFIRM data_exchange (not at flow
// completion) via the bookings table; the capacity trigger is the hard
// guard and a rejection becomes a "slot taken" retry.
//
// Deploy WITHOUT JWT verification — Meta sends no JWT; the encryption +
// signature are the auth:
//   supabase functions deploy whatsapp-flow-endpoint --project-ref "<project-ref>" --no-verify-jwt
//
// Env vars required:
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   (auto)
//   FLOW_PRIVATE_KEY   — RSA private key PEM (literal \n are normalised)
//   FLOW_PASSPHRASE    — passphrase for the private key
//   META_APP_SECRET    — for X-Hub-Signature-256 (shared with the webhook)
// ============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { realFirstName } from "../_shared/customerName.ts";
import {
  decryptFlowRequest,
  type DecryptedFlowRequest,
  type DecryptResult,
  type EncryptedFlowRequest,
  encryptFlowResponse,
  FlowDecryptError,
  verifyFlowSignature,
} from "../_shared/flowCrypto.ts";
import {
  addonOptions,
  availableGroupDateOptions,
  bookingGroupSummary,
  bookingRef,
  confirmGroupBooking,
  type FlowDb,
  formatDateLong,
  groupSlotOptions,
  listPetOptions,
  serviceName,
  serviceOptions,
} from "../_shared/flowBooking.ts";
import { type DogSize, slotLabel } from "../_shared/salonConstants.ts";
import { isInsideManageCutoff, visitStartInstant } from "../_shared/manageBooking.ts";
import { canRetryAnotherTime, mapDenialReason } from "../_shared/denialCopy.ts";
import {
  completeSession,
  createServiceClient,
  failSession,
  type FlowDogMeta,
  type FlowSessionRow,
  type FlowState,
  getActiveOwnedBookings,
  loadCommittedRescheduleReceipt,
  loadSession,
  makeFlowDb,
  saveSession,
} from "./db.ts";
import {
  gateFlowSession,
  handleRescheduleConfirm,
  reviewedBookingSnapshotsEqual,
} from "./rescheduleConfirm.ts";
import { clientErrorNotice } from "./clientError.ts";

// Reschedule fail-safe copy (the old booking is left untouched in these cases).
// Both are dead ends, so neither asks the customer to message us: the team is
// given a to-do (raiseFollowUpTodo) and the customer is told so.
const RESCHEDULE_CHANGED_MSG =
  "Looks like this booking has changed since you started, so I've passed it to the team. They'll message you here to sort it. 🐾";
const RESCHEDULE_CUTOFF_MSG =
  "This appointment is now within 24 hours, so I can't move it automatically here. I've passed it to the team and they'll message you here to sort it. 🐾";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { raiseFollowUpTodo } from "../_shared/staffFollowUp.ts";
import { createLogger, resolveRequestId } from "../_shared/log.ts";

const DATA_API_VERSION = "3.0";

function readPrivateKey(): string {
  const b64 = Deno.env.get("FLOW_PRIVATE_KEY_B64");
  if (b64) {
    try {
      return new TextDecoder().decode(
        Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)),
      );
    } catch {
      // fall through to FLOW_PRIVATE_KEY
    }
  }
  return (Deno.env.get("FLOW_PRIVATE_KEY") ?? "").replace(/\\n/g, "\n");
}

const FLOW_PRIVATE_KEY = readPrivateKey();
const FLOW_PASSPHRASE = Deno.env.get("FLOW_PASSPHRASE") ?? "";
const META_APP_SECRET = Deno.env.get("META_APP_SECRET") ?? "";

const NO_PETS_MSG =
  'We couldn\'t find a dog on your file yet. Reply "new" and we\'ll get you registered, then you can book.';
// Different situation, different answer: these customers ARE on file, so
// inviting them to register would create a duplicate. Their dogs just can't be
// booked online yet — a missing size, or a pregnancy we want to talk through
// (issue #682). Both are resolved by a human, not by the Flow.
const NO_BOOKABLE_PETS_MSG =
  "We just need to check something about your dog before booking online — please reply here and the team will sort it. 🐾";
// Every hidden dog is waiting on a size and the salon now has a to-do for it,
// so make the same promise the portal wizard makes: the team has been asked.
// Not used when any dog is hidden for another reason (a pregnancy needs a
// conversation first), so the message never promises more than is true.
const SIZE_CHECK_RAISED_MSG =
  "We just need to confirm your dog's size before you can book online — we've let the team know, and they'll message you here once it's set. 🐾";
const FINE_PRINT =
  "Prices start from the amount shown and may vary by coat condition. Final price is confirmed at the salon.";

function screenResponse(screen: string, data: Record<string, unknown>): unknown {
  return { version: DATA_API_VERSION, screen, data };
}

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function strArr(v: unknown): string[] {
  return Array.isArray(v) ? v.map((x) => String(x)) : [];
}

function dogsFromState(state: FlowState): Array<{ id: string; size: DogSize }> {
  const meta = state.dog_meta ?? {};
  return (state.dog_ids ?? [])
    .filter((id) => meta[id])
    .map((id) => ({ id, size: meta[id].size }));
}

function successResponse(
  bookingIds: string[],
  state: FlowState,
  opts: { rescheduled?: boolean } = {},
): unknown {
  const ref = bookingIds.length ? bookingRef(bookingIds[0]) : "SD-PENDING";
  const meta = state.dog_meta ?? {};
  const services = state.services ?? {};
  const lines: string[] = [];
  if (state.date) {
    const when = `${formatDateLong(state.date)}${state.drop_off ? ` at ${slotLabel(state.drop_off)}` : ""}`;
    lines.push(opts.rescheduled ? `Moved to ${when}` : when);
  }
  for (const id of state.dog_ids ?? []) {
    lines.push(`${meta[id]?.name ?? "Your dog"} — ${serviceName(services[id] ?? "")}`);
  }
  // ref_line is a whole-value binding (embedded ${data.booking_ref} won't
  // resolve); booking_ref is still passed for the completion-action payload.
  return screenResponse("SUCCESS", {
    booking_ref: ref,
    ref_line: `Your reference: ${ref}`,
    summary: lines.join("\n"),
  });
}

async function renderWelcome(session: FlowSessionRow, supabase: SupabaseClient): Promise<unknown> {
  let name = "";
  if (session.human_id) {
    const { data } = await supabase.from("humans").select("name").eq("id", session.human_id).maybeSingle();
    name = realFirstName((data as { name?: string } | null)?.name);
  }
  return screenResponse("WELCOME", {
    greeting: name ? `Hi ${name}! 🐾` : "Hi there! 🐾",
    intro: "Let's get your pup booked in for a fresh new groom.",
  });
}

/** Build any screen's data purely from session state (used by INIT/BACK and after each advance). */
async function buildScreen(
  target: string,
  session: FlowSessionRow,
  db: FlowDb,
  supabase: SupabaseClient,
): Promise<unknown> {
  const state = session.state;

  // Per-dog screens DOG_A..DOG_D: service + add-ons for the dog at that
  // position. Forward-only routing (Meta rejects loop-back edges), and screen
  // ids must be letters/underscores only (no digits) — so the position is the
  // letter A..D. Derived from the screen id, so it's correct on INIT/BACK too.
  if (target.startsWith("DOG_")) {
    const idx = target.charCodeAt(4) - 65; // 'A' -> 0
    const dogId = (state.dog_ids ?? [])[idx];
    const meta = dogId ? state.dog_meta?.[dogId] : undefined;
    if (!meta) return screenResponse("BOOKING_FAILED", { message: "Please start again." });
    const pricing = await db.getPricing();
    // Whole-value heading (Meta doesn't resolve embedded ${data.x} inside a
    // longer string — only a full-value binding).
    return screenResponse(target, {
      heading: `What's ${meta.name} in for? 🐾`,
      services: serviceOptions(meta.size, pricing),
      addons: addonOptions(),
    });
  }

  switch (target) {
    case "WELCOME":
      return renderWelcome(session, supabase);

    case "SELECT_PET": {
      const listing = session.human_id
        ? await listPetOptions(db, session.human_id)
        : { options: [], hiddenCount: 0, totalOnFile: 0, sizeChecksRaised: 0 };
      if (!listing.options.length) {
        return screenResponse("NO_PETS", {
          message: listing.totalOnFile === 0
            ? NO_PETS_MSG
            : listing.sizeChecksRaised === listing.hiddenCount
            ? SIZE_CHECK_RAISED_MSG
            : NO_BOOKABLE_PETS_MSG,
        });
      }
      return screenResponse("SELECT_PET", { pets: listing.options });
    }

    case "SELECT_DATE": {
      const dates = await availableGroupDateOptions(db, dogsFromState(state), new Date());
      if (!dates.length) {
        return screenResponse("BOOKING_FAILED", {
          message: "We've no availability in the next 60 days. Please message us and we'll help.",
        });
      }
      return screenResponse("SELECT_DATE", { dates });
    }

    case "SELECT_TIME": {
      const slots = await groupSlotOptions(db, dogsFromState(state), state.date ?? "");
      if (!slots.length) {
        return screenResponse("BOOKING_FAILED", {
          message: 'That day just filled up. Reply "book" to choose another day.',
        });
      }
      return screenResponse("SELECT_TIME", {
        date_label: state.date ? formatDateLong(state.date) : "",
        time_heading: state.date ? `Lovely — what time works on ${formatDateLong(state.date)}? 🐾` : "Pick a time",
        time_slots: slots,
        show_error: false,
        error_message: "",
      });
    }

    case "SELECT_TIME_RETRY": {
      const slots = await groupSlotOptions(db, dogsFromState(state), state.date ?? "");
      if (!slots.length) {
        return screenResponse("BOOKING_FAILED", {
          message: 'That day just filled up. Reply "book" to choose another day.',
        });
      }
      return screenResponse("SELECT_TIME_RETRY", {
        date_label: state.date ? formatDateLong(state.date) : "",
        time_heading: state.date ? `No worries — pick another time on ${formatDateLong(state.date)}` : "Pick another time",
        time_slots: slots,
        error_message: "That slot just got taken — please pick another.",
      });
    }

    case "CONFIRM": {
      const pricing = await db.getPricing();
      const meta = state.dog_meta ?? {};
      const services = state.services ?? {};
      const addons = state.addons ?? {};
      const dogs = (state.dog_ids ?? [])
        .filter((id) => meta[id])
        .map((id) => ({
          dogName: meta[id].name,
          serviceId: services[id] ?? "",
          size: meta[id].size,
          addons: addons[id] ?? [],
        }));
      return screenResponse("CONFIRM", {
        summary: bookingGroupSummary({ dogs, pricing, dateStr: state.date ?? "", dropOff: state.drop_off ?? "" }),
        fine_print: FINE_PRINT,
      });
    }

    case "NO_PETS":
      return screenResponse("NO_PETS", { message: NO_PETS_MSG });

    default:
      return screenResponse("BOOKING_FAILED", { message: "Please start again." });
  }
}

/**
 * Re-validate a reschedule's OLD visit at CONFIRM, against the frozen
 * snapshot. Returns ok, or a customer-safe fail-safe message. Runs BEFORE the
 * new booking is created so a changed/late old visit never spawns a new one.
 */
async function validateRescheduleOld(
  supabase: SupabaseClient,
  humanId: string,
  state: FlowState,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const sel = state.reschedule_group_id
    ? { groupId: state.reschedule_group_id, bookingDate: state.old_date }
    : { bookingId: state.reschedule_booking_id, bookingDate: state.old_date };
  const oldRows = await getActiveOwnedBookings(supabase, humanId, sel);
  if (!oldRows.length) return { ok: false, message: RESCHEDULE_CHANGED_MSG };

  const liveSnapshot = oldRows.map((row) => ({
    booking_id: row.id,
    dog_id: row.dog_id,
    booking_date: row.booking_date,
    slot: row.slot,
    service: row.service,
  }));
  const reviewedSnapshot = state.old_booking_snapshot ?? [];
  if (
    reviewedSnapshot.length === 0 ||
    !reviewedBookingSnapshotsEqual(liveSnapshot, reviewedSnapshot)
  ) {
    return { ok: false, message: RESCHEDULE_CHANGED_MSG };
  }

  // Same dogs as the snapshot?
  const dogSet = [...new Set(oldRows.map((r) => r.dog_id))].sort();
  const snapDogs = [...(state.dog_snapshot ?? [])].sort();
  if (dogSet.length !== snapDogs.length || dogSet.some((d, i) => d !== snapDogs[i])) {
    return { ok: false, message: RESCHEDULE_CHANGED_MSG };
  }
  // Same service per dog as the snapshot (the live OLD booking)?
  const svcSnap = state.service_snapshot ?? {};
  for (const r of oldRows) {
    if ((svcSnap[r.dog_id] ?? null) !== (r.service ?? null)) {
      return { ok: false, message: RESCHEDULE_CHANGED_MSG };
    }
  }
  // Defence-in-depth: the NEW booking's services (carried in the flow state)
  // must still equal the snapshot — a reschedule never changes the service.
  const curSvc = state.services ?? {};
  for (const k of new Set([...Object.keys(svcSnap), ...Object.keys(curSvc)])) {
    if (svcSnap[k] !== curSvc[k]) return { ok: false, message: RESCHEDULE_CHANGED_MSG };
  }
  // Did staff MOVE the old visit (date/slot) while the customer was choosing?
  // The frozen snapshot must still match the live earliest drop-off.
  if (state.old_date && state.old_slot) {
    const liveEarliest = oldRows.map((r) => `${r.booking_date}T${r.slot}`).sort()[0];
    if (liveEarliest !== `${state.old_date}T${state.old_slot}`) {
      return { ok: false, message: RESCHEDULE_CHANGED_MSG };
    }
  }
  // Still outside the 24h cut-off (use the earliest old slot, salon-local)?
  const earliest = oldRows
    .map((r) => visitStartInstant(r.booking_date, r.slot))
    .sort((a, b) => a.getTime() - b.getTime())[0];
  if (isInsideManageCutoff(earliest, new Date())) {
    return { ok: false, message: RESCHEDULE_CUTOFF_MSG };
  }
  return { ok: true };
}


// Log a capacity-prevented booking into booking_denials (report 2F). Awaited so
// the write lands before the edge function returns, but fully swallowed — a
// logging failure must NEVER change the flow's response to the customer.
async function logFlowDenial(
  supabase: SupabaseClient,
  session: FlowSessionRow,
  state: FlowState,
  message: string | undefined,
  alternativeShown: boolean,
  detailCode?: string,
): Promise<void> {
  try {
    const dogIds = state.dog_ids ?? [];
    const firstId = dogIds[0];
    await supabase.rpc("log_booking_denial", {
      p_reason_code: mapDenialReason(message, detailCode),
      p_source: "whatsapp_flow",
      p_requested_date: state.date ?? null,
      p_slot: state.drop_off ?? null,
      p_size: firstId ? state.dog_meta?.[firstId]?.size ?? null : null,
      p_service: firstId ? state.services?.[firstId] ?? null : null,
      p_dog_count: dogIds.length || null,
      p_reason_detail: message ?? null,
      p_alternative_shown: alternativeShown,
      p_alternative_taken: false,
      p_human_id: session.human_id,
    });
  } catch (err) {
    console.error("log_booking_denial (whatsapp_flow) failed:", err);
  }
}

async function handleConfirm(
  session: FlowSessionRow,
  state: FlowState,
  db: FlowDb,
  supabase: SupabaseClient,
  opts: { allowRetry?: boolean } = {},
): Promise<unknown> {
  const allowRetry = opts.allowRetry ?? true;
  const isReschedule = state.flow_mode === "reschedule";

  // Ordinary booking sessions retain the historical single-id marker. A
  // reschedule must use its durable receipt so a multi-dog replay returns all
  // replacement ids.
  if (!isReschedule && session.booking_id) {
    return successResponse([session.booking_id], state);
  }

  if (isReschedule) {
    const result = await handleRescheduleConfirm({
      inMemorySession: {
        flowToken: session.flow_token,
        status: session.status,
      },
      loadCommittedReceipt: () =>
        session.human_id
          ? loadCommittedRescheduleReceipt(supabase, session.flow_token, session.human_id)
          : Promise.resolve(null),
      runAtomicReschedule: async () => {
        const dogIds = state.dog_ids ?? [];
        const services = state.services ?? {};
        const addons = state.addons ?? {};
        if (
          !session.human_id || !dogIds.length || dogIds.length > 4 ||
          !state.date || !state.drop_off || !dogIds.every((id) => services[id])
        ) {
          return {
            ok: false as const,
            kind: "error" as const,
            message: "Some details were missing. Please start again.",
          };
        }

        if (
          !(state.dog_snapshot?.length) ||
          !(state.reschedule_group_id || state.reschedule_booking_id) ||
          !state.service_snapshot ||
          !(state.old_booking_ids?.length) ||
          !(state.old_booking_snapshot?.length)
        ) {
          return {
            ok: false as const,
            kind: "old_visit_unavailable" as const,
            message: RESCHEDULE_CHANGED_MSG,
          };
        }

        const validation = await validateRescheduleOld(supabase, session.human_id, state);
        if (!validation.ok) {
          return {
            ok: false as const,
            kind: "old_visit_unavailable" as const,
            message: validation.message,
          };
        }

        return confirmGroupBooking(db, {
          humanId: session.human_id,
          dateStr: state.date,
          dropOff: state.drop_off,
          dogs: dogIds.map((id) => ({
            dogId: id,
            serviceId: services[id],
            addons: addons[id] ?? [],
          })),
          replaces: {
            groupId: state.reschedule_group_id ?? null,
            bookingId: state.reschedule_booking_id ?? null,
            expectedOldIds: state.old_booking_ids,
            flowToken: session.flow_token,
            expectedOldDate: state.old_date ?? null,
            expectedOldSlot: state.old_slot ?? null,
            expectedServices: state.service_snapshot,
            expectedOldSnapshot: state.old_booking_snapshot,
          },
        });
      },
      // The SQL transaction already marks the session completed. This
      // conditional endpoint write only preserves compatibility for older
      // deployments and cannot demote or partially redefine the result.
      completeSession: async (bookingIds) => {
        if (bookingIds[0]) {
          await completeSession(supabase, session.flow_token, bookingIds[0]);
        }
      },
      failSession: () => failSession(supabase, session.flow_token),
    });

    if (result.ok) {
      return successResponse(result.bookingIds, state, { rescheduled: true });
    }

    if (result.kind === "old_visit_unavailable") {
      await logFlowDenial(supabase, session, state, result.detail ?? result.message, false, result.detailCode);
      await raiseFollowUpTodo(
        supabase,
        session.human_id,
        result.message === RESCHEDULE_CUTOFF_MSG ? "flow_reschedule_cutoff" : "flow_booking_changed",
      );
      return screenResponse("BOOKING_FAILED", {
        message: result.message === RESCHEDULE_CUTOFF_MSG
          ? RESCHEDULE_CUTOFF_MSG
          : RESCHEDULE_CHANGED_MSG,
      });
    }

    // Only offer other times when another time could actually resolve this
    // refusal (issue #680) AND there is genuinely something else to offer.
    if (result.kind === "slot_taken" && allowRetry && canRetryAnotherTime(result.detail, result.detailCode)) {
      const slots = await groupSlotOptions(db, dogsFromState(state), state.date ?? "");
      if (slots.length) {
        await logFlowDenial(supabase, session, state, result.detail ?? result.message, true, result.detailCode);
        await saveSession(supabase, session.flow_token, {
          screen: "SELECT_TIME_RETRY",
          state,
        });
        return screenResponse("SELECT_TIME_RETRY", {
          date_label: state.date ? formatDateLong(state.date) : "",
          time_heading: state.date
            ? `No worries — pick another time on ${formatDateLong(state.date)}`
            : "Pick another time",
          time_slots: slots,
          error_message: result.message,
        });
      }
      // No alternatives left. The old fallback re-offered the very slot that
      // just failed; ending on BOOKING_FAILED is the honest answer.
    }

    // Terminal now: either not retryable, or nothing left to offer.
    // rescheduleConfirm deliberately leaves a slot_taken session active for a
    // retry, so declining one here means the endpoint must close it.
    if (result.kind === "slot_taken") {
      await failSession(supabase, session.flow_token);
    }
    await logFlowDenial(supabase, session, state, result.detail ?? result.message, false, result.detailCode);
    return screenResponse("BOOKING_FAILED", {
      message: result.message ?? "Couldn't save the booking.",
    });
  }

  const dogIds = state.dog_ids ?? [];
  const services = state.services ?? {};
  const addons = state.addons ?? {};
  if (
    !session.human_id || !dogIds.length || dogIds.length > 4 ||
    !state.date || !state.drop_off || !dogIds.every((id) => services[id])
  ) {
    return screenResponse("BOOKING_FAILED", { message: "Some details were missing. Please start again." });
  }

  const res = await confirmGroupBooking(db, {
    humanId: session.human_id,
    dateStr: state.date,
    dropOff: state.drop_off,
    dogs: dogIds.map((id) => ({ dogId: id, serviceId: services[id], addons: addons[id] ?? [] })),
  });

  if (res.ok) {
    // Store the first ordinary-booking id as the historical idempotency marker
    // for re-confirms.
    await completeSession(supabase, session.flow_token, res.bookingIds[0]);
    return successResponse(res.bookingIds, state);
  }

  // Defensive fallback for an adapter that reports a reschedule-only error on
  // this ordinary booking path.
  if (res.kind === "old_visit_unavailable") {
    await logFlowDenial(supabase, session, state, res.detail ?? res.message, false, res.detailCode);
    await raiseFollowUpTodo(supabase, session.human_id, "flow_booking_changed");
    await failSession(supabase, session.flow_token);
    return screenResponse("BOOKING_FAILED", { message: RESCHEDULE_CHANGED_MSG });
  }

  // Capacity-prevented and another time could fix it — offer the other times,
  // but only if there actually are some (issue #680).
  if (res.kind === "slot_taken" && allowRetry && canRetryAnotherTime(res.detail, res.detailCode)) {
    const slots = await groupSlotOptions(db, dogsFromState(state), state.date);
    if (slots.length) {
      await logFlowDenial(supabase, session, state, res.detail ?? res.message, true, res.detailCode);
      await saveSession(supabase, session.flow_token, { screen: "SELECT_TIME_RETRY", state });
      return screenResponse("SELECT_TIME_RETRY", {
        date_label: formatDateLong(state.date),
        time_heading: `No worries — pick another time on ${formatDateLong(state.date)}`,
        time_slots: slots,
        error_message: res.message,
      });
    }
  }

  // Hard rejection (no retry offered) — capacity-prevented demand, logged best-effort.
  await logFlowDenial(supabase, session, state, res.detail ?? res.message, false, res.detailCode);
  await failSession(supabase, session.flow_token);
  return screenResponse("BOOKING_FAILED", { message: res.message });
}

async function handleDataExchange(
  req: DecryptedFlowRequest,
  session: FlowSessionRow,
  db: FlowDb,
  supabase: SupabaseClient,
): Promise<unknown> {
  const token = session.flow_token;
  const state: FlowState = { ...session.state };
  const data = req.data ?? {};
  const current = req.screen ?? session.screen ?? "WELCOME";

  if (current === "CONFIRM") {
    return handleConfirm(session, state, db, supabase);
  }

  if (current === "SELECT_TIME_RETRY") {
    state.drop_off = str(data.slot);
    await saveSession(supabase, token, { screen: "SELECT_TIME_RETRY", state });
    return handleConfirm({ ...session, state }, state, db, supabase, { allowRetry: false });
  }

  // Per-dog screen submit: store this dog's service + add-ons, then advance to
  // the next selected dog (DOG_A→DOG_B…) or on to SELECT_DATE.
  if (current.startsWith("DOG_")) {
    const idx = current.charCodeAt(4) - 65; // 'A' -> 0
    const dogId = (state.dog_ids ?? [])[idx];
    if (dogId) {
      state.services = { ...(state.services ?? {}), [dogId]: str(data.service) };
      state.addons = { ...(state.addons ?? {}), [dogId]: strArr(data.addons) };
    }
    const next = idx + 1;
    const nextScreen = next < (state.dog_ids ?? []).length
      ? `DOG_${String.fromCharCode(65 + next)}`
      : "SELECT_DATE";
    await saveSession(supabase, token, { screen: nextScreen, state });
    return buildScreen(nextScreen, { ...session, state }, db, supabase);
  }

  let target: string;
  switch (current) {
    case "WELCOME": {
      // Reschedule: dogs + services are pre-seeded — skip pet + per-dog
      // screens and go straight to picking a new day/time.
      if (state.flow_mode === "reschedule" && (state.dog_ids?.length ?? 0) > 0) {
        target = "SELECT_DATE";
        break;
      }
      const listing = session.human_id
        ? await listPetOptions(db, session.human_id)
        : { options: [], hiddenCount: 0, totalOnFile: 0, sizeChecksRaised: 0 };
      target = listing.options.length ? "SELECT_PET" : "NO_PETS";
      break;
    }
    case "SELECT_PET": {
      // Multi-select: validate ownership + pin name/size for each chosen dog.
      const ids = strArr(data.dog_ids);
      const meta: Record<string, FlowDogMeta> = {};
      const ordered: string[] = [];
      for (const id of ids) {
        const dog = await db.getDogById(id);
        if (dog && dog.human_id === session.human_id) {
          meta[id] = { name: dog.name, size: dog.size };
          ordered.push(id);
        }
      }
      if (!ordered.length || ordered.length > 4) {
        // Re-ask rather than trust a stray/empty/oversized selection.
        await saveSession(supabase, token, { screen: "SELECT_PET", state });
        return buildScreen("SELECT_PET", { ...session, state }, db, supabase);
      }
      state.dog_ids = ordered;
      state.dog_meta = meta;
      state.services = {};
      state.addons = {};
      target = "DOG_A";
      break;
    }
    case "SELECT_DATE":
      state.date = str(data.date);
      target = "SELECT_TIME";
      break;
    case "SELECT_TIME":
      state.drop_off = str(data.slot);
      target = "CONFIRM";
      break;
    default:
      target = "WELCOME";
  }

  await saveSession(supabase, token, { screen: target, state });
  return buildScreen(target, { ...session, state }, db, supabase);
}

async function handleFlow(req: DecryptedFlowRequest): Promise<unknown> {
  // Health check — Meta pings the endpoint periodically.
  if (req.action === "ping") {
    return { version: DATA_API_VERSION, data: { status: "active" } };
  }

  // Client-reported error notification — log it, then acknowledge per Meta's spec.
  const clientError = clientErrorNotice(req);
  if (clientError) {
    console.warn(clientError);
    return { version: DATA_API_VERSION, data: { acknowledged: true } };
  }

  const token = req.flow_token;
  if (!token) {
    return screenResponse("BOOKING_FAILED", { message: "Session expired. Please start again." });
  }

  const supabase = createServiceClient();
  const session = await loadSession(supabase, token);
  if (!session) {
    return screenResponse("BOOKING_FAILED", {
      message: 'This booking session has expired. Reply "book" to start again.',
    });
  }
  const sessionGate = await gateFlowSession({
    session: {
      flowMode: session.state.flow_mode,
      status: session.status,
    },
    expired: new Date(session.expires_at) < new Date(),
    loadCommittedReceipt: () =>
      session.human_id
        ? loadCommittedRescheduleReceipt(supabase, session.flow_token, session.human_id)
        : Promise.resolve(null),
  });
  if (sessionGate.action === "replay") {
    return successResponse(sessionGate.bookingIds, session.state, { rescheduled: true });
  }
  if (sessionGate.action === "reject") {
    return screenResponse("BOOKING_FAILED", {
      message: 'This booking session has expired. Reply "book" to start again.',
    });
  }

  const db = makeFlowDb(supabase);

  if (req.action === "INIT") {
    // Always render WELCOME on INIT (proven booking behaviour). Reschedule
    // opens on WELCOME too and routes WELCOME→SELECT_DATE on Continue, so it
    // doesn't need INIT to land elsewhere.
    return renderWelcome(session, supabase);
  }
  if (req.action === "BACK") {
    return buildScreen(req.screen ?? session.screen ?? "WELCOME", session, db, supabase);
  }
  return handleDataExchange(req, session, db, supabase);
}

serve(async (req) => {
  // AE-06: structured, allowlisted logging for the request-level faults below.
  const log = createLogger("whatsapp-flow-endpoint", resolveRequestId(req.headers.get("x-request-id")));
  if (req.method === "GET") {
    // Health check only — never expose key material or config.
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }

  const rawBody = new Uint8Array(await req.arrayBuffer());

  // Verify the signature (defence-in-depth on top of the encryption).
  // Meta always sends X-Hub-Signature-256, so when the app secret is
  // configured a missing header is rejected too — otherwise omitting the
  // header would skip the HMAC check entirely (AUDIT-4). Only when the
  // secret is unset do the RSA envelope + flow_token session lookup
  // remain the sole auth.
  const sigHeader = req.headers.get("x-hub-signature-256");
  if (META_APP_SECRET && !sigHeader) {
    console.warn("whatsapp-flow-endpoint: missing X-Hub-Signature-256");
    return new Response("missing signature", { status: 401 });
  }
  if (sigHeader && META_APP_SECRET && !verifyFlowSignature(rawBody, sigHeader, META_APP_SECRET)) {
    console.warn("whatsapp-flow-endpoint: invalid X-Hub-Signature-256");
    return new Response("invalid signature", { status: 401 });
  }

  let envelope: EncryptedFlowRequest;
  try {
    envelope = JSON.parse(new TextDecoder().decode(rawBody)) as EncryptedFlowRequest;
  } catch {
    return new Response("bad request", { status: 400 });
  }

  let decryptResult: DecryptResult;
  try {
    decryptResult = await decryptFlowRequest(envelope, FLOW_PRIVATE_KEY, FLOW_PASSPHRASE);
  } catch (err) {
    // 421 tells WhatsApp to refresh our public key and retry.
    const detail = err instanceof FlowDecryptError ? err.message : String(err);
    const cause = err instanceof FlowDecryptError && err.cause ? String((err.cause as Error)?.message ?? err.cause) : null;
    const sizes = {
      encrypted_aes_key_b64: envelope.encrypted_aes_key?.length ?? 0,
      encrypted_aes_key_bytes: envelope.encrypted_aes_key
        ? Math.floor((envelope.encrypted_aes_key.length * 3) / 4)
        : 0,
      initial_vector_b64: envelope.initial_vector?.length ?? 0,
      encrypted_flow_data_b64: envelope.encrypted_flow_data?.length ?? 0,
    };
    // The structured line is what reaches monitoring. The key/IV sizes are a
    // diagnostic for key-rotation faults and are not allowlisted fields, so
    // they stay on a separate plain line.
    log.error("decrypt_failed", { step: "decrypt" }, { err });
    console.warn("whatsapp-flow-endpoint: decryption detail", detail, cause, sizes);
    // 421 tells WhatsApp to refresh our public key and retry. Body is kept
    // generic — the full detail/cause/sizes stay in the server log above.
    return new Response("decryption failed", { status: 421 });
  }

  const { aesKey, initialVector } = decryptResult;
  try {
    const responseObj = await handleFlow(decryptResult.decrypted);
    const encrypted = encryptFlowResponse(responseObj, aesKey, initialVector);
    return new Response(encrypted, { status: 200, headers: { "Content-Type": "text/plain" } });
  } catch (err) {
    log.error("handler_error", { step: "handle_flow" }, { err });
    const fallback = screenResponse("BOOKING_FAILED", {
      message: "Sorry, something went wrong. Please message us and we'll help.",
    });
    const encrypted = encryptFlowResponse(fallback, aesKey, initialVector);
    return new Response(encrypted, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
});
