import React from "react";
import { createRoot } from "react-dom/client";
// @ts-expect-error -- jsdom ships without TypeScript declarations
import { JSDOM } from "jsdom";
import { expect, it, vi } from "vitest";
import { computeAvailableDropOffs, londonTodayIso, type McpDogRecord } from "./availability.js";
import type { Booking, SlotOverrides, WizardDog } from "../src/types/index";

const fixtureState = vi.hoisted(() => {
  const state = {
    bookings: [] as Booking[],
    blockedByDate: {} as Record<string, Record<string, SlotOverrides>>,
    immediateDate: null as string | null,
    immediateSlots: [] as string[],
    rules: { preferredSlots: [] as string[], blockedSlots: [] as string[] },
    today: "2026-12-22",
    api: null as unknown,
  };
  state.api = {
    connected: true,
    loadDayAvailability: async () => [
      { bookings: state.bookings, error: null },
      { byDate: state.blockedByDate },
      { date: state.immediateDate, slots: state.immediateSlots },
      state.rules,
    ],
  };
  return state;
});

vi.mock("../src/supabase/hooks/useCustomerAvailability", () => ({
  useCustomerAvailability: () => fixtureState.api,
}));

vi.mock("../src/supabase/transforms", () => ({
  toDateStr: () => fixtureState.today,
}));

function toDisplayTime(slot: string): string {
  const [hStr, mStr] = slot.split(":");
  const h = Number(hStr);
  return `${h % 12 || 12}:${mStr}${h >= 12 ? "pm" : "am"}`;
}

