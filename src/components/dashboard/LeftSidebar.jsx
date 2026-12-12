import { MiniCalendarCard } from "./MiniCalendarCard.jsx";
import { WeeklyRevenueCard } from "./WeeklyRevenueCard.jsx";

export function LeftSidebar({
  dates,
  currentDateObj,
  bookingsByDate,
  dogs,
  onSelectDate,
  bookingsLoading = false,
}) {
  return (
    <aside className="flex flex-col gap-4" aria-label="Calendar and revenue overview">
      <MiniCalendarCard
        currentDateObj={currentDateObj}
        onSelectDate={onSelectDate}
      />
      <WeeklyRevenueCard
        dates={dates}
        bookingsByDate={bookingsByDate}
        dogs={dogs}
        currentDateObj={currentDateObj}
        loading={bookingsLoading}
      />
    </aside>
  );
}
