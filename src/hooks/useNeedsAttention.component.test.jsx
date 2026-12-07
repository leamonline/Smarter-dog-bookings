import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BOOKING_STATUS, keepingNullStatusOr } from "../constants/salon";

const clientRef = { current: null };

vi.mock("../supabase/client", () => ({
  get supabase() {
    return clientRef.current;
  },
}));

import { useNeedsAttention } from "./useNeedsAttention";

describe("useNeedsAttention", () => {
  beforeEach(() => {
    clientRef.current = null;
  });

  it("uses keepingNullStatusOr so NULL-status bookings remain in the backlog", async () => {
    const calls = [];
    const builder = {};
    for (const m of ["select", "gte", "lt", "or", "neq", "order"]) {
      builder[m] = vi.fn((...args) => {
        calls.push({ method: m, args });
        return builder;
      });
    }
    builder.abortSignal = vi.fn().mockResolvedValue({
      data: [
        {
          id: "b-null",
          booking_date: "2025-01-02",
          slot: "09:00",
          size: "small",
          service: "full-groom",
          status: null,
          payment: "Due at Pick-up",
          dog_id: "d-1",
          dog_name_snapshot: "Milo",
        },
      ],
      error: null,
    });
    clientRef.current = { from: vi.fn(() => builder) };

    const { result } = renderHook(() => useNeedsAttention());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.available).toBe(true);
    expect(calls.filter((c) => c.method === "or").map((c) => c.args)).toEqual([
      [keepingNullStatusOr([BOOKING_STATUS.CANCELLED])],
    ]);
    expect(calls.filter((c) => c.method === "neq")).toEqual([]);
  });
});
