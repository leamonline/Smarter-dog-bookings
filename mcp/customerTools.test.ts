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
  /** Status returned by the bookings read; the confirm RPC is unaffected. */
  bookingsStatus?: number;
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
    if (url.includes("/rest/v1/customer_bookings")) return Response.json(state.bookings, { status: state.bookingsStatus ?? 200 });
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

  const disconnectTool = tools.tools.find((t) => t.name === "disconnect_account");
  expect(disconnectTool?.description).toContain("AI assistant");
  expect(disconnectTool?.description).not.toMatch(/chatgpt/i);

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
  expect(state.prepareCalls).toBe(2);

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
  expect(replyText(disconnect)).toContain("disconnected from this AI assistant");
  expect(replyText(disconnect)).not.toMatch(/chatgpt/i);
  expect(disconnect.structuredContent).toEqual({
    widgetState: "disconnected",
    revokedGrants: 1,
    portalUrl: "https://staging.smarterdog.co.uk/book",
  });
  expect(state.logoutCalls).toBe(0);
  const afterDisconnect = await client.callTool({ name: "list_my_dogs", arguments: {} });
  expect(afterDisconnect.isError).toBe(true);
  expect(afterDisconnect.structuredContent).toMatchObject({ widgetState: "disconnected" });
  expect(replyText(afterDisconnect)).toContain("in your AI assistant");
  expect(replyText(afterDisconnect)).not.toMatch(/chatgpt/i);
});

it("refuses write preparation on read-only grant without hitting the write RPC", async () => {
  const state = makeDefaultState({ permissionLevel: "read" });
  const { client } = await setupClient(state);
  const prep = await client.callTool({
    name: "prepare_booking",
    arguments: { date: "2099-06-01", drop_off_time: "08:30", dog_ids: [DOG_1] },
  });
  expect(prep.isError).toBe(true);
  expect(prep.structuredContent).toMatchObject({
    widgetState: "portal_fallback",
    message: "Read-only connection — reconnect with booking access to book through your AI assistant.",
  });

  const prepResched = await client.callTool({
    name: "prepare_reschedule",
    arguments: { booking_id: BOOKING_1, new_date: "2099-06-15", drop_off_time: "08:30" },
  });
  expect(prepResched.isError).toBe(true);
  expect(prepResched.structuredContent).toMatchObject({
    widgetState: "portal_fallback",
    message: "Read-only connection — reconnect with booking access to reschedule through your AI assistant.",
  });

  const prepCancel = await client.callTool({
    name: "prepare_cancel",
    arguments: { booking_id: BOOKING_1 },
  });
  expect(prepCancel.isError).toBe(true);
  expect(prepCancel.structuredContent).toMatchObject({
    widgetState: "portal_fallback",
    message: "Read-only connection — reconnect with booking access to cancel through your AI assistant.",
  });
  expect(state.prepareCalls).toBe(0);
});

