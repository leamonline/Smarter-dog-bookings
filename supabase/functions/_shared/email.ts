// Shared email sender, through Resend (https://resend.com). Used by every
// function that emails: the notify-* functions, reminder-send and
// waitlist-offers. Reads RESEND_API_KEY and EMAIL_FROM at module load.
//
// EMAIL_FROM is a bare address on a domain verified in Resend, for example
// bookings@smarterdog.co.uk. The display name is added here.
//
// Every email goes as two parts: the plain text, word for word as the caller
// wrote it, and the same words in the salon's branded HTML (emailHtml.ts).
// Clients that cannot show HTML, and people who prefer plain text, get the text.

import { portalUrlFrom, renderEmailHtml } from "./emailHtml.ts";
import { fetchWithTimeout } from "./http.ts";

export const RESEND_ENDPOINT = "https://api.resend.com/emails";
const SENDER_NAME = "Smarter Dog Grooming";

const RESEND_KEY = Deno.env.get("RESEND_API_KEY")?.trim() ?? "";
const EMAIL_FROM = Deno.env.get("EMAIL_FROM")?.trim() ?? "";
const PORTAL_URL = portalUrlFrom(Deno.env.get("CUSTOMER_PORTAL_URL"));

export interface EmailSendOptions {
  /**
   * Customer emails carry a "Book or manage online" button to the customer
   * portal. Pass false for emails to staff (the waitlist alert).
   */
  portalButton?: boolean;
}

/** The two bodies of one email: the caller's plain text and its branded HTML. */
export function emailParts(
  subject: string,
  text: string,
  options: EmailSendOptions = {},
  portalUrl: string = PORTAL_URL,
): { text: string; html: string } {
  const showButton = options.portalButton ?? true;
  return {
    text,
    html: renderEmailHtml(text, { subject, portalUrl: showButton ? portalUrl : null }),
  };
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
 * Resend accepts it (HTTP 2xx). A 4xx is a definite rejection and carries
 * Resend's message, so notification_log records the real reason. A 5xx, a
 * timeout or a network error is `unknown`: the email may have gone, so callers
 * must not resend it automatically.
 */
export async function sendEmailDetailed(
  to: string,
  subject: string,
  text: string,
  options: EmailSendOptions = {},
): Promise<EmailSendResult> {
  if (!RESEND_KEY || !EMAIL_FROM) {
    return {
      ok: false,
      status: 0,
      errorMessage: "Email provider not configured (RESEND_API_KEY / EMAIL_FROM)",
      outcome: "not_configured",
    };
  }
  const parts = emailParts(subject, text, options);
  let res: Response;
  try {
    res = await fetchWithTimeout(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${SENDER_NAME} <${EMAIL_FROM}>`,
        to: [to],
        subject,
        text: parts.text,
        html: parts.html,
      }),
    });
  } catch (err) {
    return {
      ok: false,
      status: 0,
      errorMessage: boundProviderText(err instanceof Error ? err.message : String(err)) || "Resend request timed out or failed",
      outcome: "unknown",
    };
  }
  const ok = res.status >= 200 && res.status < 300;
  if (ok) return { ok: true, status: res.status, errorMessage: null, outcome: "accepted" };

  let errorMessage = `Resend HTTP ${res.status}`;
  try {
    const body = await res.json();
    const message = body?.message;
    if (typeof message === "string" && message.trim()) {
      errorMessage = `Resend HTTP ${res.status}: ${boundProviderText(message)}`;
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
