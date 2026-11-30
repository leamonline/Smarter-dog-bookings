#!/usr/bin/env node
// Formats exact, validated, copy-pasteable `gh workflow run` commands and a
// Markdown dispatch summary for staging and production under ADR 006.

import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PRODUCTION, STAGING } from "./manifest.mjs";
import { MIGRATION_FILENAME_RE } from "../migration-name.mjs";

export const STAGING_WORKFLOW = "staging-apply-migrations.yml";
export const PRODUCTION_WORKFLOW = "production-apply-migrations.yml";
export const POSTCONDITION_PLACEHOLDER = "<ONE_READONLY_ANON_SELECT_RETURNING_TRUE>";

const COMMIT_SHA_RE = /^[a-f0-9]{40}$/;

/**
 * Normalises a list (or delimited string) of migration paths/filenames:
 * strips `supabase/migrations/`, validates against `MIGRATION_FILENAME_RE`,
 * deduplicates, and returns chronologically sorted basenames.
 */
export function normaliseMigrationList(input) {
  if (input == null) return [];

  const rawItems = Array.isArray(input)
    ? input.flatMap((entry) =>
        typeof entry === "string" ? entry.split(/[\s,]+/) : [String(entry ?? "")],
      )
    : typeof input === "string"
      ? input.split(/[\s,]+/)
      : (() => {
          throw new Error("Expected a string or array of migration filenames");
        })();

  const seen = new Set();
  for (const raw of rawItems) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const stripped = trimmed.replace(/^supabase\/migrations\//, "");
    if (!MIGRATION_FILENAME_RE.test(stripped)) {
      throw new Error(
        `Invalid migration filename '${trimmed}' — expected <14-digit-timestamp>_<snake_case>.sql`,
      );
    }
    seen.add(stripped);
  }

  return [...seen].sort();
}

function formatGhCommand(lines) {
  return lines
    .map((line, index) => (index < lines.length - 1 ? `${line} \\` : line))
    .join("\n");
}

/**
 * Builds the validated staging and production dispatch plan for `ref`.
 */
export function buildDispatchPlan({ ref, pending = [], reapply = [] }) {
  if (typeof ref !== "string" || !COMMIT_SHA_RE.test(ref)) {
    throw new Error(
      `Expected a full 40-character lowercase commit SHA for ref (got '${ref ?? ""}')`,
    );
  }

  const normalisedPending = normaliseMigrationList(pending);
  const normalisedReapply = normaliseMigrationList(reapply);
  const migrations = [...new Set([...normalisedPending, ...normalisedReapply])].sort();

  if (migrations.length === 0) {
    throw new Error("At least one pending or reapply migration filename is required");
  }

  const migrationsArg = migrations.join(" ");
  const reapplyArg = normalisedReapply.join(" ");

  const stagingLines = [
    `gh workflow run ${STAGING_WORKFLOW} --ref main`,
    `  -f confirm_staging_ref=${STAGING}`,
    `  -f ref=${ref}`,
    `  -f migrations='${migrationsArg}'`,
  ];
  if (normalisedReapply.length > 0) {
    stagingLines.push(`  -f reapply='${reapplyArg}'`);
  }

  const productionLines = [
    `gh workflow run ${PRODUCTION_WORKFLOW} --ref main`,
    `  -f confirm_production_ref=${PRODUCTION}`,
    `  -f ref=${ref}`,
    `  -f migrations='${migrationsArg}'`,
    `  -f postcondition='${POSTCONDITION_PLACEHOLDER}'`,
  ];
  if (normalisedReapply.length > 0) {
    productionLines.push(`  -f reapply='${reapplyArg}'`);
  }

  return {
    ref,
    migrations,
    pending: normalisedPending,
    reapply: normalisedReapply,
    stagingCommand: formatGhCommand(stagingLines),
    productionCommand: formatGhCommand(productionLines),
  };
}

/**
 * Formats the dispatch plan as plain terminal text.
 */
export function formatDispatchText(plan) {
  const lines = [
    "Migration dispatch commands (ADR 006):",
    `  ref:        ${plan.ref}`,
    `  migrations: ${plan.migrations.join(" ")}`,
  ];
  if (plan.reapply.length > 0) {
    lines.push(`  reapply:    ${plan.reapply.join(" ")}`);
  }
  lines.push(
    "",
    "Order: 1. Run staging first -> 2. Run production (replace postcondition with a real read-only anon SELECT against pg_catalog) -> 3. Re-run migrations-applied.",
    "",
    "1) Staging:",
    plan.stagingCommand,
    "",
    "2) Production:",
    plan.productionCommand,
  );
  return lines.join("\n");
}