it("uses a platform-neutral default reschedule reason", async () => {
  const state = makeDefaultState();
  const { client, request } = await setupClient(state);
  const reschedPrep = await client.callTool({
    name: "prepare_reschedule",
    arguments: { booking_id: BOOKING_1, new_date: "2099-06-15", drop_off_time: "08:30" },
  });
  expect(reschedPrep.isError).toBe(false);
  const prepCall = request.mock.calls.find(([url]) => String(url).includes("/rpc/mcp_prepare_booking_action"));
  expect(prepCall).toBeDefined();
  const payload = JSON.parse(String(prepCall?.[1]?.body)) as { p_request_payload: { p_reason: string } };
  expect(payload.p_request_payload.p_reason).toBe("Rescheduled via AI assistant");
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

const HASH = "a".repeat(64);
const confirmArgs = { confirmation_id: CONF_ID, payload_hash: HASH, customer_confirmed: true };

function replyText(result: Awaited<ReturnType<Client["callTool"]>>) {
  return (result.content as Array<{ text: string }>).map((c) => c.text).join("\n");
}

function savedBooking(overrides: Record<string, unknown> = {}) {
  return {
    id: BOOKING_1,
    status: "Booked",
    payment: "Due at Pick-up",
    deposit_required: true,
    deposit_received_at: null,
    deposit_amount: null,
    deposit_reference: "SDG-AB23",
    deposit_due_by: "2099-05-31T18:30:00+00:00",
    dog_name: "Bella",
    ...overrides,
  };
}

const oneBooking = { action: "create", confirmation_id: CONF_ID, booking_ids: [BOOKING_1], booking_date: "2099-06-01", replayed: false };

it("states the deposit in plain text before the customer confirms", async () => {
  const { client } = await setupClient(makeDefaultState({ depositRequired: true }));
  const prep = await client.callTool({
    name: "prepare_booking",
    arguments: { date: "2099-06-01", drop_off_time: "08:30", dog_ids: [DOG_1, DOG_2], service: "full-groom" },
  });
  expect(prep.isError).toBe(false);
  expect(replyText(prep)).toContain("£20 deposit (£10 per dog)");
  expect((prep.structuredContent as { depositNotice: string }).depositNotice).toContain("£20 deposit (£10 per dog)");
});

it("does not mention a deposit when none applies", async () => {
  const state = makeDefaultState({ confirmResult: oneBooking, bookings: [savedBooking({ deposit_required: false, deposit_reference: null, deposit_due_by: null })] });
  const { client } = await setupClient(state);
  const prep = await client.callTool({
    name: "prepare_booking",
    arguments: { date: "2099-06-01", drop_off_time: "10:00", dog_ids: [DOG_1] },
  });
  expect(prep.isError).toBe(false);
  expect(replyText(prep)).not.toMatch(/deposit/i);
  const booked = await client.callTool({ name: "confirm_booking", arguments: confirmArgs });
  expect(replyText(booked)).toBe("Booking confirmed for 2099-06-01 (1 dog booking(s)).");
  expect((booked.structuredContent as Record<string, unknown>).depositNotice).toBeUndefined();
});

it("states the saved deposit and its UK deadline after booking, using £10 when no amount is stored", async () => {
  const state = makeDefaultState({ depositRequired: true, confirmResult: oneBooking, bookings: [savedBooking()] });
  const { client, request } = await setupClient(state);
  const booked = await client.callTool({ name: "confirm_booking", arguments: confirmArgs });
  expect(booked.isError).toBe(false);
  const text = replyText(booked);
  expect(text).toContain("Booking saved for 2099-06-01");
  expect(text).not.toContain("Booking confirmed");
  expect(text).toContain("£10 deposit");
  expect(text).toContain("19:30"); // 18:30 UTC is 19:30 in British Summer Time
  expect(text).toContain("https://staging.smarterdog.co.uk/book");
  expect(booked.structuredContent).toMatchObject({
    widgetState: "booked",
    depositNotice: expect.stringContaining("£10 deposit"),
  });
  // Only the rows just booked are read.
  const read = request.mock.calls.map(([input]) => String(input)).find((u) => u.includes("/rest/v1/customer_bookings"));
  expect(read).toContain(`id=in.(${BOOKING_1})`);
});

it("adds up saved deposits for a multi-dog booking and leaves out a paid one", async () => {
  const second = savedBooking({ id: BOOKING_2, dog_name: "Otto", deposit_amount: 12.5 });
  const state = makeDefaultState({ bookings: [savedBooking(), second] });
  const { client } = await setupClient(state);
  const both = await client.callTool({ name: "confirm_booking", arguments: confirmArgs });
  expect(replyText(both)).toContain("£22.50 deposit");

  state.bookings = [savedBooking({ payment: "Deposit Paid" }), { ...second, payment: "Deposit Paid" }];
  const paid = await client.callTool({ name: "confirm_booking", arguments: confirmArgs });
  expect(replyText(paid)).not.toMatch(/deposit/i);
});

it.each([
  ["the read fails", { bookingsStatus: 500 }],
  ["a row is missing", { bookings: [] }],
  ["the saved deposit is incomplete", { bookings: [savedBooking({ deposit_due_by: null })] }],
])("keeps a completed booking successful but asks for a deposit check when %s", async (_label, overrides) => {
  const { client } = await setupClient(makeDefaultState({ confirmResult: oneBooking, ...overrides }));
  const booked = await client.callTool({ name: "confirm_booking", arguments: confirmArgs });
  expect(booked.isError).toBe(false);
  expect(booked.structuredContent).toMatchObject({ widgetState: "booked", bookingIds: [BOOKING_1] });
  expect(replyText(booked)).toContain("could not check whether a deposit is needed");
});

it.each([
  // The slot has gone: whichever capacity gate refused it.
  ["P0001", "slot_full", "conflict", "just been taken"],
  ["P0001", "capacity_2_2_1", "conflict", "just been taken"],
  ["P0001", "seat_blocked", "conflict", "just been taken"],
  ["P0001", "daily_cap", "conflict", "fully booked"],
  ["P0001", "large_dog_ineligible", "conflict", "larger dog"],
  ["P0001", "calendar_closed", "conflict", "closed"],
  ["P0001", "past_cutoff", "conflict", "too close"],
  // The slot is not the problem, so never say it has gone.
  ["P0001", "pregnant", "portal_fallback", "Pregnant dogs"],
  ["P0001", "customer_slot_blocked", "portal_fallback", "for your account"],
  ["P0001", "same_dog_already_booked", "portal_fallback", "already booked"],
  ["22023", "dog_size_unconfirmed", "portal_fallback", "confirm your dog’s size"],
  ["P0001", "customer_not_approved", "portal_fallback", "account setup"],
  ["P0001", "awaiting_approval", "portal_fallback", "account setup"],
  ["23505", "idempotency_key_conflict", "unavailable", "could not complete"],
  ["P0001", "booking_policy_settings_missing", "unavailable", "could not complete"],
  // No usable code in DETAIL.
  ["P0001", null, "conflict", "no longer available"],
  ["23505", "Key (dog_id, booking_date, slot)=(x) already exists.", "conflict", "no longer available"],
  // A DETAIL must not hide the error code.
  ["SDR01", "any_detail", "portal_fallback", "our team"],
])("explains a refused confirmation: %s %s", async (code, details, widgetState, message) => {
  const state = makeDefaultState({ confirmResult: { status: 400, body: { code, details, message: "raw database text" } } });
  const { client } = await setupClient(state);
  const refused = await client.callTool({ name: "confirm_booking", arguments: confirmArgs });
  expect(refused.isError).toBe(true);
  expect(refused.structuredContent).toMatchObject({ widgetState });
  expect(replyText(refused)).toContain(message);
  expect(JSON.stringify(refused)).not.toContain("raw database text");
});
