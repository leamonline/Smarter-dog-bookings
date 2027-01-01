// Square Terminal API: send a check-out amount to the counter Terminal, read
// it back, or cancel it. Sandbox unless SQUARE_ENVIRONMENT is exactly
// "production" (see squareClient.ts). Tipping on the Terminal is switched
// off: the amount staff send is the whole amount, and a tip is added to the
// figure on the phone first, as the owner decided (18 Dec 2026).

import { SQUARE_API_VERSION, squareApiBase } from "./squareClient.ts";

export const TERMINAL_CURRENCY = "GBP";
export const TERMINAL_MAX_PENCE = 99900;
export const TERMINAL_OPEN_STATUSES = ["PENDING", "IN_PROGRESS", "CANCEL_REQUESTED"] as const;
export const TERMINAL_FINISHED_STATUSES = ["COMPLETED", "CANCELED", "FAILED"] as const;

/** The switch: nothing reaches a Terminal unless this is the string "true". */
export function terminalEnabled(): boolean {
  return Deno.env.get("SQUARE_TERMINAL_ENABLED") === "true";
}

/** The paired counter Terminal (a Square device id). */
export function terminalDeviceId(): string {
  return (Deno.env.get("SQUARE_TERMINAL_DEVICE_ID") ?? "").trim();
}

function terminalTargetAllowed(): boolean {
  return Deno.env.get("SQUARE_ENVIRONMENT") !== "production" ||
    Deno.env.get("SUPABASE_URL") === "https://nlzhllhkigmsvrzduefz.supabase.co";
}

export function terminalConfigured(): boolean {
  return terminalTargetAllowed() && Boolean(Deno.env.get("SQUARE_ACCESS_TOKEN") && terminalDeviceId());
}

export interface TerminalCheckoutResult {
  /** PENDING, IN_PROGRESS, CANCEL_REQUESTED, CANCELED, COMPLETED, FAILED, or null when unknown. */
  status: string | null;
  /** Square's checkout id. */
  id: string | null;
  paymentId: string | null;
  /** Verified total in pence. Never assume it equals the amount requested. */
  amountPence: number | null;
  error: string | null;
}

interface TerminalBody {
  payment?: {
    id?: string;
    terminal_checkout_id?: string;
    status?: string;
    total_money?: { amount?: number; currency?: string };
  };
  checkout?: {
    id?: string;
    status?: string;
    payment_ids?: string[];
    amount_money?: { amount?: number; currency?: string };
    tip_money?: { amount?: number };
    cancel_reason?: string;
  };
  errors?: { detail?: string; code?: string }[];
}

function errorText(body: TerminalBody | null, fallback: string): string {
  const parts = (body?.errors ?? [])
    .map((error) => error.detail || error.code)
    .filter((part): part is string => Boolean(part));
  return (parts.join("; ") || fallback).slice(0, 500);
}

/**
 * Only a clear 4xx says Square refused. A 5xx, a timeout or a 429 leaves the
 * outcome unknown, so the attempt stays open and the next status read (with
 * the same idempotency key) finds out what happened.
 */
function isDefinitiveRejection(status: number): boolean {
  return status >= 400 && status < 500 && status !== 408 && status !== 429;
}

