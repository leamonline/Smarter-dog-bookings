import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppToolbar } from "./AppToolbar.jsx";
import { MobileNavStrip } from "./MobileNavStrip.jsx";
import { PRIMARY_NAV } from "./navConfig.jsx";

// Both nav surfaces read live badge counts; hold them in mutable state so
// individual tests can vary them without re-mocking the modules.
const unreadState = { unread: 0 };
const signupState = { count: 0 };

vi.mock("../../supabase/hooks/useWhatsAppUnread", () => ({
  useWhatsAppUnread: () => unreadState,
}));

vi.mock("../../supabase/hooks/usePendingSignupsCount", () => ({
  usePendingSignupsCount: () => signupState,
}));

beforeEach(() => {
  unreadState.unread = 0;
  signupState.count = 0;
});

function renderToolbar(props = {}, { route = "/today" } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppToolbar isOnline={false} currentDateStr="2026-08-26" {...props} />
    </MemoryRouter>,
  );
}

function renderStrip({ route = "/today", ...props } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <MobileNavStrip currentDateStr="2026-08-26" {...props} />
    </MemoryRouter>,
  );
}

describe("AppToolbar", () => {
  it("only labels the intended sample preview, beside the shared wordmark", () => {
    const standard = renderToolbar();
    expect(screen.queryByText("Demo")).not.toBeInTheDocument();
    standard.unmount();

    renderToolbar({ showSamplePreviewLabel: true });
    expect(screen.getAllByText("Demo")).toHaveLength(1);
    expect(screen.getAllByRole("link", { name: "Smarter Dog home" })).toHaveLength(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders every primary section as a labelled link in the Primary nav", () => {
    renderToolbar();
    const nav = screen.getByRole("navigation", { name: "Primary" });
    for (const item of PRIMARY_NAV) {
      expect(within(nav).getByRole("link", { name: item.label })).toBeInTheDocument();
    }
    // The Booking Desk pilot was deleted (#996).
    expect(within(nav).queryByRole("link", { name: "Booking Desk" })).toBeNull();
  });

  it("marks the current section with one uniform brand-blue active state", () => {
    renderToolbar({}, { route: "/today" });
    const nav = screen.getByRole("navigation", { name: "Primary" });
    const active = within(nav).getByRole("link", { name: "Today" });
    expect(active).toHaveAttribute("aria-current", "page");
    // The active treatment is the same soft purple tint for every section —
    // no per-section saturated fill (the quiet-nav contract).
    expect(active.className).toContain("bg-sd-sky-tint");
    const inactive = within(nav).getByRole("link", { name: "Dogs" });
    expect(inactive).not.toHaveAttribute("aria-current", "page");
    expect(inactive.className).not.toContain("bg-sd-sky-tint");
  });

  it("uses the same brand-blue active tint on every section, not per-section colours", () => {
    renderToolbar({}, { route: "/dogs" });
    const nav = screen.getByRole("navigation", { name: "Primary" });
    const active = within(nav).getByRole("link", { name: "Dogs" });
    expect(active).toHaveAttribute("aria-current", "page");
    expect(active.className).toContain("bg-sd-sky-tint");
  });

  it("offers staff search from desktop and phone", () => {
    const onOpenSearch = vi.fn();
    renderToolbar({ onOpenSearch });
    const actions = screen.getAllByRole("button", { name: "Search" });
    expect(actions).toHaveLength(1);
    for (const action of actions) fireEvent.click(action);
    expect(onOpenSearch).toHaveBeenCalledTimes(1);
  });

  it("keeps every destination and New booking available in the compact Inbox", () => {
    const onNewBooking = vi.fn();
    renderToolbar({ onNewBooking }, { route: "/inbox" });
    const menu = screen.getByRole("button", { name: "New" });
    fireEvent.click(menu);
    const compactNav = screen.getByRole("navigation", { name: "Primary" });
    for (const item of PRIMARY_NAV) {
      expect(within(compactNav).getByRole("link", { name: item.label })).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole("button", { name: "New booking" }));
    expect(onNewBooking).toHaveBeenCalledTimes(1);
    expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  it("fires the New booking and New customer handlers", () => {
    const onNewBooking = vi.fn();
    const onNewClient = vi.fn();
    renderToolbar({ onNewBooking, onNewClient });
    fireEvent.click(screen.getByRole("button", { name: "New booking (press N)" }));
    expect(onNewBooking).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "New" }));
    fireEvent.click(screen.getByRole("button", { name: "New customer" }));
    expect(onNewClient).toHaveBeenCalledTimes(1);
  });

  it("opens the tools menu with Needs Attention and Settings", () => {
    renderToolbar();
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    const menu = screen.getByRole("group", { name: "Account menu" });
    expect(within(menu).getByRole("link", { name: "Needs Attention" })).toBeInTheDocument();
    expect(within(menu).getByRole("link", { name: "Settings" })).toBeInTheDocument();
  });

  it("keeps the badge counts in the Inbox and Customers accessible names", () => {
    unreadState.unread = 12;
    signupState.count = 2;
    renderToolbar();
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(
      within(nav).getByRole("link", { name: "Inbox — 12 unread conversations" }),
    ).toBeInTheDocument();
    expect(
      within(nav).getByRole("link", {
        name: "Customers — 2 sign-ups waiting for approval",
      }),
    ).toBeInTheDocument();
  });
});

describe("Shared staff navigation", () => {
  it("shows all five phone tabs and keeps full counts accessible", () => {
    signupState.count = 102;
    unreadState.unread = 4;
    renderStrip({ route: "/humans" });
    expect(screen.getAllByRole("link").map(link => link.textContent.trim())).toEqual([
      "Today", "Bookings", "Dogs", "Customers 99+", "Inbox 4",
    ]);
    expect(screen.getByRole("link", { name: /Customers — 102 sign-ups/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Inbox — 4 unread conversations/ })).toBeVisible();
  });

  it("groups reports, tools and online account actions and restores focus", () => {
    const onSignOut = vi.fn();
    renderToolbar({ isOnline: true, user: { name: "Staff" }, onSignOut });
    const trigger = screen.getByRole("button", { name: "Account menu" });
    fireEvent.click(trigger);
    const group = screen.getByRole("group", { name: "Account menu" });
    expect(within(group).getAllByRole("link")[0]).toHaveAttribute("href", "/reports");
    expect(within(group).getByRole("link", { name: "Customer Portal" })).toHaveAttribute("href", "/book");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(group).not.toBeInTheDocument();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("switches menus and starts dog creation without showing offline logout", () => {
    const onNewDog = vi.fn();
    renderToolbar({ onNewDog });
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.queryByText("Log out")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "New" }));
    expect(screen.queryByText("Reports")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "New dog" }));
    expect(onNewDog).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("group")).toBeNull();
  });
});
