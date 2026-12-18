import { resolveBookingDisplay } from "../../engine/bookingRules";
import type { Booking } from "../../types";
import { supabase } from "../client";
import { searchDogsDirectory, searchHumansDirectory } from "../rpc";
import { buildDirectoryDogEntry, type DirectoryDogRow } from "../hooks/dogs/helpers";
import { buildHumanMapEntry, type HumanRowLike } from "../hooks/humans/helpers";
import { sanitiseFieldValue } from "../../utils/sanitiseFieldValue";
import { londonDateStr } from "../../engine/londonTime";

function phoneDigits(value: string) {
  return value.replace(/\D/g, "").replace(/^(?:0044|44|0)(?=\d{7,})/, "");
}

// The directory RPCs use ILIKE on individual name and phone columns. Match
// separators in stored phone numbers, then verify contiguous digits locally.
function directoryTerm(term: string) {
  if (/^[+\d ().-]+$/.test(term) && /\d/.test(term)) {
    return phoneDigits(term).split("").join("%");
  }
  return term.split(/\s+/).sort((a, b) => b.length - a.length)[0].replace(/[\\_%]/g, "\\$&");
}

export function matchesSearch(term: string, text: string, phone = "") {
  if (!term || text.toLowerCase().includes(term.toLowerCase())) return true;
  return /^[+\d ().-]+$/.test(term) && /\d/.test(term) && phoneDigits(phone || "").includes(phoneDigits(term));
}

export function bookingDate(term: string) {
  const uk = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(term);
  const iso = uk ? `${uk[3]}-${uk[2].padStart(2, "0")}-${uk[1].padStart(2, "0")}` : term;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null;
}

export async function readStaffSearch(term: string, recentIds: string[], signal: AbortSignal) {
  if (!supabase) throw new Error("Search unavailable");
  const client = supabase;
  const date = bookingDate(term);
  const byId = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(term);
  let dogs: DirectoryDogRow[] = [];
  let customers: HumanRowLike[] = [];
  if (term && !date && !byId) {
    const options = { search: directoryTerm(term), letter: null, offset: 0, limit: 50 };
    const [dogPage, humanPage] = await Promise.all([
      searchDogsDirectory(client, { ...options, sort: "name", size: null, alert: false, incomplete: false }).abortSignal(signal),
      searchHumansDirectory(client, { ...options, sort: "first", flagged: false, noDogs: false, noPhone: false, whatsapp: false, pending: false }).abortSignal(signal),
    ]);
    if (dogPage.error || humanPage.error) throw new Error("Directory search unavailable");
    dogs = dogPage.data.rows;
    customers = humanPage.data.rows;
  }

  // Bound both sides separately so future recurring bookings cannot hide
  // the last appointment, or years of history hide the next one.
  const query = () => client.from("bookings").select(
    "id, booking_date, slot, dog_name_snapshot, owner_name_snapshot, dogs(name, humans!dogs_human_id_fkey(name, surname))",
  );
  const matchedDogs = dogs.map(row => buildDirectoryDogEntry(row, {})).filter(dog =>
    matchesSearch(term, `${dog.name} ${dog.ownerFullName}`, dog.ownerPhone));
  const dogIds = matchedDogs.map(dog => dog.id);
  const today = londonDateStr(new Date());
  const reads = date ? [query().eq("booking_date", date).order("slot").limit(50)]
    : byId ? [query().eq("id", term)]
    : !term && recentIds.length ? [query().in("id", recentIds)]
    : dogIds.length ? [
        query().in("dog_id", dogIds).gte("booking_date", today).order("booking_date").order("slot").limit(6),
        query().in("dog_id", dogIds).lt("booking_date", today).order("booking_date", { ascending: false }).limit(6),
      ] : [];
  const pages = await Promise.all(reads.map(read => read.abortSignal(signal)));
  if (pages.some(page => page.error)) throw new Error("Booking search unavailable");
  return {
    dogs: matchedDogs,
    humans: customers.map(row => buildHumanMapEntry(row)),
    // These display-only records never enter an editable booking card.
    // The calendar deep link loads the current week and verifies the ID.
    bookings: pages.flatMap(page => page.data ?? []).map(row => {
      const person = row.dogs?.humans;
      const name = [person?.name, person?.surname].map(value => sanitiseFieldValue(value)).filter(Boolean).join(" ");
      // Supply only the selector's display fields. Joined names take
      // precedence over snapshots even outside the loaded calendar.
      const { dogName, owner } = resolveBookingDisplay({
        id: row.id,
        dogName: sanitiseFieldValue(row.dogs?.name) || row.dog_name_snapshot,
        owner: name || row.owner_name_snapshot,
      } as Booking, null, null);
      return { id: row.id, date: row.booking_date, slot: row.slot, dogName, owner };
    }),
  };
}

/** False in sample-data mode or before credentials exist. */
export function canSearchDirectory() {
  return Boolean(supabase);
}

/**
 * Customers and dogs matching a term, for the staff "add to waitlist" picker.
 *
 * The staff app only holds the humans and dogs it has paged in, so a picker
 * built from those maps misses most of the customer base. This asks the same
 * directory RPCs as the staff search bar: humans by name, surname, phone,
 * email or one of their dogs' names, and dogs with their owner's name joined.
 */
export async function readWaitlistCandidates(term: string, signal: AbortSignal) {
  if (!supabase) throw new Error("Search unavailable");
  const options = { search: directoryTerm(term), letter: null, offset: 0, limit: 20 };
  const [dogPage, humanPage] = await Promise.all([
    searchDogsDirectory(supabase, { ...options, sort: "name", size: null, alert: false, incomplete: false }).abortSignal(signal),
    searchHumansDirectory(supabase, { ...options, sort: "first", flagged: false, noDogs: false, noPhone: false, whatsapp: false, pending: false }).abortSignal(signal),
  ]);
  if (dogPage.error || humanPage.error) throw new Error("Directory search unavailable");
  return {
    dogs: (dogPage.data.rows as DirectoryDogRow[]).map(row => buildDirectoryDogEntry(row, {})),
    humans: (humanPage.data.rows as HumanRowLike[]).map(row => buildHumanMapEntry(row)),
  };
}
