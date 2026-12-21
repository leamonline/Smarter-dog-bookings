// Run from the pinned checkout with Deno limited to connect.squareupsandbox.com.
// The workflow copies this runner into the candidate root.
import { createTerminalCheckout, getTerminalCheckout, cancelTerminalCheckout } from "./supabase/functions/_shared/squareTerminal.ts";

if (Deno.env.get("SQUARE_ENVIRONMENT") !== "sandbox" ||
    Deno.env.get("SUPABASE_URL") !== "https://btjnxvgkpdbfrrqxvkfj.supabase.co" ||
    !Deno.env.get("SQUARE_ACCESS_TOKEN")) {
  throw new Error("Staging URL, explicit sandbox environment and sandbox token required");
}

const sandboxFetch = (url, init) => {
  if (new URL(url).origin !== "https://connect.squareupsandbox.com") throw new Error("Unexpected target");
  return fetch(url, { ...init, redirect: "error", signal: AbortSignal.timeout(10000) });
};
const cases = [
  ["payment", "9fa747a2-25ff-48ee-b078-04381f7c828f", "COMPLETED"],
  ["buyer cancellation", "841100b9-ee60-4537-9bcf-e30b2ba5e215", "CANCELED"],
  ["timeout", "0a956d49-619a-4530-8e5e-8eac603ffc5e", "CANCELED"],
  ["staff cancellation", "da40d603-c2ea-4a65-8cfd-f42e36dab0c7", "CANCELED"],
];
for (const [name, deviceId, expected] of cases) {
  const input = { attemptId: crypto.randomUUID(), amountPence: 100, deviceId, note: "Synthetic staging check" };
  let result = await createTerminalCheckout(input, sandboxFetch);
  if (!result.id && !result.status) result = await createTerminalCheckout(input, sandboxFetch);
  const id = result.id;
  if (!id) throw new Error(name + ": no confirmed checkout ID, reconcile before retry");
  if (name === "staff cancellation") {
    if (result.status !== "PENDING") throw new Error("Expected an unclaimed checkout");
    result = await cancelTerminalCheckout(id, sandboxFetch);
  }
  for (let poll = 0; poll < 30 && !["COMPLETED", "CANCELED", "FAILED"].includes(result.status); poll++) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    result = await getTerminalCheckout(id, sandboxFetch);
  }
  if (result.status !== expected || result.id !== id ||
      (expected === "COMPLETED" && (!result.paymentId || result.amountPence !== 100))) {
    throw new Error(name + ": unexpected outcome, reconcile the sandbox checkout before retry");
  }
  console.log(name + ": " + expected);
}
