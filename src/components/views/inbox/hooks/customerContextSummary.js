// ============================================================
// src/components/views/inbox/hooks/customerContextSummary.js
//
// Pure helpers for the customer-context panel. No React, no
// Supabase — just shapes in, strings out. Exported separately so
// the unit tests don't need to mock the hook.
// ============================================================

// One-line summary used as the panel's at-a-glance line. Returns
// "" when there isn't enough data to say anything useful — the
// caller hides the line entirely in that case. Dates are left to the
// groom list just below it, so nothing is said twice.
//
// Only active dogs are counted, matching the dog cards: an archived dog
// (passed away, moved on) must not be described as still on the books.
//
// Examples:
//   "Returning client — 2 dogs."
//   "First-time visitor — Rex on file, no past grooms yet."
//   "Returning client — no active dogs." (every dog archived)
//   "" (when human is missing or we know nothing)
export function buildCustomerSummary({ human, dogs, hasPastGroom }) {
  if (!human) return "";

  const allDogs = Array.isArray(dogs) ? dogs : [];
  const activeDogs = allDogs.filter((dog) => !dog.archivedAt);
  const onlyArchived = activeDogs.length === 0 && allDogs.length > 0;
  const dogPhrase =
    activeDogs.length === 0
      ? null
      : activeDogs.length === 1
        ? `${activeDogs[0].name || "1 dog"}`
        : `${activeDogs.length} dogs`;

  if (onlyArchived) {
    return hasPastGroom ? "Returning client — no active dogs." : "No active dogs on file.";
  }

  if (hasPastGroom) {
    return dogPhrase ? `Returning client — ${dogPhrase}.` : "Returning client.";
  }

  if (dogPhrase) {
    return `First-time visitor — ${dogPhrase} on file, no past grooms yet.`;
  }

  return `On file with no dogs yet.`;
}

// "Tue 6 May" or similar UK-friendly long format. Falls back to
// the raw string if it doesn't parse — better than dropping data.
export function formatBookingDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Re-exported so existing imports from this module keep working — the
// canonical phone-link helpers live in `src/utils/phone.js` next to
// the rest of the phone utilities.
export { telLinkOrNull as telLink, waMeLink } from "../../../../utils/phone.js";
