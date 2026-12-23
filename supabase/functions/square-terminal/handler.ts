// Staff card payment on the counter Square Terminal.
//
//   config  → is the Terminal switched on and paired?
//   start   → open one attempt for a ready dog, send the amount to the Terminal
//   status  → read the attempt (and Square), settle the booking once paid
//   cancel  → ask Square to take the amount off the Terminal
//   find    → the latest attempt for one booking, for a screen that lost the
//             answer to start or did not send the card itself
//   open    → every attempt still holding a booking, for a screen just opened
//
// The booking is settled by record_square_terminal_checkout in ONE update,
// exactly as the manual "Card" check-out writes it. The webhook
// (square-deposit-webhook, terminal.checkout.updated) calls the same function,
// so whichever arrives first settles it and the other changes nothing.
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
  terminal_in_progress: { status: 409, reason: "this booking is already waiting on the Terminal" },
};

export type TerminalBody =
  | { action: "config" }
  | { action: "open" }
  | { action: "find"; bookingId: string }
  | { action: "start"; bookingId: string; amountPence: number }
  | { action: "status"; checkoutId: string }
  | { action: "cancel"; checkoutId: string };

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
    case "cancel": {
      const checkoutId = typeof record.checkoutId === "string" ? record.checkoutId.trim() : "";
      if (!UUID.test(checkoutId)) return { ok: false, reason: "checkout not found" };
      return { ok: true, value: { action: record.action, checkoutId } };
    }
    default:
      return { ok: false, reason: "action must be config, open, find, start, status or cancel" };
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
}

export interface AdminClientLike {
  rpc(
    fn: "begin_square_terminal_checkout" | "record_square_terminal_checkout",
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
  "id, booking_id, square_checkout_id, device_id, amount_pence, status, taken_pence, outcome, error, created_at";

/**
 * How long an attempt Square never answered may be sent again and left for a
 * card. After that it is only sent again to learn its id and take it off. Square
 * drops an unanswered checkout five minutes after it is created, so nothing can
 * be waiting for a card ten minutes after an attempt opened: the database hold
 * on other payments (20261222020000) relies on that.
 */
const RESEND_WINDOW_MS = 5 * 60_000;

/** How long the database holds other payments for an open attempt. */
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
          .in("status", [...TERMINAL_OPEN_STATUSES, "CANCELED"])
          .gt("created_at", new Date(Date.now() - PAYMENT_HOLD_MS).toISOString()) as unknown as Promise<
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
    paid: status === "COMPLETED",
    amountPence: row.amount_pence ?? null,
    takenPence: row.taken_pence ?? null,
    // settled | already_paid | booking_gone, once COMPLETED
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
  return { data: recorded.data as Record<string, unknown> | null, error: recorded.error };
}

function isHoldingAttempt(row: AttemptRow): boolean {
  const createdAt = Date.parse(row.created_at);
  return Number.isFinite(createdAt) &&
    Date.now() - createdAt < PAYMENT_HOLD_MS &&
    (isOpen(row.status) || isTimedOutAttempt(row));
}

function rowView(row: AttemptRow) {
  return view(row as unknown as Record<string, unknown>, row.id);
}

/**
 * Send an attempt again. The attempt id is the idempotency key, so Square
 * answers with the checkout it already has, or opens the one it never got.
 */
function resend(deps: TerminalDeps, row: AttemptRow): Promise<TerminalCheckoutResult> {
  return deps.create({
    attemptId: row.id,
    amountPence: row.amount_pence,
    deviceId: row.device_id,
    note: "Smarter Dog grooming",
  });
}

/** Take an attempt off the Terminal, finding its Square checkout first if the answer was lost. */
async function takeOff(deps: TerminalDeps, row: AttemptRow): Promise<TerminalCheckoutResult> {
  let squareId = row.square_checkout_id;
  if (!squareId) {
    const found = await resend(deps, row);
    // Still no answer, or already finished: nothing to cancel. Unknown leaves
    // the attempt open, so no screen can claim that nothing was taken.
    if (!found.id || (found.status && !isOpen(found.status))) return found;
    squareId = found.id;
  }
  const cancelled = await deps.cancel(squareId);
  // Square refuses to cancel a checkout the customer has already paid.
  // Read it again rather than trust the refusal, so a payment is never lost.
  const settled = cancelled.status ? cancelled : await deps.get(squareId);
  // Keep the id even when neither call answered, so the next one can use it.
  return { ...settled, id: settled.id ?? squareId };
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
      return json(req, { ok: true, attempt: latest.data ? rowView(latest.data) : null });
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
        const refusal = BEGIN_REFUSALS[begun.error?.details ?? ""];
        if (refusal) return json(req, { ok: false, reason: refusal.reason }, refusal.status);
        return json(req, { ok: false, reason: "could not start the card payment" }, 500);
      }
      const checkoutId = begun.data;

      const sent = await deps.create({
        attemptId: checkoutId,
        amountPence: body.amountPence,
        deviceId,
        note: "Smarter Dog grooming",
      });
      // An unknown outcome (status null) leaves the attempt PENDING: the next
      // status read resends with the same idempotency key and finds out.
      const recorded = await record(admin, checkoutId, sent);
      if (recorded.error || !recorded.data) {
        return json(req, { ok: false, reason: "could not record the card payment" }, 500);
      }
      if (sent.status === "FAILED") {
        return json(req, { ...view(recorded.data, checkoutId), ok: false, reason: "the Terminal refused the payment" }, 502);
      }
      return json(req, view(recorded.data, checkoutId));
    }

    const read = await admin.readAttempt(body.checkoutId);
    if (read.error) return json(req, { ok: false, reason: "could not read the card payment" }, 500);
    if (!read.data) return json(req, { ok: false, reason: "checkout not found" }, 404);
    const row = read.data;

    // A timed-out or auto-expired checkout can still complete later at Square;
    // allow Check again (status) to re-query Square without ever calling cancel.
    const canRecheckClosed = body.action === "status" &&
      Boolean(row.square_checkout_id) &&
      (isTimedOutAttempt(row) || isExpiredAttempt(row));
    if (!isOpen(row.status) && !canRecheckClosed) return json(req, rowView(row));

    const lost = !row.square_checkout_id;
    const tooOldToSend = lost && Date.now() - Date.parse(row.created_at) > RESEND_WINDOW_MS;
    const fresh = body.action === "cancel" || tooOldToSend
      ? await takeOff(deps, row)
      : lost
      ? await resend(deps, row)
      : await deps.get(row.square_checkout_id!);
    const recorded = await record(admin, row.id, fresh);
    if (recorded.error || !recorded.data) {
      return json(req, { ok: false, reason: "could not record the card payment" }, 500);
    }
    return json(req, view(recorded.data, row.id));
  };
}

export const handleSquareTerminal = createSquareTerminalHandler();
