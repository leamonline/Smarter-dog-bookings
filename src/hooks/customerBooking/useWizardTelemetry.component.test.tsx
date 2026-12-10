import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../lib/analytics", () => ({ mirrorIfLogged: vi.fn() }));

import { mirrorIfLogged } from "../../lib/analytics";
import { clearFunnelSession } from "../../lib/funnelSession";
import { useWizardTelemetry, type WizardTelemetryInput } from "./useWizardTelemetry";

type FakeWizard = {
  connected: boolean;
  logFunnel: ReturnType<typeof vi.fn>;
  logDenial: ReturnType<typeof vi.fn>;
};

function makeWizard(over: Partial<FakeWizard> = {}): FakeWizard {
  return {
    connected: true,
    logFunnel: vi.fn().mockResolvedValue({ error: null }),
    logDenial: vi.fn().mockResolvedValue({ error: null }),
    ...over,
  };
}

const dog = (id: string, size = "small") => ({ dogId: id, name: id, size }) as never;

function run(wizard: FakeWizard, over: Partial<WizardTelemetryInput> = {}) {
  const base = {
    wizard: wizard as never,
    humanId: "human-1",
    step: 2,
    selectedDogs: [] as never[],
    services: {},
    dogs: [{ id: "d1", name: "A", size: "small" }] as never[],
    dogsLoading: false,
    ...over,
  } satisfies WizardTelemetryInput;
  return renderHook((props: WizardTelemetryInput) => useWizardTelemetry(props), { initialProps: base });
}

beforeEach(() => {
  sessionStorage.clear();
  clearFunnelSession();
  vi.clearAllMocks();
});

describe("useWizardTelemetry: funnel", () => {
  it("logs 'started' once on mount, however often it remounts in one attempt", () => {
    const wizard = makeWizard();
    run(wizard).unmount();
    run(wizard);
    const steps = wizard.logFunnel.mock.calls.map(([arg]) => arg.step);
    expect(steps.filter((s) => s === "started")).toHaveLength(1);
  });

  it("carries the human id, a session id, a step index and the dog count", () => {
    const wizard = makeWizard();
    const { result } = run(wizard, { selectedDogs: [dog("a"), dog("b")] });
    result.current.fireFunnel("select_dogs");
    const call = wizard.logFunnel.mock.calls.find(([arg]) => arg.step === "select_dogs")![0];
    expect(call).toMatchObject({ step: "select_dogs", humanId: "human-1", dogCount: 2 });
    expect(typeof call.sessionId).toBe("string");
    expect(Number.isInteger(call.stepIndex)).toBe(true);
    expect(new Date(call.occurredAt).toString()).not.toBe("Invalid Date");
  });

  it("hands out strictly increasing step indexes", () => {
    const wizard = makeWizard();
    const { result } = run(wizard);
    result.current.fireFunnel("select_dogs");
    result.current.fireFunnel("select_service");
    const idx = wizard.logFunnel.mock.calls.map(([arg]) => arg.stepIndex);
    expect(idx).toEqual([...idx].sort((a, b) => a - b));
    expect(new Set(idx).size).toBe(idx.length);
  });

  it("reports no dog count when none are chosen", () => {
    const wizard = makeWizard();
    const { result } = run(wizard);
    result.current.fireFunnel("select_dogs");
    expect(wizard.logFunnel.mock.calls.at(-1)![0].dogCount).toBeNull();
  });

  it("follows the dog count as the selection changes", () => {
    const wizard = makeWizard();
    const { result, rerender } = run(wizard);
    rerender({ ...baseProps(wizard), selectedDogs: [dog("a")] });
    result.current.fireFunnel("select_service");
    expect(wizard.logFunnel.mock.calls.at(-1)![0].dogCount).toBe(1);
  });

  it("mirrors a logged event to analytics", async () => {
    const wizard = makeWizard();
    const { result } = run(wizard);
    result.current.fireFunnel("select_dogs");
    await Promise.resolve();
    await Promise.resolve();
    expect(mirrorIfLogged).toHaveBeenCalled();
  });

  it("logs nothing when the wizard is not connected", () => {
    const wizard = makeWizard({ connected: false });
    const { result } = run(wizard);
    result.current.fireFunnel("select_dogs");
    result.current.fireConfirmFailed({ code: "x", detail: "y" } as never);
    expect(wizard.logFunnel).not.toHaveBeenCalled();
  });

  it("never throws or rejects into the wizard when logging blows up", async () => {
    const sync = makeWizard({ logFunnel: vi.fn(() => { throw new Error("boom"); }) });
    const a = run(sync).result;
    expect(() => a.current.fireFunnel("select_dogs")).not.toThrow();

    const rejecting = makeWizard({ logFunnel: vi.fn().mockRejectedValue(new Error("nope")) });
    const b = run(rejecting).result;
    expect(() => b.current.fireFunnel("select_slot")).not.toThrow();
    await Promise.resolve();
  });

  it("logs a confirm failure with its code and detail", () => {
    const wizard = makeWizard();
    const { result } = run(wizard);
    result.current.fireConfirmFailed({ code: "capacity", detail: "full" } as never);
    const call = wizard.logFunnel.mock.calls.find(([arg]) => arg.step === "confirm_failed")![0];
    expect(call).toMatchObject({ failureCode: "capacity", failureDetail: "full", humanId: "human-1" });
  });
});

