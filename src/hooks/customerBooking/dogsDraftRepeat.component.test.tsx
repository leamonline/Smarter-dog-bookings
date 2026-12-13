import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { RepeatSeed } from "../../engine/repeatBooking";
import { useBookingDraftAutosave } from "./useBookingDraftAutosave";
import { useCustomerDogs } from "./useCustomerDogs";
import { useRepeatBooking } from "./useRepeatBooking";

// The real wizard client is a module singleton, so it must be one stable object
// here too: a fresh object each render would change the hook's dependencies.
const cache = new WeakMap<object, never>();
function wizardOf(listDogs: unknown, connected = true): never {
  const key = listDogs as object;
  const hit = cache.get(key);
  if (hit) return hit;
  const w = { connected, readyFor: () => true, listDogs } as never;
  cache.set(key, w);
  return w;
}

const row = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  name: id.toUpperCase(),
  breed: null,
  size: "small",
  reportedSize: "small",
  isPregnant: false,
  ...extra,
});

describe("useCustomerDogs", () => {
  it("loads, maps rows (empty breed, null photo) and stops loading", async () => {
    const listDogs = vi.fn().mockResolvedValue({ dogs: [row("a")], error: null });
    const wizard = wizardOf(listDogs);
    const { result } = renderHook(() => useCustomerDogs(wizard, "human-1"));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.dogs).toEqual([
      { id: "a", name: "A", breed: "", size: "small", reportedSize: "small", isPregnant: false, photoPath: null },
    ]);
    expect(result.current.error).toBeNull();
    expect(listDogs.mock.calls[0][0].humanId).toBe("human-1");
  });

  it("replaces SQL errors with safe copy", async () => {
    const w1 = wizardOf(vi.fn().mockResolvedValue({ dogs: [], error: { code: "42501", message: "permission denied for table dogs" } }));
    const a = renderHook(() => useCustomerDogs(w1, "h"));
    await waitFor(() => expect(a.result.current.error).toMatch(/contact the salon/));
    expect(a.result.current.loading).toBe(false);

    const w2 = wizardOf(vi.fn().mockRejectedValue(new Error("")));
    const b = renderHook(() => useCustomerDogs(w2, "h"));
    await waitFor(() => expect(b.result.current.error).toBe("Could not load your dogs"));
  });

  it("does not spin when disconnected", () => {
    const listDogs = vi.fn();
    const { result } = renderHook(() => useCustomerDogs(wizardOf(listDogs, false), "h"));
    expect(listDogs).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  it("a retry aborts the load in flight, and only the latest answer wins", async () => {
    const resolvers: Array<(v: unknown) => void> = [];
    const signals: AbortSignal[] = [];
    const listDogs = vi.fn(({ signal }: { signal: AbortSignal }) => {
      signals.push(signal);
      return new Promise((r) => resolvers.push(r));
    });
    const { result } = renderHook(() => useCustomerDogs(wizardOf(listDogs), "h"));
    act(() => { void result.current.refetch(); });
    expect(resolvers).toHaveLength(2);
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);
    await act(async () => { resolvers[1]({ dogs: [row("new")], error: null }); });
    await act(async () => { resolvers[0]({ dogs: [row("old")], error: null }); });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.dogs.map((d) => d.id)).toEqual(["new"]);
  });

  it("discards A after sign-out and loads only B on restoration", async () => {
    let resolve!: (value: unknown) => void;
    const listDogs = vi.fn().mockImplementationOnce(() => new Promise(r => { resolve = r; }))
      .mockResolvedValue({ dogs: [row("b")] });
    let owner = "";
    const wizard = { connected: true, listDogs, readyFor: (id: string) => id === owner } as never;
    const { result, rerender } = renderHook(id => useCustomerDogs(wizard, id), { initialProps: "a" });
    expect(listDogs).not.toHaveBeenCalled();
    owner = "a";
    rerender("a");
    owner = "";
    rerender("a");
    expect(listDogs.mock.calls[0][0].signal.aborted).toBe(true);
    owner = "b";
    rerender("b");
    await waitFor(() => expect(result.current.dogs[0]?.id).toBe("b"));
    await act(async () => resolve({ dogs: [row("a")] }));
    expect(result.current.dogs.map(d => d.id)).toEqual(["b"]);
    owner = "";
    rerender("b");
    expect(result.current.dogs).toEqual([]);
  });

  it("allows retry after an offline read", async () => {
    const read = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue({ dogs: [row("a")] });
    const { result } = renderHook(() => useCustomerDogs(wizardOf(read), "a"));
    await waitFor(() => expect(result.current.error).toMatch(/connection/));
    await act(() => result.current.refetch());
    expect(result.current.dogs[0]?.id).toBe("a");
  });

  it("aborts on unmount", () => {
    const signals: AbortSignal[] = [];
    const listDogs = vi.fn(({ signal }: { signal: AbortSignal }) => { signals.push(signal); return new Promise(() => {}); });
    const { unmount } = renderHook(() => useCustomerDogs(wizardOf(listDogs), "h"));
    unmount();
    expect(signals[0].aborted).toBe(true);
  });

  it("addDog appends", async () => {
    const listDogs = vi.fn().mockResolvedValue({ dogs: [row("a")], error: null });
    const { result } = renderHook(() => useCustomerDogs(wizardOf(listDogs), "h"));
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.addDog({ id: "z", name: "Z" } as never));
    expect(result.current.dogs.map((d) => d.id)).toEqual(["a", "z"]);
  });
});

