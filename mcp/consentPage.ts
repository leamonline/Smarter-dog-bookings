import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { resolveSupabaseConfig } from "./oauth.js";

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
  var CFG = {
    supabaseUrl: app.getAttribute("data-supabase-url") || "",
    publishableKey: app.getAttribute("data-publishable-key") || "",
    clientId: app.getAttribute("data-client-id") || ""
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

  function apiFetch(path, opts) {
    var headers = Object.assign({ apikey: CFG.publishableKey }, (opts && opts.headers) || {});
    if (session && session.access_token) {
      headers.Authorization = "Bearer " + session.access_token;
    }
    return fetch(CFG.supabaseUrl + path, Object.assign({}, opts, { headers: headers }));
  }

  function renderSignIn(errorText) {
    clear();
    app.appendChild(el("h1", { text: authorizationId ? "Sign in to connect ChatGPT" : "Manage ChatGPT connection" }));
    app.appendChild(el("p", { text: "Sign in with your Smarter Dog mobile number (or staging email) and password. No SMS codes are sent." }));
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
        renderError("Only approved customer accounts may connect ChatGPT. Staff and unapproved accounts are blocked.");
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
        renderError("This authorisation request is invalid or expired. Close this page and retry from ChatGPT.");
        return;
      }
      authDetails = await authRes.json();
      var authClientId = (authDetails && authDetails.client && authDetails.client.id) || (authDetails && authDetails.client_id) || "";
      if (!authDetails.redirect_url && CFG.clientId && authClientId !== CFG.clientId) {
        renderError("Unrecognised OAuth client. Access was refused.");
        return;
      }
      renderConsent(ctx, authDetails, authClientId);
    } catch (_) {
      renderError("Could not verify your account or authorisation request.");
    }
  }

  function renderConsent(ctx, details, authClientId) {
    clear();
    app.appendChild(el("h1", { text: "Connect Smarter Dog to ChatGPT?" }));
    app.appendChild(el("p", { text: "Signed in as " + (ctx.first_name || "Customer") + " · " + (Array.isArray(ctx.dogs) ? ctx.dogs.length : 0) + " registered dog(s)." }));
    var clientLabel = (details.client && details.client.name) ? details.client.name : "ChatGPT staging client";
    var boxChildren = [
      el("strong", { text: clientLabel }),
      el("p", { className: "meta", text: "Choose what ChatGPT may access. Ordinary website permissions are blocked at the database layer." })
    ];
    if (details.redirect_uri) {
      try {
        var retUrl = new URL(String(details.redirect_uri));
        if (retUrl.protocol === "https:") {
          boxChildren.push(el("p", { className: "meta", text: "Return to: " + retUrl.hostname }));
        }
      } catch (_) {}
    }
    app.appendChild(el("div", { className: "box" }, boxChildren));

    var allowRead = el("button", { type: "button", className: "btn btn-secondary", text: "Allow read access only" });
    var allowWrite = el("button", { type: "button", className: "btn btn-primary", text: "Allow reading & confirmed bookings" });
    var denyBtn = el("button", { type: "button", className: "btn btn-quiet", text: "Decline" });

    allowRead.addEventListener("click", function () { approve("read", authClientId); });
    allowWrite.addEventListener("click", function () { approve("write", authClientId); });
    denyBtn.addEventListener("click", deny);

    app.appendChild(el("div", { className: "actions" }, [allowWrite, allowRead, denyBtn]));
  }

  function safeRedirect(urlStr) {
    var parsed = new URL(String(urlStr || ""));
    if (parsed.protocol !== "https:") throw new Error("Unsafe redirect");
    window.location.assign(parsed.href);
  }

  async function approve(level, authClientId) {
    clear();
    app.appendChild(el("h1", { text: "Saving consent…" }));
    try {
      var targetClient = authClientId || CFG.clientId;
      if (!targetClient) {
        renderError("OAuth client is not configured. Access was refused.");
        return;
      }
      var grantRes = await apiFetch("/rest/v1/rpc/mcp_record_customer_consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          p_client_id: targetClient,
          p_permission_level: level,
          p_ttl_seconds: 86400
        })
      });
      if (!grantRes.ok) {
        renderError("Could not record your consent. No access was granted.");
        return;
      }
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
        await apiFetch("/rest/v1/rpc/mcp_revoke_customer_grant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ p_client_id: targetClient })
        });
        renderError("Could not complete authorisation with the identity service. Access was revoked.");
        return;
      }
      var data = await consentRes.json();
      safeRedirect(data.redirect_url);
    } catch (_) {
      renderError("Could not complete authorisation. No access was granted.");
    }
  }

  async function deny() {
    clear();
    if (authDetails && authDetails.redirect_url) {
      renderError("Access declined. Close this window to return to ChatGPT.");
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
    renderError("Access declined. Close this window to return to ChatGPT.");
  }

  function renderDisconnect(ctx) {
    clear();
    app.appendChild(el("h1", { text: "ChatGPT connection" }));
    app.appendChild(el("p", { text: "Signed in as " + (ctx.first_name || "Customer") + ". Disconnect to revoke ChatGPT access immediately." }));
    var btn = el("button", { type: "button", className: "btn btn-danger", text: "Disconnect ChatGPT" });
    btn.addEventListener("click", async function () {
      btn.disabled = true;
      await apiFetch("/rest/v1/rpc/mcp_revoke_customer_grant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_client_id: CFG.clientId || null })
      });
      await apiFetch("/auth/v1/logout?scope=local", { method: "POST" });
      session = null;
      clear();
      app.appendChild(el("h1", { text: "Disconnected" }));
      app.appendChild(el("p", { text: "ChatGPT access to your Smarter Dog account has been revoked." }));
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
  const clientId = env.MCP_OAUTH_CLIENT_ID?.trim() ?? "";
  const csp = [
    "default-src 'none'",
    `script-src 'sha256-${CONSENT_SCRIPT_HASH}'`,
    "style-src 'unsafe-inline'",
    `connect-src 'self' ${supabaseUrl}`,
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
  ].join("; ");

  const title = escapeHtml("Smarter Dog · Connect ChatGPT");
  const escapedSupabaseUrl = escapeHtml(supabaseUrl);
  const escapedPublishableKey = escapeHtml(publishableKey);
  const escapedClientId = escapeHtml(clientId);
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
  .btn-secondary { background: #f3eee4; color: #193f39; border-color: #193f39; }
  .btn-quiet { background: transparent; color: #4b635e; }
  .btn-danger { background: #9f2d2d; color: #fff; }
  .banner { padding: 10px 12px; border-radius: 8px; margin: 12px 0; font-size: 14px; }
  .banner-error { background: #fdf1f1; color: #9f2d2d; border: 1px solid #e3b3b3; }
</style>
</head>
<body>
<main>
  <div class="brand">Smarter Dog Grooming</div>
  <div id="app" aria-live="polite" data-supabase-url="${escapedSupabaseUrl}" data-publishable-key="${escapedPublishableKey}" data-client-id="${escapedClientId}"><h1>Loading…</h1></div>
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
