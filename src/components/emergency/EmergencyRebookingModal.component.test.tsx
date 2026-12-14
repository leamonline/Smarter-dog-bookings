import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { OverlayProvider } from "react-aria";
import { SalonProvider } from "../../contexts/SalonContext";
import { ToastProvider } from "../../contexts/ToastContext.jsx";
import { BOOKING_STATUS, DOG_SIZE } from "../../constants/salon";
import { resetDemoEmergencyRebookingStore } from "../../engine/emergencyRebooking";
import { BookingGridControls } from "../dashboard/BookingGridControls.jsx";
import { EmergencyRebookingModal } from "./EmergencyRebookingModal.jsx";
import type { Booking, Dog, Human } from "../../types/index";

const HUMANS: Record<string, Human> = {
  "h-1": {
    id: "h-1",
    fullName: "Sarah Connor",
    name: "Sarah",
    surname: "Connor",
    phone: "07700900333",
    sms: true,
    whatsapp: true,
    email: "sarah@example.test",
    fb: "",
    insta: "",
    tiktok: "",
    address: "",
    notes: "",
    historyFlag: "",
    reminderHours: 24,
    reminderChannels: ["whatsapp"],
    trustedIds: [],
    trustedContacts: [],
  },
};

const DOGS: Record<string, Dog> = {
  "d-1": {
    id: "d-1",
    name: "Rex",
    breed: "Spaniel",
    age: "3",
    size: DOG_SIZE.SMALL,
    humanId: "h-1",
    _humanId: "h-1",
    alerts: [],
    groomNotes: "",
    customPrice: undefined,
  },
};

const BOOKINGS_BY_DATE: Record<string, Booking[]> = {
  "2099-07-06": [
    {
      id: "b-101",
      dogName: "Rex",
      breed: "Spaniel",
      size: DOG_SIZE.SMALL,
      service: "full-groom",
      owner: "Sarah Connor",
      status: BOOKING_STATUS.BOOKED,
      slot: "09:00",
      addons: [],
      pickupBy: "",
      payment: "Deposit Paid",
      confirmed: true,
      dogNameSnapshot: null,
      breedSnapshot: null,
      ownerNameSnapshot: null,
      whatsappConversationId: null,
      whatsappMessageId: null,
      staffCapacityOverride: false,
      staffCapacityOverrideBy: null,
      staffCapacityOverrideAt: null,
      reminderConfirmedAt: null,
      _dogId: "d-1",
      _ownerId: "h-1",
      _pickupById: null,
      _bookingDate: "2099-07-06",
      _groupId: null,
    },
  ],
};

function renderModal(onSelectDate = vi.fn(), onClose = vi.fn()) {
  return render(
    <OverlayProvider>
      <ToastProvider>
        <SalonProvider
          dogs={DOGS}
          humans={HUMANS}
          bookingsByDate={BOOKINGS_BY_DATE}
          daySettings={{
            "2099-07-06": { isOpen: true, overrides: {}, immediateSlots: [], extraSlots: [], closures: [] },
            "2099-07-13": { isOpen: true, overrides: {}, immediateSlots: [], extraSlots: [], closures: [] },
          }}
          dayOpenState={{ "2099-07-06": true, "2099-07-13": true }}
          currentDateStr="2099-07-06"
          currentDateObj={new Date(2099, 6, 6, 12, 0, 0)}
          onAdd={() => {}}
          onUpdate={() => {}}
          onRemove={() => {}}
          onRefreshBookings={() => {}}
          onUpdateDog={() => {}}
          onUpdateHuman={() => {}}
          onOpenHuman={() => {}}
          onOpenDog={() => {}}
        >
          <EmergencyRebookingModal
            defaultDateStr="2099-07-06"
            onSelectDate={onSelectDate}
            onRefreshDiary={() => {}}
            onClose={onClose}
          />
        </SalonProvider>
      </ToastProvider>
    </OverlayProvider>,
  );
}

describe("EmergencyRebookingModal and calendar flag gating", () => {
  afterEach(() => {
    resetDemoEmergencyRebookingStore();
    document.body.style.overflow = "";
  });

  it("hides the Emergency rebooking control when onOpenEmergencyRebooking is omitted (flag off)", () => {
    const view = render(
      <BookingGridControls
        bookingCount={2}
        isOpen
        onOpenDaySettings={() => {}}
        onOpenOverview={() => {}}
        onJumpToNow={() => {}}
        onOpenReminders={() => {}}
        onOpenWaitlist={() => {}}
        onOpenTodos={() => {}}
        onMessageDay={() => {}}
        onOpenEmergencyRebooking={undefined}
      />,
    );
    expect(view.queryByRole("button", { name: /Emergency rebooking/i })).toBeNull();

    view.rerender(
      <BookingGridControls
        bookingCount={2}
        isOpen
        onOpenDaySettings={() => {}}
        onOpenOverview={() => {}}
        onJumpToNow={() => {}}
        onOpenReminders={() => {}}
        onOpenWaitlist={() => {}}
        onOpenTodos={() => {}}
        onMessageDay={() => {}}
        onOpenEmergencyRebooking={() => {}}
      />,
    );
    expect(view.getByRole("button", { name: /Emergency rebooking/i })).toBeInTheDocument();
  });

  it("walks through Stages A -> B -> C -> D, separates message confirmation, and auto-releases on final staff resolution", async () => {
    renderModal();

    // Stage A shows the affected customer & dog
    expect(await screen.findByText(/Sarah Connor · 1 dog/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next: Select replacement dates/i }));

    // Stage B: add replacement Monday 2099-07-13
    const dateInput = screen.getByLabelText(/Add replacement date/i);
    fireEvent.change(dateInput, { target: { value: "2099-07-13" } });
    fireEvent.click(screen.getByRole("button", { name: /Add date/i }));

    await waitFor(() => {
      expect(screen.getByText(/Open diary day/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Next: Review and confirm/i }));

    // Stage C: explicit confirmation toggle required before activation
    const activateBtn = screen.getByRole("button", { name: /Activate emergency closure/i });
    expect(activateBtn).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /I confirm activating this full-day emergency closure/i }));
    expect(activateBtn).toBeEnabled();
    fireEvent.click(activateBtn);

    // Stage D opens with notification confirmation separate
    expect(await screen.findByText(/Review and approve customer invitations/i)).toBeInTheDocument();
    const sendBtn = screen.getByRole("button", { name: /Send approved invitations/i });
    expect(sendBtn).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Confirm sending WhatsApp invitations/i }));
    expect(sendBtn).toBeEnabled();
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByText(/Synthetic invitation path:/i)).toBeInTheDocument();
    });

    // Staff manually rebooks or resolves -> triggers auto-release
    fireEvent.click(screen.getByRole("button", { name: /Manually arrange replacement/i }));
    fireEvent.click(screen.getByRole("button", { name: /Save replacement appointment/i }));

    expect(
      await screen.findByText(/All affected visits have been resolved\. Unused reserved dates have been released automatically/i),
    ).toBeInTheDocument();
  });
});
