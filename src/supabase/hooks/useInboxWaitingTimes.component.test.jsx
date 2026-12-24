import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("../client", () => ({ supabase: {} }));
vi.mock("../repositories/inboxWorkingSchedule", () => ({ fetchInboxWorkingSchedule: mocks.fetch }));
import { useInboxWaitingTimes } from "./useInboxWaitingTimes";
const request = { id: "a", last_inbound_at: "2026-06-15T07:30:00Z", last_customer_text: "Can I book?", has_pending_draft: true };
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
it("keeps unsent drafts waiting and refreshes after focus", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-06-15T09:30:00Z"));
  mocks.fetch.mockResolvedValue({ from: "2026-06-15", to: "2026-06-15", days: {}, holidays: [] });
  const { result, rerender, unmount } = renderHook(({ rows }) => useInboxWaitingTimes(rows), { initialProps: { rows: [request] } });
  await waitFor(() => expect(result.current.labels.a).toBe("Waiting 2h 0m working time"));
  mocks.fetch.mockRejectedValue(new Error("offline"));
  act(() => window.dispatchEvent(new Event("focus")));
  await waitFor(() => expect(result.current.scheduleUnavailable).toBe(true));
  expect(result.current.labels.a).toBeNull();
  rerender({ rows: [{ ...request, closed_at: "2026-06-15T10:00:00Z" }] });
  expect(result.current.labels.a).toBeNull();
  unmount();
});
it("leaves out the hours in the first hour", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-06-15T07:48:00Z"));
  mocks.fetch.mockResolvedValue({ from: "2026-06-15", to: "2026-06-15", days: {}, holidays: [] });
  const { result, unmount } = renderHook(() => useInboxWaitingTimes([request]));
  await waitFor(() => expect(result.current.labels.a).toBe("Waiting 18m working time"));
  unmount();
});
it("does not publish a response after unmount", async () => {
  let resolve;
  mocks.fetch.mockReturnValue(new Promise((r) => { resolve = r; }));
  const { unmount } = renderHook(() => useInboxWaitingTimes([request]));
  unmount();
  await act(async () => resolve({ from: "2026-06-15", to: "2026-12-31", days: {}, holidays: [] }));
});
it("spends no timed refresh while the tab is hidden and catches up when it is visible", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-06-15T09:30:00Z"));
  let visibility = "visible";
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
  try {
    mocks.fetch.mockReset();
    mocks.fetch.mockResolvedValue({ from: "2026-06-15", to: "2026-06-15", days: {}, holidays: [] });
    const { unmount } = renderHook(() => useInboxWaitingTimes([request]));
    await act(async () => { await Promise.resolve(); });
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
    visibility = "hidden";
    await act(async () => { await vi.advanceTimersByTimeAsync(10 * 60_000); });
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
    visibility = "visible";
    await act(async () => { document.dispatchEvent(new Event("visibilitychange")); });
    expect(mocks.fetch).toHaveBeenCalledTimes(2);
    unmount();
  } finally {
    delete document.visibilityState;
  }
});
