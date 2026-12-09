import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Menu, UserPlus, Settings as SettingsIcon, LogOut, ExternalLink, ClipboardList } from "lucide-react";
import { useWhatsAppUnread } from "../../supabase/hooks/useWhatsAppUnread";
import { usePendingSignupsCount } from "../../supabase/hooks/usePendingSignupsCount";
import { navLabelFor, navTargetFor, MOBILE_NAV, PRIMARY_NAV } from "./navConfig.jsx";
import { Button, BrandStripe } from "../ui";

// The plus in front of "New booking": drawn once, used by the desktop and mobile buttons.
function PlusGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

// Two-letter initials for the account avatar — prefers a display name,
// falls back to the email local-part. Empty string → generic glyph.
function initialsFromUser(user) {
  const name = user?.user_metadata?.full_name || user?.name;
  const src = name || (user?.email || "").split("@")[0];
  const parts = (src || "").split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// The wordmark as ink on the light bar — the lockup master is black on
// transparent, so a CSS mask recolours it to match the chrome exactly (same
// technique as DogSilhouette). The master's viewBox is 1088.2x231.2, i.e.
// **4.706:1**, not the 4:1 the old raster was; width must follow or `contain`
// letterboxes the mark inside its box and it renders smaller than the layout
// reserves. Keep width = 4.706 x height when changing these sizes.
function BrandWordmark({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`block bg-brand-ink ${className}`}
      style={{
        WebkitMaskImage: "url(/app/logos/smarter-dog-lockup-black.svg)",
        maskImage: "url(/app/logos/smarter-dog-lockup-black.svg)",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskPosition: "left center",
        maskPosition: "left center",
      }}
    />
  );
}

const PawIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="shrink-0 text-brand-teal" aria-hidden="true">
    <ellipse cx="8" cy="7" rx="2.5" ry="3" /><ellipse cx="16" cy="7" rx="2.5" ry="3" /><ellipse cx="4.5" cy="13" rx="2" ry="2.5" /><ellipse cx="19.5" cy="13" rx="2" ry="2.5" /><ellipse cx="12" cy="17" rx="5" ry="4" />
  </svg>
);

function SamplePreviewLabel() {
  return (
    <span className="shrink-0 rounded px-1.5 text-xs font-semibold bg-feedback-warning-tint text-feedback-warning-ink">
      Demo<span className="sr-only"> data only. The salon database is not connected.</span>
    </span>
  );
}

