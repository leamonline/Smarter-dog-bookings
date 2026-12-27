#!/usr/bin/env node
/**
 * Bundles mcp/booking.ts and its transitive src/constants/* and src/engine/*
 * imports into a single Node 24 ESM module (api/mcp/_booking.mjs) so Vercel
 * serverless functions can execute without extensionless ESM import errors
 * (ERR_MODULE_NOT_FOUND) and without loading browser-only @sentry/react.
 *
 * The booking engine remains a single source of truth shared with the website;
 * src/ files stay extensionless as required by check-import-extensions.mjs.
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const esbuild = require("esbuild");

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const defaultOutfile = join(root, "api", "mcp", "_booking.mjs");
const sentryPathSuffix = "/src/lib/sentry.js";

const stubBrowserSentryPlugin = {
  name: "stub-browser-sentry",
  setup(build) {
    build.onResolve({ filter: /\/sentry\.js$/ }, (args) => {
      const resolved = resolve(args.resolveDir, args.path).replaceAll("\\", "/");
      if (resolved.endsWith(sentryPathSuffix)) {
        return { path: resolved, namespace: "stub-sentry" };
      }
      return null;
    });
    build.onLoad({ filter: /.*/, namespace: "stub-sentry" }, () => ({
      contents: "export const captureException = () => {}; export const initSentry = () => {};",
      loader: "js",
    }));
  },
};

export async function buildMcpFunctions(options = {}) {
  const outfile = resolve(options.outfile ?? defaultOutfile);
  mkdirSync(dirname(outfile), { recursive: true });

  const result = await esbuild.build({
    entryPoints: [join(root, "mcp", "booking.ts")],
    outfile,
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node24",
    packages: "external",
    metafile: true,
    plugins: [stubBrowserSentryPlugin],
  });

  const outputEntries = Object.values(result.metafile.outputs);
  if (outputEntries.length !== 1) {
    throw new Error(`Expected 1 MCP bundle output, got ${outputEntries.length}`);
  }
  const [output] = outputEntries;
  const externalImports = output.imports.map((entry) => entry.path);

  const forbidden = externalImports.filter(
    (specifier) =>
      specifier.startsWith("@sentry/") ||
      specifier === "react" ||
      specifier === "react-dom" ||
      specifier.startsWith("react/") ||
      specifier.startsWith("react-dom/"),
  );
  if (forbidden.length > 0) {
    throw new Error(`Forbidden browser/Sentry external imports in MCP bundle: ${forbidden.join(", ")}`);
  }

  const relativeImports = externalImports.filter(
    (specifier) => specifier.startsWith("./") || specifier.startsWith("../"),
  );
  if (relativeImports.length > 0) {
    throw new Error(`Unresolved relative imports remain in MCP bundle: ${relativeImports.join(", ")}`);
  }

  return { outfile, bytes: output.bytes, externalImports };
}

const isDirectRun =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isDirectRun) {
  const { outfile, bytes } = await buildMcpFunctions();
  const rel = outfile.startsWith(`${root}/`) ? outfile.slice(root.length + 1) : outfile;
  console.log(`✓ MCP bundle → ${rel} (${bytes} bytes)`);
}
