/**
 * What the panel's Appointment tab offers under the summary.
 *
 * With an appointment already booked, finding times is "another appointment"
 * and sits as a row beside Book appointments. With nothing booked, finding
 * times is the thing staff most likely came for, so it becomes the tab's one
 * primary button and only Book appointments stays as a row.
 */
export type AppointmentEntryAction = "offer" | "book";

export interface AppointmentEntryLayout {
  /** Show "Available appointments" as the full-width primary button. */
  primaryOffer: boolean;
  /** Label above the rows, or null when there is nothing booked to be "another" to. */
  rowsLabel: string | null;
  /** Rows, in order. */
  rows: AppointmentEntryAction[];
}

export function appointmentEntryLayout({
  hasUpcoming,
  canBook,
}: {
  hasUpcoming: boolean;
  canBook: boolean;
}): AppointmentEntryLayout {
  const rows: AppointmentEntryAction[] = [];
  if (hasUpcoming) rows.push("offer");
  if (canBook) rows.push("book");
  return {
    primaryOffer: !hasUpcoming,
    rowsLabel: hasUpcoming && rows.length > 0 ? "Another appointment" : null,
    rows,
  };
}
