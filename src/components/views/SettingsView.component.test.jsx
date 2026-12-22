// Guard tests for the unified Settings save model (P1 batch C): switching
// tabs while an explicit-save tab has unsaved edits must warn first.

import { act, render as rtlRender, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../contexts/ToastContext.jsx", () => ({
  useToast: () => ({ show: vi.fn(), dismiss: vi.fn() }),
}));
vi.mock("../../supabase/client", () => ({ supabase: null }));

import { SettingsView } from "./SettingsView.jsx";

let goBack;
function Address() {
  const navigate = useNavigate();
  goBack = () => act(async () => { navigate(-1); });
  return <output data-testid="address">{useLocation().pathname}</output>;
}
const address = () => screen.getByTestId("address").textContent;

// The view reads its section from the address, so it always needs a router.
function render(ui, at = "/settings") {
  return rtlRender(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route path="/settings/:section?" element={ui} />
      </Routes>
      <Address />
    </MemoryRouter>,
  );
}

function setViewportMobile(mobile) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: mobile && query === "(max-width: 767px)",
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

const baseProps = () => ({
  config: { businessName: "My Salon", businessPhone: "", businessEmail: "", businessAddress: "" },
  onUpdateConfig: vi.fn().mockResolvedValue({ ok: true }),
  user: { email: "a@b.com" },
  staffProfile: { id: "s1", display_name: "Sarah", phone: "" },
  bookingRulesConfirmed: true,
  canEdit: true,
});

describe("SettingsView unsaved-changes guard", () => {
  beforeEach(() => setViewportMobile(false));

  it("warns before leaving a tab with unsaved edits, and 'Keep editing' stays put", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} />);

    await user.click(screen.getByRole("tab", { name: "Your Account" }));
    await user.type(screen.getByPlaceholderText("e.g. Sarah"), "!");
    await user.click(screen.getByRole("tab", { name: /booking rules/i }));

    expect(screen.getByText(/discard unsaved changes/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /keep editing/i }));
    expect(screen.queryByText(/discard unsaved changes/i)).not.toBeInTheDocument();
    // still on Account with the edit intact
    expect(screen.getByDisplayValue("Sarah!")).toBeInTheDocument();
  });

  it("'Discard changes' leaves the dirty tab and switches", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} />);

    await user.click(screen.getByRole("tab", { name: "Your Account" }));
    await user.type(screen.getByPlaceholderText("e.g. Sarah"), "!");
    await user.click(screen.getByRole("tab", { name: /booking rules/i }));
    await user.click(screen.getByRole("button", { name: /discard changes/i }));

    expect(screen.getByText(/upcoming policy/i)).toBeInTheDocument();
  });

  it("switches freely when there are no unsaved edits", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} />);

    await user.click(screen.getByRole("tab", { name: /booking rules/i }));
    expect(screen.queryByText(/discard unsaved changes/i)).not.toBeInTheDocument();
    expect(screen.getByText(/upcoming policy/i)).toBeInTheDocument();
  });

  it("keeps the desktop tab order and moves from Hours to Holidays with ArrowRight", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} />);

    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      "Your Business",
      "Hours & Closures",
      "Holidays",
      "Your Account",
      "Services & Pricing",
      "Booking Rules",
      "Capacity Engine",
      "Customer Portal",
      "Notifications",
      "AI Messaging",
      "Calendar Sync",
    ]);

    await user.click(screen.getByRole("tab", { name: "Hours & Closures" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Holidays" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Holidays" })).toHaveFocus();
  });

  it("keeps every section in the mobile header and uses the existing dirty-state guard", async () => {
    setViewportMobile(true);
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} />);

    expect(screen.getByRole("tablist", { name: "Settings sections" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Your Account" }));
    await user.type(screen.getByPlaceholderText("e.g. Sarah"), "!");
    await user.click(screen.getByRole("tab", { name: "Booking Rules" }));
    expect(screen.getByText(/discard unsaved changes/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(screen.getByRole("tab", { name: "Your Account" })).toHaveAttribute("aria-selected", "true");
  });
});

describe("SettingsView Team tab", () => {
  beforeEach(() => setViewportMobile(false));

  it("is hidden from staff", () => {
    render(<SettingsView {...baseProps()} staffProfile={{ id: "s1", role: "staff", display_name: "Sam" }} />);
    expect(screen.queryByRole("tab", { name: "Team" })).not.toBeInTheDocument();
  });

  it("appears for an owner straight after Your Account, and opens the add-a-team-member form", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} staffProfile={{ id: "s1", role: "owner", display_name: "Leam" }} />);

    const labels = screen.getAllByRole("tab").map((t) => t.textContent);
    expect(labels[labels.indexOf("Your Account") + 1]).toBe("Team");

    await user.click(screen.getByRole("tab", { name: "Team" }));
    expect(screen.getByText("Add a team member")).toBeInTheDocument();
  });
});

