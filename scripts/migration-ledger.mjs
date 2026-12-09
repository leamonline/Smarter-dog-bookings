#!/usr/bin/env node
// Compare the committed migrations with the staging and production ledgers.
//
// WHY THIS EXISTS
//
// check-migrations-applied.yml asks "is each migration this pull request
// adds applied on production?" and check-migrations-drift.yml asks "is every
// committed migration applied on production?". Neither looks at staging, so
// in December 2026 the two environments drifted apart unnoticed: production
// had 20261128120000 and 20261130210000, staging did not, and staging had
// pull request #1384's 20261201160000, which production did not. Staging was
// then no rehearsal of production at all.
//
// This tool reads ledger exports (it never connects to a database) and
// reports, for every committed migration and every ledger row:
//
//   gap               an environment lacks a migration although a LATER one
//                     is applied there: its history is out of order
//   pending           an environment lacks only the newest migrations (the
//                     ordinary state of an unreleased tail)
//   orphan            a ledger row matches no committed file
//   content_mismatch  the SQL a ledger recorded differs from the file. A
//                     warning unless --strict-content: only the hosted apply
//                     workflows record the whole file as the last statement;
//                     rows written by the CLI or the MCP record split
//                     statements, so older rows differ without being wrong.
//                     Release candidates always need an exact match.
//   divergence        a migration is applied in one environment only; an
//                     error when production is ahead of staging
//   env_content_divergence  both recorded SQL for it and they differ
//                     (a warning unless --strict-content, for the same reason)
//   candidate         a release candidate is not on staging with the exact
//                     committed SQL (it was never rehearsed as committed)
//   manifest          supabase/migration-ledger-exceptions.json names a file
//                     that is not committed (it has gone stale)
//
// Matching is the applied/drift checks' rule: a row matches a file when the
// row's name is the file's name after the timestamp or its full basename. A
// row sharing only the VERSION under another name is reported, never trusted
// (scripts/apply-hosted-migrations.sh refuses it too).
//
// Known historical exceptions are not hard-coded here: they live in
// supabase/migration-ledger-exceptions.json, an explicitly maintained
// manifest, each entry with a reason and its evidence.
//
// HOW TO GET A LEDGER EXPORT (read-only; an authorised human does this)
//
//   select version, name, statements[array_upper(statements, 1)] as recorded_sql
//     from supabase_migrations.schema_migrations order by version;
//
// saved as JSON (a bare array, or the Management API's {"result": [...]}).
// See docs/runbooks/migration-ledger-reconciliation.md.
//
// Usage:
//   node scripts/migration-ledger.mjs --staging staging.json --production production.json
//       [--candidate 20261205120000_x.sql,...] [--strict-content] [--json]
// Exit status: 0 no errors, 1 errors found, 2 bad input.

import { readFileSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { MIGRATION_FILENAME_RE, addedOutOfOrder } from "./migration-name.mjs";

export { addedOutOfOrder };

export const ENVIRONMENTS = ["staging", "production"];
export const EXCEPTIONS_PATH = "supabase/migration-ledger-exceptions.json";

const trimEnd = (s) => s.replace(/\s+$/, "");

function parseFile(file) {
  const m = MIGRATION_FILENAME_RE.exec(file);
  if (!m) throw new Error(`not a migration filename: ${file}`);
  return { file, base: file.slice(0, -4), version: m[1], name: m[2] };
}

/** Normalise a ledger export (bare array or {result: [...]}) to rows. */
export function normaliseLedger(raw, label = "ledger") {
  const rows = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && Array.isArray(raw.result)
      ? raw.result
      : null;
  if (!rows) throw new Error(`${label}: expected an array of rows or {"result": [...]}`);
  return rows.map((row, i) => {
    if (!row || typeof row !== "object" || typeof row.version !== "string" || !/^\d{14}$/.test(row.version)) {
      throw new Error(`${label}: row ${i} has no 14-digit string version`);
    }
    let recorded = null;
    if (typeof row.recorded_sql === "string") recorded = row.recorded_sql;
    else if (Array.isArray(row.statements) && row.statements.length) {
      const last = row.statements[row.statements.length - 1];
      if (typeof last === "string") recorded = last;
    }
    return { version: row.version, name: typeof row.name === "string" ? row.name : null, recorded };
  });
}

/** Validate the exceptions manifest; returns it with defaults filled in. */
export function validateExceptions(raw) {
  const empty = { version: 1, repoOnly: {}, ledgerOnly: {}, outOfOrder: [] };
  if (raw == null) return empty;
  if (typeof raw !== "object" || raw.version !== 1) throw new Error("exceptions: expected version 1");
  const allowed = new Set(["version", "description", "repoOnly", "ledgerOnly", "outOfOrder"]);
  for (const key of Object.keys(raw)) if (!allowed.has(key)) throw new Error(`exceptions: unknown key ${key}`);
  const need = (entry, keys, where) => {
    for (const k of keys) {
      if (typeof entry?.[k] !== "string" || !entry[k].trim()) throw new Error(`exceptions: ${where} entry needs a non-empty ${k}`);
    }
  };
  for (const section of ["repoOnly", "ledgerOnly"]) {
    const value = raw[section] ?? {};
    for (const env of Object.keys(value)) {
      if (!ENVIRONMENTS.includes(env)) throw new Error(`exceptions: ${section}.${env} is not an environment`);
      if (!Array.isArray(value[env])) throw new Error(`exceptions: ${section}.${env} must be an array`);
      for (const e of value[env]) need(e, [section === "repoOnly" ? "file" : "name", "reason", "evidence"], `${section}.${env}`);
    }
  }
  if (!Array.isArray(raw.outOfOrder ?? [])) throw new Error("exceptions: outOfOrder must be an array");
  for (const e of raw.outOfOrder ?? []) need(e, ["file", "after", "reason", "evidence"], "outOfOrder");
  return { ...empty, ...raw, repoOnly: raw.repoOnly ?? {}, ledgerOnly: raw.ledgerOnly ?? {}, outOfOrder: raw.outOfOrder ?? [] };
}

/**
 * Compare committed files with the ledgers.
 * @param {object} input
 * @param {{file: string, sql?: string}[]} input.files committed migrations
 * @param {{staging?: object[], production?: object[]}} input.ledgers normalised rows
 * @param {object} [input.exceptions] validated manifest
 * @param {string[]} [input.candidate] basenames proposed for production
 * @param {boolean} [input.strictContent] make recorded-SQL differences errors
 */
export function compareLedgers({ files, ledgers, exceptions, candidate = [], strictContent = false }) {
  const ex = validateExceptions(exceptions ?? null);
  const parsed = files.map((f) => ({ ...parseFile(f.file), sql: f.sql ?? null })).sort((a, b) => a.file.localeCompare(b.file));
  const byFile = new Map(parsed.map((p) => [p.file, p]));
  const findings = [];
  const add = (severity, kind, message, extra = {}) => findings.push({ severity, kind, message, ...extra });
  const outOfOrder = new Set(ex.outOfOrder.map((e) => e.file));

  // Manifest entries must name committed files.
  for (const env of ENVIRONMENTS) {
    for (const e of ex.repoOnly[env] ?? []) {
      if (!byFile.has(e.file)) add("error", "manifest", `exceptions repoOnly.${env} names ${e.file}, which is not committed`);
    }
  }
  for (const e of ex.outOfOrder) {
    if (!byFile.has(e.file)) add("error", "manifest", `exceptions outOfOrder names ${e.file}, which is not committed`);
  }

  const envs = ENVIRONMENTS.filter((env) => Array.isArray(ledgers?.[env]));
  const status = new Map(parsed.map((p) => [p.file, {}]));

  for (const env of envs) {
    const rows = ledgers[env];
    const repoOnly = new Set((ex.repoOnly[env] ?? []).map((e) => e.file));
    const ledgerOnly = new Set((ex.ledgerOnly[env] ?? []).map((e) => e.name));
    const claimed = new Set();
    const applied = [];

    for (const p of parsed) {
      const matches = rows.filter((r) => r.name === p.name || r.name === p.base);
      matches.forEach((r) => claimed.add(r));
      const versionOnly = rows.filter((r) => r.version === p.version && !matches.includes(r));
      for (const r of versionOnly) {
        add("warning", "version_reused", `${env}: ledger row ${r.version} "${r.name}" shares ${p.file}'s version under another name; it is not taken as this migration`, { env, file: p.file });
      }
      if (matches.length > 1) {
        add("error", "duplicate_ledger_row", `${env}: ${matches.length} ledger rows match ${p.file}`, { env, file: p.file });
      }
      if (matches.length === 0) {
        status.get(p.file)[env] = repoOnly.has(p.file) ? "excepted" : "absent";
        continue;
      }
      applied.push(p);
      const recorded = matches.map((r) => r.recorded).filter((s) => s != null);
      let state = "applied (no SQL recorded)";
      if (recorded.length && p.sql != null) {
        if (recorded.some((s) => trimEnd(s) === trimEnd(p.sql))) state = "applied (SQL matches)";
        else {
          state = "applied (SQL DIFFERS)";
          add(strictContent ? "error" : "warning", "content_mismatch", `${env}: the SQL recorded for ${p.file} differs from the committed file`, { env, file: p.file });
        }
      }
      status.get(p.file)[env] = state;
      status.get(p.file)[`${env}Recorded`] = recorded.length ? recorded[recorded.length - 1] : null;
    }

    const latestApplied = applied.length ? applied[applied.length - 1].version : null;
    for (const p of parsed) {
      if (status.get(p.file)[env] !== "absent") continue;
      const laterApplied = applied.filter((a) => a.version > p.version);
      if (laterApplied.length && !outOfOrder.has(p.file)) {
        status.get(p.file)[env] = "GAP";
        add("error", "gap", `${env}: ${p.file} is not applied, but ${laterApplied.length} later migration(s) are (first: ${laterApplied[0].file}); this history is out of order`, { env, file: p.file });
      } else {
        status.get(p.file)[env] = laterApplied.length ? "pending (acknowledged out of order)" : "pending";
        add("warning", "pending", `${env}: ${p.file} is not applied yet${latestApplied ? "" : " (empty ledger)"}`, { env, file: p.file });
      }
    }

    for (const r of rows) {
      if (claimed.has(r)) continue;
      if (r.name && ledgerOnly.has(r.name)) continue;
      add("error", "orphan", `${env}: ledger row ${r.version} "${r.name ?? ""}" matches no committed migration file`, { env });
    }
  }

  if (envs.length === 2) {
    for (const p of parsed) {
      const s = status.get(p.file);
      const on = (env) => typeof s[env] === "string" && s[env].startsWith("applied");
      if (on("production") && !on("staging") && s.staging !== "excepted") {
        add("error", "divergence", `${p.file} is applied on production but not on staging: staging no longer rehearses production`, { file: p.file });
      } else if (on("staging") && !on("production") && s.production !== "excepted") {
        add("warning", "divergence", `${p.file} is applied on staging but not yet on production`, { file: p.file });
      }
      if (on("staging") && on("production") && s.stagingRecorded != null && s.productionRecorded != null
          && trimEnd(s.stagingRecorded) !== trimEnd(s.productionRecorded)) {
        add(strictContent ? "error" : "warning", "env_content_divergence", `${p.file}: staging and production recorded different SQL`, { file: p.file });
      }
    }
  }

  for (const c of candidate) {
    const p = byFile.get(c);
    if (!p) {
      add("error", "candidate", `candidate ${c} is not a committed migration`);
      continue;
    }
    const s = status.get(c)?.staging;
    if (!envs.includes("staging")) add("error", "candidate", `candidate ${c}: no staging ledger was supplied, so its rehearsal cannot be verified`);
    else if (s !== "applied (SQL matches)") {
      add("error", "candidate", `candidate ${c} is not verified on staging (staging: ${s ?? "unknown"}); rehearse the committed file on staging first`, { file: c });
    }
  }

  const matrix = parsed.map((p) => ({
    file: p.file,
    staging: status.get(p.file).staging ?? "not supplied",
    production: status.get(p.file).production ?? "not supplied",
  }));
  return { matrix, findings, errors: findings.filter((f) => f.severity === "error").length };
}

/** Committed migration basenames, in filename order. */
export function committedMigrations(dir = "supabase/migrations") {
  return readdirSync(dir).filter((f) => f.endsWith(".sql") && !f.startsWith(".")).sort();
}

export function readExceptions(path = EXCEPTIONS_PATH) {
  try {
    return validateExceptions(JSON.parse(readFileSync(path, "utf8")));
  } catch (err) {
    if (err.code === "ENOENT") return validateExceptions(null);
    throw err;
  }
}

function formatMarkdown({ matrix, findings }) {
  const lines = ["| Migration | Staging | Production |", "| --- | --- | --- |"];
  for (const row of matrix) lines.push(`| \`${row.file}\` | ${row.staging} | ${row.production} |`);
  lines.push("", `Findings: ${findings.filter((f) => f.severity === "error").length} error(s), ${findings.filter((f) => f.severity === "warning").length} warning(s)`);
  for (const f of findings) lines.push(`- ${f.severity === "error" ? "✗" : "!"} [${f.kind}] ${f.message}`);
  return lines.join("\n");
}

function main(argv) {
  const args = { candidate: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") args.json = true;
    else if (a === "--strict-content") args.strictContent = true;
    else if (a === "--staging" || a === "--production" || a === "--exceptions" || a === "--dir") args[a.slice(2)] = argv[++i];
    else if (a === "--candidate") args.candidate = (argv[++i] ?? "").split(",").map((s) => basename(s.trim())).filter(Boolean);
    else throw new Error(`unknown argument ${a}`);
  }
  const dir = args.dir ?? "supabase/migrations";
  const files = committedMigrations(dir).map((file) => ({ file, sql: readFileSync(join(dir, file), "utf8") }));
  const ledgers = {};
  for (const env of ENVIRONMENTS) {
    if (args[env]) ledgers[env] = normaliseLedger(JSON.parse(readFileSync(args[env], "utf8")), env);
  }
  if (!Object.keys(ledgers).length) throw new Error("supply --staging and/or --production ledger exports");
  const result = compareLedgers({ files, ledgers, exceptions: readExceptions(args.exceptions), candidate: args.candidate, strictContent: Boolean(args.strictContent) });
  console.log(args.json ? JSON.stringify(result, null, 2) : formatMarkdown(result));
  return result.errors ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (err) {
    console.error(`migration-ledger: ${err.message}`);
    process.exit(2);
  }
}
