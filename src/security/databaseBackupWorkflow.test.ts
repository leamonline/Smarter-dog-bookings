// The backup workflow's approval rule (#986, owner decision 19 Oct 2026).
// Scheduled runs skip review through their own main-only environment; every
// other trigger must still go through the reviewed `production` environment.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(
  fileURLToPath(new URL("../../.github/workflows/database-backup.yml", import.meta.url)),
  "utf8",
);

describe("database-backup.yml approval rule", () => {
  it("routes only the schedule event to the unreviewed environment", () => {
    expect(workflow).toContain(
      "environment: ${{ github.event_name == 'schedule' && 'production-scheduled-backup' || 'production' }}",
    );
  });

  it("requires reviewers on production for any non-scheduled run", () => {
    expect(workflow).toMatch(/if \[ "\$env_name" = "production" \] && \[ "\$reviewers" -lt 1 \]; then/);
  });

  it("refuses the scheduled environment unless it deploys only from main", () => {
    expect(workflow).toContain('if [ "$branches" != "main" ]; then');
    expect(workflow).toContain(".custom_branch_policies == true");
  });

  it("keeps scheduled runs out of the manual runs' concurrency group", () => {
    expect(workflow).toContain(
      "group: database-backup-${{ github.event_name == 'schedule' && 'scheduled' || 'manual' }}",
    );
  });

  it("still runs only from main and only when enabled", () => {
    expect(workflow).toContain('if [ "$GITHUB_REF" != "refs/heads/main" ]; then');
    expect(workflow).toContain("if: ${{ vars.DATABASE_BACKUP_ENABLED == 'true' }}");
  });
});


describe("database-backup.yml file recovery", () => {
  it("preserves the SQL artifact before starting the independent Storage backup", () => {
    expect(workflow.indexOf("name: Keep the encrypted bundle for 90 days")).toBeLessThan(
      workflow.indexOf("name: Back up and encrypt Storage files"),
    );
    expect(workflow).toContain("if: ${{ always() && steps.dump.outcome == 'success' }}");
  });

  it("backs up file bytes on the explicit production target and retains only ciphertext", () => {
    expect(workflow).toContain("python3 scripts/operations/storage_archive.py backup");
    expect(workflow).toContain('--expected-project-ref "$PRODUCTION_PROJECT_REF"');
    expect(workflow).toContain("path: storage-backup-artifact/*.tar.gz.age");
    expect(workflow).toContain("if: ${{ always() && steps.storage.outcome == 'success' }}");
  });
});

describe("database-backup.yml key redundancy (AE-07)", () => {
  it("validates one or two distinct age recipients before touching production", () => {
    expect(workflow).toContain('"${#recipients[@]}" -gt 2');
    expect(workflow).toContain("^age1[a-z0-9]{58}$");
    expect(workflow).toContain("lists the same recipient twice");
  });

  it("encrypts to every configured recipient and never to a single raw secret value", () => {
    expect(workflow).toContain('age --encrypt "${recipient_args[@]}"');
    expect(workflow).not.toContain('--recipient "$BACKUP_AGE_PUBLIC_KEY"');
  });
});

describe("database-backup.yml independent destination (AE-07)", () => {
  const start = workflow.indexOf("- name: Copy the encrypted backups to the independent destination");
  const end = workflow.indexOf("- name: Summarise the outcome");
  const step = workflow.slice(start, end);

  it("exists and stays inert unless the owner enables it", () => {
    expect(start).toBeGreaterThan(-1);
    expect(step).toContain("vars.OFFSITE_BACKUP_ENABLED == 'true'");
  });

  it("uploads only encrypted files and never plaintext", () => {
    expect(step).toContain("backup-artifact/*.tar.gz.age");
    expect(step).not.toMatch(/\.sql\b/);
  });

  it("takes credentials only from secrets and verifies the stored size", () => {
    expect(step).toContain("secrets.OFFSITE_S3_ACCESS_KEY_ID");
    expect(step).toContain("secrets.OFFSITE_S3_SECRET_ACCESS_KEY");
    expect(step).toContain("head-object");
    expect(step).not.toMatch(/AKIA|r2\.cloudflarestorage\.com/);
  });
});
