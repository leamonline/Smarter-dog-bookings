// Staff card payment on the counter Square Terminal.
//
//   config  → is the Terminal switched on and paired?
//   start   → open one attempt for a ready dog, send the amount to the Terminal
//   status  → read an existing attempt and report settlement or staff review
//   cancel  → ask Square to take the amount off the Terminal
//   find    → the latest attempt for one booking, for a screen that lost the
//             answer to start or did not send the card itself
//   open    → every attempt still holding a booking, for a screen just opened
//   checked → staff looked at the Terminal and the card was not charged
//
// The webhook and this handler both call record_square_terminal_checkout.
// Its locked decision is authoritative. A verified receipt can require review
// before checkout, or arrive after another payment was already recorded.
//
// Auth: the caller's own session via auth.getUser(), then is_staff() under
// that same token. A missing Origin is allowed (the iPhone app). A present
// Origin that is not on the allowlist is refused. Nothing reaches a Terminal
// unless SQUARE_TERMINAL_ENABLED is "true".

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";
import {
  cancelReasonFromError,
  cancelTerminalCheckout,
  createTerminalCheckout,
  getTerminalCheckout,
  isExpiredAttempt,
  isTimedOutAttempt,
  TERMINAL_MAX_PENCE,
  TERMINAL_OPEN_STATUSES,
  type TerminalCheckoutResult,
  terminalConfigured,
  terminalDeviceId,
  terminalEnabled,
} from "../_shared/squareTerminal.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ALLOWED_ORIGINS = buildAllowedOrigins("SQUARE_TERMINAL_ALLOWED_ORIGINS");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Stable DETAIL codes from begin_square_terminal_checkout. */
const BEGIN_REFUSALS: Record<string, { status: number; reason: string }> = {
  terminal_bad_amount: { status: 400, reason: "that amount cannot be taken" },
  terminal_booking_not_found: { status: 404, reason: "booking not found" },
  terminal_not_ready: { status: 409, reason: "only a dog that is ready to go home can be checked out" },
  terminal_already_paid: { status: 409, reason: "this booking is already paid" },
  terminal_review_required: { status: 409, reason: "check the recorded Terminal payment before taking payment again" },
  terminal_in_progress: { status: 409, reason: "this booking is already waiting on the Terminal" },
};

export type TerminalBody =
  | { action: "config" }
  | { action: "open" }
  | { action: "find"; bookingId: string }
  | { action: "start"; bookingId: string; amountPence: number }
  | { action: "status"; checkoutId: string }
  | { action: "cancel"; checkoutId: string }
  | { action: "checked"; checkoutId: string };

export function validateTerminalBody(
  body: unknown,
): { ok: true; value: TerminalBody } | { ok: false; reason: string } {
  if (!body || typeof body !== "object") return { ok: false, reason: "invalid body" };
  const record = body as Record<string, unknown>;
  switch (record.action) {
    case "config":
    case "open":
      return { ok: true, value: { action: record.action } };
    case "find": {
      const bookingId = typeof record.bookingId === "string" ? record.bookingId.trim() : "";
      if (!UUID.test(bookingId)) return { ok: false, reason: "booking not found" };
      return { ok: true, value: { action: "find", bookingId } };
    }
    case "start": {
      const bookingId = typeof record.bookingId === "string" ? record.bookingId.trim() : "";
      const amountPence = record.amountPence;
      if (!UUID.test(bookingId)) return { ok: false, reason: "booking not found" };
      if (typeof amountPence !== "number" || !Number.isInteger(amountPence) ||
          amountPence < 1 || amountPence > TERMINAL_MAX_PENCE) {
        return { ok: false, reason: "that amount cannot be taken" };
      }
      return { ok: true, value: { action: "start", bookingId, amountPence } };
    }
    case "status":
    case "cancel":
    case "checked": {
      const checkoutId = typeof record.checkoutId === "string" ? record.checkoutId.trim() : "";
      if (!UUID.test(checkoutId)) return { ok: false, reason: "checkout not found" };
      return { ok: true, value: { action: record.action, checkoutId } };
    }
    default:
      return { ok: false, reason: "action must be config, open, find, start, status, cancel or checked" };
  }
}

type RpcError = { message: string; code?: string; details?: string } | null;

interface UserClientLike {
  auth: {
    getUser(): Promise<{ data: { user: { id: string } | null } | null; error: unknown }>;
  };
  rpc(fn: "is_staff"): Promise<{ data: unknown; error: RpcError }>;
}

export interface AttemptRow {
  id: string;
  booking_id: string;
  square_checkout_id: string | null;
  device_id: string;
  amount_pence: number;
  status: string;
  taken_pence: number | null;
  outcome: string | null;
  error: string | null;
  created_at: string;
  staff_checked_at: string | null;
}

