// scripts/migration-ledger.mjs and the out-of-order gate in check-migrations.mjs.
//
// WHY THIS EXISTS
//
// In December 2026 staging and production drifted apart: production carried
// two migrations staging lacked, and staging carried an unreleased pull
// request's migration production lacked. No check compared the two ledgers.
// These tests pin the comparator on synthetic ledgers (never on a real
// environment's values) and pin the committed exceptions manifest to files
// that exist.
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  addedOutOfOrder,
  committedMigrations,
  compareLedgers,
  normaliseLedger,
  readExceptions,
  validateExceptions,
} from "../../scripts/migration-ledger.mjs";

const root = process.cwd();

const A = "20260101000000_alpha.sql";
const B = "20260102000000_bravo.sql";
const C = "20260103000000_charlie.sql";
const D = "20260104000000_delta.sql";
const sql = (f: string) => `-- ${f}\nselect 1;\n`;
const files = [A, B, C, D].map((file) => ({ file, sql: sql(file) }));
const row = (file: string, recorded: string | null = sql(file)) => ({
  version: file.slice(0, 14),
  name: file.slice(15, -4),
  recorded_sql: recorded,
});
const kinds = (r: { findings: { kind: string; severity: string }[] }, severity = "error") =>
  r.findings.filter((f) => f.severity === severity).map((f) => f.kind);

