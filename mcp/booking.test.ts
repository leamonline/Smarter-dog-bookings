import { generateKeyPairSync, sign } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { expect, it, onTestFinished, vi } from "vitest";
import { bookingHandler } from "./booking.js";
import { consentPageHandler } from "./consentPage.js";
import { clearJwksCache, protectedResourceHandler } from "./oauth.js";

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

it("does not advertise io.modelcontextprotocol/ui extension on unauthenticated customer or staff servers", async () => {
  const customer = await fixture("customer");
  expect(customer.client.getServerCapabilities()?.extensions).toBeUndefined();
  const staff = await fixture("staff");
  expect(staff.client.getServerCapabilities()?.extensions).toBeUndefined();
});

it("logs strictly allowlisted PII-free JSON metadata for Vercel pre-parsed bodies and raw streams", async () => {
  const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
  const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  onTestFinished(() => {
    infoSpy.mockRestore();
    errorSpy.mockRestore();
  });

  const handler = bookingHandler("customer", {
    MCP_CUSTOMER_ENABLED: "true",
    MCP_CUSTOMER_AUTH_ENABLED: "false",
    MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
    VITE_SUPABASE_URL: "https://synthetic.invalid",
    VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic",
  }, vi.fn<typeof fetch>().mockResolvedValue(Response.json(rows)));

  let bodyReads = 0;
  let lastHandlerRejection: unknown = null;
  let lastResponseEnded = false;
  let nestedOverride: unknown = undefined;

  const readStreamBody = async (req: NodeJS.ReadableStream): Promise<string> => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
    }
    return Buffer.concat(chunks).toString("utf8");
  };

  const server = createServer((req, res) => {
    void (async () => {
      const mode = String(req.headers["x-test-mode"] ?? "parsed");
      bodyReads = 0;
      lastHandlerRejection = null;
      lastResponseEnded = false;

      try {
        if (mode === "parsed") {
          const parsed = JSON.parse(await readStreamBody(req)) as unknown;
          Object.defineProperty(req, "body", { value: parsed, configurable: true });
        } else if (mode === "counting") {
          const parsed = JSON.parse(await readStreamBody(req)) as unknown;
          Object.defineProperty(req, "body", {
            configurable: true,
            get() {
              bodyReads += 1;
              return parsed;
            },
          });
        } else if (mode === "nonmemo-stream") {
          if (req.readableLength === 0 && !req.readableEnded) {
            await once(req, "readable");
          }
          Object.defineProperty(req, "body", {
            configurable: true,
            get() {
              bodyReads += 1;
              const chunk = req.read() as Buffer | string | null;
              if (chunk === null) return undefined;
              return JSON.parse(typeof chunk === "string" ? chunk : chunk.toString("utf8")) as unknown;
            },
          });
        } else if (mode === "throwing-body") {
          Object.defineProperty(req, "body", {
            configurable: true,
            get() {
              bodyReads += 1;
              throw new Error("Invalid JSON Bearer super-secret-token");
            },
          });
        } else if (mode === "throwing-nested") {
          Object.defineProperty(req, "body", { value: nestedOverride, configurable: true });
        }
        // mode === "raw" leaves req.body undefined so the transport reads the Node stream.

        await handler(req as Parameters<typeof handler>[0], res);
        lastResponseEnded = res.writableEnded;
      } catch (err) {
        lastHandlerRejection = err;
        lastResponseEnded = res.writableEnded;
        if (!res.headersSent) res.writeHead(500);
        res.end();
      }
    })();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  onTestFinished(() => {
    server.close();
    server.closeAllConnections();
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test address");
  const endpoint = `http://127.0.0.1:${address.port}/api/mcp/customer`;

  const post = async (mode: string, body: unknown) => fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: "Bearer super-secret-token-never-log",
      "x-test-mode": mode,
    },
    body: JSON.stringify(body),
  });

  const cases: Array<{ mode: string; body: unknown; expectedStatus: number; expected: Record<string, unknown> }> = [
    {
      mode: "parsed",
      body: {
        jsonrpc: "2.0",
        id: 10,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "synthetic", version: "1.0.0" },
        },
      },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "initialize", status: 200 },
    },
    {
      mode: "parsed",
      body: { jsonrpc: "2.0", id: 11, method: "ping" },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "ping", status: 200 },
    },
    {
      mode: "parsed",
      body: { jsonrpc: "2.0", id: 1, method: "resources/read", params: { uri: "ui://smarter-dog/booking-widget-v2.html" } },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "resources/read", resourceUri: "ui://smarter-dog/booking-widget-v2.html", status: 200 },
    },
    {
      mode: "parsed",
      body: { jsonrpc: "2.0", id: 2, method: "resources/read", params: { uri: "ui://smarter-dog/booking-widget.html" } },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "resources/read", resourceUri: "ui://smarter-dog/booking-widget.html", status: 200 },
    },
    {
      mode: "parsed",
      body: { jsonrpc: "2.0", id: 3, method: "resources/read", params: { uri: "ui://evil/owner@example.com?token=secret-value" } },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "resources/read", resourceUri: "other", status: 200 },
    },
    {
      mode: "parsed",
      body: { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "suggest_grooming_days", arguments: { note: "Bella dog-owner@example.com" } } },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "tools/call", tool: "suggest_grooming_days", status: 200 },
    },
    {
      mode: "parsed",
      body: { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "secret_Bella_owner@example.com" } },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "tools/call", tool: "other", status: 200 },
    },
    {
      mode: "parsed",
      body: { jsonrpc: "2.0", id: 6, method: "custom/secret_token_method" },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "other", status: 200 },
    },
    {
      mode: "parsed",
      body: [{ jsonrpc: "2.0", id: 7, method: "ping" }],
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "batch", status: 200 },
    },
    {
      mode: "raw",
      body: { jsonrpc: "2.0", id: 12, method: "ping" },
      expectedStatus: 200,
      expected: { event: "mcp_request", audience: "customer", method: "other", status: 200 },
    },
  ];

  for (const testCase of cases) {
    infoSpy.mockClear();
    errorSpy.mockClear();
    const res = await post(testCase.mode, testCase.body);
    await res.text();
    expect(lastHandlerRejection).toBeNull();
    expect(res.status).toBe(testCase.expectedStatus);
    expect(infoSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
    const rawLine = String(infoSpy.mock.calls[0][0]);
    expect(rawLine).not.toMatch(/super-secret-token|owner@example\.com|secret-value|Bella|secret_token_method|authorization/i);
    const parsed = JSON.parse(rawLine) as Record<string, unknown>;
    expect(parsed).toMatchObject(testCase.expected);
    expect(parsed.status).toBe(testCase.expectedStatus);
    expect(typeof parsed.durationMs).toBe("number");
    if (testCase.expected.method !== "resources/read") {
      expect(parsed).not.toHaveProperty("resourceUri");
    }
    if (testCase.expected.method !== "tools/call") {
      expect(parsed).not.toHaveProperty("tool");
    }
  }

  // Read-counting getter confirms req.body is evaluated exactly once.
  infoSpy.mockClear();
  const countingRes = await post("counting", {
    jsonrpc: "2.0",
    id: 13,
    method: "resources/read",
    params: { uri: "ui://smarter-dog/booking-widget-v2.html" },
  });
  await countingRes.text();
  expect(countingRes.status).toBe(200);
  expect(bodyReads).toBe(1);
  expect(JSON.parse(String(infoSpy.mock.calls[0][0]))).toMatchObject({
    event: "mcp_request",
    method: "resources/read",
    resourceUri: "ui://smarter-dog/booking-widget-v2.html",
    status: 200,
  });

  // Non-memoising stream-consuming getter still returns HTTP 200 because req.body is read once.
  infoSpy.mockClear();
  const nonMemoRes = await post("nonmemo-stream", {
    jsonrpc: "2.0",
    id: 14,
    method: "resources/read",
    params: { uri: "ui://smarter-dog/booking-widget-v2.html" },
  });
  await nonMemoRes.text();
  expect(lastHandlerRejection).toBeNull();
  expect(nonMemoRes.status).toBe(200);
  expect(bodyReads).toBe(1);
  expect(JSON.parse(String(infoSpy.mock.calls[0][0]))).toMatchObject({
    event: "mcp_request",
    method: "resources/read",
    resourceUri: "ui://smarter-dog/booking-widget-v2.html",
    status: 200,
  });

  // Throwing req.body getter is caught, returns HTTP 500, ends res, logs PII-free mcp_error, and closes server.
  infoSpy.mockClear();
  errorSpy.mockClear();
  const closeSpy = vi.spyOn(McpServer.prototype, "close");
  try {
    const throwRes = await post("throwing-body", {});
    await throwRes.text();
    expect(lastHandlerRejection).toBeNull();
    expect(lastResponseEnded).toBe(true);
    expect(bodyReads).toBe(1);
    expect(throwRes.status).toBe(500);
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(infoSpy).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledTimes(1);
    const rawThrowErr = String(errorSpy.mock.calls[0][0]);
    expect(rawThrowErr).not.toMatch(/super-secret-token|Invalid JSON|Bearer/i);
    expect(JSON.parse(rawThrowErr)).toMatchObject({
      event: "mcp_error",
      audience: "customer",
      method: "other",
      status: 500,
      errorName: "Error",
    });
  } finally {
    closeSpy.mockRestore();
  }

  // Throwing nested getters (method, params, params.uri, params.name) never escape unhandled.
  const nestedBodies: unknown[] = [
    Object.defineProperty({}, "method", { enumerable: true, get() { throw new Error("secret_method_getter"); } }),
    Object.defineProperty({ method: "tools/call" }, "params", { enumerable: true, get() { throw new Error("secret_params_getter"); } }),
    { method: "resources/read", params: Object.defineProperty({}, "uri", { enumerable: true, get() { throw new Error("secret_uri_getter"); } }) },
    { method: "tools/call", params: Object.defineProperty({}, "name", { enumerable: true, get() { throw new Error("secret_name_getter"); } }) },
  ];
  for (const nested of nestedBodies) {
    infoSpy.mockClear();
    errorSpy.mockClear();
    nestedOverride = nested;
    const nestedRes = await post("throwing-nested", {});
    await nestedRes.text();
    expect(lastHandlerRejection).toBeNull();
    expect(lastResponseEnded).toBe(true);
    expect([200, 400, 500]).toContain(nestedRes.status);
    const allLogs = [...infoSpy.mock.calls, ...errorSpy.mock.calls].map((args) => String(args[0])).join("\n");
    expect(allLogs).not.toMatch(/secret_method_getter|secret_params_getter|secret_uri_getter|secret_name_getter/i);
    expect(infoSpy.mock.calls.length + errorSpy.mock.calls.length).toBe(1);
  }

  // Caught errors with identifier-shaped poisoned names, emails, or throwing name getters collapse to "Error".
  const handleRequestSpy = vi.spyOn(StreamableHTTPServerTransport.prototype, "handleRequest");
  try {
    const poisonedEmailErr = new Error("Bearer leaked-token alice@example.com");
    poisonedEmailErr.name = "alice@example.com";
    infoSpy.mockClear();
    errorSpy.mockClear();
    handleRequestSpy.mockRejectedValueOnce(poisonedEmailErr);
    const emailErrRes = await post("parsed", {
      jsonrpc: "2.0",
      id: 8,
      method: "tools/call",
      params: { name: "prepare_booking" },
    });
    await emailErrRes.text();
    expect(emailErrRes.status).toBe(500);
    expect(errorSpy).toHaveBeenCalledTimes(1);
    const rawEmailErr = String(errorSpy.mock.calls[0][0]);
    expect(rawEmailErr).not.toMatch(/leaked-token|alice@example\.com|Bearer/i);
    const parsedEmailErr = JSON.parse(rawEmailErr) as Record<string, unknown>;
    expect(parsedEmailErr).toMatchObject({
      event: "mcp_error",
      audience: "customer",
      method: "tools/call",
      tool: "prepare_booking",
      status: 500,
      errorName: "Error",
    });
    expect(typeof parsedEmailErr.durationMs).toBe("number");
    expect(parsedEmailErr).not.toHaveProperty("message");
    expect(parsedEmailErr).not.toHaveProperty("stack");
    expect(infoSpy).not.toHaveBeenCalled();

    const poisonedIdentifierErr = Object.assign(new Error("x"), { name: "Biscuit_Secret_Token_123" });
    infoSpy.mockClear();
    errorSpy.mockClear();
    handleRequestSpy.mockRejectedValueOnce(poisonedIdentifierErr);
    const idErrRes = await post("parsed", {
      jsonrpc: "2.0",
      id: 15,
      method: "tools/call",
      params: { name: "prepare_booking" },
    });
    await idErrRes.text();
    expect(idErrRes.status).toBe(500);
    expect(infoSpy).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledTimes(1);
    const rawIdErr = String(errorSpy.mock.calls[0][0]);
    expect(rawIdErr).not.toMatch(/Biscuit|Secret_Token_123/i);
    expect(JSON.parse(rawIdErr)).toMatchObject({
      event: "mcp_error",
      method: "tools/call",
      tool: "prepare_booking",
      status: 500,
      errorName: "Error",
    });

    const throwingNameErr = new Error("secret");
    Object.defineProperty(throwingNameErr, "name", {
      get() {
        throw new Error("NAME_GETTER_SECRET");
      },
    });
    infoSpy.mockClear();
    errorSpy.mockClear();
    handleRequestSpy.mockRejectedValueOnce(throwingNameErr);
    const throwNameRes = await post("parsed", { jsonrpc: "2.0", id: 16, method: "ping" });
    await throwNameRes.text();
    expect(lastHandlerRejection).toBeNull();
    expect(lastResponseEnded).toBe(true);
    expect(throwNameRes.status).toBe(500);
    expect(infoSpy).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledTimes(1);
    const rawThrowNameErr = String(errorSpy.mock.calls[0][0]);
    expect(rawThrowNameErr).not.toContain("NAME_GETTER_SECRET");
    expect(JSON.parse(rawThrowNameErr)).toMatchObject({
      event: "mcp_error",
      method: "ping",
      status: 500,
      errorName: "Error",
    });

    // Verify allowlisted standard Error subclass name is preserved cleanly.
    infoSpy.mockClear();
    errorSpy.mockClear();
    handleRequestSpy.mockRejectedValueOnce(new TypeError("secret@example.com"));
    const typeErrRes = await post("parsed", { jsonrpc: "2.0", id: 9, method: "ping" });
    await typeErrRes.text();
    expect(typeErrRes.status).toBe(500);
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(errorSpy.mock.calls[0][0]))).toMatchObject({
      event: "mcp_error",
      method: "ping",
      status: 500,
      errorName: "TypeError",
    });
    expect(String(errorSpy.mock.calls[0][0])).not.toContain("secret@example.com");
  } finally {
    handleRequestSpy.mockRestore();
  }
});

