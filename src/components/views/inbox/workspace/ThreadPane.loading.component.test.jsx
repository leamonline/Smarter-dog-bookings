// With nothing selected, the thread side used to say "Nothing here yet" next to
// a list that was still loading. Only a finished, empty list may say that.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThreadPane } from "./ThreadPane.jsx";

const pane = (props) => (
  <ThreadPane selectedId={null} hasConversations={false} messages={[]} bookingActions={[]} {...props} />
);

describe("ThreadPane with nothing selected", () => {
  it("separates loading, failed, empty and loaded", () => {
    const { container, rerender } = render(pane({ listState: "loading" }));
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    expect(container).toHaveTextContent(/^$/);

    rerender(pane({ listState: "error" }));
    expect(screen.getByText("Messages didn’t load.")).toBeInTheDocument();
    expect(container.firstChild).not.toHaveAttribute("aria-busy");

    rerender(pane({ listState: "ready" }));
    expect(screen.getByText(/^Nothing here yet/)).toBeInTheDocument();

    rerender(pane({ listState: "ready", hasConversations: true }));
    expect(screen.getByText("Pick a conversation to see the thread.")).toBeInTheDocument();
  });
});
