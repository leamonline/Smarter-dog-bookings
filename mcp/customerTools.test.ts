import { generateKeyPairSync, sign } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { beforeEach, expect, it, onTestFinished, vi } from "vitest";
import { londonTodayIso } from "./availability.js";
import { bookingHandler } from "./booking.js";
import { clearJwksCache } from "./oauth.js";

const SUPABASE_URL = "https://btjnxvgkpdbfrrqxvkfj.supabase.co";
const ISSUER = `${SUPABASE_URL}/auth/v1`;
const CLIENT_ID = "chatgpt-staging-client";
const DOG_1 = "15880000-0000-4000-8000-000000000101";
const DOG_2 = "15880000-0000-4000-8000-000000000102";
const DOG_PREG = "15880000-0000-4000-8000-000000000103";
const DOG_UNSIZED = "15880000-0000-4000-8000-000000000104";
const DOG_FOREIGN = "15880000-0000-4000-8000-000000000999";
const BOOKING_1 = "15880000-0000-4000-8000-000000000301";
const BOOKING_2 = "15880000-0000-4000-8000-000000000302";
const GROUP_ID = "15880000-0000-4000-8000-000000000300";
const CONF_ID = "15880000-0000-4000-8000-000000000501";

const kp = generateKeyPairSync("ec", { namedCurve: "P-256" });
const jwk = { ...kp.publicKey.export({ format: "jwk" }), kid: "k1", alg: "ES256", use: "sig" };