describe("compareLedgers", () => {
  it("is clean when both ledgers hold every file with the committed SQL", () => {
    const ledger = normaliseLedger([A, B, C, D].map((f) => row(f)));
    const r = compareLedgers({ files, ledgers: { staging: ledger, production: ledger } });
    expect(r.errors).toBe(0);
    expect(r.matrix.every((m: { staging: string }) => m.staging === "applied (SQL matches)")).toBe(true);
  });

  it("reports the December 2026 shape: production ahead of staging, staging with a gap", () => {
    // Production: A B C. Staging: A D (has a later file, lacks B and C).
    const r = compareLedgers({
      files,
      ledgers: {
        production: normaliseLedger([row(A), row(B), row(C)]),
        staging: normaliseLedger([row(A), row(D)]),
      },
    });
    const errs = r.findings.filter((f: { severity: string }) => f.severity === "error");
    expect(errs.filter((f: { kind: string; env?: string }) => f.kind === "gap" && f.env === "staging").map((f: { file: string }) => f.file)).toEqual([B, C]);
    expect(errs.filter((f: { kind: string }) => f.kind === "divergence").map((f: { file: string }) => f.file)).toEqual([B, C]);
    // D on staging only is a warning (rehearsal ahead of release), not an error.
    expect(r.findings).toContainEqual(expect.objectContaining({ kind: "divergence", severity: "warning", file: D }));
    // Production's missing D is the ordinary pending tail.
    expect(r.matrix.find((m: { file: string }) => m.file === D)?.production).toBe("pending");
  });

  it("treats an acknowledged out-of-order file as pending, not a gap", () => {
    const exceptions = {
      version: 1,
      outOfOrder: [{ file: B, after: C, reason: "synthetic", evidence: "test" }],
    };
    const r = compareLedgers({
      files,
      ledgers: { production: normaliseLedger([row(A), row(C)]) },
      exceptions,
    });
    expect(kinds(r)).toEqual([]);
    expect(r.matrix.find((m: { file: string }) => m.file === B)?.production).toBe("pending (acknowledged out of order)");
  });

  it("flags a ledger row whose file is absent from the repository", () => {
    const r = compareLedgers({
      files,
      ledgers: { production: normaliseLedger([row(A), { version: "20260101120000", name: "vanished", recorded_sql: null }]) },
    });
    expect(r.findings).toContainEqual(expect.objectContaining({ kind: "orphan", severity: "error" }));
  });

  it("accepts a documented ledger-only row from the manifest", () => {
    const r = compareLedgers({
      files: [{ file: A, sql: sql(A) }],
      ledgers: { production: normaliseLedger([row(A), { version: "20260101120000", name: "vanished" }]) },
      exceptions: { version: 1, ledgerOnly: { production: [{ name: "vanished", reason: "r", evidence: "e" }] } },
    });
    expect(kinds(r)).toEqual([]);
  });

  it("flags recorded SQL that differs from the committed file, per environment and between them", () => {
    const input = {
      files: [{ file: A, sql: sql(A) }],
      ledgers: {
        staging: normaliseLedger([row(A, "-- an earlier head\nselect 0;\n")]),
        production: normaliseLedger([row(A)]),
      },
    };
    // Warnings by default: CLI- and MCP-written rows record split statements.
    const loose = compareLedgers(input);
    expect(kinds(loose)).toEqual([]);
    expect(kinds(loose, "warning")).toEqual(expect.arrayContaining(["content_mismatch", "env_content_divergence"]));
    expect(loose.matrix[0].staging).toBe("applied (SQL DIFFERS)");
    const strict = compareLedgers({ ...input, strictContent: true });
    expect(kinds(strict)).toEqual(expect.arrayContaining(["content_mismatch", "env_content_divergence"]));
    // A candidate with different SQL on staging is always an error.
    expect(kinds(compareLedgers({ ...input, candidate: [A] }))).toContain("candidate");
  });

  it("ignores trailing whitespace, as the applied check does", () => {
    const r = compareLedgers({
      files: [{ file: A, sql: sql(A) }],
      ledgers: { production: normaliseLedger([row(A, `${sql(A)}\n\n  `)]) },
    });
    expect(kinds(r)).toEqual([]);
  });

  it("does not take a row that shares only the version as the migration", () => {
    const r = compareLedgers({
      files: [{ file: A, sql: sql(A) }],
      ledgers: { production: normaliseLedger([{ version: A.slice(0, 14), name: "something_else" }]) },
    });
    expect(r.findings).toContainEqual(expect.objectContaining({ kind: "version_reused", severity: "warning" }));
    expect(r.matrix[0].production).toBe("pending");
    expect(kinds(r)).toContain("orphan");
  });

  it("matches a row recorded under the full basename (the #790 form)", () => {
    const r = compareLedgers({
      files: [{ file: A, sql: sql(A) }],
      ledgers: { production: normaliseLedger([{ version: "20991231000000", name: A.slice(0, -4) }]) },
    });
    expect(kinds(r)).toEqual([]);
    expect(r.matrix[0].production).toBe("applied (no SQL recorded)");
  });

  it("flags two ledger rows claiming one file", () => {
    const r = compareLedgers({
      files: [{ file: A, sql: sql(A) }],
      ledgers: { production: normaliseLedger([row(A), { version: "20991231000000", name: A.slice(15, -4) }]) },
    });
    expect(kinds(r)).toContain("duplicate_ledger_row");
  });

  describe("release candidates", () => {
    const staging = normaliseLedger([row(A), row(B), row(C, "-- older head\n")]);

    it("passes a candidate rehearsed on staging with the committed SQL", () => {
      const r = compareLedgers({ files, ledgers: { staging }, candidate: [B] });
      expect(kinds(r).filter((k: string) => k === "candidate")).toEqual([]);
    });

    it("refuses a candidate staging never applied", () => {
      const r = compareLedgers({ files, ledgers: { staging }, candidate: [D] });
      expect(kinds(r)).toContain("candidate");
    });

    it("refuses a candidate staging applied with different SQL", () => {
      const r = compareLedgers({ files, ledgers: { staging }, candidate: [C] });
      expect(kinds(r)).toContain("candidate");
    });

    it("refuses a candidate whose staging rehearsal recorded no SQL", () => {
      const r = compareLedgers({ files, ledgers: { staging: normaliseLedger([row(A, null)]) }, candidate: [A] });
      expect(kinds(r)).toContain("candidate");
    });

    it("refuses a candidate when no staging ledger was supplied", () => {
      const r = compareLedgers({ files, ledgers: { production: normaliseLedger([row(A)]) }, candidate: [A] });
      expect(kinds(r)).toContain("candidate");
    });
  });

  it("flags a manifest that names a file no longer committed", () => {
    const r = compareLedgers({
      files: [{ file: A, sql: sql(A) }],
      ledgers: { production: normaliseLedger([row(A)]) },
      exceptions: { version: 1, repoOnly: { production: [{ file: B, reason: "r", evidence: "e" }] } },
    });
    expect(kinds(r)).toContain("manifest");
  });
});

describe("normaliseLedger and validateExceptions", () => {
  it("accepts the Management API wrapper and the statements array", () => {
    const rows = normaliseLedger({ result: [{ version: A.slice(0, 14), name: "alpha", statements: ["-- provenance", "select 1;"] }] });
    expect(rows[0].recorded).toBe("select 1;");
  });

  it("refuses rows without a 14-digit version", () => {
    expect(() => normaliseLedger([{ version: 20260101000000, name: "x" }])).toThrow();
  });

  it("refuses exception entries without reason or evidence, and unknown keys", () => {
    expect(() => validateExceptions({ version: 1, outOfOrder: [{ file: A, after: B, reason: "r" }] })).toThrow(/evidence/);
    expect(() => validateExceptions({ version: 1, repoOnly: { prod: [] } })).toThrow(/environment/);
    expect(() => validateExceptions({ version: 1, extra: true })).toThrow(/unknown key/);
  });
});

describe("addedOutOfOrder", () => {
  it("flags only additions that sort at or before the base's newest migration", () => {
    expect(addedOutOfOrder([A, B, D, C], [A, C])).toEqual([{ file: B, newestBase: C }]);
    expect(addedOutOfOrder([A, C, D], [A, C])).toEqual([]);
    expect(addedOutOfOrder([A, B, C], [A, C], [B])).toEqual([]);
  });
});

