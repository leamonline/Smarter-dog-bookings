import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const clientRef = { current: null };

vi.mock("../supabase/client", () => ({
  get supabase() {
    return clientRef.current;
  },
}));

import { useReportsData } from "./useReportsData";
import { useRetentionData } from "./useRetentionData";

function makeRangeClient(handlers) {
  return {
    rpc: vi.fn((name) => {
      const builder = {};
      builder.abortSignal = vi.fn(() =>
        handlers.rpc ? handlers.rpc(name) : Promise.resolve({ data: [], error: null }),
      );
      return builder;
    }),
    from: vi.fn((table) => {
      let rangeArgs = [0, 999];
      const builder = {};
      for (const m of ["select", "eq", "gte", "lte", "order"]) {
        builder[m] = vi.fn(() => builder);
      }
      builder.range = vi.fn((from, to) => {
        rangeArgs = [from, to];
        return builder;
      });
      builder.abortSignal = vi.fn(() => {
        const fn = handlers[table];
        if (!fn) return Promise.resolve({ data: [], error: null });
        return fn(rangeArgs[0], rangeArgs[1]);
      });
      return builder;
    }),
  };
}

describe("useReportsData & useRetentionData online fetching", () => {
  beforeEach(() => {
    clientRef.current = null;
  });

  it("paginates bookings past 1,000 rows, does not refetch on online `source` changes, and surfaces query errors", async () => {
    const bookingsFetch = vi.fn(async (from) => {
      if (from === 0) {
        const page = Array.from({ length: 1000 }, (_, i) => ({
          id: `b-${i}`,
          booking_date: "2026-05-11",
          service: "full-groom",
          size: "small",
          status: "Completed",
          payment: "Paid in Full",
          slot: "09:00",
          dog_id: "d-1",
        }));
        return { data: page, error: null };
      }
      return {
        data: [
          {
            id: "b-1000",
            booking_date: "2026-05-11",
            service: "full-groom",
            size: "small",
            status: "Completed",
            payment: "Paid in Full",
            slot: "09:00",
            dog_id: "d-1",
          },
        ],
        error: null,
      };
    });

    clientRef.current = makeRangeClient({ bookings: bookingsFetch });

    const { result, rerender } = renderHook(
      ({ source }) => useReportsData(30, source),
      { initialProps: { source: { bookingsByDate: {}, dogs: {}, humans: {} } } },
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
    expect(bookingsFetch).toHaveBeenCalledTimes(2);
    expect(bookingsFetch).toHaveBeenNthCalledWith(1, 0, 999);
    expect(bookingsFetch).toHaveBeenNthCalledWith(2, 1000, 1999);

    // Realtime SalonContext update changes `source` reference; online mode must NOT refetch.
    rerender({ source: { bookingsByDate: { "2026-05-11": [] }, dogs: {}, humans: {} } });
    expect(bookingsFetch).toHaveBeenCalledTimes(2);

    // Query failure exposes `error` rather than silently succeeding.
    clientRef.current = makeRangeClient({
      bookings: async () => ({ data: null, error: { message: "reports db error" } }),
    });
    const { result: errResult } = renderHook(() => useReportsData(30));
    await waitFor(() => expect(errResult.current.loading).toBe(false));
    expect(errResult.current.error).toContain("reports db error");
  });

  it("paginates retention dogs past 1,000 rows", async () => {
    const dogsFetch = vi.fn(async (from) => {
      if (from === 0) {
        return {
          data: Array.from({ length: 1000 }, (_, i) => ({
            id: `d-${i}`,
            name: `Dog ${i}`,
            size: "small",
            human_id: "h-1",
            archived_at: null,
          })),
          error: null,
        };
      }
      return {
        data: [
          {
            id: "d-1000",
            name: "Dog 1000",
            size: "small",
            human_id: "h-1",
            archived_at: null,
          },
        ],
        error: null,
      };
    });

    clientRef.current = makeRangeClient({
      dogs: dogsFetch,
      humans: async () => ({
        data: [
          {
            id: "h-1",
            name: "Jo",
            archived_at: null,
            sms_opted_out: false,
            whatsapp_opted_out: false,
            email_opted_out: false,
          },
        ],
        error: null,
      }),
      rpc: async () => ({
        data: [
          {
            dog_id: "d-1000",
            visit_count: 3,
            median_interval_days: 42,
            last_groomed_date: "2026-01-01",
            last_service: "full-groom",
          },
        ],
        error: null,
      }),
    });

    const { result } = renderHook(() => useRetentionData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.available).toBe(true);
    expect(dogsFetch).toHaveBeenCalledTimes(2);
    expect(result.current.candidates.some((c) => c.dogId === "d-1000")).toBe(true);
  });
});
