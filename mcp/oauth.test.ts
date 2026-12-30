import { createHmac, generateKeyPairSync, sign } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import { beforeEach, expect, it, onTestFinished, vi } from "vitest";
import {
  buildProtectedResourceMetadata,
  clearJwksCache,
  openAiAppsChallengeHandler,
  protectedResourceHandler,
  resolveClientLabel,
  resolveOAuthPolicy,
  verifyOAuthBearerToken,
} from "./oauth.js";

const SUPABASE_URL = "https://btjnxvgkpdbfrrqxvkfj.supabase.co";
const ISSUER = `${SUPABASE_URL}/auth/v1`;
const CLIENT_ID = "chatgpt-staging-client";

const key1 = generateKeyPairSync("ec", { namedCurve: "P-256" });
const key2 = generateKeyPairSync("ec", { namedCurve: "P-256" });

const jwk1 = { ...key1.publicKey.export({ format: "jwk" }), kid: "kid-1", alg: "ES256", use: "sig" };
const jwk2 = { ...key2.publicKey.export({ format: "jwk" }), kid: "kid-2", alg: "ES256", use: "sig" };

function base64url(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

function signEs256(
  payload: Record<string, unknown>,
  privateKey = key1.privateKey,
  header: Record<string, unknown> = { alg: "ES256", typ: "JWT", kid: "kid-1" },
): string {
  const input = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(payload))}`;
  const sig = sign("sha256", Buffer.from(input, "ascii"), { key: privateKey, dsaEncoding: "ieee-p1363" });
  return `${input}.${base64url(sig)}`;
}

function baseEnv(overrides: Record<string, string> = {}) {
  return {
    MCP_CUSTOMER_AUTH_ENABLED: "true",
    MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
    MCP_OAUTH_CLIENT_ID: CLIENT_ID,
    VITE_SUPABASE_URL: SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
    ...overrides,
  };
}

function validClaims(nowSec: number, overrides: Record<string, unknown> = {}) {
  return {
    iss: ISSUER,
    aud: "authenticated",
    role: "authenticated",
    sub: "user-123",
    session_id: "sess-abc",
    client_id: CLIENT_ID,
    iat: nowSec - 30,
    exp: nowSec + 300,
    ...overrides,
  };
}

beforeEach(() => {
  clearJwksCache();
});

it("verifies a valid ES256 OAuth token and checks live session status", async () => {
  const nowMs = Date.UTC(2026, 11, 22, 18, 0, 0);
  const nowSec = Math.floor(nowMs / 1000);
  const token = signEs256(validClaims(nowSec));
  const request = vi.fn<typeof fetch>().mockImplementation(async (url) => {
    if (String(url).endsWith("/.well-known/jwks.json")) return Response.json({ keys: [jwk1] });
    if (String(url).endsWith("/user")) return Response.json({ id: "user-123" });
    return new Response("unexpected", { status: 404 });
  });

  const res = await verifyOAuthBearerToken(`Bearer ${token}`, baseEnv(), request, nowMs);
  expect(res.ok).toBe(true);
  if (res.ok) {
    expect(res.identity.userId).toBe("user-123");
    expect(res.identity.clientId).toBe(CLIENT_ID);
    expect(res.identity.sessionId).toBe("sess-abc");
  }
});

it("refreshes JWKS when a rotated key ID appears", async () => {
  const nowMs = Date.UTC(2026, 11, 22, 18, 0, 0);
  const nowSec = Math.floor(nowMs / 1000);
  let jwksCall = 0;
  const request = vi.fn<typeof fetch>().mockImplementation(async (url) => {
    if (String(url).endsWith("/.well-known/jwks.json")) {
      jwksCall += 1;
      return Response.json({ keys: jwksCall === 1 ? [jwk1] : [jwk1, jwk2] });
    }
    return Response.json({ id: "user-123" });
  });

  const first = await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec))}`, baseEnv(), request, nowMs);
  expect(first.ok).toBe(true);
  const rotated = signEs256(validClaims(nowSec), key2.privateKey, { alg: "ES256", typ: "JWT", kid: "kid-2" });
  const second = await verifyOAuthBearerToken(`Bearer ${rotated}`, baseEnv(), request, nowMs);
  expect(second.ok).toBe(true);
  expect(jwksCall).toBe(2);
});

