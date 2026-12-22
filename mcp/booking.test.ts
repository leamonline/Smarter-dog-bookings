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

async function fixture(role: "customer" | "staff") {
  const request = vi.fn<typeof fetch>().mockImplementation(async () => Response.json(rows));
  const env = {
    MCP_CUSTOMER_ENABLED: String(role === "customer"),
    MCP_STAFF_ENABLED: String(role === "staff"),
    VITE_SUPABASE_URL: "https://synthetic.invalid",
    VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic",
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

it("hands customers only open, below-cap dates and a management link", async () => {
  const { client, request } = await fixture("customer");
  expect((await client.listTools()).tools.map(t => t.name)).toEqual(["suggest_grooming_days", "manage_bookings", "get_salon_information"]);
  const result = await client.callTool({ name: "suggest_grooming_days", arguments: {} });
  const text = JSON.stringify(result.content);
  expect(text).toContain("https://smarterdog.co.uk/book/new?date=2099-06-03");
  expect(text).not.toMatch(/2099-06-0[12]/);
  expect(text).toContain("below the daily cap");
  expect(result.structuredContent).toMatchObject({
    status: "suggestions", timeZone: "Europe/London", availability: "day_only",
    publishedWindow: { from: "2099-06-01", to: "2099-06-04" },
    days: [
      { date: "2099-06-03", url: "https://smarterdog.co.uk/book/new?date=2099-06-03" },
      { date: "2099-06-04", url: "https://smarterdog.co.uk/book/new?date=2099-06-04" },
    ],
  });
  expect(result.structuredContent).toMatchObject({ notice: expect.stringContaining("No time slot") });
  expect(text).toContain("No time slot or availability for a particular dog is guaranteed");
  expect(request).toHaveBeenCalledWith(new URL("https://synthetic.invalid/rest/v1/rpc/get_public_open_days"),
    expect.objectContaining({ body: "{}", method: "POST", headers: { apikey: "synthetic", "Content-Type": "application/json" } }));
  const management = await client.callTool({ name: "manage_bookings", arguments: {} });
  // Production serves the dashboard at /book but returns 404 for /book/.
  expect(management.content).toEqual([
    { type: "text", text: "Sign in to manage your bookings at https://smarterdog.co.uk/book" },
  ]);
  expect(management.structuredContent).toEqual({ url: "https://smarterdog.co.uk/book", signInRequired: true });
  expect((await client.callTool({ name: "open_staff_diary", arguments: { date: "2099-06-03" } })).isError).toBe(true);
});

it("limits staff results and opens the diary even on a full day", async () => {
  const { client } = await fixture("staff");
  expect((await client.listTools()).tools.map(t => t.name)).toEqual(["suggest_grooming_days", "open_staff_diary"]);
  const result = await client.callTool({ name: "suggest_grooming_days", arguments: { from: "2099-06-04", limit: 1 } });
  expect(JSON.stringify(result)).toContain("https://smarterdog.co.uk/staff/?date=2099-06-04");
  expect(JSON.stringify(result)).not.toMatch(/2099-06-03|\/book\//);
  const diary = await client.callTool({ name: "open_staff_diary", arguments: { date: "2099-06-02" } });
  expect(JSON.stringify(diary)).toContain("/staff/?date=2099-06-02");
  expect((await client.callTool({ name: "manage_bookings", arguments: {} })).isError).toBe(true);
  expect((await client.callTool({ name: "get_salon_information", arguments: {} })).isError).toBe(true);
});

it("rejects invalid input before fetching and distinguishes failures from no matches", async () => {
  const { client, request } = await fixture("customer");
  const suggest = (args = {}) => client.callTool({ name: "suggest_grooming_days", arguments: args });
  for (const args of [{ from: "2099-02-29" }, { to: "2099-02-29" }, { from: "2099-06-04", to: "2099-06-03" }, { limit: 15 }, { dog: "synthetic" }]) {
    expect((await suggest(args)).isError).toBe(true);
  }
  expect(request).not.toHaveBeenCalled();
  request.mockResolvedValueOnce(Response.json(rows.slice(0, 2)));
  const empty = await suggest();
  expect(JSON.stringify(empty)).toContain("No matching days");
  expect(empty.isError).not.toBe(true);
  expect(empty.structuredContent).toMatchObject({ status: "no_matches", days: [], availability: "day_only" });
  request.mockResolvedValueOnce(new Response("private", { status: 503 }))
    .mockResolvedValueOnce(Response.json([...rows, { setting_date: "private" }]))
    .mockRejectedValueOnce(new Error("private"))
    .mockResolvedValueOnce(Response.json([rows[2], rows[2]]));
  for (let i = 0; i < 4; i++) {
    const result = await suggest();
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result)).not.toMatch(/private|2099|synthetic/);
  }
});

it("sorts dates and applies inclusive bounds before limiting results", async () => {
  const { client, request } = await fixture("customer");
  request.mockResolvedValueOnce(Response.json([...rows].reverse().map(row => ({ ...row, secret: "private" }))));
  const result = await client.callTool({
    name: "suggest_grooming_days", arguments: { from: "2099-06-01", to: "2099-06-03", limit: 1 },
  });
  expect(result.structuredContent).toMatchObject({
    status: "suggestions", days: [{ date: "2099-06-03", url: "https://smarterdog.co.uk/book/new?date=2099-06-03" }],
  });
  expect(JSON.stringify(result)).not.toMatch(/book\/new\?date=2099-06-0[124]|private|secret/);
  const exact = await client.callTool({
    name: "suggest_grooming_days", arguments: { from: "2099-06-04", to: "2099-06-04" },
  });
  expect(exact.structuredContent).toMatchObject({ days: [{ date: "2099-06-04", url: "https://smarterdog.co.uk/book/new?date=2099-06-04" }] });
});

const facts = {
  business_name: "Synthetic Grooming Salon",
  business_phone: "+44 7700 900001",
  business_email: "salon@example.invalid",
  business_address: "Example Road",
  business_hours: {
    Monday: { closed: false, open: "08:30", close: "15:00", extra: "private_marker" },
    Thursday: { closed: true, open: "private_marker", close: "private_marker" },
    extra: { closed: false, open: "private_marker" },
  },
  closures: [{ date: "2099-06-02", label: "private_marker" }],
  settings: { depositBank: "private_marker" },
  pricing: "private_marker",
};

it("exposes only curated salon facts and published links to customers", async () => {
  const { client, request } = await fixture("customer");
  const tool = (await client.listTools()).tools.find(t => t.name === "get_salon_information");
  expect(tool?.annotations?.readOnlyHint).toBe(true);
  expect(tool?.outputSchema).toBeDefined();
  request.mockResolvedValueOnce(Response.json([facts]));
  const result = await client.callTool({ name: "get_salon_information", arguments: {} });
  expect(result.isError).not.toBe(true);
  expect(result.structuredContent).toMatchObject({
    name: facts.business_name, whatsappPhone: facts.business_phone,
    email: facts.business_email, address: facts.business_address,
    timeZone: "Europe/London", servicesUrl: "https://smarterdog.co.uk/services",
    bookingUrl: "https://smarterdog.co.uk/book",
    weeklyHours: [
      { weekday: "Monday", status: "open", opens: "08:30", closes: "15:00" },
      { weekday: "Tuesday", status: "not_published", opens: null, closes: null },
      { weekday: "Wednesday", status: "not_published", opens: null, closes: null },
      { weekday: "Thursday", status: "closed", opens: null, closes: null },
      { weekday: "Friday", status: "not_published", opens: null, closes: null },
      { weekday: "Saturday", status: "not_published", opens: null, closes: null },
      { weekday: "Sunday", status: "not_published", opens: null, closes: null },
    ],
  });
  expect(JSON.stringify(result)).not.toMatch(/private_marker|depositBank|"pricing"|"settings"/);
  expect(JSON.stringify(result.content)).toContain("Tuesday: Not published");
  expect(JSON.stringify(result.content)).toContain("Services and published prices: https://smarterdog.co.uk/services");
  expect(JSON.stringify(result.content)).toContain("not date-specific opening or appointment availability");
  expect(request).toHaveBeenCalledWith(new URL("https://synthetic.invalid/rest/v1/rpc/get_public_salon_facts"),
    expect.objectContaining({ body: "{}", method: "POST", headers: { apikey: "synthetic", "Content-Type": "application/json" }, redirect: "error" }));
});

it("withholds unpublished contact fields and does not invent hours", async () => {
  const { client, request } = await fixture("customer");
  request.mockResolvedValueOnce(Response.json([{ ...facts, business_phone: "", business_email: "", business_address: "", business_hours: {} }]));
  const result = await client.callTool({ name: "get_salon_information", arguments: {} });
  expect(result.structuredContent).toMatchObject({ whatsappPhone: null, email: null, address: null });
  expect(result.structuredContent).toMatchObject({ weeklyHours: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    .map(weekday => ({ weekday, status: "not_published", opens: null, closes: null })) });
  expect(JSON.stringify(result.content)).not.toMatch(/WhatsApp:|Email:|Address:|Closed/);
});

it("rejects malformed salon facts and hides upstream failures", async () => {
  const { client, request } = await fixture("customer");
  const info = (args = {}) => client.callTool({ name: "get_salon_information", arguments: args });
  expect((await info({ url: "https://foreign.invalid" })).isError).toBe(true);
  expect(request).not.toHaveBeenCalled();
  request.mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json([{ ...facts, business_hours: { Monday: { closed: false, open: "15:00", close: "08:30" } } }]))
    .mockResolvedValueOnce(Response.json([{ ...facts, business_hours: { Monday: { closed: false, open: "private_marker", close: "09:00" } } }]))
    .mockResolvedValueOnce(Response.json([{ ...facts, business_phone: "private_marker" }]))
    .mockResolvedValueOnce(new Response("private_marker", { status: 503 }))
    .mockRejectedValueOnce(new Error("private_marker"));
  for (let i = 0; i < 6; i++) {
    const result = await info();
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toBeUndefined();
    expect(JSON.stringify(result)).not.toMatch(/private_marker|Synthetic Grooming Salon/);
  }
});

it.each(["customer", "staff"] as const)("gates %s independently and rejects foreign origins", async role => {
  const { url, request } = await fixture(role);
  const other = new URL(role === "customer" ? "staff" : "customer", url);
  expect((await fetch(other, { method: "POST" })).status).toBe(404);
  expect((await fetch(url)).status).toBe(405);
  expect((await fetch(url, { method: "POST", headers: { Origin: "https://foreign.invalid" } })).status).toBe(403);
  expect(request).not.toHaveBeenCalled();
});

it.each([{}, { MCP_CUSTOMER_ENABLED: "true", VERCEL_ENV: "preview" },
  { MCP_CUSTOMER_ENABLED: "true", VITE_FORCE_OFFLINE: "1" }])("keeps disabled and sample deployments offline", async env => {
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
