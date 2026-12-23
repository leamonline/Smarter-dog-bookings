// @ts-expect-error -- jsdom ships without TypeScript declarations
import { JSDOM } from "jsdom";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { expect, it, vi } from "vitest";
import {
  BOOKING_WIDGET_MIME_TYPE,
  BOOKING_WIDGET_URI,
  registerBookingWidget,
  renderBookingWidgetHtml,
} from "./widget.js";

function flushAsync() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

function createFramedDom(initialHeight = 240) {
  const posted: Array<Record<string, unknown>> = [];
  const fakeParent = {
    postMessage: vi.fn((payload: Record<string, unknown>) => {
      posted.push(payload);
    }),
  };
  let currentHeight = initialHeight;

  const dom = new JSDOM(renderBookingWidgetHtml(), {
    runScripts: "dangerously",
    beforeParse(win: Window & typeof globalThis) {
      Object.defineProperty(win, "parent", {
        value: fakeParent,
        configurable: true,
      });
      Object.defineProperty(win.Element.prototype, "getBoundingClientRect", {
        configurable: true,
        value: () => ({
          x: 0,
          y: 0,
          top: 0,
          left: 0,
          bottom: currentHeight,
          right: 400,
          width: 400,
          height: currentHeight,
          toJSON: () => ({}),
        }),
      });
    },
  });

  const win = dom.window as Window & typeof globalThis;
  const dispatchFrom = (source: unknown, data: Record<string, unknown>) => {
    const evt = new win.MessageEvent("message", { data });
    Object.defineProperty(evt, "source", { value: source });
    win.dispatchEvent(evt);
  };

  return {
    win,
    posted,
    fakeParent,
    dispatchFromParent: (data: Record<string, unknown>) => dispatchFrom(fakeParent, data),
    dispatchFromSpoof: (data: Record<string, unknown>) => dispatchFrom({}, data),
    setHeight: (h: number) => {
      currentHeight = h;
    },
  };
}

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

it("completes the MCP Apps 2026-01-26 handshake before reporting size or rendering tool results", async () => {
  const { win, posted, dispatchFromParent, setHeight } = createFramedDom(220);

  expect(posted).toHaveLength(1);
  const initMsg = posted[0];
  expect(initMsg).toMatchObject({
    jsonrpc: "2.0",
    method: "ui/initialize",
    params: {
      protocolVersion: "2026-01-26",
      appInfo: { name: "smarter-dog-booking-widget", version: "1.0.0" },
      appCapabilities: { availableDisplayModes: ["inline"] },
    },
  });
  expect(typeof initMsg.id).toBe("number");
  expect(posted.some((m) => m.method === "ui/notifications/initialized")).toBe(false);
  expect(posted.some((m) => m.method === "ui/notifications/size-changed")).toBe(false);

  dispatchFromParent({
    jsonrpc: "2.0",
    id: initMsg.id,
    result: {
      protocolVersion: "2026-01-26",
      hostContext: { theme: "dark" },
    },
  });
  await flushAsync();

  expect(win.document.documentElement.dataset.theme).toBe("dark");
  expect(posted[1]).toEqual({
    jsonrpc: "2.0",
    method: "ui/notifications/initialized",
    params: {},
  });
  expect(posted[2]).toEqual({
    jsonrpc: "2.0",
    method: "ui/notifications/size-changed",
    params: { height: 220 },
  });

  setHeight(310);
  dispatchFromParent({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: {
      structuredContent: {
        widgetState: "review_create",
        date: "2027-01-04",
        dropOffTime: "09:00",
        rows: [{ dogName: "Biscuit", service: "Full Groom", slot: "09:00", priceLabel: "from £44" }],
        estimatedTotalLabel: "from £88",
        expiresAt: "2027-01-04T09:02:00Z",
      },
    },
  });
  expect(win.document.body.textContent).toContain("Biscuit");
  expect(win.document.body.textContent).toContain("09:00 · from £44");
  expect(win.document.body.textContent).toContain("09:02 UK time");
  expect(posted[3]).toEqual({
    jsonrpc: "2.0",
    method: "ui/notifications/size-changed",
    params: { height: 310 },
  });

  dispatchFromParent({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: {
      structuredContent: {
        widgetState: "review_reschedule",
        previousDate: "2027-01-04",
        date: "2027-01-05",
        dropOffTime: "10:00",
        rows: [{ dogName: "Crumpet", service: "Full Groom", slot: "10:00" }],
      },
    },
  });
  expect(win.document.body.textContent).toContain("Current date: 2027-01-04");
  expect(win.document.body.textContent).toContain("Date: 2027-01-05");

  dispatchFromParent({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: {
      structuredContent: {
        widgetState: "booked",
        date: "2027-01-04",
        bookingIds: ["id-1", "id-2"],
        portalUrl: "https://staging.smarterdog.co.uk/book",
      },
    },
  });
  expect(win.document.body.textContent).toContain("2 dog bookings confirmed.");

  dispatchFromParent({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: {
      structuredContent: {
        widgetState: "cancelled",
        cancelledCount: 1,
      },
    },
  });
  expect(win.document.body.textContent).toContain("1 dog booking has been cancelled.");

  dispatchFromParent({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-cancelled",
    params: { reason: "Customer stopped the request." },
  });
  expect(win.document.body.textContent).toContain("Temporarily unavailable");
  expect(win.document.body.textContent).toContain("Customer stopped the request.");

  dispatchFromParent({
    jsonrpc: "2.0",
    method: "ui/notifications/host-context-changed",
    params: { theme: "light" },
  });
  expect(win.document.documentElement.dataset.theme).toBeUndefined();

  win.close();
});

