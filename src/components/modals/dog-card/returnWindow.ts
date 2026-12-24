import { BOOKING_STATUS } from "../../../constants/index";

const DAY = 86_400_000;
const dateLabel = new Intl.DateTimeFormat("en-GB", {
  year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
});

// Three observed intervals are the minimum for showing an estimate.
// Use calendar days for the dates, rounded weeks only for the short label.
export function returnWindow(
  history: readonly { date: string; status: string }[],
  lastDate: string | undefined,
  today: string,
) {
  const dates = [...new Set(history
    .filter(row => row.status === BOOKING_STATUS.COMPLETED && row.date <= today)
    .map(row => Date.parse(row.date))
    .filter(Number.isFinite))].sort((a, b) => b - a);
  if (!lastDate || dates.length < 4 || dates[0] !== Date.parse(lastDate)) return null;
  const gaps = dates.slice(1).map((date, index) => dates[index] - date);
  const min = Math.min(...gaps);
  const max = Math.max(...gaps);
  const shortest = Math.round(min / (7 * DAY));
  const longest = Math.round(max / (7 * DAY));
  if (shortest < 1) return null;
  const frequency = shortest === longest
    ? `${shortest} week${shortest === 1 ? "" : "s"}`
    : `${shortest}–${longest} weeks`;
  const start = dates[0] + min;
  const end = dates[0] + max;
  return {
    frequency,
    overdue: Date.parse(today) > end + 7 * DAY,
    label: (start === end ? dateLabel.format(start) : dateLabel.formatRange(start, end)).replaceAll("Sept", "Sep"),
  };
}