/**
 * Formats the dispatch plan as a Markdown section for GitHub step summaries.
 */
export function formatDispatchMarkdown(plan) {
  const rows = [
    `| \`confirm_staging_ref\` | \`${STAGING}\` |`,
    `| \`confirm_production_ref\` | \`${PRODUCTION}\` |`,
    `| \`ref\` | \`${plan.ref}\` |`,
    `| \`migrations\` | \`${plan.migrations.join(" ")}\` |`,
  ];
  if (plan.reapply.length > 0) {
    rows.push(`| \`reapply\` | \`${plan.reapply.join(" ")}\` |`);
  }

  return [
    "### Migration dispatch commands (ADR 006)",
    "",
    "| Input | Value |",
    "|---|---|",
    ...rows,
    "",
    "Apply to **staging** first, then **production**, then re-run `migrations-applied`.",
    `Replace \`${POSTCONDITION_PLACEHOLDER}\` with a single read-only \`anon\` \`SELECT\` (no semicolons) querying \`pg_catalog\` that returns \`true\` after the apply.`,
    "",
    "#### 1. Staging",
    "```bash",
    plan.stagingCommand,
    "```",
    "",
    "#### 2. Production",
    "```bash",
    plan.productionCommand,
    "```",
  ].join("\n");
}

function parseArgs(argv) {
  const opts = {
    ref: undefined,
    pending: undefined,
    reapply: undefined,
    base: "origin/main",
    markdown: false,
    summaryFile: undefined,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--markdown") {
      opts.markdown = true;
    } else if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else if (arg === "--ref" || arg === "--pending" || arg === "--reapply" || arg === "--base" || arg === "--summary-file") {
      if (i + 1 >= argv.length) {
        throw new Error(`Missing value for ${arg}`);
      }
      const value = argv[i + 1];
      i += 1;
      if (arg === "--ref") opts.ref = value;
      else if (arg === "--pending") opts.pending = value;
      else if (arg === "--reapply") opts.reapply = value;
      else if (arg === "--base") opts.base = value;
      else if (arg === "--summary-file") opts.summaryFile = value;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return opts;
}

function detectLocalAddedMigrations(base) {
  const ref = execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const diff = execFileSync(
    "git",
    [
      "diff",
      "--diff-filter=A",
      "--name-only",
      "--no-renames",
      `${base}...HEAD`,
      "--",
      "supabase/migrations",
    ],
    { encoding: "utf8" },
  );
  const added = diff
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.endsWith(".sql"));

  return { ref, added };
}

function runCli(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    console.error(err.message);
    return 2;
  }

  if (opts.help) {
    console.log(
      "Usage: node scripts/release/format-migration-dispatch.mjs [--ref <sha>] [--pending <list>] [--reapply <list>] [--base <git-ref>] [--markdown] [--summary-file <path>]",
    );
    return 0;
  }

  let ref = opts.ref;
  let pending = opts.pending;
  const reapply = opts.reapply;

  const explicitMode =
    ref !== undefined || pending !== undefined || reapply !== undefined;

  if (!explicitMode) {
    const detected = detectLocalAddedMigrations(opts.base);
    if (detected.added.length === 0) {
      console.log(`No added migrations compared to ${opts.base}.`);
      return 0;
    }
    ref = detected.ref;
    pending = detected.added;
  }

  let plan;
  try {
    plan = buildDispatchPlan({
      ref: ref ?? "",
      pending: pending ?? [],
      reapply: reapply ?? [],
    });
  } catch (err) {
    console.error(err.message);
    return 1;
  }

  if (opts.summaryFile && opts.summaryFile.trim() !== "") {
    appendFileSync(opts.summaryFile, `${formatDispatchMarkdown(plan)}\n`, "utf8");
  }

  const output = opts.markdown
    ? formatDispatchMarkdown(plan)
    : formatDispatchText(plan);
  console.log(output);
  return 0;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  process.exitCode = runCli(process.argv.slice(2));
}
