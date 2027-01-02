import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migrationsDir = new URL("../supabase/migrations/", import.meta.url);

/** The allowlist in the newest migration that defines the Data API guard. */
function latestGuardBody(): string {
  const marker = "create or replace function public.mcp_guard_api_request()";
  const newest = readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .reverse()
    .map((name) => readFileSync(new URL(name, migrationsDir), "utf8"))
    .find((sql) => sql.includes(marker));
  if (!newest) throw new Error("mcp_guard_api_request() is not defined in any migration");
  const start = newest.indexOf(marker);
  return newest.slice(start, newest.indexOf("$$;", start));
}

describe("OAuth Data API allowlist", () => {
  const guard = latestGuardBody();
  const server = readFileSync(new URL("./customerTools.ts", import.meta.url), "utf8");

  it("allows every RPC the customer MCP server calls with the OAuth token", () => {
    const called = [...server.matchAll(/callRpc<[\s\S]*?>\(\s*"([a-z_]+)"/g)].map((m) => m[1]);
    expect(new Set(called)).toEqual(
      new Set([
        "mcp_get_customer_context",
        "get_open_days",
        "get_slot_occupancy",
        "get_blocked_seats",
        "get_immediate_slots",
        "mcp_revoke_customer_grant",
      ]),
    );
    for (const name of called) expect(guard).toContain(`'/rpc/${name}'`);
  });

  it("excludes write booking RPCs from the OAuth Data API guard", () => {
    expect(guard).not.toContain("'/rpc/mcp_prepare_booking_action'");
    expect(guard).not.toContain("'/rpc/mcp_confirm_booking_action'");
  });

  it("allows every table the customer MCP server reads", () => {
    const tables = [...server.matchAll(/`([a-z_]+)\?select=/g)].map((m) => m[1]);
    expect(new Set(tables)).toEqual(new Set(["customer_bookings"]));
    for (const table of tables) expect(guard).toContain(`'/${table}'`);
  });
});
