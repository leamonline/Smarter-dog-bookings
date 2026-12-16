import { SidebarGroup } from "./SidebarCard.jsx";

// Desktop columns scroll independently inside the height supplied by
// AppFrame. Below lg the page owns scrolling, including after a resize.
const COLUMN_FILL = "lg:h-full lg:min-h-0";

export function DashboardShell({ left, main, workflow }) {
  return (
    <div className="diary-columns grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)] gap-4 lg:gap-6 relative lg:h-full lg:min-h-0">
      {left && (
        <div className={`diary-sidebar hidden lg:block lg:order-1 ${COLUMN_FILL} lg:overflow-y-auto`}>
          <SidebarGroup>
            {left}
            {workflow && <div className="hidden xl:block mt-2">{workflow}</div>}
          </SidebarGroup>
        </div>
      )}
      <div className={`order-1 lg:order-2 min-w-0 ${COLUMN_FILL} lg:overflow-hidden lg:flex lg:flex-col`}>
        {main}
      </div>
    </div>
  );
}
