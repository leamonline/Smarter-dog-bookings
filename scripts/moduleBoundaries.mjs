// Shared allow-matrix for the src/ module map and the warn-only ESLint check.
// Both callers resolve a relative specifier to a file, then ask `isAllowed`.
// No new dependencies: Node's path/fs only.
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));

export const repositoryRoot = path.resolve(scriptDir, "..");

const CODE_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];
const ASSET_EXTENSIONS = new Set([".css", ".scss", ".svg", ".json", ".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const KNOWN_EXTENSIONS = new Set([...CODE_EXTENSIONS, ...ASSET_EXTENSIONS]);

/**
 * Areas a production file may import, including its own area.
 * `supabase-hooks` is the only slice of `src/supabase` the UI may reach.
 * Anything outside `src/` (the Edge `_shared` tree included) is `outside`
 * and is absent from every list.
 */
export const allowedImports = {
  shell: [
    "shell",
    "components",
    "contexts",
    "hooks",
    "routing",
    "supabase",
    "supabase-hooks",
    "engine",
    "lib",
    "constants",
    "types",
    "utils",
    "data",
    "designSystemHealth",
  ],
  components: [
    "components",
    "contexts",
    "hooks",
    "routing",
    "supabase-hooks",
    "engine",
    "lib",
    "constants",
    "types",
    "utils",
    "designSystemHealth",
  ],
  contexts: [
    "contexts",
    "hooks",
    "engine",
    "lib",
    "constants",
    "types",
    "utils",
    "supabase",
    "supabase-hooks",
  ],
  hooks: [
    "hooks",
    "contexts",
    "routing",
    "supabase",
    "supabase-hooks",
    "engine",
    "lib",
    "constants",
    "types",
    "utils",
    "data",
  ],
  routing: ["routing", "lib", "constants", "types"],
  supabase: [
    "supabase",
    "supabase-hooks",
    "engine",
    "lib",
    "constants",
    "types",
    "utils",
    "data",
  ],
  "supabase-hooks": [
    "supabase",
    "supabase-hooks",
    "engine",
    "lib",
    "constants",
    "types",
    "utils",
    "data",
  ],
  engine: ["engine", "constants", "types", "utils"],
  lib: ["lib", "engine", "constants", "types", "utils"],
  constants: ["constants"],
  types: ["types", "constants"],
  utils: ["utils", "constants", "types"],
  data: ["data", "constants", "types"],
  designSystemHealth: ["designSystemHealth", "constants", "types"],
};

const allowedSets = Object.fromEntries(
  Object.entries(allowedImports).map(([area, targets]) => [area, new Set(targets)]),
);

export function repoRelative(absolutePath) {
  return path.relative(repositoryRoot, absolutePath).split(path.sep).join("/");
}

export function isBoundaryExempt(repoPath) {
  const norm = repoPath.split(path.sep).join("/");
  if (!norm.startsWith("src/")) return true;
  if (norm.startsWith("src/test/")) return true;
  if (norm.startsWith("src/security/")) return true;
  return /\.(test|spec)\.[jt]sx?$/.test(norm);
}

export function areaOf(repoPath) {
  const norm = repoPath.split(path.sep).join("/");
  const extension = path.extname(norm).toLowerCase();
  if (ASSET_EXTENSIONS.has(extension)) return "asset";
  if (!norm.startsWith("src/") && norm !== "src") return "outside";
  const rest = norm.slice(4);
  if (!rest || !rest.includes("/")) return "shell";
  const [top, second] = rest.split("/");
  if (top === "supabase" && (second === "hooks" || rest.startsWith("supabase/hooks/"))) {
    return "supabase-hooks";
  }
  return top;
}

export function isAllowed(fromArea, toArea) {
  if (toArea === "asset") return true;
  const allowed = allowedSets[fromArea];
  if (!allowed) return false;
  return allowed.has(toArea);
}

function looksLikeFile(candidate) {
  return existsSync(candidate) && statSync(candidate).isFile();
}

function indexFile(directory) {
  for (const extension of CODE_EXTENSIONS) {
    const candidate = path.join(directory, `index${extension}`);
    if (looksLikeFile(candidate)) return candidate;
  }
  return null;
}

/**
 * Resolve a relative specifier the way the app does: exact file, then
 * extensionless TypeScript/JavaScript, then a directory index. A `.js`
 * specifier whose file is actually `.ts` still resolves, so the boundary
 * check sees the same target as the bundler.
 */
export function resolveRelativeSpecifier(fromAbsolute, specifier) {
  if (typeof specifier !== "string" || !specifier.startsWith(".")) return null;
  const base = path.resolve(path.dirname(fromAbsolute), specifier);
  // `database.types` is a basename, not a `.types` file. Only treat a suffix
  // as an extension when it is one the app actually imports.
  const statedExtension = KNOWN_EXTENSIONS.has(path.extname(specifier).toLowerCase())
    ? path.extname(base).toLowerCase()
    : "";

  if (statedExtension) {
    if (looksLikeFile(base)) return base;
    if (statedExtension === ".js" || statedExtension === ".jsx") {
      const swapped = base.slice(0, -statedExtension.length);
      for (const extension of [".ts", ".tsx"]) {
        if (looksLikeFile(swapped + extension)) return swapped + extension;
      }
    }
    return null;
  }

  for (const extension of CODE_EXTENSIONS) {
    if (looksLikeFile(base + extension)) return base + extension;
  }
  if (existsSync(base) && statSync(base).isDirectory()) return indexFile(base);
  return null;
}

/**
 * @returns {null | { unresolved: true, specifier: string } | { unresolved: false, from: string, to: string, target: string, allowed: boolean, specifier: string }}
 */
export function classifySpecifier(fromAbsolute, specifier) {
  if (typeof specifier !== "string" || !specifier.startsWith(".")) return null;
  const resolved = resolveRelativeSpecifier(fromAbsolute, specifier);
  if (!resolved) return { unresolved: true, specifier };
  const from = areaOf(repoRelative(fromAbsolute));
  const target = repoRelative(resolved);
  const to = areaOf(target);
  return {
    unresolved: false,
    from,
    to,
    target,
    specifier,
    allowed: isAllowed(from, to),
  };
}
