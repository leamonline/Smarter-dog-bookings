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
const CLIENT_A = "chatgpt-staging-client-a";
const CLIENT_B = "claude-staging-client-b";
const USER_A = "user-a";
const USER_B = "user-b";

const DOG_A1 = "15880000-0000-4000-8000-000000000101";
const DOG_A2 = "15880000-0000-4000-8000-000000000102";
const DOG_A_PREG = "15880000-0000-4000-8000-000000000103";
const DOG_A_UNSIZED = "15880000-0000-4000-8000-000000000104";
const DOG_B1 = "15880000-0000-4000-8000-000000000201";
const DOG_FOREIGN = "15880000-0000-4000-8000-000000000999";

const BOOKING_A1 = "15880000-0000-4000-8000-000000000301";
const BOOKING_A2 = "15880000-0000-4000-8000-000000000302";
const BOOKING_B1 = "15880000-0000-4000-8000-000000000401";
const GROUP_A = "15880000-0000-4000-8000-000000000300";

const kp = generateKeyPairSync("ec", { namedCurve: "P-256" });
const jwk = { ...kp.publicKey.export({ format: "jwk" }), kid: "k1", alg: "ES256", use: "sig" };

function mintToken(sub = USER_A, clientId = CLIENT_A, expOffsetSec = 300) {
  const nowSec = Math.floor(Date.now() / 1000);
  const h = Buffer.from(JSON.stringify({ alg: "ES256", typ: "JWT", kid: "k1" })).toString("base64url");
  const p = Buffer.from(JSON.stringify({
    iss: ISSUER,
    aud: "authenticated",
    role: "authenticated",
    sub,
    session_id: `sess-${sub}-${clientId}`,
    client_id: clientId,
    iat: nowSec - 10,
    exp: nowSec + expOffsetSec,
  })).toString("base64url");
  const s = sign("sha256", Buffer.from(`${h}.${p}`, "ascii"), { key: kp.privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
  return `${h}.${p}.${s}`;
}

interface MockState {
  permissionLevel: "read" | "write";
  grantExpiresAt: string | null;
  open: boolean;
  openDaysRows?: Array<{ setting_date: string; is_open: boolean | null }>;
  bookingsByUser: Record<string, Array<Record<string, unknown>>>;
  occupancy: Array<{ slot: string; size: string }>;
  blocked: Array<{ setting_date: string; slot: string; seat_index: number }>;
  immediate: Array<{ setting_date: string; slot: string }>;
  activeGrants: Set<string>;
  depositRequired: boolean;
  revokeOverride?: () => Response | Promise<Response>;
  revokeCalls: Array<{ user: string; clientId: unknown }>;
  writeRpcCalls: string[];
  logoutCalls: number;
}

function makeDefaultState(overrides: Partial<MockState> = {}): MockState {
  return {
    permissionLevel: "write",
    grantExpiresAt: "2099-06-01T12:00:00Z",
    open: true,
    bookingsByUser: {
      [USER_A]: [
        { id: BOOKING_A1, dog_id: DOG_A1, group_id: GROUP_A, booking_date: "2099-06-08", slot: "09:00", service: "full-groom", size: "small", status: "Booked", addons: [] },
        { id: BOOKING_A2, dog_id: DOG_A2, group_id: GROUP_A, booking_date: "2099-06-08", slot: "09:00", service: "full-groom", size: "large", status: "Booked", addons: ["Teeth"] },
      ],
      [USER_B]: [
        { id: BOOKING_B1, dog_id: DOG_B1, group_id: null, booking_date: "2099-06-10", slot: "10:00", service: "full-groom", size: "medium", status: "Booked", addons: [] },
      ],
    },
    occupancy: [{ slot: "09:30", size: "small" }],
    blocked: [],
    immediate: [],
    activeGrants: new Set([`${USER_A}:${CLIENT_A}`, `${USER_A}:${CLIENT_B}`, `${USER_B}:${CLIENT_A}`, `${USER_B}:${CLIENT_B}`]),
    depositRequired: false,
    revokeCalls: [],
    writeRpcCalls: [],
    logoutCalls: 0,
    ...overrides,
  };
}

function decodeSubAndClient(authHeader: string | null): { sub: string; clientId: string } {
  const token = (authHeader ?? "").replace(/^Bearer\s+/, "");
  const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as { sub: string; client_id: string };
  return { sub: payload.sub, clientId: payload.client_id };
}

function createMockFetch(state: MockState) {
  return vi.fn<typeof fetch>().mockImplementation(async (input, init) => {
    const url = String(input);
    const headers = new Headers(init?.headers);
    const body = init?.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {};
    if (url.endsWith("/.well-known/jwks.json")) return Response.json({ keys: [jwk] });
    if (url.endsWith("/auth/v1/user")) {
      const { sub } = decodeSubAndClient(headers.get("authorization"));
      return Response.json({ id: sub });
    }
    if (url.includes("/auth/v1/logout")) {
      state.logoutCalls += 1;
      return new Response(null, { status: 204 });
    }
    if (url.includes("/rpc/mcp_get_customer_context")) {
      const { sub, clientId } = decodeSubAndClient(headers.get("authorization"));
      if (!state.activeGrants.has(`${sub}:${clientId}`)) {
        return Response.json({ code: "42501", details: "mcp_grant_inactive" }, { status: 403 });
      }
      if (sub === USER_B) {
        return Response.json({
          profile_id: "cust_user_b_secret_profile_id",
          first_name: "Bob",
          email: "bob@example.com",
          phone: "07700900222",
          address: "2 Synthetic Lane",
          approved: true,
          profile_complete: true,
          deposit_required: state.depositRequired,
          preferred_slots: ["10:00"],
          blocked_slots: [],
          daily_dog_cap: 14,
          pricing: { "full-groom": { small: 4200, medium: 4600, large: 6000 } },
          permission_level: state.permissionLevel,
          grant_expires_at: state.grantExpiresAt,
          dogs: [
            { id: DOG_B1, name: "Milo", breed: "Cocker", size: "medium", dob: "2024-02-01", is_pregnant: false, custom_price: null },
          ],
        });
      }
      return Response.json({
        profile_id: "cust_0123456789abcdef01234567",
        first_name: "Alice",
        email: "alice@example.com",
        phone: "07700900111",
        address: "1 Synthetic Road",
        approved: true,
        profile_complete: true,
        deposit_required: state.depositRequired,
        preferred_slots: ["08:30"],
        blocked_slots: ["13:00"],
        daily_dog_cap: 14,
        pricing: { "full-groom": { small: 4200, medium: 4600, large: 6000 } },
        permission_level: state.permissionLevel,
        grant_expires_at: state.grantExpiresAt,
        dogs: [
          { id: DOG_A1, name: "Bella", breed: "Poodle", size: "small", dob: "2024-01-01", is_pregnant: false, custom_price: 40 },
          { id: DOG_A2, name: "Otto", breed: "Retriever", size: "large", dob: "2023-05-01", is_pregnant: false, custom_price: null },
          { id: DOG_A_PREG, name: "Daisy", breed: "Spaniel", size: "small", dob: "2024-01-01", is_pregnant: true, custom_price: null },
          { id: DOG_A_UNSIZED, name: "Puppy", breed: "Cross", size: null, dob: londonTodayIso(), is_pregnant: false, custom_price: null },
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
    if (url.includes("/rest/v1/customer_bookings")) {
      const { sub } = decodeSubAndClient(headers.get("authorization"));
      return Response.json(state.bookingsByUser[sub] ?? []);
    }
    if (url.includes("/rpc/mcp_prepare_booking_action") || url.includes("/rpc/mcp_confirm_booking_action")) {
      state.writeRpcCalls.push(url);
      return Response.json({ code: "42501", details: "oauth_write_disabled" }, { status: 403 });
    }
    if (url.includes("/rpc/mcp_revoke_customer_grant")) {
      const { sub } = decodeSubAndClient(headers.get("authorization"));
      state.revokeCalls.push({ user: sub, clientId: body.p_client_id });
      if (state.revokeOverride) return state.revokeOverride();
      const targetKey = `${sub}:${String(body.p_client_id)}`;
      if (state.activeGrants.delete(targetKey)) {
        return Response.json(1);
      }
      return Response.json(0);
    }
    return new Response("not found", { status: 404 });
  });
}

function makeEnv(): NodeJS.ProcessEnv {
  return {
    MCP_CUSTOMER_ENABLED: "true",
    MCP_CUSTOMER_AUTH_ENABLED: "true",
    MCP_PUBLIC_ORIGIN: "https://staging.smarterdog.co.uk",
    MCP_OAUTH_CLIENT_IDS: `${CLIENT_A},${CLIENT_B}`,
    VITE_SUPABASE_URL: SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
  };
}

async function setupServer(state: MockState) {
  const request = createMockFetch(state);
  const env = makeEnv();
  const server = createServer(bookingHandler("customer", env, request));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Missing address");
  const url = new URL(`http://127.0.0.1:${addr.port}/api/mcp/customer`);
  onTestFinished(async () => {
    server.close();
    server.closeAllConnections();
  });

  const connect = async (sub = USER_A, clientId = CLIENT_A) => {
    const token = mintToken(sub, clientId);
    const client = new Client({ name: "synthetic-client", version: "1.0.0" });
    onTestFinished(async () => {
      await client.close();
    });
    await client.connect(
      new StreamableHTTPClientTransport(url, {
        requestInit: { headers: { Authorization: `Bearer ${token}` } },
      }),
    );
    return client;
  };

  return { url, request, connect };
}

function replyText(result: Awaited<ReturnType<Client["callTool"]>>) {
  return (result.content as Array<{ text: string }>).map((c) => c.text).join("\n");
}

const EXPECTED_AUTHENTICATED_TOOLS = [
  "suggest_grooming_days",
  "manage_bookings",
  "get_salon_information",
  "get_profile",
  "list_my_dogs",
  "list_services_and_prices",
  "find_available_appointments",
  "list_my_upcoming_bookings",
  "disconnect_account",
];

const FORBIDDEN_WRITE_TOOLS = [
  "prepare_booking",
  "confirm_booking",
  "prepare_reschedule",
  "confirm_reschedule",
  "prepare_cancel",
  "confirm_cancel",
  "book_appointment",
  "pay_deposit",
  "edit_profile",
  "use_credit",
  "send_message",
];

beforeEach(() => {
  clearJwksCache();
});

it("exposes strictly the 9 read-only/disconnect tools and zero write tools", async () => {
  const state = makeDefaultState({ permissionLevel: "write", depositRequired: true });
  const { connect } = await setupServer(state);
  const client = await connect(USER_A, CLIENT_A);

  const tools = await client.listTools();
  const names = tools.tools.map((t) => t.name).sort();
  expect(names).toEqual([...EXPECTED_AUTHENTICATED_TOOLS].sort());
  expect(names).toHaveLength(9);

  for (const forbidden of FORBIDDEN_WRITE_TOOLS) {
    expect(names).not.toContain(forbidden);
  }

  const capabilities = client.getServerCapabilities();
  expect(capabilities?.extensions).toEqual({
    "io.modelcontextprotocol/ui": {
      mimeTypes: ["text/html;profile=mcp-app"],
    },
  });

  const disconnectTool = tools.tools.find((t) => t.name === "disconnect_account");
  expect(disconnectTool?._meta).toMatchObject({
    ui: { resourceUri: "ui://smarter-dog/booking-widget-v2.html" },
    "openai/outputTemplate": "ui://smarter-dog/booking-widget-v2.html",
  });
  expect(disconnectTool?.description).toContain("AI assistant");
  expect(disconnectTool?.description).not.toMatch(/chatgpt|pending booking/i);

  const profileTool = tools.tools.find((t) => t.name === "get_profile");
  expect(profileTool?._meta).toMatchObject({ "openai/profile": true });

  const availTool = tools.tools.find((t) => t.name === "find_available_appointments");
  expect(availTool?.description).toContain("already validated for all requested dogs together");
  expect(availTool?.description).not.toContain("2–2–1");
  expect(availTool?.description).not.toContain("2-2-1");
  expect(availTool?.description).not.toMatch(/deposit/i);

  const pricesTool = tools.tools.find((t) => t.name === "list_services_and_prices");
  expect(pricesTool?.description).not.toMatch(/deposit/i);

  const expectedUiMeta = {
    ui: {
      prefersBorder: true,
      availableDisplayModes: ["inline"],
      csp: { connectDomains: [], resourceDomains: [] },
    },
  };
  const resources = await client.listResources();
  expect(resources.resources.find((r) => r.uri === "ui://smarter-dog/booking-widget-v2.html")).toMatchObject({
    name: "booking-widget-v2",
    title: "Smarter Dog Bookings",
    mimeType: "text/html;profile=mcp-app",
    _meta: expectedUiMeta,
  });
  expect(resources.resources.find((r) => r.uri === "ui://smarter-dog/booking-widget.html")).toMatchObject({
    name: "booking-widget",
    title: "Smarter Dog Bookings",
    mimeType: "text/html;profile=mcp-app",
    _meta: expectedUiMeta,
  });

  const v2Read = await client.readResource({ uri: "ui://smarter-dog/booking-widget-v2.html" });
  const legacyRead = await client.readResource({ uri: "ui://smarter-dog/booking-widget.html" });
  const v2Text = (v2Read.contents[0] as { text: string }).text;
  const legacyText = (legacyRead.contents[0] as { text: string }).text;
  expect(v2Text).toBe(legacyText);
  expect(v2Text).toContain("INIT_RETRY_DELAYS");
  expect(v2Text).not.toContain("confirm in chat");
});

it("rejects direct tools/call attempts to every write tool even when context reports permission_level: write", async () => {
  const state = makeDefaultState({ permissionLevel: "write" });
  const { connect } = await setupServer(state);
  const client = await connect(USER_A, CLIENT_A);

  for (const name of FORBIDDEN_WRITE_TOOLS) {
    const res = await client.callTool({ name, arguments: {} });
    expect(res.isError).toBe(true);
  }
  expect(state.writeRpcCalls).toEqual([]);
});

it("returns minimal signed-in confirmation from get_profile with zero personal info", async () => {
  const state = makeDefaultState({ depositRequired: true, grantExpiresAt: "2099-06-01T12:00:00Z" });
  const { connect } = await setupServer(state);
  const client = await connect(USER_A, CLIENT_A);

  const profileRes = await client.callTool({ name: "get_profile", arguments: {} });
  expect(profileRes.isError).toBe(false);
  expect(profileRes.structuredContent).toEqual({
    signedIn: true,
    access: "read_only",
    expiresAt: "2099-06-01T12:00:00Z",
    portalUrl: "https://staging.smarterdog.co.uk/book",
  });

  const rawJson = JSON.stringify(profileRes);
  for (const forbidden of [
    "cust_0123456789abcdef01234567",
    "profile_id",
    "first_name",
    "Alice",
    "alice@example.com",
    "07700900111",
    "1 Synthetic Road",
    "deposit_required",
    "deposit",
    "profile_complete",
  ]) {
    expect(rawJson).not.toContain(forbidden);
  }
  expect(profileRes.structuredContent).not.toHaveProperty("id");
  expect(profileRes.structuredContent).not.toHaveProperty("name");
  expect(replyText(profileRes)).toContain("Signed in to Smarter Dog with read-only access.");
  expect(replyText(profileRes)).toContain("https://staging.smarterdog.co.uk/book");

  // Omits expiresAt cleanly when absent
  state.grantExpiresAt = null;
  const noExpiryRes = await client.callTool({ name: "get_profile", arguments: {} });
  expect(noExpiryRes.structuredContent).toEqual({
    signedIn: true,
    access: "read_only",
    portalUrl: "https://staging.smarterdog.co.uk/book",
  });
});

it("omits personalised deposit data from list_services_and_prices and find_available_appointments even when deposit_required is true", async () => {
  const state = makeDefaultState({ depositRequired: true });
  const { connect, request } = await setupServer(state);
  const client = await connect(USER_A, CLIENT_A);

  const dogsRes = await client.callTool({ name: "list_my_dogs", arguments: {} });
  const dogsData = (dogsRes.structuredContent as { dogs: Array<{ id: string; bookableOnline: boolean; blockReason: string | null }> }).dogs;
  expect(dogsData.find((d) => d.id === DOG_A1)?.bookableOnline).toBe(true);
  expect(dogsData.find((d) => d.id === DOG_A_PREG)?.blockReason).toBe("pregnant_requires_salon_contact");
  expect(dogsData.find((d) => d.id === DOG_A_UNSIZED)?.blockReason).toBe("size_unconfirmed");
  expect(JSON.stringify(dogsRes)).not.toMatch(/Alice|alice@example\.com|07700900111|deposit/i);
  expect(replyText(dogsRes)).toContain("https://staging.smarterdog.co.uk/book");

  const pricesRes = await client.callTool({ name: "list_services_and_prices", arguments: { dog_id: DOG_A1 } });
  expect(pricesRes.isError).toBe(false);
  const bella = (pricesRes.structuredContent as { dogs: Array<{ services: Array<{ id: string; pricePounds: number; usesCustomPrice: boolean }> }> }).dogs[0];
  expect(bella.services.find((s) => s.id === "full-groom")).toMatchObject({ pricePounds: 40, usesCustomPrice: true });
  expect(bella.services.some((s) => s.id === "puppy-groom")).toBe(false);
  expect(pricesRes.structuredContent).not.toHaveProperty("deposit");
  expect(JSON.stringify(pricesRes)).not.toMatch(/deposit/i);
  expect(replyText(pricesRes)).toContain("To book an appointment, use https://staging.smarterdog.co.uk/book.");

  const availRes = await client.callTool({
    name: "find_available_appointments",
    arguments: { date: "2099-06-01", dog_ids: [DOG_A1, DOG_A2], service: "full-groom" },
  });
  expect(availRes.isError).toBe(false);
  expect(availRes.structuredContent).not.toHaveProperty("deposit");
  expect(availRes.structuredContent).toMatchObject({
    status: "available",
    reserved: false,
    portalUrl: "https://staging.smarterdog.co.uk/book/new?date=2099-06-01",
  });
  expect(JSON.stringify(availRes)).not.toMatch(/deposit/i);
  expect(replyText(availRes)).toContain("No slot is reserved — book online at https://staging.smarterdog.co.uk/book/new?date=2099-06-01.");

  // Closed day vs open-with-no-slots distinction
  state.open = false;
  const closed = await client.callTool({
    name: "find_available_appointments",
    arguments: { date: "2099-06-01", dog_ids: [DOG_A1] },
  });
  expect(closed.structuredContent).toMatchObject({ status: "closed", widgetState: "empty" });
  expect(replyText(closed)).toContain("closed on 2099-06-01");

  state.open = true;
  state.blocked = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30"].flatMap((slot) =>
    [0, 1, 2, 3, 4].map((seat_index) => ({ setting_date: "2099-06-01", slot, seat_index })),
  );
  const fullOpen = await client.callTool({
    name: "find_available_appointments",
    arguments: { date: "2099-06-01", dog_ids: [DOG_A1] },
  });
  expect(fullOpen.structuredContent).toMatchObject({ status: "no_slots", widgetState: "empty" });
  expect(replyText(fullOpen)).toContain("the day is open, but no slot fits all selected dogs");

  // Upcoming bookings never select or expose payment/deposit fields
  const upcoming = await client.callTool({ name: "list_my_upcoming_bookings", arguments: {} });
  expect(upcoming.isError).toBe(false);
  expect(JSON.stringify(upcoming)).not.toMatch(/deposit|payment/i);
  expect(replyText(upcoming)).toContain("To change or cancel an appointment, use https://staging.smarterdog.co.uk/book.");
  const bookingReads = request.mock.calls.map(([u]) => String(u)).filter((u) => u.includes("/rest/v1/customer_bookings"));
  expect(bookingReads.length).toBeGreaterThan(0);
  for (const readUrl of bookingReads) {
    expect(readUrl).not.toContain("payment");
    expect(readUrl).not.toContain("deposit");
  }
});

it("falls back to Mon–Wed default open days when get_open_days has no override and preserves explicit overrides", async () => {
  const state = makeDefaultState({ openDaysRows: [] });
  const { connect } = await setupServer(state);
  const client = await connect(USER_A, CLIENT_A);

  for (const date of ["2027-01-04", "2027-01-05", "2027-01-06"]) {
    const res = await client.callTool({ name: "find_available_appointments", arguments: { date, dog_ids: [DOG_A1] } });
    expect(res.isError).toBe(false);
    expect((res.structuredContent as { status: string; allTimes: string[] }).status).toBe("available");
  }
  for (const date of ["2027-01-07", "2027-01-10"]) {
    const res = await client.callTool({ name: "find_available_appointments", arguments: { date, dog_ids: [DOG_A1] } });
    expect(res.structuredContent).toMatchObject({ status: "closed", widgetState: "empty" });
  }

  state.openDaysRows = [{ setting_date: "2026-12-28", is_open: false }];
  const closedOverride = await client.callTool({ name: "find_available_appointments", arguments: { date: "2026-12-28", dog_ids: [DOG_A1] } });
  expect(closedOverride.structuredContent).toMatchObject({ status: "closed", widgetState: "empty" });

  state.openDaysRows = [{ setting_date: "2027-01-07", is_open: true }];
  const openOverride = await client.callTool({ name: "find_available_appointments", arguments: { date: "2027-01-07", dog_ids: [DOG_A1] } });
  expect((openOverride.structuredContent as { status: string }).status).toBe("available");

  state.openDaysRows = [{ setting_date: "2027-01-04", is_open: null }];
  const nullOverride = await client.callTool({ name: "find_available_appointments", arguments: { date: "2027-01-04", dog_ids: [DOG_A1] } });
  expect((nullOverride.structuredContent as { status: string }).status).toBe("available");
});

it("isolates two synthetic customers across two clients, rejects anonymous/expired access, and verifies disconnect_account outcomes", async () => {
  const state = makeDefaultState();
  const { url, connect } = await setupServer(state);

  // Anonymous personal request returns 401
  const anon = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_profile", arguments: {} } }),
  });
  expect(anon.status).toBe(401);
  expect(anon.headers.get("www-authenticate")).toContain("resource_metadata=");

  const clientA1 = await connect(USER_A, CLIENT_A);
  const clientA2 = await connect(USER_A, CLIENT_B);
  const clientB1 = await connect(USER_B, CLIENT_A);

  // Cross-account dog access rejected
  const aReadsBDog = await clientA1.callTool({
    name: "find_available_appointments",
    arguments: { date: "2099-06-01", dog_ids: [DOG_B1] },
  });
  expect(aReadsBDog.isError).toBe(true);
  const aPricesForeign = await clientA1.callTool({
    name: "list_services_and_prices",
    arguments: { dog_id: DOG_FOREIGN },
  });
  expect(aPricesForeign.isError).toBe(true);

  // Bookings strictly scoped to caller
  const bookingsA = await clientA1.callTool({ name: "list_my_upcoming_bookings", arguments: {} });
  expect(JSON.stringify(bookingsA)).toContain("Bella");
  expect(JSON.stringify(bookingsA)).not.toContain("Milo");
  const bookingsB = await clientB1.callTool({ name: "list_my_upcoming_bookings", arguments: {} });
  expect(JSON.stringify(bookingsB)).toContain("Milo");
  expect(JSON.stringify(bookingsB)).not.toContain("Bella");

  // Repeated disconnect_account on USER_A + CLIENT_A: first returns 1, second returns 0
  const firstDisconnect = await clientA1.callTool({ name: "disconnect_account", arguments: {} });
  expect(firstDisconnect.isError).toBe(false);
  expect(replyText(firstDisconnect)).toContain("disconnected from this AI assistant");
  expect(firstDisconnect.structuredContent).toEqual({
    widgetState: "disconnected",
    revokedGrants: 1,
    alreadyDisconnected: false,
    portalUrl: "https://staging.smarterdog.co.uk/book",
  });

  const secondDisconnect = await clientA1.callTool({ name: "disconnect_account", arguments: {} });
  expect(secondDisconnect.isError).toBe(false);
  expect(replyText(secondDisconnect)).toContain("already disconnected");
  expect(secondDisconnect.structuredContent).toEqual({
    widgetState: "disconnected",
    revokedGrants: 0,
    alreadyDisconnected: true,
    portalUrl: "https://staging.smarterdog.co.uk/book",
  });
  expect(state.logoutCalls).toBe(0);

  // Revoked grant blocks subsequent reads on CLIENT_A while leaving CLIENT_B and USER_B active
  const afterRevokeA1 = await clientA1.callTool({ name: "get_profile", arguments: {} });
  expect(afterRevokeA1.isError).toBe(true);
  expect(afterRevokeA1.structuredContent).toMatchObject({ widgetState: "disconnected" });

  const stillActiveA2 = await clientA2.callTool({ name: "get_profile", arguments: {} });
  expect(stillActiveA2.isError).toBe(false);
  const stillActiveB1 = await clientB1.callTool({ name: "get_profile", arguments: {} });
  expect(stillActiveB1.isError).toBe(false);

  // Failed, malformed, and timed-out disconnect_account must fail closed without claiming disconnected
  const failureCases: Array<() => Response | Promise<Response>> = [
    () => Response.json({ message: "server error" }, { status: 500 }),
    () => Response.json(null),
    () => Response.json("ok"),
    () => Response.json(-1),
    () => Response.json(1.5),
    () => Response.json({ revoked: 1 }),
    () => {
      const err = new Error("Request timed out");
      err.name = "TimeoutError";
      return Promise.reject(err);
    },
  ];
  for (const responder of failureCases) {
    state.revokeOverride = responder;
    const failed = await clientA2.callTool({ name: "disconnect_account", arguments: {} });
    expect(failed.isError).toBe(true);
    expect(failed.structuredContent).toMatchObject({ widgetState: "unavailable" });
    expect(replyText(failed)).toContain("Could not confirm that AI assistant access was revoked");
    expect(replyText(failed)).not.toContain("has been disconnected");
  }
});
