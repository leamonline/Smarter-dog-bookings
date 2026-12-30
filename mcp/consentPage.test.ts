import { createServer } from "node:http";
import { once } from "node:events";
import { runInNewContext } from "node:vm";
// @ts-expect-error -- jsdom ships without TypeScript declarations
import { JSDOM } from "jsdom";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { consentPageHandler, renderConsentPage } from "./consentPage.js";

const env = {
  MCP_CUSTOMER_AUTH_ENABLED: "true",
  VITE_SUPABASE_URL: "https://btjnxvgkpdbfrrqxvkfj.supabase.co",
  VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
  MCP_OAUTH_CLIENT_ID: "chatgpt-staging-client",
};

interface FetchCall {
  url: string;
  method: string;
  body: string | null;
}

function flushMicrotasks(turns = 12): Promise<void> {
  return new Promise((resolve) => {
    let count = 0;
    const step = () => {
      count += 1;
      if (count >= turns) resolve();
      else setTimeout(step, 0);
    };
    setTimeout(step, 0);
  });
}

async function mountConsentDom(options: {
  envOverrides?: Record<string, string | undefined>;
  query?: string;
  authDetails?: Record<string, unknown> | null;
  consentResponse?: { ok: boolean; status?: number; json?: unknown };
  revokeResponse?: { ok: boolean; status?: number; json?: unknown };
  recordConsentResponse?: { ok: boolean; status?: number; json?: unknown };
}) {
  const mergedEnv: NodeJS.ProcessEnv = { ...env };
  for (const [key, val] of Object.entries(options.envOverrides ?? {})) {
    if (val === undefined) delete mergedEnv[key];
    else mergedEnv[key] = val;
  }

  const { html } = renderConsentPage(mergedEnv);
  const fetchCalls: FetchCall[] = [];
  const redirects: string[] = [];

  const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    const body = typeof init?.body === "string" ? init.body : null;
    fetchCalls.push({ url, method, body });

    if (url.endsWith("/auth/v1/token?grant_type=password")) {
      return Response.json({ access_token: "user-session-jwt" });
    }
    if (url.endsWith("/rest/v1/rpc/link_customer_to_human")) {
      return Response.json(null);
    }
    if (url.endsWith("/rest/v1/rpc/mcp_get_customer_context")) {
      return Response.json({ first_name: "Alice", dogs: [{ id: "dog-1" }] });
    }
    if (url.includes("/auth/v1/oauth/authorizations/") && method === "GET") {
      if (options.authDetails === null) {
        return Response.json({ error: "not_found" }, { status: 404 });
      }
      return Response.json(options.authDetails ?? {});
    }
    if (url.endsWith("/rest/v1/rpc/mcp_record_customer_consent")) {
      const cfg = options.recordConsentResponse;
      if (cfg && !cfg.ok) {
        return Response.json(cfg.json ?? { error: "failed" }, { status: cfg.status ?? 400 });
      }
      return Response.json(cfg?.json ?? null);
    }
    if (url.includes("/auth/v1/oauth/authorizations/") && url.endsWith("/consent")) {
      const cfg = options.consentResponse;
      if (cfg && !cfg.ok) {
        return Response.json(cfg.json ?? { error: "failed" }, { status: cfg.status ?? 400 });
      }
      return Response.json(cfg?.json ?? { redirect_url: "https://chatgpt.com/aip/callback?code=abc" });
    }
    if (url.endsWith("/rest/v1/rpc/mcp_revoke_customer_grant")) {
      const cfg = options.revokeResponse;
      if (cfg && !cfg.ok) {
        return Response.json(cfg.json ?? { error: "failed" }, { status: cfg.status ?? 500 });
      }
      return Response.json(cfg?.json ?? null);
    }
    if (url.endsWith("/auth/v1/logout?scope=local")) {
      return Response.json({});
    }
    return new Response("Not Found", { status: 404 });
  });

  const query = options.query ?? "?authorization_id=test-auth";
  const dom = new JSDOM(html, {
    url: `https://staging.smarterdog.co.uk/oauth/consent${query}`,
  });
  onTestFinished(() => {
    dom.window.close();
  });

  const scriptEl = dom.window.document.querySelector("script");
  const scriptCode = scriptEl?.textContent;
  if (!scriptCode) throw new Error("Missing embedded script in rendered consent page");
  scriptEl.remove();

  const locationStub = {
    href: `https://staging.smarterdog.co.uk/oauth/consent${query}`,
    search: query,
    assign(url: string) {
      redirects.push(String(url));
    },
  };
  const windowProxy = new Proxy(dom.window, {
    get(target, prop) {
      if (prop === "location") return locationStub;
      if (prop === "fetch") return mockFetch;
      const value = Reflect.get(target, prop, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });

  runInNewContext(scriptCode, {
    window: windowProxy,
    document: dom.window.document,
    fetch: mockFetch,
    URL,
    URLSearchParams,
  });

  async function signIn() {
    const doc = dom.window.document;
    const idInput = doc.querySelector('input[name="identifier"]') as HTMLInputElement;
    const pwInput = doc.querySelector('input[name="password"]') as HTMLInputElement;
    const form = doc.querySelector("form") as HTMLFormElement;
    idInput.value = "07700 900123";
    pwInput.value = "secret-password";
    form.dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
    await flushMicrotasks();
  }

  return { dom, signIn, fetchCalls, redirects };
}

describe("consentPageHandler & renderConsentPage", () => {
  it("returns 404 when disabled, preview, or offline, and 405 on unsupported methods", async () => {
    for (const disabledEnv of [
      {},
      { ...env, MCP_CUSTOMER_AUTH_ENABLED: "false" },
      { ...env, VERCEL_ENV: "preview" },
      { ...env, VITE_FORCE_OFFLINE: "1" },
    ]) {
      const server = createServer(consentPageHandler(disabledEnv));
      server.listen(0, "127.0.0.1");
      await once(server, "listening");
      onTestFinished(() => { server.close(); });
      const addr = server.address();
      if (!addr || typeof addr === "string") throw new Error("Missing address");
      expect((await fetch(`http://127.0.0.1:${addr.port}/oauth/consent`)).status).toBe(404);
    }

    const server = createServer(consentPageHandler(env));
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    onTestFinished(() => { server.close(); });
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("Missing address");
    const postRes = await fetch(`http://127.0.0.1:${addr.port}/oauth/consent`, { method: "POST" });
    expect(postRes.status).toBe(405);
    expect(postRes.headers.get("allow")).toBe("GET, HEAD");
  });

  it("keeps static SHA-256 CSP invariant across env policies and uses platform-neutral UK English copy", async () => {
    const { html, csp } = renderConsentPage(env);
    const alt = renderConsentPage({
      ...env,
      MCP_OAUTH_CLIENT_ID: 'other-client"<>&',
      MCP_OAUTH_CLIENT_IDS: "second-client, third-client",
      MCP_OAUTH_DENIED_CLIENT_IDS: "bad-client",
      MCP_OAUTH_DENIED_REDIRECT_HOSTS: "agent.meta.ai, evil.example",
      MCP_OAUTH_ALLOW_DCR: "true",
      MCP_OAUTH_CLIENT_LABELS: JSON.stringify({ 'other-client"<>&': 'ChatGPT & "Friends"' }),
    });

    expect(csp).toContain("script-src 'sha256-");
    expect(csp).toBe(alt.csp);
    expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
    expect(csp).toContain("connect-src 'self' https://btjnxvgkpdbfrrqxvkfj.supabase.co");
    expect(csp).toContain("frame-ancestors 'none'");

    expect(html).toContain('data-supabase-url="https://btjnxvgkpdbfrrqxvkfj.supabase.co"');
    expect(html).toContain('data-publishable-key="sb_publishable_synthetic"');
    expect(html).toContain('data-client-id="chatgpt-staging-client"');
    expect(html).toContain('data-allow-dcr="false"');
    expect(alt.html).toContain('data-client-id="other-client&quot;&lt;&gt;&amp;"');
    expect(alt.html).toContain('data-allow-dcr="true"');
    expect(alt.html).toContain("data-allowed-client-ids=");
    expect(alt.html).toContain("data-denied-client-ids=");
    expect(alt.html).toContain("data-denied-redirect-hosts=");
    expect(alt.html).toContain("data-client-labels=");

    expect(html).toContain("Allow read-only access");
    expect(html).not.toContain("Allow reading & confirmed bookings");
    expect(html).not.toContain('p_permission_level: "write"');
    expect(html).toContain("Disconnect AI assistant");
    expect(html).not.toContain("service_role");
    expect(html).not.toContain("ChatGPT");
    expect(html).not.toContain("staging email");

    const dom = new JSDOM(html, {
      url: "https://staging.smarterdog.co.uk/oauth/consent?authorization_id=test-auth",
      runScripts: "dangerously",
    });
    onTestFinished(() => { dom.window.close(); });
    expect(dom.window.document.querySelector("h1")?.textContent).toBe("Sign in to connect your AI assistant");
    expect(dom.window.document.querySelector('input[name="identifier"]')).not.toBeNull();
    expect(dom.window.document.querySelector('input[name="password"]')).not.toBeNull();

    const server = createServer(consentPageHandler(env));
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    onTestFinished(() => { server.close(); });
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("Missing address");
    const res = await fetch(`http://127.0.0.1:${addr.port}/oauth/consent`);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("x-robots-tag")).toContain("noindex");
    expect(res.headers.get("content-security-policy")).toBe(csp);
  });

  it("fails closed when DCR is disabled and no static client IDs are configured", async () => {
    const { dom, signIn } = await mountConsentDom({
      envOverrides: { MCP_OAUTH_CLIENT_ID: undefined, MCP_OAUTH_CLIENT_IDS: undefined, MCP_OAUTH_ALLOW_DCR: undefined },
      authDetails: {
        client: { id: "some-client", name: "Some Client" },
        redirect_uri: "https://chatgpt.com/aip/callback",
      },
    });
    await signIn();
    const doc = dom.window.document;
    expect(doc.querySelector("h1")?.textContent).toBe("Account linking stopped");
    expect(doc.querySelector(".banner-error")?.textContent).toBe("OAuth client is not configured. Access was refused.");
    expect(doc.querySelectorAll("button").length).toBe(0);
  });

  it("fails closed when DCR is disabled and authClientId is unlisted even when redirect_url is set", async () => {
    const { dom, signIn } = await mountConsentDom({
      envOverrides: { MCP_OAUTH_CLIENT_ID: "allowed-client", MCP_OAUTH_ALLOW_DCR: "false" },
      authDetails: {
        client_id: "unlisted-client",
        redirect_url: "https://chatgpt.com/aip/callback",
      },
    });
    await signIn();
    const doc = dom.window.document;
    expect(doc.querySelector("h1")?.textContent).toBe("Account linking stopped");
    expect(doc.querySelector(".banner-error")?.textContent).toBe("Unrecognised OAuth client. Access was refused.");
    expect(doc.querySelectorAll("button").length).toBe(0);
  });

  it("rejects deniedClientIds even when allowDcr is true or client is in static allowlist", async () => {
    for (const envOverrides of [
      { MCP_OAUTH_ALLOW_DCR: "true", MCP_OAUTH_DENIED_CLIENT_IDS: "blocked-client" },
      { MCP_OAUTH_CLIENT_ID: "blocked-client", MCP_OAUTH_DENIED_CLIENT_IDS: "blocked-client" },
    ]) {
      const { dom, signIn } = await mountConsentDom({
        envOverrides,
        authDetails: {
          client: { id: "blocked-client", name: "Blocked Client" },
          redirect_uri: "https://chatgpt.com/aip/callback",
          redirect_url: "https://chatgpt.com/aip/callback",
        },
      });
      await signIn();
      const doc = dom.window.document;
      expect(doc.querySelector("h1")?.textContent).toBe("Account linking stopped");
      expect(doc.querySelector(".banner-error")?.textContent).toBe("This client is not permitted. Access was refused.");
      expect(doc.querySelectorAll("button").length).toBe(0);
    }
  });

  it("rejects deniedRedirectHosts upfront and inside safeRedirect for exact hosts and subdomains", async () => {
    for (const badRedirect of [
      "https://agent.meta.ai/api/hatch/oauth/callback",
      "https://sub.agent.meta.ai/callback",
    ]) {
      const { dom, signIn } = await mountConsentDom({
        envOverrides: {
          MCP_OAUTH_ALLOW_DCR: "true",
          MCP_OAUTH_DENIED_REDIRECT_HOSTS: "agent.meta.ai",
        },
        authDetails: {
          client: { id: "meta-client", name: "Meta Muse" },
          redirect_uri: badRedirect,
        },
      });
      await signIn();
      const doc = dom.window.document;
      expect(doc.querySelector("h1")?.textContent).toBe("Account linking stopped");
      expect(doc.querySelector(".banner-error")?.textContent).toBe("This client redirect host is not permitted.");
      expect(doc.querySelectorAll("button").length).toBe(0);
    }

    // Also reject denied redirect_url in approve() / safeRedirect() when returned by /consent POST.
    const { dom, signIn, redirects } = await mountConsentDom({
      envOverrides: {
        MCP_OAUTH_ALLOW_DCR: "true",
        MCP_OAUTH_DENIED_REDIRECT_HOSTS: "agent.meta.ai",
      },
      authDetails: {
        client: { id: "dcr-client", name: "Dynamic Client" },
        redirect_uri: "https://chatgpt.com/aip/callback",
      },
      consentResponse: {
        ok: true,
        json: { redirect_url: "https://sub.agent.meta.ai/callback" },
      },
    });
    await signIn();
    const buttons = Array.from<HTMLButtonElement>(
      dom.window.document.querySelectorAll("button"),
    );
    expect(buttons.map((b) => b.textContent)).toEqual(["Allow read-only access", "Decline"]);
    const allowBtn = buttons.find((b) =>
      b.textContent?.includes("Allow read-only access"),
    ) as HTMLButtonElement;
    allowBtn.click();
    await flushMicrotasks();
    expect(redirects).toEqual([]);
    expect(dom.window.document.querySelector("h1")?.textContent).toBe("Account linking stopped");
    expect(dom.window.document.querySelector(".banner-error")?.textContent).toBe(
      "Could not complete authorisation. No access was granted.",
    );
  });

  it("accepts RFC 8252 loopback HTTP redirects and rejects non-loopback HTTP, embedded credentials, and unsafe schemes", async () => {
    for (const [url, expectedDisplay] of [
      ["http://127.0.0.1:8080/cb", "Return to: 127.0.0.1:8080"],
      ["http://localhost/cb", "Return to: localhost"],
      ["http://[::1]:9000/cb", "Return to: [::1]:9000"],
    ]) {
      const { dom, signIn, fetchCalls, redirects } = await mountConsentDom({
        envOverrides: { MCP_OAUTH_ALLOW_DCR: "true" },
        authDetails: {
          client: { id: "cli-client", name: "Local CLI" },
          redirect_uri: url,
        },
        consentResponse: { ok: true, json: { redirect_url: url } },
      });
      await signIn();
      const doc = dom.window.document;
      expect(doc.querySelector("h1")?.textContent).toBe("Connect Smarter Dog to Local CLI?");
      expect(doc.body.textContent).toContain(expectedDisplay);

      const allowBtn = Array.from<HTMLButtonElement>(
        doc.querySelectorAll("button"),
      ).find((b) =>
        b.textContent?.includes("Allow read-only access"),
      ) as HTMLButtonElement;
      allowBtn.click();
      await flushMicrotasks();
      const recordCall = fetchCalls.find((c) => c.url.includes("mcp_record_customer_consent"));
      expect(recordCall).toBeDefined();
      expect(JSON.parse(recordCall?.body ?? "{}")).toEqual({
        p_client_id: "cli-client",
        p_permission_level: "read",
        p_ttl_seconds: 86400,
      });
      expect(redirects).toEqual([url]);
    }

    for (const unsafeUrl of [
      "http://example.com/cb",
      "http://evil.localhost/cb",
      "http://192.168.1.10/cb",
      "http://0.0.0.0/cb",
      "https://user:pass@chatgpt.com/cb",
      "javascript:alert(1)",
      "data:text/html,oops",
    ]) {
      const { dom, signIn } = await mountConsentDom({
        envOverrides: { MCP_OAUTH_ALLOW_DCR: "true" },
        authDetails: {
          client: { id: "bad-redirect-client", name: "Bad Client" },
          redirect_uri: unsafeUrl,
        },
      });
      await signIn();
      const doc = dom.window.document;
      expect(doc.querySelector("h1")?.textContent).toBe("Account linking stopped");
      expect(doc.querySelector(".banner-error")?.textContent).toBe("This client redirect host is not permitted.");
      expect(doc.querySelectorAll("button").length).toBe(0);
    }
  });

  it("fails closed when a returning client lacks client_id under DCR or multi-client config, and renews consent whenever targetClient is known", async () => {
    for (const envOverrides of [
      { MCP_OAUTH_ALLOW_DCR: "true", MCP_OAUTH_CLIENT_ID: "client-a" },
      { MCP_OAUTH_ALLOW_DCR: "false", MCP_OAUTH_CLIENT_ID: "client-a", MCP_OAUTH_CLIENT_IDS: "client-b" },
    ]) {
      const { dom, signIn, fetchCalls, redirects } = await mountConsentDom({
        envOverrides,
        authDetails: {
          redirect_url: "https://chatgpt.com/aip/callback?fast=1",
        },
      });
      await signIn();
      const doc = dom.window.document;
      expect(doc.querySelector("h1")?.textContent).toBe("Account linking stopped");
      expect(doc.querySelector(".banner-error")?.textContent).toBe(
        "We could not verify which AI assistant is reconnecting, so access was not renewed. Remove Smarter Dog in your AI assistant and reconnect to grant fresh read-only access.",
      );
      expect(doc.querySelectorAll("button").length).toBe(0);
      expect(redirects).toEqual([]);
      expect(fetchCalls.some((c) => c.url.includes("mcp_record_customer_consent"))).toBe(false);
    }

    // Returning client with explicit client_id still renews read-only consent before redirecting.
    for (const [envOverrides, clientId] of [
      [{ MCP_OAUTH_ALLOW_DCR: "true", MCP_OAUTH_CLIENT_ID: "client-a" }, "dcr-returning-client"],
      [{ MCP_OAUTH_ALLOW_DCR: "false", MCP_OAUTH_CLIENT_ID: "client-a", MCP_OAUTH_CLIENT_IDS: "client-b" }, "client-b"],
    ] as const) {
      const { dom, signIn, fetchCalls, redirects } = await mountConsentDom({
        envOverrides,
        authDetails: {
          client_id: clientId,
          redirect_url: "https://chatgpt.com/aip/callback?known=1",
        },
      });
      await signIn();
      const allowBtn = Array.from<HTMLButtonElement>(
        dom.window.document.querySelectorAll("button"),
      ).find((b) =>
        b.textContent?.includes("Allow read-only access"),
      ) as HTMLButtonElement;
      allowBtn.click();
      await flushMicrotasks();

      const recordCall = fetchCalls.find((c) => c.url.includes("mcp_record_customer_consent"));
      expect(recordCall).toBeDefined();
      expect(JSON.parse(recordCall?.body ?? "{}")).toEqual({
        p_client_id: clientId,
        p_permission_level: "read",
        p_ttl_seconds: 86400,
      });
      expect(redirects).toEqual(["https://chatgpt.com/aip/callback?known=1"]);
    }

    // Single static client still records read-only consent on the single configured client ID.
    const { dom, signIn, fetchCalls, redirects } = await mountConsentDom({
      envOverrides: { MCP_OAUTH_ALLOW_DCR: "false", MCP_OAUTH_CLIENT_ID: "only-client", MCP_OAUTH_CLIENT_IDS: undefined },
      authDetails: {
        redirect_url: "https://chatgpt.com/aip/callback?single=1",
      },
    });
    await signIn();
    const allowBtn = Array.from<HTMLButtonElement>(
      dom.window.document.querySelectorAll("button"),
    ).find((b) =>
      b.textContent?.includes("Allow read-only access"),
    ) as HTMLButtonElement;
    allowBtn.click();
    await flushMicrotasks();

    const recordCall = fetchCalls.find((c) => c.url.includes("mcp_record_customer_consent"));
    expect(recordCall).toBeDefined();
    expect(JSON.parse(recordCall?.body ?? "{}")).toEqual({
      p_client_id: "only-client",
      p_permission_level: "read",
      p_ttl_seconds: 86400,
    });
    expect(redirects).toEqual(["https://chatgpt.com/aip/callback?single=1"]);
  });

  it("revokes all grants with p_client_id: null on disconnect and surfaces errors if revocation fails", async () => {
    const okDisconnect = await mountConsentDom({ query: "" });
    await okDisconnect.signIn();
    const okDoc = okDisconnect.dom.window.document;
    expect(okDoc.querySelector("h1")?.textContent).toBe("AI assistant connection");
    const disconnectBtn = okDoc.querySelector("button") as HTMLButtonElement;
    expect(disconnectBtn.textContent).toBe("Disconnect AI assistant");

    disconnectBtn.click();
    await flushMicrotasks();

    const revokeCall = okDisconnect.fetchCalls.find((c) => c.url.includes("mcp_revoke_customer_grant"));
    expect(revokeCall).toBeDefined();
    expect(JSON.parse(revokeCall?.body ?? "{}")).toEqual({ p_client_id: null });
    expect(okDisconnect.fetchCalls.some((c) => c.url.includes("/auth/v1/logout"))).toBe(true);
    expect(okDoc.querySelector("h1")?.textContent).toBe("Disconnected");
    expect(okDoc.body.textContent).toContain("AI assistant access to your Smarter Dog account has been revoked.");

    // Failure path: !res.ok surfaces error and does not log out or show Disconnected.
    const failDisconnect = await mountConsentDom({
      query: "",
      revokeResponse: { ok: false, status: 500 },
    });
    await failDisconnect.signIn();
    const failDoc = failDisconnect.dom.window.document;
    (failDoc.querySelector("button") as HTMLButtonElement).click();
    await flushMicrotasks();

    expect(failDisconnect.fetchCalls.some((c) => c.url.includes("/auth/v1/logout"))).toBe(false);
    expect(failDoc.querySelector("h1")?.textContent).toBe("Account linking stopped");
    expect(failDoc.querySelector(".banner-error")?.textContent).toBe(
      "Could not revoke AI assistant access. Please try again.",
    );
  });

  it("resolves clientLabels overrides, client.name fallback, and platform-neutral Connected AI assistant default", async () => {
    const labelsEnv = {
      MCP_OAUTH_ALLOW_DCR: "true",
      MCP_OAUTH_CLIENT_LABELS: JSON.stringify({ "client-a": "ChatGPT" }),
    };

    const configured = await mountConsentDom({
      envOverrides: labelsEnv,
      authDetails: {
        client: { id: "client-a", name: "Raw Provider Name" },
        redirect_uri: "https://chatgpt.com/aip/callback",
      },
    });
    await configured.signIn();
    expect(configured.dom.window.document.querySelector("h1")?.textContent).toBe("Connect Smarter Dog to ChatGPT?");

    const fromSupabase = await mountConsentDom({
      envOverrides: labelsEnv,
      authDetails: {
        client: { id: "client-b", name: "Claude Desktop" },
        redirect_uri: "https://claude.ai/api/mcp/auth_callback",
      },
    });
    await fromSupabase.signIn();
    expect(fromSupabase.dom.window.document.querySelector("h1")?.textContent).toBe(
      "Connect Smarter Dog to Claude Desktop?",
    );

    const neutralFallback = await mountConsentDom({
      envOverrides: labelsEnv,
      authDetails: {
        client: { id: "toString", name: "   " },
        redirect_uri: "https://assistant.example/callback",
      },
    });
    await neutralFallback.signIn();
    expect(neutralFallback.dom.window.document.querySelector("h1")?.textContent).toBe(
      "Connect Smarter Dog to Connected AI assistant?",
    );
  });
});
