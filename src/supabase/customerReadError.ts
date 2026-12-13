import { isNetworkError } from "../utils/friendlyError";

export function customerReadError(error: unknown) {
  const { code, status } = (error ?? {}) as { code?: string; message?: string; status?: number };
  if (code === "42501" || status === 403) {
    return { kind: "permission", message: "We couldn’t access your account details. Please contact the salon if this continues." };
  }
  if (code === "CUSTOMER_SESSION" || code === "PGRST301" || code === "PGRST303" || status === 401) {
    return { kind: "expired", message: "Your session has expired. Please sign in again." };
  }
  if (status === 0 || isNetworkError(error)) {
    return { kind: "network", message: "We couldn’t connect. Check your connection and try again." };
  }
  return { kind: "server", message: "Something went wrong. Please try again." };
}
