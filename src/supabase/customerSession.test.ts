import { afterEach, expect, it, vi } from "vitest";
import { createClient, type Session } from "@supabase/supabase-js";
import { createCustomerSession } from "./customerSession";

afterEach(() => vi.unstubAllGlobals());

it("blocks SDK API-key fallback, stale bearers and mismatched owners before dispatch", async () => {
  const network = vi.fn(async () => Response.json([]));
  vi.stubGlobal("fetch", network);
  const guard = createCustomerSession();
  let bearer: string | null = null;
  const client = createClient("http://127.0.0.1:54321", "synthetic-key", {
    accessToken: async () => bearer,
    global: { fetch: guard.fetch },
  });
  const dogs = () => client.from("customer_dogs").select("id").eq("human_id", "a");
  const rules = () => client.rpc("current_customer_booking_rules");
  const session = { access_token: "synthetic" } as Session;
  expect((await dogs()).status).toBe(401);
  guard.apply(session, "a");
  expect((await rules()).status).toBe(401);
  bearer = "stale";
  expect((await dogs()).status).toBe(401);
  bearer = session.access_token;
  guard.apply(session);
  expect((await rules()).status).toBe(401);
  guard.apply(session, "b");
  expect((await dogs()).status).toBe(401);
  guard.apply({ ...session, expires_at: 1 }, "a");
  expect((await rules()).status).toBe(401);
  expect(network).not.toHaveBeenCalled();
  guard.apply(session, "a");
  expect((await dogs()).error).toBeNull();
  expect((await rules()).error).toBeNull();
  guard.apply(null);
  expect((await dogs()).status).toBe(401);
  expect(network).toHaveBeenCalledTimes(2);
});
