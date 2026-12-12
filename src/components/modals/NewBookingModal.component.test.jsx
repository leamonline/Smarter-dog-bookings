// Cold-start booking-flow audit fixes A & C.
//
// Fix A (continuity): when staff step out of the wizard to create a new
// dog/human, the wizard now hands its in-progress draft up (captureDraft) and,
// on return, re-hydrates from `initialEntries` so the just-created dog is
// pre-selected — no re-search, no lost date/slot.
//
// Fix C (truthful toast): the modal awaits the real save and only reports
// success once `onAdd` resolves { ok: true }. A rejected save (e.g. a
// capacity/duplicate race after the client preflight) surfaces in-modal and
// keeps the wizard open instead of toasting a false success.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { ToastProvider } from "../../contexts/ToastContext.jsx";
import { NewBookingModal } from "./NewBookingModal.jsx";

// Avoid the trusted-contacts network fetch the owner effect would otherwise
// fire; an empty result skips the notify-recipient picker (the cold-start case).
vi.mock("../../supabase/hooks/humans/useTrustedContacts", () => ({
  fetchTrustedContactsForHuman: vi.fn().mockResolvedValue({ trustedContacts: [] }),
}));

const luna = {
  id: "dog-luna",
  name: "Luna",
  breed: "Poodle",
  size: "small",
  humanId: "Emma Wilson",
  _humanId: "emma-id",
  alerts: [],
};

// A far-future date keeps the past-date confirm dialog out of the way
// regardless of when the suite runs; it's "open" purely via dayOpenState.
const OPEN_DATE = "2099-01-05";

function renderModal(overrides = {}) {
  const props = {
    onClose: vi.fn(),
    onAdd: vi.fn().mockResolvedValue({ ok: true }),
    dogs: {},
    humans: {},
    dogsByHumanId: {},
    ensureDogsForHumans: vi.fn(),
    bookingsByDate: {},
    dayOpenState: { [OPEN_DATE]: true },
    daySettings: {},
    onOpenAddDog: vi.fn(),
    onOpenNewClient: vi.fn(),
    initialDateStr: OPEN_DATE,
    initialSlot: "09:00",
    onSearchDogs: vi.fn(),
    isSearchingDogs: false,
    ...overrides,
  };
  render(
    <ToastProvider>
      <NewBookingModal {...props} />
    </ToastProvider>,
  );
  return props;
}

// Choose the method in the drawer, then create the booking with one action.
async function confirmWithMethod(method) {
  if (method) {
    const picker = await screen.findByRole("combobox", { name: "Customer confirmation" });
    const option = Array.from(picker.options).find((item) => method.test(item.text));
    fireEvent.change(picker, { target: { value: option.value } });
  }
  fireEvent.click(await screen.findByRole("button", { name: /book & send confirmation|create .*booking/i }));
}

const resumeEntry = {
  dog: luna,
  humanKey: "Emma Wilson",
  service: "full-groom",
  addons: [],
};