describe("the committed exceptions manifest", () => {
  it("validates and names only committed migrations", () => {
    const manifest = readExceptions(join(root, "supabase/migration-ledger-exceptions.json"));
    const committed = new Set(committedMigrations(join(root, "supabase/migrations")));
    for (const env of ["staging", "production"]) {
      for (const entry of manifest.repoOnly[env] ?? []) expect(committed.has(entry.file)).toBe(true);
    }
    for (const entry of manifest.outOfOrder) {
      expect(committed.has(entry.file)).toBe(true);
      expect(committed.has(entry.after)).toBe(true);
      expect(entry.after > entry.file).toBe(true);
    }
  });
});

describe("check-migrations.mjs out-of-order gate", () => {
  const run = (cwd: string, env: Record<string, string> = {}) =>
    spawnSync(process.execPath, ["scripts/check-migrations.mjs"], {
      cwd,
      encoding: "utf8",
      env: { ...process.env, ...env },
    });

  function repo() {
    const dir = mkdtempSync(join(tmpdir(), "check-migrations-order-"));
    const git = (...args: string[]) => spawnSync("git", args, { cwd: dir, encoding: "utf8" });
    mkdirSync(join(dir, "scripts"));
    mkdirSync(join(dir, "supabase/migrations"), { recursive: true });
    // Exactly the two files the release preflight copies: the gate must run with nothing else.
    for (const f of ["check-migrations.mjs", "migration-name.mjs"]) {
      copyFileSync(join(root, "scripts", f), join(dir, "scripts", f));
    }
    writeFileSync(join(dir, "package.json"), '{"type":"module"}\n');
    git("init", "-q", "-b", "main");
    git("config", "user.name", "Synthetic");
    git("config", "user.email", "test@example.invalid");
    writeFileSync(join(dir, "supabase/migrations", A), "select 1;\n");
    writeFileSync(join(dir, "supabase/migrations", C), "select 3;\n");
    git("add", ".");
    git("commit", "-q", "-m", "base");
    git("branch", "base");
    return { dir, git };
  }

  it("runs with only migration-name.mjs beside it and no git base", () => {
    const dir = mkdtempSync(join(tmpdir(), "check-migrations-bare-"));
    try {
      mkdirSync(join(dir, "scripts"));
      mkdirSync(join(dir, "supabase/migrations"), { recursive: true });
      for (const f of ["check-migrations.mjs", "migration-name.mjs"]) {
        copyFileSync(join(root, "scripts", f), join(dir, "scripts", f));
      }
      writeFileSync(join(dir, "package.json"), '{"type":"module"}\n');
      writeFileSync(join(dir, "supabase/migrations", A), "select 1;\n");
      const r = run(dir, { GIT_CEILING_DIRECTORIES: tmpdir() });
      expect(r.status).toBe(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("refuses a migration added behind the base branch's newest one", () => {
    const { dir } = repo();
    try {
      writeFileSync(join(dir, "supabase/migrations", B), "select 2;\n");
      const r = run(dir, { MIGRATIONS_BASE_REF: "base" });
      expect(r.status).toBe(1);
      expect(r.stderr).toContain(`${B}: added out of order`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("accepts it when the manifest acknowledges it, and refuses a stale entry", () => {
    const { dir } = repo();
    try {
      writeFileSync(join(dir, "supabase/migrations", B), "select 2;\n");
      const manifest = { version: 1, outOfOrder: [{ file: B, after: C, reason: "r", evidence: "e" }] };
      writeFileSync(join(dir, "supabase/migration-ledger-exceptions.json"), JSON.stringify(manifest));
      expect(run(dir, { MIGRATIONS_BASE_REF: "base" }).status).toBe(0);
      manifest.outOfOrder.push({ file: "20260109000000_gone.sql", after: C, reason: "r", evidence: "e" });
      writeFileSync(join(dir, "supabase/migration-ledger-exceptions.json"), JSON.stringify(manifest));
      const r = run(dir, { MIGRATIONS_BASE_REF: "base" });
      expect(r.status).toBe(1);
      expect(r.stderr).toContain("which is not committed");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("accepts a later migration and fails closed on an unknown base", () => {
    const { dir } = repo();
    try {
      writeFileSync(join(dir, "supabase/migrations", D), "select 4;\n");
      expect(run(dir, { MIGRATIONS_BASE_REF: "base" }).status).toBe(0);
      expect(run(dir, { MIGRATIONS_BASE_REF: "no-such-ref" }).status).toBe(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("is wired into CI with main as the base", () => {
    const ci = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");
    expect(ci).toContain("MIGRATIONS_BASE_REF=FETCH_HEAD node scripts/check-migrations.mjs");
  });
});
