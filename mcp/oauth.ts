import { createPublicKey, verify, type webcrypto } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

const DEFAULT_PUBLIC_ORIGIN = "https://smarterdog.co.uk";
const JWKS_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_TOKEN_LIFETIME_SECONDS = 7200;
const CLOCK_SKEW_SECONDS = 60;
const MAX_CLIENT_ID_LENGTH = 256;
const MAX_CLIENT_LABEL_LENGTH = 80;
const DEFAULT_CLIENT_LABEL = "Connected AI assistant";
const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;
const SUPPORTED_SCOPES = ["openid", "profile", "email"] as const;
const FORBIDDEN_LABEL_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export interface OAuthClientPolicy {
  allowedClientIds: string[];
  deniedClientIds: string[];
  deniedRedirectHosts: string[];
  allowDcr: boolean;
  clientLabels: Record<string, string>;
}

function parseCsvList(raw: string | undefined, lowercase = false): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const normalized = lowercase ? trimmed.toLowerCase() : trimmed;
    if (!seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
}

function parseClientLabels(raw: string | undefined): Record<string, string> {
  const dict = Object.create(null) as Record<string, string>;
  const trimmed = raw?.trim();
  if (!trimmed) return dict;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return dict;
    }
    for (const [rawKey, rawValue] of Object.entries(parsed)) {
      const key = rawKey.trim();
      if (!key || FORBIDDEN_LABEL_KEYS.has(rawKey) || FORBIDDEN_LABEL_KEYS.has(key)) {
        continue;
      }
      if (typeof rawValue !== "string") continue;
      const value = rawValue.trim();
      if (!value || value.length > MAX_CLIENT_LABEL_LENGTH) continue;
      dict[key] = value;
    }
    return dict;
  } catch {
    return dict;
  }
}

export function resolveOAuthPolicy(env: NodeJS.ProcessEnv = process.env): OAuthClientPolicy {
  const primaryClientId = env.MCP_OAUTH_CLIENT_ID?.trim();
  const extraClientIds = parseCsvList(env.MCP_OAUTH_CLIENT_IDS);
  const seenAllowed = new Set<string>();
  const allowedClientIds: string[] = [];
  for (const id of [primaryClientId, ...extraClientIds]) {
    if (!id || seenAllowed.has(id)) continue;
    seenAllowed.add(id);
    allowedClientIds.push(id);
  }

  return {
    allowedClientIds,
    deniedClientIds: parseCsvList(env.MCP_OAUTH_DENIED_CLIENT_IDS),
    deniedRedirectHosts: parseCsvList(env.MCP_OAUTH_DENIED_REDIRECT_HOSTS, true),
    allowDcr: env.MCP_OAUTH_ALLOW_DCR === "true",
    clientLabels: parseClientLabels(env.MCP_OAUTH_CLIENT_LABELS),
  };
}

export function resolveClientLabel(
  clientId: string | null | undefined,
  supabaseClientName?: string | null,
  policy: OAuthClientPolicy = resolveOAuthPolicy(),
): string {
  const normalizedClientId = typeof clientId === "string" ? clientId.trim() : "";
  if (
    normalizedClientId &&
    policy?.clientLabels &&
    typeof policy.clientLabels === "object" &&
    Object.hasOwn(policy.clientLabels, normalizedClientId)
  ) {
    const configured = policy.clientLabels[normalizedClientId];
    if (typeof configured === "string" && configured.trim().length > 0) {
      return configured.trim();
    }
  }
  const normalizedSupabaseName = typeof supabaseClientName === "string" ? supabaseClientName.trim() : "";
  if (normalizedSupabaseName.length > 0) {
    return normalizedSupabaseName;
  }
  return DEFAULT_CLIENT_LABEL;
}

export interface VerifiedOAuthToken {
  token: string;
  userId: string;
  sessionId: string;
  clientId: string;
  issuer: string;
  expiresAt: number;
  issuedAt: number;
}

interface JwksEntry {
  keys: Array<webcrypto.JsonWebKey & { kid?: string; alg?: string; use?: string }>;
  fetchedAt: number;
}

const jwksCache = new Map<string, JwksEntry>();

export function clearJwksCache(): void {
  jwksCache.clear();
}

export function resolvePublicOrigin(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.MCP_PUBLIC_ORIGIN?.trim();
  if (!raw) return DEFAULT_PUBLIC_ORIGIN;
  const parsed = new URL(raw);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error("Invalid MCP_PUBLIC_ORIGIN");
  }
  return parsed.origin;
}

