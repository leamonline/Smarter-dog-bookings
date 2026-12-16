import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as careRepo from "../../../../supabase/repositories/staffDogCareRepo";
import { CareReview } from "./CareReview.jsx";
import { useStaffDogCare } from "../../../../supabase/hooks/useStaffDogCare";
import { StaffCare } from "../../../StaffCare.jsx";
import { suggestCare } from "./careSuggestion";

vi.mock("../../../../supabase/client", () => ({ supabase: null }));

const dogs = [{ id: "luna", name: "Luna" }, { id: "biscuit", name: "Biscuit" }];
const bookings = [
  { id: "a", dogId: "luna", date: "2026-12-23", slot: "09:30" },
  { id: "b", dogId: "biscuit", date: "2026-12-24", slot: "11:30" },
];
function Harness({ content, id, visits = bookings, latest = true }) {
  const care = useStaffDogCare(dogs.map(dog => dog.id));
  return (
    <>
      <textarea aria-label="Reply" defaultValue="My unsent reply" />
      <CareReview message={{ content, id }} suggestion={suggestCare(content)[0]}
        latest={latest} dogs={dogs} bookings={visits} care={care} todayStr="2026-12-16" />
      <StaffCare dogId="luna" bookingId="a" />
      <StaffCare dogId="luna" bookingId="other" />
      <StaffCare dogId="luna" />
      <StaffCare dogId="biscuit" bookingId="b" />
    </>
  );
}
const button = name => screen.getByRole("button", { name });
const change = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const approve = () => button("Approve & save");

describe("private inbox review", () => {
  it("keeps a visit-specific edit private, refuses a stale booking and undoes just the approved row", async () => {
    const content = "Leave Luna’s ears longer.";
    const { rerender } = render(<Harness content={content} id="msg1" />);
    fireEvent.click(button("Review grooming note"));
    expect(approve()).toBeDisabled();
    expect(screen.getByLabelText("Dog for note")).toHaveValue("luna");
    expect(screen.queryByRole("option", { name: /11:30/ })).toBeNull();
    change("Edit private note", "Keep ears long");
    change("Applies to", "a");
    rerender(<Harness content={content} id="msg1" visits={[]} />);
    expect(approve()).toBeDisabled();
    expect(screen.getByLabelText("Edit private note")).toHaveValue("Keep ears long");
    rerender(<Harness content={content} id="msg1" />);
    await waitFor(() => expect(approve()).toBeEnabled());
    fireEvent.click(approve());
    expect(await screen.findByText(/Grooming note saved for Luna/)).toBeVisible();
    expect(await screen.findByText("Keep ears long", { selector: "div" })).toBeVisible();
    expect(screen.getAllByText("Keep ears long")).toHaveLength(1);
    expect(screen.getByLabelText("Reply")).toHaveValue("My unsent reply");
    fireEvent.click(button("Undo"));
    await waitFor(() => expect(screen.queryByText(/This appointment only/)).toBeNull());
    expect(await screen.findByLabelText("Edit private note")).toHaveValue("Keep ears long");
  });

  it("requires explicit welfare approval and shows the edited alert on every Luna visit and her profile", async () => {
    render(<Harness content="Luna has an allergy to oatmeal." id="msg2" />);
    fireEvent.click(button("Review welfare alert"));
    change("Edit private note", "Avoid oatmeal shampoo");
    expect(screen.queryByLabelText("Applies to")).toBeNull();
    fireEvent.click(button("Dismiss"));
    expect(screen.queryByText("Avoid oatmeal shampoo")).toBeNull();
    fireEvent.click(button("Add private note"));
    await waitFor(() => expect(approve()).toBeEnabled());
    fireEvent.click(approve());
    await waitFor(() => expect(screen.getAllByText("Avoid oatmeal shampoo")).toHaveLength(3));
    expect(screen.getByText(/Welfare alert saved for Luna/)).toBeVisible();
    fireEvent.click(button("Undo"));
    await screen.findByLabelText("Edit private note");
  });

  it("keeps the edited private wording on a failed approval", async () => {
    const insert = vi.spyOn(careRepo, "insertCare").mockRejectedValueOnce(new Error("Unavailable"));
    try {
      render(<Harness content="Luna is allergic to oatmeal." id="msg-fail" />);
      fireEvent.click(button("Review welfare alert"));
      change("Edit private note", "Edited privately");
      await waitFor(() => expect(approve()).toBeEnabled());
      fireEvent.click(approve());
      expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t save");
      expect(screen.getByLabelText("Edit private note")).toHaveValue("Edited privately");
      expect(screen.getByLabelText("Reply")).toHaveValue("My unsent reply");
      expect(screen.queryByText(/saved for Luna/)).toBeNull();
    } finally {
      insert.mockRestore();
    }
  });

  it("keeps manual edits when a newer message arrives and requires a dog and scope", async () => {
    const { rerender } = render(<Harness content="Thanks" id="msg3" />);
    fireEvent.click(button("Add private note"));
    change("Edit private note", "Soft brush");
    rerender(<Harness content="Thanks" id="msg3" latest={false} />);
    expect(screen.getByLabelText("Edit private note")).toHaveValue("Soft brush");
    expect(approve()).toBeDisabled();
    change("Dog for note", "luna");
    change("Applies to", "standing");
    await waitFor(() => expect(approve()).toBeEnabled());
    fireEvent.click(approve());
    await waitFor(() => expect(screen.getAllByText("Soft brush")).toHaveLength(3));
    fireEvent.click(button("Undo"));
    await screen.findByLabelText("Edit private note");
  });
});