describe("useWizardTelemetry: blockers", () => {
  it("logs no_dogs_on_file once at step 1 with an empty, loaded dog list", () => {
    const wizard = makeWizard();
    const { rerender } = run(wizard, { step: 1, dogs: [] });
    rerender({ ...baseProps(wizard), step: 1, dogs: [] });
    const blocked = wizard.logFunnel.mock.calls.filter(([arg]) => arg.blockedReason);
    expect(blocked).toHaveLength(1);
    expect(blocked[0][0]).toMatchObject({ step: "select_dogs", blockedReason: "no_dogs_on_file" });
  });

  it("stays quiet while the dogs are loading", () => {
    const wizard = makeWizard();
    run(wizard, { step: 1, dogs: [], dogsLoading: true });
    expect(wizard.logFunnel.mock.calls.filter(([arg]) => arg.blockedReason)).toHaveLength(0);
  });

  it("stays quiet away from step 1", () => {
    const wizard = makeWizard();
    run(wizard, { step: 2, dogs: [] });
    expect(wizard.logFunnel.mock.calls.filter(([arg]) => arg.blockedReason)).toHaveLength(0);
  });

  it("stays quiet when the customer had a dog to pick", () => {
    const wizard = makeWizard();
    run(wizard, { step: 1 });
    expect(wizard.logFunnel.mock.calls.filter(([arg]) => arg.blockedReason)).toHaveLength(0);
  });

  it("handleDateAvailability logs a blocker only when the dates gave no way forward", () => {
    const wizard = makeWizard();
    const { result } = run(wizard);
    result.current.handleDateAvailability({ pageIndex: 0, openDayCount: 3, complete: true });
    expect(wizard.logFunnel.mock.calls.filter(([arg]) => arg.blockedReason)).toHaveLength(0);
    result.current.handleDateAvailability({ pageIndex: 0, openDayCount: 0, complete: true });
    const blocked = wizard.logFunnel.mock.calls.filter(([arg]) => arg.blockedReason);
    for (const [arg] of blocked) expect(arg.step).toBe("select_date");
  });
});

