import type { IncomingMessage, ServerResponse } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { registerCustomerAuthenticatedTools } from "./customerTools.js";
import {
  buildWwwAuthenticateHeader,
  resolvePublicOrigin,
  verifyOAuthBearerToken,
  type VerifiedOAuthToken,
} from "./oauth.js";
import { registerBookingWidget } from "./widget.js";

type Audience = "customer" | "staff";
const day = z.iso.date();
const weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const calendar = z.array(z.object({
  setting_date: day,
  is_open: z.boolean(),
  is_fully_booked: z.boolean(),
})).min(1).max(181);

const businessHourEntry = z.object({
  closed: z.boolean().optional(),
  open: z.union([z.string().regex(/^\d{2}:\d{2}$/), z.literal("")]).optional(),
  close: z.union([z.string().regex(/^\d{2}:\d{2}$/), z.literal("")]).optional(),
});
const salonFacts = z.array(z.object({
  business_name: z.string().min(1),
  business_phone: z.string().optional().default(""),
  business_email: z.string().optional().default(""),
  business_address: z.string().optional().default(""),
  business_hours: z.record(z.string(), businessHourEntry).optional().default({}),
})).min(1);

const suggestionsSchema = z.object({
  status: z.enum(["suggestions", "no_matches"]),
  timeZone: z.literal("Europe/London"),
  publishedWindow: z.object({ from: day, to: day }),
  days: z.array(z.object({ date: day, url: z.string().url() })),
  availability: z.literal("day_only"),
  notice: z.string(),
});

const managementSchema = z.object({
  url: z.string().url(),
  signInRequired: z.literal(true),
});

const salonInformationSchema = z.object({
  name: z.string(),
  whatsappPhone: z.string().nullable(),
  email: z.string().nullable(),
  address: z.string().nullable(),
  weeklyHours: z.array(z.object({
    weekday: z.enum(weekdays),
    status: z.enum(["open", "closed", "not_published"]),
    opens: z.string().nullable(),
    closes: z.string().nullable(),
  })),
  timeZone: z.literal("Europe/London"),
  servicesUrl: z.string().url(),
  bookingUrl: z.string().url(),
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
  const url = new URL(`/rest/v1/rpc/${rpc}`, env.VITE_SUPABASE_URL);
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
  if (new Set(rows.map((row) => row.setting_date)).size !== rows.length) {
    throw new Error("Duplicate calendar dates");
  }
  return rows.sort((a, b) => a.setting_date.localeCompare(b.setting_date));
}

async function readSalonInformation(origin: string, env: NodeJS.ProcessEnv, request: typeof fetch) {
  const [facts] = salonFacts.parse(await readPublicRpc("get_public_salon_facts", env, request));
  const normalizedHours = Object.fromEntries(
    Object.entries(facts.business_hours).map(([key, value]) => [key.toLowerCase(), value]),
  );
  const hours = weekdays.map((weekday) => {
    const published = normalizedHours[weekday];
    if (!published) return { weekday, status: "not_published" as const, opens: null, closes: null };
    if (published.closed) return { weekday, status: "closed" as const, opens: null, closes: null };
    if (!published.open || !published.close || published.open >= published.close) {
      throw new Error("Invalid reference hours");
    }
    return { weekday, status: "open" as const, opens: published.open, closes: published.close };
  });
  return salonInformationSchema.parse({
    name: facts.business_name,
    whatsappPhone: facts.business_phone || null,
    email: facts.business_email || null,
    address: facts.business_address || null,
    weeklyHours: hours,
    timeZone: "Europe/London",
    servicesUrl: `${origin}/services`,
    bookingUrl: `${origin}/book`,
    notice: salonNotice,
  });
}

function message(text: string) {
  return { content: [{ type: "text" as const, text }] };
}

function bookingServer(
  audience: Audience,
  origin: string,
  env: NodeJS.ProcessEnv,
  request: typeof fetch,
  verifiedIdentity?: VerifiedOAuthToken,
) {
  const server = new McpServer({ name: `smarter-dog-${audience}`, version: "1.0.0" });
  const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true };
  const path = audience === "customer" ? "/book/new" : "/staff/";
  const link = (date: string) => `${origin}${path}?date=${date}`;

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
      const days = rows
        .filter((row) => row.is_open && !row.is_fully_booked &&
          (!from || row.setting_date >= from) && (!to || row.setting_date <= to))
        .slice(0, limit)
        .map((row) => ({ date: row.setting_date, url: link(row.setting_date) }));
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
          ...days.map(({ date, url }) => `${date} ${url}`),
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
      ...message(`Sign in to manage your bookings at ${origin}/book`),
      structuredContent: { url: `${origin}/book`, signInRequired: true },
    }));

    server.registerTool("get_salon_information", {
      description: "Get published salon contact details and weekly reference hours, with links to services, prices and the booking portal. No individual price or appointment availability is returned.",
      inputSchema: z.strictObject({}),
      outputSchema: salonInformationSchema,
      annotations,
    }, async () => {
      try {
        const info = await readSalonInformation(origin, env, request);
        return {
          ...message([
            info.name,
            ...(info.whatsappPhone ? [`WhatsApp: ${info.whatsappPhone}`] : []),
            ...(info.email ? [`Email: ${info.email}`] : []),
            ...(info.address ? [`Address: ${info.address}`] : []),
            "Published weekly reference hours (Europe/London):",
            ...info.weeklyHours.map(({ weekday, status, opens, closes }) =>
              `${weekday}: ${status === "open" ? `${opens}–${closes}` : status === "closed" ? "Closed" : "Not published"}`),
            `Services and published prices: ${info.servicesUrl}`,
            `Booking portal: ${info.bookingUrl}`,
            info.notice,
          ].join("\n")),
          structuredContent: info,
        };
      } catch {
        return {
          ...message(`The public salon information is unavailable. Visit ${origin} for published information.`),
          isError: true,
        };
      }
    });

    if (verifiedIdentity) {
      registerBookingWidget(server);
      registerCustomerAuthenticatedTools(server, verifiedIdentity, env, request);
    }
  } else {
    server.registerTool("open_staff_diary", {
      description: "Get a link to the staff diary for a selected date. Staff sign-in required.",
      inputSchema: z.strictObject({ date: day }),
      annotations,
    }, async ({ date }) => message(`Sign in to the staff diary at ${link(date)}`));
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

    let origin: string;
    try {
      origin = resolvePublicOrigin(env);
    } catch {
      return res.writeHead(500).end();
    }

    if (req.headers.origin !== undefined && req.headers.origin !== origin) {
      return res.writeHead(403).end();
    }
    if (req.method !== "POST") return res.writeHead(405, { Allow: "POST" }).end();

    let verifiedIdentity: VerifiedOAuthToken | undefined;
    if (audience === "customer" && env.MCP_CUSTOMER_AUTH_ENABLED === "true") {
      const result = await verifyOAuthBearerToken(req.headers.authorization, env, request);
      if (!result.ok) {
        res.setHeader("WWW-Authenticate", buildWwwAuthenticateHeader(origin));
        res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
        return res.end(JSON.stringify({ error: "unauthorized" }));
      }
      verifiedIdentity = result.identity;
    }

    const server = bookingServer(audience, origin, env, request, verifiedIdentity);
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
