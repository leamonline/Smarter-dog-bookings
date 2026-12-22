import { expect, it, vi } from "vitest";
import { randomUuid } from "./randomUuid";

it("uses Web Crypto and sets the UUID version and variant without randomUUID", () => {
  const getRandomValues = vi.fn((bytes: Uint8Array) => bytes.fill(255));
  vi.stubGlobal("crypto", { getRandomValues });
  try {
    expect(randomUuid()).toBe("ffffffff-ffff-4fff-bfff-ffffffffffff");
    expect(getRandomValues).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