export function resolveSupabaseConfig(env: NodeJS.ProcessEnv = process.env): {
  supabaseUrl: string;
  publishableKey: string;
  issuer: string;
} {
  const supabaseUrlRaw = env.VITE_SUPABASE_URL?.trim();
  const publishableKey = (env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY)?.trim();
  if (!supabaseUrlRaw || !publishableKey) {
    throw new Error("Missing Supabase public configuration");
  }
  const parsed = new URL(supabaseUrlRaw);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error("Invalid Supabase URL");
  }
  const supabaseUrl = parsed.origin;
  return {
    supabaseUrl,
    publishableKey,
    issuer: `${supabaseUrl}/auth/v1`,
  };
}

export function buildProtectedResourceMetadata(env: NodeJS.ProcessEnv = process.env) {
  const canonicalOrigin = resolvePublicOrigin(env);
  const { issuer } = resolveSupabaseConfig(env);
  return {
    resource: `${canonicalOrigin}/api/mcp/customer`,
    authorization_servers: [issuer],
    scopes_supported: [...SUPPORTED_SCOPES],
    bearer_methods_supported: ["header"],
    resource_documentation: `${canonicalOrigin}/`,
  };
}

export function buildWwwAuthenticateHeader(canonicalOrigin: string): string {
  return `Bearer resource_metadata="${canonicalOrigin}/.well-known/oauth-protected-resource/api/mcp/customer", scope="${SUPPORTED_SCOPES.join(" ")}"`;
}

export function protectedResourceHandler(env: NodeJS.ProcessEnv = process.env) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (
      env.MCP_CUSTOMER_AUTH_ENABLED !== "true" ||
      env.VERCEL_ENV === "preview" ||
      env.VITE_FORCE_OFFLINE === "1"
    ) {
      return res.writeHead(404).end();
    }

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");

    if (req.method === "OPTIONS") {
      return res.writeHead(204).end();
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      return res.writeHead(405, { Allow: "GET, HEAD, OPTIONS" }).end();
    }

    try {
      const metadata = buildProtectedResourceMetadata(env);
      const body = JSON.stringify(metadata);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      if (req.method === "HEAD") return res.end();
      return res.end(body);
    } catch {
      return res.writeHead(503, { "Content-Type": "application/json; charset=utf-8" }).end(
        JSON.stringify({ error: "oauth_metadata_unavailable" }),
      );
    }
  };
}

export function openAiAppsChallengeHandler(
  env: NodeJS.ProcessEnv = process.env,
): (req: IncomingMessage, res: ServerResponse) => Promise<void> | void {
  return (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");

    const token = env.OPENAI_APPS_CHALLENGE_TOKEN?.trim();
    if (
      env.VERCEL_ENV === "preview" ||
      env.VITE_FORCE_OFFLINE === "1" ||
      !token
    ) {
      res.writeHead(404).end();
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }

    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(token);
  };
}

function decodeBase64UrlJson(segment: string): Record<string, unknown> {
  if (!BASE64URL_RE.test(segment)) throw new Error("Invalid base64url segment");
  const parsed: unknown = JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Invalid JWT JSON object");
  }
  return parsed as Record<string, unknown>;
}

