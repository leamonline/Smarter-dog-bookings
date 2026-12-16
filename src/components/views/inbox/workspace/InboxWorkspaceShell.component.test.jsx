import { SINGLE_THREAD } from "../../../layout/unfolded";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InboxWorkspaceShell } from "./InboxWorkspaceShell.jsx";

function renderShell(overrides = {}) {
  const props = {
    rootRef: createRef(),
    fillHeight: 640,
    mobilePane: "list",
    contextOpen: false,
    conversationPane: <div>List content</div>,
    threadPane: <div>Thread content</div>,
    contextPane: <div>Context content</div>,
    onPaneBack: vi.fn(),
    onDismissContext: vi.fn(),
    returnFocusRef: { current: null },
    ...overrides,
  };
  return { ...render(<InboxWorkspaceShell {...props} />), props };
}

describe("InboxWorkspaceShell", () => {
  it("keeps three named regions mounted without adding a second scroll container", () => {
    const { props, rerender } = renderShell();
    const conversations = screen.getByRole("region", { name: "Conversations" });
    const thread = screen.getByRole("region", { name: "Message thread" });
    const context = screen.getByRole("region", { name: "Booking and customer context" });

    for (const region of [conversations, thread, context]) {
      expect(region.className).toContain("min-h-0");
      expect(region.className).toContain("overscroll-contain");
    }
    // The list owns its inner scroll area so the search and filters stay still.
    expect(conversations.className).toContain("overflow-hidden");
    // The thread owns its message and draft scrollers; its frame must not scroll.
    expect(thread.className).toContain("overflow-hidden");
    // The context frame does not: its pane pins section headers and scrolls
    // only the open body, so a second scroller here would double up.
    expect(context.className).toContain("overflow-hidden");
    expect(context.className).not.toContain("overflow-y-auto");

    rerender(<InboxWorkspaceShell {...props} mobilePane="context" contextOpen />);
    expect(screen.getByRole("region", { name: "Conversations" })).toBe(conversations);
    expect(screen.getByRole("region", { name: "Message thread" })).toBe(thread);
    expect(screen.getByRole("region", { name: "Booking and customer context" })).toBe(context);
  });

  it("restores the inner list scroll offset when returning from a conversation", () => {
    const { props, rerender } = renderShell({
      conversationPane: <div data-inbox-list-scroll data-testid="list-scroll" />,
    });
    const scroller = screen.getByTestId("list-scroll");
    Object.defineProperty(scroller, "clientHeight", { value: 150 });
    scroller.scrollTop = 75;
    fireEvent.scroll(scroller);
    rerender(<InboxWorkspaceShell {...props} mobilePane="thread" />);
    scroller.scrollTop = 0;
    rerender(<InboxWorkspaceShell {...props} mobilePane="list" />);
    expect(scroller.scrollTop).toBe(75);
  });

  it("applies the approved height, grid, overlay widths and reduced-motion contract", () => {
    const { props } = renderShell({ contextOpen: true });
    const root = props.rootRef.current;
    const grid = root.firstElementChild;
    const context = screen.getByRole("region", { name: "Booking and customer context" });

    expect(root.style.getPropertyValue("--fill-visible-height")).toBe("640px");
    expect(root.className).toContain(
      "h-[var(--fill-visible-height,calc(100dvh-var(--fill-top)-var(--fill-bottom-gap)))]",
    );
    expect(root.className).toContain("min-h-[360px]");
    expect(root.className).toContain("overflow-hidden");
    expect(grid.className).toContain("md:grid-cols-[280px_minmax(0,1fr)]");
    expect(grid.className).toContain("lg:grid-cols-[300px_minmax(0,1fr)]");
    expect(grid.className).toContain(
      "wide:grid-cols-[300px_minmax(560px,1fr)_360px]",
    );
    expect(context.className).toContain("md:w-[min(520px,100%)]");
    expect(context.className).toContain("lg:w-[380px]");
    expect(context.className).toContain("wide:w-auto");
    expect(context.className).toContain("motion-reduce:transition-none");
    expect(context.className).toContain("motion-reduce:duration-0");
  });

  it("lets a keyboard-constrained measured height override the normal minimum", () => {
    const { props } = renderShell({ fillHeight: 250 });
    const root = props.rootRef.current;

    expect(root.style.getPropertyValue("--fill-visible-height")).toBe("250px");
    expect(root.className).toContain("min-h-0");
    expect(root.className).not.toContain("min-h-[360px]");
  });

  it("dismisses a context overlay with Escape and restores its trigger", () => {
    const triggerRef = { current: document.createElement("button") };
    document.body.appendChild(triggerRef.current);
    const onDismissContext = vi.fn();
    renderShell({
      contextOpen: true,
      mobilePane: "context",
      returnFocusRef: triggerRef,
      onDismissContext,
    });

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onDismissContext).toHaveBeenCalledTimes(1);
    expect(triggerRef.current).toHaveFocus();
    triggerRef.current.remove();
  });

  it("uses a button scrim to dismiss the context and restore focus", () => {
    const triggerRef = { current: document.createElement("button") };
    document.body.appendChild(triggerRef.current);
    const onDismissContext = vi.fn();
    renderShell({ contextOpen: true, returnFocusRef: triggerRef, onDismissContext });

    fireEvent.click(screen.getByRole("button", { name: "Dismiss booking and customer context" }));

    expect(onDismissContext).toHaveBeenCalledTimes(1);
    expect(triggerRef.current).toHaveFocus();
    triggerRef.current.remove();
  });

  it("gives the panel a Close action that dismisses it and restores the trigger", () => {
    const triggerRef = { current: document.createElement("button") };
    document.body.appendChild(triggerRef.current);
    const onDismissContext = vi.fn();
    const onPaneBack = vi.fn();
    renderShell({
      contextOpen: true,
      mobilePane: "context",
      returnFocusRef: triggerRef,
      onDismissContext,
      onPaneBack,
      contextPane: ({ onClose }) => <button type="button" onClick={onClose}>Close panel</button>,
    });

    fireEvent.click(screen.getByRole("button", { name: "Close panel" }));
    expect(onDismissContext).toHaveBeenCalledTimes(1);
    expect(onPaneBack).not.toHaveBeenCalled();
    expect(triggerRef.current).toHaveFocus();
    triggerRef.current.remove();
  });

  it("makes Close a step back on a phone, where the panel is a pane of its own", () => {
    const original = Object.getOwnPropertyDescriptor(window, "matchMedia");
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (query) => ({
        matches: query === SINGLE_THREAD,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
      }),
    });
    try {
      const onDismissContext = vi.fn();
      const onPaneBack = vi.fn();
      renderShell({
        contextOpen: true,
        mobilePane: "context",
        onDismissContext,
        onPaneBack,
        contextPane: ({ onClose }) => <button type="button" onClick={onClose}>Close panel</button>,
      });
      fireEvent.click(screen.getByRole("button", { name: "Close panel" }));
      expect(onPaneBack).toHaveBeenCalledTimes(1);
      expect(onDismissContext).not.toHaveBeenCalled();
    } finally {
      if (original) Object.defineProperty(window, "matchMedia", original);
      else delete window.matchMedia;
    }
  });

  it("does not dismiss or render a scrim when context is closed", () => {
    const onDismissContext = vi.fn();
    renderShell({ contextOpen: false, onDismissContext });

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onDismissContext).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "Dismiss booking and customer context" }),
    ).not.toBeInTheDocument();
  });
});
