// Server-side fault reporting to Sentry (AE-06, step 3).
//
// DORMANT BY DEFAULT. With no `SENTRY_DSN_EDGE` secret in the function's
// environment every call here is a no-op, so merging and deploying this code
// sends nothing anywhere. Setting the secret is a separate production approval.
//
// What it sends: only what the structured logger already allowed into a log
// line (see log.ts: allowlisted field names, redacted and shortened strings).
// It takes a finished LogLine, never raw errors or request data, so a new
// field cannot reach Sentry without first being added to the logger allowlist.
//
// It speaks Sentry's HTTP envelope API directly rather than bundling an SDK:
// no new dependency, and the whole payload is visible in this file.
//
// It never throws and never blocks the caller beyond a short timeout: a broken
// Sentry must not break a reminder or a WhatsApp send.
import type { LogLine } from "./log.ts";

const SEND_TIMEOUT_MS = 3_000;

export interface ParsedDsn {
  publicKey: string;
  host: string;
  projectId: string;
}

/**
 * Parse `https://<key>@<host>/<projectId>`. Returns null for anything else,
 * including a non-https scheme or a host outside sentry.io, so a mistyped or
 * tampered secret cannot redirect events to an arbitrary server.
 */
export function parseDsn(raw: string | undefined | null): ParsedDsn | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (!(url.hostname === "sentry.io" || url.hostname.endsWith(".sentry.io"))) return null;
  const projectId = url.pathname.replace(/^\/+/, "");
  if (!url.username || !/^\d+$/.test(projectId)) return null;
  return { publicKey: url.username, host: url.host, projectId };
}

/** Faults only: an error-level line that is not a handled refusal. */
export function shouldReport(line: Pick<LogLine, "level" | "expected">): boolean {
  return line.level === "error" && line.expected !== true;
}

export interface EnvelopeOptions {
  release?: string;
  environment?: string;
}

/** Build the three-line Sentry envelope for one logged fault. */
export function buildEnvelope(
  line: LogLine,
  dsn: ParsedDsn,
  opts: EnvelopeOptions = {},
  eventId: string = crypto.randomUUID().replaceAll("-", ""),
): string {
  const tags: Record<string, string> = {
    runtime: "edge",
    fn: line.fn,
    event: line.event,
    request_id: line.request_id,
  };
  for (const key of ["code", "outcome", "channel", "status", "step"]) {
    const v = line[key];
    if (typeof v === "string" || typeof v === "number") tags[key] = String(v);
  }
  const event = {
    event_id: eventId,
    timestamp: line.ts,
    platform: "other",
    level: "error",
    logger: line.fn,
    message: line.event,
    ...(opts.release ? { release: opts.release } : {}),
    ...(opts.environment ? { environment: opts.environment } : {}),
    tags,
    ...(line.error_name
      ? {
        exception: {
          values: [{ type: line.error_name, value: line.error_message ?? line.event }],
        },
      }
      : {}),
    // Fingerprint by function and event so one failing path is one issue, not
    // one issue per message text.
    fingerprint: ["edge", line.fn, line.event],
  };
  const header = JSON.stringify({ event_id: eventId, sent_at: new Date().toISOString() });
  const itemHeader = JSON.stringify({ type: "event" });
  return `${header}\n${itemHeader}\n${JSON.stringify(event)}`;
}

/**
 * Report one fault. Resolves when the attempt finishes; never rejects.
 * `env` is injectable for tests; production reads Deno.env.
 */
export async function captureFault(
  line: LogLine,
  env: { get(name: string): string | undefined } = Deno.env,
  send: typeof fetch = fetch,
): Promise<"sent" | "skipped" | "failed"> {
  try {
    if (!shouldReport(line)) return "skipped";
    const dsn = parseDsn(env.get("SENTRY_DSN_EDGE"));
    if (!dsn) return "skipped";
    const body = buildEnvelope(line, dsn, {
      release: env.get("GIT_SHA") || undefined,
      environment: env.get("SENTRY_ENVIRONMENT") || "production",
    });
    const res = await send(`https://${dsn.host}/api/${dsn.projectId}/envelope/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-sentry-envelope",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${dsn.publicKey}, sentry_client=smarterdog-edge/1`,
      },
      body,
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

// ---------------------------------------------------------------------------
// Heartbeat (AE-06 step 4)
//
// Silence is a failure too: a reporter that never sends looks identical to a
// system with no faults. A scheduled function sends one Sentry cron check-in
// per successful run; a Sentry cron monitor (created by the owner, separately)
// raises an alert when the daily check-in is missing. Like captureFault this is
// dormant without SENTRY_DSN_EDGE, carries no customer data, and never throws.
// ---------------------------------------------------------------------------

/** Monitor slugs are fixed here so a typo cannot create stray monitors. */
export const HEARTBEAT_MONITORS = {
  dailyBookingReminder: "edge-notify-booking-reminder-daily",
} as const;

export type HeartbeatMonitor = typeof HEARTBEAT_MONITORS[keyof typeof HEARTBEAT_MONITORS];

/** Build the envelope for one cron check-in. */
export function buildHeartbeatEnvelope(
  monitor: HeartbeatMonitor,
  status: "ok" | "error",
  opts: EnvelopeOptions = {},
  checkInId: string = crypto.randomUUID().replaceAll("-", ""),
): string {
  const header = JSON.stringify({ sent_at: new Date().toISOString() });
  const itemHeader = JSON.stringify({ type: "check_in" });
  const payload = JSON.stringify({
    check_in_id: checkInId,
    monitor_slug: monitor,
    status,
    ...(opts.release ? { release: opts.release } : {}),
    ...(opts.environment ? { environment: opts.environment } : {}),
  });
  return `${header}\n${itemHeader}\n${payload}`;
}

/** Send one check-in. Resolves when the attempt finishes; never rejects. */
export async function sendHeartbeat(
  monitor: HeartbeatMonitor,
  status: "ok" | "error" = "ok",
  env: { get(name: string): string | undefined } = Deno.env,
  send: typeof fetch = fetch,
): Promise<"sent" | "skipped" | "failed"> {
  try {
    const dsn = parseDsn(env.get("SENTRY_DSN_EDGE"));
    if (!dsn) return "skipped";
    const body = buildHeartbeatEnvelope(monitor, status, {
      release: env.get("GIT_SHA") || undefined,
      environment: env.get("SENTRY_ENVIRONMENT") || "production",
    });
    const res = await send(`https://${dsn.host}/api/${dsn.projectId}/envelope/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-sentry-envelope",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${dsn.publicKey}, sentry_client=smarterdog-edge/1`,
      },
      body,
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
