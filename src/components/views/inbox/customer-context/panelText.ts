/**
 * Small text rules for the inbox panel: the line under the customer's name
 * and the address, written in normal case.
 */
import { titleCase } from "../../../../utils/text";

export interface PanelDog {
  name?: string | null;
  breed?: string | null;
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** "Ruby · Lhasa Apso" for one dog; "Ruby and Max" for several; "" for none. */
export function panelSubtitle(dogs: readonly PanelDog[] | null | undefined): string {
  const list = (dogs ?? []).filter((dog) => dog?.name);
  if (list.length === 0) return "";
  if (list.length === 1) {
    const [dog] = list;
    return [titleCase(String(dog.name)), dog.breed ? titleCase(dog.breed) : ""].filter(Boolean).join(" · ");
  }
  return joinNames(list.map((dog) => titleCase(String(dog.name))));
}

// UK postcode, outward and inward parts, with or without the space.
const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i;
// Joining words inside place names: Ashton-under-Lyne, Stratford-upon-Avon.
const JOINERS = new Set(["under", "upon", "on", "le", "in", "the", "by", "de", "en"]);

function wordCase(word: string): string {
  return word
    .split("-")
    .map((part, index) => {
      const lower = part.toLowerCase();
      if (index > 0 && JOINERS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("-");
}

/**
 * Normal case for an address typed in capitals or all lower case:
 * "12 EXAMPLE STREET, MOSSLEY, OL5 0XX" → "12 Example Street, Mossley, OL5 0XX".
 * An address already in mixed case is left as typed, since the customer or
 * staff may have spelt something deliberately (McAllister Court).
 */
export function formatAddress(address: string | null | undefined): string {
  const text = String(address ?? "").trim();
  if (!text) return "";
  const letters = text.replace(/[^A-Za-z]/g, "");
  const mixed = letters !== letters.toUpperCase() && letters !== letters.toLowerCase();
  if (mixed) return text;
  return text
    .split(",")
    .map((segment) => {
      const part = segment.trim();
      if (POSTCODE.test(part)) return part.toUpperCase();
      return part.split(/\s+/).map(wordCase).join(" ");
    })
    .filter(Boolean)
    .join(", ");
}