export interface AdminClientLike {
  rpc(
    fn: "begin_square_terminal_checkout" | "record_square_terminal_checkout" | "confirm_square_terminal_checked",
    args: Record<string, unknown>,
  ): Promise<{ data: unknown; error: RpcError }>;
  readAttempt(id: string): Promise<{ data: AttemptRow | null; error: RpcError }>;
  latestAttempt(bookingId: string): Promise<{ data: AttemptRow | null; error: RpcError }>;
  openAttempts(): Promise<{ data: AttemptRow[] | null; error: RpcError }>;
}

export interface TerminalDeps {
  makeUserClient(authHeader: string): UserClientLike;
  makeAdminClient(): AdminClientLike;
  create(input: { attemptId: string; amountPence: number; deviceId: string; note: string }): Promise<TerminalCheckoutResult>;
  get(checkoutId: string): Promise<TerminalCheckoutResult>;
  cancel(checkoutId: string): Promise<TerminalCheckoutResult>;
}

function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...buildCorsHeaders(req, ALLOWED_ORIGINS), "Content-Type": "application/json" },
  });
}

const ATTEMPT_COLUMNS =
  "id, booking_id, square_checkout_id, device_id, amount_pence, status, taken_pence, outcome, error, created_at, staff_checked_at";

/**
 * How old an unresolved attempt must be before staff can confirm they checked
 * the Terminal. The database (20261224100000) holds other payments until then,
 * and after it until they do.
 */
const PAYMENT_HOLD_MS = 10 * 60_000;

const defaultDeps: TerminalDeps = {
  makeUserClient: (authHeader) =>
    createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    }) as unknown as UserClientLike,
  makeAdminClient: () => {
    const client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    return {
      rpc: (fn, args) => client.rpc(fn, args) as unknown as Promise<{ data: unknown; error: RpcError }>,
      readAttempt: (id) =>
        client.from("square_terminal_checkouts")
          .select(ATTEMPT_COLUMNS)
          .eq("id", id)
          .maybeSingle() as unknown as Promise<{ data: AttemptRow | null; error: RpcError }>,
      latestAttempt: (bookingId) =>
        client.from("square_terminal_checkouts")
          .select(ATTEMPT_COLUMNS)
          .eq("booking_id", bookingId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle() as unknown as Promise<{ data: AttemptRow | null; error: RpcError }>,
      openAttempts: () =>
        client.from("square_terminal_checkouts")
          .select(ATTEMPT_COLUMNS)
          .is("staff_checked_at", null)
          .or(`status.in.(${TERMINAL_OPEN_STATUSES.join(",")}),and(status.eq.CANCELED,error.ilike."cancelled: timed_out")`)
          .order("created_at", { ascending: false })
          .limit(200) as unknown as Promise<
            { data: AttemptRow[] | null; error: RpcError }
          >,
    };
  },
  create: (input) => createTerminalCheckout(input),
  get: (checkoutId) => getTerminalCheckout(checkoutId),
  cancel: (checkoutId) => cancelTerminalCheckout(checkoutId),
};

function isOpen(status: string): boolean {
  return (TERMINAL_OPEN_STATUSES as readonly string[]).includes(status);
}

function holdExpiresAtIso(createdAt: unknown): string | null {
  if (typeof createdAt !== "string") return null;
  const parsed = Date.parse(createdAt);
  return Number.isFinite(parsed) ? new Date(parsed + PAYMENT_HOLD_MS).toISOString() : null;
}

/** What the phone needs to show: still waiting, timed out, paid, or not taken. */
function view(row: Record<string, unknown>, checkoutId: string) {
  const status = String(row.status ?? "PENDING");
  const error = typeof row.error === "string" ? row.error : null;
  return {
    ok: true,
    checkoutId,
    bookingId: row.booking_id ?? null,
    status,
    finished: !isOpen(status),
    // Square can finish while the salon checkout must remain on hold.
    paid: status === "COMPLETED" && row.outcome === "settled" &&
      typeof row.taken_pence === "number" && Number.isSafeInteger(row.taken_pence) &&
      row.taken_pence > 0 && row.taken_pence === row.amount_pence,
    amountPence: row.amount_pence ?? null,
    takenPence: row.taken_pence ?? null,
    // settled | amount_mismatch | already_paid | booking_gone, once COMPLETED
    outcome: row.outcome ?? null,
    cancelReason: status === "CANCELED" ? cancelReasonFromError(error) : null,
    expired: isExpiredAttempt({ status, error }),
    holdExpiresAt: holdExpiresAtIso(row.created_at),
  };
}

