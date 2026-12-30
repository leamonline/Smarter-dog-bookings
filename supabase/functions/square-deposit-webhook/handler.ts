// Square tells us when a payment or refund settles. The signature is checked
// before any client is built. A payment we do not know is acknowledged and
// ignored, so Square does not retry it. Reconciliation still runs when
// IOS_DEPOSITS_ENABLED is off: money already taken has to be able to finish.
//
// It also hears terminal.checkout.updated for a staff card payment on the
// counter Terminal (square-terminal). The checkout's reference_id is our own
// attempt id, and record_square_terminal_checkout records settlement or review,
// whether this or the phone's status read arrives first. It runs whatever
// SQUARE_TERMINAL_ENABLED says, for the same reason.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { formatCancelError, needsTerminalPaymentCheck, verifiedTerminalPayment } from "../_shared/squareTerminal.ts";
import { isValidSquareSignature } from "../_shared/squareSignature.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface AdminClientLike {
  rpc(
    fn:
      | "deposit_payment_for_square_event"
      | "settle_square_deposit_charge"
      | "settle_square_deposit_refund"
      | "record_square_terminal_checkout",
    args: Record<string, unknown>,
  ): Promise<{ data: Record<string, unknown> | null; error: { message: string } | null }>;
}

export interface WebhookDeps {
  fetchImpl?: typeof fetch;
  makeAdminClient(): AdminClientLike;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const defaultDeps: WebhookDeps = {
  makeAdminClient: () =>
    createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    }) as unknown as AdminClientLike,
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? value as Record<string, unknown> : null;
}

export function createSquareDepositWebhookHandler(deps: WebhookDeps = defaultDeps) {
  return async function handleSquareDepositWebhook(req: Request): Promise<Response> {
    if (req.method !== "POST") return json({ ok: false, reason: "method not allowed" }, 405);

    const signatureKey = Deno.env.get("SQUARE_WEBHOOK_SIGNATURE_KEY") ?? "";
    const notificationUrl = Deno.env.get("SQUARE_WEBHOOK_NOTIFICATION_URL") ?? "";
    if (!signatureKey || !notificationUrl) {
      return json({ ok: false, reason: "webhook is not configured" }, 500);
    }

    const raw = await req.text();
    if (!(await isValidSquareSignature(
      signatureKey,
      notificationUrl,
      raw,
      req.headers.get("x-square-hmacsha256-signature"),
    ))) {
      return json({ ok: false, reason: "invalid signature" }, 403);
    }

    let event: Record<string, unknown>;
    try {
      event = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return json({ ok: false, reason: "invalid body" }, 400);
    }

    const type = typeof event.type === "string" ? event.type : "";
    const data = asRecord(event.data);
    const object = asRecord(data?.object);
    const admin = deps.makeAdminClient();

    if (type === "payment.updated" || type === "payment.created") {
      const payment = asRecord(object?.payment);
      const squareId = typeof payment?.id === "string" ? payment.id : "";
      const referenceId = typeof payment?.reference_id === "string" ? payment.reference_id : "";
      if (!squareId && !referenceId) return json({ ok: true, ignored: true });
      const found = await admin.rpc("deposit_payment_for_square_event", {
        p_square_payment_id: squareId,
        p_reference_id: referenceId,
      });
      if (found.error) return json({ ok: false, reason: "could not record the payment" }, 500);
      const paymentId = found.data?.deposit_payment_id;
      const status = found.data?.status;
      if (!paymentId || (status !== "pending" && status !== "waived")) {
        return json({ ok: true, ignored: true });
      }
      const money = asRecord(payment?.amount_money);
      const settled = await admin.rpc("settle_square_deposit_charge", {
        p_payment_id: paymentId,
        p_square_payment_id: squareId,
        p_square_status: typeof payment?.status === "string" ? payment.status : "",
        p_amount_pence: typeof money?.amount === "number" ? money.amount : 0,
        p_currency: typeof money?.currency === "string" ? money.currency : "",
        p_error: "",
      });
      if (settled.error) return json({ ok: false, reason: "could not record the payment" }, 500);
      return json({ ok: true });
    }

    if (type === "refund.updated" || type === "refund.created") {
      const refund = asRecord(object?.refund);
      const squarePaymentId = typeof refund?.payment_id === "string" ? refund.payment_id : "";
      if (!squarePaymentId) return json({ ok: true, ignored: true });
      const found = await admin.rpc("deposit_payment_for_square_event", {
        p_square_payment_id: squarePaymentId,
        p_reference_id: "",
      });
      if (found.error) return json({ ok: false, reason: "could not record the refund" }, 500);
      const paymentId = found.data?.deposit_payment_id;
      const status = found.data?.status;
      if (!paymentId || (status !== "refund_pending" && status !== "refund_due")) {
        return json({ ok: true, ignored: true });
      }
      const refundMoney = asRecord(refund?.amount_money);
      const settled = await admin.rpc("settle_square_deposit_refund", {
        p_payment_id: paymentId,
        p_square_refund_id: typeof refund?.id === "string" ? refund.id : "",
        p_square_status: typeof refund?.status === "string" ? refund.status : "",
        p_error: "",
        // A refund for less than the £10 must not read as a full refund.
        p_amount_pence: typeof refundMoney?.amount === "number" ? refundMoney.amount : null,
      });
      if (settled.error) return json({ ok: false, reason: "could not record the refund" }, 500);
      return json({ ok: true });
    }

    if (type === "terminal.checkout.updated" || type === "terminal.checkout.created") {
      const checkout = asRecord(object?.checkout);
      const attemptId = typeof checkout?.reference_id === "string" ? checkout.reference_id : "";
      if (!UUID.test(attemptId)) return json({ ok: true, ignored: true });
      const id = typeof checkout?.id === "string" ? checkout.id : "";
      const status = typeof checkout?.status === "string" ? checkout.status.toUpperCase() : "";
      const needsPayment = needsTerminalPaymentCheck(status, checkout?.payment_ids);
      const paid = needsPayment ? await verifiedTerminalPayment(id, checkout?.payment_ids, deps.fetchImpl) : null;
      // A stale cancellation must not release a hold when payment is uncertain.
      if (!id || (needsPayment && !paid)) return json({ ok: false, reason: "payment unverified" }, 503);
      const recorded = await admin.rpc("record_square_terminal_checkout", {
        p_checkout_id: attemptId,
        p_square_checkout_id: id,
        p_status: paid ? "COMPLETED" : status,
        p_square_payment_id: paid?.paymentId ?? "",
        p_taken_pence: paid?.amountPence ?? null,
        p_error: paid ? "" : formatCancelError(checkout?.cancel_reason) ?? "",
      });
      if (recorded.error) return json({ ok: false, reason: "could not record the card payment" }, 500);
      if (!recorded.data?.found) return json({ ok: true, ignored: true });
      return json({ ok: true });
    }

    return json({ ok: true, ignored: true });
  };
}

export const handleSquareDepositWebhook = createSquareDepositWebhookHandler();
