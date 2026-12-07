import { describe, expect, it } from "vitest";
import { inboundMediaFailure } from "./useInboundMediaLoader";
import { SESSION_EXPIRED_MESSAGE } from "./inbox/helpers";

describe("inboundMediaFailure", () => {
  it("explains an oversized file and doesn't offer a pointless retry", () => {
    expect(inboundMediaFailure("too_large")).toEqual({
      message: "Too big to show here (over 25 MB). Open it in WhatsApp on the salon phone.",
      retryable: false,
    });
  });

  it("points at WhatsApp's 7-day limit when Meta won't hand it over", () => {
    const failure = inboundMediaFailure("unavailable");
    expect(failure.message).toMatch(/7 days/);
    expect(failure.retryable).toBe(true);
  });

  it("says there is nothing to load for a message with no media", () => {
    expect(inboundMediaFailure("no_media")).toEqual({
      message: "There's nothing to load for this message.",
      retryable: false,
    });
  });

  it("asks staff to sign in again when their session has expired", () => {
    expect(inboundMediaFailure(null, 401)).toEqual({
      message: SESSION_EXPIRED_MESSAGE,
      retryable: false,
    });
  });

  it("falls back to a retryable message for anything else, never raw server text", () => {
    for (const reason of ["storage_failed", "failed", "something new", null, undefined]) {
      expect(inboundMediaFailure(reason)).toEqual({
        message: "Couldn't load it. Try again in a minute.",
        retryable: true,
      });
    }
  });
});
