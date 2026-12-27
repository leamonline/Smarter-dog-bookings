import { createHmac, generateKeyPairSync, sign } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import { beforeEach, expect, it, onTestFinished, vi } from "vitest";
import {
  buildProtectedResourceMetadata,
  clearJwksCache,
  protectedResourceHandler,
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
