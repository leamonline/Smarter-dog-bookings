import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  activateDemoEmergencyClosure,
  approveDemoEmergencyNotifications,
  getDemoEmergencyClosureDashboard,
  resetDemoEmergencyRebookingStore,
} from "../../../engine/emergencyRebooking";
import { BOOKING_STATUS, DOG_SIZE } from "../../../constants/salon";
import { EmergencyRebookPage } from "./EmergencyRebookPage.jsx";
import type { Booking, Dog, Human } from "../../../types/index";

function seedDemoClosure() {
  const humans: Record<string, Human> = {
    "h-1": {
      id: "h-1",
      fullName: "Emma Taylor",
      name: "Emma",
      surname: "Taylor",
      phone: "07700900444",
      sms: true,
      whatsapp: true,
      email: "emma@example.test",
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
  const dogs: Record<string, Dog> = {
    "d-1": {
      id: "d-1",
      name: "Biscuit",
      breed: "Dachshund",
      age: "2",
      size: DOG_SIZE.SMALL,
      humanId: "h-1",
      _humanId: "h-1",
      alerts: [],
      groomNotes: "",
      customPrice: undefined,
    },
    "d-2": {
      id: "d-2",
      name: "Barnaby",
      breed: "Labrador",
      age: "4",
      size: DOG_SIZE.LARGE,
      humanId: "h-1",
      _humanId: "h-1",
      alerts: [],
      groomNotes: "",
      customPrice: undefined,
    },
  };
  const bookingsByDate: Record<string, Booking[]> = {
    "2099-08-03": [
      {
        id: "b-1",
        dogName: "Biscuit",
        breed: "Dachshund",
        size: DOG_SIZE.SMALL,
        service: "full-groom",
        owner: "Emma Taylor",
        status: BOOKING_STATUS.BOOKED,
        slot: "08:30",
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
        _bookingDate: "2099-08-03",
        _groupId: "g-1",
      },
      {
        id: "b-2",
        dogName: "Barnaby",
        breed: "Labrador",
        size: DOG_SIZE.LARGE,
        service: "full-groom",
        owner: "Emma Taylor",
        status: BOOKING_STATUS.BOOKED,
        slot: "11:30",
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
        _dogId: "d-2",
        _ownerId: "h-1",
        _pickupById: null,
        _bookingDate: "2099-08-03",
        _groupId: "g-1",
      },
    ],
  };

  const dash = activateDemoEmergencyClosure(
    {
      bookingsByDate,
      daySettings: {
        "2099-08-03": { isOpen: true, overrides: {}, immediateSlots: [], extraSlots: [], closures: [] },
        "2099-08-10": { isOpen: true, overrides: {}, immediateSlots: [], extraSlots: [], closures: [] },
      },
      dogs,
      humans,
    },
    {
      idempotencyKey: "cust-test-1",
      closureDate: "2099-08-03",
      reasonCode: "staff_sickness",
      replacementDates: [{ date: "2099-08-10" }],
    },
  );
  const approved = approveDemoEmergencyNotifications(dash.closure.id, null)!;
  return {
    closureId: dash.closure.id,
    token: approved.visits[0].demoInvitationToken!,
  };
}

function renderAtToken(token: string, enabledOverride: boolean | undefined = true) {
  return render(
    <MemoryRouter initialEntries={[`/rebook/${token}`]}>
      <Routes>
        <Route
          path="/rebook/:token"
          element={<EmergencyRebookPage enabledOverride={enabledOverride} />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("EmergencyRebookPage", () => {
  afterEach(() => {
    resetDemoEmergencyRebookingStore();
  });

  it("shows uniform unavailable state when feature flag is off or token is unknown", async () => {
    const { token } = seedDemoClosure();
    renderAtToken(token, false);
    expect(await screen.findByText(/Rebooking link unavailable/i)).toBeInTheDocument();

    renderAtToken("unknown-token-value-1234567890", true);
    expect((await screen.findAllByText(/Rebooking link unavailable/i)).length).toBeGreaterThanOrEqual(2);
  });

  it("rebooks a multi-dog visit and automatically releases the closure when final visit resolves", async () => {
    const { closureId, token } = seedDemoClosure();
    renderAtToken(token, true);

    expect(await screen.findByText(/Hi Emma, choose a replacement appointment/i)).toBeInTheDocument();
    expect(screen.getByText(/Time for Biscuit/i)).toBeInTheDocument();
    expect(screen.getByText(/Time for Barnaby/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Confirm replacement appointment/i }));

    expect(await screen.findByText(/Appointment confirmed/i)).toBeInTheDocument();
    await waitFor(() => {
      const dash = getDemoEmergencyClosureDashboard(closureId);
      expect(dash?.closure.status).toBe("resolved");
      expect(dash?.reservations[0].status).toBe("released");
    });
  });

  it("allows 'None of these dates work' and keeps closure active for staff follow-up", async () => {
    const { closureId, token } = seedDemoClosure();
    renderAtToken(token, true);

    expect(await screen.findByText(/Hi Emma, choose a replacement appointment/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /None of these dates work/i }));
    fireEvent.change(screen.getByLabelText(/Any preferred days or notes/i), {
      target: { value: "Away next week" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Ask the salon to contact me/i }));

    expect(await screen.findByText(/We have let the salon know/i)).toBeInTheDocument();
    const dash = getDemoEmergencyClosureDashboard(closureId);
    expect(dash?.closure.status).toBe("active");
    expect(dash?.reservations[0].status).toBe("active");
    expect(dash?.visits[0].resolutionStatus).toBe("none_suitable");
  });
});
