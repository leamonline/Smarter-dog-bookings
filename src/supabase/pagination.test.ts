import { describe, expect, it, vi } from "vitest";
import { fetchAllPostgrestPages } from "./pagination";

describe("fetchAllPostgrestPages", () => {
  it("walks full pages until a short page lands", async () => {
    const page1 = [{ id: "1" }, { id: "2" }];
    const page2 = [{ id: "3" }];
    const buildQuery = vi
      .fn()
      .mockResolvedValueOnce({ data: page1, error: null })
      .mockResolvedValueOnce({ data: page2, error: null });

    const res = await fetchAllPostgrestPages<{ id: string }>(buildQuery, { pageSize: 2 });

    expect(res).toEqual({ data: [{ id: "1" }, { id: "2" }, { id: "3" }], error: null });
    expect(buildQuery).toHaveBeenNthCalledWith(1, 0, 1);
    expect(buildQuery).toHaveBeenNthCalledWith(2, 2, 3);
  });

  it("stops cleanly on an empty trailing page after an exact page boundary", async () => {
    const buildQuery = vi
      .fn()
      .mockResolvedValueOnce({ data: [{ id: "1" }, { id: "2" }], error: null })
      .mockResolvedValueOnce({ data: [], error: null });

    const res = await fetchAllPostgrestPages<{ id: string }>(buildQuery, { pageSize: 2 });

    expect(res).toEqual({ data: [{ id: "1" }, { id: "2" }], error: null });
    expect(buildQuery).toHaveBeenCalledTimes(2);
  });

  it("returns the PostgREST error immediately without issuing another page", async () => {
    const buildQuery = vi
      .fn()
      .mockResolvedValueOnce({ data: [{ id: "1" }, { id: "2" }], error: null })
      .mockResolvedValueOnce({ data: null, error: { message: "timeout" } });

    const res = await fetchAllPostgrestPages<{ id: string }>(buildQuery, { pageSize: 2 });

    expect(res.error).toEqual({ message: "timeout" });
    expect(buildQuery).toHaveBeenCalledTimes(2);
  });
});
