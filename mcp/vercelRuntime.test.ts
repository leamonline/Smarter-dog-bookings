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
        import { createServer } from "node:http";
        import { once } from "node:events";
        import assert from "node:assert/strict";
        import { bookingHandler } from ${JSON.stringify(pathToFileURL(outfile).href)};

        const authCustomer = bookingHandler("customer", {
          MCP_CUSTOMER_ENABLED: "true",
          MCP_CUSTOMER_AUTH_ENABLED: "true",
          MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
          VITE_SUPABASE_URL: "https://synthetic.invalid",
          VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic",
        }, async () => {
          throw new Error("fetch should not be called for unauthenticated auth request");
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
      expect(stdout.trim()).toBe("NODE_ESM_SMOKE_OK");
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
