// Staff card payment on the counter Square Terminal.
//
//   config  → report disabled during temporary containment
//   start   → deny new admission, or show an existing attempt
//   status  → read the attempt (and Square), settle the booking once paid
//   cancel  → ask Square to take the amount off the Terminal
//   find    → the latest attempt for one booking, for a screen that lost the
//             answer to start or did not send the card itself
//   open    → booking holds and separate outstanding refund warnings
//   confirmRefund → attest an external refund for one duplicate, never move funds
//   checked → legacy action, read status only; no staff release
//
// The booking is settled by record_square_terminal_checkout in ONE update,
// exactly as the manual "Card" check-out writes it. The webhook
// (square-deposit-webhook, terminal.checkout.updated) calls the same function,
// so whichever arrives first settles it and the other changes nothing.
//
// Auth: the caller's own session via auth.getUser(), then is_staff() under
// that same token. A missing Origin is allowed (the iPhone app). A present
// Origin that is not on the allowlist is refused. No new payment reaches a Terminal
// during temporary containment; read and bound cancel stay available.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildAllowedOrigins, buildCorsHeaders } from "../_shared/cors.ts";
import {
  cancelReasonFromError,
  cancelTerminalCheckout,
  getTerminalCheckout,
  TERMINAL_MAX_PENCE,
  type TerminalCheckoutResult,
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
  | { action: "cancel"; checkoutId: string }
  | { action: "confirmRefund"; checkoutId: string }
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
    case "confirmRefund":
    case "checked": {
      const checkoutId = typeof record.checkoutId === "string" ? record.checkoutId.trim() : "";
      if (!UUID.test(checkoutId)) return { ok: false, reason: "checkout not found" };
      return { ok: true, value: { action: record.action, checkoutId } };
    }
    default:
      return { ok: false, reason: "action must be config, open, find, start, status, cancel, confirmRefund or checked" };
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
  square_payment_id?: string | null;
  refund_confirmed_at?: string | null;
}

export interface AdminClientLike {
  rpc(
    fn: "begin_square_terminal_checkout" | "record_square_terminal_checkout" | "confirm_square_terminal_checked" | "confirm_square_terminal_refund",
    args: Record<string, unknown>,
  ): Promise<{ data: unknown; error: RpcError }>;
  readAttempt(id: string): Promise<{ data: AttemptRow | null; error: RpcError }>;
  bookingAttempts(bookingId: string): Promise<{ data: AttemptRow[] | null; error: RpcError }>;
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
          // Optional refund columns are absent until the final migration.
          .select("*")
          .eq("id", id)
          .maybeSingle() as unknown as Promise<{ data: AttemptRow | null; error: RpcError }>,
      bookingAttempts: (bookingId) =>
        client.rpc("find_square_terminal_containment_attempt", { p_booking_id: bookingId }) as unknown as Promise<{ data: AttemptRow[] | null; error: RpcError }>,
      openAttempts: async () => {
        // A truncated recovery list would make the clients drop outstanding
        // warnings. Use a stable cursor so concurrent removals cannot skip rows.
        const rows: AttemptRow[] = [];
        for (;;) {
          const query = client.rpc("list_square_terminal_containment_attempts", {}, { count: "exact" })
            .order("id").limit(500);
          if (rows.length) query.gt("id", rows[rows.length - 1].id);
          const { data, error, count } = await query;
          if (error || !data || count == null || (!data.length && count > 0)) {
            return { data: null, error: error ?? { message: "incomplete recovery list" } };
          }
          rows.push(...data as AttemptRow[]);
          if (data.length >= count) return { data: rows, error: null };
        }
      },
    };
  },
  create: async () => { throw new Error("new Terminal starts disabled during containment"); },
  get: (checkoutId) => getTerminalCheckout(checkoutId),
  cancel: (checkoutId) => cancelTerminalCheckout(checkoutId),
};

function canRequestCancel(status: string): boolean {
  // CANCEL_REQUESTED already has a cancellation in flight. Read again; do not
  // issue another cancel from a stale screen. The payment remains on hold.
  return status === "PENDING" || status === "IN_PROGRESS";
}

/** Compatibility projection: an unresolved closed or aged payment must not
 * be read by the existing website/iPhone as "Nothing was taken". The real
 * stored status stays in providerStatus, and holding is explicit. The legacy
 * expired flag selects the existing uncertain/error panel; no hold expires.
 */