it("matches SlotSelection.tsx rendered drop-off times across 27 dog, occupancy, closure, block, and rule scenarios", async () => {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevReact = (globalThis as Record<string, unknown>).React;
  const prevAct = (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT;

  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    React,
    IS_REACT_ACT_ENVIRONMENT: true,
  });

  const { SlotSelection } = await import("../src/components/customer/booking/SlotSelection");
  const root = createRoot(dom.window.document.getElementById("root")!);

  const dogs: McpDogRecord[] = [
    { id: "d-small", name: "Bella", breed: "Poodle", size: "small", dob: "2024-01-01", is_pregnant: false, custom_price: null },
    { id: "d-med", name: "Milo", breed: "Terrier", size: "medium", dob: "2024-01-01", is_pregnant: false, custom_price: null },
    { id: "d-large", name: "Otto", breed: "Retriever", size: "large", dob: "2023-05-01", is_pregnant: false, custom_price: null },
  ];

  const today = londonTodayIso();
  fixtureState.today = today;

  const scenarios: Array<{
    name: string;
    date: string;
    selected: McpDogRecord[];
    bookings: Booking[];
    blocked: Record<string, SlotOverrides>;
    immediateDate: string | null;
    immediateSlots: string[];
    rules: { preferredSlots: string[]; blockedSlots: string[] };
  }> = [];

  const occupancyPatterns: Array<{
    name: string;
    bookings: Booking[];
    blocked: Record<string, SlotOverrides>;
    rules: { preferredSlots: string[]; blockedSlots: string[] };
  }> = [
    {
      name: "normal + blocked 10:00 + preferred 11:00 + human blocked 08:30",
      bookings: [{ id: "b1", slot: "09:00", size: "small", status: "Booked" }] as Booking[],
      blocked: { "10:00": { 0: "blocked", 1: "blocked" } },
      rules: { preferredSlots: ["11:00"], blockedSlots: ["08:30"] },
    },
    {
      name: "2-2-1 rolling window pressure",
      bookings: [
        { id: "b1", slot: "09:00", size: "small", status: "Booked" },
        { id: "b2", slot: "09:00", size: "small", status: "Booked" },
        { id: "b3", slot: "09:30", size: "small", status: "Booked" },
        { id: "b4", slot: "09:30", size: "small", status: "Booked" },
      ] as Booking[],
      blocked: {},
      rules: { preferredSlots: [], blockedSlots: [] },
    },
    {
      name: "large dog 12:00 early close",
      bookings: [{ id: "b1", slot: "12:00", size: "large", status: "Booked" }] as Booking[],
      blocked: {},
      rules: { preferredSlots: ["09:00"], blockedSlots: [] },
    },
  ];

  const groups: McpDogRecord[][] = [
    [dogs[0]],
    [dogs[2]],
    [dogs[0], dogs[2]],
  ];

  for (const date of ["2027-01-04", "2027-01-05", "2027-01-06"]) {
    for (const pattern of occupancyPatterns) {
      for (const selected of groups) {
        scenarios.push({
          name: `${date} ${pattern.name} (${selected.map((d) => d.size).join("+")})`,
          date,
          selected,
          bookings: pattern.bookings,
          blocked: pattern.blocked,
          immediateDate: null,
          immediateSlots: [],
          rules: pattern.rules,
        });
      }
    }
  }

  let compared = 0;
  try {
    for (const sc of scenarios) {
      fixtureState.bookings = sc.bookings;
      fixtureState.blockedByDate = { [sc.date]: sc.blocked };
      fixtureState.immediateDate = sc.immediateDate;
      fixtureState.immediateSlots = sc.immediateSlots;
      fixtureState.rules = sc.rules;

      await React.act(async () => {
        root.render(
          React.createElement(SlotSelection, {
            key: compared,
            selectedDogs: sc.selected.map((d) => ({ dogId: d.id, name: d.name, size: d.size } as WizardDog)),
            selectedDate: sc.date,
            slotAllocation: null,
            onSelect: () => {},
            onNext: () => {},
            onBack: () => {},
            humanId: "demo",
          }),
        );
      });

      const uiTimes = [...dom.window.document.querySelectorAll("button[aria-pressed]")]
        .map((b) => b.textContent?.trim() ?? "")
        .filter((t) => /^\d+:\d\d[ap]m$/.test(t))
        .sort();

      const mcpResult = computeAvailableDropOffs({
        dogs: sc.selected,
        date: sc.date,
        isOpen: true,
        bookings: sc.bookings,
        blockedSeats: sc.blocked,
        immediateDate: sc.immediateDate,
        immediateSlots: sc.immediateSlots,
        humanRules: sc.rules,
      });
      const mcpTimes = [...new Set([...mcpResult.preferred, ...mcpResult.rest].map((a) => toDisplayTime(a.dropOffTime)))].sort();

      expect(uiTimes, sc.name).toEqual(mcpTimes);
      compared += 1;
    }

    // Same-day immediate slot parity (fail-closed when empty)
    const todayClosedCheck = computeAvailableDropOffs({
      dogs: [dogs[0]],
      date: today,
      isOpen: true,
      bookings: [],
      blockedSeats: {},
      immediateDate: null,
      immediateSlots: [],
    });
    expect(todayClosedCheck.status).toBe("no_slots");

    // Daily cap 14 exhaustion
    const fullDay = Array.from({ length: 14 }, (_, i) => ({
      id: `cap-${i}`,
      slot: "08:30",
      size: "small",
      status: "Booked",
    })) as Booking[];
    const capCheck = computeAvailableDropOffs({
      dogs: [dogs[0]],
      date: "2027-01-12",
      isOpen: true,
      bookings: fullDay,
      blockedSeats: {},
      immediateDate: null,
      immediateSlots: [],
      dailyDogCap: 14,
    });
    expect(capCheck.status).toBe("no_slots");

    expect(compared).toBe(27);
  } finally {
    await React.act(async () => root.unmount());
    dom.window.close();
    Object.assign(globalThis, {
      window: prevWindow,
      document: prevDocument,
      React: prevReact,
      IS_REACT_ACT_ENVIRONMENT: prevAct,
    });
  }
}, 20000);
