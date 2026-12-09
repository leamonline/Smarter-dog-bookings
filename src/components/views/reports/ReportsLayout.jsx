import { useRef } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { londonDateStr } from "../../../engine/today";
import { ReportsBacklog } from "./ReportsBacklog.jsx";
import { useRetentionData } from "../../../hooks/useRetentionData";
import { PageHeader } from "../../ui/index.js";

const REPORT_SECTIONS = [
  { to: "/reports/cash-up", label: "Cash-up" },
  { to: "/reports/insights", label: "Insights" },
];

export function ReportsLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const retention = useRetentionData();
  const reportRef = useRef(null);

  const openReport = (pathname) => {
    navigate({ pathname, search: location.search });
    reportRef.current?.focus({ preventScroll: true });
    reportRef.current?.scrollIntoView?.({ block: "start" });
  };

  return (
    <div className="flex flex-col">
      <PageHeader title="Reports">
        <nav aria-label="Report sections" className="grid w-full grid-cols-2 gap-3">
          {REPORT_SECTIONS.map((section) => (
            <NavLink
              key={section.to}
              to={{ pathname: section.to, search: location.search }}
              className={({ isActive }) => isActive
                ? "inline-flex h-14 items-center justify-center rounded-control bg-brand-ink px-5 text-base font-extrabold text-white shadow-sm no-underline"
                : "inline-flex h-14 items-center justify-center rounded-control border border-slate-200 bg-slate-100 px-5 text-base font-bold text-brand-ink no-underline transition-colors hover:border-brand-ink/30 hover:bg-brand-ink/5"}
            >
              {section.label}
            </NavLink>
          ))}
        </nav>
      </PageHeader>
      <section ref={reportRef} tabIndex={-1} aria-label="Report content" className="outline-none">
        <Outlet context={retention} />
      </section>
      <ReportsBacklog todayStr={londonDateStr(new Date())} retention={retention} onOpenReports={openReport} />
    </div>
  );
}
