import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ComposeNewModal } from "./ComposeNewModal.jsx";
import { getHumanById, searchHumansAndDogs } from "../../../../supabase/repositories/humansRepo";
import { listForHuman } from "../../../../supabase/repositories/dogsRepo";
import { logger } from "../../../../lib/logger";

vi.mock("../../../../supabase/client", () => ({
  supabase: {
    from: vi.fn(),
  },
}));

vi.mock("../../../../supabase/repositories/humansRepo", async (importOriginal) => ({
  ...(await importOriginal()),
  searchHumansAndDogs: vi.fn(),
  getHumanById: vi.fn(),
}));

vi.mock("../../../../supabase/repositories/dogsRepo", async (importOriginal) => ({
  ...(await importOriginal()),
  listForHuman: vi.fn(),
}));

// TemplatePicker drags in the template catalogue + send machinery — none of
// it matters to these tests, and it fires its own data fetches on mount.
vi.mock("../thread/TemplatePicker.jsx", () => ({
  TemplatePicker: () => null,
}));

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        New message
      </button>
      {open && (
        <ComposeNewModal
          onClose={() => setOpen(false)}
          onSent={vi.fn()}
          onSentSMS={vi.fn()}
        />
      )}
    </>
  );
}

describe("ComposeNewModal", () => {
  it("keeps the keyboard closed on open and restores focus on Escape", async () => {
    render(<Harness />);

    const opener = screen.getByRole("button", { name: "New message" });
    opener.focus();
    fireEvent.click(opener);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("searchbox", { name: "Search customers by name, phone or dog" }),
    ).not.toHaveFocus();
    await waitFor(() => expect(screen.getByRole("dialog")).toContainElement(document.activeElement));

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("logs a failed dogs lookup instead of silently dropping it", async () => {
    // listForHuman never rejects — failures come back as {dogs: [], error}.
    // The modal must surface that error (Debt #24: the repo {data, error}
    // convention meeting fire-and-forget callers is where errors vanish).
    const errorSpy = vi.spyOn(logger, "error").mockImplementation(() => {});
    searchHumansAndDogs.mockResolvedValue([
      { id: "h1", name: "Ada", surname: "Lovelace", phone: "+447700900123" },
    ]);
    listForHuman.mockResolvedValue({ dogs: [], error: new Error("boom") });

    render(<ComposeNewModal onClose={vi.fn()} onSent={vi.fn()} onSentSMS={vi.fn()} />);

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search customers by name, phone or dog" }),
      { target: { value: "Ada" } },
    );

    const row = await screen.findByRole("button", { name: /Ada Lovelace/ });
    fireEvent.click(row);

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith("compose-new dogs lookup:", expect.any(Error)),
    );
    errorSpy.mockRestore();
  });

  it("keeps the picker open when the deep-linked customer cannot be loaded", async () => {
    getHumanById.mockRejectedValueOnce(new Error("network down"));
    render(
      <ComposeNewModal initialHumanId="h-missing" onClose={vi.fn()} onSent={vi.fn()} onSentSMS={vi.fn()} />,
    );
    await waitFor(() => expect(getHumanById).toHaveBeenCalledWith(expect.anything(), "h-missing"));
    expect(screen.getByRole("searchbox", { name: "Search customers by name, phone or dog" })).toBeInTheDocument();
  });

  it("does not let staff pick someone else while a text is on its way, or its answer would close their new one", async () => {
    getHumanById.mockResolvedValueOnce({ id: "h1", name: "Ada", surname: "Lovelace", phone: "+447700900123", sms: true });
    listForHuman.mockResolvedValue({ dogs: [], error: null });
    let finish;
    render(<ComposeNewModal initialHumanId="h1" onClose={vi.fn()} onSent={vi.fn()} onSentSMS={() => new Promise((resolve) => { finish = resolve; })} />);
    const back = await screen.findByRole("button", { name: "Back to customer picker" });
    fireEvent.click(screen.getByRole("radio", { name: "SMS" }));
    fireEvent.change(await screen.findByRole("textbox"), { target: { value: "Hi" } });
    fireEvent.click(screen.getByRole("button", { name: "Send SMS" }));
    expect(back).toBeDisabled();
    finish({ ok: false, reason: "Held." });
    await waitFor(() => expect(back).toBeEnabled());
  });
});