describe("useBookingDraftAutosave", () => {
  const base = { step: 3 as const, selectedDogs: [], services: {}, selectedDate: null, slotAllocation: null };

  it("saves the five fields while in progress", () => {
    const save = vi.fn();
    const clear = vi.fn();
    renderHook(() => useBookingDraftAutosave({ save, clear, finished: false, ...base }));
    expect(save).toHaveBeenCalledWith({ step: 3, selectedDogs: [], services: {}, selectedDate: null, slotAllocation: null });
    expect(clear).not.toHaveBeenCalled();
  });

  it("clears instead of saving once finished", () => {
    const save = vi.fn();
    const clear = vi.fn();
    renderHook(() => useBookingDraftAutosave({ save, clear, finished: true, ...base }));
    expect(clear).toHaveBeenCalledTimes(1);
    expect(save).not.toHaveBeenCalled();
  });

  it("saves again when a field changes", () => {
    const save = vi.fn();
    const clear = vi.fn();
    const { rerender } = renderHook((p: { step: 1 | 2 | 3 }) => useBookingDraftAutosave({ save, clear, finished: false, ...base, step: p.step }), {
      initialProps: { step: 2 },
    });
    rerender({ step: 3 });
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1][0].step).toBe(3);
  });
});

describe("useRepeatBooking", () => {
  const entries = [{ dogId: "a", service: "full-groom" }, { dogId: "b", service: "full-groom" }];
  const dogs = [{ id: "a", name: "A", size: "small", isPregnant: false }] as never[];

  function setup(over: Partial<Parameters<typeof useRepeatBooking>[0]> = {}) {
    const onApply = vi.fn<(s: RepeatSeed) => void>();
    const hook = renderHook((p: Parameters<typeof useRepeatBooking>[0]) => useRepeatBooking(p), {
      initialProps: { entries, draftHasDogs: false, dogs, dogsLoading: false, dogsError: null, onApply, ...over },
    });
    return { onApply, ...hook };
  }

  it("is off with nothing to repeat", () => {
    expect(setup({ entries: [] }).result.current.repeatMode).toBe("off");
  });

  it("applies straight away with no draft, once the dogs have loaded, and counts the dogs it skipped", async () => {
    const { result, onApply } = setup();
    await waitFor(() => expect(result.current.repeatMode).toBe("done"));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply.mock.calls[0][0].selectedDogs.map((d) => d.dogId)).toEqual(["a"]);
    expect(result.current.repeatSkipped).toBe(1);
  });

  it("waits while dogs are loading", () => {
    const { result, onApply } = setup({ dogsLoading: true });
    expect(onApply).not.toHaveBeenCalled();
    expect(result.current.repeatMode).toBe("apply");
  });

  it("gives up quietly if the dog list failed to load", async () => {
    const { result, onApply } = setup({ dogsError: "nope" });
    await waitFor(() => expect(result.current.repeatMode).toBe("done"));
    expect(onApply).not.toHaveBeenCalled();
    expect(result.current.repeatSkipped).toBeNull();
  });

  it("applies nothing when none of the dogs are still bookable", async () => {
    const { result, onApply } = setup({ dogs: [] });
    await waitFor(() => expect(result.current.repeatMode).toBe("done"));
    expect(onApply).not.toHaveBeenCalled();
    expect(result.current.repeatSkipped).toBeNull();
  });

  it("asks when a draft exists, and carrying on is the safe default", () => {
    const { result, onApply } = setup({ draftHasDogs: true });
    expect(result.current.repeatMode).toBe("ask");
    act(() => result.current.carryOn());
    expect(result.current.repeatMode).toBe("done");
    expect(onApply).not.toHaveBeenCalled();
  });

  it("starting from the last visit replaces the draft", async () => {
    const { result, onApply } = setup({ draftHasDogs: true });
    act(() => result.current.startFromLastVisit());
    await waitFor(() => expect(result.current.repeatMode).toBe("done"));
    expect(onApply).toHaveBeenCalledTimes(1);
  });
});
