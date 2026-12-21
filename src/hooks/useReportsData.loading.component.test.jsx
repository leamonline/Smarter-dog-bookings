// A period change is loading from its first render, and a failed one leaves no
// figures behind, so one period's numbers never appear under another's heading.
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useReportsData } from "./useReportsData.ts";

const pages = vi.hoisted(() => ({ bookings: null }));
vi.mock("../supabase/client", () => ({ supabase: { from: vi.fn() } }));
vi.mock("../lib/logger", () => ({ logger: { error: vi.fn(), warn: vi.fn() } }));
vi.mock("../supabase/queries/bootQueries.js", () => ({
  fetchDaySettingsWeek: vi.fn(() => Promise.resolve({ data: [], error: null })),
}));
// The hook asks for bookings first, then dogs, humans and events.
let call = 0;
vi.mock("../supabase/pagination", () => ({
  fetchAllPostgrestPages: vi.fn(() =>
    call++ % 4 === 0 ? pages.bookings() : Promise.resolve({ data: [], error: null })),
}));

// Yesterday-ish on an open day: walk back to the last Mon, Tue or Wed.
function lastOpenDay() {
  const d = new Date();
  while (![1, 2, 3].includes(d.getDay())) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const booking = () => ({
  id: "b1", booking_date: lastOpenDay(), service: "full-groom", size: "small",
  status: "Completed", payment: "Paid in Full", slot: "09:00", dog_id: "d1", addons: [], deposit_amount: null,
});

beforeEach(() => { call = 0; });

describe("useReportsData loading", () => {
  it("is loading on every render between changing period and its data arriving", async () => {
    pages.bookings = () => Promise.resolve({ data: [booking()], error: null });
    const seen = [];
    const { result, rerender } = renderHook(({ days }) => {
      const value = useReportsData(days);
      seen.push([days, value.loading]);
      return value;
    }, { initialProps: { days: 30 } });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.stats.curN).toBe(1);

    const next = Promise.withResolvers();
    pages.bookings = () => next.promise;
    rerender({ days: 7 });
    await act(async () => {});
    expect(seen.filter(([days]) => days === 7).every(([, loading]) => loading)).toBe(true);

    await act(async () => { next.resolve({ data: [booking()], error: null }); });
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  it("drops the old figures when the new period fails to load", async () => {
    pages.bookings = () => Promise.resolve({ data: [booking()], error: null });
    const { result, rerender } = renderHook(({ days }) => useReportsData(days), { initialProps: { days: 30 } });
    await waitFor(() => expect(result.current.loading).toBe(false));

    pages.bookings = () => Promise.resolve({ data: [], error: { message: "timeout" } });
    rerender({ days: 90 });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("timeout");
    expect(result.current.stats.curN).toBe(0);
  });
});
