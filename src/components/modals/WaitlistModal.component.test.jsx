// Staff calendar days are local midnight (useWeekNav). toISOString() is UTC,
// so in Europe/London during BST that midnight is the previous UTC day and
// the waitlist row is stored on the wrong date. CI is UTC, where the two
// midnights coincide, so this file forces Europe/London itself.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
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
  "human-2": { id: "human-2", name: "Grace", surname: "Hopper", fullName: "Grace Hopper", phone: "07111 222333" },
};

const DOGS = {
  "dog-1": { id: "dog-1", name: "Biscuit", _humanId: "human-2" },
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
        dogs={DOGS}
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
    await user.type(screen.getByRole("searchbox"), "Ada");
    await user.click(screen.getByRole("button", { name: /Ada Lovelace/ }));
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

describe("WaitlistModal customer search", () => {
  async function openSearch(extras) {
    const result = renderModal(localMidnight(2026, 6, 15), extras);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "+ Add Person" }));
    return { ...result, user };
  }

  it("finds a customer by their dog's name", async () => {
    const { joinWaitlist, user } = await openSearch();
    await user.type(screen.getByRole("searchbox"), "bisc");
    const option = screen.getByRole("button", { name: /Grace Hopper/ });
    expect(option).toHaveTextContent("Biscuit");
    await user.click(option);
    await waitFor(() => expect(joinWaitlist).toHaveBeenCalledWith("human-2", "2026-06-15"));
  });

  it("finds a customer by phone number whatever the spacing", async () => {
    const { user } = await openSearch();
    await user.type(screen.getByRole("searchbox"), "07111222");
    expect(screen.getByRole("button", { name: /Grace Hopper/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ada Lovelace/ })).not.toBeInTheDocument();
  });

  it("marks someone already on this day's list instead of adding them twice", async () => {
    const { joinWaitlist, user } = await openSearch({
      waitlist: [{ id: "entry-1", humans: HUMANS["human-1"], requested_services: {} }],
    });
    await user.type(screen.getByRole("searchbox"), "Lovelace");
    const results = screen.getByRole("list", { name: "Matching customers" });
    const option = within(results).getByRole("button", { name: /Ada Lovelace/ });
    expect(option).toBeDisabled();
    expect(option).toHaveTextContent("Already waiting");
    expect(joinWaitlist).not.toHaveBeenCalled();
  });

  it("says so when nothing matches", async () => {
    const { user } = await openSearch();
    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("No customers or dogs match that.")).toBeInTheDocument();
  });
});
