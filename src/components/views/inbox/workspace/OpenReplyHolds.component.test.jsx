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

  it("settling a hold refreshes the chat staff are looking at by then, not the one they came from", async () => {
    let finish;
    db.rpc = vi.fn((name) => name === "list_staff_reply_holds"
      ? Promise.resolve({ data: [row("1", { can_stop: false, can_confirm: true })], error: null })
      : new Promise((resolve) => { finish = resolve; }));
    const chatA = vi.fn();
    const chatB = vi.fn();
    const view = render(<OpenReplyHolds conversations={[]} onSettled={chatA} />);
    fireEvent.click(await screen.findByRole("button", { name: "1 reply to check" }));
    fireEvent.click(screen.getByRole("button", { name: /confirm/i }));
    fireEvent.keyDown(document, { key: "Escape" });
    view.rerender(<OpenReplyHolds conversations={[]} onSettled={chatB} />);
    finish({ data: { state: "closed" }, error: null });
    await waitFor(() => expect(chatB).toHaveBeenCalledTimes(1));
    expect(chatA).not.toHaveBeenCalled();
  });

  it("keeps the keyboard's place when the last one is settled and the list is closed", async () => {
    show([row("1")], { isOwner: true });
    const opener = await screen.findByRole("button", { name: "1 reply to check" });
    opener.focus();
    fireEvent.click(opener);
    fireEvent.click(screen.getByRole("button", { name: "Carry on without knowing" }));
    fireEvent.change(screen.getByLabelText(/Your reason/), { target: { value: "Phoned them" } });
    fireEvent.click(screen.getByRole("button", { name: "Accept the risk" }));
    await screen.findByText("Nothing left to check.");
    fireEvent.keyDown(document, { key: "Escape" });
    const done = await screen.findByText("No replies left to check.");
    await waitFor(() => expect(done).toHaveFocus());
    fireEvent.blur(done);
    expect(screen.queryByText("No replies left to check.")).toBeNull();
  });

  describe("closing the list while the last one is still being saved", () => {
    async function closeEarly(rest = []) {
      let finish;
      let open = [row("1", { can_confirm: true }), ...rest];
      db.rpc = vi.fn((name) => name === "list_staff_reply_holds"
        ? Promise.resolve({ data: open, error: null })
        : new Promise((resolve) => { finish = (answer) => { if (answer.data) open = rest; resolve(answer); }; }));
      render(<><OpenReplyHolds conversations={[]} /><button type="button">Chat with B</button></>);
      const opener = await screen.findByRole("button", { name: /to check$/ });
      opener.focus();
      fireEvent.click(opener);
      fireEvent.click(screen.getAllByRole("button", { name: /confirm/i })[0]);
      fireEvent.keyDown(document, { key: "Escape" });
      await waitFor(() => expect(opener).toHaveFocus());
      return { finish: (answer = { data: { state: "closed" }, error: null }) => finish(answer), opener };
    }

    it("keeps the keyboard's place when the button then goes", async () => {
      const { finish } = await closeEarly();
      finish();
      const done = await screen.findByText("No replies left to check.");
      await waitFor(() => expect(done).toHaveFocus());
    });

    it("leaves the keyboard alone if staff have moved on", async () => {
      const { finish } = await closeEarly();
      const elsewhere = screen.getByRole("button", { name: "Chat with B" });
      elsewhere.focus();
      finish();
      await waitFor(() => expect(screen.queryByRole("button", { name: /to check$/ })).toBeNull());
      expect(elsewhere).toHaveFocus();
      expect(screen.queryByText("No replies left to check.")).toBeNull();
    });

    it("stays on the button when another reply is left", async () => {
      const two = await closeEarly([row("2")]);
      two.finish();
      await screen.findByRole("button", { name: "1 reply to check" });
      expect(two.opener).toHaveFocus();
    });

    it("stays on the button when saving fails", async () => {
      const failed = await closeEarly();
      failed.finish({ data: null, error: { code: "", message: "Failed to fetch" } });
      await waitFor(() => expect(db.rpc.mock.calls.length).toBeGreaterThan(2));
      expect(failed.opener).toHaveFocus();
    });
  });

  it("says when it could not look, instead of looking like there are none", async () => {
    let answer = { data: null, error: { code: "", message: "Failed to fetch" } };
    db.rpc = vi.fn(async () => answer);
    render(<OpenReplyHolds conversations={[]} />);
    expect(await screen.findByText(/couldn’t check for replies to settle/)).toBeInTheDocument();
    answer = { data: [row("1")], error: null };
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("button", { name: "1 reply to check" })).toBeInTheDocument();
  });
});
