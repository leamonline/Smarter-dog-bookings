// The two browser jobs run inside Microsoft's Playwright image, not on a bare
// runner that installs Playwright's system libraries from Ubuntu's mirror.
//
// WHY THIS EXISTS
//
// On 24 November 2026 the Ubuntu package mirror GitHub's runners use fell to
// about 65 kB/s for an hour and a half. `playwright install-deps` then took
// 33 minutes to fetch 126 MB, on every pull request, whether or not the
// browsers came from cache. The image carries those libraries and browsers.
//
// What would quietly break it:
//   - an image tag that drifts from the locked @playwright/test version, so
//     the runner looks for browsers the image does not have;
//   - the required `pr-production-smoke` check being SKIPPED when the version
//     job fails, because a skipped job can satisfy a required check;
//   - someone re-adding an apt-based install step "to be safe".
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const workflow = readFileSync(join(root, ".github", "workflows", "ci.yml"), "utf8");

/** One top-level job block of ci.yml, bounded by the next job header. */
function job(name: string): string {
  const start = workflow.indexOf(`\n  ${name}:\n`);
  expect(start, name).toBeGreaterThan(-1);
  const rest = workflow.slice(start + 1);
  const next = rest.slice(1).search(/\n {2}[a-z][\w-]*:\n/);
  return next === -1 ? rest : rest.slice(0, next + 2);
}

function executable(source: string): string {
  return source
    .split(/\r?\n/)
    .filter((line) => !/^\s*#/.test(line))
    .join("\n");
}

const BROWSER_JOBS = ["pr-production-smoke", "e2e"];

describe("CI browser jobs run in the Playwright image", () => {
  it("reads the version from the lockfile entry for @playwright/test", () => {
    const body = executable(job("release-tool-tests"));
    expect(body).toContain("version: ${{ steps.lockfile.outputs.version }}");
    expect(body).toContain('.packages["node_modules/@playwright/test"].version');
    expect(body).toContain("BROWSER_SHA: ${{ github.event.pull_request.head.sha || github.sha }}");
    expect(body).toContain("fetch-depth: 2");
    expect(body).toContain("persist-credentials: false");
    expect(body).toContain("contents: read");
    expect(body.indexOf("id: lockfile")).toBeLessThan(body.indexOf("npm ci --ignore-scripts"));
    expect(body).toContain("npm run test:release:db");
    expect(body).not.toMatch(/continue-on-error|secrets\./);

    const lock = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));
    expect(lock.packages["node_modules/@playwright/test"]?.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("selects a stale head over the current tree and refuses malformed or missing locks", () => {
    const script = executable(job("release-tool-tests")).split("id: lockfile")[1]
      .split("run: |")[1].split(/\n {6}- /)[0];
    const cwd = mkdtempSync(join(tmpdir(), "browser-head-"));
    try {
      const git = (...args: string[]) =>
        execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
      git("init", "-q");
      const commit = (version: string) => {
        const packages = { "node_modules/@playwright/test": { version } };
        writeFileSync(join(cwd, "package-lock.json"), JSON.stringify({ packages }));
        git("add", "package-lock.json");
        git("-c", "user.name=Fixture", "-c", "user.email=test@example.invalid",
          "-c", "commit.gpgsign=false", "commit", "-qm", "fixture");
        return git("rev-parse", "HEAD");
      };
      const select = (sha: string) => {
        const output = join(cwd, "output");
        writeFileSync(output, "");
        const { status } = spawnSync("bash", ["-c", script], {
          cwd, env: { PATH: process.env.PATH, GITHUB_OUTPUT: output, BROWSER_SHA: sha },
        });
        return [status === 0, readFileSync(output, "utf8")];
      };
      const head = commit("1.60.1");
      const newer = commit("1.62.0");
      expect(select(head)).toEqual([true, "version=1.60.1\n"]);
      expect(select(newer)).toEqual([true, "version=1.62.0\n"]);
      for (const sha of ["0".repeat(40), commit(""), commit("1.2.3\nversion=4.5.6"), commit("1.2.x")]) {
        expect(select(sha)).toEqual([false, ""]);
      }
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });

  for (const name of BROWSER_JOBS) {
    it(`${name} uses the image tag for exactly that version`, () => {
      const body = executable(job(name));
      expect(body).toMatch(/^ {4}needs: release-tool-tests$/m);
      expect(body).toContain(
        "image: mcr.microsoft.com/playwright:v${{ needs.release-tool-tests.outputs.version }}-noble",
      );
      expect(body).toMatch(/^ {6}options: --user 1001 --ipc=host$/m);
      // Containers default `run:` to sh; the steps rely on bash.
      expect(body).toMatch(/^ {4}defaults:\n {6}run:\n {8}shell: bash$/m);
    });

    it(`${name} still runs, and so fails, when the version job fails`, () => {
      const condition = executable(job(name)).match(/^ {4}if:\s*(.+)$/m)?.[1] ?? "";
      expect(condition).toMatch(/^\$\{\{ !cancelled\(\) && /);
    });

    it(`${name} propagates release failure even with a usable image`, () => {
      const body = executable(job(name));
      const guard = body.split("Require successful release checks and image selection")[1];
      expect(guard).toContain("if: ${{ !cancelled() }}");
      expect(guard).toContain("RELEASE_RESULT: ${{ needs.release-tool-tests.result }}");
      expect(body.indexOf("Require successful")).toBeGreaterThan(
        body.indexOf(name === "e2e" ? "npm run e2e:bootprobe" : "--project=mobile-webkit"),
      );
      const script = guard.split("run: |")[1].split(/\n {6}- /)[0];
      for (const result of ["success", "failure", "skipped", "cancelled"]) {
        for (const version of ["1.60.0", ""]) {
          const { status } = spawnSync("bash", ["-eo", "pipefail", "-c", script], {
            env: { RELEASE_RESULT: result, IMAGE_VERSION: version },
          });
          expect(status === 0).toBe(result === "success" && version !== "");
        }
      }
    });

    it(`${name} installs nothing from apt and keeps no browser cache`, () => {
      const body = executable(job(name));
      expect(body).not.toMatch(/playwright install/);
      expect(body).not.toMatch(/apt(-get)?\s+install/);
      expect(body).not.toContain("ms-playwright");
    });
  }
});