function view(row: Record<string, unknown>, checkoutId: string) {
  const providerStatus = String(row.status ?? "PENDING");
  const error = typeof row.error === "string" ? row.error : null;
  const holding = providerStatus !== "COMPLETED";
  const status = holding ? "UNRESOLVED" : "COMPLETED";
  return {
    ok: true, checkoutId, bookingId: row.booking_id ?? null,
    status, providerStatus, holding, finished: !holding, paid: !holding,
    canCancel: holding && typeof row.square_checkout_id === "string" && row.square_checkout_id.length > 0 &&
      canRequestCancel(providerStatus),
    amountPence: row.amount_pence ?? null, takenPence: row.taken_pence ?? null,
    // A reconciled duplicate remains paid. Preserve the original outcome in storage.
    outcome: row.refund_confirmed_at ? "settled" : row.outcome ?? null,
    providerCancelReason: providerStatus === "CANCELED" ? cancelReasonFromError(error) : null,
    cancelReason: null, expired: holding, holdExpiresAt: null,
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
  return row.status !== "COMPLETED";
}
function rowView(row: AttemptRow) {
  return view(row as unknown as Record<string, unknown>, row.id);
}
function needsRefund(row: AttemptRow) {
  return row.status === "COMPLETED" && row.outcome === "already_paid" && !row.refund_confirmed_at;
}

// The partial unique index permits one open checkout, but any number of
// previously closed checkouts can still settle. Keep the legacy single row
// actionable and expose the remaining bound IDs for status reads only.
function recoveryView(rows: AttemptRow[]) {
  const held = rows.filter(isHoldingAttempt);
  const bound = held.filter(row => row.square_checkout_id);
  const duplicate = rows.find(needsRefund);
  const primary = bound.find(row => canRequestCancel(row.status) || row.status === "CANCEL_REQUESTED")
    ?? bound[0] ?? held[0] ?? duplicate ?? rows[0];
  if (!primary) return null;
  return {
    ...rowView(primary),
    otherCheckoutIds: bound.filter(row => row.id !== primary.id).map(row => row.id),
    refundRequired: !!duplicate,
  };
}

function verifiedCompletion(result: TerminalCheckoutResult) {
  return result.status === "COMPLETED" && !!result.paymentId &&
    Number.isInteger(result.amountPence) && (result.amountPence ?? 0) > 0;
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
      return json(req, { ok: true, enabled: false });
    }

    const admin = deps.makeAdminClient();

    if (body.action === "confirmRefund") {
      const result = await admin.rpc("confirm_square_terminal_refund", {
        p_checkout_id: body.checkoutId, p_staff_user_id: userRes.user.id,
      });
      if (result.error || result.data !== true) {
        return json(req, { ok: false, reason: "could not confirm the refund" }, result.error ? 500 : 409);
      }
      return json(req, { ok: true, checkoutId: body.checkoutId, refundConfirmed: true });
    }

    if (body.action === "open") {
      const open = await admin.openAttempts();
      if (open.error || !open.data) return json(req, { ok: false, reason: "could not read the card payments" }, 500);
      const groups = Map.groupBy(open.data, row => row.booking_id);
      const attempts = Array.from(groups.values(), recoveryView).filter(row => row?.holding);
      // Keep holds compatible with older clients. Refunds are per checkout,
      // including multiple duplicates for one already collected booking.
      const refunds = open.data.filter(needsRefund).map(row => ({
        checkoutId: row.id, bookingId: row.booking_id, takenPence: row.taken_pence,
        paymentId: row.square_payment_id, createdAt: row.created_at,
      }));
      return json(req, { ok: true, attempts, refunds });
    }

    if (body.action === "find" || body.action === "start") {
      const history = await admin.bookingAttempts(body.bookingId);
      if (history.error || !history.data) return json(req, { ok: false, reason: "could not read the card payment" }, 500);
      const attempt = recoveryView(history.data);
      if (body.action === "find") {
        return json(req, { ok: true, bookingId: body.bookingId, containment: true, attempt });
      }
      // Stale start requests may recover a payment but never dispatch one.
      if (attempt) return json(req, attempt);
      return json(req, { ok: false, reason: "the card Terminal is switched off" }, 403);
    }

    const read = await admin.readAttempt(body.checkoutId);
    if (read.error) return json(req, { ok: false, reason: "could not read the card payment" }, 500);
    if (!read.data) return json(req, { ok: false, reason: "checkout not found" }, 404);
    const row = { ...read.data };

    if (row.status === "COMPLETED") return json(req, rowView(row));
    // Missing provider ID remains unresolved; never redispatch Create to find
    // it. A later non-creating search/webhook reconciliation is required.
    if (!row.square_checkout_id) return json(req, rowView(row));

    // A checked action is only another status read. Cancel only a known,
    // currently open bound checkout; do not treat its response as clearance.
    const first = await deps.get(row.square_checkout_id);
    if (first.id !== row.square_checkout_id || !first.status) return json(req, rowView(row));
    if (row.status === "CANCEL_REQUESTED" && canRequestCancel(first.status)) {
      return json(req, rowView(row));
    }
    let fresh = first;
    if (body.action === "cancel" && canRequestCancel(first.status)) {
      const canceled = await deps.cancel(row.square_checkout_id);
      const bound = canceled.id === row.square_checkout_id;
      if (bound && (canceled.status === "CANCELED" || canceled.status === "FAILED" || verifiedCompletion(canceled))) {
        fresh = canceled;
      } else {
        // Persist acceptance before the second network call. A stale GET,
        // transport failure or concurrent webhook cannot undo that fact.
        const requested = bound && canceled.status === "CANCEL_REQUESTED";
        if (requested) {
          const saved = await record(admin, row.id, canceled);
          if (saved.error || !saved.data) return json(req, { ok: false, reason: "could not record cancellation" }, 500);
          if (saved.data.status !== "CANCEL_REQUESTED") return json(req, view(saved.data, row.id));
          row.status = "CANCEL_REQUESTED";
        }
        fresh = await deps.get(row.square_checkout_id);
        if (fresh.id !== row.square_checkout_id || !fresh.status ||
            (requested && (canRequestCancel(fresh.status) || fresh.status === "CANCEL_REQUESTED"))) {
          return json(req, rowView(row));
        }
      }
    }
    // The existing shared adapter verifies the linked Payment total; retain
    // the database's immutable binding and settlement checks.
    if (fresh.status === "COMPLETED" && !verifiedCompletion(fresh)) {
      return json(req, rowView(row));
    }
    const recorded = await record(admin, row.id, fresh);
    if (recorded.error || !recorded.data) {
      return json(req, { ok: false, reason: "could not record the card payment" }, 500);
    }
    return json(req, view(recorded.data, row.id));
  };
}

export const handleSquareTerminal = createSquareTerminalHandler();
