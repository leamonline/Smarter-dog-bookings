import { createServer } from "node:http";
import { once } from "node:events";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { afterEach, expect, it, vi } from "vitest";
import { bookingHandler } from "./booking.js";

afterEach(() => vi.unstubAllEnvs());

async function fixture(role: "customer" | "staff", cleanup: (fn: () => Promise<void>) => void) {
  vi.stubEnv("VITE_SUPABASE_URL", "https://calendar.invalid");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sample");
  vi.stubEnv(`MCP_${role.toUpperCase()}_ENABLED`, "true");
  const rpc = vi.fn<typeof fetch>().mockRejectedValue(new Error("private failure"));
  const server = createServer(bookingHandler(role, rpc)).listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No port");
  const url = new URL(`http://127.0.0.1:${address.port}/api/mcp/${role}`);
  const client = new Client({ name: "synthetic", version: "1" });
  cleanup(async () => {
    await client.close();
    server.close();
    server.closeAllConnections();
  });
  await client.connect(new StreamableHTTPClientTransport(url));
  return { client, rpc, url };
}

it("offers only open days below the cap and customer links", async ({ onTestFinished }) => {
  const { client, rpc } = await fixture("customer", onTestFinished);
  expect((await client.listTools()).tools.map(t => t.name).sort()).toEqual(["manage_bookings", "suggest_grooming_days"]);
  rpc.mockResolvedValueOnce(Response.json([1, 2, 3, 4].map(day => ({
    setting_date: `2030-01-0${day}`, is_open: day !== 2, is_fully_booked: day === 3,
  }))));
  const answer = await client.callTool({ name: "suggest_grooming_days", arguments: { from: "2030-01-02" } });
  expect(String(rpc.mock.calls[0][0])).toBe("https://calendar.invalid/rest/v1/rpc/get_public_open_days");
  expect(answer.content).toEqual([{ type: "text", text: expect.stringMatching(/No time or place.*\n2030-01-04 https:\/\/smarterdog\.co\.uk\/book\/new\?date=2030-01-04$/) }]);
  expect((await client.callTool({ name: "manage_bookings" })).content).toEqual([{ type: "text", text: "https://smarterdog.co.uk/book" }]);
});

it("links staff to a selected diary date", async ({ onTestFinished }) => {
  const { client } = await fixture("staff", onTestFinished);
  expect((await client.listTools()).tools.map(t => t.name).sort()).toEqual(["open_diary", "suggest_grooming_days"]);
  const answer = await client.callTool({ name: "open_diary", arguments: { date: "2030-01-01" } });
  expect(answer.content).toEqual([{ type: "text", text: "https://smarterdog.co.uk/staff/?date=2030-01-01" }]);
});

it("rejects bad dates and fails closed on incomplete, failed or unreachable calendars", async ({ onTestFinished }) => {
  const { client, rpc } = await fixture("customer", onTestFinished);
  const name = "suggest_grooming_days";
  expect((await client.callTool({ name, arguments: { from: "2030-02-30" } })).isError).toBe(true);
  expect(rpc).not.toHaveBeenCalled();
  rpc.mockResolvedValueOnce(Response.json([{ setting_date: "2030-01-01", is_open: true }]))
    .mockResolvedValueOnce(new Response("private failure", { status: 503 }));
  for (let i = 0; i < 3; i++) {
    const answer = await client.callTool({ name });
    expect(answer.isError).toBe(true);
    expect(JSON.stringify(answer)).not.toContain("private failure");
  }
});

it("checks origin and opt-in before processing requests", async ({ onTestFinished }) => {
  const { url } = await fixture("staff", onTestFinished);
  expect((await fetch(url, { headers: { Origin: "https://other.invalid" } })).status).toBe(403);
  vi.stubEnv("MCP_STAFF_ENABLED", undefined);
  expect((await fetch(url)).status).toBe(404);
});
