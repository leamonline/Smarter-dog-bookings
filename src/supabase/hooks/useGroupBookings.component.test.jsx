import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BOOKING_STATUS } from "../../constants/salon";

const clientRef = { current: null };

vi.mock("../client", () => ({
  get supabase() {
    return clientRef.current;
  },
}));

import { useGroupBookings } from "./useGroupBookings";

describe("useGroupBookings", () => {
  beforeEach(() => {
    clientRef.current = null;
  });

  it("cancels future series bookings with a status update instead of deleting rows", async () => {
    const writtenPatches = [];
    const deleteFn = vi.fn();

    const rows = [
      {
        id: "b-1",
        booking_date: "2099-07-01",
        slot: "09:00",
        service: "full-groom",
        size: "small",
        status: BOOKING_STATUS.BOOKED,
      },
      {
        id: "b-2",
        booking_date: "2099-07-29",
        slot: "09:00",
        service: "full-groom",
        size: "small",
        status: BOOKING_STATUS.BOOKED,
      },
    ];

    clientRef.current = {
      from: vi.fn(() => {
        const builder = {};
        for (const m of ["select", "eq", "order", "in"]) {
          builder[m] = vi.fn(() => builder);
        }
        builder.abortSignal = vi.fn().mockResolvedValue({ data: rows, error: null });
        builder.delete = deleteFn;
        builder.update = vi.fn((patch) => {
          writtenPatches.push(patch);
          return {
            in: vi.fn((_col, ids) => ({
              select: vi.fn().mockResolvedValue({
                data: ids.map((id) => ({ id, status: BOOKING_STATUS.CANCELLED })),
                error: null,
              }),
            })),
          };
        });
        return builder;
      }),
    };

    const { result, rerender } = renderHook(({ groupId }) => useGroupBookings(groupId), {
      initialProps: { groupId: "group-1" },
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.chainBookings).toHaveLength(2);

    let outcome;
    await act(async () => {
      outcome = await result.current.cancelBookings(["b-2"]);
    });

    expect(outcome).toEqual({ success: true });
    expect(deleteFn).not.toHaveBeenCalled();
    expect(writtenPatches).toEqual([
      {
        status: BOOKING_STATUS.CANCELLED,
        cancellation_cause: "staff",
        cancel_reason: "Recurring series cancelled",
      },
    ]);
    expect(result.current.chainBookings.find((b) => b.id === "b-2")?.status).toBe(
      BOOKING_STATUS.CANCELLED,
    );

    rerender({ groupId: null });
    await waitFor(() => expect(result.current.chainBookings).toEqual([]));
  });
});
