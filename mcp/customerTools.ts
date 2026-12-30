import { randomUUID } from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  buildAddonCatalogue,
  computeAvailableDropOffs,
  computeCanonicalActionHash,
  computeDepositSummary,
  dogBookingBlockReason,
  eligibleServicesForDog,
  londonTodayIso,
  type McpDogRecord,
} from "./availability.js";
import { resolvePublicOrigin, resolveSupabaseConfig, type VerifiedOAuthToken } from "./oauth.js";
import { BOOKING_WIDGET_URI } from "./widget.js";
import { isActiveBooking } from "../src/constants/salon";
import type { PricingConfig } from "../src/engine/bookingRules";
import { friendlyDenialMessage, mapDenialReason } from "../src/engine/denials";
import { formatDepositDeadline, outstandingDeposits } from "../src/engine/deposits";
import { isDateOpen } from "../src/engine/utils";
import type { Booking, SlotOverrides } from "../src/types/index";

const isoDate = z.iso.date();
const slotTime = z.string().regex(/^([01][0-9]|2[0-3]):[0-5][0-9]$/);
const hash64 = z.string().regex(/^[0-9a-f]{64}$/);
const uuidSchema = z.uuid();

interface CustomerContextRow {
  profile_id: string;
  first_name: string | null;
  approved: boolean;
  profile_complete: boolean;
  deposit_required: boolean;
  preferred_slots: string[];
  blocked_slots: string[];
  daily_dog_cap: number;
  pricing: PricingConfig;
  permission_level: "read" | "write" | null;
  grant_expires_at: string | null;
  dogs: McpDogRecord[];
}

interface SupabaseErrorShape {
  code?: string;
  details?: string | null;
  message?: string;
}

class CustomerApiError extends Error {
  readonly code?: string;
  readonly detail?: string;
  readonly status: number;

  constructor(status: number, body: SupabaseErrorShape) {
    super("Customer API request failed");
    this.status = status;
    this.code = body.code;
    this.detail = body.details ?? undefined;
  }
}

interface BookingRow {
  id: string;
  dog_id: string;
  group_id: string | null;
  booking_date: string;
  slot: string;
  service: string;
  size: string;
  status: string;
  addons: string[] | null;
  payment: string | null;
}

interface SavedDepositRow {
  id: string;
  status: string | null;
  payment: string | null;
  deposit_required: boolean;
  deposit_received_at: string | null;
  deposit_amount: number | null;
  deposit_reference: string | null;
  deposit_due_by: string | null;
  dogs: { name: string | null } | null;
}

const widgetMeta = {
  ui: { resourceUri: BOOKING_WIDGET_URI },
  "openai/outputTemplate": BOOKING_WIDGET_URI,
};

