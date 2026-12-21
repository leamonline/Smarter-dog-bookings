// Preview fixture only. A deterministic mix of closed, full and below-cap days.
export const previewCalendar: typeof fetch = async () => {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  return Response.json(Array.from({ length: 28 }, (_, offset) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + offset);
    return {
      setting_date: date.toISOString().slice(0, 10),
      is_open: [1, 2, 3].includes(date.getUTCDay()),
      is_fully_booked: date.getUTCDay() === 2,
    };
  }));
};