describe("NewBookingModal — cold-start continuity (Fix A)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("hydrates a pre-selected dog from initialEntries instead of a fresh search", async () => {
    renderModal({ initialEntries: [resumeEntry] });
    // The just-created dog is selected straight away…
    expect(await screen.findByRole("combobox", { name: "Service for Luna" })).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: /service for luna/i }),
    ).toBeInTheDocument();
    // …so the dog-search input is no longer shown.
    expect(
      screen.queryByPlaceholderText(/start typing a dog's name/i),
    ).not.toBeInTheDocument();
  });

  it("forwards to the New Client wizard when 'New customer' is clicked", () => {
    const props = renderModal();
    // "New customer" appears by the search field (and again in the no-results
    // panel); each hands off to the wizard. Clicking one is enough.
    const buttons = screen.getAllByRole("button", { name: "New customer" });
    expect(buttons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(buttons[0]);
    expect(props.onOpenNewClient).toHaveBeenCalledTimes(1);
    // The parent owns closing the booking modal, not this component.
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it("hands the in-progress draft (date + slot) up when '+ New Dog' is clicked", () => {
    const props = renderModal();
    // "+ New Dog" lives in the no-results panel — the resting state is the
    // two-avenue choice (search / New customer) — so run a failed search first.
    fireEvent.change(screen.getByPlaceholderText(/start typing a dog's name/i), {
      target: { value: "zzz" },
    });
    fireEvent.click(screen.getByRole("button", { name: "+ New Dog" }));
    expect(props.onOpenAddDog).toHaveBeenCalledTimes(1);
    expect(props.onOpenAddDog).toHaveBeenCalledWith(
      expect.objectContaining({
        dateStr: OPEN_DATE,
        slot: "09:00",
        entries: [],
        owner: null,
      }),
    );
    // It must NOT close the wizard itself — the parent parks the booking.
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it("carries the known owner into the draft when '+ New Dog' is clicked before a dog is picked", async () => {
    // Cold-start gap: staff have created the customer (so initialHumanId is
    // known) but no dog is selected yet. The captured draft must still carry
    // that owner so AddDogModal opens owner-locked — no re-search of the
    // customer they just made.
    const owner = { id: "emma-id", fullName: "Emma Wilson", phone: "+447700900111" };
    const props = renderModal({
      initialHumanId: "emma-id",
      humans: { "emma-id": owner },
    });

    fireEvent.click(await screen.findByRole("button", { name: "+ New Dog" }));

    expect(props.onOpenAddDog).toHaveBeenCalledTimes(1);
    expect(props.onOpenAddDog).toHaveBeenCalledWith(
      expect.objectContaining({
        entries: [],
        owner: expect.objectContaining({ id: "emma-id", label: "Emma Wilson" }),
      }),
    );
  });
});

describe("NewBookingModal — truthful save (Fix C)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("keeps the wizard open and shows the error when the save is rejected", async () => {
    const onAdd = vi.fn().mockResolvedValue({
      ok: false,
      error: "That slot just filled up — please pick another time.",
    });
    const props = renderModal({ initialEntries: [resumeEntry], onAdd });

    await confirmWithMethod();

    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/just filled up/i)).toBeInTheDocument();
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it("does not treat a no-show in that slot as the dog already being booked", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    renderModal({
      initialEntries: [resumeEntry],
      onAdd,
      bookingsByDate: {
        [OPEN_DATE]: [{
          id: "missed",
          slot: "09:00",
          status: "No-show",
          _dogId: "dog-luna",
          dogName: "Luna",
          size: "small",
        }],
      },
    });

    await confirmWithMethod();

    expect(screen.queryByText(/already booked/i)).not.toBeInTheDocument();
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
  });

  it("shows a receipt only after the save resolves ok", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    const props = renderModal({ initialEntries: [resumeEntry], onAdd });

    await confirmWithMethod();

    expect(await screen.findByRole("heading", { name: "Booking created" })).toBeInTheDocument();
    expect(props.onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(props.onClose).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});

// Book another for owner (audit friction C-2): the second booking (e.g. a 4th
// dog on a different date for the same new customer) used to start cold — the
// wizard closed and the owner had to be found again. The success toast now
// offers "Book another for {owner}", which re-opens a fresh booking pre-filled
// with that owner.
describe("NewBookingModal — book another for owner (C-2)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("offers 'Book another for {owner}' after a successful save", async () => {
    const onBookAnother = vi.fn();
    const props = renderModal({
      initialEntries: [resumeEntry],
      // Reachable, so the automatic confirmation is not blocked.
      humans: { "emma-id": { id: "emma-id", name: "Emma", fullName: "Emma Wilson", phone: "+447700900123", whatsapp: true } },
      onBookAnother,
      onAdd: vi.fn().mockResolvedValue({ ok: true }),
    });

    await confirmWithMethod();

    const again = (await screen.findAllByRole("button", { name: /book another for emma/i }))[0];
    // The receipt stays open until staff dismiss it or book another.
    expect(props.onClose).not.toHaveBeenCalled();

    fireEvent.click(again);
    expect(onBookAnother).toHaveBeenCalledWith("emma-id");
  });
});