async function record(
  admin: AdminClientLike,
  checkoutId: string,
  result: TerminalCheckoutResult,
): Promise<{ data: Record<string, unknown> | null; error: RpcError }> {
  const recorded = await admin.rpc("record_square_terminal_checkout", {
    p_checkout_id: checkoutId,
    p_square_checkout_id: result.id ?? "",
    p_status: result.status ?? "",
    p_square_payment_id: result.paymentId ?? "",
    p_taken_pence: result.amountPence,
    p_error: result.error ?? "",
  });
  const row = recorded.data as Record<string, unknown> | null;
  return { data: row?.found === true ? row : null, error: recorded.error };
}

/** Square has not said how this attempt ended, or said it timed out, which can still be paid. */
function isUnresolved(row: { status: string; error?: string | null }): boolean {
  return isOpen(row.status) || isTimedOutAttempt(row);
}

function isHoldingAttempt(row: AttemptRow): boolean {
  return !row.staff_checked_at && isUnresolved(row);
}

function rowView(row: AttemptRow) {
  return view(row as unknown as Record<string, unknown>, row.id);
}

/** A missing Square ID never authorises another Create, even when cancelling. */
async function takeOff(deps: TerminalDeps, squareId: string): Promise<TerminalCheckoutResult> {
  const cancelled = await deps.cancel(squareId);
  // A refusal to cancel can mean the payment just completed.
  if (cancelled.status || cancelled.error === "payment_unverified") return cancelled;
  return await deps.get(squareId);
}

const unknownPayment = {
  body: {
    ok: false,
    code: "terminal_review_required",
    reason: "could not verify this payment. Check Square before taking any other payment",
  },
  status: 409,
};

/** A staff check alone cannot turn an unsuccessful lookup into proof of non-payment. */
async function confirmChecked(
  deps: TerminalDeps,
  admin: AdminClientLike,
  row: AttemptRow,
  staffUserId: string,
): Promise<{ body: Record<string, unknown>; status: number }> {
  const cleared = { ...rowView(row), cleared: true };
  if (row.staff_checked_at && row.status !== "COMPLETED") return { body: cleared, status: 200 };
  if (!isUnresolved(row)) return { body: rowView(row), status: 200 };
  if (Date.now() - Date.parse(row.created_at) < PAYMENT_HOLD_MS) {
    return { body: { ok: false, reason: "too soon to confirm this payment" }, status: 409 };
  }

  const id = row.square_checkout_id;
  if (!id) return unknownPayment;
  const fresh = isOpen(row.status) ? await takeOff(deps, id) : await deps.get(id);
  const recorded = await record(admin, row.id, fresh);
  if (recorded.error || !recorded.data) {
    return { body: { ok: false, reason: "could not record the card payment" }, status: 500 };
  }
  const now = {
    status: String(recorded.data.status ?? row.status),
    error: typeof recorded.data.error === "string" ? recorded.data.error : null,
  };
  // A racing webhook may already have settled the attempt or raised a case.
  if (!isUnresolved(now)) return { body: view(recorded.data, row.id), status: 200 };
  if (recorded.data.ignored || fresh.id !== id || fresh.status !== "CANCELED" ||
    !isTimedOutAttempt({ status: fresh.status, error: fresh.error }) || !isTimedOutAttempt(now)) {
    return unknownPayment;
  }

  const confirmed = await admin.rpc("confirm_square_terminal_checked", {
    p_checkout_id: row.id,
    p_staff_user_id: staffUserId,
  });
  if (!confirmed.error && confirmed.data === "checked") {
    return { body: { ...view(recorded.data, row.id), cleared: true }, status: 200 };
  }
  if (!confirmed.error && confirmed.data === "unverified") return unknownPayment;
  if (!confirmed.error && confirmed.data === "resolved") {
    // The webhook got there first.
    const latest = await admin.readAttempt(row.id);
    if (latest.data) return { body: rowView(latest.data), status: 200 };
  }
  return { body: { ok: false, reason: "could not save the check" }, status: 500 };
}