describe("useWizardTelemetry: denials", () => {
  it("logs an 'unavailable' denial once per date and dog set", () => {
    const wizard = makeWizard();
    const { result } = run(wizard, { selectedDogs: [dog("b"), dog("a", "large")], services: { b: "full-groom" } as never });
    result.current.handleNoAvailability({ date: "2099-06-15", isToday: false });
    result.current.handleNoAvailability({ date: "2099-06-15", isToday: false });
    expect(wizard.logDenial).toHaveBeenCalledTimes(1);
    expect(wizard.logDenial.mock.calls[0][0]).toMatchObject({
      reasonCode: "unavailable",
      requestedDate: "2099-06-15",
      dogCount: 2,
      size: "small",
      service: "full-groom",
      source: "portal",
      humanId: "human-1",
      alternativeShown: true,
      reasonDetail: "No availability for these dogs on this date",
    });
  });

  it("words today's denial differently and logs a different date separately", () => {
    const wizard = makeWizard();
    const { result } = run(wizard, { selectedDogs: [dog("a")] });
    result.current.handleNoAvailability({ date: "2099-06-15", isToday: true });
    result.current.handleNoAvailability({ date: "2099-06-16", isToday: false });
    expect(wizard.logDenial).toHaveBeenCalledTimes(2);
    expect(wizard.logDenial.mock.calls[0][0].reasonDetail).toBe("No last-minute slots for these dogs today");
  });

  it("dedupes regardless of the order dogs were picked in", () => {
    const wizard = makeWizard();
    const first = run(wizard, { selectedDogs: [dog("a"), dog("b")] });
    first.result.current.handleNoAvailability({ date: "2099-06-15", isToday: false });
    first.rerender({ ...baseProps(wizard), selectedDogs: [dog("b"), dog("a")] });
    first.result.current.handleNoAvailability({ date: "2099-06-15", isToday: false });
    expect(wizard.logDenial).toHaveBeenCalledTimes(1);
  });

  it("never throws or rejects into the wizard when denial logging fails", async () => {
    const wizard = makeWizard({ logDenial: vi.fn().mockRejectedValue(new Error("nope")) });
    const { result } = run(wizard);
    expect(() => result.current.fireDenialLog({ reasonCode: "unavailable" } as never)).not.toThrow();
    await Promise.resolve();
    const thrower = makeWizard({ logDenial: vi.fn(() => { throw new Error("sync"); }) });
    const t = run(thrower).result;
    expect(() => t.current.fireDenialLog({ reasonCode: "unavailable" } as never)).not.toThrow();
  });

  it("does nothing when not connected", () => {
    const wizard = makeWizard({ connected: false });
    const { result } = run(wizard);
    result.current.fireDenialLog({ reasonCode: "unavailable" } as never);
    expect(wizard.logDenial).not.toHaveBeenCalled();
  });
});

describe("useWizardTelemetry: stability", () => {
  it("returns the same object while nothing it depends on changes", () => {
    const wizard = makeWizard();
    const props = baseProps(wizard);
    const { result, rerender } = renderHook((p: WizardTelemetryInput) => useWizardTelemetry(p), {
      initialProps: props,
    });
    const first = result.current;
    rerender({ ...props });
    expect(result.current).toBe(first);
  });

  it("changes only the denial handler when the selection changes", () => {
    const wizard = makeWizard();
    const props = baseProps(wizard);
    const { result, rerender } = renderHook((p: WizardTelemetryInput) => useWizardTelemetry(p), {
      initialProps: props,
    });
    const first = result.current;
    rerender({ ...props, selectedDogs: [dog("a")] });
    expect(result.current.fireFunnel).toBe(first.fireFunnel);
    expect(result.current.fireBlocker).toBe(first.fireBlocker);
    expect(result.current.handleNoAvailability).not.toBe(first.handleNoAvailability);
  });
});

function baseProps(wizard: FakeWizard): WizardTelemetryInput {
  return {
    wizard: wizard as never,
    humanId: "human-1",
    step: 2,
    selectedDogs: [],
    services: {},
    dogs: [{ id: "d1", name: "A", size: "small" }] as never[],
    dogsLoading: false,
  };
}
