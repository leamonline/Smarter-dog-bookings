// Component tests for the server-driven Dogs Directory: it renders the
// directoryDogs list in server order (no client re-sort), the A–Z rail disables
// empty letters and reports jumps, the sort/filter/view toggles report changes,
// cards expose independent profile and owner-contact actions, and the
// archived view loads + unarchives.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";

vi.mock("../../contexts/ToastContext.jsx", () => ({
  useToast: () => ({ show: vi.fn() }),
}));

import { SalonProvider } from "../../contexts/SalonContext";

const { DogsView } = await import("./DogsView.jsx");

// Server directory entries carry the joined owner_* fields (ownerFullName/
// ownerPhone), so they resolve without a humans map.
const rex = { id: "d1", name: "Rex", breed: "Boxer", size: "large", age: "3", alerts: [], ownerFullName: "Sarah Jones", ownerPhone: "07700900111" };
const bella = { id: "d2", name: "Bella", breed: "Poodle", size: "small", age: "", alerts: ["Nervous of clippers"], ownerFullName: "Dave Smith", ownerPhone: "07700900112" };

// The view reads shared salon data from SalonContext (Debt 11), so the
// harness provides it the way App.jsx does; unrelated provider props are stubs.
function salonProps(overrides = {}) {
  return {
    dogs: {},
    humans: {},
    bookingsByDate: {},
    daySettings: {},
    dayOpenState: {},
    currentDateStr: "2026-08-10",
    currentDateObj: new Date("2026-08-10T12:00:00"),
    onAdd: vi.fn(),
    onUpdate: vi.fn(),
    onRemove: vi.fn(),
    onUpdateDog: vi.fn(),
    onUpdateHuman: vi.fn(),
    onAddHuman: vi.fn(),
    onAddDog: vi.fn(),
    onOpenHuman: vi.fn(),
    onOpenDog: vi.fn(),
    ...overrides,
  };
}

function renderView(overrides = {}) {
  const props = {
    dogs: {},
    humans: {},
    onOpenDog: vi.fn(),
    onAddDog: vi.fn(),
    onAddHuman: vi.fn(),
    hasMore: false,
    totalCount: 2,
    loadMore: vi.fn(() => Promise.resolve()),
    onSearch: vi.fn(),
    searchQuery: "",
    isSearching: false,
    isInitialLoading: false,
    isOnline: true,
    directoryDogs: [rex, bella], // deliberately not alphabetical
    availableLetters: ["B", "R"],
    sortMode: "name",
    onSortModeChange: vi.fn(),
    filters: { size: null, alert: false, incomplete: false },
    onToggleFilter: vi.fn(),
    activeLetter: null,
    onLetterChange: vi.fn(),
    fetchArchivedDogs: vi.fn(() => Promise.resolve([])),
    onUpdateDog: vi.fn(() => Promise.resolve()),
    ...overrides,
  };
  const { dogs, humans, onOpenDog, onAddDog, onAddHuman, isOnline, ...viewProps } = props;
  render(
    <SalonProvider {...salonProps({ dogs, humans, onOpenDog, onAddDog, onAddHuman, isOnline })}>
      <DogsView {...viewProps} />
    </SalonProvider>,
  );
  return props;
}