it("serves bookingHandler, protectedResourceHandler, and consentPageHandler together over real loopback TCP sockets", async () => {
  clearJwksCache();
  const kp = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = { ...kp.publicKey.export({ format: "jwk" }), kid: "loopback-k1", alg: "ES256", use: "sig" };
  const supabaseUrl = "https://btjnxvgkpdbfrrqxvkfj.supabase.co";
  const issuer = `${supabaseUrl}/auth/v1`;
  const clientId = "loopback-client";
  const nowSec = Math.floor(Date.now() / 1000);
  const h = Buffer.from(JSON.stringify({ alg: "ES256", typ: "JWT", kid: "loopback-k1" })).toString("base64url");
  const p = Buffer.from(JSON.stringify({
    iss: issuer,
    aud: "authenticated",
    role: "authenticated",
    sub: "loopback-user",
    session_id: "loopback-sess",
    client_id: clientId,
    iat: nowSec - 10,
    exp: nowSec + 300,
  })).toString("base64url");
  const s = sign("sha256", Buffer.from(`${h}.${p}`, "ascii"), { key: kp.privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
  const token = `${h}.${p}.${s}`;

  const env: NodeJS.ProcessEnv = {
    MCP_CUSTOMER_ENABLED: "true",
    MCP_CUSTOMER_AUTH_ENABLED: "true",
    MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
    MCP_OAUTH_CLIENT_ID: clientId,
    VITE_SUPABASE_URL: supabaseUrl,
    VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
  };
  const upstreamFetch = vi.fn<typeof fetch>().mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/.well-known/jwks.json")) return Response.json({ keys: [jwk] });
    if (url.endsWith("/auth/v1/user")) return Response.json({ id: "loopback-user" });
    return new Response("unexpected", { status: 404 });
  });

  const mcp = bookingHandler("customer", env, upstreamFetch);
  const resource = protectedResourceHandler(env);
  const consent = consentPageHandler(env);

  const server = createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    if (pathname === "/.well-known/oauth-protected-resource/api/mcp/customer") {
      return void resource(req, res);
    }
    if (pathname === "/oauth/consent") {
      return void consent(req, res);
    }
    if (pathname === "/api/mcp/customer") {
      return void mcp(req, res);
    }
    res.writeHead(404).end();
  });

  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing loopback address");
  const base = `http://127.0.0.1:${address.port}`;

  try {
    // 1. Protected resource metadata endpoint
    const metaRes = await fetch(`${base}/.well-known/oauth-protected-resource/api/mcp/customer`);
    expect(metaRes.status).toBe(200);
    expect(metaRes.headers.get("content-type")).toContain("application/json");
    expect(await metaRes.json()).toMatchObject({
      resource: "https://staging.smarterdog.co.uk/api/mcp/customer",
      authorization_servers: [issuer],
      scopes_supported: ["openid", "profile", "email"],
    });

    // 2. OAuth consent page endpoint
    const consentRes = await fetch(`${base}/oauth/consent?authorization_id=auth-1`);
    expect(consentRes.status).toBe(200);
    expect(consentRes.headers.get("content-type")).toContain("text/html");
    expect(consentRes.headers.get("x-frame-options")).toBe("DENY");
    expect(consentRes.headers.get("content-security-policy")).toContain("script-src 'sha256-");
    const consentHtml = await consentRes.text();
    expect(consentHtml).toContain("Smarter Dog Grooming");

    // 3. Unauthenticated MCP request returns 401 with RFC 9728 WWW-Authenticate
    const unauthRes = await fetch(`${base}/api/mcp/customer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.headers.get("www-authenticate")).toContain(
      'resource_metadata="https://staging.smarterdog.co.uk/.well-known/oauth-protected-resource/api/mcp/customer"',
    );

    // 4. Authenticated MCP tools/list exposes only the 9 read-only/disconnect tools
    const listRes = await fetch(`${base}/api/mcp/customer`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    });
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as { result: { tools: Array<{ name: string }> } };
    const names = listJson.result.tools.map((t) => t.name);
    expect(names).toHaveLength(9);
    expect(names).toContain("get_profile");
    expect(names).toContain("disconnect_account");
    expect(names).not.toContain("prepare_booking");
    expect(names).not.toContain("confirm_booking");
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
