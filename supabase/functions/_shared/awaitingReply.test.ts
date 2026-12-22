// The one awaiting-reply rule shared by the staff app and dashboard-summary.
// Run locally:  deno test --node-modules-dir=none supabase/functions/_shared/awaitingReply.test.ts

import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { awaitingReplyCutoff, isAwaitingReply } from "./awaitingReply.ts";

const NOW = Date.parse("2026-12-21T12:00:00Z");

Deno.test("counts a read or unread customer message up to 14 days old", () => {
  const at = (iso: string) => ({ last_inbound_at: iso, last_message_direction: "inbound" });
  assertEquals(isAwaitingReply(at("2026-12-08T12:00:00Z"), NOW), true);
  assertEquals(isAwaitingReply(at(awaitingReplyCutoff(NOW)), NOW), true);
  assertEquals(isAwaitingReply(at("2026-12-06T12:00:00Z"), NOW), false);
});
