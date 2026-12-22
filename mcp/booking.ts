import type { IncomingMessage, ServerResponse } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

type Audience = "customer" | "staff";
const origin = "https://smarterdog.co.uk";
const day = z.iso.date();
const calendar = z.array(z.object({
  setting_date: day,
  is_open: z.boolean(),
  is_fully_booked: z.boolean(),
})).min(1).max(181);

async function readCalendar(env: NodeJS.ProcessEnv, request: typeof fetch) {
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
  if (!key || !env.VITE_SUPABASE_URL) throw new Error("Missing public calendar configuration");
  const url = new URL("/rest/v1/rpc/get_public_open_days", env.VITE_SUPABASE_URL);
  if (url.protocol !== "https:") throw new Error("Invalid calendar origin");
  const response = await request(url, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: "{}",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Calendar unavailable");
  return calendar.parse(await response.json());
}

function message(text: string) {
  return { content: [{ type: "text" as const, text }] };
}

function bookingServer(audience: Audience, env: NodeJS.ProcessEnv, request: typeof fetch) {
  const server = new McpServer({ name: "smarter-dog-" + audience, version: "1.0.0" });
  const annotations = { readOnlyHint: true };
  const path = audience === "customer" ? "/book/new" : "/staff/";
  const link = (date: string) => origin + path + "?date=" + date;

  server.registerTool("suggest_grooming_days", {
    description: "Find open days below the daily cap in the public London calendar. No slot or dog-specific availability is guaranteed. Include this caveat with suggestions.",
    inputSchema: z.strictObject({
      from: day.optional().describe("First date to consider, inclusive (YYYY-MM-DD)"),
      limit: z.number().int().min(1).max(14).default(5),
    }),
    annotations,
  }, async ({ from, limit }) => {
    try {
      const rows = await readCalendar(env, request);
      const days = rows.filter(row => row.is_open && !row.is_fully_booked &&
        (!from || row.setting_date >= from))
        .slice(0, limit)
        .map(row => row.setting_date + " " + link(row.setting_date));
      return message([
        days.length ? "Open days below the daily cap:" : "No matching days in the published calendar.",
        ...days,
        "These are suggestions only. No time slot or availability for a particular dog is guaranteed. Sign in to check and complete a booking.",
      ].join("\n"));
    } catch {
      return { ...message("The public calendar is unavailable. Try again later."), isError: true };
    }
  });

  if (audience === "customer") {
    server.registerTool("manage_bookings", {
      description: "Get the sign-in link to view, change or cancel your own bookings.",
      inputSchema: z.strictObject({}),
      annotations,
    }, async () => message("Sign in to manage your bookings at " + origin + "/book/"));
  } else {
    server.registerTool("open_staff_diary", {
      description: "Get a link to the staff diary for a selected date. Staff sign-in required.",
      inputSchema: z.strictObject({ date: day }),
      annotations,
    }, async ({ date }) => message("Sign in to the staff diary at " + link(date)));
  }
  return server;
}

export function bookingHandler(audience: Audience, env = process.env, request = fetch) {
  const flag = audience === "customer" ? "MCP_CUSTOMER_ENABLED" : "MCP_STAFF_ENABLED";
  return async (req: IncomingMessage & { body?: unknown }, res: ServerResponse) => {
    res.setHeader("Cache-Control", "no-store");
    if (env[flag] !== "true" || env.VERCEL_ENV === "preview" || env.VITE_FORCE_OFFLINE === "1") {
      return res.writeHead(404).end();
    }
    if (req.headers.origin !== undefined && req.headers.origin !== origin) {
      return res.writeHead(403).end();
    }
    if (req.method !== "POST") return res.writeHead(405, { Allow: "POST" }).end();

    const server = bookingServer(audience, env, request);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    try {
      await server.connect(transport);
      // Vercel parses JSON before invoking the handler. Node supplies a stream.
      await transport.handleRequest(req, res, req.body);
    } catch {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    } finally {
      await server.close();
    }
  };
}
