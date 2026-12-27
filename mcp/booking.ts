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
import {
  BOOKING_WIDGET_URI,
  LEGACY_BOOKING_WIDGET_URI,
  registerBookingWidget,
} from "./widget.js";

const ALLOWED_RPC_METHODS = new Set([
  "initialize",
  "notifications/initialized",
  "tools/list",
  "tools/call",
  "resources/list",
  "resources/read",
  "prompts/list",
  "ping",
]);

const ALLOWED_TOOL_NAMES = new Set([
  "suggest_grooming_days",
  "manage_bookings",
  "get_salon_information",
  "open_staff_diary",
  "get_profile",
  "list_my_dogs",
  "list_services_and_prices",
  "find_available_appointments",
  "list_my_upcoming_bookings",
  "prepare_booking",
  "confirm_booking",
  "prepare_reschedule",
  "confirm_reschedule",
  "prepare_cancel",
  "confirm_cancel",
  "disconnect_account",
]);

const ALLOWED_WIDGET_URIS = new Set([
  BOOKING_WIDGET_URI,
  LEGACY_BOOKING_WIDGET_URI,
]);

interface SafeRpcMetadata {
  method: string;
  resourceUri?: string;
  tool?: string;
}

const ALLOWED_ERROR_NAMES = new Set([
  "Error",
  "TypeError",
  "RangeError",
  "SyntaxError",
  "ReferenceError",
  "URIError",
  "EvalError",
  "AbortError",
  "TimeoutError",
  "ZodError",
  "McpError",
  "CustomerApiError",
  "ApiError",
]);

function extractSafeRpcMetadata(body: unknown): SafeRpcMetadata {
  try {
    if (Array.isArray(body)) return { method: "batch" };
    if (!body || typeof body !== "object") return { method: "other" };
    const record = body as { method?: unknown; params?: unknown };
    const method = typeof record.method === "string" && ALLOWED_RPC_METHODS.has(record.method)
      ? record.method
      : "other";
    if (method === "resources/read") {
      const rawUri = record.params && typeof record.params === "object"
        ? (record.params as { uri?: unknown }).uri
        : undefined;
      const resourceUri = typeof rawUri === "string" && ALLOWED_WIDGET_URIS.has(rawUri)
        ? rawUri
        : "other";
      return { method, resourceUri };
    }
    if (method === "tools/call") {
      const rawName = record.params && typeof record.params === "object"
        ? (record.params as { name?: unknown }).name
        : undefined;
      const tool = typeof rawName === "string" && ALLOWED_TOOL_NAMES.has(rawName)
        ? rawName
        : "other";
      return { method, tool };
    }
    return { method };
  } catch {
    return { method: "other" };
  }
}

function sanitizeErrorName(err: unknown): string {
  try {
    if (err instanceof Error) {
      const name = err.name;
      if (typeof name === "string" && ALLOWED_ERROR_NAMES.has(name)) {
        return name;
      }
    }
  } catch {
    // Fall back to a static name if inspecting err or err.name throws.
  }
  return "Error";
}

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
    const startedAt = Date.now();
    let rpcMeta: SafeRpcMetadata = { method: "other" };
    let errorName: string | undefined;
    try {
      // Vercel parses JSON before invoking the handler. Node supplies a stream.
      const parsedBody = req.body;
      rpcMeta = extractSafeRpcMetadata(parsedBody);
      await server.connect(transport);
      await transport.handleRequest(req, res, parsedBody);
    } catch (err) {
      errorName = sanitizeErrorName(err);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    } finally {
      const durationMs = Math.max(0, Date.now() - startedAt);
      const status = errorName && res.statusCode < 400 ? 500 : res.statusCode;
      if (errorName) {
        console.error(JSON.stringify({
          event: "mcp_error",
          audience,
          ...rpcMeta,
          status,
          durationMs,
          errorName,
        }));
      } else {
        console.info(JSON.stringify({
          event: "mcp_request",
          audience,
          ...rpcMeta,
          status,
          durationMs,
        }));
      }
      try {
        await server.close();
      } catch {
        // Ignore close errors after response handling has completed.
      }
    }
  };
}
