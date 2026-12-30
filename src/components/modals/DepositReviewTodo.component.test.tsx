import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DepositReviewTodo } from "./DepositReviewTodo";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("../../supabase/client", () => ({ supabase: { rpc } }));
const task = (kind: string) => ({ id: "case-1", text: "Check the original payment", kind });

describe("Deposit review", () => {
  beforeEach(() => { rpc.mockReset(); });

  it("does not offer a release or an unpaid check on ambiguous delivery or a pending charge", () => {
    render(<DepositReviewTodo todo={task("deposit_review")} />);
    expect(screen.getByText("Check the original payment")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([
    ["bank_initial", { state: "queued" }, "Reminder queued", "request one reminder"],
    ["bank_final", { state: "released", released: true }, "Slot released", "release only if unpaid"],
    ["bank_final", {}, "Status changed", "release only if unpaid"],
    ["bank_final", { state: "review" }, "Status changed", "release only if unpaid"],
  ] as const)("requires a fresh statement check for %s and reports %s", async (phase, data, result, action) => {
    const user = userEvent.setup();
    rpc.mockResolvedValue({ data, error: null });
    render(<DepositReviewTodo todo={task("deposit_" + phase)} />);
    const button = screen.getByRole("button", { name: new RegExp(action) });
    expect(button).toBeDisabled();
    await user.click(screen.getByRole("checkbox"));
    await user.dblClick(button);
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith("check_overdue_deposit_transfer", { p_case_id: "case-1", p_phase: phase });
    expect(await screen.findByRole("status")).toHaveTextContent(result);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("never claims success or retries after a lost response", async () => {
    const user = userEvent.setup();
    rpc.mockRejectedValue(new Error("timeout"));
    render(<DepositReviewTodo todo={task("deposit_bank_final")} />);
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button"));
    expect(await screen.findByRole("status")).toHaveTextContent("Result unknown");
    expect(screen.queryByRole("button")).toBeNull();
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});
