import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  buildAddonCatalogue,
  computeAvailableDropOffs,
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
import { isDateOpen } from "../src/engine/utils";
import type { Booking, SlotOverrides } from "../src/types/index";

const isoDate = z.iso.date();
const uuidSchema = z.uuid();

interface CustomerContextRow {
  profile_id: string;
  approved: boolean;
  profile_complete: boolean;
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

/** Refusals about the dog or the account. Another time would not help, or might not. */
const NOT_ABOUT_THE_SLOT = new Set([
  "pregnant",
  "customer_slot_blocked",
  "double_booked",
  "dog_size_unconfirmed",
  "dog_not_owned",
]);

function mapCustomerSafeError(error: unknown, portalUrl: string): {
  widgetState: "unavailable" | "conflict" | "disconnected" | "portal_fallback";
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

  const loadDayState = async (date: string) => {
    const [openDays, occupancy, blockedRows, immediateRows] = await Promise.all([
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

  // 1. Minimal signed-in confirmation (no personal profile information)
  server.registerTool(
    "get_profile",
    {
      description: "Confirm whether the customer is signed in with verified read-only access. Returns minimal signed-in status only, with no personal profile details.",
      inputSchema: z.strictObject({}),
      outputSchema: z.strictObject({
        signedIn: z.literal(true),
        access: z.literal("read_only"),
        expiresAt: z.string().min(1).optional(),
        portalUrl: z.string().url(),
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: { "openai/profile": true },
    },
    async () => {
      try {
        const ctx = await loadContext();
        const status = {
          signedIn: true as const,
          access: "read_only" as const,
          ...(ctx.grant_expires_at ? { expiresAt: ctx.grant_expires_at } : {}),
          portalUrl,
        };
        return okReply(
          `Signed in to Smarter Dog with read-only access. You can check your dogs, services and guide prices, availability, and upcoming appointments. To book or make changes, use ${portalUrl}.`,
          status,
        );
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
      description: "List the signed-in customer's registered dogs, their confirmed size status, online booking eligibility and eligible services (read-only).",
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
          ? `Your dogs:\n${dogs.map((d) => `- ${d.name} (${d.size ?? "size awaiting confirmation"})${d.bookableOnline ? "" : ` — cannot book online (${d.blockReason})`}`).join("\n")}\n\nTo book or update your dogs, use ${portalUrl}.`
          : `No registered dogs were found on your account. Manage dogs at ${portalUrl}.`;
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

  // 3. List services and guide prices (no personalised deposit requirements)
  server.registerTool(
    "list_services_and_prices",
    {
      description: "Show available grooming services, guide prices for each of the customer's dogs, and optional standard add-ons (read-only).",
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
        const lines = dogServices.flatMap((ds) =>
          ds.services.length
            ? [`${ds.dogName}: ${ds.services.map((s) => `${s.name} (${s.priceLabel})`).join(", ")}`]
            : [`${ds.dogName}: unavailable online (${ds.blockReason})`],
        );
        lines.push(`To book an appointment, use ${portalUrl}.`);
        return okReply(lines.join("\n"), {
          widgetState: "summary",
          dogs: dogServices,
          addons,
          portalUrl,
        });
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 4. Dog-specific appointment availability (read-only, reusing src/engine directly)
  server.registerTool(
    "find_available_appointments",
    {
      description: "Find live available drop-off times for 1–4 of the signed-in customer's dogs on a specific date using the salon's authoritative availability rules (read-only). Every time returned is already validated for all requested dogs together; present the returned times as available without filtering or second-guessing slot capacity. This is a read-only check — no slot is reserved and bookings must be made in the Smarter Dog portal.",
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
        const bookingUrl = `${origin}/book/new?date=${date}`;

        const message =
          availability.status === "closed"
            ? `The salon is closed on ${date}. Check other open days at ${portalUrl}.`
            : availability.status === "available"
              ? `Available drop-off times on ${date}: ${allTimes.join(", ")}. No slot is reserved — book online at ${bookingUrl}.`
              : `No matching drop-off times are available on ${date} (the day is open, but no slot fits all selected dogs). Try another day or join the waitlist at ${portalUrl}.`;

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
          reserved: false,
          portalUrl: bookingUrl,
        });
      } catch (error) {
        const mapped = mapCustomerSafeError(error, portalUrl);
        return errorReply(mapped.message, mapped);
      }
    },
  );

  // 5. Upcoming appointments (read-only, no payment or deposit dumps)
  server.registerTool(
    "list_my_upcoming_bookings",
    {
      description: "List the signed-in customer's upcoming active appointments, grouped by visit (read-only).",
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async () => {
      try {
        const ctx = await loadContext();
        const today = londonTodayIso();
        const dogNameById = new Map(ctx.dogs.map((d) => [d.id, d.name]));
        const rows = await api.selectTable<BookingRow[]>(
          `customer_bookings?select=id,dog_id,group_id,booking_date,slot,service,size,status,addons&booking_date=gte.${today}&order=booking_date.asc,slot.asc`,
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
          ? `Upcoming appointments:\n${visits.map((v) => `- ${v.date}: ${v.dogs.map((d) => `${d.dogName} at ${d.slot} (${d.service})`).join(", ")}`).join("\n")}\n\nTo change or cancel an appointment, use ${portalUrl}.`
          : `You have no upcoming active appointments. To book online, use ${portalUrl}.`;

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

  // 6. Disconnect account & revoke grant immediately (verified revocation response)
  server.registerTool(
    "disconnect_account",
    {
      description: "Immediately revoke AI assistant access to this Smarter Dog account.",
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
      _meta: widgetMeta,
    },
    async () => {
      try {
        const revokedCount = await api.callRpc<unknown>("mcp_revoke_customer_grant", {
          p_client_id: identity.clientId,
        });
        if (
          typeof revokedCount !== "number" ||
          !Number.isFinite(revokedCount) ||
          !Number.isInteger(revokedCount) ||
          revokedCount < 0
        ) {
          return errorReply(
            `Could not confirm that AI assistant access was revoked. Please try again or disconnect at ${portalUrl}.`,
            {
              widgetState: "unavailable",
              message: "Could not confirm that AI assistant access was revoked. Please try again or disconnect in the booking portal.",
              portalUrl,
            },
          );
        }
        if (revokedCount > 0) {
          return okReply(
            "Your Smarter Dog account has been disconnected from this AI assistant. Access has been revoked immediately.",
            {
              widgetState: "disconnected",
              revokedGrants: revokedCount,
              alreadyDisconnected: false,
              portalUrl,
            },
          );
        }
        return okReply(
          "No active connection was found for this AI assistant — your Smarter Dog account is already disconnected.",
          {
            widgetState: "disconnected",
            revokedGrants: 0,
            alreadyDisconnected: true,
            portalUrl,
          },
        );
      } catch {
        return errorReply(
          `Could not confirm that AI assistant access was revoked. Please try again or disconnect at ${portalUrl}.`,
          {
            widgetState: "unavailable",
            message: "Could not confirm that AI assistant access was revoked. Please try again or disconnect in the booking portal.",
            portalUrl,
          },
        );
      }
    },
  );
}
