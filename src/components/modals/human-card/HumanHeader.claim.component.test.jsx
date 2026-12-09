// HumanHeader — the pending-signup controls when the signup claims to be an
// existing customer: "Link to <name>" replaces Approve, Reject stays.
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HumanHeader } from "./HumanHeader.jsx";

const shell = {
  id: "h-shell",
  name: "New member",
  surname: "Pending 7399567445",
  fullName: "New member Pending 7399567445",
  phone: "+447399567445",
};

function renderHeader(props = {}) {
  const onApproveSignup = vi.fn();
  const onRejectSignup = vi.fn();
  const onLinkClaimedSignup = vi.fn();
  render(
    <HumanHeader
      human={shell}
      humanFullName={shell.fullName}
      isEditing={false}
      draft={{}}
      setDraftField={() => {}}
      onStartEdit={() => {}}
      onClose={() => {}}
      canEdit={false}
      onCopyPhone={() => {}}
      overflowItems={[]}
      nameInputRef={{ current: null }}
      isPendingSignup
      signupBusy={false}
      onApproveSignup={onApproveSignup}
      onRejectSignup={onRejectSignup}
      onLinkClaimedSignup={onLinkClaimedSignup}
      {...props}
    />,
  );
  return { onApproveSignup, onRejectSignup, onLinkClaimedSignup };
}

describe("HumanHeader — pending signup that claims an existing customer", () => {
  it("offers Approve + Reject for an ordinary pending signup", () => {
    renderHeader({ claimedHuman: null });
    expect(screen.getByRole("button", { name: /approve/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reject/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /link to/i })).toBeNull();
    expect(screen.queryByText(/existing customer/i)).toBeNull();
  });

  it("swaps Approve for 'Link to <name>' and names the claimed record", () => {
    const { onLinkClaimedSignup, onApproveSignup } = renderHeader({
      claimedHuman: { id: "h-clare", name: "clare", surname: "duncan" },
    });
    expect(screen.getByText(/says they're an existing customer/i)).toBeInTheDocument();
    expect(screen.getByText("Clare Duncan")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^approve/i })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /link to clare duncan/i }));
    expect(onLinkClaimedSignup).toHaveBeenCalledTimes(1);
    expect(onApproveSignup).not.toHaveBeenCalled();
    // Rejecting a mistaken claim is still available.
    expect(screen.getByRole("button", { name: /reject/i })).toBeInTheDocument();
  });

  it("disables the link button while a signup action is in flight", () => {
    renderHeader({
      claimedHuman: { id: "h-clare", fullName: "Clare Duncan" },
      signupBusy: true,
    });
    expect(screen.getByRole("button", { name: /linking/i })).toBeDisabled();
  });

  it("hides Approve while the claimed record is still loading", () => {
    renderHeader({ claimedHuman: null, claimLookup: "loading" });
    expect(screen.queryByRole("button", { name: /^approve/i })).toBeNull();
    expect(screen.getByRole("button", { name: /checking their existing record/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /reject/i })).toBeInTheDocument();
  });

  it("offers a retry, not Approve, when the claimed record can't be loaded", () => {
    const onRetryClaimLookup = vi.fn();
    const { onApproveSignup } = renderHeader({
      claimedHuman: null,
      claimLookup: "missing",
      onRetryClaimLookup,
    });
    expect(screen.getByText(/couldn't be loaded/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^approve/i })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetryClaimLookup).toHaveBeenCalledTimes(1);
    expect(onApproveSignup).not.toHaveBeenCalled();
  });

  it("allows Approve once staff have given an unfindable claim a real name", () => {
    renderHeader({
      human: { ...shell, name: "Clare", surname: "Duncan", fullName: "Clare Duncan" },
      humanFullName: "Clare Duncan",
      claimedHuman: null,
      claimLookup: "missing",
    });
    expect(screen.getByRole("button", { name: /^approve/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /try again/i })).toBeNull();
  });
});