export function AppToolbar({ onSignOut, isOnline, user, onNewBooking, onNewClient, onOpenOverview, currentDateStr, showSamplePreviewLabel = false }) {
  // openMenu is null | "tools" | "account" | "mobile" — only one dropdown
  // is open at a time, and outside-click clears whichever one is showing.
  const [openMenu, setOpenMenu] = useState(null);
  const toolsMenuRef = useRef(null);
  const accountMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const mobileTriggerRef = useRef(null);
  const navigate = useNavigate();
  const { unread: waUnread } = useWhatsAppUnread();
  const waBadge = waUnread > 0 ? (waUnread > 99 ? "99+" : String(waUnread)) : null;
  const { count: pendingSignups } = usePendingSignupsCount();
  const humansBadge =
    pendingSignups > 0 ? (pendingSignups > 99 ? "99+" : String(pendingSignups)) : null;
  const initials = initialsFromUser(user);

  useEffect(() => {
    if (!openMenu) return;
    const handleClick = (e) => {
      const inside =
        toolsMenuRef.current?.contains(e.target) ||
        accountMenuRef.current?.contains(e.target) ||
        mobileMenuRef.current?.contains(e.target);
      if (!inside) setOpenMenu(null);
    };
    const handleEscape = (event) => {
      if (event.key !== "Escape" || openMenu !== "mobile") return;
      setOpenMenu(null);
      mobileTriggerRef.current?.focus();
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [openMenu]);

  return (
    <>
      {/* ── Desktop header (lg+) ──
          Quiet chrome: white surface, hairline rule, ink typography. The
          nav frames the work rather than competing with it — the only
          saturated colour up here is signal (badges, the one CTA). */}
      {/* The flyer stripe across the top of every staff screen (flyer visual language, decision 4). */}
      <div className="staff-stripe hidden lg:block">
        <BrandStripe />
      </div>
      <div className="hidden lg:flex items-center gap-2 -mx-[var(--app-gutter)] px-[var(--app-gutter)] py-2 bg-white text-slate-700 border-b border-slate-200">
        <NavLink to="/" className="shrink-0 no-underline" aria-label="Smarter Dog home">
          <BrandWordmark className="h-7 w-[132px]" />
        </NavLink>
        {showSamplePreviewLabel && <SamplePreviewLabel />}

        {/* Primary nav — sits inline next to the logo to keep the right
            side clear for the New booking CTA. One uniform active state;
            the icon + label pair does the wayfinding. */}
        <nav className="flex items-center gap-0.5 ml-1 xl:ml-2" aria-label="Primary">
          {PRIMARY_NAV.map((item) => {
            const ariaLabel = navLabelFor(item, waUnread, pendingSignups);
            return (
              <NavLink
                key={item.to}
                to={navTargetFor(item, currentDateStr)}
                end={item.to === "/"}
                aria-label={ariaLabel}
                className={({ isActive }) =>
                  `group relative inline-flex shrink-0 items-center gap-1 h-10 px-0.5 xl:px-2.5 rounded-tile no-underline transition-all duration-150 ${
                    isActive
                      ? "bg-sd-sky-tint text-brand-cyan font-bold"
                      : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-brand-ink font-semibold"
                  }`
                }
                title={item.label}
              >
                <span className="transition-transform duration-150 group-hover:scale-110 shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="whitespace-nowrap text-body leading-none tracking-tight xl:text-sm">{item.label}</span>{" "}
                {item.to === "/inbox" && waBadge && (
                  <span
                    className="ml-0.5 min-w-[20px] h-[18px] px-1 rounded-full bg-brand-coral-dark text-white text-micro font-black flex items-center justify-center leading-none shadow-[0_1px_3px_rgba(0,0,0,0.2)]"
                    aria-hidden="true"
                  >
                    {waBadge}
                  </span>
                )}
                {item.to === "/humans" && humansBadge && (
                  <span
                    className="ml-0.5 min-w-[20px] h-[18px] px-1 rounded-full bg-brand-yellow text-brand-ink text-micro font-black flex items-center justify-center leading-none shadow-[0_1px_3px_rgba(0,0,0,0.2)]"
                    aria-hidden="true"
                  >
                    {humansBadge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex-1" />

        {/* Primary CTA — New booking. The one filled control in the bar:
            solid purple, no glow, so the board below keeps gold for "the
            next thing to do". */}
        {onNewBooking && (
          <Button
            variant="strong"
            onClick={onNewBooking}
            className="h-10 shrink-0"
            aria-label="New booking (press N)"
            iconLeft={<PlusGlyph />}
          >
            <span className="xl:hidden">New</span>
            <span className="hidden xl:inline">New booking</span>
          </Button>
        )}

        {/* Secondary CTA — set up a brand-new customer + dog(s) + first
            booking in one guided wizard. Quieter than New booking. */}
        {onNewClient && (
          <Button
            variant="ghost"
            onClick={onNewClient}
            className="h-10 shrink-0 px-3.5"
            aria-label="New customer"
            iconLeft={<UserPlus size={16} strokeWidth={2.4} aria-hidden="true" />}
          >
            <span className="hidden xl:inline">Customer</span>
          </Button>
        )}

        {/* Tools & settings — quieter menu holding Settings + the
            keyboard-shortcuts reference. */}
        <div ref={toolsMenuRef} className="relative">
          <button
            onClick={() => setOpenMenu((m) => (m === "tools" ? null : "tools"))}
            aria-label="Tools and settings"
            aria-expanded={openMenu === "tools"}
            aria-haspopup="menu"
            title="Tools and settings"
            className={`tap-target w-10 h-10 rounded-tile flex items-center justify-center cursor-pointer transition-colors ${
              openMenu === "tools"
                ? "bg-slate-100 text-brand-ink"
                : "text-slate-500 hover:bg-slate-100 hover:text-brand-ink"
            }`}
          >
            <Menu size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>

          {openMenu === "tools" && (
            <div
              role="menu"
              aria-label="Tools and settings"
              className="absolute top-11 right-0 z-50 bg-white border border-slate-200 rounded-tile shadow-elevated min-w-[230px] overflow-hidden animate-[fadeIn_0.12s_ease-out]"
            >
              <button
                onClick={() => { navigate("/needs-attention"); setOpenMenu(null); }}
                className="flex items-center gap-2.5 w-full px-4 py-3 border-none cursor-pointer text-sm font-semibold text-brand-ink bg-transparent hover:bg-slate-50 transition-colors text-left font-[inherit]"
              >
                <ClipboardList size={16} strokeWidth={2.2} className="shrink-0 text-slate-500" aria-hidden="true" />
                Needs Attention
              </button>
              <button
                onClick={() => { navigate("/settings"); setOpenMenu(null); }}
                className="flex items-center gap-2.5 w-full px-4 py-3 border-none cursor-pointer text-sm font-semibold text-brand-ink bg-transparent hover:bg-slate-50 transition-colors text-left font-[inherit]"
              >
                <SettingsIcon size={16} strokeWidth={2.2} className="shrink-0 text-slate-500" aria-hidden="true" />
                Settings
              </button>
              <div className="h-px bg-slate-200 mx-3" />
              <div className="px-4 py-3">
                <div className="text-label text-ink-muted mb-2">Handy shortcuts</div>
                <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs text-slate-600">
                  <kbd className="bg-slate-100 rounded px-1.5 py-0.5 font-mono text-caption font-semibold text-slate-700">N</kbd><span>New booking</span>
                  <kbd className="bg-slate-100 rounded px-1.5 py-0.5 font-mono text-caption font-semibold text-slate-700">T</kbd><span>Jump to today</span>
                  <kbd className="bg-slate-100 rounded px-1.5 py-0.5 font-mono text-caption font-semibold text-slate-700">&larr; &rarr;</kbd><span>Move between weeks</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Account — the user's identity, the customer portal and signing
            out. Avatar shows their initials. */}
        <div ref={accountMenuRef} className="relative">
          <button
            onClick={() => setOpenMenu((m) => (m === "account" ? null : "account"))}
            aria-label="Account menu"
            aria-expanded={openMenu === "account"}
            aria-haspopup="menu"
            title="Account"
            className={`tap-target w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-colors font-display text-sm font-extrabold ${
              openMenu === "account"
                ? "bg-brand-ink text-white"
                : "bg-brand-ink/10 text-brand-ink hover:bg-brand-ink/15"
            }`}
          >
            {initials || (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
              </svg>
            )}
          </button>

          {openMenu === "account" && (
            <div role="menu" className="absolute top-11 right-0 z-50 bg-white border border-slate-200 rounded-tile shadow-elevated min-w-[220px] overflow-hidden animate-[fadeIn_0.12s_ease-out]">
              <a
                href="/book"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 w-full px-4 py-3 no-underline text-sm font-semibold text-brand-ink hover:bg-slate-50 transition-colors"
              >
                {PawIcon}
                Customer Portal
                <ExternalLink size={14} strokeWidth={2} className="ml-auto text-slate-400" aria-hidden="true" />
              </a>

              {isOnline && user && (
                <>
                  <div className="h-px bg-slate-200 mx-3" />
                  <button
                    onClick={() => { onSignOut(); setOpenMenu(null); }}
                    className="flex items-center gap-2.5 w-full px-4 py-3 border-none cursor-pointer text-sm font-semibold text-brand-coral bg-transparent hover:bg-brand-coral-light transition-colors text-left font-[inherit]"
                  >
                    <LogOut size={16} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                    Log out
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Mobile/tablet top bar (below lg) — logo, New booking, menu ──
          Light like the desktop bar; the nav strip directly below carries
          the hairline rule, so together they read as one quiet header.
          Both step aside on phones while the on-screen keyboard is up
          (see useKeyboardOpen) so the field being typed into keeps its
          room. */}
      <div className="staff-mobile-toolbar relative lg:hidden max-md:keyboard:hidden -mx-[var(--app-gutter)] px-3 sm:px-5 pb-2 short:pb-1 pt-[calc(env(safe-area-inset-top)+0.5rem)] short:pt-[calc(env(safe-area-inset-top)+0.25rem)] flex items-center gap-2 bg-white text-slate-700">
        {/* Phones: a 4px flyer stripe drawn inside the bar's own bottom padding,
            so it adds no height. Phone layouts (the day stack's toast against
            Check out, #1001) depend on every pixel up here. */}
        <BrandStripe className="staff-stripe-phone" />
        <NavLink to="/" className="staff-mobile-logo shrink-0 no-underline" aria-label="Smarter Dog home">
          <BrandWordmark className="h-6 w-[113px]" />
        </NavLink>
        {showSamplePreviewLabel && <SamplePreviewLabel />}
        <div className="flex-1" />
        <div id="staff-compact-inbox-action" className="staff-compact-inbox-action hidden shrink-0" />
        {/* The one persistent booking entry point on mobile — every screen,
            same spot. New client lives in the menu sheet below. */}
        {onNewBooking && (
          <Button
            variant="strong"
            onClick={onNewBooking}
            aria-label="New booking"
            className="staff-mobile-new-booking h-11 shrink-0 px-3.5"
            iconLeft={<PlusGlyph />}
          >
            {/* On the very narrowest phones the label would push the bar past
                the viewport edge — the aria-label keeps the name for AT. */}
            <span className={showSamplePreviewLabel ? "max-[399px]:hidden" : "max-[359px]:hidden"}>New booking</span>
          </Button>
        )}
        <div ref={mobileMenuRef} className="relative shrink-0">
          <button
            ref={mobileTriggerRef}
            onClick={() => setOpenMenu((m) => (m === "mobile" ? null : "mobile"))}
            aria-label="Menu"
            aria-expanded={openMenu === "mobile"}
            className={`w-11 h-11 rounded-tile flex items-center justify-center cursor-pointer transition-colors ${
              openMenu === "mobile" ? "bg-slate-100 text-brand-ink" : "text-slate-500 hover:bg-slate-100 hover:text-brand-ink"
            }`}
          >
            <Menu size={20} strokeWidth={2.2} aria-hidden="true" />
          </button>
          {openMenu === "mobile" && (
            <div className="absolute top-12 right-0 z-50 max-h-[min(70dvh,32rem)] min-w-[210px] overflow-y-auto rounded-tile border border-slate-200 bg-white shadow-elevated">
              <nav aria-label="Primary" className="staff-focused-nav hidden border-b border-slate-200 p-1">
                {MOBILE_NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={navTargetFor(item, currentDateStr)}
                    end={item.to === "/"}
                    onClick={() => setOpenMenu(null)}
                    aria-label={navLabelFor(item, waUnread, pendingSignups)}
                    className="flex min-h-11 items-center gap-2 rounded-tile px-3 text-sm font-semibold text-brand-ink hover:bg-slate-100"
                  >
                    <span aria-hidden="true">{item.icon}</span>{item.label}
                    {item.to === "/inbox" && waBadge && <span aria-hidden="true" className="ml-auto rounded-full bg-brand-coral-dark px-1.5 text-xs text-white">{waBadge}</span>}
                    {item.to === "/humans" && humansBadge && <span aria-hidden="true" className="ml-auto rounded-full bg-brand-yellow px-1.5 text-xs text-brand-ink">{humansBadge}</span>}
                  </NavLink>
                ))}
              </nav>
              {onNewBooking && (
                <button
                  type="button"
                  onClick={() => { setOpenMenu(null); onNewBooking(); }}
                  className="staff-inbox-list-new-booking hidden min-h-11 w-full items-center gap-2.5 px-4 text-left text-sm font-semibold text-brand-ink hover:bg-slate-50"
                >
                  <PlusGlyph /> New booking
                </button>
              )}
              {onNewClient && (
                <button
                  onClick={() => { onNewClient(); setOpenMenu(null); }}
                  className="flex items-center gap-2.5 w-full px-4 py-3 border-none cursor-pointer text-sm font-semibold text-brand-ink bg-transparent hover:bg-slate-50 transition-colors text-left font-[inherit]"
                >
                  <UserPlus size={16} strokeWidth={2.2} className="shrink-0 text-slate-500" aria-hidden="true" />
                  New customer
                </button>
              )}
              {onOpenOverview && (
                <button
                  onClick={() => { onOpenOverview(); setOpenMenu(null); }}
                  className="flex items-center gap-2.5 w-full px-4 py-3 border-none cursor-pointer text-sm font-semibold text-brand-ink bg-transparent hover:bg-slate-50 transition-colors text-left font-[inherit]"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-slate-500" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="9" y1="4" x2="9" y2="10" /><line x1="15" y1="4" x2="15" y2="10" />
                  </svg>
                  Week overview
                </button>
              )}
              <button
                onClick={() => { navigate("/needs-attention"); setOpenMenu(null); }}
                className="flex items-center gap-2.5 w-full px-4 py-3 border-none cursor-pointer text-sm font-semibold text-brand-ink bg-transparent hover:bg-slate-50 transition-colors text-left font-[inherit]"
              >
                <ClipboardList size={16} strokeWidth={2.2} className="shrink-0 text-slate-500" aria-hidden="true" />
                Needs Attention
              </button>
              <button
                onClick={() => { navigate("/settings"); setOpenMenu(null); }}
                className="flex items-center gap-2.5 w-full px-4 py-3 border-none cursor-pointer text-sm font-semibold text-brand-ink bg-transparent hover:bg-slate-50 transition-colors text-left font-[inherit]"
              >
                <SettingsIcon size={16} strokeWidth={2.2} className="shrink-0 text-slate-500" aria-hidden="true" />
                Settings
              </button>
              <div className="h-px bg-slate-200 mx-3" />
              <a
                href="/book"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 w-full px-4 py-3 no-underline text-sm font-semibold text-brand-ink hover:bg-slate-50 transition-colors"
              >
                {PawIcon}
                Customer Portal
                <ExternalLink size={14} strokeWidth={2} className="ml-auto text-slate-400" aria-hidden="true" />
              </a>
              {isOnline && user && (
                <button
                  onClick={() => { onSignOut(); setOpenMenu(null); }}
                  className="flex items-center gap-2.5 w-full px-4 py-3 border-none cursor-pointer text-sm font-semibold text-brand-coral bg-transparent hover:bg-brand-coral-light transition-colors text-left font-[inherit]"
                >
                  <LogOut size={16} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                  Log out
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
