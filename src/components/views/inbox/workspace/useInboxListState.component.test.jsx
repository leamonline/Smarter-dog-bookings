import { act, renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import { useInboxListState } from "./useInboxListState";

vi.mock("../hooks/useInboxMessageSearch.js", () => ({
  useInboxMessageSearch: () => ({ messageMatchIds: new Set(), searching: false }),
}));

const chats = [
  { id: "open", humans: { name: "Anna" }, unread_count: 4, last_inbound_at: new Date().toISOString(), has_failed_message: true },
  { id: "other", humans: { name: "Annette" }, has_failed_message: true },
  { id: "done", humans: { name: "Anne" }, closed_at: "2026-12-10" },
];

function renderList() {
  return renderHook((conversations) => useInboxListState({
    conversations, isAppThreadId: () => false,
  }), {
    initialProps: chats,
    wrapper: ({ children }) => <MemoryRouter initialEntries={["/inbox?filter=awaiting"]}>{children}</MemoryRouter>,
  });
}

it("restores the open queue after global search and cancels picking on each query change", () => {
  const { result } = renderList();
  act(() => result.current.chooseMode("failed"));
  expect(result.current.listFilter).toBe("all");
  act(() => result.current.setSearchQuery("Ann"));
  expect(result.current.displayedConversations).toEqual(chats);
  expect(result.current.filterCounts).toEqual({ all: 2, awaiting: 1, done: 1 });
  act(() => result.current.startSelecting("done"));
  act(() => result.current.setSearchQuery("Anne"));
  expect(result.current.selecting).toBe(false);
  act(() => result.current.clearSearch());
  expect(result.current.displayedConversations).toEqual(chats.slice(0, 2));
});

it("prunes resolved failures and never restores hidden picks as data changes again", () => {
  const { result, rerender } = renderList();
  act(() => result.current.chooseMode("failed"));
  act(() => result.current.startSelecting("open"));
  act(() => result.current.toggleSelect("other"));
  rerender([{ ...chats[0], has_failed_message: false }, ...chats.slice(1)]);
  expect([...result.current.selectedIds]).toEqual(["other"]);
  rerender(chats);
  expect([...result.current.selectedIds]).toEqual(["other"]);
  act(() => result.current.chooseMode("unread"));
  expect(result.current.selecting).toBe(false);
  expect(result.current.selectedIds.size).toBe(0);
});
