import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { resolveOAuthPolicy, resolveSupabaseConfig } from "./oauth.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const CONSENT_SCRIPT = `(function () {
  var app = document.getElementById("app");

  function parseJsonArray(raw) {
    try {
      var parsed = JSON.parse(raw || "[]");
      return Array.isArray(parsed) ? parsed.filter(function (item) { return typeof item === "string"; }) : [];
    } catch (_) {
      return [];
    }
  }

  function parseJsonDict(raw) {
    var out = Object.create(null);
    try {
      var parsed = JSON.parse(raw || "{}");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return out;
      Object.keys(parsed).forEach(function (k) {
        if (k === "__proto__" || k === "constructor" || k === "prototype") return;
        if (typeof parsed[k] === "string") out[k] = parsed[k];
      });
    } catch (_) {}
    return out;
  }

  var CFG = {
    supabaseUrl: app.getAttribute("data-supabase-url") || "",
    publishableKey: app.getAttribute("data-publishable-key") || "",
    clientId: app.getAttribute("data-client-id") || "",
    allowedClientIds: parseJsonArray(app.getAttribute("data-allowed-client-ids")),
    deniedClientIds: parseJsonArray(app.getAttribute("data-denied-client-ids")),
    deniedRedirectHosts: parseJsonArray(app.getAttribute("data-denied-redirect-hosts")).map(function (h) {
      return h.toLowerCase();
    }),
    allowDcr: app.getAttribute("data-allow-dcr") === "true",
    clientLabels: parseJsonDict(app.getAttribute("data-client-labels"))
  };
  var params = new URLSearchParams(window.location.search);
  var authorizationId = params.get("authorization_id") || "";
  var session = null;
  var authDetails = null;

  function el(tag, props, children) {
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        if (k === "text") node.textContent = props[k];
        else if (k === "className") node.className = props[k];
        else node.setAttribute(k, props[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (typeof c === "string") node.appendChild(document.createTextNode(c));
      else if (c) node.appendChild(c);
    });
    return node;
  }

  function clear() {
    while (app.firstChild) app.removeChild(app.firstChild);
  }

  function showBanner(text, kind) {
    return el("div", { className: "banner banner-" + (kind || "info"), role: "alert", text: text });
  }

  function normaliseIdentifier(raw) {
    var v = String(raw || "").trim();
    if (v.indexOf("@") !== -1) return { email: v };
    var digits = v.replace(/[\\s()-]/g, "");
    if (digits.indexOf("07") === 0 && digits.length === 11) {
      return { phone: "+44" + digits.slice(1) };
    }
    return { phone: digits };
  }

  async function apiFetch(path, opts) {
    var headers = Object.assign({ apikey: CFG.publishableKey }, (opts && opts.headers) || {});
    if (session && session.access_token) {
      headers.Authorization = "Bearer " + session.access_token;
    }
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 10000);
    try {
      return await fetch(CFG.supabaseUrl + path, Object.assign({}, opts, {
        headers: headers,
        signal: controller.signal
      }));
    } finally {
      clearTimeout(timer);
    }
  }

  async function verifyRevokeGrant(clientIdOrNull) {
    try {
      var revokeRes = await apiFetch("/rest/v1/rpc/mcp_revoke_customer_grant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_client_id: clientIdOrNull })
      });
      if (!revokeRes.ok) return { ok: false };
      var count = await revokeRes.json();
      if (typeof count !== "number" || !Number.isFinite(count) || !Number.isInteger(count) || count < 0) {
        return { ok: false };
      }
      return { ok: true, revokedCount: count };
    } catch (_) {
      return { ok: false };
    }
  }

  function isDeniedRedirectHost(hostname) {
    var host = String(hostname || "").toLowerCase().replace(/\\.+$/, "");
    if (!host) return false;
    for (var i = 0; i < CFG.deniedRedirectHosts.length; i += 1) {
      var denied = CFG.deniedRedirectHosts[i];
      if (!denied) continue;
      if (host === denied || host.endsWith("." + denied)) {
        return true;
      }
    }
    return false;
  }

  function validateRedirectUrl(urlStr) {
    var parsed = new URL(String(urlStr || ""));
    if (parsed.username || parsed.password) {
      throw new Error("Unsafe redirect");
    }
    var host = parsed.hostname.toLowerCase();
    var isHttps = parsed.protocol === "https:";
    var isLoopbackHttp =
      parsed.protocol === "http:" &&
      (host === "127.0.0.1" || host === "localhost" || host === "[::1]" || host === "::1");
    if (!isHttps && !isLoopbackHttp) {
      throw new Error("Unsafe redirect");
    }
    if (isDeniedRedirectHost(host)) {
      throw new Error("Unsafe redirect");
    }
    return parsed;
  }

  function safeRedirect(urlStr) {
    var parsed = validateRedirectUrl(urlStr);
    window.location.assign(parsed.href);
  }

  function resolveClientLabel(authClientId, details) {
    if (authClientId && Object.hasOwn(CFG.clientLabels, authClientId)) {
      var configured = String(CFG.clientLabels[authClientId] || "").trim();
      if (configured) return configured;
    }
    var detailsName = details && details.client && typeof details.client.name === "string"
      ? details.client.name.trim()
      : "";
    if (detailsName) return detailsName;
    return "Connected AI assistant";
  }

  function renderSignIn(errorText) {
    clear();
    app.appendChild(el("h1", { text: authorizationId ? "Sign in to connect your AI assistant" : "Manage AI assistant connection" }));
    app.appendChild(el("p", { text: "Sign in with your Smarter Dog mobile number (or email) and password. No SMS codes are sent." }));
    if (errorText) app.appendChild(showBanner(errorText, "error"));

    var form = el("form");
    var idInput = el("input", { type: "text", name: "identifier", autocomplete: "username", placeholder: "07700 900123 or email@example.com", required: "required" });
    var pwInput = el("input", { type: "password", name: "password", autocomplete: "current-password", required: "required" });
    var submit = el("button", { type: "submit", className: "btn btn-primary", text: "Sign in" });

    form.appendChild(el("label", { text: "Mobile number or email" }, [idInput]));
    form.appendChild(el("label", { text: "Password" }, [pwInput]));
    form.appendChild(submit);

    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      submit.disabled = true;
      try {
        var creds = normaliseIdentifier(idInput.value);
        creds.password = pwInput.value;
        var res = await apiFetch("/auth/v1/token?grant_type=password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(creds)
        });
        if (!res.ok) {
          renderSignIn("Sign-in failed. Check your details and try again.");
          return;
        }
        session = await res.json();
        await afterSignIn();
      } catch (_) {
        renderSignIn("Could not reach the sign-in service. Please try again.");
      }
    });
    app.appendChild(form);
  }

  async function afterSignIn() {
    clear();
    app.appendChild(el("h1", { text: "Checking your account…" }));
    try {
      await apiFetch("/rest/v1/rpc/link_customer_to_human", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      });
      var ctxRes = await apiFetch("/rest/v1/rpc/mcp_get_customer_context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      });
      if (!ctxRes.ok) {
        renderError("Only approved customer accounts may connect an AI assistant. Staff and unapproved accounts are blocked.");
        return;
      }
      var ctx = await ctxRes.json();
      if (!authorizationId) {
        renderDisconnect(ctx);
        return;
      }
      var authRes = await apiFetch("/auth/v1/oauth/authorizations/" + encodeURIComponent(authorizationId), {
        method: "GET"
      });
      if (!authRes.ok) {
        renderError("This authorisation request is invalid or expired. Close this page and retry from your AI assistant.");
        return;
      }
      authDetails = await authRes.json();
      var authClientId = String(
        (authDetails && authDetails.client && authDetails.client.id) ||
        (authDetails && authDetails.client_id) ||
        ""
      ).trim();

      if (authClientId && CFG.deniedClientIds.indexOf(authClientId) !== -1) {
        renderError("This client is not permitted. Access was refused.");
        return;
      }
      if (!CFG.allowDcr) {
        if (CFG.allowedClientIds.length === 0) {
          renderError("OAuth client is not configured. Access was refused.");
          return;
        }
        if (authClientId && CFG.allowedClientIds.indexOf(authClientId) === -1) {
          renderError("Unrecognised OAuth client. Access was refused.");
          return;
        }
      }

      var fallbackClientId = (!CFG.allowDcr && CFG.allowedClientIds.length === 1) ? CFG.allowedClientIds[0] : "";
      var targetClient = authClientId || fallbackClientId;
      if (!targetClient) {
        if (authDetails && authDetails.redirect_url) {
          renderError("We could not verify which AI assistant is reconnecting, so access was not renewed. Remove Smarter Dog in your AI assistant and reconnect to grant fresh read-only access.");
          return;
        }
        renderError("Unrecognised OAuth client. Access was refused.");
        return;
      }

      try {
        if (authDetails && authDetails.redirect_uri) {
          validateRedirectUrl(authDetails.redirect_uri);
        }
        if (authDetails && authDetails.redirect_url) {
          validateRedirectUrl(authDetails.redirect_url);
        }
      } catch (_) {
        renderError("This client redirect host is not permitted.");
        return;
      }

      renderConsent(ctx, authDetails, authClientId);
    } catch (_) {
      renderError("Could not verify your account or authorisation request.");
    }
  }

  function renderConsent(ctx, details, authClientId) {
    clear();
    var clientLabel = resolveClientLabel(authClientId, details);
    app.appendChild(el("h1", { text: "Connect Smarter Dog to " + clientLabel + "?" }));
    app.appendChild(el("p", { text: "Signed in to Smarter Dog · " + (Array.isArray(ctx.dogs) ? ctx.dogs.length : 0) + " registered dog(s)." }));
    var boxChildren = [
      el("strong", { text: clientLabel }),
      el("p", { className: "meta", text: "Read-only access: " + clientLabel + " may view salon services, prices, opening hours, availability, your dogs, and your upcoming appointments. It cannot book, reschedule, cancel, take payments, or edit your details — use smarterdog.co.uk/book for bookings and changes. Ordinary website permissions are blocked at the database layer." })
    ];
    if (details && details.redirect_uri) {
      try {
        var retUrl = validateRedirectUrl(details.redirect_uri);
        boxChildren.push(el("p", { className: "meta", text: "Return to: " + (retUrl.port ? retUrl.host : retUrl.hostname) }));
      } catch (_) {}
    }
    app.appendChild(el("div", { className: "box" }, boxChildren));

    var allowRead = el("button", { type: "button", className: "btn btn-primary", text: "Allow read-only access" });
    var denyBtn = el("button", { type: "button", className: "btn btn-quiet", text: "Decline" });

    allowRead.addEventListener("click", function () { approve(authClientId); });
    denyBtn.addEventListener("click", deny);

    app.appendChild(el("div", { className: "actions" }, [allowRead, denyBtn]));
  }

  function renderRollbackUnconfirmed(targetClient, statusText) {
    clear();
    app.appendChild(el("h1", { text: "Account linking stopped" }));
    app.appendChild(showBanner(
      statusText || "Could not complete authorisation with the identity service, and automatic revocation of your temporary read-only access could not be confirmed. Try again below to disconnect.",
      "error"
    ));
    var retryBtn = el("button", { type: "button", className: "btn btn-danger", text: "Retry disconnect" });
    retryBtn.addEventListener("click", async function () {
      retryBtn.disabled = true;
      var retry = await verifyRevokeGrant(targetClient);
      if (retry.ok) {
        clear();
        app.appendChild(el("h1", { text: "Access revoked" }));
        app.appendChild(showBanner(
          retry.revokedCount > 0
            ? "Your temporary read-only access was revoked — no AI assistant access remains active."
            : "No active AI assistant connection was found — no access remains active.",
          "info"
        ));
        return;
      }
      renderRollbackUnconfirmed(
        targetClient,
        "Still could not confirm that temporary read-only access was revoked. Please try again."
      );
    });
    app.appendChild(el("div", { className: "actions" }, [retryBtn]));
  }

  async function handlePostGrantFailure(targetClient) {
    var rollback = await verifyRevokeGrant(targetClient);
    if (rollback.ok) {
      renderError("Could not complete authorisation with the identity service. Your temporary read-only access was revoked — no AI assistant access remains active.");
      return;
    }
    renderRollbackUnconfirmed(targetClient);
  }

  async function approve(authClientId) {
    clear();
    app.appendChild(el("h1", { text: "Saving consent…" }));
    var grantRecorded = false;
    var targetClient = "";
    try {
      if (authClientId && CFG.deniedClientIds.indexOf(authClientId) !== -1) {
        renderError("This client is not permitted. Access was refused.");
        return;
      }
      if (!CFG.allowDcr) {
        if (CFG.allowedClientIds.length === 0) {
          renderError("OAuth client is not configured. Access was refused.");
          return;
        }
        if (authClientId && CFG.allowedClientIds.indexOf(authClientId) === -1) {
          renderError("Unrecognised OAuth client. Access was refused.");
          return;
        }
      }

      var fallbackClientId = (!CFG.allowDcr && CFG.allowedClientIds.length === 1) ? CFG.allowedClientIds[0] : "";
      targetClient = authClientId || fallbackClientId;
      if (!targetClient) {
        renderError("We could not verify which AI assistant is reconnecting, so access was not renewed. Remove Smarter Dog in your AI assistant and reconnect to grant fresh read-only access.");
        return;
      }
      var grantRes = await apiFetch("/rest/v1/rpc/mcp_record_customer_consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          p_client_id: targetClient,
          p_permission_level: "read",
          p_ttl_seconds: 86400
        })
      });
      if (!grantRes.ok) {
        renderError("Could not record your consent. No access was granted.");
        return;
      }
      grantRecorded = true;
      if (authDetails && authDetails.redirect_url) {
        safeRedirect(authDetails.redirect_url);
        return;
      }
      var consentRes = await apiFetch("/auth/v1/oauth/authorizations/" + encodeURIComponent(authorizationId) + "/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve" })
      });
      if (!consentRes.ok) {
        await handlePostGrantFailure(targetClient);
        return;
      }
      var data = await consentRes.json();
      if (!data || typeof data !== "object" || typeof data.redirect_url !== "string" || !data.redirect_url) {
        await handlePostGrantFailure(targetClient);
        return;
      }
      safeRedirect(data.redirect_url);
    } catch (_) {
      if (grantRecorded) {
        await handlePostGrantFailure(targetClient);
        return;
      }
      renderError("Could not complete authorisation. No access was granted.");
    }
  }

  async function deny() {
    clear();
    if (authDetails && authDetails.redirect_url) {
      renderError("Access declined. Close this window to return to your AI assistant.");
      return;
    }
    app.appendChild(el("h1", { text: "Declining access…" }));
    try {
      var res = await apiFetch("/auth/v1/oauth/authorizations/" + encodeURIComponent(authorizationId) + "/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deny" })
      });
      if (res.ok) {
        var data = await res.json();
        if (data && data.redirect_url) {
          safeRedirect(data.redirect_url);
          return;
        }
      }
    } catch (_) {}
    renderError("Access declined. Close this window to return to your AI assistant.");
  }

  function renderDisconnect(_ctx) {
    clear();
    app.appendChild(el("h1", { text: "AI assistant connection" }));
    app.appendChild(el("p", { text: "Signed in to Smarter Dog. Disconnect to revoke AI assistant access immediately." }));
    var errorSlot = el("div");
    app.appendChild(errorSlot);
    var btn = el("button", { type: "button", className: "btn btn-danger", text: "Disconnect AI assistant" });
    btn.addEventListener("click", async function () {
      btn.disabled = true;
      while (errorSlot.firstChild) errorSlot.removeChild(errorSlot.firstChild);
      var revoke = await verifyRevokeGrant(null);
      if (!revoke.ok) {
        errorSlot.appendChild(showBanner("Could not verify that AI assistant access was revoked. Please try again.", "error"));
        btn.disabled = false;
        return;
      }
      var localLogoutOk = false;
      try {
        var logoutRes = await apiFetch("/auth/v1/logout?scope=local", { method: "POST" });
        localLogoutOk = Boolean(logoutRes && logoutRes.ok);
      } catch (_) {
        localLogoutOk = false;
      }
      session = null;
      clear();
      app.appendChild(el("h1", { text: "Disconnected" }));
      app.appendChild(el("p", {
        text: revoke.revokedCount > 0
          ? "AI assistant access to your Smarter Dog account has been revoked."
          : "No active AI assistant connection was found — your account is already disconnected."
      }));
      if (!localLogoutOk) {
        app.appendChild(showBanner(
          "Your AI assistant access is revoked, but this browser window could not finish signing out locally. Close this tab or sign out on smarterdog.co.uk/book.",
          "info"
        ));
      }
    });
    app.appendChild(btn);
  }

  function renderError(message) {
    clear();
    app.appendChild(el("h1", { text: "Account linking stopped" }));
    app.appendChild(showBanner(message, "error"));
  }

  renderSignIn("");
})();`;

const CONSENT_SCRIPT_HASH = createHash("sha256").update(CONSENT_SCRIPT).digest("base64");

export function renderConsentPage(env: NodeJS.ProcessEnv = process.env): {
  html: string;
  csp: string;
} {
  const { supabaseUrl, publishableKey } = resolveSupabaseConfig(env);
  const policy = resolveOAuthPolicy(env);
  const clientId = policy.allowedClientIds[0] ?? "";
  const csp = [
    "default-src 'none'",
    `script-src 'sha256-${CONSENT_SCRIPT_HASH}'`,
    "style-src 'unsafe-inline'",
    `connect-src 'self' ${supabaseUrl}`,
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
  ].join("; ");

  const title = escapeHtml("Smarter Dog · Connect AI assistant");
  const escapedSupabaseUrl = escapeHtml(supabaseUrl);
  const escapedPublishableKey = escapeHtml(publishableKey);
  const escapedClientId = escapeHtml(clientId);
  const escapedAllowedClientIds = escapeHtml(JSON.stringify(policy.allowedClientIds));
  const escapedDeniedClientIds = escapeHtml(JSON.stringify(policy.deniedClientIds));
  const escapedDeniedRedirectHosts = escapeHtml(JSON.stringify(policy.deniedRedirectHosts));
  const escapedAllowDcr = escapeHtml(policy.allowDcr ? "true" : "false");
  const escapedClientLabels = escapeHtml(JSON.stringify(policy.clientLabels));
  const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 24px 16px;
    min-height: 100vh;
    background: #f3eee4;
    color: #193f39;
    font: 16px/1.5 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  main {
    max-width: 440px;
    margin: 6vh auto;
    background: #ffffff;
    border: 1px solid #d5cfc2;
    border-radius: 16px;
    padding: 24px;
  }
  .brand { font-size: 13px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #4b635e; margin-bottom: 12px; }
  h1 { font-size: 22px; line-height: 1.25; margin: 0 0 10px; }
  p { margin: 0 0 14px; }
  .meta { font-size: 14px; color: #4b635e; margin: 6px 0 0; }
  .box { background: #f8f5ee; border: 1px solid #e2dccf; border-radius: 10px; padding: 12px; margin: 14px 0; }
  label { display: block; font-size: 14px; font-weight: 600; margin-bottom: 12px; }
  input { display: block; width: 100%; margin-top: 4px; padding: 10px 12px; font: inherit; border: 1px solid #9aa9a4; border-radius: 8px; }
  .actions { display: flex; flex-direction: column; gap: 10px; margin-top: 16px; }
  .btn { display: block; width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid transparent; font: inherit; font-weight: 600; cursor: pointer; }
  .btn-primary { background: #193f39; color: #fff; }
  .btn-quiet { background: transparent; color: #4b635e; }
  .btn-danger { background: #9f2d2d; color: #fff; }
  .banner { padding: 10px 12px; border-radius: 8px; margin: 12px 0; font-size: 14px; }
  .banner-error { background: #fdf1f1; color: #9f2d2d; border: 1px solid #e3b3b3; }
  .banner-info { background: #f0f5f4; color: #193f39; border: 1px solid #b9cec9; }
</style>
</head>
<body>
<main>
  <div class="brand">Smarter Dog Grooming</div>
  <div id="app" aria-live="polite" data-supabase-url="${escapedSupabaseUrl}" data-publishable-key="${escapedPublishableKey}" data-client-id="${escapedClientId}" data-allowed-client-ids="${escapedAllowedClientIds}" data-denied-client-ids="${escapedDeniedClientIds}" data-denied-redirect-hosts="${escapedDeniedRedirectHosts}" data-allow-dcr="${escapedAllowDcr}" data-client-labels="${escapedClientLabels}"><h1>Loading…</h1></div>
</main>
<script>${CONSENT_SCRIPT}</script>
</body>
</html>`;

  return { html, csp };
}

export function consentPageHandler(env: NodeJS.ProcessEnv = process.env) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");

    if (
      env.MCP_CUSTOMER_AUTH_ENABLED !== "true" ||
      env.VERCEL_ENV === "preview" ||
      env.VITE_FORCE_OFFLINE === "1"
    ) {
      return res.writeHead(404).end();
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      return res.writeHead(405, { Allow: "GET, HEAD" }).end();
    }

    try {
      const { html, csp } = renderConsentPage(env);
      res.setHeader("Content-Security-Policy", csp);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      if (req.method === "HEAD") return res.end();
      return res.end(html);
    } catch {
      res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
      return res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" }).end(
        "Account linking is currently unavailable.",
      );
    }
  };
}
