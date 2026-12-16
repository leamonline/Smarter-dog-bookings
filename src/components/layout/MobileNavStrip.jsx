import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ClipboardList, Ellipsis, ExternalLink, LogOut, Menu, PawPrint, Plus, UserPlus } from "lucide-react";
import { Button } from "../ui";
import { useWhatsAppUnread } from "../../supabase/hooks/useWhatsAppUnread";
import { usePendingSignupsCount } from "../../supabase/hooks/usePendingSignupsCount";
import { MOBILE_NAV, MOBILE_MORE, PRIMARY_NAV, SETTINGS_ITEM, navLabelFor, navTargetFor, sectionKeyFor } from "./navConfig.jsx";

const tab = "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-tile text-micro leading-none tracking-tight";
const active = "bg-sd-sky-tint text-brand-cyan font-bold";
const idle = "text-slate-600 hover:bg-slate-100 hover:text-brand-ink font-semibold";
const row = "flex min-h-11 w-full items-center gap-2.5 rounded-tile px-3 text-left text-sm font-semibold text-brand-ink hover:bg-slate-100";

function Badge({ count, approvals = false }) {
  if (!(count > 0)) return null;
  return (
    <span
      aria-hidden="true"
      className={`absolute -top-1 -right-3 min-w-4 rounded-full px-1 text-micro font-bold leading-4 ${approvals ? "bg-brand-yellow text-brand-ink" : "bg-brand-coral-dark text-white"}`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

// A disclosure with ordinary links and buttons, so Tab follows document order.
// The compact Inbox has no footer and exposes all the routes from its header.
export function MobileMenu({
  compactInbox = false, currentDateStr, unread, pendingSignups,
  onNewBooking, onNewClient, isOnline, user, onSignOut,
}) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  const { pathname } = useLocation();
  const inMore = !MOBILE_NAV.some(({ key }) => key === sectionKeyFor(pathname));

  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => {
      if (!container.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const items = compactInbox ? PRIMARY_NAV : MOBILE_MORE;
  const Icon = compactInbox ? Menu : Ellipsis;
  return (
    <div ref={container} className={compactInbox ? "staff-focused-nav relative hidden shrink-0" : "relative grid"}>
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-label={compactInbox ? "Menu" : "More"}
        aria-description={pendingSignups > 0 ? `${pendingSignups} customer sign-${pendingSignups === 1 ? "up" : "ups"} waiting for approval` : undefined}
        aria-current={!compactInbox && inMore ? "true" : undefined}
        onClick={() => setOpen(!open)}
        className={`${tab} ${compactInbox ? "size-11" : ""} ${open || (!compactInbox && inMore) ? active : idle}`}
      >
        <span className="relative">
          <Icon size={20} aria-hidden="true" />
          {compactInbox && pendingSignups > 0 ? (
            <span aria-hidden="true" className="absolute -right-1 -top-1 size-2.5 rounded-full bg-brand-yellow ring-2 ring-white" />
          ) : (
            <Badge count={pendingSignups} approvals />
          )}
        </span>
        {!compactInbox && "More"}
      </button>
      {open && (
        <div
          className={`absolute right-0 z-50 w-56 overflow-y-auto rounded-tile border border-slate-200 bg-white p-1 shadow-elevated ${compactInbox ? "top-12" : "bottom-full mb-1"}`}
          style={{ maxHeight: "calc(100dvh - 6rem - env(safe-area-inset-bottom, 0px))" }}
          onClick={() => setOpen(false)}
        >
          <nav aria-label={compactInbox ? "Primary" : "More"}>
            {[...items, { to: "/needs-attention", label: "Needs Attention", icon: <ClipboardList size={20} /> }, SETTINGS_ITEM].map((item) => (
              <NavLink
                key={item.to}
                to={navTargetFor(item, currentDateStr)}
                end={item.to === "/"}
                aria-label={navLabelFor(item, unread, pendingSignups)}
                className={({ isActive }) => `${row} ${isActive ? active : ""}`}
              >
                <span aria-hidden="true" className="relative">
                  {item.icon}
                  {item.key === "humans" && <Badge count={pendingSignups} approvals />}
                  {item.key === "inbox" && <Badge count={unread} />}
                </span>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <hr className="my-1 border-slate-200" />
          {compactInbox && onNewBooking && (
            <Button variant="quiet" onClick={() => onNewBooking()} className="min-h-11 w-full justify-start! px-3!">
              <Plus size={20} aria-hidden="true" /> New booking
            </Button>
          )}
          {onNewClient && (
            <Button variant="quiet" onClick={() => onNewClient()} className="min-h-11 w-full justify-start! px-3!">
              <UserPlus size={20} aria-hidden="true" /> New customer
            </Button>
          )}
          <a href="/book" target="_blank" rel="noopener noreferrer" className={row}>
            <PawPrint size={20} aria-hidden="true" /> Customer Portal
            <ExternalLink size={14} aria-hidden="true" />
          </a>
          {isOnline && user && (
            <Button variant="quiet" onClick={() => onSignOut()} className="min-h-11 w-full justify-start! px-3!">
              <LogOut size={20} aria-hidden="true" /> Log out
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function MobileTab({ item, currentDateStr, unread }) {
  return (
    <NavLink
      to={navTargetFor(item, currentDateStr)}
      end={item.to === "/"}
      aria-label={navLabelFor(item, unread)}
      className={({ isActive }) => `${tab} ${isActive ? active : idle}`}
    >
      <span className="relative" aria-hidden="true">
        {item.icon}
        {item.key === "inbox" && <Badge count={unread} />}
      </span>
      {item.label}
    </NavLink>
  );
}

export function MobileNavStrip({ currentDateStr, onNewBooking, ...menuProps }) {
  const { unread } = useWhatsAppUnread();
  const { count: pendingSignups } = usePendingSignupsCount();
  const [today, bookings, inbox] = MOBILE_NAV;

  return (
    <nav
      className="staff-mobile-nav grid shrink-0 grid-cols-5 gap-1 border-t border-slate-200 bg-white px-1.5 pt-1.5 short:pt-1 lg:hidden max-md:keyboard:hidden"
      style={{ paddingBottom: "calc(0.375rem + env(safe-area-inset-bottom, 0px))" }}
      aria-label="Primary"
    >
      <MobileTab item={today} currentDateStr={currentDateStr} />
      <MobileTab item={bookings} />
      <button type="button" aria-label="New booking" onClick={() => onNewBooking()} className={`${tab} bg-ink font-bold text-white hover:bg-ink-soft`}>
        <Plus size={20} strokeWidth={2.5} aria-hidden="true" /> New
      </button>
      <MobileTab item={inbox} unread={unread} />
      <MobileMenu currentDateStr={currentDateStr} unread={unread} pendingSignups={pendingSignups} {...menuProps} />
    </nav>
  );
}
