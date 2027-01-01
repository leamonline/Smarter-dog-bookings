import type { Session } from "@supabase/supabase-js";

// useCustomerAuth is the only writer. The SDK looks up its bearer after
// a repository call starts and can substitute the API key if storage clears.
// Check its final header without starting a second auth subscription.
export function createCustomerSession() {
  let token: string | undefined;
  let expires = 0;
  let owner: string | undefined;
  const valid = () => Boolean(token) && Date.now() < expires;

  const guard = {
    onExpired: undefined as (() => void) | undefined,
    apply(session: Session | null, humanId?: string) {
      token = session?.access_token;
      expires = (session?.expires_at ?? Infinity) * 1000;
      owner = humanId;
    },
    readyFor(humanId: string) {
      return valid() && !!humanId && owner === humanId;
    },
    async fetch(input: RequestInfo | URL, init?: RequestInit) {
      const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
      const path = url.pathname.split("/rest/v1/")[1];
      if (!path || path.startsWith("rpc/get_public_") || path.startsWith("rpc/booking_policy_runtime")) {
        return fetch(input, init);
      }

      const headers = new Headers(init?.headers);
      const bearer = headers.get("authorization");
      const rules = path === "rpc/current_customer_booking_rules";
      const filter = url.searchParams.get("human_id");
      const wrongOwner = (rules || path === "customer_dogs") && (!owner || (filter && filter !== `eq.${owner}`));
      if (!valid() || bearer !== `Bearer ${token}` || wrongOwner) {
        if (token && (!valid() || !bearer || bearer === `Bearer ${headers.get("apikey")}`)) {
          guard.onExpired?.();
        }
        return Response.json({ code: "CUSTOMER_SESSION", message: "Please sign in again." }, { status: 401 });
      }

      // Bound the two reads, preserving cancellation by the caller. Never
      // replay writes. A late rejection of an old token cannot end a new session.
      if (rules || (path === "customer_dogs" && init?.method === "GET")) {
        const timeout = AbortSignal.timeout?.(15000);
        const signal = timeout && init?.signal
          ? AbortSignal.any?.([init.signal, timeout]) ?? init.signal
          : timeout ?? init?.signal;
        const sent = token;
        const response = await fetch(input, { ...init, signal });
        if (response.status === 401 && sent === token) guard.onExpired?.();
        return response;
      }
      return fetch(input, init);
    },
  };
  return guard;
}

export const customerSession = createCustomerSession();
