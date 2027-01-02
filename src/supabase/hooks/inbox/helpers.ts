import type { SupabaseClient } from "@supabase/supabase-js";
// Shared helpers for the useWhatsAppInbox surface. Extracted from the
// monolithic hook so smaller sub-hooks (useOutboundSender etc.) can
// reuse them without dragging the rest of the inbox state along.

// Edge function name. Hardcoded so a typo in one of the seven
// invoke() callers can't quietly drift away from the others. If the
// function ever gets renamed in a migration, this is the one line
// that changes.
export const SEND_FUNCTION_PATH = "whatsapp-send";

/** The outcome shape every inbox action returns. */
export type InboxActionResult<T = object> =
  | ({ ok: true; code?: string } & T)
  | { ok: false; reason: string; outcome?: string; code?: string };

/**
 * What supabase-js hands back for a failed edge-function invoke: an Error
 * whose `context` is the Response, so the JSON body must be read off it.
 * Typed structurally so tests can pass a plain object.
 */
export interface FunctionErrorLike {
  message?: string;
  context?: { status?: number; json?: () => Promise<unknown> };
}

/**
 * Shown when an edge function answers 401. Every staff-callable function
 * uses 401 only for "no usable login" ("missing authorization" / "invalid
 * token"), which staff can only fix by signing in again.
 */
export const SESSION_EXPIRED_MESSAGE = "Your login has expired. Please sign in again.";

export interface FunctionErrorBody {
  /** This request ID is finished with. Staff reply holds: docs/staff-reply-holds.md. */
  closed?: boolean;
  /** The send functions add these: see docs/send-outcomes.md. */
  outcome?: unknown;
  code?: unknown;
  error?: unknown;
  reason?: unknown;
  detail?: unknown;
}

// Supabase wraps non-2xx responses from edge functions in
// FunctionsHttpError. The actual JSON payload is hidden behind
// error.context.json(); pull it out so error toasts and Sentry tags
// surface the real reason ("Twilio template not approved" beats
// "Function returned a non-2xx status code").
//
// Edge functions in this repo use {error, detail} on most paths and
// {error, reason} on whatsapp-generate-reply specifically. Try all
// three keys so the shared helper covers both shapes.
export async function parseSupabaseFunctionError(
  error: FunctionErrorLike,
  fallbackMessage: string,
): Promise<string> {
  if (error.context?.status === 401) return SESSION_EXPIRED_MESSAGE;
  return describeFunctionError(error, await readFunctionErrorBody(error), fallbackMessage);
}

/** The JSON body of a failed invoke, or null. It can be read only once. */
export async function readFunctionErrorBody(error: FunctionErrorLike): Promise<FunctionErrorBody | null> {
  try {
    return ((await error.context?.json?.()) as FunctionErrorBody | null | undefined) ?? null;
  } catch {
    return null;
  }
}

export function describeFunctionError(
  error: FunctionErrorLike,
  body: FunctionErrorBody | null,
  fallbackMessage: string,
): string {
  if (error.context?.status === 401) return SESSION_EXPIRED_MESSAGE;
  const parts = [body?.error, body?.reason, body?.detail].filter(Boolean);
  return parts.length ? parts.join(": ") : error.message ?? fallbackMessage;
}

/** The slice of a Supabase client the session retry needs. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- any schema's client qualifies
type RetryableClient = Pick<SupabaseClient<any, any, any>, "functions" | "auth">;

/**
 * Invoke an edge function, retrying once after a forced session refresh if it
 * answers 401. An installed PWA left asleep can wake with a session the
 * background refresh never renewed; supabase-js then sends the anon key and
 * the function rejects it as "invalid token". Every staff function checks the
 * caller before doing anything, so a 401 means nothing was sent and the retry
 * cannot double-send. If the refresh fails, the original 401 is returned and
 * parseSupabaseFunctionError shows SESSION_EXPIRED_MESSAGE.
 */
export async function invokeWithSessionRetry<T = unknown>(
  client: RetryableClient,
  name: string,
  options: { body: Record<string, unknown> },
) {
  const first = await client.functions.invoke<T>(name, options);
  const status = (first.error as { context?: { status?: number } } | null)?.context?.status;
  if (status !== 401) return first;
  const { data, error } = await client.auth.refreshSession();
  if (error || !data?.session) return first;
  return client.functions.invoke<T>(name, options);
}
