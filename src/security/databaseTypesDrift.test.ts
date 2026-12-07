import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  compareDatabaseTypes,
  extractInternalSupabaseHeader,
  mergeDatabaseTypes,
  normaliseDatabaseTypes,
} from "../../scripts/check-database-types.mjs";

const root = process.cwd();
const scriptPath = join(root, "scripts", "check-database-types.mjs");

const SAMPLE_GENERATED = [
  "export type Json = string | number | boolean | null",
  "",
  "export type Database = {",
  "  public: {",
  "    Tables: {",
  "      bookings: {",
  "        Row: { id: string }",
  "      }",
  "    }",
  "  }",
  "}",
  "",
].join("\n");

const SAMPLE_COMMITTED = [
  "export type Json = string | number | boolean | null",
  "",
  "export type Database = {",
  "  // Allows to automatically instantiate createClient with right options",
  "  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)",
  "  __InternalSupabase: {",
  '    PostgrestVersion: "14.4"',
  "  }",
  "  public: {",
  "    Tables: {",
  "      bookings: {",
  "        Row: { id: string }",
  "      }",
  "    }",
  "  }",
  "}",
  "",
].join("\n");

describe("database types drift checker", () => {
  it("extracts and strips the __InternalSupabase header plus CRLF line endings", () => {
    const header = extractInternalSupabaseHeader(SAMPLE_COMMITTED);
    expect(header).toContain('PostgrestVersion: "14.4"');
    expect(header).toContain("  // Allows to automatically instantiate");

    const normalisedCommitted = normaliseDatabaseTypes(SAMPLE_COMMITTED);
    const normalisedGenerated = normaliseDatabaseTypes(
      SAMPLE_GENERATED.replace(/\n/g, "\r\n"),
    );
    expect(normalisedCommitted).toBe(normalisedGenerated);
    expect(normalisedCommitted).not.toContain("__InternalSupabase");
  });

  it("ignores __InternalSupabase differences and pinpoints real schema drift", () => {
    expect(compareDatabaseTypes(SAMPLE_COMMITTED, SAMPLE_GENERATED)).toEqual({
      equal: true,
      committedLines: 11,
      generatedLines: 11,
    });

    const drifted = SAMPLE_GENERATED.replace("id: string", "id: number");
    const diff = compareDatabaseTypes(SAMPLE_COMMITTED, drifted);
    expect(diff.equal).toBe(false);
    expect(diff.firstDiffLine).toBe(7);
    expect(diff.committedLine).toContain("id: string");
    expect(diff.generatedLine).toContain("id: number");
  });

  it("preserves committed __InternalSupabase header on merge when generated omits it", () => {
    const merged = mergeDatabaseTypes(SAMPLE_COMMITTED, SAMPLE_GENERATED);
    expect(merged).toBe(SAMPLE_COMMITTED);

    const generatedWithOwnHeader = SAMPLE_COMMITTED.replace("14.4", "15.0");
    expect(mergeDatabaseTypes(SAMPLE_COMMITTED, generatedWithOwnHeader)).toBe(
      generatedWithOwnHeader,
    );
  });

  it("enforces check and --write flows safely through the CLI", () => {
    const dir = mkdtempSync(join(tmpdir(), "db-types-drift-"));
    try {
      const committedPath = join(dir, "database.types.ts");
      const generatedPath = join(dir, "migrated-database.types.ts");
      writeFileSync(committedPath, SAMPLE_COMMITTED, "utf8");
      writeFileSync(generatedPath, SAMPLE_GENERATED, "utf8");

      const ok = spawnSync(
        process.execPath,
        [scriptPath, generatedPath, committedPath],
        { encoding: "utf8" },
      );
      expect(ok.status, ok.stderr).toBe(0);

      const drifted = SAMPLE_GENERATED.replace("id: string", "id: string; status: string");
      writeFileSync(generatedPath, drifted, "utf8");

      const mismatch = spawnSync(
        process.execPath,
        [scriptPath, generatedPath, committedPath],
        { encoding: "utf8" },
      );
      expect(mismatch.status).toBe(1);
      expect(mismatch.stderr).toContain("Database types drift detected");
      expect(mismatch.stderr).toContain("migrated-database-types");
      expect(mismatch.stderr).toContain("npm run check:db-types -- --write");

      const written = spawnSync(
        process.execPath,
        [scriptPath, "--write", generatedPath, committedPath],
        { encoding: "utf8" },
      );
      expect(written.status, written.stderr).toBe(0);

      const updatedCommitted = readFileSync(committedPath, "utf8");
      expect(updatedCommitted).toContain("__InternalSupabase");
      expect(updatedCommitted).toContain("status: string");

      const afterWrite = spawnSync(
        process.execPath,
        [scriptPath, generatedPath, committedPath],
        { encoding: "utf8" },
      );
      expect(afterWrite.status, afterWrite.stderr).toBe(0);

      writeFileSync(generatedPath, "not valid typescript output\n", "utf8");
      const invalid = spawnSync(
        process.execPath,
        [scriptPath, "--write", generatedPath, committedPath],
        { encoding: "utf8" },
      );
      expect(invalid.status).toBe(1);
      expect(readFileSync(committedPath, "utf8")).toBe(updatedCommitted);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("keeps __InternalSupabase in the real committed src/supabase/database.types.ts", () => {
    const committed = readFileSync(
      join(root, "src", "supabase", "database.types.ts"),
      "utf8",
    );
    expect(extractInternalSupabaseHeader(committed)).toContain(
      "__InternalSupabase",
    );
  });
});
