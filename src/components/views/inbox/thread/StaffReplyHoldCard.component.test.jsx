import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StaffReplyHoldCard } from "./StaffReplyHoldCard.jsx";

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();
const makeHold = (overrides = {}) => ({
  attemptId: "a1", requestId: "r1", channel: "whatsapp", kind: "typed", humanId: "h1", conversationId: "c1",
  body: "See you at 10", staffName: "Sam", createdAt: minutesAgo(20), sender: "finished", provider: "unknown",
  delivery: "unknown", canStop: false, canConfirm: false, ownerExitFrom: minutesAgo(10), history: [], ...overrides,
});
const show = (props = {}) => {
  const onAction = props.onAction ?? vi.fn(async () => ({ ok: true, message: "Done" }));
  render(<StaffReplyHoldCard hold={makeHold(props.hold)} {...props} {...{ hold: makeHold(props.hold), onAction }} />);
  return onAction;
};
const button = (name) => screen.queryByRole("button", { name });

describe("StaffReplyHoldCard", () => {
  afterEach(() => { vi.useRealTimers(); });

  it("shows the words, channel, sender and the three facts separately", () => {
    show();
    expect(screen.getByRole("region", { name: "We can’t tell if this reply was sent" })).toBeInTheDocument();
    expect(screen.getByText("See you at 10")).toBeInTheDocument();
    expect(screen.getByText(/WhatsApp · Typed by Sam/)).toBeInTheDocument();
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(["Our system:", "WhatsApp:", "Delivery:"]);
    expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual(["Finished", "No clear answer", "Not known"]);
  });

  it("offers staff only what staff can do", () => {
    show();
    expect(button("Carry on without knowing")).toBeNull();
    expect(button("Stop this reply")).toBeNull();
    expect(button("Confirm and carry on")).toBeNull();
    expect(screen.getByText(/only the owner can lift this hold/)).toBeInTheDocument();
  });

  it("offers Stop before it goes, and Confirm once the server has a match", () => {
    const stop = show({ hold: { sender: "claimed", provider: "not_called", canStop: true, ownerExitFrom: null }, isOwner: true });
    fireEvent.click(button("Stop this reply"));
    expect(stop).toHaveBeenCalledWith("stop", expect.objectContaining({ attemptId: "a1" }), "");
    expect(button("Carry on without knowing")).toBeNull();
  });

  it("will not save an empty note, and sends the words with the question for the owner", async () => {
    const onAction = show();
    fireEvent.click(button("Add a note or ask the owner"));
    fireEvent.click(button("Save and ask the owner"));
    expect(screen.getByRole("textbox", { name: "Note" })).toBeInvalid();
    expect(onAction).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole("textbox", { name: "Note" }), { target: { value: " Rang them, no answer " } });
    fireEvent.click(button("Save and ask the owner"));
    await waitFor(() => expect(onAction).toHaveBeenCalledWith("askOwner", expect.anything(), "Rang them, no answer"));
    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
  });

  it("warns the owner and needs a reason before the risk is accepted", async () => {
    const onAction = show({ isOwner: true, hold: { sender: "permitted" } });
    fireEvent.click(button("Carry on without knowing"));
    expect(screen.getByText(/may still arrive.*could still go out/)).toBeInTheDocument();
    fireEvent.click(button("Accept the risk"));
    expect(onAction).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole("textbox", { name: "Your reason" }), { target: { value: "Spoke to them" } });
    fireEvent.click(button("Accept the risk"));
    await waitFor(() => expect(onAction).toHaveBeenCalledWith("acceptRisk", expect.anything(), "Spoke to them"));
  });

  it("opens the owner's route when the wait ends, without a reload", () => {
    vi.useFakeTimers();
    show({ isOwner: true, hold: { ownerExitFrom: new Date(Date.now() + 30_000).toISOString() } });
    expect(button("Carry on without knowing")).toBeNull();
    act(() => { vi.advanceTimersByTime(31_000); });
    expect(button("Carry on without knowing")).toBeInTheDocument();
  });

  it("says on the card when something did not work, and keeps what was typed", async () => {
    show({ onAction: vi.fn(async () => ({ ok: false, message: "That didn’t save." })) });
    fireEvent.click(button("Add a note or ask the owner"));
    fireEvent.change(screen.getByRole("textbox", { name: "Note" }), { target: { value: "Keep me" } });
    fireEvent.click(button("Save note"));
    expect(await screen.findByRole("alert")).toHaveTextContent("That didn’t save.");
    expect(screen.getByRole("textbox", { name: "Note" })).toHaveValue("Keep me");
  });

  it("lists other messages sent since, so a reminder is not taken for this reply", () => {
    show({ messages: [
      { id: "m1", direction: "outbound", content: "Reminder: Rex tomorrow", sent_at: minutesAgo(5) },
      { id: "m2", direction: "inbound", content: "Got your message", sent_at: minutesAgo(4) },
    ] });
    expect(screen.getByText(/These are not this reply/)).toBeInTheDocument();
    expect(screen.getByText(/Reminder: Rex tomorrow/)).toBeInTheDocument();
    expect(screen.queryByText(/Got your message/)).toBeNull();
  });
});
