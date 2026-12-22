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

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
const clock = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const publishedDay = z.discriminatedUnion("closed", [
  z.object({ closed: z.literal(true) }),
  z.object({ closed: z.literal(false), open: clock, close: clock }),
]);
const weeklyHours = z.object({
  Monday: publishedDay.optional(), Tuesday: publishedDay.optional(),
  Wednesday: publishedDay.optional(), Thursday: publishedDay.optional(),
  Friday: publishedDay.optional(), Saturday: publishedDay.optional(),
  Sunday: publishedDay.optional(),
});
const publicText = z.string().trim().max(500);
const salonFacts = z.array(z.object({
  business_name: publicText.min(1),
  business_phone: z.string().trim().max(50).regex(/^[+0-9() .-]*$/),
  business_email: z.union([z.literal(""), z.email()]),
  business_address: publicText,
  business_hours: weeklyHours,
})).length(1);

const suggestionsSchema = z.strictObject({
  status: z.enum(["suggestions", "no_matches"]),
  timeZone: z.literal("Europe/London"),
  publishedWindow: z.object({ from: day, to: day }),
  days: z.array(z.object({ date: day, url: z.url() })).max(14),
  availability: z.literal("day_only"),
  notice: z.string(),
});
const managementSchema = z.strictObject({
  url: z.url(),
  signInRequired: z.literal(true),
});
const salonInformationSchema = z.strictObject({
  name: z.string(),
  whatsappPhone: z.string().nullable(),
  email: z.string().nullable(),
  address: z.string().nullable(),
  weeklyHours: z.array(z.object({
    weekday: z.enum(weekdays),
    status: z.enum(["open", "closed", "not_published"]),
    opens: clock.nullable(),
    closes: clock.nullable(),
  })).length(7),
  timeZone: z.literal("Europe/London"),
  servicesUrl: z.url(),
  bookingUrl: z.url(),
  notice: z.string(),
});
const availabilityNotice = "These are suggestions only. No time slot or availability for a particular dog is guaranteed. Sign in to check and complete a booking.";
const salonNotice = "These are published reference hours, not date-specific opening or appointment availability. Check the calendar for suggested days and the services page for published prices.";

