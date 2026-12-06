#!/usr/bin/env node
// Structural validation for supabase/migrations/*.sql.
//
// Catches the failure modes that have actually bitten us:
//   - filename doesn't match the Supabase CLI pattern (the CLI silently
//     skips files it can't parse, which means a migration "ran" in CI
//     and then never landed in prod)
//   - two migrations with the same timestamp (one quietly overwrites
//     the other in the local stack)
//   - file empty / no SQL statements
//   - a migration this branch ADDS sorts before the newest migration on the
//     base branch (timestamps must be monotonic over time — a backdated
//     migration breaks the apply order). Compared against MIGRATIONS_BASE_REF
//     (CI fetches main into it), else origin/main when it exists; skipped with
//     a note when neither is available. A deliberate exception must be listed,
//     with reason and evidence, in supabase/migration-ledger-exceptions.json.
//     Before December 2026 this line was promised here but never checked.
//   - two migrations with the same name after the timestamp. The
//     applied/drift checks match on that name, so a shared one would let a
//     single applied ledger row vouch for a migration that never ran.
//
// The filename pattern and the name derivation live in migration-name.mjs
// (`npm run migration:name`), so this gate and the name you pass to
// apply_migration are one definition.
//
// Doesn't check semantics. For that, run them against a real Supabase
// instance.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import {
  MIGRATION_FILENAME_RE,
  addedOutOfOrder,
  duplicateMigrationNames,
} from "./migration-name.mjs";

// Read only the outOfOrder list. This file must run with nothing but
// migration-name.mjs beside it (scripts/release/preflight.mjs copies exactly
// those two), so the full manifest validator in migration-ledger.mjs is not
// imported; an absent manifest means no exceptions.
const EXCEPTIONS = "supabase/migration-ledger-exceptions.json";
function readOutOfOrderExceptions() {
  let raw;
  try {
    raw = JSON.parse(readFileSync(EXCEPTIONS, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw new Error(`cannot read: ${err.message}`);
  }
  const list = raw?.outOfOrder ?? [];
  if (raw?.version !== 1 || !Array.isArray(list)) throw new Error("expected version 1 with an outOfOrder array");
  for (const entry of list) {
    for (const key of ["file", "after", "reason", "evidence"]) {
      if (typeof entry?.[key] !== "string" || !entry[key].trim()) {
        throw new Error(`every outOfOrder entry needs a non-empty ${key}`);
      }
    }
  }
  return list;
}

const DIR = "supabase/migrations";

const errors = [];

let entries;
try {
  entries = readdirSync(DIR).sort();
} catch (err) {
  console.error(`Cannot read ${DIR}: ${err.message}`);
  process.exit(2);
}

const seenTimestamps = new Map();

for (const name of entries) {
  if (name.startsWith(".")) continue;
  const full = join(DIR, name);

  if (!name.endsWith(".sql")) {
    errors.push(`${name}: not a .sql file`);
    continue;
  }

  const match = MIGRATION_FILENAME_RE.exec(name);
  if (!match) {
    errors.push(
      `${name}: filename must match <14-digit-timestamp>_<snake_case>.sql`,
    );
    continue;
  }

  const [, ts] = match;

  if (seenTimestamps.has(ts)) {
    errors.push(
      `${name}: duplicate timestamp ${ts} (also used by ${seenTimestamps.get(ts)})`,
    );
  } else {
    seenTimestamps.set(ts, name);
  }

  let body;
  try {
    body = readFileSync(full, "utf8");
  } catch (err) {
    errors.push(`${name}: cannot read (${err.message})`);
    continue;
  }

  if (statSync(full).size === 0) {
    errors.push(`${name}: empty file`);
    continue;
  }

  const stripped = body
    .replace(/--[^\n]*/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .trim();
  if (!stripped) {
    errors.push(`${name}: contains only comments / whitespace`);
  }
}

for (const { name: shared, files } of duplicateMigrationNames(
  entries.filter((e) => !e.startsWith(".") && e.endsWith(".sql")),
)) {
  errors.push(
    `${files.join(", ")}: share the name "${shared}" — the applied/drift checks ` +
      "match on name, so one applied row would vouch for both",
  );
}

// Out-of-order additions relative to the base branch.
let outOfOrderExceptions;
try {
  outOfOrderExceptions = readOutOfOrderExceptions();
} catch (err) {
  errors.push(`${EXCEPTIONS}: ${err.message}`);
}
if (outOfOrderExceptions) {
  const migrationFiles = entries.filter((e) => !e.startsWith(".") && e.endsWith(".sql"));
  for (const entry of outOfOrderExceptions) {
    if (!migrationFiles.includes(entry.file)) {
      errors.push(`${EXCEPTIONS}: outOfOrder names ${entry.file}, which is not committed`);
    }
  }
  const explicitBase = process.env.MIGRATIONS_BASE_REF;
  const candidates = explicitBase ? [explicitBase] : ["origin/main"];
  let baseRef = null;
  for (const ref of candidates) {
    const probe = spawnSync("git", ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], { encoding: "utf8" });
    if (probe.status === 0) {
      baseRef = ref;
      break;
    }
  }
  if (!baseRef) {
    if (explicitBase) errors.push(`MIGRATIONS_BASE_REF=${explicitBase} is not a commit; cannot check migration order`);
    else console.log("Note: no origin/main or MIGRATIONS_BASE_REF, so the out-of-order check was skipped.");
  } else {
    const listing = spawnSync("git", ["ls-tree", "--name-only", `${baseRef}:${DIR}`], { encoding: "utf8" });
    if (listing.status !== 0) {
      errors.push(`cannot list ${DIR} at ${baseRef}: ${listing.stderr.trim()}`);
    } else {
      const baseFiles = listing.stdout.split("\n").filter((f) => MIGRATION_FILENAME_RE.test(f));
      for (const { file, newestBase } of addedOutOfOrder(migrationFiles, baseFiles, outOfOrderExceptions.map((e) => e.file))) {
        errors.push(
          `${file}: added out of order — it sorts before ${newestBase}, already on ${baseRef}. ` +
            "Give it a later timestamp, or, if it is already recorded in an environment and cannot be renamed, " +
            "list it under outOfOrder in supabase/migration-ledger-exceptions.json with reason and evidence",
        );
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`Migration validation failed (${errors.length} issue(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Migration validation OK (${entries.length} files).`);
