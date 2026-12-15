import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { WaitlistDialog } from "./CustomerWaitlist";

it("keeps preferences through a failed join, then confirms a saved waitlist entry", async () => {
  const save = vi
    .fn()
    .mockRejectedValueOnce(new Error("failed"))
    .mockResolvedValueOnce(undefined);
  const close = vi.fn();
  const proto = HTMLDialogElement.prototype;
  const show = proto.showModal;
  const hide = proto.close;
  proto.showModal = function () { this.open = true; };
  proto.close = function () { this.open = false; };
  const view = render(
    <WaitlistDialog
      date="2030-01-01"
      dogs={[{ id: "test", name: "Alfie" }]}
      services={{ test: "full-groom" }}
      save={save}
      close={close}
    />,
  );
  fireEvent.click(screen.getByText("Morning"));
  fireEvent.click(screen.getByText("Join the waitlist"));
  await screen.findByRole("alert");
  expect(screen.getByText("Morning")).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByText("Join the waitlist"));
  expect(await screen.findByText("You’re on the waitlist!")).toBeVisible();
  expect(save).toHaveBeenLastCalledWith("Morning");
  fireEvent.click(screen.getByText("Find another date"));
  expect(close).toHaveBeenCalledOnce();
  view.unmount();
  proto.showModal = show;
  proto.close = hide;
});
