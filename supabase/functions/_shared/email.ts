// Shared email sender for SendGrid. Used by all notify-* functions.
// Reads SENDGRID_API_KEY and SENDGRID_FROM_EMAIL at module load.
//
// Every email goes as two parts: the plain text, word for word as the caller
// wrote it, and the same words in the salon's branded HTML (emailHtml.ts).
// Clients that cannot show HTML, and people who prefer plain text, get the text.

import { portalUrlFrom, renderEmailHtml } from "./emailHtml.ts";
import { fetchWithTimeout } from "./http.ts";

const SENDGRID_KEY = Deno.env.get("SENDGRID_API_KEY") ?? "";
const SENDGRID_FROM = Deno.env.get("SENDGRID_FROM_EMAIL") ?? "";
const PORTAL_URL = portalUrlFrom(Deno.env.get("CUSTOMER_PORTAL_URL"));

export interface EmailSendOptions {
  /**
   * Customer emails carry a "Book or manage online" button to the customer
   * portal. Pass false for emails to staff (the waitlist alert).
   */
  portalButton?: boolean;
}

/** The SendGrid `content` array: text/plain must come before text/html. */
export function emailContent(
  subject: string,
  text: string,
  options: EmailSendOptions = {},
  portalUrl: string = PORTAL_URL,
): Array<{ type: "text/plain" | "text/html"; value: string }> {
  const showButton = options.portalButton ?? true;
  return [
    { type: "text/plain", value: text },
    { type: "text/html", value: renderEmailHtml(text, { subject, portalUrl: showButton ? portalUrl : null }) },
  ];
}

export interface EmailSendResult {
  ok: boolean;
  status: number;
  /** Provider reason when the send was not accepted. Null on success. */
  errorMessage: string | null;
  outcome?: "accepted" | "rejected" | "unknown" | "not_configured";
}

function boundProviderText(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  return trimmed.length > 300 ? `${trimmed.slice(0, 297)}...` : trimmed;
}

/**
 * Send one email (plain text plus its branded HTML). `ok` is true only when
 * SendGrid accepts it (HTTP 2xx). A rejection carries SendGrid's message so
 * notification_log can record the real reason rather than a generic failure.
 */
export async function sendEmailDetailed(
  to: string,
  subject: string,
  text: string,
  options: EmailSendOptions = {},
): Promise<EmailSendResult> {
  if (!SENDGRID_KEY || !SENDGRID_FROM) {
    return {
      ok: false,
      status: 0,
      errorMessage: "SendGrid credentials not configured",
      outcome: "not_configured",
    };
  }
  let res: Response;
  try {
    res = await fetchWithTimeout("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${SENDGRID_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: SENDGRID_FROM, name: "Smarter Dog Grooming" },
        subject,
        content: emailContent(subject, text, options),
      }),
    });
  } catch (err) {
    return {
      ok: false,
      status: 0,
      errorMessage: boundProviderText(err instanceof Error ? err.message : String(err)) || "SendGrid request timed out or failed",
      outcome: "unknown",
    };
  }
  const ok = res.status >= 200 && res.status < 300;
  if (ok) return { ok: true, status: res.status, errorMessage: null, outcome: "accepted" };

  let errorMessage = `SendGrid HTTP ${res.status}`;
  try {
    const body = await res.json();
    const first = body?.errors?.[0]?.message;
    if (typeof first === "string" && first.trim()) {
      errorMessage = `SendGrid HTTP ${res.status}: ${boundProviderText(first)}`;
    }
  } catch {
    // Non-JSON error body — the status line is the error we can record.
  }
  const outcome = res.status >= 400 && res.status < 500 ? "rejected" : "unknown";
  return { ok: false, status: res.status, errorMessage, outcome };
}

export async function sendEmail(
  to: string,
  subject: string,
  text: string,
  options: EmailSendOptions = {},
): Promise<boolean> {
  return (await sendEmailDetailed(to, subject, text, options)).ok;
}
