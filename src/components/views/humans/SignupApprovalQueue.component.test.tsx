import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignupApprovalQueue } from "./SignupApprovalQueue";
import { listPendingSignups } from "../../../supabase/repositories/signupApprovalRepo";
vi.mock("../../../supabase/client", () => ({ supabase: { channel: () => { const q = { on: () => q, subscribe: () => q }; return q; }, removeChannel: vi.fn() } }));
vi.mock("../../../supabase/repositories/signupApprovalRepo", () => ({ SIGNUP_PAGE_SIZE: 5, listPendingSignups: vi.fn() }));
vi.mock("./SignupReviewPanel", () => ({ SignupReviewPanel: ({ humanId, onClose }: { humanId: string; onClose: () => void }) => <div role="dialog">Reviewing {humanId}<button onClick={onClose}>Close panel</button></div> }));
const list = vi.mocked(listPendingSignups);
const customer = { id: "h1", name: "Alex Taylor", phone: null, email: null, submittedAt: "2026-09-04T10:00:00Z", dogs: [{ id: "d1", name: "Luna" }] };
beforeEach(() => { vi.clearAllMocks(); list.mockResolvedValue({ customers: [customer], total: 8 }); });
describe("approval queue", () => {
  it("shows full count, pages and opens the selected review", async () => {
    const user = userEvent.setup();
    render(<SignupApprovalQueue enabled onApprove={vi.fn()} />);
    expect(await screen.findByRole("button", { name: "Review Alex Taylor" })).toBeVisible();
    expect(screen.getByText("8")).toBeVisible();
    expect(screen.getByText("Luna")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(list).toHaveBeenLastCalledWith(expect.anything(), 1));
    await user.click(screen.getByRole("button", { name: "Review Alex Taylor" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Reviewing h1");
  });
  it("keeps errors distinct from an empty queue and supports retry", async () => {
    list.mockRejectedValueOnce(new Error("Couldn't load awaiting approvals."));
    const user = userEvent.setup();
    render(<SignupApprovalQueue enabled onApprove={vi.fn()} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load");
    expect(screen.queryByText(/All caught up/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("button", { name: "Review Alex Taylor" })).toBeVisible();
  });
  it("returns to an existing page after the last pending row on a page disappears", async () => {
    const user = userEvent.setup();
    render(<SignupApprovalQueue enabled onApprove={vi.fn()} />);
    await screen.findByText("8");
    list.mockResolvedValueOnce({ customers: [], total: 4 }).mockResolvedValueOnce({ customers: [customer], total: 4 });
    await user.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(list).toHaveBeenLastCalledWith(expect.anything(), 0));
    expect(await screen.findByText("4")).toBeVisible();
  });
  it("shows no count and no empty state until the first answer", async () => {
    const first = Promise.withResolvers<{ customers: never[]; total: number }>();
    list.mockReturnValueOnce(first.promise);
    render(<SignupApprovalQueue enabled onApprove={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading awaiting approvals…");
    expect(screen.queryByText(/All caught up/)).not.toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
    first.resolve({ customers: [], total: 0 });
    expect(await screen.findByText(/All caught up/)).toBeVisible();
    expect(screen.queryByText("Loading awaiting approvals…")).not.toBeInTheDocument();
  });
  it("keeps the last known answer on screen during a background refresh", async () => {
    list.mockResolvedValueOnce({ customers: [], total: 0 });
    render(<SignupApprovalQueue enabled onApprove={vi.fn()} />);
    await screen.findByText(/All caught up/);
    const refresh = Promise.withResolvers<{ customers: (typeof customer)[]; total: number }>();
    list.mockReturnValueOnce(refresh.promise);
    act(() => { window.dispatchEvent(new Event("focus")); });
    expect(screen.getByText(/All caught up/)).toBeVisible();
    expect(screen.queryByText("Loading awaiting approvals…")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Awaiting approval" })).toHaveAttribute("aria-busy", "true");
    refresh.resolve({ customers: [customer], total: 1 });
    expect(await screen.findByRole("button", { name: "Review Alex Taylor" })).toBeVisible();
  });
  it("does not flash an empty queue when the app comes online", async () => {
    const first = Promise.withResolvers<{ customers: never[]; total: number }>();
    const { rerender } = render(<SignupApprovalQueue enabled={false} onApprove={vi.fn()} />);
    list.mockReturnValueOnce(first.promise);
    rerender(<SignupApprovalQueue enabled onApprove={vi.fn()} />);
    expect(screen.getByText("Loading awaiting approvals…")).toBeVisible();
    expect(screen.queryByText(/All caught up/)).not.toBeInTheDocument();
  });
  it("shows a compact empty state and does not fetch while offline", async () => {
    render(<SignupApprovalQueue enabled={false} onApprove={vi.fn()} />);
    expect(screen.getByText(/available when connected/)).toBeVisible();
    expect(list).not.toHaveBeenCalled();
  });
});