it("rejects alg confusion, missing client_id, wrong client/aud/iss, expired tokens, and revoked sessions", async () => {
  const nowMs = Date.UTC(2026, 11, 22, 18, 0, 0);
  const nowSec = Math.floor(nowMs / 1000);
  const request = vi.fn<typeof fetch>().mockImplementation(async (url) => {
    if (String(url).endsWith("/.well-known/jwks.json")) return Response.json({ keys: [jwk1] });
    if (String(url).endsWith("/user")) return Response.json({ id: "user-123" });
    return new Response("unexpected", { status: 404 });
  });

  const hsHeader = base64url(JSON.stringify({ alg: "HS256", typ: "JWT", kid: "kid-1" }));
  const payloadStr = base64url(JSON.stringify(validClaims(nowSec)));
  const hsSig = createHmac("sha256", "secret").update(`${hsHeader}.${payloadStr}`).digest("base64url");
  expect((await verifyOAuthBearerToken(`Bearer ${hsHeader}.${payloadStr}.${hsSig}`, baseEnv(), request, nowMs)).ok).toBe(false);

  const noneToken = `${base64url(JSON.stringify({ alg: "none", kid: "kid-1" }))}.${payloadStr}.`;
  expect((await verifyOAuthBearerToken(`Bearer ${noneToken}`, baseEnv(), request, nowMs)).ok).toBe(false);

  // Regular website JWT without client_id must be rejected.
  const noClient = validClaims(nowSec);
  delete (noClient as { client_id?: unknown }).client_id;
  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(noClient)}`, baseEnv(), request, nowMs)).ok).toBe(false);

  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { client_id: "other" }))}`, baseEnv(), request, nowMs)).ok).toBe(false);
  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { aud: "wrong" }))}`, baseEnv(), request, nowMs)).ok).toBe(false);
  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { iss: "https://evil.invalid/auth/v1" }))}`, baseEnv(), request, nowMs)).ok).toBe(false);
  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { exp: nowSec - 1 }))}`, baseEnv(), request, nowMs)).ok).toBe(false);
  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { iat: nowSec + 300, exp: nowSec + 600 }))}`, baseEnv(), request, nowMs)).ok).toBe(false);
  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { exp: nowSec + 8000 }))}`, baseEnv(), request, nowMs)).ok).toBe(false);

  // Revoked session at /auth/v1/user
  request.mockImplementationOnce(async () => Response.json({ message: "session revoked" }, { status: 401 }));
  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec))}`, baseEnv(), request, nowMs)).ok).toBe(false);

  // Subject mismatch at /auth/v1/user
  request.mockImplementationOnce(async () => Response.json({ id: "other-user" }));
  expect((await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec))}`, baseEnv(), request, nowMs)).ok).toBe(false);
});

it("serves RFC 9728 metadata only when MCP_CUSTOMER_AUTH_ENABLED is true", async () => {
  expect(buildProtectedResourceMetadata(baseEnv())).toEqual({
    resource: "https://staging.smarterdog.co.uk/api/mcp/customer",
    authorization_servers: [ISSUER],
    scopes_supported: ["openid", "profile", "email"],
    bearer_methods_supported: ["header"],
    resource_documentation: "https://staging.smarterdog.co.uk/",
  });

  const disabledServer = createServer(protectedResourceHandler({}));
  disabledServer.listen(0, "127.0.0.1");
  await once(disabledServer, "listening");
  onTestFinished(() => { disabledServer.close(); });
  const dAddr = disabledServer.address();
  if (!dAddr || typeof dAddr === "string") throw new Error("Missing address");
  expect((await fetch(`http://127.0.0.1:${dAddr.port}`)).status).toBe(404);

  const enabledServer = createServer(protectedResourceHandler(baseEnv()));
  enabledServer.listen(0, "127.0.0.1");
  await once(enabledServer, "listening");
  onTestFinished(() => { enabledServer.close(); });
  const eAddr = enabledServer.address();
  if (!eAddr || typeof eAddr === "string") throw new Error("Missing address");
  const res = await fetch(`http://127.0.0.1:${eAddr.port}`);
  expect(res.status).toBe(200);
  expect(res.headers.get("cache-control")).toBe("no-store");
  expect(await res.json()).toMatchObject({ resource: "https://staging.smarterdog.co.uk/api/mcp/customer" });

  const previewServer = createServer(protectedResourceHandler(baseEnv({ VERCEL_ENV: "preview" })));
  previewServer.listen(0, "127.0.0.1");
  await once(previewServer, "listening");
  onTestFinished(() => { previewServer.close(); });
  const pAddr = previewServer.address();
  if (!pAddr || typeof pAddr === "string") throw new Error("Missing address");
  expect((await fetch(`http://127.0.0.1:${pAddr.port}`)).status).toBe(404);
});

