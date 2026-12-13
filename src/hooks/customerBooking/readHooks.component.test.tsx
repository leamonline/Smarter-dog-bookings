import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const loggerError = vi.hoisted(() => vi.fn());
vi.mock("../../lib/logger", () => ({ logger: { error: loggerError, warn: vi.fn(), info: vi.fn() } }));

import { LEGACY_BOOKING_HORIZON_DAYS, UNKNOWN_PORTAL_POLICY } from "../../supabase/customerBookingRules";
import { useChangeDeadlinePreview } from "./useChangeDeadlinePreview";
import { useDepositRequirement } from "./useDepositRequirement";
import { usePortalPolicy } from "./usePortalPolicy";

const wiz = (over: Record<string, unknown> = {}) =>
  ({
    connected: true,
    readyFor: () => true,
    resolvePortalPolicy: vi.fn(),
    resolveChangeDeadlinePreview: vi.fn(),
    getBookingRules: vi.fn(),
    ...over,
  }) as never;

beforeEach(() => vi.clearAllMocks());

describe("UNKNOWN_PORTAL_POLICY", () => {
  it("carries the legacy booking horizon, which the wizard now reads from the policy", () => {
    expect(UNKNOWN_PORTAL_POLICY.horizonDays).toBe(LEGACY_BOOKING_HORIZON_DAYS);
    expect(LEGACY_BOOKING_HORIZON_DAYS).toBe(28);
  });
});

