// Keep the launcher inside the host's 10s deadline. Neither host reliably
// blocks malformed stdout, and a separate tool permission may be pre-approved.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { evaluateMigrationGuard } from "./guard-supabase-migration.mjs";

const launcher = fileURLToPath(new URL("./guard-supabase-hook.sh", import.meta.url));

function checkedDecision(agent) {
  if (agent !== "codex" && agent !== "claude") return;
  const input = readFileSync(0, "utf8");
  const child = spawnSync(launcher, [agent], {
    input, encoding: "utf8", timeout: 4000, killSignal: "SIGKILL", maxBuffer: 65536,
  });
  if (child.error || child.status !== 0 || child.signal) return;

  // Require the canonical response for this exact request. In particular,
  // {} is only valid for unrelated tools and ask cannot replace a denial.
  const expected = evaluateMigrationGuard(input, agent);
  if (child.stdout.trim() === JSON.stringify(expected)) return expected;
}

let result;
try {
  result = checkedDecision(process.argv[2]);
} catch {
  // Never forward child diagnostics or hook input to the host.
}
process.stdout.write(JSON.stringify(result ?? {
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "deny",
    permissionDecisionReason: "Supabase guard unavailable or invalid response. Operation blocked.",
  },
}) + "\n");