// The visible method is part of the draft; no second confirmation is needed.
describe("NewBookingModal — confirmation method", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the booking summary and message choice before saving", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    renderModal({ initialEntries: [resumeEntry], onAdd });

    expect(await screen.findByRole("heading", { name: "Ready to book" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Customer confirmation" })).toHaveValue("auto");
    expect(screen.getByText("Guide total: £42+")).toBeInTheDocument();
    expect(screen.getByText(/Uses the first available method when sending/i)).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
    await confirmWithMethod();
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Send a booking confirmation?")).not.toBeInTheDocument();
  });

  it("defaults to 'auto' when staff just confirm", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    renderModal({ initialEntries: [resumeEntry], onAdd });

    await confirmWithMethod();

    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    const bookings = onAdd.mock.calls[0][0];
    expect(bookings[0].confirmation_channel).toBe("auto");
  });

  it("stamps the chosen channel on the booking", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    renderModal({ initialEntries: [resumeEntry], onAdd });

    await confirmWithMethod(/whatsapp/i);

    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    expect(onAdd.mock.calls[0][0][0].confirmation_channel).toBe("whatsapp");
  });

  it("carries 'none' through when staff choose not to send", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    renderModal({ initialEntries: [resumeEntry], onAdd });

    await confirmWithMethod(/don't send/i);

    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    expect(onAdd.mock.calls[0][0][0].confirmation_channel).toBe("none");
  });
});

