// Smoke-level tests for the DogCardModal. The component is 755 LoC
// with 19 useState declarations and pulls in a chain-booking modal
// lazily — the goal here is to lock current behaviour so the upcoming
// extraction can be verified end-to-end, not to cover every branch.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { londonNowParts } from "../../engine/londonTime";
import { ToastProvider } from "../../contexts/ToastContext.jsx";

const fetchReferencePhoto = vi.hoisted(() => vi.fn(async () => null));

vi.mock("../../hooks/useGroomPhotos", () => ({
  useGroomPhotos: () => ({
    fetchReferencePhoto,
    fetchPhotosForDog: vi.fn(() => Promise.resolve([])),
    uploadPhoto: vi.fn(),
    deletePhoto: vi.fn(),
    updatePhotoNotes: vi.fn(),
  }),
}));

const { DogCardModal } = await import("./DogCardModal.jsx");

const dog = {
  id: "dog-1",
  name: "Bella",
  breed: "Cockapoo",
  age: "3 yrs",
  size: "small",
  humanId: "human-1",
  _humanId: "human-1",
  alerts: [],
  groomNotes: "Teddy bear cut, short on ears.",
};

const human = {
  id: "human-1",
  fullName: "Sarah Jones",
  name: "Sarah",
  surname: "Jones",
  phone: "07700900111",
  sms: true,
  whatsapp: true,
  email: "",
  fb: "",
  insta: "",
  tiktok: "",
  address: "",
  notes: "",
  historyFlag: "",
  reminderHours: 24,
  reminderChannels: [],
  trustedIds: [],
  trustedContacts: [],
};

function renderModal(overrides = {}) {
  const onClose = vi.fn();
  const props = {
    dogId: "dog-1",
    onClose,
    onOpenHuman: vi.fn(),
    dogs: { Bella: dog },
    humans: { "Sarah Jones": human },
    onUpdateDog: vi.fn(),
    onUpdateHuman: vi.fn(),
    onAddHuman: vi.fn(),
    onDeleteDog: vi.fn(),
    bookingsByDate: {},
    fetchBookingHistoryForDog: vi.fn(() => Promise.resolve([])),
    fetchDogById: vi.fn(() => Promise.resolve(null)),
    handleAdd: vi.fn(),
    findHumanByFullName: vi.fn(() => null),
    searchHumansByTerm: vi.fn(() => Promise.resolve([])),
    ...overrides,
  };
  const result = render(
    <ToastProvider>
      <DogCardModal {...props} />
    </ToastProvider>,
  );
  return { ...result, onClose, props };
}

