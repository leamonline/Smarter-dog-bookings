import { createServer } from "node:http";
import { once } from "node:events";
// @ts-expect-error -- jsdom ships without TypeScript declarations
import { JSDOM } from "jsdom";
import { expect, it, onTestFinished } from "vitest";
import { consentPageHandler, renderConsentPage } from "./consentPage.js";

const env = {
  MCP_CUSTOMER_AUTH_ENABLED: "true",
  VITE_SUPABASE_URL: "https://btjnxvgkpdbfrrqxvkfj.supabase.co",
  VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
  MCP_OAUTH_CLIENT_ID: "chatgpt-staging-client",
};

it("returns 404 when MCP_CUSTOMER_AUTH_ENABLED is not true", async () => {
  const server = createServer(consentPageHandler({}));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  onTestFinished(() => { server.close(); });
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Missing address");
  expect((await fetch(`http://127.0.0.1:${addr.port}/oauth/consent`)).status).toBe(404);
});

it("serves strict-CSP sign-in, consent, and disconnect UI with static SHA-256 script pinning", async () => {
  const { html, csp } = renderConsentPage(env);
  const alt = renderConsentPage({ ...env, MCP_OAUTH_CLIENT_ID: 'other-client"<>&' });
  expect(csp).toContain("script-src 'sha256-");
  expect(csp).toBe(alt.csp);
  expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
  expect(csp).toContain("connect-src 'self' https://btjnxvgkpdbfrrqxvkfj.supabase.co");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(html).toContain('data-supabase-url="https://btjnxvgkpdbfrrqxvkfj.supabase.co"');
  expect(html).toContain('data-publishable-key="sb_publishable_synthetic"');
  expect(html).toContain('data-client-id="chatgpt-staging-client"');
  expect(alt.html).toContain('data-client-id="other-client&quot;&lt;&gt;&amp;"');
  expect(html).toContain("Allow read access only");
  expect(html).toContain("Disconnect ChatGPT");
  expect(html).not.toContain("service_role");

  // Supports Supabase OAuthAuthorizationDetails (client.id + redirect_uri) and OAuthRedirect (redirect_url).
  expect(html).toContain("authDetails.client && authDetails.client.id");
  expect(html).toContain("if (!authDetails.redirect_url && CFG.clientId && authClientId !== CFG.clientId)");
  expect(html).toContain("if (authDetails && authDetails.redirect_url) {");
  expect(html).toContain("Return to: ");

  const dom = new JSDOM(html, {
    url: "https://staging.smarterdog.co.uk/oauth/consent?authorization_id=test-auth",
    runScripts: "dangerously",
  });
  onTestFinished(() => { dom.window.close(); });
  expect(dom.window.document.querySelector("h1")?.textContent).toBe("Sign in to connect ChatGPT");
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

  const previewServer = createServer(consentPageHandler({ ...env, VERCEL_ENV: "preview" }));
  previewServer.listen(0, "127.0.0.1");
  await once(previewServer, "listening");
  onTestFinished(() => { previewServer.close(); });
  const pAddr = previewServer.address();
  if (!pAddr || typeof pAddr === "string") throw new Error("Missing address");
  expect((await fetch(`http://127.0.0.1:${pAddr.port}/oauth/consent`)).status).toBe(404);
});
