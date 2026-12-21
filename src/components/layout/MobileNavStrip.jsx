import { NavLink } from "react-router-dom";
import { useAwaitingReply } from "../../supabase/hooks/useAwaitingReply";
import { usePendingSignupsCount } from "../../supabase/hooks/usePendingSignupsCount";
import { navLabelFor, navTargetFor, PRIMARY_NAV } from "./navConfig.jsx";

export function PrimaryNavigation({ currentDateStr, mobile = false }) {
  const { count: awaiting } = useAwaitingReply();
  const { count: pending } = usePendingSignupsCount();
  return (
    <nav aria-label="Primary" className={mobile ? "staff-mobile-nav" : "staff-header-nav"}>
      {PRIMARY_NAV.map(item => {
        const count = item.key === "humans" ? pending : item.key === "inbox" ? awaiting : 0;
        return (
          <NavLink key={item.key} to={navTargetFor(item, currentDateStr)} end={item.to === "/"}
            aria-label={navLabelFor(item, awaiting, pending)}
            className={({ isActive }) => isActive
              ? "bg-sd-sky-tint text-brand-cyan font-bold"
              : "text-slate-600 hover:bg-slate-100 font-semibold"}>
            <span className="staff-nav-icon" aria-hidden="true">{item.icon}</span>
            {item.label}{" "}
            {count > 0 && (
              <span aria-hidden="true" data-capped={count > 99 ? "" : undefined} className={`staff-count ${item.key === "humans" ? "bg-brand-yellow text-brand-ink" : "bg-brand-coral-deep text-white"}`}>
                {count > 99 ? "99+" : count}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function MobileNavStrip({ currentDateStr }) {
  return <PrimaryNavigation mobile currentDateStr={currentDateStr} />;
}