describe("DogCardModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the owner's photo of the dog in the header, and no frame without one", () => {
    const { unmount } = renderModal({ dogs: { Bella: { ...dog, photoPath: "dog-1/photo.jpg" } } });
    const header = document.querySelector("header");
    // Offline in tests, so the frame holds the initial in place of the photo.
    expect(header.querySelector("[data-staff-dog-photo]")?.textContent).toBe("B");
    unmount();

    renderModal();
    expect(document.querySelector("[data-staff-dog-photo]")).toBeNull();
  });

  it("renders the dog name and breed in the header on first paint", () => {
    renderModal();
    expect(screen.getByText("Bella")).toBeInTheDocument();
    // Subtitle is "<Breed> · <Age>"; just check the breed is in there.
    expect(screen.getByText(/Cockapoo/)).toBeInTheDocument();
  });

  it("exposes a Close affordance that fires onClose", () => {
    const { onClose } = renderModal();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("entering edit mode reveals an editable name input pre-populated with the dog name", () => {
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: "Edit Bella" }));
    const nameInput = screen.getByRole("textbox", { name: "Dog name" });
    expect(nameInput).toHaveValue("Bella");
  });

  it("opens a grooming-history appointment with its full booking record", async () => {
    const historyBooking = {
      id: "history-1",
      date: "2026-04-20",
      _bookingDate: "2026-04-20",
      _dogId: "dog-1",
      dogName: "Bella",
      service: "full-groom",
      status: "Completed",
      slot: "09:00",
    };
    const onOpenBooking = vi.fn();

    renderModal({
      fetchBookingHistoryForDog: vi.fn(() => Promise.resolve([historyBooking])),
      onOpenBooking,
    });

    fireEvent.click(
      await screen.findByRole("button", {
        name: /^Open appointment on 20 Apr 2026, /,
      }),
    );

    expect(onOpenBooking).toHaveBeenCalledWith("history-1", historyBooking);
  });

  it("keeps alerts, notes and contact actions visible and preselects the dog and owner", async () => {
    const onNewBooking = vi.fn();
    renderModal({ onNewBooking, dogs: { Bella: { ...dog, alerts: ["Sensitive paws"], customPrice: 42.5 } } });
    expect(screen.getByText("Sensitive paws")).toBeVisible();
    expect(screen.getByText(dog.groomNotes)).toBeVisible();
    expect(screen.getByText("£42.50")).toBeVisible();
    expect(screen.getByText("07700 900111")).toBeVisible();
    expect(screen.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+447700900111");
    expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", "https://wa.me/447700900111");
    expect(screen.getByText("Microchip")).not.toBeVisible();
    fireEvent.click(screen.getByText("About Bella"));
    expect(screen.getByText("Microchip")).toBeVisible();
    fireEvent.click(await screen.findByRole("button", { name: "New appointment" }));
    expect(onNewBooking).toHaveBeenCalledWith(human.id, dog.id);
  });

  it("repeats the last completed groom, skipping cancellations and showing recorded payments", async () => {
    const onRepeat = vi.fn();
    const visit = { id: "v", _ownerId: human.id, _dogId: dog.id, date: "2026-09-01", status: "Completed", service: "full-groom", paidAmount: 38.5 };
    const history = [{ ...visit, date: "2026-09-12", status: "Cancelled", paidAmount: null }, visit,
      { ...visit, date: "2026-08-01", status: "Ready for collection" }, { ...visit, date: "2026-07-01" }];
    renderModal({ onRepeat, fetchBookingHistoryForDog: async () => history });
    fireEvent.click(await screen.findByText("Book same service"));
    expect(onRepeat).toHaveBeenCalledWith(visit);
    expect(screen.queryByText(/Usually every/)).toBeNull();
    expect(screen.queryByText("Show 4")).toBeNull();
    expect(screen.getByText("1 Jul 2026")).toBeVisible();
    expect(screen.getAllByText(/Paid £38.50/)).toHaveLength(3);
  });

  it("expands longer lists and opens the current visit ahead of future appointments", async () => {
    const { dateStr } = londonNowParts();
    const current = { id: "active", date: dateStr, status: "Arrived", slot: "09:00", service: "full-groom" };
    const history = Array.from({ length: 4 }, (_, i) => ({
      ...current, id: String(i), status: "Booked", date: `2099-02-0${5 - i}`,
    }));
    const onOpenBooking = vi.fn();
    renderModal({ onOpenBooking, fetchBookingHistoryForDog: async () => [...history, current] });
    expect(await screen.findByText("Today · 09:00")).toBeVisible();
    expect(screen.queryByText("2 Feb 2099")).toBeNull();
    fireEvent.click(screen.getByText("Show 5"));
    expect(screen.getByText("2 Feb 2099")).toBeVisible();
    fireEvent.click(screen.getByText("Open current appointment"));
    expect(onOpenBooking).toHaveBeenCalledWith(current.id, current);
  });

  it("checks today's diary by dog ID when repeat bookings push today outside history", async () => {
    const { dateStr } = londonNowParts();
    const current = { id: "active", _dogId: dog.id, dogName: dog.name, status: "Ready for collection", slot: "10:00" };
    const other = { ...current, id: "other", _dogId: "another-dog" };
    const onOpenBooking = vi.fn();
    renderModal({ onOpenBooking, bookingsByDate: { [dateStr]: [other, current] } });
    fireEvent.click(await screen.findByText("Open collection details"));
    expect(onOpenBooking).toHaveBeenCalledWith(current.id, { ...current, date: dateStr });
  });

  it("follows live check-in, handover and collection while the same profile stays open", async () => {
    const date = londonNowParts().dateStr;
    const visit = { id: "live", _dogId: dog.id, date, status: "Booked", slot: "10:00" };
    const { props, rerender } = renderModal({ onOpenBooking: vi.fn(), fetchBookingHistoryForDog: async () => [visit] });
    await screen.findByRole("button", { name: /Open appointment on/ });
    function update(status, notes) {
      const bookingsByDate = { [date]: [{ ...visit, status, notes }] };
      rerender(<ToastProvider><DogCardModal {...props} bookingsByDate={bookingsByDate} /></ToastProvider>);
    }
    update("Arrived", "New handover");
    expect(screen.getByText("New handover")).toBeVisible();
    expect(screen.getByText("Open current appointment")).toBeVisible();
    update("Ready for collection", "Ready now");
    expect(screen.queryByText("New handover")).toBeNull();
    fireEvent.click(screen.getByText("Open collection details"));
    expect(props.onOpenBooking).toHaveBeenCalledWith("live", expect.objectContaining({ notes: "Ready now" }));
    update("Completed", "");
    expect(screen.queryByText("Open collection details")).toBeNull();
    expect(screen.getAllByRole("button", { name: /Open appointment on/ })).toHaveLength(1);
  });

  it("opens the earliest upcoming booking and avoids repeating a previous owner's groom", async () => {
    const onOpenBooking = vi.fn();
    const next = { id: "next", date: "2099-01-02", slot: "09:00", status: "Reconfirmed" };
    renderModal({ onOpenBooking, onRepeat: vi.fn(), onNewBooking: vi.fn(), fetchBookingHistoryForDog: async () => [
      { ...next, id: "later", date: "2099-02-02" }, next,
      { _dogId: dog.id, _ownerId: "former", service: "full-groom", date: "2025-01-03", status: "Completed" },
    ] });
    fireEvent.click(await screen.findByText(/Manage appointment/));
    expect(onOpenBooking).toHaveBeenCalledWith(next.id, next);
    expect(screen.queryByText("New appointment")).toBeNull();
    expect(screen.queryByText("Book same service")).toBeNull();
  });

  it("does not infer a service from a different date or offer a mismatched repeat", async () => {
    renderModal({
      dogs: { Bella: { ...dog, lastGroomedDate: "2026-02-02" } },
      onRepeat: vi.fn(),
      fetchBookingHistoryForDog: async () => [
        { _dogId: dog.id, _ownerId: human.id, date: "2026-01-01", status: "Completed", service: "full-groom" },
      ],
    });
    expect(await screen.findByText("1 Jan 2026")).toBeVisible();
    expect(screen.getByText("2 Feb 2026")).toBeVisible();
    expect(screen.queryByText("Service")).toBeNull();
    expect(screen.queryByText("Book same service")).toBeNull();
  });

  it("enlarges only a photo from the last groom and keeps visit notes separate", async () => {
    const last = { id: "previous", _dogId: dog.id, date: "2024-01-01", status: "Completed", service: "full-groom" };
    const current = { ...last, id: "current", status: "Arrived", date: londonNowParts().dateStr, notes: "Collect at noon" };
    fetchReferencePhoto.mockResolvedValueOnce({ dogId: dog.id, bookingId: last.id, signedUrl: "/test.jpg" });
    renderModal({ fetchBookingHistoryForDog: async () => [current, last] });
    fireEvent.click(await screen.findByRole("button", { name: "Enlarge last groom photo" }));
    expect(fetchReferencePhoto).toHaveBeenCalledWith(dog.id, last.id);
    expect(screen.getByRole("img", { name: "Last groom" })).toHaveAttribute("src", "/test.jpg");
    fireEvent.click(screen.getByText("Close photo"));
    expect(screen.getByText("This appointment only")).toBeVisible();
    expect(screen.getByText("Collect at noon")).toBeVisible();
    expect(screen.getByText(dog.groomNotes)).toBeVisible();
  });

  it("rejects a mismatched photo and keeps the gallery available", async () => {
    fetchReferencePhoto.mockResolvedValueOnce({ dogId: "other", bookingId: "v", signedUrl: "/wrong.jpg" });
    renderModal({ fetchBookingHistoryForDog: async () => [
      { id: "v", _dogId: dog.id, date: "2024-01-01", status: "Completed" },
    ] });
    await waitFor(() => expect(fetchReferencePhoto).toHaveBeenCalledWith(dog.id, "v"));
    expect(screen.queryByRole("button", { name: "Enlarge last groom photo" })).toBeNull();
    expect(screen.getByText("Photos")).toBeVisible();
  });

  it("groups cautions while keeping separate handling and allergy warnings", () => {
    renderModal({ dogs: { Bella: { ...dog, alerts: ["Sensitive paws", "Bites / Nips", "Fear of dryer", "Allergic to chicken"] } } });
    expect(screen.getByText("Sensitive paws · Fear of dryer")).toBeVisible();
    expect(screen.getByText("Bites / Nips")).toBeVisible();
    expect(screen.getByText("Allergic to chicken")).toBeVisible();
  });

  it("keeps a failed note edit for retry and protects it on close", async () => {
    const { onClose } = renderModal({ onUpdateDog: async () => null });
    fireEvent.click(screen.getByRole("button", { name: "Edit notes" }));
    const field = screen.getByRole("textbox", { name: "Grooming notes" });
    fireEvent.change(field, { target: { value: "Trim tail" } });
    fireEvent.click(screen.getByText("Save Changes"));
    expect(await screen.findByText(/Couldn’t save the profile/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByText("Keep editing"));
    expect(field).toHaveValue("Trim tail");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("changes only notes in the saved dog record from quick edit", async () => {
    let saved = { ...dog, alerts: ["Nervous"] };
    renderModal({ onUpdateDog: async (id, patch) => {
      saved = { ...saved, ...patch, id };
      return saved;
    } });
    fireEvent.click(screen.getByRole("button", { name: "Edit notes" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Grooming notes" }), { target: { value: "Short ears" } });
    fireEvent.click(screen.getByText("Save Changes"));
    expect(await screen.findByText("Dog profile saved")).toBeVisible();
    expect(saved).toEqual({ ...dog, alerts: ["Nervous"], groomNotes: "Short ears" });
  });

  it("archiving from edit mode soft-archives via onUpdateDog and closes", async () => {
    const onUpdateDog = vi.fn(() => Promise.resolve());
    const { onClose } = renderModal({ onUpdateDog });
    fireEvent.click(screen.getByRole("button", { name: "Edit Bella" }));
    fireEvent.click(screen.getByRole("button", { name: "Archive this dog" }));
    expect(onUpdateDog).toHaveBeenCalledWith(
      "dog-1",
      expect.objectContaining({ archivedAt: expect.any(String) }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("still offers a permanent delete as a secondary action in edit mode", () => {
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: "Edit Bella" }));
    expect(screen.getByRole("button", { name: "Delete permanently…" })).toBeInTheDocument();
  });
});
