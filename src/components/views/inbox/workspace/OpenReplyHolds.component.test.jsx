import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ rpc: null }));
vi.mock("../../../../supabase/client", () => ({ supabase: { rpc: (...args) => db.rpc(...args) } }));
vi.mock("../../../../supabase/refreshOnResume.js", () => ({ registerResume: () => () => {} }));

const { OpenReplyHolds } = await import("./OpenReplyHolds.jsx");

const row = (id, overrides = {}) => ({
  attempt_id: id, request_id: `r-${id}`, channel: "sms", kind: "typed", human_id: `h-${id}`, conversation_id: `c-${id}`,
  customer_name: `Customer ${id}`, body: `Words ${id}`, staff_name: "Sam", created_at: "2027-01-01T10:00:00Z",
  sender: "finished", provider: "unknown", delivery: "unknown", can_stop: false, can_confirm: false,
  owner_exit_from: "2027-01-01T10:10:00Z", history: [], ...overrides,
});

function show(holds, props = {}) {
  let open = holds;
  db.rpc = vi.fn(async (name) => {
    if (name === "list_staff_reply_holds") return { data: open, error: null };
    open = open.slice(1);
    return { data: { state: "closed" }, error: null };
  });
  const handlers = { onOpenChat: vi.fn(), onSettled: vi.fn() };
  render(<OpenReplyHolds conversations={[]} {...handlers} {...props} />);
  return handlers;
}

describe("OpenReplyHolds", () => {
  it("shows nothing when no reply is unclear", async () => {
    show([]);
    await waitFor(() => expect(db.rpc).toHaveBeenCalled());
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("lets the owner find and settle a first text with no chat in the list, without sending anything", async () => {
    const { onSettled } = show([row("1")], { isOwner: true });
    fireEvent.click(await screen.findByRole("button", { name: "1 reply to check" }));
    const dialog = screen.getByRole("dialog", { name: "Replies to check" });
    expect(within(dialog).getByText("Customer 1")).toBeInTheDocument();
    expect(within(dialog).getByText("Words 1")).toBeInTheDocument();
    expect(within(dialog).queryByRole("button", { name: "Open chat" })).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "Carry on without knowing" }));
    fireEvent.change(within(dialog).getByLabelText(/Your reason/), { target: { value: "Phoned them" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Accept the risk" }));
    expect(await within(dialog).findByText("Nothing left to check.")).toBeInTheDocument();
    expect(onSettled).toHaveBeenCalledTimes(1);
    expect(new Set(db.rpc.mock.calls.map((call) => call[0]))).toEqual(new Set(["list_staff_reply_holds", "accept_staff_reply_risk"]));
  });

  it("opens the chat a hold belongs to, and finds an in-app one by customer", async () => {
    const { onOpenChat } = show([row("1"), row("2", { channel: "app", conversation_id: null })], {
      conversations: [{ id: "c-1", human_id: "h-1" }, { id: "app:2", human_id: "h-2" }],
    });
    fireEvent.click(await screen.findByRole("button", { name: "2 replies to check" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Open chat" })[1]);
    expect(onOpenChat).toHaveBeenCalledWith("app:2");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
