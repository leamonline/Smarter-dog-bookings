import { SidebarCard } from "./SidebarCard.jsx";
import { CalendarDays, PoundSterling } from "lucide-react";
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
    <aside className="flex flex-col gap-2" aria-label="Calendar and revenue overview">
      <SidebarCard title="Calendar" icon={CalendarDays}>
        <MiniCalendarCard bare
          currentDateObj={currentDateObj}
          onSelectDate={onSelectDate}
        />
      </SidebarCard>
      <SidebarCard title="Revenue" icon={PoundSterling}>
        <WeeklyRevenueCard
          dates={dates}
          bookingsByDate={bookingsByDate}
          dogs={dogs}
          currentDateObj={currentDateObj}
          loading={bookingsLoading}
        />
      </SidebarCard>
    </aside>
  );
}