describe("DogsView directory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    try {
      localStorage.removeItem("dogsViewMode");
      localStorage.removeItem("dogsDirSort");
    } catch {
      /* ignore */
    }
  });

  it("renders the directory list in the server-provided order", () => {
    renderView();
    const cards = screen.getAllByRole("article");
    expect(cards[0]).toHaveAccessibleName("Rex");
    expect(cards[1]).toHaveAccessibleName("Bella");
  });

  it("disables A–Z letters that have no matches", () => {
    renderView();
    expect(screen.getAllByRole("button", { name: "Jump to the letter A" })[0]).toBeDisabled();
    expect(screen.getAllByRole("button", { name: "Jump to the letter R" })[0]).not.toBeDisabled();
  });

  it("clicking an available letter reports the jump", () => {
    const { onLetterChange } = renderView();
    fireEvent.click(screen.getAllByRole("button", { name: "Jump to the letter B" })[0]);
    expect(onLetterChange).toHaveBeenCalledWith("B");
  });

  it("labels the count as 'matching' (not 'registered') when only a letter filter is active", () => {
    renderView({ activeLetter: "B", totalCount: 2 });
    expect(screen.getByText("2 matching dogs")).toBeInTheDocument();
    expect(screen.queryByText("2 dogs registered")).not.toBeInTheDocument();
  });

  it("the sort toggle marks the active mode and switches on click", () => {
    const { onSortModeChange } = renderView();
    expect(screen.getByRole("button", { name: "Name" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Recently added" }));
    expect(onSortModeChange).toHaveBeenCalledWith("recent");
  });

  it("Load more is the fallback and calls loadMore", () => {
    const { loadMore } = renderView({ hasMore: true });
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(loadMore).toHaveBeenCalled();
  });

  it("opens the profile from anywhere on the card except its own controls", () => {
    const { onOpenDog } = renderView({ directoryDogs: [bella] });
    const article = screen.getByRole("article", { name: "Bella" });
    const phone = within(article).getByRole("link", { name: "07700900112" });
    const message = within(article).getByRole("link", { name: "Message Dave Smith on WhatsApp" });
    const alert = within(article).getByRole("button", { name: "High-risk alert: Nervous of clippers" });

    for (const link of [phone, message]) link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(phone);
    fireEvent.click(message);
    fireEvent.click(alert);
    fireEvent.click(within(article).getByText("Nervous of clippers"));
    expect(onOpenDog).not.toHaveBeenCalled();

    fireEvent.click(within(article).getByText("Dave Smith"));
    expect(onOpenDog).toHaveBeenCalledTimes(1);
    fireEvent.click(article);
    expect(onOpenDog).toHaveBeenCalledTimes(2);
    expect(onOpenDog).toHaveBeenLastCalledWith("d2");
  });

  it("opens the profile once from the name, the card's one profile button", () => {
    const { onOpenDog } = renderView({ directoryDogs: [rex] });
    const profile = screen.getByRole("button", { name: "View profile for Rex" });
    expect(profile).toHaveTextContent(/^Rex$/);
    expect(profile).toHaveAttribute("data-profile-dog-id", "d1");
    expect(screen.queryByText("View profile")).not.toBeInTheDocument();
    fireEvent.click(profile);
    expect(onOpenDog).toHaveBeenCalledTimes(1);
  });

  it("presents the page heading and controls as one directory shell", () => {
    renderView();
    const shell = screen.getByTestId("dogs-directory-shell");

    expect(within(shell).getByRole("heading", { name: "Dogs Directory" })).toBeInTheDocument();
    expect(within(shell).getByRole("searchbox", { name: "Search dogs by name, breed or owner" })).toBeInTheDocument();
    expect(within(shell).getByRole("group", { name: "Filter dogs" })).toBeInTheDocument();
    expect(within(shell).getByRole("group", { name: "Sort dogs" })).toBeInTheDocument();
    expect(within(shell).getByRole("group", { name: "Directory view" })).toBeInTheDocument();
  });

  it("keeps every control out of the profile button, so each is reachable", () => {
    renderView({ directoryDogs: [bella] });
    const card = screen.getByRole("article", { name: "Bella" });
    expect(card.querySelector("button a, button button, a a, a button")).toBeNull();
    expect(card.closest("a, button")).toBeNull();
  });

  it("puts the owner and their contact actions in the right-hand column", () => {
    renderView({ directoryDogs: [rex] });
    const card = screen.getByRole("article", { name: "Rex" });
    const contact = within(card).getByTestId("dog-card-contact");

    expect(within(contact).getByText("Owner")).toBeInTheDocument();
    expect(within(contact).getByText("Sarah Jones")).toBeInTheDocument();
    expect(within(contact).getByRole("link", { name: "07700900111" })).toBeInTheDocument();
    expect(within(contact).getByRole("link", { name: "Message Sarah Jones on WhatsApp" })).toHaveTextContent("Message");
  });

  it("uses a neutral identity mark while preserving the written size", () => {
    renderView({ directoryDogs: [rex] });
    const card = screen.getByRole("article", { name: "Rex" });

    expect(within(card).getByTestId("dog-size-mark")).toHaveClass("bg-brand-ink/5");
    expect(within(card).getByTestId("dog-size-label")).toHaveTextContent(/^LLarge$/);
    expect(within(card).getByTestId("dog-size-label")).toHaveAttribute("title", "Large");
  });

  it("footer shows loaded-of-total", () => {
    renderView({ totalCount: 5 });
    expect(screen.getByText("Showing 2 of 5 dogs")).toBeInTheDocument();
  });

  it("shows the owner's phone and WhatsApp links on a card", () => {
    renderView({ directoryDogs: [rex] });
    expect(screen.getByRole("link", { name: "07700900111" })).toHaveAttribute("href", "tel:+447700900111");
    expect(screen.getByRole("link", { name: "Message Sarah Jones on WhatsApp" })).toHaveAttribute(
      "href",
      "https://wa.me/447700900111",
    );
  });

  it("opens the full alert list from the triangle and closes it again", () => {
    renderView({ directoryDogs: [{ ...bella, alerts: ["Sensitive paws", "Bites / Nips"] }] });
    const alert = screen.getByRole("button", { name: "High-risk alert: Bites / Nips, Sensitive paws" });
    expect(alert).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(alert);
    expect(alert).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(
      expect.arrayContaining(["Bites / Nips", "Sensitive paws"]),
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByText("Sensitive paws")).not.toBeInTheDocument();

    fireEvent.click(alert);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByText("Sensitive paws")).not.toBeInTheDocument();
  });

  it.each([
    [["Bites / Nips"], "high", "High-risk alert: Bites / Nips"],
    [["Sensitive paws"], "care", "Take care: Sensitive paws"],
  ])("marks %s as %s in words as well as colour", (alerts, level, name) => {
    renderView({ directoryDogs: [{ ...bella, alerts }] });
    const alert = screen.getByRole("button", { name });
    expect(within(alert).getByTestId("dog-alert-badge")).toHaveAttribute("data-level", level);
  });

  it("shows no triangle for a dog without alerts", () => {
    renderView({ directoryDogs: [rex] });
    expect(screen.queryByTestId("dog-alert-badge")).not.toBeInTheDocument();
  });

  it("carries the full text of a truncated line in its title", () => {
    const breed = "Cavalier King Charles Spaniel";
    renderView({ directoryDogs: [{ ...rex, breed, ownerFullName: "Alexandria Featherstonehaugh" }] });
    expect(screen.getByText(breed)).toHaveAttribute("title", breed);
    expect(screen.getByText(breed)).toHaveClass("truncate");
    expect(screen.getByText("Alexandria Featherstonehaugh")).toHaveAttribute("title", "Alexandria Featherstonehaugh");
  });

  it("says so when an owner has no phone, and offers no message button", () => {
    renderView({ directoryDogs: [{ ...rex, ownerPhone: "" }] });
    expect(screen.getByText("No phone")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Message/ })).not.toBeInTheDocument();
  });

  it.each([
    ["small", "small"],
    ["medium", "medium"],
    ["large", "large"],
    [null, "unknown"],
  ])("renders the %s silhouette with written size", (size, tone) => {
    renderView({ directoryDogs: [{ ...rex, size, name: `Dog ${tone}` }] });
    const card = screen.getByRole("article", { name: `Dog ${tone[0].toUpperCase()}${tone.slice(1)}` });
    expect(within(card).getByTestId("dog-size-mark")).toHaveAttribute("data-size-tone", tone);
    const written = tone === "unknown" ? "Size unknown" : `${size[0].toUpperCase()}${size.slice(1)}`;
    expect(within(card).getByText(written)).toBeInTheDocument();
  });

  it("keeps alert, incomplete, owner contact and profile actions independent", () => {
    const { onOpenDog } = renderView({ directoryDogs: [{ ...bella, size: null }] });
    const card = screen.getByRole("article", { name: "Bella" });
    expect(within(card).getByText("Incomplete")).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: "High-risk alert: Nervous of clippers" })).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: "07700900112" })).toBeInTheDocument();
    fireEvent.click(within(card).getByRole("button", { name: "View profile for Bella" }));
    expect(onOpenDog).toHaveBeenCalledWith("d2");
  });

  it("preserves breed, age and the resolved owner label", () => {
    renderView({ directoryDogs: [rex] });
    const card = screen.getByRole("article", { name: "Rex" });
    expect(within(card).getByText("Boxer")).toBeInTheDocument();
    expect(within(card).getByText("3 yrs")).toBeInTheDocument();
    expect(within(card).getByText("Sarah Jones")).toBeInTheDocument();
  });

  it("preserves the explicit missing-owner state", () => {
    renderView({ directoryDogs: [{ ...rex, ownerFullName: "", ownerPhone: "" }] });
    const card = screen.getByRole("article", { name: "Rex" });
    expect(within(card).getByText("Unknown owner")).toBeInTheDocument();
    expect(within(card).queryByRole("link", { name: "07700900111" })).not.toBeInTheDocument();
  });

  it("preserves the owner skeleton while the humans map is unavailable", () => {
    renderView({
      directoryDogs: [{ id: "d4", name: "Scout", breed: "Spaniel", size: "medium", age: "2", alerts: [], humanId: "h4" }],
      humans: {},
    });
    const card = screen.getByRole("article", { name: "Scout" });
    expect(card.querySelector(".animate-skeleton-pulse")).toBeInTheDocument();
    expect(within(card).queryByText("Unknown owner")).not.toBeInTheDocument();
  });

  it("gives every direct dog-card action a 44px touch target", () => {
    renderView({ directoryDogs: [bella] });
    const card = screen.getByRole("article", { name: "Bella" });
    expect(within(card).getByRole("link", { name: "07700900112" })).toHaveClass("pointer-coarse:before:-top-3.5", "pointer-coarse:before:-bottom-3");
    expect(within(card).getByRole("link", { name: "Message Dave Smith on WhatsApp" })).toHaveClass("pointer-coarse:min-h-11");
    expect(within(card).getByRole("button", { name: "High-risk alert: Nervous of clippers" })).toHaveClass("size-11");
  });

  it("flags a dog missing size or breed as Incomplete (and a complete dog isn't)", () => {
    renderView({
      directoryDogs: [{ id: "d3", name: "Patch", breed: "", size: null, alerts: [], ownerFullName: "Sam Lee", ownerPhone: "" }],
    });
    expect(within(screen.getByRole("article", { name: "Patch" })).getByText("Incomplete")).toBeInTheDocument();
  });

  it("a complete dog shows no Incomplete badge", () => {
    renderView({ directoryDogs: [rex] });
    expect(within(screen.getByRole("article", { name: "Rex" })).queryByText("Incomplete")).not.toBeInTheDocument();
  });

  it("the grid/list view toggle switches mode and persists it", () => {
    renderView();
    expect(screen.getByRole("button", { name: "Grid" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "List" }));
    expect(screen.getByRole("button", { name: "List" })).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem("dogsViewMode")).toBe("list");
    const rexCard = screen.getByRole("article", { name: "Rex" });
    expect(within(rexCard).getByTestId("dog-size-mark")).toHaveAttribute("data-size-tone", "large");
    expect(within(rexCard).getByText("Large")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View profile for Rex" })).toBeInTheDocument();
  });

  it("the size filter chip toggles the server-side filter and reflects active state", () => {
    const { onToggleFilter } = renderView({ filters: { size: "small", alert: false, incomplete: false } });
    expect(screen.getByRole("button", { name: "Small" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Large" }));
    expect(onToggleFilter).toHaveBeenCalledWith("size", "large");
  });

  it("the alert and incomplete chips toggle their server-side filters", () => {
    const { onToggleFilter } = renderView();
    fireEvent.click(screen.getByRole("button", { name: "Has alert" }));
    expect(onToggleFilter).toHaveBeenCalledWith("alert");
    fireEvent.click(screen.getByRole("button", { name: "Incomplete profile" }));
    expect(onToggleFilter).toHaveBeenCalledWith("incomplete");
  });

  it("an active filter is listed in the footer", () => {
    renderView({ filters: { size: "large", alert: true, incomplete: false }, totalCount: 4 });
    expect(screen.getByText(/Showing 2 of 4 dogs · Large, Has alert/)).toBeInTheDocument();
  });

  it.each(["grid", "list"])("keeps archived Dog identity and actions in independent %s rows", async (mode) => {
    const archivedDog = { id: "d9", name: "Max", breed: "Lab", size: "large", age: "4", alerts: [], ownerFullName: "Old Owner", ownerPhone: "" };
    const fetchArchivedDogs = vi.fn(() => Promise.resolve([archivedDog]));
    renderView({ fetchArchivedDogs });

    if (mode === "list") fireEvent.click(screen.getByRole("button", { name: "List" }));
    fireEvent.click(screen.getByRole("button", { name: "Show archived" }));

    const article = await screen.findByRole("article", { name: "Max" });
    const primary = within(article).getByTestId("dog-card-primary");
    const secondary = within(article).getByTestId("dog-card-secondary-actions");

    expect(within(primary).getByTestId("dog-size-mark")).toHaveAttribute("data-size-tone", "large");
    expect(within(primary).getByText("Max")).toBeInTheDocument();
    expect(within(primary).getByText("Lab")).toBeInTheDocument();
    expect(within(primary).getByText("4 yrs")).toBeInTheDocument();
    expect(within(primary).getByText("Large")).toBeInTheDocument();
    expect(within(primary).getByRole("button", { name: "View profile for Max" })).toBeInTheDocument();
    expect(within(primary).queryByRole("button", { name: "Unarchive" })).not.toBeInTheDocument();

    expect(secondary).toHaveClass("w-full");
    expect(within(secondary).getByRole("button", { name: "Unarchive" })).toHaveClass("min-h-11");
  });

  it("Show archived loads the archived set and unarchive calls onUpdateDog", async () => {
    const archivedDog = { id: "d9", name: "Max", breed: "Lab", size: "large", alerts: [], ownerFullName: "Old Owner", ownerPhone: "" };
    const fetchArchivedDogs = vi.fn(() => Promise.resolve([archivedDog]));
    const { onOpenDog, onUpdateDog } = renderView({ fetchArchivedDogs });

    fireEvent.click(screen.getByRole("button", { name: "List" }));
    fireEvent.click(screen.getByRole("button", { name: "Show archived" }));
    expect(fetchArchivedDogs).toHaveBeenCalled();

    // The archived card arrives once the fetch resolves.
    const article = await screen.findByRole("article", { name: "Max" });
    const profile = within(article).getByRole("button", { name: "View profile for Max" });
    const unarchive = within(article).getByRole("button", { name: "Unarchive" });
    expect(unarchive).not.toHaveClass("absolute");
    expect(unarchive).toHaveClass("min-h-11");

    fireEvent.click(profile);
    expect(onOpenDog).toHaveBeenCalledWith("d9");
    fireEvent.click(unarchive);
    expect(onUpdateDog).toHaveBeenCalledWith("d9", { archivedAt: null });
    expect(onOpenDog).toHaveBeenCalledTimes(1);
  });
});