function createSupabaseClient(identity: VerifiedOAuthToken, env: NodeJS.ProcessEnv, request: typeof fetch) {
  const { supabaseUrl, publishableKey } = resolveSupabaseConfig(env);

  async function callRpc<T>(name: string, body: Record<string, unknown> = {}): Promise<T> {
    const url = new URL(`/rest/v1/rpc/${name}`, supabaseUrl);
    const response = await request(url, {
      method: "POST",
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${identity.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      let err: SupabaseErrorShape;
      try {
        err = (await response.json()) as SupabaseErrorShape;
      } catch {
        err = {};
      }
      throw new CustomerApiError(response.status, err);
    }

    const text = await response.text();
    return (text ? JSON.parse(text) : null) as T;
  }

  async function selectTable<T>(pathAndQuery: string): Promise<T> {
    const url = new URL(`/rest/v1/${pathAndQuery}`, supabaseUrl);
    const response = await request(url, {
      method: "GET",
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${identity.token}`,
        Accept: "application/json",
      },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      let err: SupabaseErrorShape;
      try {
        err = (await response.json()) as SupabaseErrorShape;
      } catch {
        err = {};
      }
      throw new CustomerApiError(response.status, err);
    }
    return (await response.json()) as T;
  }

  return { callRpc, selectTable };
}

function formatEstimate(totalPounds: number, anyFromPriced: boolean): string {
  const formatted = Number.isInteger(totalPounds) ? `£${totalPounds}` : `£${totalPounds.toFixed(2)}`;
  return anyFromPriced ? `from ${formatted}` : formatted;
}

function formatPounds(pounds: number): string {
  return Number.isInteger(pounds) ? `£${pounds}` : `£${pounds.toFixed(2)}`;
}

/**
 * The deposit still owed on bookings that were just saved, or undefined when
 * nothing is owed. A null read means "could not tell", never "nothing to pay".
 */
function savedDepositNotice(bookingIds: string[], rows: SavedDepositRow[] | null, portalUrl: string): string | undefined {
  const complete = rows !== null &&
    rows.length === bookingIds.length &&
    bookingIds.every((id) => rows.some((row) => row.id === id));
  const deposits = complete
    ? outstandingDeposits(rows.map((row) => ({
        id: row.id,
        status: row.status,
        payment: row.payment,
        depositRequired: row.deposit_required,
        depositReceivedAt: row.deposit_received_at,
        depositAmount: row.deposit_amount,
        depositReference: row.deposit_reference,
        depositDueBy: row.deposit_due_by,
        dog: row.dogs ? { name: row.dogs.name ?? "" } : null,
      })))
    : null;
  if (!deposits) {
    return `We could not check whether a deposit is needed. Please check this appointment at ${portalUrl} before treating it as confirmed.`;
  }
  if (deposits.length === 0) return undefined;
  const owed = deposits.map((d) => {
    const deadline = formatDepositDeadline(d.dueBy);
    return `Please pay the ${formatPounds(d.amountPence / 100)} deposit${deadline ? ` by ${deadline}` : ""} to hold this appointment.`;
  });
  return `${owed.join(" ")} If you receive an overdue reminder, please pay within six hours. If already paid or pending, contact the salon before paying again. The payment details and reference are at ${portalUrl}.`;
}

/** Refusals about the dog or the account. Another time would not help, or might not. */
const NOT_ABOUT_THE_SLOT = new Set([
  "pregnant",
  "customer_slot_blocked",
  "double_booked",
  "dog_size_unconfirmed",
  "dog_not_owned",
]);

function mapCustomerSafeError(error: unknown, portalUrl: string): {
  widgetState: "unavailable" | "expired" | "conflict" | "disconnected" | "portal_fallback";
  message: string;
  portalUrl: string;
} {
  if (error instanceof CustomerApiError) {
    // The booking gates raise P0001 for every refusal and name the reason in
    // DETAIL, so read both: neither one may hide the other.
    const key = `${error.code ?? ""} ${error.detail ?? ""}`.toLowerCase();
    if (key.includes("mcp_grant_inactive")) {
      return {
        widgetState: "disconnected",
        message: "Your Smarter Dog connection has expired or been disconnected. Reconnect your account in your AI assistant or continue in the booking portal.",
        portalUrl,
      };
    }
    if (key.includes("confirmation_expired")) {
      return {
        widgetState: "expired",
        message: "This confirmation expired before it was submitted. Please review the appointment again.",
        portalUrl,
      };
    }
    if (key.includes("confirmation_payload_mismatch") || key.includes("confirmation_not_found")) {
      return {
        widgetState: "conflict",
        message: "We could not match that confirmation to your account. Please prepare a new review.",
        portalUrl,
      };
    }
    if (key.includes("oauth_write_grant_required")) {
      return {
        widgetState: "portal_fallback",
        message: "Your current connection has read-only access. Reconnect with booking access or continue in the portal.",
        portalUrl,
      };
    }
    if (key.includes("sdr01") || key.includes("staff_override_requires_approval")) {
      return {
        widgetState: "portal_fallback",
        message: "This appointment needs our team to help move it. Please continue in the booking portal.",
        portalUrl,
      };
    }
    if (["profile_incomplete", "awaiting_approval", "customer_not_approved", "customer_not_linked"].some((c) => key.includes(c))) {
      return {
        widgetState: "portal_fallback",
        message: "Please finish your account setup in the booking portal before booking online.",
        portalUrl,
      };
    }
    const detail = error.detail?.trim() ?? "";
    const reason = detail === "same_dog_already_booked" ? "double_booked" : mapDenialReason(null, detail);
    if (reason !== "unknown") {
      return {
        widgetState: NOT_ABOUT_THE_SLOT.has(reason) ? "portal_fallback" : "conflict",
        message: friendlyDenialMessage(null, reason),
        portalUrl,
      };
    }
    // No reason we recognise. A bare P0001 or a uniqueness clash still means
    // the time was refused; a DETAIL code we don't know does not.
    const isSlotClash =
      !key.includes("idempotency_key_conflict") && (error.code === "23505" || error.status === 409);
    if (isSlotClash || (error.code === "P0001" && !detail)) {
      return {
        widgetState: "conflict",
        message: "That appointment time is no longer available. Please choose another time or open the portal.",
        portalUrl,
      };
    }
  }
  return {
    widgetState: "unavailable",
    message: "We could not complete that request right now. Please try again or continue in the booking portal.",
    portalUrl,
  };
}

function errorReply(text: string, structured: Record<string, unknown>) {
  return {
    isError: true,
    content: [{ type: "text" as const, text }],
    structuredContent: structured,
  };
}

function okReply(text: string, structured: Record<string, unknown>) {
  return {
    isError: false,
    content: [{ type: "text" as const, text }],
    structuredContent: structured,
  };
}

export function registerCustomerAuthenticatedTools(
  server: McpServer,
  identity: VerifiedOAuthToken,
  env: NodeJS.ProcessEnv = process.env,
  request: typeof fetch = fetch,
): void {
  const origin = resolvePublicOrigin(env);
  const portalUrl = `${origin}/book`;
  const api = createSupabaseClient(identity, env, request);

  const loadContext = async () => {
    const ctx = await api.callRpc<CustomerContextRow>("mcp_get_customer_context", {});
    if (!ctx || !ctx.profile_id || !Array.isArray(ctx.dogs)) {
      throw new Error("Invalid customer context");
    }
    return ctx;
  };

  const loadDayState = async (date: string, excludeBookingIds: Set<string> = new Set()) => {
    const [openDays, occupancy, blockedRows, immediateRows, ownBookings] = await Promise.all([
      api.callRpc<Array<{ setting_date: string; is_open: boolean }>>("get_open_days", {
        p_start: date,
        p_end: date,
      }),
      api.callRpc<Array<{ slot: string; size: string }>>("get_slot_occupancy", {
        p_date: date,
      }),
      api.callRpc<Array<{ setting_date: string; slot: string; seat_index: number }>>("get_blocked_seats", {
        p_start: date,
        p_end: date,
      }),
      api.callRpc<Array<{ setting_date: string; slot: string }>>("get_immediate_slots", {}),
      excludeBookingIds.size > 0
        ? api.selectTable<BookingRow[]>(
            `bookings?select=id,dog_id,group_id,booking_date,slot,service,size,status,addons,payment&booking_date=eq.${encodeURIComponent(date)}`,
          )
        : Promise.resolve<BookingRow[]>([]),
    ]);

    const dayRow = (openDays ?? []).find((d) => d.setting_date === date);
    const isOpen = isDateOpen(
      date,
      null,
      typeof dayRow?.is_open === "boolean" ? { [date]: { isOpen: dayRow.is_open } } : null,
    );

    const bookings = (occupancy ?? []).map((row, index) => ({
      id: `occ-${index}`,
      bookingDate: date,
      slot: row.slot,
      size: row.size as Booking["size"],
      status: "Booked",
    })) as unknown as Booking[];

    // When rescheduling onto the same date, exclude the visit's own active rows from occupancy.
    if (excludeBookingIds.size > 0) {
      const excludedCounts = new Map<string, number>();
      for (const b of ownBookings) {
        if (excludeBookingIds.has(b.id) && isActiveBooking(b.status)) {
          const key = `${b.slot}|${b.size}`;
          excludedCounts.set(key, (excludedCounts.get(key) ?? 0) + 1);
        }
      }
      for (let i = bookings.length - 1; i >= 0; i--) {
        const key = `${bookings[i].slot}|${bookings[i].size}`;
        const remaining = excludedCounts.get(key) ?? 0;
        if (remaining > 0) {
          bookings.splice(i, 1);
          excludedCounts.set(key, remaining - 1);
        }
      }
    }

    const blockedSeats: Record<string, SlotOverrides> = {};
    for (const row of blockedRows ?? []) {
      if (row.setting_date !== date) continue;
      blockedSeats[row.slot] ??= {};
      blockedSeats[row.slot][row.seat_index] = "blocked";
    }

    const immediateDate = immediateRows && immediateRows.length > 0 ? immediateRows[0].setting_date : null;
    const immediateSlots = (immediateRows ?? [])
      .filter((r) => r.setting_date === immediateDate)
      .map((r) => r.slot);

    return { isOpen, bookings, blockedSeats, immediateDate, immediateSlots };
  };

  // 1. OpenAI-designated profile tool
  server.registerTool(
    "get_profile",
    {
      description: "Return the profile represented by this request's authenticated credentials. The opaque id is unique within Smarter Dog and remains unchanged across token refresh and reconnection.",
      inputSchema: z.strictObject({}),
      outputSchema: z.strictObject({
        id: z.string().min(1).regex(/\S/),
        name: z.string().optional(),
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: { "openai/profile": true },
    },
    async () => {
      try {
        const ctx = await loadContext();
        const profile = {
          id: ctx.profile_id,
          ...(ctx.first_name && ctx.first_name.trim() ? { name: ctx.first_name.trim() } : {}),
        };
        return okReply(JSON.stringify(profile), profile);
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 2. List registered dogs
  server.registerTool(
    "list_my_dogs",
    {
      description: "List the signed-in customer's registered dogs, their confirmed size status, online booking eligibility and eligible services.",
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async () => {
      try {
        const ctx = await loadContext();
        const dogs = ctx.dogs.map((dog) => {
          const blockReason = dogBookingBlockReason(dog);
          const services = eligibleServicesForDog(dog, ctx.pricing);
          return {
            id: dog.id,
            name: dog.name,
            breed: dog.breed,
            size: dog.size,
            sizeConfirmed: blockReason !== "size_unconfirmed",
            bookableOnline: blockReason === null,
            blockReason,
            eligibleServices: services.map((s) => ({ id: s.id, name: s.name })),
          };
        });
        const text = dogs.length
          ? `Your dogs:\n${dogs.map((d) => `- ${d.name} (${d.size ?? "size awaiting confirmation"})${d.bookableOnline ? "" : ` — cannot book online (${d.blockReason})`}`).join("\n")}`
          : `No registered dogs were found on your account. Manage dogs at ${portalUrl}`;
        return okReply(text, {
          widgetState: dogs.length ? "summary" : "empty",
          dogs,
          portalUrl,
        });
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 3. List services and prices
  server.registerTool(
    "list_services_and_prices",
    {
      description: "Show available grooming services, personalised guide prices for each of the customer's dogs, optional add-ons and deposit policy.",
      inputSchema: z.strictObject({
        dog_id: uuidSchema.optional().describe("Optional dog ID to filter pricing to one dog."),
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ dog_id }) => {
      try {
        const ctx = await loadContext();
        const targets = dog_id ? ctx.dogs.filter((d) => d.id === dog_id) : ctx.dogs;
        if (dog_id && targets.length === 0) {
          return errorReply("That dog was not found on your account.", {
            widgetState: "unavailable",
            message: "That dog was not found on your account.",
            portalUrl,
          });
        }
        const dogServices = targets.map((dog) => ({
          dogId: dog.id,
          dogName: dog.name,
          size: dog.size,
          blockReason: dogBookingBlockReason(dog),
          services: eligibleServicesForDog(dog, ctx.pricing),
        }));
        const addons = buildAddonCatalogue();
        const deposit = computeDepositSummary(Math.max(1, targets.length), ctx.deposit_required);
        const lines = dogServices.flatMap((ds) =>
          ds.services.length
            ? [`${ds.dogName}: ${ds.services.map((s) => `${s.name} (${s.priceLabel})`).join(", ")}`]
            : [`${ds.dogName}: unavailable online (${ds.blockReason})`],
        );
        lines.push(
          deposit.depositRequired
            ? `Deposit required: £${deposit.perDogPounds} per dog.`
            : "No deposit currently required for this account.",
        );
        return okReply(lines.join("\n"), {
          widgetState: "summary",
          dogs: dogServices,
          addons,
          deposit,
          portalUrl,
        });
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 4. Dog-specific appointment availability (reusing src/engine directly)
  server.registerTool(
    "find_available_appointments",
    {
      description: "Find genuinely available drop-off times for 1–4 of the signed-in customer's dogs on a specific date using the salon's authoritative live availability rules. Every time returned is already validated for all requested dogs together; present the returned times as bookable without filtering or second-guessing slot capacity. No slot is reserved until confirmed.",
      inputSchema: z.strictObject({
        date: isoDate,
        dog_ids: z.array(uuidSchema).min(1).max(4),
        service_by_dog: z.record(z.string(), z.string()).optional(),
        service: z.string().optional(),
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ date, dog_ids, service_by_dog, service }) => {
      try {
        if (new Set(dog_ids).size !== dog_ids.length) {
          return errorReply("Each dog may only be selected once.", {
            widgetState: "unavailable",
            message: "Each dog may only be selected once.",
            portalUrl,
          });
        }
        const ctx = await loadContext();
        const selectedDogs = dog_ids.map((id) => ctx.dogs.find((d) => d.id === id));
        if (selectedDogs.some((d) => !d)) {
          return errorReply("One or more selected dogs are not on your account.", {
            widgetState: "unavailable",
            message: "One or more selected dogs are not on your account.",
            portalUrl,
          });
        }
        const dogs = selectedDogs as McpDogRecord[];
        let totalPounds = 0;
        let anyFromPriced = false;
        const chosenServices: Array<{ dogId: string; dogName: string; serviceId: string; serviceName: string; priceLabel: string }> = [];

        for (const dog of dogs) {
          const allowed = eligibleServicesForDog(dog, ctx.pricing);
          if (allowed.length === 0) {
            return errorReply(`${dog.name} cannot currently be booked online. Please contact the salon or open the portal.`, {
              widgetState: "portal_fallback",
              message: `${dog.name} cannot currently be booked online.`,
              portalUrl,
            });
          }
          const requestedService = service_by_dog?.[dog.id] ?? service ?? allowed[0].id;
          const matched = allowed.find((s) => s.id === requestedService);
          if (!matched) {
            return errorReply(`That service is not available for ${dog.name}.`, {
              widgetState: "unavailable",
              message: `That service is not available for ${dog.name}.`,
              portalUrl,
            });
          }
          totalPounds += matched.pricePounds;
          if (matched.fromPriced) anyFromPriced = true;
          chosenServices.push({
            dogId: dog.id,
            dogName: dog.name,
            serviceId: matched.id,
            serviceName: matched.name,
            priceLabel: matched.priceLabel,
          });
        }

        const dayState = await loadDayState(date);
        const availability = computeAvailableDropOffs({
          dogs,
          date,
          isOpen: dayState.isOpen,
          bookings: dayState.bookings,
          blockedSeats: dayState.blockedSeats,
          immediateDate: dayState.immediateDate,
          immediateSlots: dayState.immediateSlots,
          humanRules: {
            preferredSlots: ctx.preferred_slots,
            blockedSlots: ctx.blocked_slots,
          },
          dailyDogCap: ctx.daily_dog_cap,
        });

        const preferredTimes = [...new Set(availability.preferred.map((a) => a.dropOffTime))];
        const availableTimes = [...new Set(availability.rest.map((a) => a.dropOffTime))];
        const allTimes = [...new Set([...preferredTimes, ...availableTimes])].sort();
        const deposit = computeDepositSummary(dogs.length, ctx.deposit_required);

        const message =
          availability.status === "closed"
            ? `The salon is closed on ${date}.`
            : availability.status === "available"
              ? `Available drop-off times on ${date}: ${allTimes.join(", ")}. No slot is reserved until you confirm.`
              : `No matching times are available on ${date}. Try another day or join the waitlist at ${portalUrl}`;

        return okReply(message, {
          widgetState: availability.status === "available" ? "summary" : "empty",
          status: availability.status,
          date,
          isToday: availability.isToday,
          preferredTimes,
          availableTimes,
          allTimes,
          options: [...availability.preferred, ...availability.rest].map((a) => ({
            dropOffTime: a.dropOffTime,
            assignments: a.assignments,
          })),
          services: chosenServices,
          estimatedTotalLabel: formatEstimate(totalPounds, anyFromPriced),
          deposit,
          reserved: false,
          portalUrl: `${origin}/book/new?date=${date}`,
        });
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 5. Upcoming appointments
  server.registerTool(
    "list_my_upcoming_bookings",
    {
      description: "List the signed-in customer's upcoming active appointments, grouped by visit.",
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async () => {
      try {
        const ctx = await loadContext();
        const today = londonTodayIso();
        const dogNameById = new Map(ctx.dogs.map((d) => [d.id, d.name]));
        const rows = await api.selectTable<BookingRow[]>(
          `bookings?select=id,dog_id,group_id,booking_date,slot,service,size,status,addons,payment&booking_date=gte.${today}&order=booking_date.asc,slot.asc`,
        );

        const activeRows = (rows ?? []).filter((r) => isActiveBooking(r.status));
        const grouped = new Map<string, {
          visitKey: string;
          primaryBookingId: string;
          bookingGroupId: string | null;
          date: string;
          sameDayNoShowApplies: boolean;
          dogs: Array<{ bookingId: string; dogId: string; dogName: string; slot: string; service: string; status: string; addons: string[] }>;
        }>();

        for (const row of activeRows) {
          const visitKey = row.group_id ? `${row.booking_date}|${row.group_id}` : `${row.booking_date}|${row.id}`;
          let group = grouped.get(visitKey);
          if (!group) {
            group = {
              visitKey,
              primaryBookingId: row.id,
              bookingGroupId: row.group_id,
              date: row.booking_date,
              sameDayNoShowApplies: row.booking_date === today,
              dogs: [],
            };
            grouped.set(visitKey, group);
          }
          group.dogs.push({
            bookingId: row.id,
            dogId: row.dog_id,
            dogName: dogNameById.get(row.dog_id) ?? "Your dog",
            slot: row.slot,
            service: row.service,
            status: row.status,
            addons: row.addons ?? [],
          });
        }

        const visits = [...grouped.values()];
        const text = visits.length
          ? `Upcoming appointments:\n${visits.map((v) => `- ${v.date}: ${v.dogs.map((d) => `${d.dogName} at ${d.slot} (${d.service})`).join(", ")}`).join("\n")}`
          : "You have no upcoming active appointments.";

        return okReply(text, {
          widgetState: visits.length ? "summary" : "empty",
          visits,
          items: visits.map((v) => ({
            name: v.dogs.map((d) => d.dogName).join(" & "),
            service: v.date,
            value: v.dogs[0]?.slot ?? "",
          })),
          portalUrl,
        });
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 6. Prepare booking (step 1 of 2 — no slot held)
  server.registerTool(
    "prepare_booking",
    {
      description: "Prepare a single- or multi-dog booking review for explicit customer confirmation. Does not hold a slot or create a booking yet.",
      inputSchema: z.strictObject({
        date: isoDate,
        drop_off_time: slotTime,
        dog_ids: z.array(uuidSchema).min(1).max(4),
        service_by_dog: z.record(z.string(), z.string()).optional(),
        service: z.string().optional(),
        addons_by_dog: z.record(z.string(), z.array(z.string())).optional(),
        idempotency_key: z.string().min(1).max(128).optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      _meta: widgetMeta,
    },
    async ({ date, drop_off_time, dog_ids, service_by_dog, service, addons_by_dog, idempotency_key }) => {
      try {
        const ctx = await loadContext();
        if (ctx.permission_level !== "write") {
          return errorReply("Your connection is read-only. Reconnect with booking access or use the booking portal.", {
            widgetState: "portal_fallback",
            message: "Read-only connection — reconnect with booking access to book through your AI assistant.",
            portalUrl,
          });
        }
        if (!ctx.profile_complete) {
          return errorReply(`Please complete your profile and policy agreement at ${portalUrl} before booking.`, {
            widgetState: "portal_fallback",
            message: "Complete your profile in the booking portal before booking online.",
            portalUrl,
          });
        }

        const dogs = dog_ids.map((id) => ctx.dogs.find((d) => d.id === id));
        if (dogs.some((d) => !d)) {
          return errorReply("One or more selected dogs are not on your account.", {
            widgetState: "unavailable",
            message: "One or more selected dogs are not on your account.",
            portalUrl,
          });
        }
        const selectedDogs = dogs as McpDogRecord[];
        const dayState = await loadDayState(date);
        const availability = computeAvailableDropOffs({
          dogs: selectedDogs,
          date,
          isOpen: dayState.isOpen,
          bookings: dayState.bookings,
          blockedSeats: dayState.blockedSeats,
          immediateDate: dayState.immediateDate,
          immediateSlots: dayState.immediateSlots,
          humanRules: {
            preferredSlots: ctx.preferred_slots,
            blockedSlots: ctx.blocked_slots,
          },
          dailyDogCap: ctx.daily_dog_cap,
        });

        const chosen = [...availability.preferred, ...availability.rest].find(
          (a) => a.dropOffTime === drop_off_time,
        );
        if (!chosen) {
          return errorReply("That drop-off time is not currently available. Please choose another time.", {
            widgetState: "conflict",
            message: "That drop-off time is not currently available.",
            portalUrl: `${origin}/book/new?date=${date}`,
          });
        }

        let totalPounds = 0;
        let anyFromPriced = false;
        const pBookings: Array<{ dog_id: string; slot: string; service: string; addons: string[]; payment: string }> = [];
        const rows: Array<{ dogName: string; service: string; slot: string; priceLabel: string }> = [];

        for (const assignment of chosen.assignments) {
          const dog = selectedDogs.find((d) => d.id === assignment.dogId);
          if (!dog) throw new Error("Missing dog assignment");
          const allowed = eligibleServicesForDog(dog, ctx.pricing);
          const requested = service_by_dog?.[dog.id] ?? service ?? allowed[0]?.id;
          const svc = allowed.find((s) => s.id === requested);
          if (!svc) {
            return errorReply(`That service is not eligible for ${dog.name}.`, {
              widgetState: "unavailable",
              message: `That service is not eligible for ${dog.name}.`,
              portalUrl,
            });
          }
          totalPounds += svc.pricePounds;
          if (svc.fromPriced) anyFromPriced = true;
          const addons = addons_by_dog?.[dog.id] ?? [];
          pBookings.push({
            dog_id: dog.id,
            slot: assignment.slot,
            service: svc.id,
            addons,
            payment: "Due at Pick-up",
          });
          rows.push({
            dogName: dog.name,
            service: svc.name,
            slot: assignment.slot,
            priceLabel: svc.priceLabel,
          });
        }

        const requestPayload = { p_booking_date: date, p_bookings: pBookings };
        const payloadHash = computeCanonicalActionHash("create", requestPayload);
        const idemKey = idempotency_key ?? randomUUID();
        const deposit = computeDepositSummary(selectedDogs.length, ctx.deposit_required);
        const depositNotice = deposit.depositRequired
          ? `A £${deposit.totalDepositPounds} deposit (£${deposit.perDogPounds} per dog) is needed to hold this booking. You'll get the pay-by time once you confirm.`
          : undefined;
        const summary = {
          widgetState: "review_create",
          date,
          dropOffTime: drop_off_time,
          rows,
          estimatedTotalLabel: formatEstimate(totalPounds, anyFromPriced),
          depositNotice,
          reserved: false,
        };

        const prepared = await api.callRpc<Array<{ confirmation_id: string; expires_at: string }>>(
          "mcp_prepare_booking_action",
          {
            p_action: "create",
            p_idempotency_key: idemKey,
            p_payload_hash: payloadHash,
            p_summary: summary,
            p_request_payload: requestPayload,
          },
        );
        const row = prepared?.[0];
        if (!row?.confirmation_id) throw new Error("Failed to prepare booking confirmation");

        return okReply(
          `Ready to review ${date} at ${drop_off_time} for ${rows.map((r) => `${r.dogName} (${r.service} at ${r.slot})`).join(", ")}. Estimated ${summary.estimatedTotalLabel}.${depositNotice ? ` ${depositNotice} Tell the customer about this deposit before they confirm.` : ""} No slot is held — ask the customer to explicitly confirm before calling confirm_booking.`,
          {
            ...summary,
            confirmationId: row.confirmation_id,
            payloadHash,
            expiresAt: row.expires_at,
            portalUrl: `${origin}/book/new?date=${date}`,
          },
        );
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 7. Confirm booking (step 2 of 2 — atomic & idempotent)
  server.registerTool(
    "confirm_booking",
    {
      description: "Execute a previously prepared booking after the customer has explicitly confirmed the review summary.",
      inputSchema: z.strictObject({
        confirmation_id: uuidSchema,
        payload_hash: hash64,
        customer_confirmed: z.literal(true),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      _meta: widgetMeta,
    },
    async ({ confirmation_id, payload_hash }) => {
      try {
        const receipt = await api.callRpc<{
          action: string;
          confirmation_id: string;
          booking_ids: string[];
          booking_date: string;
          replayed: boolean;
        }>("mcp_confirm_booking_action", {
          p_confirmation_id: confirmation_id,
          p_expected_payload_hash: payload_hash,
        });

        // The booking is saved by now. A failed deposit read must not make it
        // look as though it failed, or the customer may book twice.
        let saved: SavedDepositRow[] | null = null;
        try {
          saved = await api.selectTable<SavedDepositRow[]>(
            "bookings?select=id,status,payment,deposit_required,deposit_received_at,deposit_amount,deposit_reference,deposit_due_by,dogs(name)" +
              `&id=in.(${receipt.booking_ids.join(",")})`,
          );
        } catch {
          saved = null;
        }
        const depositNotice = savedDepositNotice(receipt.booking_ids, saved, portalUrl);

        const count = `${receipt.booking_ids.length} dog booking(s)`;
        const outcome = receipt.replayed
          ? `This booking was already ${depositNotice ? "saved" : "confirmed"} for ${receipt.booking_date} (no duplicate created).`
          : `Booking ${depositNotice ? "saved" : "confirmed"} for ${receipt.booking_date} (${count}).`;
        return okReply(depositNotice ? `${outcome} ${depositNotice}` : outcome, {
          widgetState: "booked",
          date: receipt.booking_date,
          bookingIds: receipt.booking_ids,
          confirmationId: receipt.confirmation_id,
          depositNotice,
          replayed: receipt.replayed,
          portalUrl,
        });
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 8. Prepare reschedule
  server.registerTool(
    "prepare_reschedule",
    {
      description: "Prepare to move an entire upcoming visit to a new date and drop-off time for explicit customer confirmation.",
      inputSchema: z.strictObject({
        booking_id: uuidSchema,
        new_date: isoDate,
        drop_off_time: slotTime,
        reason: z.string().min(1).max(200).default("Rescheduled via AI assistant"),
        idempotency_key: z.string().min(1).max(128).optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      _meta: widgetMeta,
    },
    async ({ booking_id, new_date, drop_off_time, reason, idempotency_key }) => {
      try {
        const ctx = await loadContext();
        if (ctx.permission_level !== "write") {
          return errorReply("Your connection is read-only. Reconnect with booking access or use the booking portal.", {
            widgetState: "portal_fallback",
            message: "Read-only connection — reconnect with booking access to reschedule through your AI assistant.",
            portalUrl,
          });
        }
        const ownRows = await api.selectTable<BookingRow[]>(
          `bookings?select=id,dog_id,group_id,booking_date,slot,service,size,status,addons,payment`,
        );
        const target = ownRows.find((r) => r.id === booking_id && isActiveBooking(r.status));
        if (!target) {
          return errorReply("That active appointment was not found on your account.", {
            widgetState: "unavailable",
            message: "That active appointment was not found on your account.",
            portalUrl,
          });
        }

        const visitRows = ownRows.filter(
          (r) =>
            isActiveBooking(r.status) &&
            (target.group_id
              ? r.group_id === target.group_id && r.booking_date === target.booking_date
              : r.id === target.id),
        );
        const selectedDogs = visitRows.map((vr) => ctx.dogs.find((d) => d.id === vr.dog_id));
        if (selectedDogs.some((d) => !d)) {
          return errorReply("This visit needs to be changed in the booking portal.", {
            widgetState: "portal_fallback",
            message: "Please reschedule this visit in the booking portal.",
            portalUrl,
          });
        }
        const dogs = selectedDogs as McpDogRecord[];
        const excludeIds = new_date === target.booking_date ? new Set(visitRows.map((r) => r.id)) : new Set<string>();
        const dayState = await loadDayState(new_date, excludeIds);

        const availability = computeAvailableDropOffs({
          dogs,
          date: new_date,
          isOpen: dayState.isOpen,
          bookings: dayState.bookings,
          blockedSeats: dayState.blockedSeats,
          immediateDate: dayState.immediateDate,
          immediateSlots: dayState.immediateSlots,
          humanRules: { preferredSlots: ctx.preferred_slots, blockedSlots: ctx.blocked_slots },
          dailyDogCap: ctx.daily_dog_cap,
        });
        const chosen = [...availability.preferred, ...availability.rest].find(
          (a) => a.dropOffTime === drop_off_time,
        );
        if (!chosen) {
          return errorReply("That new drop-off time is not currently available.", {
            widgetState: "conflict",
            message: "That new drop-off time is not currently available.",
            portalUrl,
          });
        }

        const pBookings = chosen.assignments.map((assignment) => {
          const orig = visitRows.find((vr) => vr.dog_id === assignment.dogId)!;
          return {
            dog_id: assignment.dogId,
            slot: assignment.slot,
            service: orig.service,
            addons: orig.addons ?? [],
            payment: orig.payment ?? "Due at Pick-up",
          };
        });
        const requestPayload = {
          p_booking_id: target.id,
          p_booking_date: new_date,
          p_bookings: pBookings,
          p_reason: reason,
        };
        const payloadHash = computeCanonicalActionHash("reschedule", requestPayload);
        const rows = chosen.assignments.map((a) => ({
          dogName: dogs.find((d) => d.id === a.dogId)?.name ?? "Your dog",
          service: visitRows.find((vr) => vr.dog_id === a.dogId)?.service ?? "",
          slot: a.slot,
        }));
        const summary = {
          widgetState: "review_reschedule",
          previousDate: target.booking_date,
          date: new_date,
          dropOffTime: drop_off_time,
          rows,
          reserved: false,
        };
        const prepared = await api.callRpc<Array<{ confirmation_id: string; expires_at: string }>>(
          "mcp_prepare_booking_action",
          {
            p_action: "reschedule",
            p_idempotency_key: idempotency_key ?? randomUUID(),
            p_payload_hash: payloadHash,
            p_summary: summary,
            p_request_payload: requestPayload,
          },
        );
        const row = prepared?.[0];
        if (!row?.confirmation_id) throw new Error("Failed to prepare reschedule");

        return okReply(
          `Ready to reschedule from ${target.booking_date} to ${new_date} at ${drop_off_time}. Ask the customer to explicitly confirm before calling confirm_reschedule.`,
          {
            ...summary,
            confirmationId: row.confirmation_id,
            payloadHash,
            expiresAt: row.expires_at,
            portalUrl,
          },
        );
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 9. Confirm reschedule
  server.registerTool(
    "confirm_reschedule",
    {
      description: "Execute a previously prepared reschedule after the customer has explicitly confirmed.",
      inputSchema: z.strictObject({
        confirmation_id: uuidSchema,
        payload_hash: hash64,
        customer_confirmed: z.literal(true),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      _meta: widgetMeta,
    },
    async ({ confirmation_id, payload_hash }) => {
      try {
        const receipt = await api.callRpc<{
          booking_ids: string[];
          booking_date: string;
          replayed: boolean;
        }>("mcp_confirm_booking_action", {
          p_confirmation_id: confirmation_id,
          p_expected_payload_hash: payload_hash,
        });
        return okReply(
          receipt.replayed
            ? `This reschedule was already confirmed for ${receipt.booking_date}.`
            : `Appointment rescheduled to ${receipt.booking_date}.`,
          {
            widgetState: "rescheduled",
            date: receipt.booking_date,
            bookingIds: receipt.booking_ids,
            replayed: receipt.replayed,
            portalUrl,
          },
        );
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 10. Prepare cancellation
  server.registerTool(
    "prepare_cancel",
    {
      description: "Prepare to cancel a whole upcoming visit for explicit customer confirmation, showing same-day no-show consequences where applicable.",
      inputSchema: z.strictObject({
        booking_id: uuidSchema,
        reason: z.string().min(1).max(200).default("Plans changed"),
        idempotency_key: z.string().min(1).max(128).optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      _meta: widgetMeta,
    },
    async ({ booking_id, reason, idempotency_key }) => {
      try {
        const ctx = await loadContext();
        if (ctx.permission_level !== "write") {
          return errorReply("Your connection is read-only. Reconnect with booking access or use the booking portal.", {
            widgetState: "portal_fallback",
            message: "Read-only connection — reconnect with booking access to cancel through your AI assistant.",
            portalUrl,
          });
        }
        const ownRows = await api.selectTable<BookingRow[]>(
          `bookings?select=id,dog_id,group_id,booking_date,slot,service,size,status,addons,payment`,
        );
        const target = ownRows.find((r) => r.id === booking_id && isActiveBooking(r.status));
        if (!target) {
          return errorReply("That active appointment was not found on your account.", {
            widgetState: "unavailable",
            message: "That active appointment was not found on your account.",
            portalUrl,
          });
        }
        const visitRows = ownRows.filter(
          (r) =>
            isActiveBooking(r.status) &&
            (target.group_id
              ? r.group_id === target.group_id && r.booking_date === target.booking_date
              : r.id === target.id),
        );
        const isSameDay = target.booking_date === londonTodayIso();
        const rows = visitRows.map((vr) => ({
          dogName: ctx.dogs.find((d) => d.id === vr.dog_id)?.name ?? "Your dog",
          service: vr.service,
          slot: vr.slot,
        }));
        const requestPayload = { p_booking_id: target.id, p_reason: reason };
        const payloadHash = computeCanonicalActionHash("cancel", requestPayload);
        const sameDayNoShowNotice = isSameDay
          ? "Because this appointment is today (UK time), cancelling it will be recorded as a no-show. Two no-shows in 12 months require a deposit for future bookings."
          : undefined;
        const summary = {
          widgetState: "review_cancel",
          date: target.booking_date,
          rows,
          reason,
          sameDayNoShowApplies: isSameDay,
          sameDayNoShowNotice,
          reserved: false,
        };
        const prepared = await api.callRpc<Array<{ confirmation_id: string; expires_at: string }>>(
          "mcp_prepare_booking_action",
          {
            p_action: "cancel",
            p_idempotency_key: idempotency_key ?? randomUUID(),
            p_payload_hash: payloadHash,
            p_summary: summary,
            p_request_payload: requestPayload,
          },
        );
        const row = prepared?.[0];
        if (!row?.confirmation_id) throw new Error("Failed to prepare cancellation");

        return okReply(
          `Ready to cancel the entire visit on ${target.booking_date} (${rows.length} dog booking(s)).${sameDayNoShowNotice ? ` ${sameDayNoShowNotice}` : ""} Ask the customer to explicitly confirm before calling confirm_cancel.`,
          {
            ...summary,
            confirmationId: row.confirmation_id,
            payloadHash,
            expiresAt: row.expires_at,
            portalUrl,
          },
        );
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 11. Confirm cancellation
  server.registerTool(
    "confirm_cancel",
    {
      description: "Execute a previously prepared whole-visit cancellation after the customer has explicitly confirmed.",
      inputSchema: z.strictObject({
        confirmation_id: uuidSchema,
        payload_hash: hash64,
        customer_confirmed: z.literal(true),
      }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
      _meta: widgetMeta,
    },
    async ({ confirmation_id, payload_hash }) => {
      try {
        const receipt = await api.callRpc<{
          cancelled_booking_ids: string[];
          cancelled_count: number;
          cancelled_at: string;
          replayed: boolean;
        }>("mcp_confirm_booking_action", {
          p_confirmation_id: confirmation_id,
          p_expected_payload_hash: payload_hash,
        });
        return okReply(
          receipt.replayed
            ? `This cancellation was already processed (${receipt.cancelled_count} booking(s)).`
            : `Appointment cancelled (${receipt.cancelled_count} dog booking(s)).`,
          {
            widgetState: "cancelled",
            cancelledBookingIds: receipt.cancelled_booking_ids,
            cancelledCount: receipt.cancelled_count,
            cancelledAt: receipt.cancelled_at,
            replayed: receipt.replayed,
            portalUrl,
          },
        );
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 12. Disconnect account & revoke grant immediately
  server.registerTool(
    "disconnect_account",
    {
      description: "Immediately revoke AI assistant access to this Smarter Dog account and invalidate any pending booking confirmations.",
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
      _meta: widgetMeta,
    },
    async () => {
      try {
        const revokedCount = await api.callRpc<number>("mcp_revoke_customer_grant", {
          p_client_id: identity.clientId,
        });
        return okReply("Your Smarter Dog account has been disconnected from this AI assistant. Access has been revoked immediately.", {
          widgetState: "disconnected",
          revokedGrants: revokedCount,
          portalUrl,
        });
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );
}
