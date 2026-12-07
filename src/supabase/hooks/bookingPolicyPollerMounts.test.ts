/**
 * Every mount of useSalonConfig starts its own booking-policy poller
 * (useBookingPolicyRuntime). The staff shell mounts it once, in
 * useStaffAppData; a view that mounted it again doubled the polling for as
 * long as that view was open. On 4 December 2026 an Inbox tab left open
 * overnight ran two pollers until morning. Views take salon config from the
 * shell (StaffRoutes passes what they need) instead of mounting it again.
 */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = fileURLToPath(new URL("../../", import.meta.url));

const sourceFiles = (readdirSync(srcDir, { recursive: true }) as string[])
  .filter((file) => /\.(jsx?|tsx?)$/.test(file))
  .filter((file) => !/\.test\.(jsx?|tsx?)$/.test(file));

function callSites(hook: string): string[] {
  const call = new RegExp(`\\b${hook}\\(`);
  const definition = new RegExp(`function ${hook}\\(`);
  return sourceFiles
    .filter((file) => {
      const source = readFileSync(join(srcDir, file), "utf8");
      return source.split("\n").some((line) => call.test(line) && !definition.test(line));
    })
    .map((file) => relative(srcDir, join(srcDir, file)).split("\\").join("/"))
    .sort();
}

describe("booking-policy pollers are mounted once", () => {
  it("mounts useSalonConfig only in the staff shell's data hook", () => {
    expect(callSites("useSalonConfig")).toEqual(["hooks/useStaffAppData.ts"]);
  });

  it("mounts useBookingPolicyRuntime only inside useSalonConfig", () => {
    expect(callSites("useBookingPolicyRuntime")).toEqual(["supabase/hooks/useSalonConfig.ts"]);
  });
});