it("ignores spoofed message sources, acknowledges host requests, and opens https links via ui/open-link", async () => {
  const { win, posted, dispatchFromParent, dispatchFromSpoof } = createFramedDom(200);
  const initId = posted[0].id;

  dispatchFromSpoof({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: {
      structuredContent: {
        widgetState: "booked",
        date: "2027-01-04",
      },
    },
  });
  expect(win.document.body.textContent).toContain("Loading appointment details");

  dispatchFromParent({
    jsonrpc: "2.0",
    id: initId,
    result: { protocolVersion: "2026-01-26" },
  });
  await flushAsync();

  dispatchFromParent({ jsonrpc: "2.0", id: "td-1", method: "ui/resource-teardown", params: {} });
  dispatchFromParent({ jsonrpc: "2.0", id: 99, method: "ping", params: {} });
  expect(posted).toContainEqual({ jsonrpc: "2.0", id: "td-1", result: {} });
  expect(posted).toContainEqual({ jsonrpc: "2.0", id: 99, result: {} });

  dispatchFromParent({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: {
      structuredContent: {
        widgetState: "booked",
        date: "2027-01-04",
        portalUrl: "https://staging.smarterdog.co.uk/book",
      },
    },
  });
  const link = win.document.querySelector("a.link") as HTMLAnchorElement;
  expect(link).not.toBeNull();
  const clickEvt = new win.MouseEvent("click", { bubbles: true, cancelable: true });
  link.dispatchEvent(clickEvt);
  expect(clickEvt.defaultPrevented).toBe(true);
  expect(posted.some((m) => m.method === "ui/open-link" && (m.params as { url?: string })?.url === "https://staging.smarterdog.co.uk/book")).toBe(true);

  dispatchFromParent({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: {
      structuredContent: {
        widgetState: "unavailable",
        message: "Blocked link",
        portalUrl: "javascript:alert(1)",
      },
    },
  });
  expect(win.document.querySelector("a")).toBeNull();

  win.close();
});

it("registers the booking widget resource with prefersBorder and strict CSP metadata", async () => {
  const registerResource = vi.fn();
  const fakeServer = { registerResource } as unknown as McpServer;

  registerBookingWidget(fakeServer);

  expect(registerResource).toHaveBeenCalledTimes(1);
  const [name, uri, metadata, handler] = registerResource.mock.calls[0] as [
    string,
    string,
    { mimeType: string },
    () => Promise<{
      contents: Array<{
        uri: string;
        mimeType: string;
        text: string;
        _meta: { ui: { prefersBorder: boolean; csp: { connectDomains: string[]; resourceDomains: string[] } } };
      }>;
    }>,
  ];
  expect(name).toBe("booking-widget");
  expect(uri).toBe(BOOKING_WIDGET_URI);
  expect(metadata.mimeType).toBe(BOOKING_WIDGET_MIME_TYPE);

  const result = await handler();
  expect(result.contents).toHaveLength(1);
  expect(result.contents[0].mimeType).toBe("text/html;profile=mcp-app");
  expect(result.contents[0]._meta.ui).toEqual({
    prefersBorder: true,
    csp: {
      connectDomains: [],
      resourceDomains: [],
    },
  });
});