it("resolves hybrid OAuth policy safely across static allowlists, DCR flags, denial lists, and client labels", () => {
  const emptyPolicy = resolveOAuthPolicy({});
  expect(emptyPolicy.allowedClientIds).toEqual([]);
  expect(emptyPolicy.deniedClientIds).toEqual([]);
  expect(emptyPolicy.deniedRedirectHosts).toEqual([]);
  expect(emptyPolicy.allowDcr).toBe(false);
  expect(Object.getPrototypeOf(emptyPolicy.clientLabels)).toBeNull();
  expect(emptyPolicy.clientLabels).toEqual({});

  const merged = resolveOAuthPolicy({
    MCP_OAUTH_CLIENT_ID: " primary-id ",
    MCP_OAUTH_CLIENT_IDS: " secondary-id , primary-id , , third-id ",
    MCP_OAUTH_DENIED_CLIENT_IDS: " bad-1, bad-2, bad-1 ",
    MCP_OAUTH_DENIED_REDIRECT_HOSTS: " Agent.Meta.AI , evil.example , agent.meta.ai ",
    MCP_OAUTH_ALLOW_DCR: "true",
    MCP_OAUTH_CLIENT_LABELS: JSON.stringify({
      "primary-id": "  ChatGPT  ",
      "exact-80": "a".repeat(80),
      "too-long": "b".repeat(81),
      "blank-val": "   ",
      "non-string": 42,
      "__proto__": "polluted",
      constructor: "polluted-ctor",
      prototype: "polluted-proto",
    }),
  });
  expect(merged.allowedClientIds).toEqual(["primary-id", "secondary-id", "third-id"]);
  expect(merged.deniedClientIds).toEqual(["bad-1", "bad-2"]);
  expect(merged.deniedRedirectHosts).toEqual(["agent.meta.ai", "evil.example"]);
  expect(merged.allowDcr).toBe(true);
  expect(Object.keys(merged.clientLabels)).toEqual(["primary-id", "exact-80"]);
  expect(merged.clientLabels["primary-id"]).toBe("ChatGPT");
  expect(merged.clientLabels["exact-80"]).toBe("a".repeat(80));
  expect(({} as Record<string, unknown>).polluted).toBeUndefined();

  // Only exact "true" enables DCR.
  expect(resolveOAuthPolicy({ MCP_OAUTH_ALLOW_DCR: "1" }).allowDcr).toBe(false);
  expect(resolveOAuthPolicy({ MCP_OAUTH_ALLOW_DCR: "TRUE" }).allowDcr).toBe(false);
  expect(resolveOAuthPolicy({ MCP_OAUTH_ALLOW_DCR: "false" }).allowDcr).toBe(false);

  // Malformed, array, and non-object label JSON fail safely to empty dict.
  for (const badJson of ["", "   ", "{not-json", "[]", "\"string\"", "123", "null"]) {
    const p = resolveOAuthPolicy({ MCP_OAUTH_CLIENT_LABELS: badJson });
    expect(p.clientLabels).toEqual({});
  }

  // Client label resolution priority & prototype safety.
  expect(resolveClientLabel("primary-id", "Supabase Name", merged)).toBe("ChatGPT");
  expect(resolveClientLabel("unlisted-id", "  Claude Desktop  ", merged)).toBe("Claude Desktop");
  expect(resolveClientLabel("unlisted-id", "   ", merged)).toBe("Connected AI assistant");
  expect(resolveClientLabel(null, undefined, merged)).toBe("Connected AI assistant");
  expect(
    resolveClientLabel("toString", undefined, {
      allowedClientIds: [],
      deniedClientIds: [],
      deniedRedirectHosts: [],
      allowDcr: false,
      clientLabels: {},
    }),
  ).toBe("Connected AI assistant");
});

