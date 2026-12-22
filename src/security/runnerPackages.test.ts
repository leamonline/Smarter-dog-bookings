import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync("scripts/operations/install-runner-package.sh", "utf8");
function exercise(pkg: string, modern = true, updateFails = false) {
  // Use a fixture file for both filesystem probes. Never execute apt or sudo.
  const script = source.replaceAll("/etc/apt/sources.list.d/ubuntu.sources", modern ? "package.json" : "missing.sources")
    .replaceAll("/etc/apt/sources.list", "package-lock.json");
  return execFileSync("bash", ["-c", `
    sudo() {
      echo "$*"
      if [[ "$*" == *" update "* && "$FAIL" == yes ]]; then return 100; fi
    }
    ${script}
  `, "test", pkg], { encoding: "utf8", env: { PATH: "/usr/bin:/bin", FAIL: updateFails ? "yes" : "no" }, stdio: "pipe" });
}

describe("Ubuntu runner package installs", () => {
  it.each(["age", "gnupg"])("uses only distribution indexes for %s", pkg => {
    for (const modern of [true, false]) {
      const commands = exercise(pkg, modern).trim().split("\n");
      expect(commands).toHaveLength(2);
      for (const command of commands) {
        expect(command).toContain("Dir::Etc::sourcelist=" + (modern ? "package.json" : "package-lock.json"));
        expect(command).toContain("Dir::Etc::sourceparts=-");
        expect(command).toContain("Acquire::Retries=3");
      }
      expect(commands[0]).toContain("update --error-on=any");
      expect(commands[1]).toContain("install -y -qq --no-install-recommends " + pkg);
    }
  });

  it("rejects unexpected packages and aborts on an unsuccessful index refresh", () => {
    expect(() => exercise("unexpected")).toThrow();
    expect(() => exercise("age", true, true)).toThrow();
  });
});
