import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { BookingCreatedCard } from "./BookingCreatedCard.jsx";

function renderCard(action) {
  return render(
    <MemoryRouter>
      <BookingCreatedCard action={action} dogNamesById={{ "dog-1": "Bella" }} />
    </MemoryRouter>,
  );
}

describe("BookingCreatedCard", () => {
  it("links to the booking deep link that opens its detail modal", () => {
    renderCard({
      id: "a1",
      state: "applied",
      applied_booking_id: "booking-1",
      applied_at: "2026-12-02T10:00:00Z",
      payload: { dog_id: "dog-1", booking_date: "2026-12-08", slot: "09:00" },
    });
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/today?booking=booking-1&date=2026-12-08",
    );
  });

  it("falls back to the dog's page when no booking id was recorded", () => {
    renderCard({
      id: "a2",
      state: "applied",
      applied_booking_id: null,
      payload: { dog_id: "dog-1", booking_date: "2026-12-08" },
    });
    expect(screen.getByRole("link")).toHaveAttribute("href", "/dogs/dog-1");
  });
});
