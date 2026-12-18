// Sample-mode waitlist (previews and `npm run dev`), so the diary badge, the
// Today strip and the cancellation prompt can be seen without a database.
// Dated on the next three open days (Mon–Wed) from today, so it never goes
// stale. Owners are sample customers; nothing here can reach anyone.

// The salon's default open days (Mon–Wed), as ALL_DAYS in constants/salon.ts.
const isDefaultOpen = (d: Date) => d.getDay() >= 1 && d.getDay() <= 3;

const PEOPLE = [
  { day: 0, human: { id: "h11", name: "Helen", surname: "Wright", phone: "07700 900121" }, preference: "Morning", dogId: "d11" },
  { day: 0, human: { id: "h9", name: "Amy", surname: "Clarke", phone: "07700 900119" }, preference: "Any time", dogId: "d9" },
  { day: 1, human: { id: "h10", name: "Rik", surname: "Patel", phone: "07700 900120" }, preference: "Afternoon", dogId: "d10" },
  { day: 1, human: { id: "h5", name: "Lisa", surname: "Brown", phone: "07700 900115" }, preference: "Morning", dogId: "d5" },
  { day: 2, human: { id: "h4", name: "Tom", surname: "Baker", phone: "07700 900114" }, preference: "Any time", dogId: "d4" },
];

function localDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** The next `count` default-open days, starting with today if it is one. */
function nextOpenDays(from: Date, count: number): string[] {
  const days: string[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
  for (let i = 0; days.length < count && i < 21; i += 1) {
    if (isDefaultOpen(d)) days.push(localDateStr(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

export function sampleWaitlistEntries(today: Date = new Date()) {
  const days = nextOpenDays(today, 3);
  return PEOPLE.filter((p) => days[p.day]).map((p, i) => ({
    id: `sample-waitlist-${i + 1}`,
    target_date: days[p.day],
    human_id: p.human.id,
    preference: p.preference,
    requested_services: { [p.dogId]: "full-groom" },
    offered_until: null,
    offer_delivery: null,
    offered_slots: null,
    joined_capacity: null,
    created_at: `${days[p.day]}T08:0${i}:00.000Z`,
    humans: p.human,
  }));
}
