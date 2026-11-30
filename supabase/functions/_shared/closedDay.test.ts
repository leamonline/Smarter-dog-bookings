// Run locally:  deno test --node-modules-dir=none supabase/functions/_shared/closedDay.test.ts
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isDayClosed } from "./closedDay.ts";

function fake(
  result: { data: { is_open?: boolean | null } | null; error: { message: string } | null },
  seen: string[] = [],
): SupabaseClient {
  return {
    from: () => ({
      select: () => ({
        eq: (_column: string, value: string) => {
          seen.push(value);
          return { maybeSingle: () => Promise.resolve(result) };
        },
      }),
    }),
  } as unknown as SupabaseClient;
}

Deno.test("a day marked closed is closed", async () => {
  const seen: string[] = [];
  assertEquals(await isDayClosed(fake({ data: { is_open: false }, error: null }, seen), "2026-11-30"), true);
  assertEquals(seen, ["2026-11-30"]);
});

Deno.test("an open day is not closed", async () => {
  assertEquals(await isDayClosed(fake({ data: { is_open: true }, error: null }), "2026-12-01"), false);
});

Deno.test("no row, or a null flag, is not closed", async () => {
  assertEquals(await isDayClosed(fake({ data: null, error: null }), "2026-12-03"), false);
  assertEquals(await isDayClosed(fake({ data: { is_open: null }, error: null }), "2026-12-03"), false);
});

Deno.test("a failed lookup fails open so a real reminder is not lost", async () => {
  assertEquals(await isDayClosed(fake({ data: null, error: { message: "boom" } }), "2026-11-30"), false);
});

Deno.test("no date means nothing to check", async () => {
  assertEquals(await isDayClosed(fake({ data: { is_open: false }, error: null }), null), false);
});
