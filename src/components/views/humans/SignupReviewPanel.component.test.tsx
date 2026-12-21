import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignupReviewPanel } from "./SignupReviewPanel";
import { getSignupReview, isSignupDeclined, restoreDeclinedSignup, saveSignupDogSize, type SignupReview } from "../../../supabase/repositories/signupApprovalRepo";

vi.mock("../../../supabase/client", () => ({ supabase: {} }));
vi.mock("../../../supabase/repositories/signupApprovalRepo", () => ({ getSignupReview: vi.fn(), saveSignupDogSize: vi.fn(), isSignupDeclined: vi.fn(), restoreDeclinedSignup: vi.fn() }));
vi.mock("../../../supabase/hooks/useStaffMessaging", () => ({ sendSmsTemplate: vi.fn() }));
const { sendSmsTemplate } = await import("../../../supabase/hooks/useStaffMessaging");
const sendText = vi.mocked(sendSmsTemplate);
const fixture: SignupReview = {
  id: "h1", name: "Alex Taylor", phone: "07700900123", email: "alex@example.test", submittedAt: "2026-09-04T10:00:00Z", dogs: [],
  activeDogs: [
    { id: "d1", name: "Milo", breed: "Cockapoo", size: "medium", reportedSize: null },
    { id: "d2", name: "Luna", breed: "Cross Breed", size: null, reportedSize: "small", signupPhoto: "data:image/jpeg;base64,/9j/2Q==" },
  ],
};
const load = vi.mocked(getSignupReview);
const saveSize = vi.mocked(saveSignupDogSize);
const declined = vi.mocked(isSignupDeclined);
const restore = vi.mocked(restoreDeclinedSignup);
function setup() {
  const approve = vi.fn().mockResolvedValue({ ok: true, welcomeStatus: "unconfirmed" });
  const close = vi.fn();
  const decline = vi.fn().mockResolvedValue({ ok: true });
  render(<SignupReviewPanel humanId="h1" enabled onApprove={approve} onDecline={decline} onClose={close} />);
  return { user: userEvent.setup(), approve, close, decline };
}
beforeEach(() => { vi.clearAllMocks(); load.mockResolvedValue(structuredClone(fixture)); saveSize.mockResolvedValue(undefined);
  declined.mockResolvedValue(true); restore.mockResolvedValue(undefined);
  sendText.mockResolvedValue({ data: { ok: true, recorded: true }, error: null } as never);
});
describe("signup review", () => {
  it("shows all dogs, selects authoritative size only and explains the blocker", async () => {
    setup();
    expect(await screen.findByRole("radio", { name: "Milo: medium" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Luna: small" })).not.toBeChecked();
    expect(screen.getByRole("img", { name: "Signup photograph of Luna" })).toHaveAttribute("src", fixture.activeDogs[1].signupPhoto);
    expect(screen.getByText("Customer reported: small")).toBeVisible();
    expect(screen.getByText("Choose a size for Luna to approve.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Save sizes and approve" })).toBeDisabled();
  });
  it("saves chosen sizes before approval and displays the separate welcome outcome", async () => {
    const { user, approve } = setup();
    await user.click(await screen.findByRole("radio", { name: "Luna: small" }));
    await user.click(screen.getByRole("button", { name: "Save sizes and approve" }));
    expect(await screen.findByText("Alex Taylor is approved")).toBeVisible();
    expect(saveSize).toHaveBeenCalledWith({}, "h1", fixture.activeDogs[1], "small");
    expect(saveSize.mock.invocationCallOrder[0]).toBeLessThan(approve.mock.invocationCallOrder[0]);
    expect(approve).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Welcome message status is unconfirmed/)).toBeVisible();
  });
  it("saves partial sizing for later without approving", async () => {
    const { user, approve } = setup();
    await user.click(await screen.findByRole("radio", { name: "Milo: large" }));
    await user.click(screen.getByRole("button", { name: "Save for later" }));
    expect(await screen.findByText(/Sizes saved. This customer is still awaiting approval/)).toBeVisible();
    expect(approve).not.toHaveBeenCalled();
  });
  it("stops on a failed second save and requires canonical reload", async () => {
    const { user, approve } = setup();
    saveSize.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Couldn't save Luna's size. Reload the review."));
    await user.click(await screen.findByRole("radio", { name: "Milo: large" }));
    await user.click(screen.getByRole("radio", { name: "Luna: small" }));
    await user.click(screen.getByRole("button", { name: "Save sizes and approve" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save Luna");
    expect(approve).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save sizes and approve" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Reload review" }));
    await waitFor(() => expect(screen.getByRole("radio", { name: "Milo: medium" })).toBeChecked());
  });
  it("detects a new dog or edited breed before writing", async () => {
    const { user, approve } = setup();
    await user.click(await screen.findByRole("radio", { name: "Luna: small" }));
    load.mockResolvedValue({ ...fixture, activeDogs: [...fixture.activeDogs, { ...fixture.activeDogs[0], id: "new" }] });
    await user.click(screen.getByRole("button", { name: "Save sizes and approve" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("details have changed");
    expect(saveSize).not.toHaveBeenCalled(); expect(approve).not.toHaveBeenCalled();
  });
  it("keeps the review open on server size rejection with actionable text", async () => {
    const { user, approve } = setup();
    approve.mockResolvedValue({ ok: false, error: "signup_dog_size_unconfirmed" });
    await user.click(await screen.findByRole("radio", { name: "Luna: small" }));
    await user.click(screen.getByRole("button", { name: "Save sizes and approve" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("A dog still needs its size confirmed");
    expect(screen.queryByText("Alex Taylor is approved")).not.toBeInTheDocument();
  });
  it("retains choices when cancelling dismissal and allows explicit discard", async () => {
    const { user, close } = setup();
    await user.click(await screen.findByRole("radio", { name: "Luna: small" }));
    await user.keyboard("{Escape}");
    const alert = await screen.findByRole("alert");
    await user.click(within(alert).getByRole("button", { name: "Keep reviewing" }));
    expect(screen.getByRole("radio", { name: "Luna: small" })).toBeChecked();
    expect(close).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Close review" }));
    await user.click(screen.getByRole("button", { name: "Discard and close" }));
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("cannot discard or dismiss while a size write is in flight", async () => {
    let finish!: () => void;
    saveSize.mockImplementation(() => new Promise<void>(resolve => { finish = resolve; }));
    const { user, close, approve } = setup();
    await user.click(await screen.findByRole("radio", { name: "Luna: small" }));
    await user.click(screen.getByRole("button", { name: "Close review" }));
    await user.click(screen.getByRole("button", { name: "Save sizes and approve" }));
    await waitFor(() => expect(saveSize).toHaveBeenCalled());
    expect(screen.getByRole("button", { name: "Discard and close" })).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(close).not.toHaveBeenCalled();
    expect(approve).not.toHaveBeenCalled();
    finish();
    expect(await screen.findByText("Alex Taylor is approved")).toBeVisible();
  });
  it("shows read errors with retry and cannot approve missing data", async () => {
    load.mockRejectedValueOnce(new Error("Couldn't load all dogs."));
    const { user } = setup();
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load all dogs");
    expect(screen.getByRole("button", { name: "Save sizes and approve" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Reload review" }));
    expect(await screen.findByRole("radio", { name: "Milo: medium" })).toBeChecked();
  });
  it("always says why Save for later is unavailable, and stops saying so once it is", async () => {
    const { user } = setup();
    await screen.findByRole("radio", { name: "Milo: medium" });
    const save = screen.getByRole("button", { name: "Save for later" });
    expect(save).toBeDisabled();
    expect(save).toHaveAccessibleDescription("Set a size to save for later.");
    await user.click(screen.getByRole("radio", { name: "Luna: small" }));
    expect(save).toBeEnabled();
    expect(screen.queryByText("Set a size to save for later.")).not.toBeInTheDocument();
  });
  it("says so when every size is already saved", async () => {
    load.mockResolvedValue({ ...fixture, activeDogs: [fixture.activeDogs[0]] });
    setup();
    await screen.findByRole("radio", { name: "Milo: medium" });
    expect(screen.getByRole("button", { name: "Save for later" })).toHaveAccessibleDescription(/already saved/);
  });
});

describe("declining a signup", () => {
  async function openDecline(overrides: Partial<SignupReview> = {}) {
    load.mockResolvedValue({ ...structuredClone(fixture), ...overrides });
    const view = setup();
    await screen.findByRole("radio", { name: "Milo: medium" });
    await view.user.click(screen.getByRole("button", { name: "Decline" }));
    return view;
  }
  const message = () => screen.getByRole("textbox", { name: /Text message to/ });

  it("shows an editable message and does nothing until confirmed", async () => {
    const { decline } = await openDecline();
    expect(screen.getByRole("heading", { name: "Decline signup" })).toHaveFocus();
    expect((message() as HTMLTextAreaElement).value).toMatch(/^Hi Alex, .*Milo and Luna/);
    expect(decline).not.toHaveBeenCalled();
    expect(sendText).not.toHaveBeenCalled();
  });
  it("declines first, then sends exactly the edited words", async () => {
    const { user, decline } = await openDecline();
    await user.clear(message());
    await user.type(message(), "Sorry Alex, we are full.");
    await user.type(screen.getByRole("textbox", { name: /Reason/ }), "Too far away");
    await user.click(screen.getByRole("button", { name: "Decline and send" }));
    expect(await screen.findByText("Alex Taylor is declined")).toBeVisible();
    expect(decline).toHaveBeenCalledWith("h1", "Too far away");
    expect(sendText).toHaveBeenCalledTimes(1);
    expect(sendText).toHaveBeenCalledWith(expect.objectContaining({ to: "07700900123", text: "Sorry Alex, we are full.", humanId: "h1" }));
    expect(decline.mock.invocationCallOrder[0]).toBeLessThan(sendText.mock.invocationCallOrder[0]);
    expect(screen.getByText(/Delivery is not yet confirmed/)).toBeVisible();
  });
  it("can decline without sending anything", async () => {
    const { user } = await openDecline();
    await user.click(screen.getByRole("button", { name: "Decline, no text" }));
    expect(await screen.findByText("No text was sent.")).toBeVisible();
    expect(sendText).not.toHaveBeenCalled();
  });
  it.each([
    ["opted out", { smsOptedOut: true }, /opted out of SMS/],
    ["a landline", { phone: "0161 496 0000" }, /can't receive texts/],
    ["no number", { phone: null }, /No mobile number/],
  ])("offers no text for %s, and says why", async (_label, contact, why) => {
    await openDecline(contact);
    expect(screen.getByText(why)).toBeVisible();
    expect(screen.queryByRole("textbox", { name: /Text message/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Decline and send" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decline, no text" })).toBeEnabled();
  });
  it("never texts someone whose decline did not land", async () => {
    declined.mockResolvedValue(false);
    const { user } = await openDecline();
    await user.click(screen.getByRole("button", { name: "Decline and send" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("changed by someone else");
    expect(sendText).not.toHaveBeenCalled();
  });
  it("stops when they were approved while the panel was open", async () => {
    const { user, decline } = await openDecline();
    load.mockRejectedValueOnce(new Error("This signup is no longer awaiting approval."));
    await user.click(screen.getByRole("button", { name: "Decline and send" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("no longer awaiting approval");
    expect(decline).not.toHaveBeenCalled();
    expect(sendText).not.toHaveBeenCalled();
  });
  it("offers another try only when the text was clearly not sent", async () => {
    sendText.mockResolvedValueOnce({ data: null, error: { context: { status: 503, json: async () => ({ ok: false, outcome: "not_sent", detail: "Try again in a moment." }) } } } as never);
    const { user, decline } = await openDecline();
    await user.click(screen.getByRole("button", { name: "Decline and send" }));
    expect(await screen.findByText(/The text was not sent. Try again in a moment/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Try the text again" }));
    expect(await screen.findByText(/Text accepted/)).toBeVisible();
    expect(decline).toHaveBeenCalledTimes(1);
  });
  it("does not offer another try when the answer was unclear", async () => {
    sendText.mockRejectedValueOnce(new Error("network"));
    const { user } = await openDecline();
    await user.click(screen.getByRole("button", { name: "Decline and send" }));
    expect(await screen.findByText(/couldn't confirm whether the text was sent/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Try the text again" })).not.toBeInTheDocument();
  });
  it("undoes a decline and returns to the review", async () => {
    const { user } = await openDecline();
    await user.click(screen.getByRole("button", { name: "Decline, no text" }));
    await user.click(await screen.findByRole("button", { name: "Undo decline" }));
    expect(await screen.findByRole("radio", { name: "Milo: medium" })).toBeVisible();
    expect(restore).toHaveBeenCalledWith({}, "h1");
  });
  it("keeps an edited message when going back, and asks before closing over it", async () => {
    const { user, close } = await openDecline();
    await user.type(message(), " Edited");
    await user.click(screen.getByRole("button", { name: "Back to review" }));
    await user.click(screen.getByRole("button", { name: "Decline" }));
    expect((message() as HTMLTextAreaElement).value).toMatch(/ Edited$/);
    await user.keyboard("{Escape}");
    expect(await screen.findByText("Discard what you've written and close?")).toBeVisible();
    expect(close).not.toHaveBeenCalled();
  });
});
