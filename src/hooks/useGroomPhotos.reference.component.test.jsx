import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGroomPhotos } from "./useGroomPhotos";

const db = vi.hoisted(() => ({
  from: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  maybeSingle: vi.fn(),
  storage: { from: vi.fn().mockReturnThis(), createSignedUrl: vi.fn() },
}));
vi.mock("../supabase/client", () => ({ supabase: db }));

describe("last groom photo", () => {
  const row = { dog_id: "d", booking_id: "visit", storage_path: "d/photo.jpg" };
  beforeEach(() => vi.clearAllMocks());

  it("limits the lookup to one file belonging to the dog and appointment", async () => {
    db.maybeSingle.mockResolvedValueOnce({ data: row });
    db.storage.createSignedUrl.mockResolvedValueOnce({ data: { signedUrl: "/signed" } });
    const { result } = renderHook(useGroomPhotos);
    await expect(result.current.fetchReferencePhoto("d", "visit")).resolves.toMatchObject({
      dogId: "d", bookingId: "visit", signedUrl: "/signed",
    });
    expect(db.eq).toHaveBeenCalledWith("dog_id", "d");
    expect(db.eq).toHaveBeenCalledWith("booking_id", "visit");
    expect(db.order).toHaveBeenCalledWith("created_at", { ascending: false, nullsFirst: false });
    expect(db.limit).toHaveBeenCalledWith(1);
    expect(db.storage.createSignedUrl).toHaveBeenCalledWith(row.storage_path, 3600);
  });

  it("never signs a mismatched file", async () => {
    db.maybeSingle.mockResolvedValueOnce({ data: row });
    const { result } = renderHook(useGroomPhotos);
    await expect(result.current.fetchReferencePhoto("d", "other")).resolves.toBeNull();
    expect(db.storage.createSignedUrl).not.toHaveBeenCalled();
  });
});
