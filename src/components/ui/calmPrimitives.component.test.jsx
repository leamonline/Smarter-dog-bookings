import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ListGroup, ListRow, SegmentedControl, Sheet } from "./index.js";
import { useCalmLook } from "../../hooks/useCalmLook.js";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const OPTIONS = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
  { value: "cancelled", label: "Cancelled", disabled: true },
];

describe("SegmentedControl", () => {
  function Demo() {
    const [value, setValue] = useState("upcoming");
    return <SegmentedControl label="Visits" value={value} onChange={setValue} options={OPTIONS} />;
  }

  it("is a named group of real radios with one chosen", () => {
    render(<Demo />);
    expect(screen.getByRole("radiogroup", { name: "Visits" })).toBeTruthy();
    expect(screen.getAllByRole("radio").map((radio) => radio.checked)).toEqual([true, false, false]);
  });

  it("moves the choice and the thumb together", () => {
    const { container } = render(<Demo />);
    fireEvent.click(screen.getByRole("radio", { name: "Past" }));
    expect(screen.getByRole("radio", { name: "Past" }).checked).toBe(true);
    expect(container.querySelector("[data-segment-thumb]").style.transform).toBe("translateX(100%)");
  });

  it("draws no thumb when nothing is chosen, and honours a disabled option", () => {
    const { container } = render(<SegmentedControl label="Visits" value="" onChange={() => {}} options={OPTIONS} />);
    expect(container.querySelector("[data-segment-thumb]")).toBeNull();
    expect(screen.getByRole("radio", { name: "Cancelled" }).disabled).toBe(true);
  });
});

describe("ListRow", () => {
  it("is a button, a link or plain text, depending on what it does", () => {
    const onClick = vi.fn();
    render(
      <ListGroup label="Rows">
        <ListRow title="Press" onClick={onClick} />
        <ListRow title="Go" href="/there" />
        <ListRow title="Read" />
      </ListGroup>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Press" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Go" }).getAttribute("href")).toBe("/there");
    expect(screen.getByText("Read").closest("button, a")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});

describe("Sheet", () => {
  function open({ phone = true } = {}) {
    vi.stubGlobal("matchMedia", (query) => ({ matches: phone && query.includes("width"), addEventListener() {}, removeEventListener() {} }));
    const onClose = vi.fn();
    render(<Sheet title="Cancel this groom?" onClose={onClose}>Body</Sheet>);
    const panel = screen.getByRole("dialog", { name: "Cancel this groom?" });
    return { onClose, panel, handle: panel.querySelector("[data-sheet-handle]") };
  }
  function pointer(target, type, clientY, extra = {}) {
    const event = new Event(type, { bubbles: true });
    if (extra.at !== undefined) Object.defineProperty(event, "timeStamp", { value: extra.at });
    Object.assign(event, { clientY, isPrimary: true, pointerType: "touch", pointerId: 1, ...extra });
    fireEvent(target, event);
  }

  it("closes from its button and from Escape", () => {
    const { onClose, panel } = open();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.keyDown(panel, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("follows the finger down and closes past the threshold", () => {
    const { onClose, panel, handle } = open();
    pointer(handle, "pointerdown", 0);
    pointer(handle, "pointermove", 150);
    expect(panel.style.transform).toBe("translateY(150px)");
    pointer(handle, "pointerup", 150);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes on a short flick, even after a pause, but not on a slow short drag", () => {
    const { onClose, handle } = open();
    pointer(handle, "pointerdown", 0, { at: 1000 });
    pointer(handle, "pointermove", 20, { at: 1500 });
    pointer(handle, "pointermove", 40, { at: 2000 });
    pointer(handle, "pointerup", 40, { at: 2010 });
    expect(onClose).not.toHaveBeenCalled();
    pointer(handle, "pointerdown", 0, { at: 3000 });
    pointer(handle, "pointermove", 2, { at: 3900 });
    pointer(handle, "pointermove", 25, { at: 3930 });
    pointer(handle, "pointermove", 60, { at: 3960 });
    pointer(handle, "pointerup", 60, { at: 3970 });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("settles back after a small drag, an upward drag or a cancelled one", () => {
    const { onClose, panel, handle } = open();
    for (const [distance, finish] of [[10, "pointerup"], [-80, "pointerup"], [150, "pointercancel"]]) {
      pointer(handle, "pointerdown", 100);
      pointer(handle, "pointermove", 100 + distance);
      pointer(handle, finish, 100 + distance);
      expect(panel.style.transform).toBe("");
    }
    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not drag on a wide screen or with a mouse", () => {
    const { panel, handle } = open({ phone: false });
    pointer(handle, "pointerdown", 0);
    pointer(handle, "pointermove", 150);
    expect(panel.style.transform).toBe("");
  });
});

describe("useCalmLook", () => {
  function Screen({ on = true }) {
    useCalmLook(on);
    return null;
  }

  it("stays on while any screen wants it, then goes", () => {
    const first = render(<Screen />);
    const second = render(<Screen />);
    expect(document.documentElement.dataset.look).toBe("calm");
    first.unmount();
    expect(document.documentElement.dataset.look).toBe("calm");
    second.rerender(<Screen on={false} />);
    expect(document.documentElement.dataset.look).toBeUndefined();
  });
});
