import { spawnSync } from "node:child_process";
import { createPrivateKey } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";

it("keeps generated Flow credentials out of logs and refuses to overwrite them", () => {
  const cwd = mkdtempSync(join(tmpdir(), "flow-test-"));
  const generate = () => spawnSync(process.execPath, [resolve("scripts/generate-flow-keys.mjs")], {
    cwd, env: {}, encoding: "utf8",
  });
  try {
    const result = generate();
    expect(result.status).toBe(0);
    const file = join(cwd, "flow-keys/passphrase");
    const passphrase = readFileSync(file, "utf8");
    const key = readFileSync(join(cwd, "flow-keys/private.pem"), "utf8");
    expect(createPrivateKey({ key, passphrase }).type).toBe("private");
    expect(statSync(file).mode & 0o777).toBe(0o600);
    const output = result.stdout + result.stderr;
    expect(output.includes(passphrase)).toBe(false);
    expect(output.includes(key)).toBe(false);
    expect(generate().status).not.toBe(0);
    expect(readFileSync(file, "utf8") === passphrase).toBe(true);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