describe("usePortalPolicy", () => {
  it("starts on the unknown policy and adopts the server's", async () => {
    const policy = { ...UNKNOWN_PORTAL_POLICY, horizonDays: 42, allowCancellations: false };
    const w = wiz({ resolvePortalPolicy: vi.fn().mockResolvedValue(policy) });
    const { result } = renderHook(() => usePortalPolicy(w, "a"));
    expect(result.current.policy).toBe(UNKNOWN_PORTAL_POLICY);
    await waitFor(() => expect(result.current.policy).toBe(policy));
  });

  it("stays on the unknown policy and logs when the read rejects", async () => {
    const w = wiz({ resolvePortalPolicy: vi.fn().mockRejectedValue(new Error("rpc")) });
    const { result } = renderHook(() => usePortalPolicy(w, "a"));
    await waitFor(() => expect(loggerError).toHaveBeenCalled());
    expect(loggerError.mock.calls[0][0]).toBe("Failed to fetch customer booking rules");
    expect(loggerError.mock.calls[0][2]).toEqual({
      tags: { component: "BookingWizard", op: "current_customer_booking_rules" },
    });
    expect(result.current.policy).toBe(UNKNOWN_PORTAL_POLICY);
  });

  it("does not ask when not connected", () => {
    const w = wiz({ connected: false });
    const { result } = renderHook(() => usePortalPolicy(w, "a"));
    expect((w as never as { resolvePortalPolicy: ReturnType<typeof vi.fn> }).resolvePortalPolicy).not.toHaveBeenCalled();
    expect(result.current.policy).toBe(UNKNOWN_PORTAL_POLICY);
  });

  it("does not read unlinked, keeps a pending read on refresh and drops it across accounts", async () => {
    let owner = "";
    let resolve!: (value: unknown) => void;
    const read = vi.fn().mockImplementationOnce(() => new Promise(r => { resolve = r; }))
      .mockResolvedValue({ ...UNKNOWN_PORTAL_POLICY, horizonDays: 180 });
    const w = wiz({ readyFor: (id: string) => id === owner, resolvePortalPolicy: read });
    const { result, rerender } = renderHook(id => usePortalPolicy(w, id), { initialProps: "a" });
    expect(read).not.toHaveBeenCalled();
    owner = "a";
    rerender("a");
    rerender("a");
    expect(read).toHaveBeenCalledTimes(1);
    owner = "";
    rerender("a");
    owner = "b";
    rerender("b");
    await waitFor(() => expect(result.current.policy.horizonDays).toBe(180));
    await act(async () => resolve({ horizonDays: 42 }));
    expect(result.current.policy.horizonDays).toBe(180);
  });

  it("bounds offline retries and restores 180 days when back online", async () => {
    vi.useFakeTimers();
    try {
      const read = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
      const w = wiz({ resolvePortalPolicy: read });
      const { result } = renderHook(() => usePortalPolicy(w, "a"));
      await act(() => vi.advanceTimersByTimeAsync(20000));
      expect(read).toHaveBeenCalledTimes(3);
      expect(loggerError).not.toHaveBeenCalled();
      expect(result.current.error).toMatch(/connection/);
      read.mockResolvedValue({ ...UNKNOWN_PORTAL_POLICY, horizonDays: 180 });
      await act(async () => { window.dispatchEvent(new Event("online")); });
      expect(result.current.policy.horizonDays).toBe(180);
      expect(result.current.error).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it("ignores an answer that arrives after unmount", async () => {
    let resolve!: (p: unknown) => void;
    const w = wiz({ resolvePortalPolicy: vi.fn(() => new Promise((r) => { resolve = r; })) });
    const { result, unmount } = renderHook(() => usePortalPolicy(w, "a"));
    unmount();
    resolve({ ...UNKNOWN_PORTAL_POLICY, horizonDays: 99 });
    await Promise.resolve();
    expect(result.current.policy).toBe(UNKNOWN_PORTAL_POLICY);
  });
});

describe("useChangeDeadlinePreview", () => {
  const allocation = { dropOffTime: "09:00", assignments: [{ dogId: "d", slot: "09:00" }], groupId: "g" } as never;
  const preview = { passed: true, allowCancellations: true, allowRescheduling: true, minCancellationHours: 24 };

  it("asks nothing while disabled", () => {
    const w = wiz();
    const { result } = renderHook(() =>
      useChangeDeadlinePreview({ wizard: w, enabled: false, selectedDate: "2099-06-15", slotAllocation: allocation }),
    );
    expect((w as never as { resolveChangeDeadlinePreview: ReturnType<typeof vi.fn> }).resolveChangeDeadlinePreview).not.toHaveBeenCalled();
    expect(result.current).toBeNull();
  });

  it("asks for the exact date and anchor slot once enabled, and returns the answer", async () => {
    const fn = vi.fn().mockResolvedValue(preview);
    const w = wiz({ resolveChangeDeadlinePreview: fn });
    const { result } = renderHook(() =>
      useChangeDeadlinePreview({ wizard: w, enabled: true, selectedDate: "2099-06-15", slotAllocation: allocation }),
    );
    await waitFor(() => expect(result.current).toEqual(preview));
    expect(fn.mock.calls[0][0]).toEqual({ bookingDate: "2099-06-15", slot: "09:00" });
  });

  it("clears to null and does not ask when there is no date or slot", () => {
    const fn = vi.fn();
    const w = wiz({ resolveChangeDeadlinePreview: fn });
    const { result } = renderHook(() =>
      useChangeDeadlinePreview({ wizard: w, enabled: true, selectedDate: null, slotAllocation: null }),
    );
    expect(fn).not.toHaveBeenCalled();
    expect(result.current).toBeNull();
  });

  it("goes quiet (null) and logs when the read rejects", async () => {
    const w = wiz({ resolveChangeDeadlinePreview: vi.fn().mockRejectedValue(new Error("rpc")) });
    const { result } = renderHook(() =>
      useChangeDeadlinePreview({ wizard: w, enabled: true, selectedDate: "2099-06-15", slotAllocation: allocation }),
    );
    await waitFor(() => expect(loggerError).toHaveBeenCalled());
    expect(loggerError.mock.calls[0][2]).toEqual({
      tags: { component: "BookingWizard", op: "customer_change_deadline_preview" },
    });
    expect(result.current).toBeNull();
  });

  it("drops a stale answer when it is switched off, so another date never inherits it", async () => {
    const fn = vi.fn().mockResolvedValue(preview);
    const w = wiz({ resolveChangeDeadlinePreview: fn });
    const { result, rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) =>
        useChangeDeadlinePreview({ wizard: w, enabled, selectedDate: "2099-06-15", slotAllocation: allocation }),
      { initialProps: { enabled: true } },
    );
    await waitFor(() => expect(result.current).toEqual(preview));
    rerender({ enabled: false });
    expect(result.current).toBeNull();
  });

  it("re-asks when the date changes", async () => {
    const fn = vi.fn().mockResolvedValue(preview);
    const w = wiz({ resolveChangeDeadlinePreview: fn });
    const { rerender } = renderHook(
      ({ date }: { date: string }) =>
        useChangeDeadlinePreview({ wizard: w, enabled: true, selectedDate: date, slotAllocation: allocation }),
      { initialProps: { date: "2099-06-15" } },
    );
    rerender({ date: "2099-06-16" });
    await waitFor(() => expect(fn).toHaveBeenCalledTimes(2));
    expect(fn.mock.calls[1][0].bookingDate).toBe("2099-06-16");
  });
});

describe("useDepositRequirement", () => {
  it("is null until established, then the owner's flag", async () => {
    const getBookingRules = vi.fn().mockResolvedValue({ depositRequired: true });
    const { result } = renderHook(() => useDepositRequirement(wiz({ getBookingRules }), "human-1"));
    expect(result.current).toBeNull();
    await waitFor(() => expect(result.current).toBe(true));
    expect(getBookingRules).toHaveBeenCalledWith("human-1");
  });

  it("stays null when there are no rules", async () => {
    const getBookingRules = vi.fn().mockResolvedValue(null);
    const { result } = renderHook(() => useDepositRequirement(wiz({ getBookingRules }), "human-1"));
    await waitFor(() => expect(getBookingRules).toHaveBeenCalled());
    expect(result.current).toBeNull();
  });

  it("fails open (null) and logs when the read rejects", async () => {
    const getBookingRules = vi.fn().mockRejectedValue(new Error("rpc"));
    const { result } = renderHook(() => useDepositRequirement(wiz({ getBookingRules }), "human-1"));
    await waitFor(() => expect(loggerError).toHaveBeenCalled());
    expect(loggerError.mock.calls[0][0]).toBe("Failed to fetch per-human booking rules");
    expect(loggerError.mock.calls[0][2]).toEqual({ tags: { component: "BookingWizard", op: "get_booking_rules" } });
    expect(result.current).toBeNull();
  });
});
