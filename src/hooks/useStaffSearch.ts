import { useEffect, useState } from "react";
import { getHumanByIdOrName, resolveBookingDisplay } from "../engine/bookingRules";
import { bookingDate, matchesSearch, readStaffSearch } from "../supabase/repositories/staffSearchRepo";
import type { Booking } from "../types";
import type { StaffAppData } from "./useStaffAppData";

type Kind = "Dog" | "Customer" | "Booking";
type Recent = { kind: Kind; id: string };
type Result = Recent & { title: string; subtitle: string; booking?: Booking; remoteDate?: string };
type Remote = Awaited<ReturnType<typeof readStaffSearch>>;

export function useStaffRecents(dogId: string | null, humanId: string | null, bookingId?: string) {
  const [recent, setRecent] = useState<Recent[]>([]);
  function remember(kind: Kind, id?: string | null) {
    if (!id) return;
    setRecent(previous => [{ kind, id }, ...previous.filter(item => item.id !== id || item.kind !== kind)].slice(0, 8));
  }
  useEffect(() => remember("Dog", dogId), [dogId]);
  useEffect(() => remember("Customer", humanId), [humanId]);
  useEffect(() => remember("Booking", bookingId), [bookingId]);
  useEffect(() => {
    function viewed(event: Event) {
      const id = (event as CustomEvent).detail;
      if (typeof id === "string" || typeof id === "number") remember("Booking", String(id));
    }
    window.addEventListener("smarterdog:booking-viewed", viewed);
    return () => window.removeEventListener("smarterdog:booking-viewed", viewed);
  }, []);
  return recent;
}

export function useStaffSearch(data: StaffAppData, isOnline: boolean, term: string, recent: Recent[]) {
  const [remote, setRemote] = useState<{ term: string; results?: Remote }>();
  const recentIds = recent.filter(item => item.kind === "Booking").map(item => item.id).join(",");
  const needsSearch = isOnline && !!(term || recentIds);
  useEffect(() => {
    if (!needsSearch) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await readStaffSearch(term, recentIds ? recentIds.split(",") : [], controller.signal);
        if (!controller.signal.aborted) setRemote({ term, results });
      } catch {
        if (!controller.signal.aborted) setRemote({ term });
      }
    }, term ? 220 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, recentIds, needsSearch]);

  const current = needsSearch && remote?.term === term ? remote : undefined;
  const { dogs, humans, bookingsByDate } = data;
  const dateTerm = bookingDate(term);
  const results: Result[] = [];
  const seen = new Set<string>();
  function add(result: Result) {
    const key = result.kind + result.id;
    if (!seen.has(key)) results.push(result);
    seen.add(key);
  }
  for (const dog of [...(current?.results?.dogs ?? []), ...Object.values(dogs)]) {
    const owner = getHumanByIdOrName(humans, dog._humanId || dog.humanId);
    const name = "ownerFullName" in dog ? dog.ownerFullName : owner?.fullName;
    const phone = "ownerPhone" in dog ? dog.ownerPhone : owner?.phone;
    if (!matchesSearch(term, `${dog.name} ${name || ""}`, phone)) continue;
    add({ kind: "Dog", id: dog.id, title: dog.name, subtitle: [dog.breed, name].filter(Boolean).join(" · ") });
  }
  for (const person of [...(current?.results?.humans ?? []), ...Object.values(humans)]) {
    if (matchesSearch(term, person.fullName, person.phone)) {
      add({ kind: "Customer", id: person.id, title: person.fullName || "Unnamed customer", subtitle: person.phone });
    }
  }
  function bookingSubtitle(date: string, slot: string, owner: string) {
    const label = new Date(date + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    return [label, slot, owner].filter(Boolean).join(" · ");
  }
  function addBooking(booking: Booking, date: string) {
    const { dogName, owner, ownerPhone } = resolveBookingDisplay(booking, dogs, humans);
    if (!matchesSearch(term, `${dogName} ${owner} ${booking.id} ${date}`, ownerPhone) && date !== dateTerm) return;
    add({ kind: "Booking", id: String(booking.id), title: dogName, subtitle: bookingSubtitle(date, booking.slot, owner), booking });
  }
  for (const [date, list] of Object.entries(bookingsByDate)) {
    for (const booking of list) addBooking(booking, date);
  }
  for (const booking of current?.results?.bookings ?? []) {
    add({ kind: "Booking", id: booking.id, title: booking.dogName, remoteDate: booking.date,
      subtitle: bookingSubtitle(booking.date, booking.slot, booking.owner) });
  }

  // A phone number or customer name should open the customer before
  // offering their dogs. Exact dog names still lead a dog search.
  const directDog = results.some(item => item.kind === "Dog" && item.title.toLowerCase().includes(term.toLowerCase()));
  const order: Kind[] = directDog ? ["Dog", "Customer", "Booking"] : ["Customer", "Dog", "Booking"];
  const items = term
    ? order.flatMap(kind => results.filter(item => item.kind === kind).slice(0, dateTerm ? 50 : 12))
    : recent.flatMap(item => results.filter(result => item.kind === result.kind && item.id === result.id));
  return { items, busy: needsSearch && !current, failed: !!current && !current.results };
}
