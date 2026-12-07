// Staff calendar days are local midnight (useWeekNav). toISOString() is UTC,
// so in Europe/London during BST that midnight is the previous UTC day and
// the waitlist row is stored on the wrong date. CI is UTC, where the two
// midnights coincide, so this file forces Europe/London itself.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "../../contexts/ToastContext.jsx";
import { WaitlistModal } from "./WaitlistModal.jsx";

const originalTz = process.env.TZ;

beforeAll(() => {
  process.env.TZ = "Europe/London";
});

afterAll(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

const HUMANS = {
  "human-1": { id: "human-1", name: "Ada", surname: "Lovelace", phone: "07000000000" },
};

/** Local midnight of a calendar day. Month is 1-12. */
function localMidnight(year, month, day) {
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

function renderModal(currentDateObj, extras = {}) {
  const joinWaitlist = extras.joinWaitlist ?? vi.fn().mockResolvedValue({});
  const leaveWaitlist = extras.leaveWaitlist ?? vi.fn().mockResolvedValue(undefined);
  render(
    <ToastProvider>
      <WaitlistModal
        onClose={vi.fn()}
        currentDateObj={currentDateObj}
        humans={HUMANS}
        dogs={{}}
        dogsByHumanId={{}}
        waitlist={extras.waitlist ?? []}
        joinWaitlist={joinWaitlist}
        leaveWaitlist={leaveWaitlist}
      />
    </ToastProvider>,
  );
  return { joinWaitlist, leaveWaitlist };
}

describe("WaitlistModal calendar date", () => {
  it("is actually running in Europe/London, so a June midnight is the previous UTC day", () => {
    // Guards the timezone force. If this process stayed on UTC the bug is
    // invisible and the assertions below would pass without a fix.
    const june = localMidnight(2026, 6, 15);
    expect(june.toISOString().split("T")[0]).toBe("2026-06-14");
  });

  it.each([
    ["BST", 2026, 6, 15, "2026-06-15"],
    ["GMT", 2026, 1, 15, "2026-01-15"],
    ["spring-forward midnight, still GMT", 2026, 3, 29, "2026-03-29"],
    ["first midnight after the clocks go forward", 2026, 3, 30, "2026-03-30"],
    ["clocks-back midnight, still BST", 2026, 10, 25, "2026-10-25"],
    ["first midnight after the clocks go back", 2026, 10, 26, "2026-10-26"],
  ])("stores the selected calendar day when adding a person (%s)", async (_label, year, month, day, expected) => {
    const { joinWaitlist } = renderModal(localMidnight(year, month, day));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "+ Add Person" }));
    await user.selectOptions(screen.getByRole("combobox"), "human-1");
    await waitFor(() => {
      expect(joinWaitlist).toHaveBeenCalledWith("human-1", expected);
    });
  });

  it("restores the same calendar day when undoing a removal during BST", async () => {
    const { joinWaitlist, leaveWaitlist } = renderModal(localMidnight(2026, 6, 15), {
      waitlist: [
        {
          id: "entry-1",
          humans: HUMANS["human-1"],
        },
      ],
    });
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Remove from waitlist" }));
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await waitFor(() => {
      expect(leaveWaitlist).toHaveBeenCalledWith("entry-1");
    });
    await user.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => {
      expect(joinWaitlist).toHaveBeenCalledWith("human-1", "2026-06-15");
    });
  });
});
