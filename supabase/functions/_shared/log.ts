// Structured logging for Edge Functions (AE-06, step 1).
//
// One JSON line per call, to the stream Supabase function logs already
// capture. No network call, no secret, no schema: this module only decides
// what a log line may contain. Server-side Sentry reporting is a later step
// (it needs a production secret) and will reuse the same envelope.
//
// Privacy by construction:
//   - Field NAMES are allowlisted. Anything else is dropped, and the line says
//     how many were dropped, so a leak is a missing field, not a logged one.
//   - String VALUES are shortened and pattern-redacted as a second layer.
//   - The request id is only trusted if it is a UUID; otherwise a fresh one is
//     generated, so a caller cannot put arbitrary text into our logs.

import { captureFault } from "./captureFault.ts";

export type LogLevel = "info" | "warn" | "error";

/** Field names that may appear in a log line. Add deliberately, never casually. */
export const ALLOWED_FIELDS: ReadonlySet<string> = new Set([
  "code", // SQLSTATE or stable reason code
  "outcome", // accepted | refused | failed | unknown | skipped
  "channel", // whatsapp | sms | email | apns
  "status", // HTTP status
  "count",
  "duration_ms",
  "trigger_type",
  "booking_id", // row ids only, never names
  "human_id",
  "notification_id",
  "step",
]);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EVENT_RE = /^[a-z][a-z0-9_]{0,63}$/;
const MAX_STRING = 120;
const MAX_ERROR_MESSAGE = 200;

/** True only for a well-formed UUID: the one shape allowed in a request-id header. */
export function isRequestId(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value.trim());
}

/** Accept a caller's `x-request-id` only if it is a UUID; else mint one. */
export function resolveRequestId(inbound?: string | null): string {
  const candidate = (inbound ?? "").trim();
  return UUID_RE.test(candidate) ? candidate.toLowerCase() : crypto.randomUUID();
}

// Same families as src/lib/sentry.js redactPii. Ids (UUIDs) are deliberately
// left alone: they are the point of the allowlist.
export function redact(value: string): string {
  return value
    .replace(/(\+?44|0044|0)\s?[1-9]\d{2,3}[\s-]?\d{3}[\s-]?\d{3,4}/g, "[redacted-phone]")
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[redacted-email]")
    .replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}\b/gi, "[redacted-postcode]")
    .replace(/\bBearer\s+[A-Za-z0-9._~+/-]+={0,2}/gi, "Bearer [redacted-token]");
}

function cleanValue(value: unknown): string | number | boolean | null | undefined {
  if (value === null) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return redact(value).slice(0, MAX_STRING);
  return undefined; // objects, arrays, functions: never logged
}

export interface LogOptions {
  /** A refusal the system handled as designed. Logged at warn, never a fault. */
  expected?: boolean;
  /** Only the error's name and a redacted, shortened message are kept. */
  err?: unknown;
}

export interface LogLine {
  ts: string;
  level: LogLevel;
  fn: string;
  event: string;
  request_id: string;
  expected: boolean;
  dropped_fields?: number;
  error_name?: string;
  error_message?: string;
  [field: string]: unknown;
}

export type LogSink = (level: LogLevel, line: string) => void;

const consoleSink: LogSink = (level, line) => {
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
};

export function buildLine(
  fn: string,
  requestId: string,
  level: LogLevel,
  event: string,
  fields: Record<string, unknown> = {},
  opts: LogOptions = {},
  now: Date = new Date(),
): LogLine {
  // An expected refusal is never reported above warn.
  const effective: LogLevel = opts.expected && level === "error" ? "warn" : level;
  const line: LogLine = {
    ts: now.toISOString(),
    level: effective,
    fn,
    event: EVENT_RE.test(event) ? event : "invalid_event",
    request_id: requestId,
    expected: opts.expected === true,
  };
  let dropped = 0;
  for (const [key, raw] of Object.entries(fields)) {
    if (!ALLOWED_FIELDS.has(key)) {
      dropped++;
      continue;
    }
    const cleaned = cleanValue(raw);
    if (cleaned === undefined) {
      dropped++;
      continue;
    }
    line[key] = cleaned;
  }
  if (dropped > 0) line.dropped_fields = dropped;
  if (opts.err !== undefined) {
    const e = opts.err;
    // PostgREST errors are plain objects with a message, not Error instances.
    const obj = e !== null && typeof e === "object" ? (e as { name?: unknown; message?: unknown }) : null;
    line.error_name = e instanceof Error ? e.name : typeof obj?.name === "string" ? redact(obj.name).slice(0, 60) : typeof e;
    const msg = e instanceof Error ? e.message : typeof e === "string" ? e : typeof obj?.message === "string" ? obj.message : "";
    if (msg) line.error_message = redact(msg).slice(0, MAX_ERROR_MESSAGE);
  }
  return line;
}

export interface Logger {
  readonly requestId: string;
  info(event: string, fields?: Record<string, unknown>, opts?: LogOptions): void;
  warn(event: string, fields?: Record<string, unknown>, opts?: LogOptions): void;
  error(event: string, fields?: Record<string, unknown>, opts?: LogOptions): void;
}

/** Reports a finished fault line. Production default is the dormant Sentry reporter. */
export type FaultReporter = (line: LogLine) => Promise<unknown>;

// Keep an in-flight report alive after the response is sent, where the
// platform offers that; otherwise the attempt simply runs best-effort.
function keepAlive(p: Promise<unknown>): void {
  const rt = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime;
  try {
    rt?.waitUntil?.(p);
  } catch { /* best effort */ }
}

export function createLogger(
  fn: string,
  requestId: string,
  sink: LogSink = consoleSink,
  reporter: FaultReporter = (line) => captureFault(line),
): Logger {
  const emit = (level: LogLevel) =>
    (event: string, fields?: Record<string, unknown>, opts?: LogOptions) => {
      const line = buildLine(fn, requestId, level, event, fields, opts);
      sink(line.level, JSON.stringify(line));
      // The log line is the record. Reporting is a best-effort extra, and with
      // no SENTRY_DSN_EDGE it does nothing.
      if (line.level === "error" && !line.expected) {
        keepAlive(reporter(line).catch(() => undefined));
      }
    };
  return { requestId, info: emit("info"), warn: emit("warn"), error: emit("error") };
}
