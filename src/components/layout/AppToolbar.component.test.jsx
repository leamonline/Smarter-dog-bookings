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
  it("only labels the intended sample preview, keeping both wordmarks", () => {
    const standard = renderToolbar();
    expect(screen.queryByText("Demo")).not.toBeInTheDocument();
    standard.unmount();

    renderToolbar({ showSamplePreviewLabel: true });
    expect(screen.getAllByText("Demo")).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: "Smarter Dog home" })).toHaveLength(2);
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
    expect(actions).toHaveLength(2);
    for (const action of actions) fireEvent.click(action);
    expect(onOpenSearch).toHaveBeenCalledTimes(2);
  });

  it("keeps every destination and New booking available in the compact Inbox", () => {
    const onNewBooking = vi.fn();
    renderToolbar({ onNewBooking }, { route: "/inbox" });
    const menu = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menu);
    const compactNav = screen.getAllByRole("navigation", { name: "Primary" })[1];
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
    fireEvent.click(screen.getByRole("button", { name: "New customer" }));
    expect(onNewClient).toHaveBeenCalledTimes(1);
  });

  it("opens the tools menu with Needs Attention and Settings", () => {
    renderToolbar();
    fireEvent.click(screen.getByRole("button", { name: "Tools and settings" }));
    const menu = screen.getByRole("menu", { name: "Tools and settings" });
    expect(within(menu).getByRole("button", { name: "Needs Attention" })).toBeInTheDocument();
    expect(within(menu).getByRole("button", { name: "Settings" })).toBeInTheDocument();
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

describe("MobileNavStrip", () => {
  it("puts New booking between Bookings and Inbox and retains the active tint", () => {
    const onNewBooking = vi.fn();
    renderStrip({ onNewBooking });
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect([...nav.querySelectorAll("a, button")].map((control) => control.textContent.trim())).toEqual([
      "Today", "Bookings", "New", "Inbox", "More",
    ]);
    const today = within(nav).getByRole("link", { name: "Today" });
    expect(today).toHaveAttribute("aria-current", "page");
    expect(today.className).toContain("bg-sd-sky-tint");
    fireEvent.click(within(nav).getByRole("button", { name: "New booking" }));
    expect(onNewBooking).toHaveBeenCalledTimes(1);
  });

  it("shows the current secondary destination and sign-ups in More, returning focus on Escape", () => {
    signupState.count = 3;
    renderStrip({ route: "/humans/1" });
    const more = screen.getByRole("button", { name: "More" });
    expect(more).toHaveAttribute("aria-current", "true");
    expect(within(more).getByText("3")).toBeVisible();
    fireEvent.click(more);
    const customers = screen.getByRole("link", { name: "Customers — 3 sign-ups waiting for approval" });
    expect(customers).toHaveAttribute("aria-current", "page");
    expect(customers.className).toContain("bg-sd-sky-tint");
    for (const name of ["Dogs", "Reports", "Needs Attention", "Settings", "Customer Portal"]) {
      expect(screen.getByRole("link", { name })).toBeInTheDocument();
    }
    expect(screen.queryByText("Week overview")).toBeNull();
    expect(screen.queryByRole("button", { name: "Log out" })).toBeNull();
    customers.focus();
    fireEvent.keyDown(customers, { key: "Escape" });
    expect(more).toHaveFocus();
    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(customers).not.toBeInTheDocument();
  });

  it("closes More after navigating and exposes account actions only when online", () => {
    const onNewClient = vi.fn();
    const onSignOut = vi.fn();
    renderStrip({ onNewClient, onSignOut, isOnline: true, user: {} });
    const more = screen.getByRole("button", { name: "More" });
    fireEvent.click(more);
    fireEvent.click(screen.getByRole("link", { name: "Dogs" }));
    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(more).toHaveAttribute("aria-current", "true");
    fireEvent.click(more);
    fireEvent.click(screen.getByRole("button", { name: "New customer" }));
    expect(onNewClient).toHaveBeenCalledTimes(1);
    fireEvent.click(more);
    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("carries the unread badge into the Inbox tab's accessible name", () => {
    unreadState.unread = 3;
    renderStrip();
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(
      within(nav).getByRole("link", { name: "Inbox — 3 unread conversations" }),
    ).toBeInTheDocument();
  });
});
