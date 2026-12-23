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
    --sd-row-border: #ece7db;
    --sd-warn-bg: #fff6db;
    --sd-warn-border: #e6c66b;
    --sd-warn-ink: #193f39;
    --sd-danger: #9f2d2d;
    --sd-danger-bg: #fdf1f1;
    --sd-danger-border: #e3b3b3;
    --sd-ok: #1b5e43;
    --sd-ok-bg: #ecf7f1;
    --sd-ok-border: #9fd0b7;
    --sd-link-bg: #193f39;
    --sd-link-ink: #ffffff;
  }
  :root[data-theme="dark"] {
    --sd-ink: #f3eee4;
    --sd-cream: #142220;
    --sd-card: #1d312d;
    --sd-accent: #f4c430;
    --sd-muted: #b5c7c2;
    --sd-border: #36504a;
    --sd-row-border: #2c433e;
    --sd-warn-bg: #3b3117;
    --sd-warn-border: #8a7026;
    --sd-warn-ink: #fbe9b0;
    --sd-danger: #f6b3b3;
    --sd-danger-bg: #3d1f1f;
    --sd-danger-border: #7a3c3c;
    --sd-ok: #a8e2c5;
    --sd-ok-bg: #163629;
    --sd-ok-border: #2e6d52;
    --sd-link-bg: #f4c430;
    --sd-link-ink: #142220;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
  }
  body {
    font: 15px/1.45 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: var(--sd-ink);
    background: var(--sd-cream);
  }
  .shell {
    padding: 12px;
    display: flow-root;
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
  .banner-warn { background: var(--sd-warn-bg); border: 1px solid var(--sd-warn-border); color: var(--sd-warn-ink); }
  .banner-error { background: var(--sd-danger-bg); border: 1px solid var(--sd-danger-border); color: var(--sd-danger); }
  .banner-ok { background: var(--sd-ok-bg); border: 1px solid var(--sd-ok-border); color: var(--sd-ok); }
  ul.rows { list-style: none; padding: 0; margin: 10px 0; }
  ul.rows li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--sd-row-border);
  }
  ul.rows li:last-child { border-bottom: 0; }
  .meta { font-size: 13px; color: var(--sd-muted); }
  .link {
    display: inline-block;
    margin-top: 8px;
    padding: 8px 12px;
    border-radius: 8px;
    background: var(--sd-link-bg);
    color: var(--sd-link-ink);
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
<div id="root" class="shell">
<main id="app" class="card" aria-live="polite">
  <p class="eyebrow">Smarter Dog Grooming</p>
  <h1>Loading appointment details…</h1>
  <p class="meta">Waiting for structured booking details from ChatGPT.</p>
</main>
</div>
<script>
(function () {
  var root = document.getElementById("root");
  var app = document.getElementById("app");
  var isFramed = false;
  try {
    isFramed = Boolean(window.parent && window.parent !== window);
  } catch (_) {
    isFramed = true;
  }
  var rpcId = 0;
  var pendingRequests = Object.create(null);
  var bridgeInitialized = false;
  var lastBridgeHeight = 0;
  var lastOpenAiHeight = 0;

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
  function postToParent(payload) {
    if (!isFramed) return;
    try {
      window.parent.postMessage(payload, "*");
    } catch (_) {}
  }
  function rpcNotify(method, params) {
    postToParent({ jsonrpc: "2.0", method: method, params: params || {} });
  }
  function rpcRequest(method, params) {
    return new Promise(function (resolve, reject) {
      if (!isFramed) {
        reject(new Error("Not framed"));
        return;
      }
      var id = ++rpcId;
      pendingRequests[id] = { resolve: resolve, reject: reject };
      try {
        window.parent.postMessage({ jsonrpc: "2.0", id: id, method: method, params: params || {} }, "*");
      } catch (err) {
        delete pendingRequests[id];
        reject(err);
      }
    });
  }
  function applyHostContext(ctx) {
    if (!ctx || typeof ctx !== "object") return;
    if (ctx.theme === "dark") {
      document.documentElement.dataset.theme = "dark";
    } else if (ctx.theme === "light") {
      delete document.documentElement.dataset.theme;
    }
  }
  function reportSize() {
    var target = root || document.body;
    if (!target || typeof target.getBoundingClientRect !== "function") return;
    var height = Math.ceil(target.getBoundingClientRect().height);
    if (!height || height <= 0) return;
    if (bridgeInitialized && height !== lastBridgeHeight) {
      lastBridgeHeight = height;
      rpcNotify("ui/notifications/size-changed", { height: height });
    }
    if (window.openai && typeof window.openai.notifyIntrinsicHeight === "function" && height !== lastOpenAiHeight) {
      lastOpenAiHeight = height;
      try { window.openai.notifyIntrinsicHeight(height); } catch (_) {}
    }
  }
  function formatExpiry(value) {
    if (!value) return "shortly";
    var parsed = new Date(String(value));
    if (isNaN(parsed.getTime())) return String(value);
    try {
      var time = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/London",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(parsed);
      return time + " UK time";
    } catch (_) {
      return String(value);
    }
  }
  function renderRows(items) {
    if (!Array.isArray(items) || items.length === 0) return "";
    return '<ul class="rows">' + items.map(function (item) {
      var left = esc(item.dogName || item.name || item.label || "");
      var sub = item.service ? " · " + esc(item.service) : "";
      var rightParts = [];
      if (item.slot) rightParts.push(esc(item.slot));
      if (item.priceLabel) rightParts.push(esc(item.priceLabel));
      var right = rightParts.length ? rightParts.join(" · ") : esc(item.value || "");
      return "<li><span><strong>" + left + "</strong>" + sub + "</span><span>" + right + "</span></li>";
    }).join("") + "</ul>";
  }
  function fallbackLink(url, label) {
    var href = safeUrl(url);
    if (!href) return "";
    return '<a class="link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(label || "Open booking portal") + "</a>";
  }
  function extractToolResultState(params) {
    if (!params || typeof params !== "object") return null;
    if (params.structuredContent && typeof params.structuredContent === "object") {
      return params.structuredContent;
    }
    if (params.widgetState) return params;
    var text = "";
    if (Array.isArray(params.content)) {
      text = params.content
        .filter(function (item) { return item && item.type === "text" && typeof item.text === "string"; })
        .map(function (item) { return item.text; })
        .join("\\n");
    }
    return {
      widgetState: params.isError ? "unavailable" : "summary",
      message: text || (params.isError ? "We could not complete this check just now." : ""),
    };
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
      if (state === "review_reschedule" && s.previousDate) {
        html += "<p><strong>Current date:</strong> " + esc(s.previousDate) + "</p>";
      }
      if (s.date) html += "<p><strong>Date:</strong> " + esc(s.date) + (s.dropOffTime ? " · Drop-off " + esc(s.dropOffTime) : "") + "</p>";
      html += renderRows(s.dogs || s.rows);
      if (s.estimatedTotalLabel) html += '<p><strong>Estimated guide total:</strong> ' + esc(s.estimatedTotalLabel) + "</p>";
      if (s.depositNotice) html += '<div class="banner banner-warn">' + esc(s.depositNotice) + "</div>";
      if (s.sameDayNoShowNotice) html += '<div class="banner banner-warn">' + esc(s.sameDayNoShowNotice) + "</div>";
      html += '<p class="meta">No slot is held until you confirm in chat. Expires at ' + esc(formatExpiry(s.expiresAt)) + ".</p>";
    } else if (state === "booked" || state === "rescheduled") {
      html += '<div class="banner banner-ok"><strong>' + (state === "booked" ? "Booking confirmed" : "Appointment rescheduled") + "</strong></div>";
      if (s.replayed) html += '<p class="meta">Already confirmed — returning your existing receipt (no duplicate created).</p>';
      if (s.date) html += "<p><strong>Date:</strong> " + esc(s.date) + "</p>";
      var listItems = s.dogs || s.rows;
      if (Array.isArray(listItems) && listItems.length > 0) {
        html += renderRows(listItems);
      } else if (Array.isArray(s.bookingIds) && s.bookingIds.length > 0) {
        var count = s.bookingIds.length;
        var verb = state === "booked" ? "confirmed" : "rescheduled";
        html += "<p>" + esc(count) + " dog booking" + (count === 1 ? "" : "s") + " " + verb + ".</p>";
      }
      html += fallbackLink(s.portalUrl, "Manage bookings");
    } else if (state === "cancelled") {
      html += '<div class="banner banner-ok"><strong>Appointment cancelled</strong></div>';
      if (s.replayed) html += '<p class="meta">Already cancelled — returning your existing receipt.</p>';
      if (s.message) {
        html += "<p>" + esc(s.message) + "</p>";
      } else if (typeof s.cancelledCount === "number" && s.cancelledCount > 0) {
        html += "<p>" + esc(s.cancelledCount) + " dog booking" + (s.cancelledCount === 1 ? "" : "s") + " " + (s.cancelledCount === 1 ? "has" : "have") + " been cancelled.</p>";
      } else {
        html += "<p>Your visit has been cancelled.</p>";
      }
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
    reportSize();
  }
  function onMessage(event) {
    if (isFramed && event.source !== window.parent) return;
    var msg = event && event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "openai:set_globals" && msg.globals && msg.globals.toolOutput) {
      renderState(msg.globals.toolOutput);
      return;
    }
    if (msg.jsonrpc !== "2.0") return;
    if ((typeof msg.id === "number" || typeof msg.id === "string") && typeof msg.method !== "string") {
      var pending = pendingRequests[msg.id];
      if (!pending) return;
      delete pendingRequests[msg.id];
      if (msg.error) {
        pending.reject(msg.error);
      } else {
        pending.resolve(msg.result);
      }
      return;
    }
    if (msg.id !== undefined && msg.id !== null && typeof msg.method === "string") {
      if (msg.method === "ui/resource-teardown" || msg.method === "ping") {
        postToParent({ jsonrpc: "2.0", id: msg.id, result: {} });
      }
      return;
    }
    if (msg.method === "ui/notifications/tool-result" && msg.params) {
      var state = extractToolResultState(msg.params);
      if (state) renderState(state);
    } else if (msg.method === "ui/notifications/tool-cancelled") {
      var reason = msg.params && typeof msg.params === "object" && msg.params.reason
        ? msg.params.reason
        : "This request was cancelled.";
      renderState({ widgetState: "unavailable", message: reason });
    } else if (msg.method === "ui/notifications/host-context-changed") {
      applyHostContext(msg.params);
      reportSize();
    }
  }
  function initializeBridge() {
    if (!isFramed) return;
    rpcRequest("ui/initialize", {
      protocolVersion: "2026-01-26",
      appInfo: { name: "smarter-dog-booking-widget", version: "1.0.0" },
      appCapabilities: { availableDisplayModes: ["inline"] },
    }).then(function (result) {
      bridgeInitialized = true;
      if (result && typeof result === "object" && result.hostContext) {
        applyHostContext(result.hostContext);
      }
      rpcNotify("ui/notifications/initialized", {});
      reportSize();
    }).catch(function () {});
  }

  window.addEventListener("message", onMessage);
  app.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== "function") return;
    var link = target.closest("a.link[href]");
    if (!link) return;
    var href = safeUrl(link.getAttribute("href"));
    if (!href) {
      event.preventDefault();
      return;
    }
    if (!bridgeInitialized) return;
    event.preventDefault();
    rpcRequest("ui/open-link", { url: href }).catch(function () {
      if (window.openai && typeof window.openai.openExternal === "function") {
        try { window.openai.openExternal({ href: href }); return; } catch (_) {}
      }
      try { window.open(href, "_blank", "noopener,noreferrer"); } catch (_) {}
    });
  });
  if (root && typeof ResizeObserver === "function") {
    try {
      new ResizeObserver(function () { reportSize(); }).observe(root);
    } catch (_) {}
  }
  initializeBridge();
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
              prefersBorder: true,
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
