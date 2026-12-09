import { renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

const query = vi.hoisted(() => {
  const rows = [
    { closed_at: null, unread_count: 8 },
    { closed_at: null, unread_count: 4 },
    { closed_at: null, unread_count: 0 },
    { closed_at: "2026-12-08T11:00:00Z", unread_count: 3 },
  ];
  return {
    select: vi.fn(() => ({
      is: (column, value) => ({
        gt: async (column2, threshold) => ({
          count: rows.filter((row) => row[column] === value && row[column2] > threshold).length,
          error: null,
        }),
      }),
    })),
  };
});

vi.mock("../client", () => ({
  supabase: {
    from: () => ({ select: query.select }),
    channel: () => {
      const channel = { on: () => channel, subscribe: () => channel };
      return channel;
    },
    removeChannel: vi.fn(),
  },
}));

import { useWhatsAppUnread } from "./useWhatsAppUnread";

it("counts open unread conversations with a head-only request", async () => {
  const { result } = renderHook(useWhatsAppUnread);
  await waitFor(() => expect(result.current).toEqual({ unread: 2, loading: false }));
  expect(query.select).toHaveBeenCalledWith("id", { count: "exact", head: true });
});
