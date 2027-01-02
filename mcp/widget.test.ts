// @ts-expect-error -- jsdom ships without TypeScript declarations
import { JSDOM } from "jsdom";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { expect, it, vi } from "vitest";
import {
  BOOKING_WIDGET_MIME_TYPE,
  BOOKING_WIDGET_TITLE,
  BOOKING_WIDGET_URI,
  LEGACY_BOOKING_WIDGET_URI,
  registerBookingWidget,
  renderBookingWidgetHtml,
} from "./widget.js";

function flushAsync() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

function createFramedDom(
  initialHeight = 240,
  options: { openai?: Record<string, unknown>; syncDateNow?: boolean } = {},
) {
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
      if (options.syncDateNow) {
        Object.defineProperty(win.Date, "now", {
          value: () => Date.now(),
          configurable: true,
          writable: true,
        });
      }
      Object.defineProperty(win, "parent", {
        value: fakeParent,
        configurable: true,
      });
      if (options.openai !== undefined) {
        Object.defineProperty(win, "openai", {
          value: options.openai,
          configurable: true,
          writable: true,
        });
      }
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
  expect(BOOKING_WIDGET_URI).toBe("ui://smarter-dog/booking-widget-v2.html");
  expect(LEGACY_BOOKING_WIDGET_URI).toBe("ui://smarter-dog/booking-widget.html");
  expect(BOOKING_WIDGET_MIME_TYPE).toBe("text/html;profile=mcp-app");
  expect(BOOKING_WIDGET_TITLE).toBe("Smarter Dog Bookings");
  const html = renderBookingWidgetHtml();
  expect(html).not.toMatch(/https?:\/\//);
  expect(html).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB|fetch\(|XMLHttpRequest/);
  expect(html).not.toMatch(/chatgpt/i);

  const dom = new JSDOM(html, { runScripts: "dangerously" });
  const win = dom.window;
  expect(win.document.body.textContent).toContain("Waiting for structured booking details from your AI assistant.");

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
  expect(win.document.body.textContent).toContain("Preview expired");
  expect(win.document.body.textContent).not.toContain("Confirmation expired");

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
  expect(win.document.body.textContent).toContain("Not booked — read-only");
  expect(win.document.body.textContent).toContain("no slot is held or changed in chat");
  expect(win.document.body.textContent).not.toContain("confirm in chat");
  expect(win.document.body.textContent).not.toContain("£10 deposit applies.");

  pushState({
    widgetState: "review_cancel",
    sameDayNoShowNotice: "Cancelling today counts as a no-show.",
  });
  expect(win.document.body.textContent).toContain("Cancelling today counts as a no-show.");

  pushState({ widgetState: "booked", date: "2099-06-01", replayed: true, portalUrl: "https://staging.smarterdog.co.uk/book" });
  expect(win.document.body.textContent).toContain("Booking summary");
  expect(win.document.body.textContent).toContain("no duplicate created");

  pushState({
    widgetState: "booked",
    date: "2099-06-01",
    bookingIds: ["one"],
    depositNotice: "<img src=x onerror=alert(1)>£10 deposit needed.",
  });
  expect(win.document.querySelector("img")).toBeNull();
  expect(win.document.querySelector(".banner-warn")).toBeNull();
  expect(win.document.querySelector("#app")?.textContent).not.toContain("£10 deposit needed.");
  expect(win.document.querySelector("#app")?.textContent).toContain("Booking summary");
  expect(win.document.querySelector("#app")?.textContent).not.toContain("confirmed");

  pushState({ widgetState: "cancelled", message: "Visit cancelled." });
  expect(win.document.body.textContent).toContain("Appointment cancelled");

  pushState({ widgetState: "disconnected" });
  expect(win.document.body.textContent).toContain("Account disconnected");
  expect(win.document.body.textContent).toContain("AI assistant access to your Smarter Dog account has been revoked immediately.");

  pushState({ widgetState: "disconnected", message: "Reconnect in your AI assistant." });
  expect(win.document.body.textContent).toContain("Account disconnected");
  expect(win.document.body.textContent).toContain("Reconnect in your AI assistant.");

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
  expect(win.document.body.textContent).toContain("Read-only preview");
  expect(win.document.body.textContent).not.toContain("confirm in chat");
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
  expect(win.document.body.textContent).toContain("2 dog bookings recorded.");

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

it("retries ui/initialize with bounded backoff when messages are dropped and emits initialized strictly once", () => {
  vi.useFakeTimers();
  try {
    const { win, posted, dispatchFromParent } = createFramedDom(220, { openai: {} });
    // Truthy window.openai = {} must NOT suppress ui/initialize.
    expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(1);
    const firstId = posted[0].id;

    vi.advanceTimersByTime(149);
    expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(2);
    const secondId = posted[1].id;
    expect(secondId).not.toBe(firstId);

    // Host replies to attempt 2 and also sends a duplicate reply for attempt 1.
    dispatchFromParent({
      jsonrpc: "2.0",
      id: secondId,
      result: { protocolVersion: "2026-01-26", hostContext: { theme: "dark" } },
    });
    dispatchFromParent({
      jsonrpc: "2.0",
      id: firstId,
      result: { protocolVersion: "2026-01-26", hostContext: { theme: "light" } },
    });
    dispatchFromParent({
      jsonrpc: "2.0",
      id: secondId,
      result: { protocolVersion: "2026-01-26" },
    });

    expect(posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(1);
    expect(posted.filter((m) => m.method === "ui/notifications/size-changed")).toHaveLength(1);
    expect(win.document.documentElement.dataset.theme).toBe("dark");

    // Pending retry timers must have been cancelled immediately.
    vi.advanceTimersByTime(10000);
    expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(2);
    expect(posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(1);

    win.close();
  } finally {
    vi.useRealTimers();
  }
});

it("retries transient JSON-RPC errors and deduplicates DOMContentLoaded/load triggers within budget", () => {
  vi.useFakeTimers();
  try {
    const { win, posted, dispatchFromParent } = createFramedDom(220, { syncDateNow: true });
    try {
      expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(1);

      // Immediate DOMContentLoaded at t=0 must not burst a parallel attempt.
      win.document.dispatchEvent(new win.Event("DOMContentLoaded"));
      expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(1);

      // Transient -32603 error schedules retry on backoff without tight loop.
      dispatchFromParent({
        jsonrpc: "2.0",
        id: posted[0].id,
        error: { code: -32603, message: "Proxy starting" },
      });
      expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(1);

      // load firing at 60ms advances attempt 2 early and replaces the 150ms timer with 400ms.
      vi.advanceTimersByTime(60);
      win.dispatchEvent(new win.Event("load"));
      expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(2);

      // At 150ms total (90ms later), no duplicate attempt should fire.
      vi.advanceTimersByTime(90);
      expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(2);

      // At 460ms total (400ms after load), attempt 3 fires.
      vi.advanceTimersByTime(310);
      expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(3);

      dispatchFromParent({
        jsonrpc: "2.0",
        id: posted[2].id,
        result: { protocolVersion: "2026-01-26" },
      });
      expect(posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(1);
    } finally {
      win.close();
    }
  } finally {
    vi.useRealTimers();
  }
});

it("shows a calm UK English fallback when retries exhaust and recovers cleanly on a late reply or tool-result", () => {
  vi.useFakeTimers();
  try {
    const { win, posted, dispatchFromParent } = createFramedDom(220);
    const appText = () => win.document.getElementById("app")?.textContent ?? "";
    // 5 total attempts: 0, 150, 550, 1550, 3550; exhaustion wait: +1200 = 4750ms.
    vi.advanceTimersByTime(3550);
    expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(5);
    expect(appText()).toContain("Loading appointment details");

    vi.advanceTimersByTime(1200);
    expect(appText()).toContain(
      "Unable to load the booking card right now. Check the booking summary in chat or continue in the booking portal.",
    );

    // No further retries beyond budget.
    const lastInitId = posted[posted.length - 1].id;
    vi.advanceTimersByTime(10000);
    expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(5);

    // Late valid ui/initialize reply transitions cleanly out of fallback and notifies once.
    dispatchFromParent({
      jsonrpc: "2.0",
      id: lastInitId,
      result: { protocolVersion: "2026-01-26", hostContext: { theme: "dark" } },
    });
    expect(appText()).toContain("Waiting for structured booking details from your AI assistant.");
    expect(win.document.documentElement.dataset.theme).toBe("dark");
    expect(posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(1);

    // tool-result renders the card seamlessly.
    dispatchFromParent({
      jsonrpc: "2.0",
      method: "ui/notifications/tool-result",
      params: {
        structuredContent: {
          widgetState: "review_create",
          date: "2027-01-04",
          dropOffTime: "09:00",
          rows: [{ dogName: "Biscuit", service: "Full Groom", slot: "09:00", priceLabel: "£42+" }],
          estimatedTotalLabel: "from £42",
        },
      },
    });
    expect(appText()).toContain("Booking details (read-only)");
    expect(appText()).toContain("Biscuit");
    win.close();
  } finally {
    vi.useRealTimers();
  }
});

it("handles unrecoverable JSON-RPC errors without overwriting rendered state", () => {
  vi.useFakeTimers();
  try {
    const unrendered = createFramedDom(220);
    unrendered.dispatchFromParent({
      jsonrpc: "2.0",
      id: unrendered.posted[0].id,
      error: { code: -32602, message: "Invalid params" },
    });
    expect(unrendered.win.document.getElementById("app")?.textContent).toContain(
      "Unable to load the booking card right now.",
    );
    vi.advanceTimersByTime(5000);
    expect(unrendered.posted.filter((m) => m.method === "ui/initialize")).toHaveLength(1);
    unrendered.win.close();

    // When a booking state is already rendered, an unrecoverable init error must not replace it.
    const rendered = createFramedDom(220, {
      openai: { toolOutput: { widgetState: "booked", date: "2027-01-04" } },
    });
    rendered.dispatchFromParent({
      jsonrpc: "2.0",
      id: rendered.posted[0].id,
      error: { code: -32602, message: "Invalid params" },
    });
    const renderedText = rendered.win.document.getElementById("app")?.textContent ?? "";
    expect(renderedText).toContain("Booking summary");
    expect(renderedText).not.toContain("Unable to load the booking card right now.");
    rendered.win.close();
  } finally {
    vi.useRealTimers();
  }
});

it("ignores spoofed sources, acknowledges known requests, returns -32601 for unknown requests, ignores tool-input, and opens https links", async () => {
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
  dispatchFromParent({ jsonrpc: "2.0", id: "unk-1", method: "host/unknown", params: {} });
  dispatchFromParent({ jsonrpc: "2.0", id: 999, result: {} });
  dispatchFromParent({ jsonrpc: "2.0", method: "host/unknown-notification", params: {} });
  dispatchFromParent({ jsonrpc: "2.0", method: "ui/notifications/tool-input", params: { arguments: { date: "2027-01-04" } } });
  dispatchFromParent({ jsonrpc: "2.0", method: "ui/notifications/tool-input-partial", params: { arguments: {} } });

  expect(posted).toContainEqual({ jsonrpc: "2.0", id: "td-1", result: {} });
  expect(posted).toContainEqual({ jsonrpc: "2.0", id: 99, result: {} });
  expect(posted).toContainEqual({
    jsonrpc: "2.0",
    id: "unk-1",
    error: { code: -32601, message: "Method not found" },
  });
  expect(posted.some((m) => m.id === 999)).toBe(false);
  expect(posted.some((m) => m.error && m.id !== "unk-1")).toBe(false);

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

it("registers the UI extension capability and both v2 and legacy widget resources with matching metadata and HTML", async () => {
  const calls: string[] = [];
  const registerCapabilities = vi.fn(() => {
    calls.push("registerCapabilities");
  });
  const registerResource = vi.fn(() => {
    calls.push("registerResource");
  });
  const fakeServer = {
    registerResource,
    server: { registerCapabilities },
  } as unknown as McpServer;

  registerBookingWidget(fakeServer);

  expect(calls).toEqual(["registerCapabilities", "registerResource", "registerResource"]);
  expect(registerCapabilities).toHaveBeenCalledWith({
    extensions: {
      "io.modelcontextprotocol/ui": {
        mimeTypes: ["text/html;profile=mcp-app"],
      },
    },
  });

  type ResourceCall = [
    string,
    string,
    {
      title: string;
      mimeType: string;
      description: string;
      _meta: {
        ui: {
          prefersBorder: boolean;
          availableDisplayModes: string[];
          csp: { connectDomains: string[]; resourceDomains: string[] };
        };
      };
    },
    () => Promise<{
      contents: Array<{
        uri: string;
        mimeType: string;
        text: string;
        _meta: {
          ui: {
            prefersBorder: boolean;
            availableDisplayModes: string[];
            csp: { connectDomains: string[]; resourceDomains: string[] };
          };
        };
      }>;
    }>,
  ];

  expect(registerResource).toHaveBeenCalledTimes(2);
  const v2Call = registerResource.mock.calls[0] as unknown as ResourceCall;
  const legacyCall = registerResource.mock.calls[1] as unknown as ResourceCall;

  const expectedMeta = {
    prefersBorder: true,
    availableDisplayModes: ["inline"],
    csp: {
      connectDomains: [],
      resourceDomains: [],
    },
  };

  expect(v2Call[0]).toBe("booking-widget-v2");
  expect(v2Call[1]).toBe("ui://smarter-dog/booking-widget-v2.html");
  expect(v2Call[2].title).toBe("Smarter Dog Bookings");
  expect(v2Call[2].mimeType).toBe(BOOKING_WIDGET_MIME_TYPE);
  expect(v2Call[2]._meta.ui).toEqual(expectedMeta);

  expect(legacyCall[0]).toBe("booking-widget");
  expect(legacyCall[1]).toBe("ui://smarter-dog/booking-widget.html");
  expect(legacyCall[2].title).toBe("Smarter Dog Bookings");
  expect(legacyCall[2].mimeType).toBe(BOOKING_WIDGET_MIME_TYPE);
  expect(legacyCall[2]._meta.ui).toEqual(expectedMeta);

  const v2Result = await v2Call[3]();
  const legacyResult = await legacyCall[3]();
  expect(v2Result.contents).toHaveLength(1);
  expect(legacyResult.contents).toHaveLength(1);
  expect(v2Result.contents[0].uri).toBe("ui://smarter-dog/booking-widget-v2.html");
  expect(legacyResult.contents[0].uri).toBe("ui://smarter-dog/booking-widget.html");
  expect(v2Result.contents[0].mimeType).toBe("text/html;profile=mcp-app");
  expect(legacyResult.contents[0].mimeType).toBe("text/html;profile=mcp-app");
  expect(v2Result.contents[0]._meta.ui).toEqual(expectedMeta);
  expect(legacyResult.contents[0]._meta.ui).toEqual(expectedMeta);
  expect(v2Result.contents[0].text).toBe(legacyResult.contents[0].text);
});

it("stops retries immediately on unrecoverable errors for superseded attempts and clears activeInitIds", () => {
  vi.useFakeTimers();
  try {
    const unrendered = createFramedDom(220);
    const attempt1Id = unrendered.posted[0].id;
    vi.advanceTimersByTime(150);
    const initMsgs = unrendered.posted.filter((m) => m.method === "ui/initialize");
    expect(initMsgs).toHaveLength(2);
    const attempt2Id = initMsgs[1].id;

    // A transient -32603 for superseded attempt 1 must not abort attempt 2.
    unrendered.dispatchFromParent({
      jsonrpc: "2.0",
      id: attempt1Id,
      error: { code: -32603, message: "Temporary error" },
    });
    expect(unrendered.win.document.getElementById("app")?.textContent).toContain("Loading appointment details");

    // Delayed -32602 for attempt 1 arriving after attempt 2 fired stops retries immediately.
    unrendered.dispatchFromParent({
      jsonrpc: "2.0",
      id: attempt1Id,
      error: { code: -32602, message: "Invalid params" },
    });
    const textAfterError = unrendered.win.document.getElementById("app")?.textContent ?? "";
    expect(textAfterError).toContain("Unable to load the booking card right now.");

    vi.advanceTimersByTime(10000);
    expect(unrendered.posted.filter((m) => m.method === "ui/initialize")).toHaveLength(2);

    // Late success for either attempt must be ignored because activeInitIds was cleared.
    unrendered.dispatchFromParent({
      jsonrpc: "2.0",
      id: attempt1Id,
      result: { protocolVersion: "2026-01-26", hostContext: { theme: "dark" } },
    });
    unrendered.dispatchFromParent({
      jsonrpc: "2.0",
      id: attempt2Id,
      result: { protocolVersion: "2026-01-26", hostContext: { theme: "dark" } },
    });
    expect(unrendered.posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(0);
    expect(unrendered.win.document.getElementById("app")?.textContent).toContain(
      "Unable to load the booking card right now.",
    );
    expect(unrendered.win.document.documentElement.dataset.theme).toBeUndefined();
    unrendered.win.close();

    // When a booking card is already rendered, superseded -32602 stops retries and preserves the card.
    const rendered = createFramedDom(220, {
      openai: { toolOutput: { widgetState: "booked", date: "2027-01-04" } },
    });
    const rAttempt1Id = rendered.posted[0].id;
    vi.advanceTimersByTime(150);
    expect(rendered.posted.filter((m) => m.method === "ui/initialize")).toHaveLength(2);
    const rAttempt2Id = rendered.posted.filter((m) => m.method === "ui/initialize")[1].id;
    rendered.dispatchFromParent({
      jsonrpc: "2.0",
      id: rAttempt1Id,
      error: { code: -32602, message: "Invalid params" },
    });
    vi.advanceTimersByTime(10000);
    expect(rendered.posted.filter((m) => m.method === "ui/initialize")).toHaveLength(2);
    rendered.dispatchFromParent({
      jsonrpc: "2.0",
      id: rAttempt2Id,
      result: { protocolVersion: "2026-01-26" },
    });
    expect(rendered.posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(0);
    expect(rendered.win.document.getElementById("app")?.textContent).toContain("Booking summary");
    expect(rendered.win.document.getElementById("app")?.textContent).not.toContain(
      "Unable to load the booking card right now.",
    );
    rendered.win.close();
  } finally {
    vi.useRealTimers();
  }
});

it("rejects malformed init responses, handles array structuredContent and null dog rows, and validates host RPC IDs", () => {
  vi.useFakeTimers();
  try {
    const { win, posted, dispatchFromParent } = createFramedDom(220);
    const initId = posted[0].id;

    // Malformed JSON-RPC 2.0 response with neither result nor error must not complete init.
    dispatchFromParent({ jsonrpc: "2.0", id: initId });
    expect(posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(0);

    // Retry fires cleanly and accepts a valid response containing result.
    vi.advanceTimersByTime(150);
    const initMsgs = posted.filter((m) => m.method === "ui/initialize");
    expect(initMsgs).toHaveLength(2);
    dispatchFromParent({
      jsonrpc: "2.0",
      id: initMsgs[1].id,
      result: { protocolVersion: "2026-01-26" },
    });
    expect(posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(1);

    // Array structuredContent falls back to content[0].text instead of staying in loading state.
    dispatchFromParent({
      jsonrpc: "2.0",
      method: "ui/notifications/tool-result",
      params: {
        structuredContent: [],
        content: [{ type: "text", text: "Array fallback text" }],
      },
    });
    expect(win.document.getElementById("app")?.textContent).toContain("Array fallback text");
    expect(win.document.getElementById("app")?.textContent).not.toContain("Checking appointment details");

    // Null or non-object entries in dogs/rows render safely without throwing TypeError.
    expect(() => {
      dispatchFromParent({
        jsonrpc: "2.0",
        method: "ui/notifications/tool-result",
        params: {
          structuredContent: {
            widgetState: "review_create",
            date: "2027-01-04",
            dogs: [null, "bad", { dogName: "Biscuit", service: "Full Groom", slot: "09:00" }],
          },
        },
      });
    }).not.toThrow();
    expect(win.document.getElementById("app")?.textContent).toContain("Biscuit");

    // Unknown host RPC request IDs: reply for valid 0 and "", ignore boolean/object/array/NaN.
    const countBeforeRpc = posted.length;
    dispatchFromParent({ jsonrpc: "2.0", id: 0, method: "host/unknown" });
    dispatchFromParent({ jsonrpc: "2.0", id: "", method: "host/unknown" });
    dispatchFromParent({ jsonrpc: "2.0", id: true, method: "host/unknown" });
    dispatchFromParent({ jsonrpc: "2.0", id: false, method: "host/unknown" });
    dispatchFromParent({ jsonrpc: "2.0", id: {}, method: "host/unknown" });
    dispatchFromParent({ jsonrpc: "2.0", id: [], method: "host/unknown" });
    dispatchFromParent({ jsonrpc: "2.0", id: Number.NaN, method: "host/unknown" });
    const rpcReplies = posted.slice(countBeforeRpc);
    expect(rpcReplies).toEqual([
      { jsonrpc: "2.0", id: 0, error: { code: -32601, message: "Method not found" } },
      { jsonrpc: "2.0", id: "", error: { code: -32601, message: "Method not found" } },
    ]);

    win.close();
  } finally {
    vi.useRealTimers();
  }
});

it("deletes activeInitIds entry when synchronous postMessage throws on an init attempt", () => {
  vi.useFakeTimers();
  try {
    const posted: Array<Record<string, unknown>> = [];
    let callCount = 0;
    const fakeParent = {
      postMessage: vi.fn((payload: Record<string, unknown>) => {
        callCount += 1;
        if (callCount === 1) throw new Error("Channel closed");
        posted.push(payload);
      }),
    };
    const dom = new JSDOM(renderBookingWidgetHtml(), {
      runScripts: "dangerously",
      beforeParse(win: Window & typeof globalThis) {
        Object.defineProperty(win, "parent", { value: fakeParent, configurable: true });
      },
    });
    const win = dom.window as Window & typeof globalThis;
    const dispatchFromParent = (data: Record<string, unknown>) => {
      const evt = new win.MessageEvent("message", { data });
      Object.defineProperty(evt, "source", { value: fakeParent });
      win.dispatchEvent(evt);
    };

    // Attempt 1 threw synchronously (id=1), so a fabricated reply for id=1 must be ignored.
    dispatchFromParent({ jsonrpc: "2.0", id: 1, result: { protocolVersion: "2026-01-26" } });
    expect(posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(0);

    // Attempt 2 retries after 150ms and succeeds normally.
    vi.advanceTimersByTime(150);
    expect(posted.filter((m) => m.method === "ui/initialize")).toHaveLength(1);
    dispatchFromParent({ jsonrpc: "2.0", id: posted[0].id, result: { protocolVersion: "2026-01-26" } });
    expect(posted.filter((m) => m.method === "ui/notifications/initialized")).toHaveLength(1);
    win.close();
  } finally {
    vi.useRealTimers();
  }
});
