import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONFIRM_FAILURE_CODES } from "../engine/confirmFailure";
import { DENIAL_REASON_LABELS } from "../engine/denials";
import { FUNNEL_STEPS } from "../engine/funnel";

const migrationPath = join(
  process.cwd(),
  "supabase/migrations/20261214120000_harden_telemetry_rpcs.sql",
);
const sql = readFileSync(migrationPath, "utf8");
const executableSql = sql
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/--[^\n]*/g, " ");

describe("telemetry RPC hardening migration (AE-01.F2a / F2b)", () => {
  it("preserves existing RPC signatures without dropping functions", () => {
    expect(executableSql.toLowerCase()).not.toMatch(/\bdrop\s+function\b/);
    expect(executableSql).toMatch(/create\s+or\s+replace\s+function\s+public\.log_booking_denial\b/i);
    expect(executableSql).toMatch(/create\s+or\s+replace\s+function\s+public\.log_funnel_event\b/i);
  });

  it("binds human_id to smarter_dog_private.owned_human_id() for non-staff callers", () => {
    const ownedMatches = executableSql.match(/smarter_dog_private\.owned_human_id\(\)/g) ?? [];
    expect(ownedMatches.length).toBeGreaterThanOrEqual(2);
    expect(executableSql).toMatch(/auth\.role\(\)\s*=\s*'service_role'\s+or\s+public\.is_staff\(\)/i);
    expect(executableSql).toMatch(/set\s+search_path\s*=\s*public,\s*pg_temp/i);
  });

  it("whitelists every canonical denial reason code from DENIAL_REASON_LABELS", () => {
    for (const code of Object.keys(DENIAL_REASON_LABELS)) {
      expect(executableSql).toContain(`'${code}'`);
    }
  });

  it("whitelists every canonical funnel step and confirm failure code", () => {
    for (const { step } of FUNNEL_STEPS) {
      expect(executableSql).toContain(`'${step}'`);
    }
    expect(executableSql).toContain("'confirm_failed'");
    expect(executableSql).toContain("'unknown'");

    for (const code of CONFIRM_FAILURE_CODES) {
      expect(executableSql).toContain(`'${code}'`);
    }
  });

  it("adds table length backstops as NOT VALID CHECK constraints", () => {
    const notValidChecks = executableSql.match(/check\s*\([^\n;]+\)\s+not\s+valid/gi) ?? [];
    expect(notValidChecks.length).toBeGreaterThanOrEqual(8);
  });
});
