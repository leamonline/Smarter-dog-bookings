import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useInboxMessageSearch } from "./useInboxMessageSearch.js";

const reads = vi.hoisted(() => ({ connected: true, searchMessageConversationIds: vi.fn() }));
vi.mock("../../../../supabase/hooks/useStaffInboxReads", () => ({ useStaffInboxReads: () => reads }));
vi.mock("../../../../lib/logger", () => ({ logger: { error: vi.fn() } }));

describe("useInboxMessageSearch", () => {
  it("tells a failed search from one with no matches", async () => {
    reads.searchMessageConversationIds.mockResolvedValueOnce({ conversationIds: [], error: new Error("timeout") });
    const { result, rerender } = renderHook(({ q }) => useInboxMessageSearch(q), { initialProps: { q: "nail" } });
    expect(result.current.searching).toBe(true);
    await waitFor(() => expect(result.current.searching).toBe(false));
    expect(result.current.failed).toBe(true);

    reads.searchMessageConversationIds.mockResolvedValueOnce({ conversationIds: ["c1"], error: null });
    rerender({ q: "nails" });
    expect(result.current).toMatchObject({ searching: true, failed: false });
    await waitFor(() => expect(result.current.searching).toBe(false));
    expect([...result.current.messageMatchIds]).toEqual(["c1"]);
    expect(result.current.failed).toBe(false);
  });
});
