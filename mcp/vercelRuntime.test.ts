import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";
import { buildMcpFunctions } from "../scripts/build-mcp-functions.mjs";

const execFileAsync = promisify(execFile);
const root = resolve(import.meta.dirname, "..");

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

describe("Vercel Node ESM MCP runtime bundle", () => {
  it("bundles without browser/Sentry or relative imports and runs under native Node ESM", async () => {
    const cacheDir = join(
      root,
      "node_modules",
      ".cache",
      `mcp-esm-smoke-${process.pid}-${randomBytes(4).toString("hex")}`,
    );
    const outfile = join(cacheDir, "booking.mjs");
    try {
      const built = await buildMcpFunctions({ outfile });
      expect(built.bytes).toBeGreaterThan(0);
      expect(built.externalImports.some((spec) => spec.startsWith("@sentry/"))).toBe(false);
      expect(built.externalImports.some((spec) => spec === "react" || spec === "react-dom")).toBe(false);
      expect(built.externalImports.some((spec) => spec.startsWith("./") || spec.startsWith("../"))).toBe(false);

      const smokeScript = `
        import { generateKeyPairSync, sign } from "node:crypto";
        import { createServer } from "node:http";
        import { once } from "node:events";
        import assert from "node:assert/strict";
        import { bookingHandler } from ${JSON.stringify(pathToFileURL(outfile).href)};

        const SUPABASE_URL = "https://btjnxvgkpdbfrrqxvkfj.supabase.co";
        const ISSUER = \`\${SUPABASE_URL}/auth/v1\`;
        const CLIENT_ID = "chatgpt-runtime-smoke";
        const kp = generateKeyPairSync("ec", { namedCurve: "P-256" });
        const jwk = { ...kp.publicKey.export({ format: "jwk" }), kid: "k1", alg: "ES256", use: "sig" };
        const nowSec = Math.floor(Date.now() / 1000);
        const h = Buffer.from(JSON.stringify({ alg: "ES256", typ: "JWT", kid: "k1" })).toString("base64url");
        const p = Buffer.from(JSON.stringify({
          iss: ISSUER,
          aud: "authenticated",
          role: "authenticated",
          sub: "user-smoke",
          session_id: "sess-smoke",
          client_id: CLIENT_ID,
          iat: nowSec - 10,
          exp: nowSec + 300,
        })).toString("base64url");
        const s = sign("sha256", Buffer.from(\`\${h}.\${p}\`, "ascii"), { key: kp.privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
        const token = \`\${h}.\${p}.\${s}\`;

        const authCustomer = bookingHandler("customer", {
          MCP_CUSTOMER_ENABLED: "true",
          MCP_CUSTOMER_AUTH_ENABLED: "true",
          MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
          MCP_OAUTH_CLIENT_ID: CLIENT_ID,
          VITE_SUPABASE_URL: SUPABASE_URL,
          VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic",
        }, async (input) => {
          const url = String(input);
          if (url.endsWith("/.well-known/jwks.json")) return Response.json({ keys: [jwk] });
          if (url.endsWith("/auth/v1/user")) return Response.json({ id: "user-smoke" });
          if (url.includes("/rpc/mcp_get_customer_context")) {
            return Response.json({
              profile_id: "cust_smoke",
              first_name: "Sam",
              approved: true,
              profile_complete: true,
              deposit_required: false,
              preferred_slots: ["08:30"],
              blocked_slots: [],
              daily_dog_cap: 14,
              pricing: {},
              permission_level: "write",
              grant_expires_at: "2099-06-01T12:00:00Z",
              dogs: [],
            });
          }
          throw new Error("unexpected fetch in smoke test: " + url);
        });
        const publicCustomer = bookingHandler("customer", {
          MCP_CUSTOMER_ENABLED: "true",
          MCP_CUSTOMER_AUTH_ENABLED: "false",
          MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
          VITE_SUPABASE_URL: "https://synthetic.invalid",
          VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic",
        }, async () => new Response(JSON.stringify([]), {
          headers: { "Content-Type": "application/json" },
        }));
        const staff = bookingHandler("staff", {
          MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
        }, async () => {
          throw new Error("fetch should not be called for disabled staff handler");
        });

        const server = createServer((req, res) => {
          if (req.url === "/api/mcp/customer") return void authCustomer(req, res);
          if (req.url === "/api/mcp/customer-public") return void publicCustomer(req, res);
          if (req.url === "/api/mcp/staff") return void staff(req, res);
          res.writeHead(404).end();
        });
        server.listen(0, "127.0.0.1");
        await once(server, "listening");
        const { port } = server.address();
        try {
          const base = \`http://127.0.0.1:\${port}\`;

          const unauthRes = await fetch(\`\${base}/api/mcp/customer\`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" }),
          });
          assert.equal(unauthRes.status, 401);
          assert.match(
            unauthRes.headers.get("www-authenticate") ?? "",
            /resource_metadata="https:\\/\\/staging\\.smarterdog\\.co\\.uk\\/\\.well-known\\/oauth-protected-resource\\/api\\/mcp\\/customer"/,
          );

          const getRes = await fetch(\`\${base}/api/mcp/customer\`, { method: "GET" });
          assert.equal(getRes.status, 405);

          const staffRes = await fetch(\`\${base}/api/mcp/staff\`, { method: "POST" });
          assert.equal(staffRes.status, 404);

          const publicInitRes = await fetch(\`\${base}/api/mcp/customer-public\`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json, text/event-stream",
            },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "initialize",
              params: {
                protocolVersion: "2025-11-25",
                capabilities: {},
                clientInfo: { name: "smoke", version: "1.0.0" },
              },
            }),
          });
          assert.equal(publicInitRes.status, 200);
          const publicInitJson = await publicInitRes.json();
          assert.equal(publicInitJson.result?.capabilities?.extensions, undefined);

          const listRes = await fetch(\`\${base}/api/mcp/customer-public\`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json, text/event-stream",
            },
            body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
          });
          assert.equal(listRes.status, 200);
          const listJson = await listRes.json();
          const toolNames = (listJson.result?.tools ?? []).map((t) => t.name);
          assert.ok(toolNames.includes("suggest_grooming_days"));
          assert.ok(toolNames.includes("get_salon_information"));

          const authHeaders = {
            "Content-Type": "application/json",
            Accept: "application/json, text/event-stream",
            Authorization: \`Bearer \${token}\`,
          };
          const authInitRes = await fetch(\`\${base}/api/mcp/customer\`, {
            method: "POST",
            headers: authHeaders,
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 3,
              method: "initialize",
              params: {
                protocolVersion: "2025-11-25",
                capabilities: {},
                clientInfo: { name: "smoke", version: "1.0.0" },
              },
            }),
          });
          assert.equal(authInitRes.status, 200);
          const authInitJson = await authInitRes.json();
          assert.deepEqual(
            authInitJson.result?.capabilities?.extensions,
            { "io.modelcontextprotocol/ui": { mimeTypes: ["text/html;profile=mcp-app"] } },
          );

          const resListRes = await fetch(\`\${base}/api/mcp/customer\`, {
            method: "POST",
            headers: authHeaders,
            body: JSON.stringify({ jsonrpc: "2.0", id: 4, method: "resources/list", params: {} }),
          });
          assert.equal(resListRes.status, 200);
          const resListJson = await resListRes.json();
          const listedUris = (resListJson.result?.resources ?? []).map((r) => r.uri);
          assert.ok(listedUris.includes("ui://smarter-dog/booking-widget-v2.html"));
          assert.ok(listedUris.includes("ui://smarter-dog/booking-widget.html"));
          for (const entry of resListJson.result.resources) {
            assert.equal(entry.title, "Smarter Dog Bookings");
            assert.equal(entry.mimeType, "text/html;profile=mcp-app");
            assert.deepEqual(entry._meta?.ui, {
              prefersBorder: true,
              availableDisplayModes: ["inline"],
              csp: { connectDomains: [], resourceDomains: [] },
            });
          }

          const htmlByUri = {};
          for (const uri of ["ui://smarter-dog/booking-widget-v2.html", "ui://smarter-dog/booking-widget.html"]) {
            const readRes = await fetch(\`\${base}/api/mcp/customer\`, {
              method: "POST",
              headers: authHeaders,
              body: JSON.stringify({ jsonrpc: "2.0", id: 5, method: "resources/read", params: { uri } }),
            });
            assert.equal(readRes.status, 200);
            const readJson = await readRes.json();
            const item = readJson.result?.contents?.[0];
            assert.equal(item?.uri, uri);
            assert.equal(item?.mimeType, "text/html;profile=mcp-app");
            assert.deepEqual(item?._meta?.ui, {
              prefersBorder: true,
              availableDisplayModes: ["inline"],
              csp: { connectDomains: [], resourceDomains: [] },
            });
            assert.ok(item.text.includes("INIT_RETRY_DELAYS"));
            htmlByUri[uri] = item.text;
          }
          assert.equal(
            htmlByUri["ui://smarter-dog/booking-widget-v2.html"],
            htmlByUri["ui://smarter-dog/booking-widget.html"],
          );

          console.log("NODE_ESM_SMOKE_OK");
        } finally {
          server.close();
          server.closeAllConnections();
        }
      `;

      const { stdout, stderr } = await execFileAsync(process.execPath, [
        "--input-type=module",
        "-e",
        smokeScript,
      ]);
      expect(stderr).toBe("");
      const lines = stdout.trim().split("\n");
      expect(lines[lines.length - 1]).toBe("NODE_ESM_SMOKE_OK");
      const logLines = lines.slice(0, -1).map((line) => JSON.parse(line) as Record<string, unknown>);
      expect(logLines.length).toBeGreaterThanOrEqual(6);
      for (const entry of logLines) {
        expect(entry.event).toBe("mcp_request");
        expect(entry.audience).toBe("customer");
        expect(entry.status).toBe(200);
        expect(typeof entry.durationMs).toBe("number");
        expect(JSON.stringify(entry)).not.toMatch(/Bearer|user-smoke|cust_smoke/i);
      }
    } finally {
      rmSync(cacheDir, { recursive: true, force: true });
    }
  });

  it("keeps explicit .js or .mjs extensions on all relative imports in api/, mcp/oauth.ts, and mcp/consentPage.ts", () => {
    const files = [
      ...walkFiles(join(root, "api")).filter((f) => f.endsWith(".ts")),
      join(root, "mcp", "oauth.ts"),
      join(root, "mcp", "consentPage.ts"),
    ];
    const importRe = /^\s*(?:import|export)\s+(?!type\s)[\s\S]*?\sfrom\s+["'](\.[^"']+)["']/gm;
    const missing: string[] = [];
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      for (const match of content.matchAll(importRe)) {
        const specifier = match[1];
        if (!specifier.endsWith(".js") && !specifier.endsWith(".mjs")) {
          const rel = file.slice(root.length + 1);
          missing.push(`${rel} -> ${specifier}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