async function squareRequest(
  method: "GET" | "POST",
  path: string,
  body: Record<string, unknown> | null,
  fetchImpl: typeof fetch,
): Promise<{ response: Response | null; parsed: TerminalBody | null; error: string | null }> {
  const token = Deno.env.get("SQUARE_ACCESS_TOKEN");
  if (!terminalTargetAllowed() || !token) return { response: null, parsed: null, error: "square_not_configured" };

  try {
    const response = await fetchImpl(`${squareApiBase()}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Square-Version": SQUARE_API_VERSION,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const parsed = await response.json().catch(() => null) as TerminalBody | null;
    return { response, parsed, error: response.ok ? null : errorText(parsed, `square_http_${response.status}`) };
  } catch {
    return { response: null, parsed: null, error: "square_unreachable" };
  }
}

/** A cancellation with a linked Payment is not evidence of an unpaid attempt. */
export function needsTerminalPaymentCheck(status: unknown, ids: unknown): boolean {
  return status === "COMPLETED" || (ids != null && (!Array.isArray(ids) || ids.length > 0));
}

// Checkout amounts are requests. Only the linked Payment proves money was taken.
export async function verifiedTerminalPayment(
  checkoutId: string,
  ids: unknown,
  fetchImpl: typeof fetch = fetch,
): Promise<{ paymentId: string; amountPence: number } | null> {
  if (!checkoutId || !Array.isArray(ids) || ids.length !== 1 || typeof ids[0] !== "string" || !ids[0]) return null;
  const { response, parsed } = await squareRequest("GET", `/v2/payments/${encodeURIComponent(ids[0])}`, null, fetchImpl);
  const payment = parsed?.payment;
  const amount = payment?.total_money?.amount;
  if (!response?.ok || !payment || payment.id !== ids[0] || payment.terminal_checkout_id !== checkoutId ||
    payment.status !== "COMPLETED" || payment.total_money?.currency !== TERMINAL_CURRENCY ||
    typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0) return null;
  return { paymentId: ids[0], amountPence: amount };
}

/** Normalise Square's cancel_reason into the stored DB error prefix. */
export function formatCancelError(reason: unknown): string | null {
  const cancelReason = typeof reason === "string" ? reason.trim().toUpperCase() : "";
  return cancelReason ? `cancelled: ${cancelReason}`.slice(0, 500) : null;
}

/** Extract the uppercased Square cancel_reason from a stored `cancelled: ...` error string. */
export function cancelReasonFromError(error: string | null | undefined): string | null {
  if (typeof error !== "string") return null;
  const match = error.trim().match(/^cancelled:\s*(.+)$/i);
  const reason = match?.[1]?.trim().toUpperCase() ?? "";
  return reason || null;
}

/** Square documents that a timed-out checkout can still transition CANCELED -> COMPLETED. */
export function isTimedOutAttempt(row: { status: string; error?: string | null }): boolean {
  return row.status === "CANCELED" && cancelReasonFromError(row.error) === "TIMED_OUT";
}

/** True when an aged open attempt was closed as FAILED (`expired:`) after staff confirmed it. */
export function isExpiredAttempt(row: { status: string; error?: string | null }): boolean {
  return row.status === "FAILED" &&
    typeof row.error === "string" &&
    row.error.trim().toLowerCase().startsWith("expired:");
}

async function toResult(
  response: Response | null,
  parsed: TerminalBody | null,
  error: string | null,
  fetchImpl: typeof fetch,
  expectedId?: string,
): Promise<TerminalCheckoutResult> {
  const unknown = { status: null, id: null, paymentId: null, amountPence: null, error };
  if (!response?.ok) {
    // A failed GET or cancel says nothing about whether a card was charged.
    return !expectedId && response && isDefinitiveRejection(response.status)
      ? { ...unknown, status: "FAILED" } : unknown;
  }
  const checkout = parsed?.checkout;
  if (!checkout?.id || (expectedId && checkout.id !== expectedId)) return unknown;
  const id = checkout.id;
  const status = checkout.status;
  if (needsTerminalPaymentCheck(status, checkout.payment_ids)) {
    const paid = await verifiedTerminalPayment(id, checkout.payment_ids, fetchImpl);
    return paid ? { status: "COMPLETED", id, ...paid, error: null } : { ...unknown, id, error: "payment_unverified" };
  }
  if (!status || ![...TERMINAL_OPEN_STATUSES, "CANCELED", "FAILED"].includes(status)) return { ...unknown, id };
  return { ...unknown, id, status, error: formatCancelError(checkout.cancel_reason) };
}

/**
 * Send the amount to the Terminal. The idempotency key and reference are our
 * own attempt id, so a retry after a lost answer returns the same checkout
 * instead of charging twice, and the webhook can find the attempt.
 */
export async function createTerminalCheckout(
  input: { attemptId: string; amountPence: number; deviceId: string; note: string },
  fetchImpl: typeof fetch = fetch,
): Promise<TerminalCheckoutResult> {
  const { response, parsed, error } = await squareRequest("POST", "/v2/terminals/checkouts", {
    idempotency_key: input.attemptId,
    checkout: {
      amount_money: { amount: input.amountPence, currency: TERMINAL_CURRENCY },
      reference_id: input.attemptId,
      note: input.note.slice(0, 250),
      device_options: {
        device_id: input.deviceId,
        skip_receipt_screen: false,
        tip_settings: { allow_tipping: false },
      },
    },
  }, fetchImpl);
  return toResult(response, parsed, error, fetchImpl);
}

export async function getTerminalCheckout(
  checkoutId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<TerminalCheckoutResult> {
  const { response, parsed, error } = await squareRequest(
    "GET",
    `/v2/terminals/checkouts/${encodeURIComponent(checkoutId)}`,
    null,
    fetchImpl,
  );
  return toResult(response, parsed, error, fetchImpl, checkoutId);
}

export async function cancelTerminalCheckout(
  checkoutId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<TerminalCheckoutResult> {
  const { response, parsed, error } = await squareRequest(
    "POST",
    `/v2/terminals/checkouts/${encodeURIComponent(checkoutId)}/cancel`,
    {},
    fetchImpl,
  );
  return toResult(response, parsed, error, fetchImpl, checkoutId);
}
