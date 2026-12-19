// Who the staff "add to waitlist" picker offers for a search term.
//
// Two sources are merged: the humans and dogs the app already holds (the only
// source in sample-data mode), and the directory search results, which reach
// customers the app has not paged in. A customer matches on their name, phone
// or any of their dogs' names, so "Rex" finds Rex's owner.
import { useEffect, useState } from "react";
import { canSearchDirectory, matchesSearch, readWaitlistCandidates } from "../supabase/repositories/staffSearchRepo";

export interface CandidateHuman {
  id: string;
  name?: string | null;
  surname?: string | null;
  fullName?: string | null;
  phone?: string | null;
}

export interface CandidateDog {
  id: string;
  name: string;
  _humanId?: string | null;
  ownerFullName?: string;
  ownerPhone?: string;
}

export interface WaitlistCandidate {
  id: string;
  fullName: string;
  phone: string;
  dogNames: string[];
}

const LIMIT = 12;

function fullNameOf(human: CandidateHuman) {
  return (human.fullName || [human.name, human.surname].filter(Boolean).join(" ")).trim();
}

/** Pure: merge local and remote people and dogs into one ranked candidate list. */
export function buildWaitlistCandidates(
  term: string,
  sources: { humans: CandidateHuman[]; dogs: CandidateDog[] }[],
): WaitlistCandidate[] {
  const trimmed = term.trim();
  if (!trimmed) return [];
  const people = new Map<string, WaitlistCandidate>();
  const dogNamesByOwner = new Map<string, Set<string>>();

  for (const { humans, dogs } of sources) {
    for (const human of humans) {
      if (!human?.id || people.has(human.id)) continue;
      people.set(human.id, { id: human.id, fullName: fullNameOf(human), phone: human.phone || "", dogNames: [] });
    }
    for (const dog of dogs) {
      const ownerId = dog?._humanId;
      if (!ownerId || !dog.name) continue;
      if (!dogNamesByOwner.has(ownerId)) dogNamesByOwner.set(ownerId, new Set());
      dogNamesByOwner.get(ownerId)!.add(dog.name);
      // A dog found by the directory search names an owner the app may not hold.
      if (!people.has(ownerId) && dog.ownerFullName !== undefined) {
        people.set(ownerId, { id: ownerId, fullName: dog.ownerFullName || "", phone: dog.ownerPhone || "", dogNames: [] });
      }
    }
  }

  const results: WaitlistCandidate[] = [];
  for (const person of people.values()) {
    const dogNames = [...(dogNamesByOwner.get(person.id) ?? [])].sort((a, b) => a.localeCompare(b));
    if (!matchesSearch(trimmed, `${person.fullName} ${dogNames.join(" ")}`, person.phone)) continue;
    results.push({ ...person, dogNames });
  }
  const lower = trimmed.toLowerCase();
  // People whose own name starts with the term first, then alphabetical.
  return results
    .sort((a, b) =>
      Number(!a.fullName.toLowerCase().startsWith(lower)) - Number(!b.fullName.toLowerCase().startsWith(lower)) ||
      a.fullName.localeCompare(b.fullName))
    .slice(0, LIMIT);
}

type Remote = Awaited<ReturnType<typeof readWaitlistCandidates>>;

/**
 * Debounced picker search. Offline (sample data, tests) only the local maps
 * are searched; online the directory search is added once it lands.
 */
export function useWaitlistCandidates(
  term: string,
  local: { humans: CandidateHuman[]; dogs: CandidateDog[] },
) {
  const trimmed = term.trim();
  const online = canSearchDirectory();
  const [remote, setRemote] = useState<{ term: string; results?: Remote }>();

  useEffect(() => {
    if (!online || trimmed.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await readWaitlistCandidates(trimmed, controller.signal);
        if (!controller.signal.aborted) setRemote({ term: trimmed, results });
      } catch {
        if (!controller.signal.aborted) setRemote({ term: trimmed });
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [online, trimmed]);

  const current = online && remote?.term === trimmed ? remote : undefined;
  const candidates = buildWaitlistCandidates(trimmed, [
    local,
    ...(current?.results ? [current.results] : []),
  ]);
  return {
    candidates,
    searching: online && trimmed.length >= 2 && !current,
    failed: !!current && !current.results,
  };
}
