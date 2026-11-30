/**
 * Bounded-timeout fetch helper for outbound HTTP calls in Edge Functions.
 * Combines any caller-provided AbortSignal with a default 15s deadline so a
 * hanging upstream never strands an edge invocation or holds a claim open.
 */
export async function fetchWithTimeout(
  input: string | URL | Request,
  init: RequestInit = {},
  timeoutMs = 15_000,
): Promise<Response> {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const signal = init.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;
  return await fetch(input, { ...init, signal });
}
