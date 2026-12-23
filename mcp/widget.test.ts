// @ts-expect-error -- jsdom ships without TypeScript declarations
import { JSDOM } from "jsdom";
import { expect, it } from "vitest";
import { BOOKING_WIDGET_MIME_TYPE, BOOKING_WIDGET_URI, renderBookingWidgetHtml } from "./widget.js";

it("renders all booking widget states safely without script injection", () => {
  expect(BOOKING_WIDGET_URI).toBe("ui://smarter-dog/booking-widget.html");
  expect(BOOKING_WIDGET_MIME_TYPE).toBe("text/html;profile=mcp-app");
  const html = renderBookingWidgetHtml();
  const dom = new JSDOM(html, { runScripts: "dangerously" });
  const win = dom.window;

  const pushState = (payload: Record<string, unknown>) => {
    win.dispatchEvent(new win.MessageEvent("message", {
      data: { type: "openai:set_globals", globals: { toolOutput: payload } },
    }));
  };

  pushState({ widgetState: "loading" });
  expect(win.document.body.textContent).toContain("Checking appointment details");

  pushState({ widgetState: "empty", message: "No free slots", portalUrl: "https://staging.smarterdog.co.uk/book" });
  expect(win.document.body.textContent).toContain("No matching appointments");

  pushState({ widgetState: "unavailable", message: "Service busy", portalUrl: "javascript:alert(1)" });
  expect(win.document.body.textContent).toContain("Temporarily unavailable");
  expect(win.document.querySelector("a")).toBeNull();

  pushState({ widgetState: "expired" });
  expect(win.document.body.textContent).toContain("Confirmation expired");

  pushState({ widgetState: "conflict" });
  expect(win.document.body.textContent).toContain("Appointment no longer available");

  pushState({
    widgetState: "review_create",
    date: "2099-06-01",
    dropOffTime: "09:00",
    rows: [{ dogName: "<img src=x onerror=alert(1)>", service: "Full Groom", slot: "09:00" }],
    estimatedTotalLabel: "from £42",
    depositNotice: "£10 deposit applies.",
    expiresAt: "2099-06-01T08:02:00Z",
  });
  expect(win.document.querySelector("img")).toBeNull();
  expect(win.document.body.textContent).toContain("Not yet confirmed");
  expect(win.document.body.textContent).toContain("£10 deposit applies.");

  pushState({
    widgetState: "review_cancel",
    sameDayNoShowNotice: "Cancelling today counts as a no-show.",
  });
  expect(win.document.body.textContent).toContain("Cancelling today counts as a no-show.");

  pushState({ widgetState: "booked", date: "2099-06-01", replayed: true, portalUrl: "https://staging.smarterdog.co.uk/book" });
  expect(win.document.body.textContent).toContain("Booking confirmed");
  expect(win.document.body.textContent).toContain("no duplicate created");

  pushState({ widgetState: "cancelled", message: "Visit cancelled." });
  expect(win.document.body.textContent).toContain("Appointment cancelled");

  pushState({ widgetState: "disconnected", message: "Reconnect in ChatGPT." });
  expect(win.document.body.textContent).toContain("Account disconnected");
  expect(win.document.body.textContent).toContain("Reconnect in ChatGPT.");

  win.close();
});
