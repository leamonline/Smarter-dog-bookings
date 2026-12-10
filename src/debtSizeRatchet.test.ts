/**
 * Debt 6 / 7 / 9 ratchet — the three register rows that regressed between
 * the June and September audits without anyone noticing (see the register's
 * "Status refresh" note). App.jsx has its own ratchet (appShell.test.ts);
 * these three did not, which is exactly how they regressed.
 *
 * Budgets are the file's size at the time the ratchet was added, rounded
 * up a little for ordinary edits. Lower a budget when a split lands; never
 * raise one to fit a feature — extract instead.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const BUDGETS: Array<{ file: string; maxLines: number; debt: string }> = [
  // Debt 6 — 943 lines on 2 Sept 2026, 595 after the types/helpers/fetchers split.
  { file: "./supabase/hooks/useWhatsAppInbox.ts", maxLines: 620, debt: "Debt 6" },
  // Debt 7 — 541 lines on 2 Sept 2026 (399 when closed in June); 457 after the
  // trusted-owner extraction, 544 once #774 added the pending-signup link flow,
  // 488 after that flow moved to usePendingSignupLink, 486 once the delete /
  // archive confirm handlers moved to useHumanRemoval, 451 once the three
  // confirm dialogs and the mobile CTA bar became components (14 Sept 2026).
  { file: "./components/modals/HumanCardModal.jsx", maxLines: 465, debt: "Debt 7" },
  // Debt 9 — 532 lines on 2 Sept 2026 (392 when closed in June); 487 after the
  // edit-day/autosave extraction, 472 once the close/Escape guard and the
  // reminder-sent override became hooks (14 Sept 2026).
  { file: "./components/modals/BookingDetailModal.jsx", maxLines: 485, debt: "Debt 9" },
  // Seam review (2 Sept 2026) — useDogs.ts was 931 lines; 85 once split into
  // hooks/dogs/ (useDogsDirectory / useDogMutations / useDogLookups). The
  // facade must stay a thin composer: new logic goes in a sub-hook.
  { file: "./supabase/hooks/useDogs.ts", maxLines: 120, debt: "Seam review — useDogs" },
  // BookingWizard.tsx — 1,384 lines before the split (Dec 2026); about 806 once the
  // terminal screens, the receipt/draft/entry rules and the data and telemetry hooks
  // moved out. confirm and waitlist handling stay here on purpose. New logic goes in
  // src/engine or src/hooks/customerBooking, not back in here.
  { file: "./components/customer/booking/BookingWizard.tsx", maxLines: 820, debt: "Seam review — BookingWizard" },
];

describe("register size ratchet (Debt 6, 7, 9 + useDogs)", () => {
  for (const { file, maxLines, debt } of BUDGETS) {
    it(`${debt}: ${file} stays within ${maxLines} lines`, () => {
      const source = readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8");
      const lines = source.split("\n").length;
      expect(lines, `${file} is ${lines} lines; extract before growing it`).toBeLessThanOrEqual(maxLines);
    });
  }
});