describe("SettingsView addresses", () => {
  beforeEach(() => setViewportMobile(false));
  const selected = () => screen.getByRole("tab", { selected: true }).textContent;

  it("opens the section named in the address", () => {
    render(<SettingsView {...baseProps()} />, "/settings/notifications");
    expect(selected()).toBe("Notifications");
    expect(screen.getByText("What we send and when")).toBeInTheDocument();
  });

  it("still opens Your Business at plain /settings", () => {
    render(<SettingsView {...baseProps()} />);
    expect(selected()).toBe("Your Business");
    expect(address()).toBe("/settings");
  });

  it("gives every section its own address", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} staffProfile={{ id: "s1", role: "owner", display_name: "Leam" }} />);
    const seen = new Set();
    for (const tab of screen.getAllByRole("tab").reverse()) {
      await user.click(tab);
      expect(tab).toHaveAttribute("aria-selected", "true");
      seen.add(address());
    }
    expect(seen.size).toBe(12);
  });

  it("goes back to the previous section with the browser's Back", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} />, "/settings/capacity");
    await user.click(screen.getByRole("tab", { name: "Notifications" }));
    await goBack();
    expect(selected()).toBe("Capacity Engine");
  });

  it.each(["/settings/nonsense", "/settings/team"])("sends staff from %s to plain /settings", (at) => {
    render(<SettingsView {...baseProps()} />, at);
    expect(address()).toBe("/settings");
    expect(selected()).toBe("Your Business");
  });

  it("asks before Back throws away unsaved edits, and 'Keep editing' puts the address right", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} />, "/settings/capacity");
    await user.click(screen.getByRole("tab", { name: "Your Account" }));
    await user.type(screen.getByPlaceholderText("e.g. Sarah"), "!");

    await goBack();
    expect(screen.getByText(/discard unsaved changes/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue("Sarah!")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(address()).toBe("/settings/account");
    expect(screen.getByDisplayValue("Sarah!")).toBeInTheDocument();

    await goBack();
    await user.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(address()).toBe("/settings/capacity");
    expect(selected()).toBe("Capacity Engine");
    expect(screen.queryByText(/discard unsaved changes/i)).not.toBeInTheDocument();
  });

  it("offers the same sections in the phone picker, behind the same guard", async () => {
    const user = userEvent.setup();
    render(<SettingsView {...baseProps()} />);
    const picker = screen.getByRole("combobox", { name: "Settings section" });
    expect([...picker.options].map((o) => o.text)).toEqual(screen.getAllByRole("tab").map((t) => t.textContent));

    await user.selectOptions(picker, "Your Account");
    expect(address()).toBe("/settings/account");
    await user.type(screen.getByPlaceholderText("e.g. Sarah"), "!");
    await user.selectOptions(picker, "Notifications");
    await user.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(picker).toHaveDisplayValue("Your Account");
    expect(address()).toBe("/settings/account");
  });
});