describe("NewBookingModal — inline confirmation recovery", () => {
  // The preferred service is the profile's preferred method of contact
  // (humans.whatsapp). It is saved as 'auto' so the server routes each recipient
  // by that same rule, keeping the SMS route for anyone not on WhatsApp.
  it.each([[true, "WhatsApp"], [false, "SMS"]])("shows the profile's preference (whatsapp=%s → %s) and saves it as auto", async (whatsapp, label) => {
    const stored = [];
    renderModal({
      initialEntries: [resumeEntry],
      humans: { owner: { id: "emma-id", fullName: "Emma Wilson", phone: "+447700900123", whatsapp } },
      onAdd: async (rows) => { stored.push(...structuredClone(rows)); return { ok: true, bookings: stored }; },
    });
    expect(await screen.findByText(`Send via preferred service - [${label}]`)).toBeInTheDocument();
    expect(screen.getByText(/Follows the preferred method of contact on the customer's profile/)).toBeInTheDocument();
    await confirmWithMethod();
    await screen.findByRole("heading", { name: "Booking created" });
    expect(stored).toHaveLength(1);
    expect(stored[0].confirmation_channel).toBe("auto");
  });

  it("shows SMS, not WhatsApp, for a customer who sent STOP on WhatsApp", async () => {
    renderModal({ initialEntries: [resumeEntry], humans: { owner: {
      id: "emma-id", phone: "+447700900123", whatsapp: true, whatsappOptedOut: true,
    } } });
    expect(await screen.findByText("Send via preferred service - [SMS]")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Book & send confirmation" })).toBeEnabled();
  });

  it("does not invent a preference without a contact record", async () => {
    renderModal({ initialEntries: [resumeEntry] });
    expect(await screen.findByText("Send via preferred service - [not known]")).toBeInTheDocument();
  });

  // An owner nobody can reach must not block the automatic choice: the
  // recipient picker comes after it, and a trusted contact chosen there is
  // still confirmed (the server resolves 'auto' for each recipient).
  it("lets an unreachable owner's booking reach the recipient picker and confirm a trusted contact", async () => {
    const stored = [];
    renderModal({
      initialEntries: [resumeEntry],
      humans: { owner: {
        id: "emma-id", fullName: "Emma Wilson", phone: null, email: null, whatsapp: true,
        trustedContacts: [{ id: "trusted-id", fullName: "Sam Trusted", relationship: "partner" }],
      } },
      onAdd: async (rows) => { stored.push(...structuredClone(rows)); return { ok: true, bookings: stored }; },
    });
    expect(await screen.findByText("Send via preferred service - [no contact method]")).toBeInTheDocument();
    expect(screen.getByText(/owner can't be reached on WhatsApp, SMS or email/)).toBeInTheDocument();
    const book = screen.getByRole("button", { name: "Book & send confirmation" });
    expect(book).toBeEnabled();
    fireEvent.click(book);
    expect(await screen.findByRole("heading", { name: "Who should we notify?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: /Sam Trusted/i }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm booking" }));
    await screen.findByRole("heading", { name: "Booking created" });
    expect(stored).toHaveLength(1);
    expect(stored[0].confirmation_channel).toBe("auto");
    expect(stored[0].notify_human_ids).toContain("trusted-id");
  });

  it("keeps extras in a saved agreed price instead of using the guide", async () => {
    renderModal({ initialEntries: [{ ...resumeEntry, dog: { ...luna, customPrice: 55 }, addons: ["Flea Bath"] }] });
    expect(await screen.findByText("Agreed total: £65")).toBeInTheDocument();
    expect(screen.queryByText(/Final price may vary/)).not.toBeInTheDocument();
  });

  it("collapses the chosen appointment and lets staff edit without losing the draft", async () => {
    renderModal({ initialEntries: [resumeEntry] });
    expect(await screen.findByRole("region", { name: "Selected appointment time" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next month" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Customer confirmation" }), { target: { value: "sms" } });
    fireEvent.click(screen.getByRole("button", { name: "Change date or time" }));
    expect(screen.getByRole("button", { name: "Next month" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Keep selected date and time" }));
    expect(screen.getByRole("combobox", { name: "Customer confirmation" })).toHaveValue("sms");
    expect(screen.getByRole("combobox", { name: "Service for Luna" })).toHaveValue("full-groom");
  });

  it.each(["auto", "whatsapp", "sms", "email", "none"])("creates rows with the visible %s choice", async (channel) => {
    const savedRows = [];
    const onAdd = vi.fn(async (rows) => {
      savedRows.push(...structuredClone(rows));
      return { ok: true };
    });
    renderModal({ initialEntries: [resumeEntry], onAdd });
    const picker = await screen.findByRole("combobox", { name: "Customer confirmation" });
    fireEvent.change(picker, { target: { value: channel } });
    fireEvent.click(screen.getByRole("button", {
      name: channel === "none" ? "Create booking" : "Book & send confirmation",
    }));
    await waitFor(() => expect(savedRows).toHaveLength(1));
    expect(savedRows[0]).toMatchObject({
      confirmation_channel: channel, _dogId: luna.id, _bookingDate: OPEN_DATE,
    });
  });

  it("stays open when staff dismiss during a save, then shows the receipt", async () => {
    let finishSave;
    const onAdd = vi.fn(() => new Promise((resolve) => { finishSave = resolve; }));
    const props = renderModal({ initialEntries: [resumeEntry], onAdd });
    await confirmWithMethod(/sms/i);
    expect(await screen.findByRole("button", { name: "Creating booking…" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Close new booking" }));
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(props.onClose).not.toHaveBeenCalled();
    finishSave({ ok: true, bookings: [{ id: "saved-real-id" }] });
    expect(await screen.findByRole("heading", { name: "Booking created" })).toBeInTheDocument();
    expect(screen.getByText("Luna · Monday 5 January · 9:00am")).toBeInTheDocument();
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it("blocks an explicit channel this customer cannot use", async () => {
    renderModal({ initialEntries: [resumeEntry], humans: { owner: {
      id: "emma-id", fullName: "Emma Wilson",
      phone: "+447700900123", whatsapp: true, whatsappOptedOut: true, email: "owner@example.test",
    } } });
    const picker = await screen.findByRole("combobox", { name: "Customer confirmation" });
    fireEvent.change(picker, { target: { value: "whatsapp" } });
    expect(screen.getByRole("button", { name: "Book & send confirmation" })).toBeDisabled();
    expect(screen.getByText(/unavailable in this customer's contact settings/)).toBeInTheDocument();
    fireEvent.change(picker, { target: { value: "sms" } });
    expect(screen.getByRole("button", { name: "Book & send confirmation" })).toBeEnabled();
  });

  it("parks and restores the chosen confirmation option", async () => {
    const props = renderModal({ initialEntries: [resumeEntry] });
    fireEvent.change(await screen.findByRole("combobox", { name: "Customer confirmation" }), { target: { value: "none" } });
    fireEvent.click(screen.getByRole("button", { name: "+ Add another dog" }));
    fireEvent.mouseDown(screen.getByText("+ New dog for Emma Wilson"));
    expect(props.onOpenAddDog).toHaveBeenCalledWith(expect.objectContaining({ confirmationChannel: "none" }));
  });

  it("reopens a parked draft on the saved confirmation option", async () => {
    renderModal({ initialEntries: [resumeEntry], initialConfirmationChannel: "email" });
    expect(await screen.findByRole("combobox", { name: "Customer confirmation" })).toHaveValue("email");
    expect(screen.getByRole("button", { name: "Book & send confirmation" })).toBeEnabled();
  });

  it("uses the configured guide price passed into the review", async () => {
    renderModal({
      initialEntries: [resumeEntry],
      configPricing: { "full-groom": { small: 4400 } },
    });
    expect(await screen.findByText("Guide total: £44+")).toBeInTheDocument();
  });

  it("keeps the selected method after a rejected save and prevents repeat submission while saving", async () => {
    let finishSave;
    const onAdd = vi.fn(() => new Promise((resolve) => { finishSave = resolve; }));
    const props = renderModal({ initialEntries: [resumeEntry], onAdd });
    await confirmWithMethod(/email/i);
    expect(screen.getByRole("button", { name: "Creating booking…" })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Customer confirmation" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Creating booking…" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    finishSave({ ok: false, error: "That slot was just taken." });
    expect(await screen.findByText("That slot was just taken.")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Customer confirmation" })).toHaveValue("email");
    expect(screen.getByRole("button", { name: "Book & send confirmation" })).toBeEnabled();
    expect(props.onClose).not.toHaveBeenCalled();
    expect(screen.queryByText("Booking saved — nice one")).not.toBeInTheDocument();
  });

  it("preserves the method when staff cancel a capacity override", async () => {
    const props = renderModal({
      initialEntries: [resumeEntry],
      daySettings: { [OPEN_DATE]: { overrides: { "09:00": { 0: "blocked", 1: "blocked" } } } },
    });
    await confirmWithMethod(/sms/i);
    await screen.findByText("This booking breaks the capacity rule");
    fireEvent.click(screen.getByRole("button", { name: "Pick another time" }));
    expect(screen.getByRole("combobox", { name: "Customer confirmation" })).toHaveValue("sms");
    expect(props.onAdd).not.toHaveBeenCalled();
  });

  it("updates the guide total to include extras and changed services", async () => {
    renderModal({ initialEntries: [{ ...resumeEntry, addons: ["Flea Bath"] }] });
    const summary = await screen.findByRole("region", { name: "Ready to book" });
    expect(within(summary).getByText("Guide total: £52+")).toBeInTheDocument();
    expect(within(summary).getByText("Flea Bath")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Service for Luna" }), {
      target: { value: "puppy-groom" },
    });
    expect(within(summary).getByText("Guide total: £48")).toBeInTheDocument();
    expect(within(summary).getByText(/Puppy Groom/)).toBeInTheDocument();
  });
});

describe("live calendar link — draftPick", () => {
  const OPEN_DATE_2 = "2099-01-12";

  // The header subtitle is the one live-region that echoes the draft's
  // dog · slot · date. Assert on IT, not on bare text — the TimeSlotPicker
  // renders "9:00am"/"10:30am" as slot buttons too, which would false-pass.
  const getSubtitle = () =>
    Array.from(document.querySelectorAll('[aria-live="polite"]')).find((el) =>
      el.textContent.includes("Luna"),
    );

  const draftProps = () => ({
    onClose: vi.fn(),
    onAdd: vi.fn().mockResolvedValue({ ok: true }),
    dogs: {},
    humans: {},
    dogsByHumanId: {},
    ensureDogsForHumans: vi.fn(),
    bookingsByDate: {},
    dayOpenState: { [OPEN_DATE]: true, [OPEN_DATE_2]: true },
    daySettings: {},
    onOpenAddDog: vi.fn(),
    onOpenNewClient: vi.fn(),
    initialDateStr: OPEN_DATE,
    initialSlot: "09:00",
    initialEntries: [{ dog: luna, humanKey: "Emma Wilson", service: "full-groom", addons: [] }],
    onSearchDogs: vi.fn(),
    isSearchingDogs: false,
  });

  it("applies an incoming draftPick (date + slot) to the in-progress booking", async () => {
    const props = draftProps();
    const view = render(
      <ToastProvider>
        <NewBookingModal {...props} draftPick={null} />
      </ToastProvider>,
    );
    // Seeded state shows in the live header subtitle once entries hydrate.
    await waitFor(() => expect(getSubtitle()?.textContent).toMatch(/9:00am/));

    view.rerender(
      <ToastProvider>
        <NewBookingModal {...props} draftPick={{ dateStr: OPEN_DATE_2, slot: "10:30", nonce: 1 }} />
      </ToastProvider>,
    );
    // New slot + new date land in the subtitle (Mon 12 Jan for 2099-01-12).
    await waitFor(() => expect(getSubtitle()?.textContent).toMatch(/10:30am/));
    expect(getSubtitle()?.textContent).toMatch(/12 Jan/);
  });

  it("a date-only pick clears the chosen slot", async () => {
    const props = draftProps();
    const view = render(
      <ToastProvider>
        <NewBookingModal {...props} draftPick={null} />
      </ToastProvider>,
    );
    await waitFor(() => expect(getSubtitle()?.textContent).toMatch(/9:00am/));
    view.rerender(
      <ToastProvider>
        <NewBookingModal {...props} draftPick={{ dateStr: OPEN_DATE_2, slot: "", nonce: 2 }} />
      </ToastProvider>,
    );
    await waitFor(() => expect(getSubtitle()?.textContent).toMatch(/12 Jan/));
    expect(getSubtitle()?.textContent).not.toMatch(/9:00am/);
  });

  it("reports the draft's real target upward via onDraftTargetChange", async () => {
    const onDraftTargetChange = vi.fn();
    const props = { ...draftProps(), onDraftTargetChange };
    render(
      <ToastProvider>
        <NewBookingModal {...props} draftPick={null} />
      </ToastProvider>,
    );
    // Prefilled open (initialDateStr + initialSlot) reports immediately.
    await waitFor(() =>
      expect(onDraftTargetChange).toHaveBeenCalledWith({ dateStr: OPEN_DATE, slot: "09:00" }),
    );
  });
});

// A dog whose record carries no size used to be booked silently as "small"
// (issue #683). bookings.size drives the capacity engine AND
// validate_booking_capacity, so an actually-large dog counted as one seat is an
// overbook neither can detect — and the modal had no size control at all, so
// nobody was ever asked. Staff must choose; nothing may be assumed on their
// behalf.
describe("NewBookingModal — a dog with no recorded size (#683)", () => {
  beforeEach(() => vi.clearAllMocks());

  const unsized = { ...luna, id: "dog-nosize", name: "Pip", size: null };
  const unsizedEntry = { dog: unsized, humanKey: "Emma Wilson", service: "full-groom", addons: [] };

  it("says the size is not set instead of showing a size the record lacks", async () => {
    renderModal({ initialEntries: [unsizedEntry] });
    expect(await screen.findByRole("combobox", { name: "Service for Pip" })).toBeInTheDocument();
    expect(screen.getByText(/size not set/i)).toBeInTheDocument();
    // "Small" exists only as an option to choose — the dog is not labelled it.
    // (The old behaviour rendered a "small" badge for this dog.)
    expect(screen.getByRole("combobox", { name: /set pip's size/i })).not.toHaveValue("small");
    expect(screen.getByRole("option", { name: "Small" }).selected).toBe(false);
  });

  it("offers staff an explicit size choice", async () => {
    renderModal({ initialEntries: [unsizedEntry] });
    const picker = await screen.findByRole("combobox", { name: /set pip's size/i });
    expect(picker).toBeInTheDocument();
    // Nothing is pre-selected — a default is exactly what caused the defect.
    expect(picker).toHaveValue("");
  });

  it("refuses to save until a size is chosen, naming the dog", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    renderModal({ initialEntries: [unsizedEntry], onAdd });
    fireEvent.click(await screen.findByRole("button", { name: /book & send confirmation/i }));
    expect(await screen.findByText(/set pip's size/i)).toBeInTheDocument();
    // Critically: no booking was written with a guessed size.
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("writes the size staff actually chose, not a default", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    renderModal({ initialEntries: [unsizedEntry], onAdd });
    const picker = await screen.findByRole("combobox", { name: /set pip's size/i });
    fireEvent.change(picker, { target: { value: "large" } });
    await confirmWithMethod();
    await waitFor(() => expect(onAdd).toHaveBeenCalled());
    const written = onAdd.mock.calls[0][0];
    const rows = Array.isArray(written) ? written : [written];
    expect(rows[0].size).toBe("large");
  });
});

describe("NewBookingModal — explicit booking decisions (#1003)", () => {
  it("explains that a time is needed beside the disabled confirmation", () => {
    renderModal({ initialEntries: [resumeEntry], initialSlot: "" });
    const confirm = screen.getByRole("button", { name: "Book & send confirmation" });
    expect(confirm).toBeDisabled();
    expect(confirm).toHaveAccessibleDescription("Choose a time to continue");
  });

  it("requires a separate capacity decision and allows choosing another time", async () => {
    const props = renderModal({
      initialEntries: [resumeEntry],
      daySettings: { [OPEN_DATE]: { overrides: { "09:00": { 0: "blocked", 1: "blocked" } } } },
    });
    await confirmWithMethod();
    await screen.findByText("This booking breaks the capacity rule");
    expect(props.onAdd).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Pick another time" }));
    expect(screen.queryByText("This booking breaks the capacity rule")).not.toBeInTheDocument();
    expect(props.onAdd).not.toHaveBeenCalled();
  });
});

describe("NewBookingModal — Book from Inbox prefill", () => {
  beforeEach(() => vi.clearAllMocks());

  const milo = {
    id: "dog-milo",
    name: "Milo",
    breed: "Cockapoo",
    size: "medium",
    humanId: "Emma Wilson",
    _humanId: "emma-id",
    alerts: [],
  };

  it("seeds every chosen dog with its service, and keeps the WhatsApp confirmation", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    renderModal({
      onAdd,
      initialHumanId: "emma-id",
      dogsByHumanId: { "emma-id": [luna, milo] },
      initialDogs: [
        { dogId: "dog-luna", service: "bath-and-brush" },
        { dogId: "dog-milo", service: "full-groom" },
      ],
      initialConfirmationChannel: "whatsapp",
      sourceConversationId: "conv-emma",
      sourceHumanId: "emma-id",
    });

    expect(await screen.findByRole("combobox", { name: "Service for Luna" })).toHaveValue("bath-and-brush");
    expect(screen.getByRole("combobox", { name: "Service for Milo" })).toHaveValue("full-groom");
    expect(screen.getByRole("combobox", { name: "Customer confirmation" })).toHaveValue("whatsapp");

    await confirmWithMethod();
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    const bookings = onAdd.mock.calls[0][0];
    expect(bookings.map((booking) => booking.confirmation_channel)).toEqual(["whatsapp", "whatsapp"]);
    // Each booking records the chat it came from, for the thread's staff note.
    expect(bookings.map((booking) => booking.whatsapp_conversation_id)).toEqual(["conv-emma", "conv-emma"]);
  });

  it("does not link the chat when a dog belongs to someone else", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    const otherDog = { ...milo, id: "dog-rex", name: "Rex", _humanId: "other-id", humanId: "Other Person" };
    renderModal({
      onAdd,
      initialHumanId: "emma-id",
      dogsByHumanId: { "emma-id": [luna], "other-id": [otherDog] },
      initialEntries: [
        { dog: luna, humanKey: "Emma Wilson", service: "full-groom", addons: [] },
        { dog: otherDog, humanKey: "Other Person", service: "full-groom", addons: [] },
      ],
      sourceConversationId: "conv-emma",
      sourceHumanId: "emma-id",
    });

    await confirmWithMethod();
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    const written = onAdd.mock.calls[0][0];
    const rows = Array.isArray(written) ? written : [written];
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((booking) => booking.whatsapp_conversation_id === undefined)).toBe(true);
  });

  it("does not link the chat after the drawer was resumed for another customer", async () => {
    const onAdd = vi.fn().mockResolvedValue({ ok: true });
    const otherDog = { ...milo, id: "dog-rex", name: "Rex", _humanId: "other-id", humanId: "Other Person" };
    renderModal({
      onAdd,
      // A park/resume moved the drawer to customer B; the chat is still A's.
      initialHumanId: "other-id",
      dogsByHumanId: { "other-id": [otherDog] },
      initialEntries: [{ dog: otherDog, humanKey: "Other Person", service: "full-groom", addons: [] }],
      sourceConversationId: "conv-emma",
      sourceHumanId: "emma-id",
    });

    await confirmWithMethod();
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    const written = onAdd.mock.calls[0][0];
    const rows = Array.isArray(written) ? written : [written];
    expect(rows.every((booking) => booking.whatsapp_conversation_id === undefined)).toBe(true);
  });

  it("asks for the owner's dogs and waits for them before seeding", async () => {
    const ensureDogsForHumans = vi.fn();
    renderModal({
      ensureDogsForHumans,
      initialHumanId: "emma-id",
      initialDogs: [{ dogId: "dog-luna", service: "full-groom" }],
    });

    expect(ensureDogsForHumans).toHaveBeenCalledWith(["emma-id"]);
    expect(screen.queryByRole("combobox", { name: "Service for Luna" })).not.toBeInTheDocument();
  });
});

describe("Staff appointment shortcuts", () => {
  it("finds a time for the previous dog and service, then waits for staff confirmation", async () => {
    const props = renderModal({
      initialDateStr: "", initialSlot: "", initialDogId: luna.id,
      initialService: "bath-and-brush", dogs: { Luna: luna },
    });
    fireEvent.click(await screen.findByRole("button", { name: /find next available appointment/i }));
    fireEvent.click(await screen.findByRole("button", { name: /next available ·/i }));
    expect(screen.getByRole("region", { name: "Selected appointment time" })).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Service for Luna" })).toHaveValue("bath-and-brush");
    expect(props.onAdd).not.toHaveBeenCalled();
  });

  it("repeats only the submitted dog and treatment from a successful receipt", async () => {
    const onRebook = vi.fn();
    renderModal({
      initialEntries: [{ ...resumeEntry, service: "bath-and-brush" }],
      humans: { Emma: { id: "emma-id", name: "Emma", phone: "+447700900123", whatsapp: true } },
      onRebook,
    });
    await confirmWithMethod();
    fireEvent.click(await screen.findByRole("button", { name: /book again with the same service/i }));
    expect(onRebook).toHaveBeenCalledWith({
      dateStr: "", slot: "", initialHumanId: "emma-id", initialDogId: luna.id,
      initialService: "bath-and-brush", initialAddons: [],
    });
  });
});
