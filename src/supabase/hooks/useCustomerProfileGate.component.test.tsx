// @vitest-environment jsdom
// The gate must read the customer view, not the humans table.
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ from: vi.fn(), result: { data: null as unknown, error: null as unknown } }));

vi.mock("../customerClient", () => ({ customerSupabase: { from: mocks.from } }));

import { useCustomerProfileGate } from "./useCustomerProfileGate";

const complete = { name: "Ada", surname: "Test", address: "1 Test Lane", policies_accepted_at: "2026-01-01T00:00:00Z" };

beforeEach(() => {
  mocks.from.mockReset().mockImplementation(() => ({
    select: () => ({ eq: () => ({ single: () => Promise.resolve(mocks.result) }) }),
  }));
});

describe("useCustomerProfileGate", () => {
  it.each([
    ["complete", complete, true],
    ["missing an address", { ...complete, address: " " }, false],
  ])("reads customer_profile and reports a profile that is %s", async (_label, data, expected) => {
    mocks.result = { data, error: null };
    const { result } = renderHook(() => useCustomerProfileGate({ id: "h1" }));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mocks.from).toHaveBeenCalledWith("customer_profile");
    expect(result.current.complete).toBe(expected);
  });
});
