import { createServer } from "node:http";
import { once } from "node:events";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, it, onTestFinished, vi } from "vitest";
import { bookingHandler } from "./booking.js";

const rows = [
  { setting_date: "2099-06-01", is_open: false, is_fully_booked: false },
  { setting_date: "2099-06-02", is_open: true, is_fully_booked: true },
  { setting_date: "2099-06-03", is_open: true, is_fully_booked: false },
  { setting_date: "2099-06-04", is_open: true, is_fully_booked: false },
];

const salonFacts = [
  {
    business_name: "Smarter Dog Grooming",
    business_phone: "07700 900123",
    business_email: "hello@smarterdog.co.uk",
    business_address: "1 Synthetic Street, Ashton-under-Lyne",
    business_hours: {
      monday: { open: "08:30", close: "14:00" },
      tuesday: { open: "08:30", close: "14:00" },
      wednesday: { open: "08:30", close: "14:00" },
      thursday: { closed: true },
      friday: { closed: true },
      saturday: { closed: true },
    },
    extra_secret: "should_never_appear",
  },
];

async function fixture(role: "customer" | "staff", extraEnv: Record<string, string> = {}) {
  const request = vi.fn<typeof fetch>().mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes("get_public_salon_facts")) return Response.json(salonFacts);
    return Response.json(rows);
  });
  const env = {
    MCP_CUSTOMER_ENABLED: String(role === "customer"),
    MCP_STAFF_ENABLED: String(role === "staff"),
    VITE_SUPABASE_URL: "https://synthetic.invalid",
    VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic",
    ...extraEnv,
  };
  const customer = bookingHandler("customer", env, request);
  const staff = bookingHandler("staff", env, request);
  const server = createServer((req, res) => {
    const handler = req.url === "/api/mcp/customer" ? customer : staff;
    void handler(req, res);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test address");
  const url = new URL("http://127.0.0.1:" + address.port + "/api/mcp/" + role);
  const client = new Client({ name: "synthetic", version: "1" });
  onTestFinished(async () => {
    await client.close();
    server.close();
    server.closeAllConnections();
  });
  await client.connect(new StreamableHTTPClientTransport(url));
  return { client, request, url };
}

it("hands customers only open, below-cap dates, salon info and a management link", async () => {
  const { client, request } = await fixture("customer");
  expect((await client.listTools()).tools.map((t) => t.name)).toEqual([
    "suggest_grooming_days",
    "manage_bookings",
    "get_salon_information",
  ]);
  const result = await client.callTool({ name: "suggest_grooming_days", arguments: {} });
  const text = JSON.stringify(result.content);
  expect(text).toContain("https://smarterdog.co.uk/book/new?date=2099-06-03");
  expect(text).not.toMatch(/2099-06-0[12]/);
  expect(text).toContain("below the daily cap");
  expect(text).toContain("No time slot or availability for a particular dog is guaranteed");
  expect(result.structuredContent).toMatchObject({
    status: "suggestions",
    timeZone: "Europe/London",
    availability: "day_only",
    days: [
      { date: "2099-06-03", url: "https://smarterdog.co.uk/book/new?date=2099-06-03" },
      { date: "2099-06-04", url: "https://smarterdog.co.uk/book/new?date=2099-06-04" },
    ],
  });
  expect(request).toHaveBeenCalledWith(
    new URL("https://synthetic.invalid/rest/v1/rpc/get_public_open_days"),
    expect.objectContaining({
      body: "{}",
      method: "POST",
      headers: { apikey: "synthetic", "Content-Type": "application/json" },
    }),
  );

  const management = await client.callTool({ name: "manage_bookings", arguments: {} });
  // Production serves the dashboard at /book but returns 404 for /book/.
  expect(management.content).toEqual([
    { type: "text", text: "Sign in to manage your bookings at https://smarterdog.co.uk/book" },
  ]);
  expect(management.structuredContent).toEqual({
    url: "https://smarterdog.co.uk/book",
    signInRequired: true,
  });

  const info = await client.callTool({ name: "get_salon_information", arguments: {} });
  expect(info.isError).toBeFalsy();
  expect(JSON.stringify(info)).not.toContain("should_never_appear");
  expect(info.structuredContent).toMatchObject({
    name: "Smarter Dog Grooming",
    whatsappPhone: "07700 900123",
    email: "hello@smarterdog.co.uk",
    servicesUrl: "https://smarterdog.co.uk/services",
    bookingUrl: "https://smarterdog.co.uk/book",
  });
  expect((info.structuredContent as { weeklyHours: Array<{ weekday: string; status: string }> }).weeklyHours.find((h) => h.weekday === "sunday")?.status).toBe("not_published");

  expect((await client.callTool({ name: "open_staff_diary", arguments: { date: "2099-06-03" } })).isError).toBe(true);
});

it("supports inclusive to filtering, rejects reversed ranges, and respects MCP_PUBLIC_ORIGIN", async () => {
  const { client } = await fixture("customer", { MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk" });
  const range = await client.callTool({
    name: "suggest_grooming_days",
    arguments: { from: "2099-06-03", to: "2099-06-03" },
  });
  expect(range.structuredContent).toMatchObject({
    status: "suggestions",
    days: [{ date: "2099-06-03", url: "https://staging.smarterdog.co.uk/book/new?date=2099-06-03" }],
  });
  const reversed = await client.callTool({
    name: "suggest_grooming_days",
    arguments: { from: "2099-06-04", to: "2099-06-03" },
  });
  expect(reversed.isError).toBe(true);
});

it("limits staff results and opens the diary even on a full day", async () => {
  const { client } = await fixture("staff");
  expect((await client.listTools()).tools.map((t) => t.name)).toEqual(["suggest_grooming_days", "open_staff_diary"]);
  const result = await client.callTool({ name: "suggest_grooming_days", arguments: { from: "2099-06-04", limit: 1 } });
  expect(JSON.stringify(result)).toContain("https://smarterdog.co.uk/staff/?date=2099-06-04");
  expect(JSON.stringify(result)).not.toMatch(/2099-06-03|\/book\//);
  const diary = await client.callTool({ name: "open_staff_diary", arguments: { date: "2099-06-02" } });
  expect(JSON.stringify(diary)).toContain("/staff/?date=2099-06-02");
  expect((await client.callTool({ name: "manage_bookings", arguments: {} })).isError).toBe(true);
});

it("rejects invalid input before fetching and distinguishes failures from no matches", async () => {
  const { client, request } = await fixture("customer");
  const suggest = (args = {}) => client.callTool({ name: "suggest_grooming_days", arguments: args });
  for (const args of [{ from: "2099-02-29" }, { limit: 15 }, { dog: "synthetic" }]) {
    expect((await suggest(args)).isError).toBe(true);
  }
  expect(request).not.toHaveBeenCalled();
  request.mockResolvedValueOnce(Response.json(rows.slice(0, 2)));
  expect(JSON.stringify(await suggest())).toContain("No matching days");
  request.mockResolvedValueOnce(new Response("private", { status: 503 }))
    .mockResolvedValueOnce(Response.json([...rows, { setting_date: "private" }]))
    .mockRejectedValueOnce(new Error("private"));
  for (let i = 0; i < 3; i++) {
    const result = await suggest();
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result)).not.toMatch(/private|2099|synthetic/);
  }
});

it("returns 401 with RFC 9728 WWW-Authenticate when MCP_CUSTOMER_AUTH_ENABLED is true and no token is sent", async () => {
  const request = vi.fn<typeof fetch>();
  const server = createServer(bookingHandler("customer", {
    MCP_CUSTOMER_ENABLED: "true",
    MCP_CUSTOMER_AUTH_ENABLED: "true",
    MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
    MCP_OAUTH_CLIENT_ID: "staging-client",
    VITE_SUPABASE_URL: "https://synthetic.invalid",
    VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic",
  }, request));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  onTestFinished(() => { server.close(); });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test address");

  const res = await fetch(`http://127.0.0.1:${address.port}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  expect(res.status).toBe(401);
  expect(res.headers.get("www-authenticate")).toContain(
    'resource_metadata="https://staging.smarterdog.co.uk/.well-known/oauth-protected-resource/api/mcp/customer"',
  );
  expect(request).not.toHaveBeenCalled();
});

it.each(["customer", "staff"] as const)("gates %s independently and rejects foreign origins", async (role) => {
  const { url, request } = await fixture(role);
  const other = new URL(role === "customer" ? "staff" : "customer", url);
  expect((await fetch(other, { method: "POST" })).status).toBe(404);
  expect((await fetch(url)).status).toBe(405);
  expect((await fetch(url, { method: "POST", headers: { Origin: "https://foreign.invalid" } })).status).toBe(403);
  expect(request).not.toHaveBeenCalled();
});

it.each([{}, { MCP_CUSTOMER_ENABLED: "true", VERCEL_ENV: "preview" },
  { MCP_CUSTOMER_ENABLED: "true", VITE_FORCE_OFFLINE: "1" }])("keeps disabled and sample deployments offline", async (env) => {
  const request = vi.fn<typeof fetch>();
  const server = createServer(bookingHandler("customer", env, request));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  onTestFinished(() => { server.close(); });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test address");
  expect((await fetch("http://127.0.0.1:" + address.port, { method: "POST" })).status).toBe(404);
  expect(request).not.toHaveBeenCalled();
});

it("parses Title Case weekday keys and closed days with empty open/close strings while rejecting open days with empty hours", async () => {
  const { client, request } = await fixture("customer");
  request.mockResolvedValueOnce(Response.json([
    {
      business_name: "Smarter Dog Grooming",
      business_phone: "",
      business_email: "",
      business_address: "",
      business_hours: {
        Monday: { open: "08:00", close: "17:00", closed: false },
        Sunday: { open: "", close: "", closed: true },
      },
    },
  ]));
  const ok = await client.callTool({ name: "get_salon_information", arguments: {} });
  expect(ok.isError).toBeFalsy();
  const weekly = (ok.structuredContent as {
    weeklyHours: Array<{ weekday: string; status: string; opens: string | null; closes: string | null }>;
  }).weeklyHours;
  expect(weekly.find((h) => h.weekday === "monday")).toEqual({
    weekday: "monday",
    status: "open",
    opens: "08:00",
    closes: "17:00",
  });
  expect(weekly.find((h) => h.weekday === "sunday")).toEqual({
    weekday: "sunday",
    status: "closed",
    opens: null,
    closes: null,
  });

  request.mockResolvedValueOnce(Response.json([
    {
      business_name: "Smarter Dog Grooming",
      business_hours: {
        Monday: { open: "", close: "", closed: false },
      },
    },
  ]));
  const bad = await client.callTool({ name: "get_salon_information", arguments: {} });
  expect(bad.isError).toBe(true);
});