it("enforces multi-client allowlists, guarded DCR, denial precedence, and client_id bounds in verifyOAuthBearerToken", async () => {
  const nowMs = Date.UTC(2026, 11, 22, 18, 0, 0);
  const nowSec = Math.floor(nowMs / 1000);
  const request = vi.fn<typeof fetch>().mockImplementation(async (url) => {
    if (String(url).endsWith("/.well-known/jwks.json")) return Response.json({ keys: [jwk1] });
    if (String(url).endsWith("/user")) return Response.json({ id: "user-123" });
    return new Response("unexpected", { status: 404 });
  });

  // Unconfigured (no static client IDs and DCR disabled) fails closed.
  const unconfiguredEnv = {
    VITE_SUPABASE_URL: SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
  };
  expect(
    await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec))}`, unconfiguredEnv, request, nowMs),
  ).toEqual({ ok: false, reason: "oauth_client_not_configured" });

  // Multi-client static allowlist accepts listed IDs and rejects unlisted IDs.
  const multiEnv = baseEnv({
    MCP_OAUTH_CLIENT_ID: "client-a",
    MCP_OAUTH_CLIENT_IDS: "client-b, client-c",
  });
  expect(
    (await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { client_id: "client-b" }))}`, multiEnv, request, nowMs)).ok,
  ).toBe(true);
  expect(
    await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { client_id: "client-d" }))}`, multiEnv, request, nowMs),
  ).toEqual({ ok: false, reason: "invalid_client_id" });

  // Denied client ID always overrides both static allowlist and DCR.
  const deniedStaticEnv = baseEnv({
    MCP_OAUTH_CLIENT_ID: "client-a",
    MCP_OAUTH_DENIED_CLIENT_IDS: "client-a",
  });
  expect(
    await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { client_id: "client-a" }))}`, deniedStaticEnv, request, nowMs),
  ).toEqual({ ok: false, reason: "denied_client_id" });

  const dcrEnv = {
    ...unconfiguredEnv,
    MCP_OAUTH_ALLOW_DCR: "true",
    MCP_OAUTH_DENIED_CLIENT_IDS: "blocked-dcr-client",
  };
  expect(
    (await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { client_id: "dynamic-client-1" }))}`, dcrEnv, request, nowMs)).ok,
  ).toBe(true);
  expect(
    (await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { client_id: "x".repeat(256) }))}`, dcrEnv, request, nowMs)).ok,
  ).toBe(true);
  expect(
    await verifyOAuthBearerToken(`Bearer ${signEs256(validClaims(nowSec, { client_id: "blocked-dcr-client" }))}`, dcrEnv, request, nowMs),
  ).toEqual({ ok: false, reason: "denied_client_id" });

  // Missing, non-string, blank, whitespace-containing, and >256-char client_id values are rejected even under DCR.
  for (const badClientId of [undefined, null, 123, "", "   ", "client with space", "bad\tclient", "x".repeat(257)]) {
    const claims = validClaims(nowSec);
    if (badClientId === undefined) {
      delete (claims as { client_id?: unknown }).client_id;
    } else {
      (claims as { client_id?: unknown }).client_id = badClientId;
    }
    expect(
      await verifyOAuthBearerToken(`Bearer ${signEs256(claims)}`, dcrEnv, request, nowMs),
    ).toEqual({ ok: false, reason: "invalid_client_id" });
  }
});

it("serves OpenAI apps challenge token only when configured outside preview/offline modes", async () => {
  const startServer = async (env: NodeJS.ProcessEnv) => {
    const server = createServer(openAiAppsChallengeHandler(env));
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    onTestFinished(() => { server.close(); });
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("Missing address");
    return `http://127.0.0.1:${addr.port}`;
  };

  for (const disabledEnv of [
    {},
    { OPENAI_APPS_CHALLENGE_TOKEN: "   " },
    { OPENAI_APPS_CHALLENGE_TOKEN: "challenge-token-abc", VERCEL_ENV: "preview" },
    { OPENAI_APPS_CHALLENGE_TOKEN: "challenge-token-abc", VITE_FORCE_OFFLINE: "1" },
  ]) {
    const url = await startServer(disabledEnv);
    const res = await fetch(url);
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  }

  const enabledUrl = await startServer({ OPENAI_APPS_CHALLENGE_TOKEN: "  openai-verify-token-123  " });
  const getRes = await fetch(enabledUrl);
  expect(getRes.status).toBe(200);
  expect(getRes.headers.get("content-type")).toBe("text/plain; charset=utf-8");
  expect(getRes.headers.get("cache-control")).toBe("no-store");
  expect(getRes.headers.get("x-content-type-options")).toBe("nosniff");
  expect(getRes.headers.get("referrer-policy")).toBe("no-referrer");
  expect(getRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  expect(await getRes.text()).toBe("openai-verify-token-123");

  const headRes = await fetch(enabledUrl, { method: "HEAD" });
  expect(headRes.status).toBe(200);
  expect(headRes.headers.get("content-type")).toBe("text/plain; charset=utf-8");
  expect(await headRes.text()).toBe("");

  const postRes = await fetch(enabledUrl, { method: "POST" });
  expect(postRes.status).toBe(405);
  expect(postRes.headers.get("allow")).toBe("GET, HEAD");
});
