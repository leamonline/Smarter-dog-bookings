// submit_customer_signup() is the only customer write that can end a
// pending signup. The claim path added in 20260902150000 must keep its
// security shape: same grants (authenticated only, never anon), the claim
// recorded without the customer ever writing phone / customer_user_id, and
// nothing about the claimed record disclosed in the return value.
//
// Since 20261004121000 the collision is found by an explicit lookup on
// (name, surname). It must never again be inferred from a unique_violation:
// production dropped unique(name, surname) in April 2026, so that handler
// silently never ran there and signups became duplicates instead of claims.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const migrationsDir = join(process.cwd(), "supabase/migrations");
function latestDefiningMigration(): string {
  const matches = readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort()
    .map((file) => readFileSync(join(migrationsDir, file), "utf8"))
    .filter((sql) => /create (or replace )?function public\.submit_customer_signup\s*\(/i.test(sql));
  expect(matches.length).toBeGreaterThan(0);
  return matches[matches.length - 1];
}

describe("submit_customer_signup claim path", () => {
  // Effective grants, including inherited PUBLIC privileges, are checked against
  // the fully migrated database in 275_cross_breed_signup.test.sql.
  it("finds the colliding record by lookup, never by catching a constraint prod lacks", () => {
    const sql = latestDefiningMigration();
    expect(sql).not.toMatch(/exception when unique_violation/i);
    expect(sql).toMatch(
      /select h\.id into v_existing_id\s+from public\.humans h\s+where h\.name = v_name\s+and h\.surname = v_surname\s+and h\.id <> v_human\.id/i,
    );
  });

  it("records the claim on the caller's own shell without touching identity columns", () => {
    const sql = latestDefiningMigration();
    // The claim write is the UPDATE statement that stamps claims_human_id.
    const claimAt = sql.indexOf("claims_human_id = v_existing_id");
    expect(claimAt).toBeGreaterThan(-1);
    const start = sql.lastIndexOf("update public.humans h", claimAt);
    const end = sql.indexOf(";", claimAt);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(claimAt);
    const body = sql.slice(start, end + 1);
    expect(body).toMatch(/claims_human_id = v_existing_id/);
    expect(body).toMatch(/where h\.id = v_human\.id/);
    // The placeholder name stays: the real one belongs to the claimed record.
    expect(body).not.toMatch(/\bname\s*=\s*v_name/i);
    expect(body).not.toMatch(/\bsurname\s*=\s*v_surname/i);
    // Never phone / customer_user_id / history_flag / approved_at from the customer side.
    expect(body).not.toMatch(/set[^;]*\bphone\s*=/i);
    expect(body).not.toMatch(/customer_user_id\s*=/i);
    expect(body).not.toMatch(/history_flag\s*=/i);
    expect(body).not.toMatch(/approved_at\s*=/i);
    // The claimed record is only ever read, never written, anywhere in the function.
    expect(sql).not.toMatch(/where h\.id = v_existing_id/i);
  });

  it("returns only a boolean about the claim, never the claimed record", () => {
    const sql = latestDefiningMigration();
    expect(sql).toMatch(/return jsonb_build_object\('claims_existing', v_existing_id is not null\)/);
    expect(sql).not.toMatch(/jsonb_build_object\([^)]*(phone|name|surname|email)/i);
  });

  it("still gates on is_staff() for the actual link (link_pending_signup)", () => {
    const link = readFileSync(join(migrationsDir, "20260902120000_link_pending_signup.sql"), "utf8");
    expect(link).toMatch(/if not is_staff\(\) then/i);
  });
});