async function readPublicRpc(
  rpc: "get_public_open_days" | "get_public_salon_facts",
  env: NodeJS.ProcessEnv,
  request: typeof fetch,
) {
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
  if (!key || !env.VITE_SUPABASE_URL) throw new Error("Missing public RPC configuration");
  const url = new URL("/rest/v1/rpc/" + rpc, env.VITE_SUPABASE_URL);
  if (url.protocol !== "https:") throw new Error("Invalid public RPC origin");
  const response = await request(url, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: "{}",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Public data unavailable");
  return response.json() as Promise<unknown>;
}

async function readCalendar(env: NodeJS.ProcessEnv, request: typeof fetch) {
  const rows = calendar.parse(await readPublicRpc("get_public_open_days", env, request));
  if (new Set(rows.map(row => row.setting_date)).size !== rows.length) {
    throw new Error("Duplicate calendar dates");
  }
  return rows.sort((a, b) => a.setting_date.localeCompare(b.setting_date));
}

async function readSalonInformation(env: NodeJS.ProcessEnv, request: typeof fetch) {
  const [facts] = salonFacts.parse(await readPublicRpc("get_public_salon_facts", env, request));
  const hours = weekdays.map(weekday => {
    const published = facts.business_hours[weekday];
    if (!published) return { weekday, status: "not_published" as const, opens: null, closes: null };
    if (published.closed) return { weekday, status: "closed" as const, opens: null, closes: null };
    if (published.open >= published.close) throw new Error("Invalid reference hours");
    return { weekday, status: "open" as const, opens: published.open, closes: published.close };
  });
  return salonInformationSchema.parse({
    name: facts.business_name,
    whatsappPhone: facts.business_phone || null,
    email: facts.business_email || null,
    address: facts.business_address || null,
    weeklyHours: hours,
    timeZone: "Europe/London",
    servicesUrl: origin + "/services",
    bookingUrl: origin + "/book",
    notice: salonNotice,
  });
}

function message(text: string) {
  return { content: [{ type: "text" as const, text }] };
}

function bookingServer(audience: Audience, env: NodeJS.ProcessEnv, request: typeof fetch) {
  const server = new McpServer({ name: "smarter-dog-" + audience, version: "1.0.0" });
  const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true };
  const path = audience === "customer" ? "/book/new" : "/staff/";
  const link = (date: string) => origin + path + "?date=" + date;

  server.registerTool("suggest_grooming_days", {
    description: "Find open days below the daily cap in the public London calendar. No slot or dog-specific availability is guaranteed. Include this caveat with suggestions.",
    inputSchema: z.strictObject({
      from: day.optional().describe("First date to consider, inclusive (YYYY-MM-DD)"),
      to: day.optional().describe("Last date to consider, inclusive (YYYY-MM-DD)"),
      limit: z.number().int().min(1).max(14).default(5),
    }),
    outputSchema: suggestionsSchema,
    annotations,
  }, async ({ from, to, limit }) => {
    if (from && to && from > to) {
      return { ...message("The start date must be on or before the end date."), isError: true };
    }
    try {
      const rows = await readCalendar(env, request);
      const days = rows.filter(row => row.is_open && !row.is_fully_booked &&
        (!from || row.setting_date >= from) && (!to || row.setting_date <= to))
        .slice(0, limit)
        .map(row => ({ date: row.setting_date, url: link(row.setting_date) }));
      const structuredContent = suggestionsSchema.parse({
        status: days.length ? "suggestions" : "no_matches",
        timeZone: "Europe/London",
        publishedWindow: { from: rows[0].setting_date, to: rows[rows.length - 1].setting_date },
        days,
        availability: "day_only",
        notice: availabilityNotice,
      });
      return {
        ...message([
          days.length ? "Open days below the daily cap:" : "No matching days in the published calendar.",
          ...days.map(({ date, url }) => date + " " + url),
          availabilityNotice,
        ].join("\n")),
        structuredContent,
      };
    } catch {
      return { ...message("The public calendar is unavailable. Try again later."), isError: true };
    }
  });

  if (audience === "customer") {
    server.registerTool("manage_bookings", {
      description: "Get the sign-in link to view, change or cancel your own bookings.",
      inputSchema: z.strictObject({}),
      outputSchema: managementSchema,
      annotations,
    }, async () => ({
      ...message("Sign in to manage your bookings at " + origin + "/book"),
      structuredContent: { url: origin + "/book", signInRequired: true },
    }));
    server.registerTool("get_salon_information", {
      description: "Get published salon contact details and weekly reference hours, with links to services, prices and the booking portal. No individual price or appointment availability is returned.",
      inputSchema: z.strictObject({}),
      outputSchema: salonInformationSchema,
      annotations,
    }, async () => {
      try {
        const info = await readSalonInformation(env, request);
        return {
          ...message([
            info.name,
            ...(info.whatsappPhone ? ["WhatsApp: " + info.whatsappPhone] : []),
            ...(info.email ? ["Email: " + info.email] : []),
            ...(info.address ? ["Address: " + info.address] : []),
            "Published weekly reference hours (Europe/London):",
            ...info.weeklyHours.map(({ weekday, status, opens, closes }) =>
              weekday + ": " + (status === "open" ? opens + "–" + closes :
                status === "closed" ? "Closed" : "Not published")),
            "Services and published prices: " + info.servicesUrl,
            "Booking portal: " + info.bookingUrl,
            info.notice,
          ].join("\n")),
          structuredContent: info,
        };
      } catch {
        return { ...message("The public salon information is unavailable. Visit " + origin + " for published information."), isError: true };
      }
    });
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
