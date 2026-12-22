import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const feed = vi.hoisted(() => ({ getFeedSubscribeUrl: vi.fn(), revokeToken: vi.fn() }));
vi.mock("../../../supabase/hooks/useStaffCalendarFeed", () => ({ useStaffCalendarFeed: () => feed }));

import { CalendarSettings } from "./CalendarSettings.jsx";

const LINK = "webcal://example.test/functions/v1/calendar-feed?token=made-up-token";

async function open() {
  const user = userEvent.setup();
  const view = render(<CalendarSettings />);
  const link = await screen.findByLabelText("Calendar link");
  return { user, link, view };
}

describe("CalendarSettings", () => {
  beforeEach(() => {
    feed.getFeedSubscribeUrl.mockReset().mockResolvedValue(LINK);
    feed.revokeToken.mockReset().mockResolvedValue(undefined);
  });

  it("keeps the token out of the page until Reveal is pressed, and Hide takes it away again", async () => {
    const { user, link, view } = await open();
    const page = () => view.container.innerHTML + link.value;
    expect(page()).not.toContain("made-up-token");

    await user.click(screen.getByRole("button", { name: "Reveal link" }));
    expect(link).toHaveValue(LINK);

    await user.click(screen.getByRole("button", { name: "Hide link" }));
    expect(link.value).not.toContain("made-up-token");
  });

  it("warns that anyone with the link can see the calendar", async () => {
    const { link } = await open();
    expect(link).toHaveAccessibleDescription(/anyone who has this link can see the salon calendar/i);
  });

  it("copies the real link while it is still hidden", async () => {
    const { user, link } = await open();
    await user.click(screen.getByRole("button", { name: "Copy link" }));
    expect(await navigator.clipboard.readText()).toBe(LINK);
    expect(link.value).not.toContain("made-up-token");
    expect(screen.getByRole("status")).toHaveTextContent("Calendar link copied");
  });

  it("says so when the browser refuses to copy", async () => {
    const { user } = await open();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    document.execCommand = vi.fn(() => false);
    await user.click(screen.getByRole("button", { name: "Copy link" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/wouldn't copy/i);
    expect(screen.queryByText("Copied")).not.toBeInTheDocument();
    delete document.execCommand;
  });

  it("hides the new link after regenerating", async () => {
    const { user } = await open();
    await user.click(screen.getByRole("button", { name: "Reveal link" }));
    feed.getFeedSubscribeUrl.mockResolvedValue(LINK.replace("made-up", "second"));
    await user.click(screen.getByRole("button", { name: /regenerate/i }));
    await act(async () => {});
    expect(feed.revokeToken).toHaveBeenCalledOnce();
    expect((await screen.findByLabelText("Calendar link")).value).not.toContain("second-token");
  });
});