async function fetchJwksKey(
  jwksUrl: string,
  kid: string,
  request: typeof fetch,
  nowMs: number,
  forceRefresh = false,
): Promise<(webcrypto.JsonWebKey & { kid?: string; alg?: string; use?: string }) | null> {
  const cached = jwksCache.get(jwksUrl);
  let entry = cached;

  if (!entry || forceRefresh || nowMs - entry.fetchedAt > JWKS_CACHE_TTL_MS) {
    const response = await request(jwksUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("JWKS unavailable");
    const json = (await response.json()) as { keys?: unknown };
    if (!json || !Array.isArray(json.keys)) throw new Error("Invalid JWKS response");
    entry = {
      keys: json.keys as Array<webcrypto.JsonWebKey & { kid?: string; alg?: string; use?: string }>,
      fetchedAt: nowMs,
    };
    jwksCache.set(jwksUrl, entry);
  }

  const found = entry.keys.find(
    (k) =>
      k.kid === kid &&
      k.kty === "EC" &&
      k.crv === "P-256" &&
      (!k.use || k.use === "sig") &&
      (!k.alg || k.alg === "ES256"),
  );
  if (found) return found;
  if (!forceRefresh && cached) {
    return fetchJwksKey(jwksUrl, kid, request, nowMs, true);
  }
  return null;
}

function audienceMatches(aud: unknown): boolean {
  if (aud === "authenticated") return true;
  if (Array.isArray(aud) && aud.length === 1 && aud[0] === "authenticated") return true;
  return false;
}

export async function verifyOAuthBearerToken(
  authHeader: string | string[] | undefined,
  env: NodeJS.ProcessEnv = process.env,
  request: typeof fetch = fetch,
  nowMs: number = Date.now(),
): Promise<{ ok: true; identity: VerifiedOAuthToken } | { ok: false; reason: string }> {
  if (typeof authHeader !== "string") {
    return { ok: false, reason: "missing_authorization" };
  }
  const match = /^Bearer\s+([A-Za-z0-9._-]+)$/.exec(authHeader.trim());
  if (!match) return { ok: false, reason: "invalid_authorization_scheme" };

  const token = match[1];
  const segments = token.split(".");
  if (segments.length !== 3 || segments.some((s) => !BASE64URL_RE.test(s))) {
    return { ok: false, reason: "malformed_jwt" };
  }

  const policy = resolveOAuthPolicy(env);
  if (!policy.allowDcr && policy.allowedClientIds.length === 0) {
    return { ok: false, reason: "oauth_client_not_configured" };
  }

  let publishableKey: string;
  let issuer: string;
  try {
    ({ publishableKey, issuer } = resolveSupabaseConfig(env));
  } catch {
    return { ok: false, reason: "supabase_config_invalid" };
  }

  try {
    const header = decodeBase64UrlJson(segments[0]);
    if (header.alg !== "ES256") return { ok: false, reason: "unsupported_alg" };
    const kid = header.kid;
    if (typeof kid !== "string" || !kid.trim()) {
      return { ok: false, reason: "missing_kid" };
    }

    const jwksUrl = `${issuer}/.well-known/jwks.json`;
    const jwk = await fetchJwksKey(jwksUrl, kid, request, nowMs);
    if (!jwk) return { ok: false, reason: "unknown_signing_key" };

    const key = createPublicKey({ key: jwk, format: "jwk" });
    const signingInput = Buffer.from(`${segments[0]}.${segments[1]}`, "ascii");
    const signature = Buffer.from(segments[2], "base64url");
    if (!verify("sha256", signingInput, { key, dsaEncoding: "ieee-p1363" }, signature)) {
      return { ok: false, reason: "invalid_signature" };
    }

    const payload = decodeBase64UrlJson(segments[1]);
    const nowSec = Math.floor(nowMs / 1000);

    if (payload.iss !== issuer) return { ok: false, reason: "invalid_issuer" };
    if (!audienceMatches(payload.aud)) return { ok: false, reason: "invalid_audience" };
    if (payload.role !== "authenticated") return { ok: false, reason: "invalid_role" };

    const clientId = payload.client_id;
    if (
      typeof clientId !== "string" ||
      clientId.length === 0 ||
      clientId.length > MAX_CLIENT_ID_LENGTH ||
      /\s/.test(clientId)
    ) {
      return { ok: false, reason: "invalid_client_id" };
    }
    if (policy.deniedClientIds.includes(clientId)) {
      return { ok: false, reason: "denied_client_id" };
    }
    if (!policy.allowDcr) {
      if (policy.allowedClientIds.length === 0) {
        return { ok: false, reason: "oauth_client_not_configured" };
      }
      if (!policy.allowedClientIds.includes(clientId)) {
        return { ok: false, reason: "invalid_client_id" };
      }
    }
    if (typeof payload.sub !== "string" || payload.sub.trim().length === 0) {
      return { ok: false, reason: "missing_subject" };
    }
    if (typeof payload.session_id !== "string" || payload.session_id.trim().length === 0) {
      return { ok: false, reason: "missing_session_id" };
    }

    const exp = payload.exp;
    const iat = payload.iat;
    const nbf = payload.nbf;
    if (typeof exp !== "number" || typeof iat !== "number") {
      return { ok: false, reason: "missing_timestamps" };
    }
    if (exp <= nowSec) return { ok: false, reason: "token_expired" };
    if (iat > nowSec + CLOCK_SKEW_SECONDS) return { ok: false, reason: "token_from_future" };
    if (exp <= iat || exp - iat > MAX_TOKEN_LIFETIME_SECONDS) {
      return { ok: false, reason: "invalid_token_lifetime" };
    }
    if (nbf !== undefined && (typeof nbf !== "number" || nbf > nowSec + CLOCK_SKEW_SECONDS)) {
      return { ok: false, reason: "token_not_yet_valid" };
    }

    // Live session check catches signed-out, revoked, or deleted accounts immediately.
    const userResponse = await request(`${issuer}/user`, {
      method: "GET",
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${token}`,
      },
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!userResponse.ok) return { ok: false, reason: "session_revoked" };
    const userBody = (await userResponse.json()) as { id?: unknown };
    if (!userBody || userBody.id !== payload.sub) {
      return { ok: false, reason: "subject_mismatch" };
    }

    return {
      ok: true,
      identity: {
        token,
        userId: payload.sub,
        sessionId: payload.session_id,
        clientId,
        issuer,
        expiresAt: exp,
        issuedAt: iat,
      },
    };
  } catch {
    return { ok: false, reason: "verification_failed" };
  }
}
