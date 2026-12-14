#!/usr/bin/env node
// Compares a generated Supabase TypeScript types file against the committed
// `src/supabase/database.types.ts`, normalising the `__InternalSupabase` block
// (which `supabase gen types --local` omits, while the client's typing relies
// on it). Supports `--write` to sync the committed file while preserving its
// `__InternalSupabase` header.

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const DEFAULT_COMMITTED_TYPES_PATH = "src/supabase/database.types.ts";

export const INTERNAL_SUPABASE_BLOCK_RE =
  /^(export type Database = \{\n)((?: {2}\/\/[^\n]*\n)* {2}__InternalSupabase: \{\n(?: {4}[^\n]*\n)+ {2}\}\n)/m;

function normaliseLineEndings(source) {
  return String(source ?? "").replace(/\r\n/g, "\n");
}

/**
 * Validates that a types source is non-empty and declares `export type Database = {`.
 * Returns the source with `\r\n` normalised to `\n`.
 */
export function assertValidGeneratedTypes(source, label = "generated types") {
  const normalised = normaliseLineEndings(source);
  if (!normalised.trim() || !/^export type Database = \{$/m.test(normalised)) {
    throw new Error(
      `${label} is empty or does not contain \`export type Database = {\``,
    );
  }
  return normalised;
}

/**
 * Extracts the `__InternalSupabase` header block (plus any leading `  //` comments)
 * from a committed `Database` type declaration, or `""` when absent.
 */
export function extractInternalSupabaseHeader(source) {
  const normalised = normaliseLineEndings(source);
  const match = INTERNAL_SUPABASE_BLOCK_RE.exec(normalised);
  return match ? match[2] : "";
}

/**
 * Normalises a Supabase database types file for comparison by unifying line
 * endings, stripping the `__InternalSupabase` header block, and ensuring a
 * single trailing newline.
 */
export function normaliseDatabaseTypes(source) {
  const normalised = normaliseLineEndings(source).replace(
    INTERNAL_SUPABASE_BLOCK_RE,
    "$1",
  );
  return `${normalised.trimEnd()}\n`;
}

/**
 * Merges freshly generated types with the committed file, preserving the
 * committed `__InternalSupabase` header if the generated file omitted it.
 */
export function mergeDatabaseTypes(committed, generated) {
  const validGenerated = assertValidGeneratedTypes(generated, "generated types");
  const committedNormalised = normaliseLineEndings(committed);

  if (INTERNAL_SUPABASE_BLOCK_RE.test(validGenerated)) {
    return `${validGenerated.trimEnd()}\n`;
  }

  const header = extractInternalSupabaseHeader(committedNormalised);
  if (!header) {
    return `${validGenerated.trimEnd()}\n`;
  }

  const merged = validGenerated.replace(
    /^(export type Database = \{\n)/m,
    `$1${header}`,
  );
  return `${merged.trimEnd()}\n`;
}

/**
 * Compares committed and generated database types after header normalisation.
 */
export function compareDatabaseTypes(committed, generated) {
  const validCommitted = assertValidGeneratedTypes(committed, "committed types");
  const validGenerated = assertValidGeneratedTypes(generated, "generated types");

  const normCommitted = normaliseDatabaseTypes(validCommitted);
  const normGenerated = normaliseDatabaseTypes(validGenerated);

  const committedArr = normCommitted.split("\n");
  const generatedArr = normGenerated.split("\n");
  // Drop trailing empty element from final newline when reporting line counts.
  const committedLines = committedArr.length - 1;
  const generatedLines = generatedArr.length - 1;

  if (normCommitted === normGenerated) {
    return {
      equal: true,
      committedLines,
      generatedLines,
    };
  }

  const maxLines = Math.max(committedArr.length, generatedArr.length);
  let firstDiffLine = maxLines;
  let committedLine = "";
  let generatedLine = "";

  for (let i = 0; i < maxLines; i += 1) {
    if (committedArr[i] !== generatedArr[i]) {
      firstDiffLine = i + 1;
      committedLine = committedArr[i] ?? "<EOF>";
      generatedLine = generatedArr[i] ?? "<EOF>";
      break;
    }
  }

  return {
    equal: false,
    firstDiffLine,
    committedLine,
    generatedLine,
    committedLines,
    generatedLines,
  };
}

function printUsage() {
  console.error(
    "Usage:\n" +
      "  node scripts/check-database-types.mjs [--write] <generated-types-path> [committed-types-path]",
  );
}

function runCli(argv) {
  let writeMode = false;
  const positionals = [];

  for (const arg of argv) {
    if (arg === "--write") {
      writeMode = true;
    } else if (arg === "-h" || arg === "--help") {
      printUsage();
      return 0;
    } else if (arg.startsWith("-")) {
      console.error(`Unknown option: ${arg}`);
      printUsage();
      return 2;
    } else {
      positionals.push(arg);
    }
  }

  if (positionals.length < 1 || positionals.length > 2) {
    printUsage();
    return 2;
  }

  const generatedPath = positionals[0];
  const committedPath = positionals[1] ?? DEFAULT_COMMITTED_TYPES_PATH;

  let generatedRaw;
  try {
    generatedRaw = readFileSync(generatedPath, "utf8");
  } catch (err) {
    console.error(`Failed to read generated types at ${generatedPath}: ${err.message}`);
    return 1;
  }

  let committedRaw = "";
  try {
    committedRaw = readFileSync(committedPath, "utf8");
  } catch (err) {
    if (!writeMode || err.code !== "ENOENT") {
      console.error(`Failed to read committed types at ${committedPath}: ${err.message}`);
      return 1;
    }
  }

  if (writeMode) {
    let merged;
    try {
      merged = mergeDatabaseTypes(committedRaw, generatedRaw);
      const verification = compareDatabaseTypes(merged, generatedRaw);
      if (!verification.equal) {
        console.error("Merged database types failed verification against generated types.");
        return 1;
      }
    } catch (err) {
      console.error(`Invalid types input: ${err.message}`);
      return 1;
    }

    writeFileSync(committedPath, merged, "utf8");
    console.log(`Updated ${committedPath} from ${generatedPath} (preserved __InternalSupabase header if present).`);
    return 0;
  }

  let result;
  try {
    result = compareDatabaseTypes(committedRaw, generatedRaw);
  } catch (err) {
    console.error(`Invalid types input: ${err.message}`);
    return 1;
  }

  if (result.equal) {
    console.log(
      `Database types match ${committedPath} (${result.committedLines} lines after header normalisation).`,
    );
    return 0;
  }

  console.error(
    `Database types drift detected between ${committedPath} (${result.committedLines} lines) and ${generatedPath} (${result.generatedLines} lines).`,
  );
  if (process.env.GITHUB_ACTIONS === "true") {
    // Show schema changes even when the generated artifact is inaccessible.
    spawnSync("git", ["diff", "--no-index", "--no-color", "--", committedPath, generatedPath], { stdio: "inherit" });
  }
  console.error(`First difference at normalised line ${result.firstDiffLine}:`);
  console.error(`  committed: ${result.committedLine}`);
  console.error(`  generated: ${result.generatedLine}`);
  console.error(
    "\nTo fix: download the `migrated-database-types` artifact from the DB Tests CI run (or run `supabase gen types typescript --local --schema public > migrated-database.types.ts`) and run:\n" +
      "  npm run check:db-types -- --write <path-to-migrated-database.types.ts>",
  );
  return 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = runCli(process.argv.slice(2));
}
