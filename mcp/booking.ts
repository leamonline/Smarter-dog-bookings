import type { IncomingMessage, ServerResponse } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

type Audience = "customer" | "staff";
const origin = "https://smarterdog.co.uk";
const calendar = z.array(z.object({
  setting_date: z.iso.date(),
  is_open: z.boolean(),
  is_fully_booked: z.boolean(),
})).min(1);
const notice = (process.env.VERCEL_ENV === "preview" ? "SYNTHETIC PREVIEW. Dates are fictional. Links lead to the live site. " : "") + "Open days below the daily cap only. No time or place for a particular dog is guaranteed. Check in the booking system.";

async function readCalendar(request: typeof fetch) {
  const url = process.env.VITE_SUPABASE_URL;
  const apikey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !apikey) throw new Error("Calendar configuration missing");
  const response = await request(new URL("/rest/v1/rpc/get_public_open_days", url), {
    method: "POST",
    headers: { apikey, "Content-Type": "application/json" },
    body: "{}",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Calendar request failed");
  return calendar.parse(await response.json());
}

function result(text: string) {
  return { content: [{ type: "text" as const, text }] };
}

function bookingServer(audience: Audience, request: typeof fetch) {
  const server = new McpServer({ name: `smarter-dog-${audience}`, version: "1.0.0" });
  const staff = audience === "staff";
  const datedLink = (date: string) => `${origin}${staff ? "/staff/" : "/book/new"}?date=${date}`;
  const annotations = { readOnlyHint: true };
  server.registerTool("suggest_grooming_days", {
    description: `Find up to ten grooming dates with ${staff ? "staff diary" : "booking wizard"} links. ${notice}`,
    inputSchema: z.strictObject({ from: z.iso.date().optional(), to: z.iso.date().optional() }),
    annotations,
  }, async ({ from, to }) => {
    if (from && to && from > to) return { ...result("End date precedes start date."), isError: true };
    try {
      const rows = await readCalendar(request);
      const dates = rows
        .filter(row => row.is_open && !row.is_fully_booked)
        .map(row => row.setting_date)
        .filter(date => (!from || date >= from) && (!to || date <= to))
        .sort().slice(0, 10);
      const links = dates.map(date => `${date} ${datedLink(date)}`);
      return result([notice, ...links.length ? links : ["No matches in the published calendar."]].join("\n"));
    } catch {
      return { ...result("Could not check the public calendar. Please try again later."), isError: true };
    }
  });

  if (staff) {
    server.registerTool("open_diary", {
      description: "Return a staff sign-in link to the diary for a selected date.",
      inputSchema: z.strictObject({ date: z.iso.date() }),
      annotations,
    }, ({ date }) => result(datedLink(date)));
  } else {
    server.registerTool("manage_bookings", {
      description: "Return a link to sign in and review, change or cancel your bookings.",
      inputSchema: z.strictObject({}),
      annotations,
    }, () => result(`${origin}/book`));
  }
  return server;
}

export function bookingHandler(audience: Audience, request = fetch) {
  return async (req: IncomingMessage & { body?: unknown }, res: ServerResponse) => {
    res.setHeader("Cache-Control", "no-store");
    if (process.env[`MCP_${audience.toUpperCase()}_ENABLED`] !== "true") {
      res.writeHead(404).end();
      return;
    }
    if (req.headers.origin && req.headers.origin !== origin) {
      res.writeHead(403).end();
      return;
    }
    if (req.method !== "POST") {
      res.writeHead(405, { Allow: "POST" }).end();
      return;
    }
    // Stateless requests must never share a transport or tool registry.
    const server = bookingServer(audience, request);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    } finally {
      await server.close();
    }
  };
}