function mintToken(sub = "user-a") {
  const nowSec = Math.floor(Date.now() / 1000);
  const h = Buffer.from(JSON.stringify({ alg: "ES256", typ: "JWT", kid: "k1" })).toString("base64url");
  const p = Buffer.from(JSON.stringify({
    iss: ISSUER,
    aud: "authenticated",
    role: "authenticated",
    sub,
    session_id: "sess-1",
    client_id: CLIENT_ID,
    iat: nowSec - 10,
    exp: nowSec + 300,
  })).toString("base64url");
  const s = sign("sha256", Buffer.from(`${h}.${p}`, "ascii"), { key: kp.privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
  return `${h}.${p}.${s}`;
}

interface MockState {
  permissionLevel: "read" | "write";
  open: boolean;
  openDaysRows?: Array<{ setting_date: string; is_open: boolean | null }>;
  bookings: Array<Record<string, unknown>>;
  occupancy: Array<{ slot: string; size: string }>;
  blocked: Array<{ setting_date: string; slot: string; seat_index: number }>;
  immediate: Array<{ setting_date: string; slot: string }>;
  confirmResult?: Record<string, unknown> | { status: number; body: Record<string, unknown> };
  revoked: boolean;
  depositRequired: boolean;
  confirmCalls: number;
  prepareCalls: number;
  logoutCalls: number;
}

function makeDefaultState(overrides: Partial<MockState> = {}): MockState {
  return {
    permissionLevel: "write",
    open: true,
    bookings: [
      { id: BOOKING_1, dog_id: DOG_1, group_id: GROUP_ID, booking_date: "2099-06-08", slot: "09:00", service: "full-groom", size: "small", status: "Booked", addons: [], payment: "Due at Pick-up" },
      { id: BOOKING_2, dog_id: DOG_2, group_id: GROUP_ID, booking_date: "2099-06-08", slot: "09:00", service: "full-groom", size: "large", status: "Booked", addons: [], payment: "Due at Pick-up" },
    ],
    occupancy: [{ slot: "09:30", size: "small" }],
    blocked: [],
    immediate: [],
    revoked: false,
    depositRequired: false,
    confirmCalls: 0,
    prepareCalls: 0,
    logoutCalls: 0,
    ...overrides,
  };
}

async function setupClient(state: MockState) {
  const token = mintToken("user-a");
  const request = vi.fn<typeof fetch>().mockImplementation(async (input, init) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {};
    if (url.endsWith("/.well-known/jwks.json")) return Response.json({ keys: [jwk] });
    if (url.endsWith("/auth/v1/user")) return Response.json({ id: "user-a" });
    if (url.includes("/auth/v1/logout")) {
      state.logoutCalls += 1;
      return new Response(null, { status: 204 });
    }
    if (url.includes("/rpc/mcp_get_customer_context")) {
      if (state.revoked) return Response.json({ code: "42501", details: "mcp_grant_inactive" }, { status: 403 });
      return Response.json({
        profile_id: "cust_0123456789abcdef01234567",
        first_name: "Alice",
        approved: true,
        profile_complete: true,
        deposit_required: state.depositRequired,
        preferred_slots: ["08:30"],
        blocked_slots: ["13:00"],
        daily_dog_cap: 14,
        pricing: { "full-groom": { small: 4200, medium: 4600, large: 6000 } },
        permission_level: state.permissionLevel,
        grant_expires_at: "2099-06-01T12:00:00Z",
        dogs: [
          { id: DOG_1, name: "Bella", breed: "Poodle", size: "small", dob: "2024-01-01", is_pregnant: false, custom_price: 40 },
          { id: DOG_2, name: "Otto", breed: "Retriever", size: "large", dob: "2023-05-01", is_pregnant: false, custom_price: null },
          { id: DOG_PREG, name: "Daisy", breed: "Spaniel", size: "small", dob: "2024-01-01", is_pregnant: true, custom_price: null },
          { id: DOG_UNSIZED, name: "Puppy", breed: "Cross", size: null, dob: londonTodayIso(), is_pregnant: false, custom_price: null },
        ],
      });
    }
    if (url.includes("/rpc/get_open_days")) {
      return Response.json(
        state.openDaysRows !== undefined
          ? state.openDaysRows
          : [{ setting_date: body.p_start, is_open: state.open }],
      );
    }
    if (url.includes("/rpc/get_slot_occupancy")) return Response.json(state.occupancy);
    if (url.includes("/rpc/get_blocked_seats")) return Response.json(state.blocked);
    if (url.includes("/rpc/get_immediate_slots")) return Response.json(state.immediate);
    if (url.includes("/rest/v1/bookings")) return Response.json(state.bookings);
    if (url.includes("/rpc/mcp_prepare_booking_action")) {
      state.prepareCalls += 1;
      if (state.permissionLevel !== "write") {
        return Response.json({ code: "42501", details: "oauth_write_grant_required" }, { status: 403 });
      }
      return Response.json([{ confirmation_id: CONF_ID, expires_at: "2099-06-01T08:02:00Z" }]);
    }
    if (url.includes("/rpc/mcp_confirm_booking_action")) {
      state.confirmCalls += 1;
      if (state.confirmResult && "status" in state.confirmResult && typeof state.confirmResult.status === "number") {
        return Response.json(state.confirmResult.body, { status: state.confirmResult.status });
      }
      return Response.json(state.confirmResult ?? {
        action: "create",
        confirmation_id: CONF_ID,
        booking_ids: [BOOKING_1, BOOKING_2],
        booking_date: "2099-06-01",
        replayed: state.confirmCalls > 1,
      });
    }
    if (url.includes("/rpc/mcp_revoke_customer_grant")) {
      state.revoked = true;
      return Response.json(1);
    }
    return new Response("not found", { status: 404 });
  });

  const env = {
    MCP_CUSTOMER_ENABLED: "true",
    MCP_CUSTOMER_AUTH_ENABLED: "true",
    MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
    MCP_OAUTH_CLIENT_ID: CLIENT_ID,
    VITE_SUPABASE_URL: SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
  };
  const server = createServer(bookingHandler("customer", env, request));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Missing address");
  const url = new URL(`http://127.0.0.1:${addr.port}/api/mcp/customer`);
  const client = new Client({ name: "chatgpt-test", version: "1.0.0" });
  onTestFinished(async () => {
    await client.close();
    server.close();
    server.closeAllConnections();
  });
  await client.connect(
    new StreamableHTTPClientTransport(url, {
      requestInit: { headers: { Authorization: `Bearer ${token}` } },
    }),
  );
  return { client, request };
}

beforeEach(() => {
  clearJwksCache();
});

it("exposes OpenAI profile tool metadata, dogs, services/prices, and widget resource", async () => {
  const state = makeDefaultState({ depositRequired: true });
  const { client } = await setupClient(state);

  const tools = await client.listTools();
  const names = tools.tools.map((t) => t.name);
  for (const required of [
    "get_profile",
    "list_my_dogs",
    "list_services_and_prices",
    "find_available_appointments",
    "list_my_upcoming_bookings",
    "prepare_booking",
    "confirm_booking",
    "prepare_reschedule",
    "confirm_reschedule",
    "prepare_cancel",
    "confirm_cancel",
    "disconnect_account",
  ]) {
    expect(names).toContain(required);
  }

  const capabilities = client.getServerCapabilities();
  expect(capabilities?.extensions).toEqual({
    "io.modelcontextprotocol/ui": {
      mimeTypes: ["text/html;profile=mcp-app"],
    },
  });

  for (const widgetToolName of [
    "prepare_booking",
    "confirm_booking",
    "prepare_reschedule",
    "confirm_reschedule",
    "prepare_cancel",
    "confirm_cancel",
    "disconnect_account",
  ]) {
    const widgetTool = tools.tools.find((t) => t.name === widgetToolName);
    expect(widgetTool?._meta).toMatchObject({
      ui: { resourceUri: "ui://smarter-dog/booking-widget-v2.html" },
      "openai/outputTemplate": "ui://smarter-dog/booking-widget-v2.html",
    });
  }

  const profileTool = tools.tools.find((t) => t.name === "get_profile");
  expect(profileTool?._meta).toMatchObject({ "openai/profile": true });

  const availTool = tools.tools.find((t) => t.name === "find_available_appointments");
  expect(availTool?.description).toContain("already validated for all requested dogs together");
  expect(availTool?.description).not.toContain("2–2–1");
  expect(availTool?.description).not.toContain("2-2-1");

  const profileRes = await client.callTool({ name: "get_profile", arguments: {} });
  expect(profileRes.structuredContent).toEqual({
    id: "cust_0123456789abcdef01234567",
    name: "Alice",
  });

  const expectedUiMeta = {
    ui: {
      prefersBorder: true,
      availableDisplayModes: ["inline"],
      csp: { connectDomains: [], resourceDomains: [] },
    },
  };
  const resources = await client.listResources();
  const v2Resource = resources.resources.find((r) => r.uri === "ui://smarter-dog/booking-widget-v2.html");
  const legacyResource = resources.resources.find((r) => r.uri === "ui://smarter-dog/booking-widget.html");
  expect(v2Resource).toMatchObject({
    name: "booking-widget-v2",
    title: "Smarter Dog Bookings",
    mimeType: "text/html;profile=mcp-app",
    _meta: expectedUiMeta,
  });
  expect(legacyResource).toMatchObject({
    name: "booking-widget",
    title: "Smarter Dog Bookings",
    mimeType: "text/html;profile=mcp-app",
    _meta: expectedUiMeta,
  });

  const v2Read = await client.readResource({ uri: "ui://smarter-dog/booking-widget-v2.html" });
  const legacyRead = await client.readResource({ uri: "ui://smarter-dog/booking-widget.html" });
  expect(v2Read.contents[0]).toMatchObject({
    uri: "ui://smarter-dog/booking-widget-v2.html",
    mimeType: "text/html;profile=mcp-app",
    _meta: expectedUiMeta,
  });
  expect(legacyRead.contents[0]).toMatchObject({
    uri: "ui://smarter-dog/booking-widget.html",
    mimeType: "text/html;profile=mcp-app",
    _meta: expectedUiMeta,
  });
  const v2Text = (v2Read.contents[0] as { text: string }).text;
  const legacyText = (legacyRead.contents[0] as { text: string }).text;
  expect(v2Text).toBe(legacyText);
  expect(v2Text).toContain("INIT_RETRY_DELAYS");

  const dogsRes = await client.callTool({ name: "list_my_dogs", arguments: {} });
  const dogsData = (dogsRes.structuredContent as { dogs: Array<{ id: string; bookableOnline: boolean; blockReason: string | null }> }).dogs;
  expect(dogsData.find((d) => d.id === DOG_1)?.bookableOnline).toBe(true);
  expect(dogsData.find((d) => d.id === DOG_PREG)?.blockReason).toBe("pregnant_requires_salon_contact");
  expect(dogsData.find((d) => d.id === DOG_UNSIZED)?.blockReason).toBe("size_unconfirmed");

  const pricesRes = await client.callTool({ name: "list_services_and_prices", arguments: { dog_id: DOG_1 } });
  const bella = (pricesRes.structuredContent as { dogs: Array<{ services: Array<{ id: string; pricePounds: number; usesCustomPrice: boolean }> }> }).dogs[0];
  expect(bella.services.find((s) => s.id === "full-groom")).toMatchObject({ pricePounds: 40, usesCustomPrice: true });
  expect(bella.services.some((s) => s.id === "puppy-groom")).toBe(false); // 2024 DOB > 6 months
});

it("enforces ownership, closures, two-step confirmation, idempotent replay, and disconnect revocation", async () => {
  const state = makeDefaultState();
  const { client } = await setupClient(state);

  // Foreign dog rejected
  const foreign = await client.callTool({
    name: "find_available_appointments",
    arguments: { date: "2099-06-01", dog_ids: [DOG_FOREIGN] },
  });
  expect(foreign.isError).toBe(true);

  // Closed day reported cleanly
  state.open = false;
  const closed = await client.callTool({
    name: "find_available_appointments",
    arguments: { date: "2099-06-01", dog_ids: [DOG_1] },
  });
  expect(closed.structuredContent).toMatchObject({ status: "closed", widgetState: "empty" });
  state.open = true;

  // Multi-dog booking review & confirm
  const prep = await client.callTool({
    name: "prepare_booking",
    arguments: {
      date: "2099-06-01",
      drop_off_time: "08:30",
      dog_ids: [DOG_1, DOG_2],
      service: "full-groom",
    },
  });
  expect(prep.isError).toBe(false);
  const { confirmationId, payloadHash } = prep.structuredContent as { confirmationId: string; payloadHash: string };
  expect(confirmationId).toBe(CONF_ID);

  // Missing customer_confirmed: true must fail schema validation
  const unconfirmed = await client.callTool({
    name: "confirm_booking",
    arguments: { confirmation_id: confirmationId, payload_hash: payloadHash, customer_confirmed: false },
  });
  expect(unconfirmed.isError).toBe(true);
  expect(state.confirmCalls).toBe(0);

  // First confirmation succeeds; second replays idempotently
  const first = await client.callTool({
    name: "confirm_booking",
    arguments: { confirmation_id: confirmationId, payload_hash: payloadHash, customer_confirmed: true },
  });
  expect(first.structuredContent).toMatchObject({ widgetState: "booked", replayed: false });
  const second = await client.callTool({
    name: "confirm_booking",
    arguments: { confirmation_id: confirmationId, payload_hash: payloadHash, customer_confirmed: true },
  });
  expect(second.structuredContent).toMatchObject({ widgetState: "booked", replayed: true });

  // Expired confirmation maps safely
  state.confirmResult = { status: 400, body: { code: "P0001", details: "confirmation_expired" } };
  const expired = await client.callTool({
    name: "confirm_booking",
    arguments: { confirmation_id: confirmationId, payload_hash: payloadHash, customer_confirmed: true },
  });
  expect(expired.isError).toBe(true);
  expect(expired.structuredContent).toMatchObject({ widgetState: "expired" });

  // Reschedule prepare + same-day cancel notice
  const reschedPrep = await client.callTool({
    name: "prepare_reschedule",
    arguments: { booking_id: BOOKING_1, new_date: "2099-06-15", drop_off_time: "08:30" },
  });
  expect(reschedPrep.isError).toBe(false);
  expect(reschedPrep.structuredContent).toMatchObject({ widgetState: "review_reschedule", date: "2099-06-15" });

  state.bookings = [
    { id: BOOKING_1, dog_id: DOG_1, group_id: null, booking_date: londonTodayIso(), slot: "23:59", service: "full-groom", size: "small", status: "Booked", addons: [], payment: "Due at Pick-up" },
  ];
  const cancelPrep = await client.callTool({
    name: "prepare_cancel",
    arguments: { booking_id: BOOKING_1, reason: "Dog unwell" },
  });
  expect(cancelPrep.structuredContent).toMatchObject({
    widgetState: "review_cancel",
    sameDayNoShowApplies: true,
  });

  // Disconnect revokes grant without calling /auth/v1/logout and blocks next read as disconnected
  const disconnect = await client.callTool({ name: "disconnect_account", arguments: {} });
  expect(disconnect.structuredContent).toEqual({
    widgetState: "disconnected",
    revokedGrants: 1,
    portalUrl: "https://staging.smarterdog.co.uk/book",
  });
  expect(state.logoutCalls).toBe(0);
  const afterDisconnect = await client.callTool({ name: "list_my_dogs", arguments: {} });
  expect(afterDisconnect.isError).toBe(true);
  expect(afterDisconnect.structuredContent).toMatchObject({ widgetState: "disconnected" });
});

it("refuses write preparation on read-only grant without hitting the write RPC", async () => {
  const state = makeDefaultState({ permissionLevel: "read" });
  const { client } = await setupClient(state);
  const prep = await client.callTool({
    name: "prepare_booking",
    arguments: { date: "2099-06-01", drop_off_time: "08:30", dog_ids: [DOG_1] },
  });
  expect(prep.isError).toBe(true);
  expect(prep.structuredContent).toMatchObject({ widgetState: "portal_fallback" });
  expect(state.prepareCalls).toBe(0);
});

it("falls back to Mon–Wed default open days when get_open_days has no override and preserves explicit overrides", async () => {
  const state = makeDefaultState({ openDaysRows: [] });
  const { client } = await setupClient(state);

  // Missing override row: Mon–Wed default open (2027-01-04..2027-01-06).
  for (const date of ["2027-01-04", "2027-01-05", "2027-01-06"]) {
    const res = await client.callTool({
      name: "find_available_appointments",
      arguments: { date, dog_ids: [DOG_1] },
    });
    expect(res.isError).toBe(false);
    const body = res.structuredContent as { status: string; allTimes: string[] };
    expect(body.status).toBe("available");
    expect(body.allTimes.length).toBeGreaterThan(0);
  }

  // Missing override row: prepare_booking succeeds on default-open Monday.
  const prepOpen = await client.callTool({
    name: "prepare_booking",
    arguments: { date: "2027-01-04", drop_off_time: "08:30", dog_ids: [DOG_1], service: "full-groom" },
  });
  expect(prepOpen.isError).toBe(false);
  expect(prepOpen.structuredContent).toMatchObject({ widgetState: "review_create", date: "2027-01-04" });

  // Missing override row: Thu and Sun default closed (2027-01-07, 2027-01-10).
  for (const date of ["2027-01-07", "2027-01-10"]) {
    const res = await client.callTool({
      name: "find_available_appointments",
      arguments: { date, dog_ids: [DOG_1] },
    });
    expect(res.structuredContent).toMatchObject({ status: "closed", widgetState: "empty" });
  }

  // Explicit closure override on Monday (Christmas closure) wins over default-open.
  state.openDaysRows = [{ setting_date: "2026-12-28", is_open: false }];
  const closedOverride = await client.callTool({
    name: "find_available_appointments",
    arguments: { date: "2026-12-28", dog_ids: [DOG_1] },
  });
  expect(closedOverride.structuredContent).toMatchObject({ status: "closed", widgetState: "empty" });
  const prepClosed = await client.callTool({
    name: "prepare_booking",
    arguments: { date: "2026-12-28", drop_off_time: "08:30", dog_ids: [DOG_1], service: "full-groom" },
  });
  expect(prepClosed.isError).toBe(true);
  expect(prepClosed.structuredContent).toMatchObject({ widgetState: "conflict" });

  // Explicit open override on Thursday wins over default-closed.
  state.openDaysRows = [{ setting_date: "2027-01-07", is_open: true }];
  const openOverride = await client.callTool({
    name: "find_available_appointments",
    arguments: { date: "2027-01-07", dog_ids: [DOG_1] },
  });
  expect(openOverride.isError).toBe(false);
  expect((openOverride.structuredContent as { status: string; allTimes: string[] }).status).toBe("available");
  expect((openOverride.structuredContent as { status: string; allTimes: string[] }).allTimes.length).toBeGreaterThan(0);

  // Null is_open override on Monday falls back to default-open.
  state.openDaysRows = [{ setting_date: "2027-01-04", is_open: null }];
  const nullOverride = await client.callTool({
    name: "find_available_appointments",
    arguments: { date: "2027-01-04", dog_ids: [DOG_1] },
  });
  expect(nullOverride.isError).toBe(false);
  expect((nullOverride.structuredContent as { status: string }).status).toBe("available");
});
