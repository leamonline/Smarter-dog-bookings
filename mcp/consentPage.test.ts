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
  signal: AbortSignal | null | undefined;
}

interface MockResponseSpec {
  ok: boolean;
  status?: number;
  json?: unknown;
  rawText?: string;
  throws?: Error;
  hangUntilAbort?: boolean;
}

function resolveMockResponse(spec: MockResponseSpec | undefined, defaultJson: unknown, init?: RequestInit): Promise<Response> {
  if (spec?.hangUntilAbort) {
    return new Promise((_resolve, reject) => {
      const sig = init?.signal;
      if (sig?.aborted) {
        reject(new DOMException("The operation was aborted.", "AbortError"));
        return;
      }
      sig?.addEventListener("abort", () => {
        reject(new DOMException("The operation was aborted.", "AbortError"));
      });
    });
  }
  if (spec?.throws) {
    return Promise.reject(spec.throws);
  }
  if (spec?.rawText !== undefined) {
    return Promise.resolve(new Response(spec.rawText, {
      status: spec.status ?? (spec.ok ? 200 : 500),
      headers: { "Content-Type": "text/plain" },
    }));
  }
  if (spec && !spec.ok) {
    return Promise.resolve(Response.json(spec.json ?? { error: "failed" }, { status: spec.status ?? 400 }));
  }
  return Promise.resolve(Response.json(spec?.json !== undefined ? spec.json : defaultJson));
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
  consentResponse?: MockResponseSpec;
  revokeResponse?: MockResponseSpec;
  revokeHandler?: (callIndex: number, body: string | null, init?: RequestInit) => Promise<Response> | Response;
  recordConsentResponse?: MockResponseSpec;
  logoutResponse?: MockResponseSpec;
  useManualFlush?: boolean;
}) {
  const mergedEnv: NodeJS.ProcessEnv = { ...env };
  for (const [key, val] of Object.entries(options.envOverrides ?? {})) {
    if (val === undefined) delete mergedEnv[key];
    else mergedEnv[key] = val;
  }

  const { html } = renderConsentPage(mergedEnv);
  const fetchCalls: FetchCall[] = [];
  const redirects: string[] = [];
  let revokeCallIndex = 0;

  const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    const body = typeof init?.body === "string" ? init.body : null;
    fetchCalls.push({ url, method, body, signal: init?.signal });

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
      return resolveMockResponse(options.recordConsentResponse, null, init);
    }
    if (url.includes("/auth/v1/oauth/authorizations/") && url.endsWith("/consent")) {
      return resolveMockResponse(
        options.consentResponse,
        { redirect_url: "https://chatgpt.com/aip/callback?code=abc" },
        init,
      );
    }
    if (url.endsWith("/rest/v1/rpc/mcp_revoke_customer_grant")) {
      if (options.revokeHandler) {
        const idx = revokeCallIndex;
        revokeCallIndex += 1;
        return await options.revokeHandler(idx, body, init);
      }
      return resolveMockResponse(
        options.revokeResponse ?? { ok: true, json: 1 },
        1,
        init,
      );
    }
    if (url.endsWith("/auth/v1/logout?scope=local")) {
      return resolveMockResponse(options.logoutResponse, {}, init);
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
    AbortController,
    setTimeout,
    clearTimeout,
  });

  async function signIn() {
    const doc = dom.window.document;
    const idInput = doc.querySelector('input[name="identifier"]') as HTMLInputElement;
    const pwInput = doc.querySelector('input[name="password"]') as HTMLInputElement;
    const form = doc.querySelector("form") as HTMLFormElement;
    idInput.value = "07700 900123";
    pwInput.value = "secret-password";
    form.dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
    if (!options.useManualFlush) {
      await flushMicrotasks();
    }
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

    // Also reject denied redirect_url in approve() / safeRedirect() when returned by /consent POST,
    // and roll back the already-recorded grant truthfully.
    const { dom, signIn, fetchCalls, redirects } = await mountConsentDom({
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
    expect(dom.window.document.body.textContent).toContain("Signed in to Smarter Dog");
    expect(dom.window.document.body.textContent).not.toContain("Alice");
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
    const rollbackCall = fetchCalls.find((c) => c.url.includes("mcp_revoke_customer_grant"));
    expect(rollbackCall).toBeDefined();
    expect(JSON.parse(rollbackCall?.body ?? "{}")).toEqual({ p_client_id: "dcr-client" });
    expect(dom.window.document.querySelector("h1")?.textContent).toBe("Account linking stopped");
    expect(dom.window.document.querySelector(".banner-error")?.textContent).toBe(
      "Could not complete authorisation with the identity service. Your temporary read-only access was revoked — no AI assistant access remains active.",
    );
  });

  it("accepts RFC 8252 loopback HTTP redirects and rejects non-loopback HTTP, embedded credentials, and unsafe schemes", async () => {
    for (const [url, expectedDisplay] of [
      ["http://127.0.0.1:4321/callback", "Return to: 127.0.0.1:4321"],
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

  it("revokes all grants with p_client_id: null on disconnect, distinguishes counts, handles partial local logout, and hides PII", async () => {
    const okDisconnect = await mountConsentDom({
      query: "",
      revokeResponse: { ok: true, json: 1 },
    });
    await okDisconnect.signIn();
    const okDoc = okDisconnect.dom.window.document;
    expect(okDoc.querySelector("h1")?.textContent).toBe("AI assistant connection");
    expect(okDoc.body.textContent).toContain("Signed in to Smarter Dog");
    expect(okDoc.body.textContent).not.toContain("Alice");
    const disconnectBtn = okDoc.querySelector("button") as HTMLButtonElement;
    expect(disconnectBtn.textContent).toBe("Disconnect AI assistant");

    disconnectBtn.click();
    await flushMicrotasks();

    const revokeCall = okDisconnect.fetchCalls.find((c) => c.url.includes("mcp_revoke_customer_grant"));
    expect(revokeCall).toBeDefined();
    expect(JSON.parse(revokeCall?.body ?? "{}")).toEqual({ p_client_id: null });
    expect(revokeCall?.signal).toBeInstanceOf(AbortSignal);
    expect(okDisconnect.fetchCalls.some((c) => c.url.includes("/auth/v1/logout?scope=local"))).toBe(true);
    expect(okDoc.querySelector("h1")?.textContent).toBe("Disconnected");
    expect(okDoc.body.textContent).toContain("AI assistant access to your Smarter Dog account has been revoked.");
    expect(okDoc.body.textContent).not.toContain("could not finish signing out locally");

    // revokedCount === 0 reports already disconnected truthfully.
    const zeroDisconnect = await mountConsentDom({
      query: "",
      revokeResponse: { ok: true, json: 0 },
    });
    await zeroDisconnect.signIn();
    const zeroDoc = zeroDisconnect.dom.window.document;
    (zeroDoc.querySelector("button") as HTMLButtonElement).click();
    await flushMicrotasks();

    expect(zeroDisconnect.fetchCalls.some((c) => c.url.includes("/auth/v1/logout?scope=local"))).toBe(true);
    expect(zeroDoc.querySelector("h1")?.textContent).toBe("Disconnected");
    expect(zeroDoc.body.textContent).toContain(
      "No active AI assistant connection was found — your account is already disconnected.",
    );

    // Partial success: server revoke succeeds (200, count 1) but local logout returns 500 or throws.
    for (const logoutResponse of [
      { ok: false, status: 500 },
      { ok: true, throws: new TypeError("Network down") },
    ]) {
      const partial = await mountConsentDom({
        query: "",
        revokeResponse: { ok: true, json: 1 },
        logoutResponse,
      });
      await partial.signIn();
      const partialDoc = partial.dom.window.document;
      (partialDoc.querySelector("button") as HTMLButtonElement).click();
      await flushMicrotasks();

      expect(partialDoc.querySelector("h1")?.textContent).toBe("Disconnected");
      expect(partialDoc.body.textContent).toContain(
        "AI assistant access to your Smarter Dog account has been revoked.",
      );
      expect(partialDoc.body.textContent).toContain(
        "Your AI assistant access is revoked, but this browser window could not finish signing out locally. Close this tab or sign out on smarterdog.co.uk/book.",
      );
    }
  });

  it("fails closed on disconnect HTTP error, abort/timeout, and malformed responses, allowing repeated retries", async () => {
    const failureCases: MockResponseSpec[] = [
      { ok: false, status: 500 },
      { ok: true, throws: new DOMException("Timed out", "AbortError") },
      { ok: true, json: null },
      { ok: true, json: "1" },
      { ok: true, json: {} },
      { ok: true, json: [] },
      { ok: true, json: -1 },
      { ok: true, json: 1.5 },
      { ok: true, rawText: "not-json" },
    ];

    for (const revokeResponse of failureCases) {
      const failDisconnect = await mountConsentDom({
        query: "",
        revokeResponse,
      });
      await failDisconnect.signIn();
      const failDoc = failDisconnect.dom.window.document;
      const btn = failDoc.querySelector("button") as HTMLButtonElement;
      btn.click();
      await flushMicrotasks();

      expect(failDisconnect.fetchCalls.some((c) => c.url.includes("/auth/v1/logout"))).toBe(false);
      expect(failDoc.querySelector("h1")?.textContent).toBe("AI assistant connection");
      expect(failDoc.body.textContent).not.toContain("Disconnected");
      expect(btn.disabled).toBe(false);
      expect(failDoc.querySelector(".banner-error")?.textContent).toBe(
        "Could not verify that AI assistant access was revoked. Please try again.",
      );
    }

    // Repeated disconnect attempts on the same page: fail -> fail (single banner) -> succeed.
    const repeated = await mountConsentDom({
      query: "",
      revokeHandler: (idx) => {
        if (idx === 0) return Response.json({ error: "boom" }, { status: 500 });
        if (idx === 1) return Response.json("bad-count");
        return Response.json(1);
      },
    });
    await repeated.signIn();
    const doc = repeated.dom.window.document;
    const btn = doc.querySelector("button") as HTMLButtonElement;

    btn.click();
    await flushMicrotasks();
    expect(btn.disabled).toBe(false);
    expect(doc.querySelectorAll(".banner-error").length).toBe(1);
    expect(repeated.fetchCalls.some((c) => c.url.includes("/auth/v1/logout"))).toBe(false);

    btn.click();
    await flushMicrotasks();
    expect(btn.disabled).toBe(false);
    expect(doc.querySelectorAll(".banner-error").length).toBe(1);
    expect(repeated.fetchCalls.some((c) => c.url.includes("/auth/v1/logout"))).toBe(false);

    btn.click();
    await flushMicrotasks();
    expect(doc.querySelector("h1")?.textContent).toBe("Disconnected");
    expect(repeated.fetchCalls.filter((c) => c.url.includes("mcp_revoke_customer_grant")).length).toBe(3);
    expect(repeated.fetchCalls.some((c) => c.url.includes("/auth/v1/logout?scope=local"))).toBe(true);
  });

  it("aborts stalled apiFetch calls via AbortController after 10 seconds", async () => {
    vi.useFakeTimers();
    try {
      const stalled = await mountConsentDom({
        query: "",
        revokeResponse: { ok: true, hangUntilAbort: true },
        useManualFlush: true,
      });
      await stalled.signIn();
      await vi.advanceTimersByTimeAsync(0);

      const doc = stalled.dom.window.document;
      const btn = doc.querySelector("button") as HTMLButtonElement;
      expect(btn.textContent).toBe("Disconnect AI assistant");

      btn.click();
      await vi.advanceTimersByTimeAsync(9999);
      const revokeCall = stalled.fetchCalls.find((c) => c.url.includes("mcp_revoke_customer_grant"));
      expect(revokeCall?.signal?.aborted).toBe(false);
      expect(btn.disabled).toBe(true);

      await vi.advanceTimersByTimeAsync(1);
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();

      expect(revokeCall?.signal?.aborted).toBe(true);
      expect(btn.disabled).toBe(false);
      expect(stalled.fetchCalls.some((c) => c.url.includes("/auth/v1/logout"))).toBe(false);
      expect(doc.querySelector(".banner-error")?.textContent).toBe(
        "Could not verify that AI assistant access was revoked. Please try again.",
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("rolls back truthfully after /consent failure, throw, timeout, or invalid redirect_url and offers Retry disconnect when rollback cannot be confirmed", async () => {
    const postGrantFailures: MockResponseSpec[] = [
      { ok: false, status: 500 },
      { ok: true, throws: new TypeError("Connection reset") },
      { ok: true, throws: new DOMException("Timed out", "AbortError") },
      { ok: true, json: {} },
      { ok: true, json: { redirect_url: "" } },
      { ok: true, json: { redirect_url: null } },
      { ok: true, rawText: "{not-json" },
    ];

    for (const consentResponse of postGrantFailures) {
      const okRollback = await mountConsentDom({
        envOverrides: { MCP_OAUTH_ALLOW_DCR: "true" },
        authDetails: {
          client: { id: "cli-rollback", name: "Rollback Client" },
          redirect_uri: "http://127.0.0.1:4321/callback",
        },
        consentResponse,
        revokeResponse: { ok: true, json: 1 },
      });
      await okRollback.signIn();
      const allowBtn = Array.from<HTMLButtonElement>(
        okRollback.dom.window.document.querySelectorAll("button"),
      ).find((b) => b.textContent?.includes("Allow read-only access")) as HTMLButtonElement;
      allowBtn.click();
      await flushMicrotasks();

      expect(okRollback.redirects).toEqual([]);
      const revokeCall = okRollback.fetchCalls.find((c) => c.url.includes("mcp_revoke_customer_grant"));
      expect(revokeCall).toBeDefined();
      expect(JSON.parse(revokeCall?.body ?? "{}")).toEqual({ p_client_id: "cli-rollback" });
      expect(okRollback.dom.window.document.querySelector(".banner-error")?.textContent).toBe(
        "Could not complete authorisation with the identity service. Your temporary read-only access was revoked — no AI assistant access remains active.",
      );
    }

    // When /consent fails AND rollback fails (500, malformed, or timeout), do NOT claim revoked;
    // render a working Retry disconnect button that updates truthfully.
    for (const initialRollback of [
      () => Response.json({ error: "db_down" }, { status: 500 }),
      () => Response.json("malformed"),
      () => Response.json(null),
      () => Response.json(-1),
      () => { throw new DOMException("Timed out", "AbortError"); },
    ]) {
      const unconfirmed = await mountConsentDom({
        envOverrides: { MCP_OAUTH_ALLOW_DCR: "true" },
        authDetails: {
          client: { id: "cli-retry", name: "Retry Client" },
          redirect_uri: "http://127.0.0.1:4321/callback",
        },
        consentResponse: { ok: false, status: 500 },
        revokeHandler: (idx) => {
          if (idx === 0) return initialRollback();
          if (idx === 1) return Response.json({ error: "still_down" }, { status: 503 });
          return Response.json(1);
        },
      });
      await unconfirmed.signIn();
      const doc = unconfirmed.dom.window.document;
      const allowBtn = Array.from<HTMLButtonElement>(doc.querySelectorAll("button"))
        .find((b) => b.textContent?.includes("Allow read-only access")) as HTMLButtonElement;
      allowBtn.click();
      await flushMicrotasks();

      const initialBanner = doc.querySelector(".banner-error")?.textContent ?? "";
      expect(initialBanner).toContain("automatic revocation of your temporary read-only access could not be confirmed");
      expect(initialBanner).not.toContain("was revoked");
      expect(initialBanner).not.toContain("No access was granted");

      // First retry fails -> still shows Retry disconnect without claiming revoked.
      const retryBtn1 = doc.querySelector("button") as HTMLButtonElement;
      expect(retryBtn1.textContent).toBe("Retry disconnect");
      retryBtn1.click();
      await flushMicrotasks();
      const retryBanner = doc.querySelector(".banner-error")?.textContent ?? "";
      expect(retryBanner).toContain("Still could not confirm");
      expect(retryBanner).not.toContain("was revoked — no AI assistant access remains active");

      // Second retry succeeds -> transitions truthfully to Access revoked and removes button.
      const retryBtn2 = doc.querySelector("button") as HTMLButtonElement;
      expect(retryBtn2.textContent).toBe("Retry disconnect");
      retryBtn2.click();
      await flushMicrotasks();
      expect(doc.querySelector("h1")?.textContent).toBe("Access revoked");
      expect(doc.body.textContent).toContain("Your temporary read-only access was revoked — no AI assistant access remains active.");
      expect(doc.querySelectorAll("button").length).toBe(0);
    }

    // Retry disconnect returning 0 confirms no active connection remains.
    const retryZero = await mountConsentDom({
      envOverrides: { MCP_OAUTH_ALLOW_DCR: "true" },
      authDetails: {
        client: { id: "cli-retry-zero", name: "Retry Zero Client" },
        redirect_uri: "http://127.0.0.1:4321/callback",
      },
      consentResponse: { ok: false, status: 500 },
      revokeHandler: (idx) => (idx === 0 ? Response.json({ error: "down" }, { status: 500 }) : Response.json(0)),
    });
    await retryZero.signIn();
    const zeroDoc = retryZero.dom.window.document;
    (Array.from<HTMLButtonElement>(zeroDoc.querySelectorAll("button"))
      .find((b) => b.textContent?.includes("Allow read-only access")) as HTMLButtonElement).click();
    await flushMicrotasks();
    (zeroDoc.querySelector("button") as HTMLButtonElement).click();
    await flushMicrotasks();
    expect(zeroDoc.querySelector("h1")?.textContent).toBe("Access revoked");
    expect(zeroDoc.body.textContent).toContain("No active AI assistant connection was found — no access remains active.");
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
