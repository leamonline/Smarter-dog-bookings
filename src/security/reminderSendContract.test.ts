import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("reminder-send notification_log and fail-closed contract", () => {
  const source = readFileSync(
    join(root, "supabase/functions/reminder-send/index.ts"),
    "utf8",
  );

  it("persists provider_message_id and message_text onto notification_log", () => {
    expect(source).toContain("provider_message_id: providerMessageId");
    expect(source).toContain("message_text: messageText");
  });

  it("requires a non-null providerMessageId before treating a WhatsApp send as sent", () => {
    expect(source).toContain("sent = result.ok && result.body.ok === true && providerMessageId != null;");
  });

  it("guards invokeInternal with AbortSignal.timeout and fail-closed unknown outcome on network errors", () => {
    expect(source).toContain("AbortSignal.timeout(");
    expect(source).toContain('outcome: "unknown"');
  });
});