export function createSquareTerminalHandler(deps: TerminalDeps = defaultDeps) {
  return async function handleSquareTerminal(req: Request): Promise<Response> {
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: buildCorsHeaders(req, ALLOWED_ORIGINS) });
    }
    if (req.method !== "POST") return json(req, { ok: false, reason: "method not allowed" }, 405);

    const origin = req.headers.get("origin");
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return json(req, { ok: false, reason: "origin not allowed" }, 403);
    }

    const authHeader = req.headers.get("authorization");
    if (!authHeader) return json(req, { ok: false, reason: "missing authorization" }, 401);

    let parsed: unknown;
    try {
      parsed = await req.json();
    } catch {
      return json(req, { ok: false, reason: "invalid body" }, 400);
    }
    const input = validateTerminalBody(parsed);
    if (!input.ok) return json(req, { ok: false, reason: input.reason }, 400);

    const userClient = deps.makeUserClient(authHeader);
    const { data: userRes, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userRes?.user) return json(req, { ok: false, reason: "invalid token" }, 401);

    const { data: staffCheck, error: staffErr } = await userClient.rpc("is_staff");
    if (staffErr) return json(req, { ok: false, reason: "staff check failed" }, 500);
    if (!staffCheck) return json(req, { ok: false, reason: "not staff" }, 403);

    const body = input.value;
    if (body.action === "config") {
      return json(req, { ok: true, enabled: terminalEnabled() && terminalConfigured() });
    }

    const admin = deps.makeAdminClient();

    if (body.action === "open") {
      const open = await admin.openAttempts();
      if (open.error || !open.data) return json(req, { ok: false, reason: "could not read the card payments" }, 500);
      return json(req, { ok: true, attempts: open.data.filter(isHoldingAttempt).map(rowView) });
    }

    if (body.action === "find") {
      const latest = await admin.latestAttempt(body.bookingId);
      if (latest.error) return json(req, { ok: false, reason: "could not read the card payment" }, 500);
      // An attempt staff have already cleared says nothing about a new one.
      const cleared = latest.data?.staff_checked_at && isUnresolved(latest.data);
      return json(req, { ok: true, attempt: latest.data && !cleared ? rowView(latest.data) : null });
    }

    if (body.action === "start") {
      // Status and cancel still run when the switch is off, so an attempt
      // already on the Terminal can always finish or be taken off.
      if (!terminalEnabled()) return json(req, { ok: false, reason: "the card Terminal is switched off" }, 403);
      if (!terminalConfigured()) return json(req, { ok: false, reason: "the card Terminal is not set up" }, 503);

      const deviceId = terminalDeviceId();
      const begun = await admin.rpc("begin_square_terminal_checkout", {
        p_booking_id: body.bookingId,
        p_amount_pence: body.amountPence,
        p_device_id: deviceId,
        p_staff_user_id: userRes.user.id,
      });
      if (begun.error || typeof begun.data !== "string") {
        const code = begun.error?.details ?? "";
        const refusal = BEGIN_REFUSALS[code];
        if (refusal) return json(req, { ok: false, code, reason: refusal.reason }, refusal.status);
        return json(req, { ok: false, reason: "could not start the card payment" }, 500);
      }
      const checkoutId = begun.data;

      const sent = await deps.create({
        attemptId: checkoutId,
        amountPence: body.amountPence,
        deviceId,
        note: "Smarter Dog grooming",
      });
      // Leave unknown outcomes pending. A webhook can supply a missing ID.
      const recorded = await record(admin, checkoutId, sent);
      if (recorded.error || !recorded.data) {
        return json(req, { ok: false, reason: "could not record the card payment" }, 500);
      }
      if (recorded.data.status === "FAILED") {
        return json(req, { ...view(recorded.data, checkoutId), ok: false, reason: "the Terminal refused the payment" }, 502);
      }
      return json(req, view(recorded.data, checkoutId));
    }

    const read = await admin.readAttempt(body.checkoutId);
    if (read.error) return json(req, { ok: false, reason: "could not read the card payment" }, 500);
    if (!read.data) return json(req, { ok: false, reason: "checkout not found" }, 404);
    const row = read.data;

    if (body.action === "checked") {
      const answer = await confirmChecked(deps, admin, row, userRes.user.id);
      return json(req, answer.body, answer.status);
    }

    // A timed-out or auto-expired checkout can still complete later at Square;
    // allow Check again (status) to re-query Square without ever calling cancel.
    const canRecheckClosed = body.action === "status" &&
      Boolean(row.square_checkout_id) &&
      (isTimedOutAttempt(row) || isExpiredAttempt(row));
    if (!isOpen(row.status) && !canRecheckClosed) return json(req, rowView(row));

    if (!row.square_checkout_id) return json(req, rowView(row));
    const fresh = body.action === "cancel"
      ? await takeOff(deps, row.square_checkout_id)
      : await deps.get(row.square_checkout_id);
    const recorded = await record(admin, row.id, fresh);
    if (recorded.error || !recorded.data) {
      return json(req, { ok: false, reason: "could not record the card payment" }, 500);
    }
    return json(req, view(recorded.data, row.id));
  };
}

export const handleSquareTerminal = createSquareTerminalHandler();
