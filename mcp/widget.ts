import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export const BOOKING_WIDGET_URI = "ui://smarter-dog/booking-widget.html";
export const BOOKING_WIDGET_MIME_TYPE = "text/html;profile=mcp-app";

export function renderBookingWidgetHtml(): string {
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Smarter Dog Booking</title>
<style>
  :root {
    --sd-ink: #193f39;
    --sd-cream: #f3eee4;
    --sd-card: #ffffff;
    --sd-accent: #f4c430;
    --sd-muted: #4b635e;
    --sd-border: #d5cfc2;
    --sd-danger: #9f2d2d;
    --sd-danger-bg: #fdf1f1;
    --sd-ok: #1b5e43;
    --sd-ok-bg: #ecf7f1;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 16px;
    font: 15px/1.45 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: var(--sd-ink);
    background: var(--sd-cream);
  }
  .card {
    background: var(--sd-card);
    border: 1px solid var(--sd-border);
    border-radius: 14px;
    padding: 16px;
    max-width: 520px;
    margin: 0 auto;
  }
  .eyebrow {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--sd-muted);
    margin: 0 0 6px;
  }
  h1 {
    font-size: 19px;
    line-height: 1.25;
    margin: 0 0 10px;
  }
  p { margin: 0 0 10px; }
  .banner {
    border-radius: 10px;
    padding: 10px 12px;
    margin: 10px 0;
    font-size: 14px;
  }
  .banner-warn { background: #fff6db; border: 1px solid #e6c66b; }
  .banner-error { background: var(--sd-danger-bg); border: 1px solid #e3b3b3; color: var(--sd-danger); }
  .banner-ok { background: var(--sd-ok-bg); border: 1px solid #9fd0b7; color: var(--sd-ok); }
  ul.rows { list-style: none; padding: 0; margin: 10px 0; }
  ul.rows li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid #ece7db;
  }
  ul.rows li:last-child { border-bottom: 0; }
  .meta { font-size: 13px; color: var(--sd-muted); }
  .link {
    display: inline-block;
    margin-top: 8px;
    padding: 8px 12px;
    border-radius: 8px;
    background: var(--sd-ink);
    color: #fff;
    text-decoration: none;
    font-weight: 600;
    font-size: 14px;
  }
  .badge {
    display: inline-block;
    font-size: 12px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--sd-cream);
    color: var(--sd-ink);
    margin-bottom: 8px;
  }
</style>
</head>
<body>
<main id="app" class="card" aria-live="polite">
  <p class="eyebrow">Smarter Dog Grooming</p>
  <h1>Loading appointment details…</h1>
  <p class="meta">Waiting for structured booking details from ChatGPT.</p>
</main>
<script>
(function () {
  var app = document.getElementById("app");
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function safeUrl(u) {
    try {
      var parsed = new URL(String(u || ""));
      return parsed.protocol === "https:" ? parsed.href : "";
    } catch (_) {
      return "";
    }
  }
  function renderRows(items) {
    if (!Array.isArray(items) || items.length === 0) return "";
    return '<ul class="rows">' + items.map(function (item) {
      var left = esc(item.dogName || item.name || item.label || "");
      var sub = item.service ? " · " + esc(item.service) : "";
      var right = esc(item.slot || item.priceLabel || item.value || "");
      return "<li><span><strong>" + left + "</strong>" + sub + "</span><span>" + right + "</span></li>";
    }).join("") + "</ul>";
  }
  function fallbackLink(url, label) {
    var href = safeUrl(url);
    if (!href) return "";
    return '<a class="link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(label || "Open booking portal") + "</a>";
  }
  function renderState(data) {
    var s = data && typeof data === "object" ? data : { widgetState: "loading" };
    var state = String(s.widgetState || s.status || "loading");
    var html = '<p class="eyebrow">Smarter Dog Grooming</p>';

    if (state === "loading") {
      html += '<h1>Checking appointment details…</h1><p class="meta">Please wait a moment.</p>';
    } else if (state === "empty" || state === "no_slots") {
      html += "<h1>No matching appointments</h1><p>" + esc(s.message || "Try another date or open the booking portal.") + "</p>";
      html += fallbackLink(s.portalUrl, "Open booking portal");
    } else if (state === "unavailable") {
      html += '<h1>Temporarily unavailable</h1><div class="banner banner-error">' + esc(s.message || "We could not complete this check just now.") + "</div>";
      html += fallbackLink(s.portalUrl, "Continue in booking portal");
    } else if (state === "expired") {
      html += '<h1>Confirmation expired</h1><div class="banner banner-warn">' + esc(s.message || "This review expired before confirmation. Please check times again.") + "</div>";
      html += fallbackLink(s.portalUrl, "Open booking portal");
    } else if (state === "conflict") {
      html += '<h1>Appointment no longer available</h1><div class="banner banner-error">' + esc(s.message || "That slot changed while you were reviewing. Please choose another time.") + "</div>";
      html += fallbackLink(s.portalUrl, "Check other times");
    } else if (state === "review_create" || state === "review_reschedule" || state === "review_cancel") {
      var title = state === "review_create" ? "Review your booking" : state === "review_reschedule" ? "Review your reschedule" : "Review cancellation";
      html += '<span class="badge">Not yet confirmed</span><h1>' + title + "</h1>";
      if (s.date) html += "<p><strong>Date:</strong> " + esc(s.date) + (s.dropOffTime ? " · Drop-off " + esc(s.dropOffTime) : "") + "</p>";
      html += renderRows(s.dogs || s.rows);
      if (s.estimatedTotalLabel) html += '<p><strong>Estimated guide total:</strong> ' + esc(s.estimatedTotalLabel) + "</p>";
      if (s.depositNotice) html += '<div class="banner banner-warn">' + esc(s.depositNotice) + "</div>";
      if (s.sameDayNoShowNotice) html += '<div class="banner banner-warn">' + esc(s.sameDayNoShowNotice) + "</div>";
      html += '<p class="meta">No slot is held until you confirm in chat. Expires at ' + esc(s.expiresAt || "shortly") + ".</p>";
    } else if (state === "booked" || state === "rescheduled") {
      html += '<div class="banner banner-ok"><strong>' + (state === "booked" ? "Booking confirmed" : "Appointment rescheduled") + "</strong></div>";
      if (s.replayed) html += '<p class="meta">Already confirmed — returning your existing receipt (no duplicate created).</p>';
      if (s.date) html += "<p><strong>Date:</strong> " + esc(s.date) + "</p>";
      html += renderRows(s.dogs || s.rows);
      html += fallbackLink(s.portalUrl, "Manage bookings");
    } else if (state === "cancelled") {
      html += '<div class="banner banner-ok"><strong>Appointment cancelled</strong></div>';
      if (s.replayed) html += '<p class="meta">Already cancelled — returning your existing receipt.</p>';
      html += "<p>" + esc(s.message || "Your visit has been cancelled.") + "</p>";
      html += fallbackLink(s.portalUrl, "Book another appointment");
    } else if (state === "disconnected") {
      html += "<h1>Account disconnected</h1><p>" + esc(s.message || "ChatGPT access to your Smarter Dog account has been revoked immediately.") + "</p>";
      html += fallbackLink(s.portalUrl, "Open booking portal");
    } else if (state === "portal_fallback") {
      html += "<h1>Continue in the booking portal</h1><p>" + esc(s.message || "Please complete this action on the Smarter Dog website.") + "</p>";
      html += fallbackLink(s.portalUrl, "Open booking portal");
    } else {
      html += "<h1>" + esc(s.title || "Smarter Dog appointments") + "</h1>";
      if (s.message) html += "<p>" + esc(s.message) + "</p>";
      html += renderRows(s.dogs || s.rows || s.items);
      html += fallbackLink(s.portalUrl, "Open booking portal");
    }
    app.innerHTML = html;
  }

  window.addEventListener("message", function (event) {
    var msg = event && event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "openai:set_globals" && msg.globals && msg.globals.toolOutput) {
      renderState(msg.globals.toolOutput);
    } else if (msg.jsonrpc === "2.0" && msg.method === "ui/notifications/tool-result" && msg.params) {
      renderState(msg.params.structuredContent || msg.params);
    }
  });
  if (window.openai && window.openai.toolOutput) {
    renderState(window.openai.toolOutput);
  }
})();
</script>
</body>
</html>`;
}

export function registerBookingWidget(server: McpServer): void {
  const html = renderBookingWidgetHtml();
  server.registerResource(
    "booking-widget",
    BOOKING_WIDGET_URI,
    {
      mimeType: BOOKING_WIDGET_MIME_TYPE,
      description: "Smarter Dog interactive booking review and appointment status widget.",
    },
    async () => ({
      contents: [
        {
          uri: BOOKING_WIDGET_URI,
          mimeType: BOOKING_WIDGET_MIME_TYPE,
          text: html,
          _meta: {
            ui: {
              csp: {
                connectDomains: [],
                resourceDomains: [],
              },
            },
          },
        },
      ],
    }),
  );
}
