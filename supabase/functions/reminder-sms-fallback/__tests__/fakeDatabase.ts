// A small in-memory stand-in for the tables the SMS safety net reads and
// writes, answering the same PostgREST requests. It applies the real claim
// rule (idx_notification_log_idempotent: one pending/sent row per booking,
// trigger and customer), so two workers race here as they would in production.
// Synthetic data only. No network.

export type Row = Record<string, unknown>;

export const CUSTOMER: Row = {
  id: "human-1", name: "Synthetic", surname: "Customer", phone: "+447700900777", email: null,
  whatsapp: true, sms: true, whatsapp_opted_out: false, sms_opted_out: false, email_opted_out: false,
};

const DAY = 24 * 60 * 60 * 1000;
export const isoAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
export const dateIn = (days: number) => new Date(Date.now() + days * DAY).toISOString().slice(0, 10);

export const booking = (over: Row = {}): Row => ({
  id: "booking-1", status: "Booked", booking_date: dateIn(2), slot: "09:00", visit_id: null,
  cancellation_event_id: null, notify_human_ids: null, reminder_confirmed_at: null,
  dogs: { human_id: "human-1" }, ...over,
});

/** A reminder Meta accepted, two hours old unless told otherwise. */
export const notice = (over: Row = {}): Row => ({
  id: "log-1", booking_id: "booking-1", human_id: "human-1", channel: "whatsapp",
  trigger_type: "reminder", status: "sent", message_text: "Hi Synthetic, Bella is booked in tomorrow at 9:00am.",
  provider_message_id: "wamid.1", cancellation_event_id: null, error_message: null,
  created_at: isoAgo(2), ...over,
});

export const META_FAILED = "WhatsApp could not deliver this — the number may not be on WhatsApp (Meta 131026).";

export interface World {
  tables: Record<string, Row[]>;
  sms: Row[];
  calls: { method: string; path: string; search: string; body: unknown }[];
  /** Runs before each request; may change the world, or return a response. */
  before?: (req: { method: string; table: string; search: string; world: World }) => Response | void | Promise<Response | void>;
  /** What sms-send answers. */
  onSms?: () => Response | Promise<Response>;
}

export function world(tables: Record<string, Row[]>, hooks: Pick<World, "before" | "onSms"> = {}): World {
  return {
    tables: {
      notification_log: [], whatsapp_messages: [], bookings: [booking()], booking_events: [],
      day_settings: [], humans: [{ ...CUSTOMER }], salon_todos: [], ...tables,
    },
    sms: [],
    calls: [],
    ...hooks,
  };
}

const splitList = (raw: string) =>
  raw.replace(/^\(|\)$/g, "").split(",").map((v) => v.replace(/^"|"$/g, "")).filter(Boolean);

function matches(row: Row, column: string, expr: string): boolean {
  const dot = expr.indexOf(".");
  const op = expr.slice(0, dot);
  const arg = expr.slice(dot + 1);
  const value = row[column] ?? null;
  const text = value === null ? null : String(value);
  switch (op) {
    case "eq": return text === arg;
    case "in": return text !== null && splitList(arg).includes(text);
    case "lt": return text !== null && text < arg;
    case "gt": return text !== null && text > arg;
    case "gte": return text !== null && text >= arg;
    case "is": return arg === "null" ? value === null : text === arg;
    case "like": return text !== null &&
      new RegExp(`^${arg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*")}$`, "s").test(text);
    default: throw new Error(`fakeDatabase: unsupported filter ${column}=${expr}`);
  }
}

const RESERVED = new Set(["select", "order", "limit", "columns", "or"]);

function selected(rows: Row[], params: URLSearchParams): Row[] {
  let out = rows;
  for (const [column, expr] of params) {
    if (column === "or") {
      const parts = expr.slice(1, -1).match(/[a-z_]+\.[a-z]+\.(?:\([^)]*\)|[^,]*)/g) ?? [];
      out = out.filter((r) => parts.some((p) => matches(r, p.slice(0, p.indexOf(".")), p.slice(p.indexOf(".") + 1))));
    } else if (!RESERVED.has(column)) {
      out = out.filter((r) => matches(r, column, expr));
    }
  }
  return out;
}

const holdsSlot = (r: Row) => r.status === "pending" || r.status === "sent";
const sameSlot = (a: Row, b: Row) =>
  a.booking_id === b.booking_id && a.trigger_type === b.trigger_type && a.human_id === b.human_id;

let nextId = 0;

export function fakeFetch(w: World): typeof fetch {
  return async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    const method = init?.method ?? "GET";
    const table = url.pathname.split("/").at(-1)!;
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    w.calls.push({ method, path: url.pathname, search: decodeURIComponent(url.search), body });
    const intercepted = await w.before?.({ method, table, search: decodeURIComponent(url.search), world: w });
    if (intercepted) return intercepted;
    if (table === "sms-send") {
      w.sms.push(body);
      return w.onSms ? await w.onSms() : Response.json({ ok: true, twilio_sid: `SM-${w.sms.length}` });
    }
    const rows = w.tables[table];
    if (!rows) throw new Error(`fakeDatabase: unexpected request ${method} ${url.pathname}`);
    const wantsObject = new Headers(init?.headers).get("accept")?.includes("vnd.pgrst.object");

    if (method === "POST") {
      const added = (Array.isArray(body) ? body : [body]).map((r: Row) => ({
        id: `new-${++nextId}`, created_at: new Date(Date.now()).toISOString(), error_message: null, ...r,
      }));
      if (table === "notification_log" && added.some((a) => holdsSlot(a) && rows.some((r) => holdsSlot(r) && sameSlot(a, r)))) {
        return Response.json({ code: "23505", message: "duplicate key value" }, { status: 409 });
      }
      rows.push(...added);
      return Response.json(added, { status: 201 });
    }
    const hit = selected(rows, url.searchParams);
    if (method === "PATCH") {
      for (const r of hit) Object.assign(r, body);
      return Response.json(hit.map((r) => ({ ...r })));
    }
    if (method === "DELETE") {
      w.tables[table] = rows.filter((r) => !hit.includes(r));
      return Response.json(hit);
    }
    const copies = hit.map((r) => structuredClone(r));
    if (wantsObject && copies.length !== 1) {
      return Response.json({ code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" }, { status: 406 });
    }
    return Response.json(wantsObject ? copies[0] : copies);
  };
}

/** Run `body` with the fake in place of the network and console errors muted. */
export async function inWorld<T>(w: World, body: () => Promise<T>): Promise<T> {
  const oldFetch = globalThis.fetch;
  const oldError = console.error;
  globalThis.fetch = fakeFetch(w);
  console.error = () => {};
  try {
    return await body();
  } finally {
    globalThis.fetch = oldFetch;
    console.error = oldError;
  }
}
