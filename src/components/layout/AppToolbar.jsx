import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { ChartColumn, ChevronDown, Dog, MessageCircle, User, Search, UserPlus, Settings as SettingsIcon, LogOut, ExternalLink, ClipboardList } from "lucide-react";
import { PrimaryNavigation } from "./MobileNavStrip.jsx";
import { Button, BrandStripe } from "../ui";
import "./staffNavigation.css";

function StaffSearchButton({ onOpenSearch }) {
  return (
    <Button
      variant="ghost"
      aria-label="Search"
      aria-haspopup="dialog"
      onClick={() => onOpenSearch()}
      className="staff-search-button h-11 shrink-0"
    >
      <Search size={18} aria-hidden="true" />
      <span>Search</span>
    </Button>
  );
}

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

export function AppToolbar({
  unfolded = false,
  onSignOut,
  isOnline,
  user,
  onNewBooking,
  onNewClient,
  onNewDog,
  onOpenSearch,
  currentDateStr,
  showSamplePreviewLabel = false,
}) {
  const [openMenu, setOpenMenu] = useState(null);
  const newRef = useRef(null);
  const accountRef = useRef(null);
  const navigate = useNavigate();
  const initials = initialsFromUser(user);
  const toggle = name => setOpenMenu(current => current === name ? null : name);
  const close = () => setOpenMenu(null);

  useEffect(() => {
    if (!openMenu) return;
    const container = openMenu === "new" ? newRef.current : accountRef.current;
    function dismiss(event) {
      if (!container.contains(event.target)) setOpenMenu(null);
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      container.querySelector("[aria-expanded]")?.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [openMenu]);

  const creationActions = [
    ["New booking", PlusGlyph, onNewBooking],
    ["New customer", UserPlus, onNewClient],
    ["New dog", Dog, onNewDog],
    ["New message", MessageCircle, () => navigate("/inbox?compose=new")],
  ];

  return (
    <div className={`staff-toolbar ${unfolded ? "unfolded-nav" : ""}`}>
      <BrandStripe className="staff-banner-stripe" />
      <NavLink to="/" aria-label="Smarter Dog home" className="staff-home">
        <BrandWordmark className="h-7 w-full" />
      </NavLink>
      {showSamplePreviewLabel && <SamplePreviewLabel />}
      <PrimaryNavigation currentDateStr={currentDateStr} />
      {onOpenSearch && <StaffSearchButton onOpenSearch={onOpenSearch} />}
      <div className="staff-create" ref={newRef}>
        {onNewBooking && (
          <button className="staff-book-direct" aria-label="New booking (press N)" onClick={() => { close(); onNewBooking(); }}>
            <PlusGlyph /> New booking
          </button>
        )}
        <button aria-label="New" aria-expanded={openMenu === "new"} onClick={() => toggle("new")}>
          <span className="staff-new-label"><PlusGlyph /> New</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        {openMenu === "new" && (
          <div role="group" aria-label="New" className="staff-dropdown">
            {creationActions.map(([label, Icon, action]) => action && (
              <button key={label} onClick={() => { close(); action(); }}>
                <Icon size={17} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={accountRef} className="relative">
        <button className="staff-account" aria-label="Account menu" aria-expanded={openMenu === "account"}
          onClick={() => toggle("account")}>
          <span>{initials || <User size={18} />}</span><ChevronDown size={15} />
        </button>
        {openMenu === "account" && (
          <div role="group" aria-label="Account menu" className="staff-dropdown staff-account-panel" onClick={event => { if (event.target.closest("a,button")) close(); }}>
            <NavLink to="/reports"><ChartColumn size={17} /> Reports</NavLink>
            <NavLink to="/needs-attention"><ClipboardList size={17} /> Needs Attention</NavLink>
            <NavLink to="/settings"><SettingsIcon size={17} /> Settings</NavLink>
            <div className="border-y border-slate-200 px-4 py-3 text-xs text-slate-600">
              <strong>Handy shortcuts</strong>
              <div>N · New booking</div><div>T · Jump to today</div><div>← → · Move between weeks</div>
            </div>
            <a href="/book" target="_blank" rel="noopener noreferrer">
              {PawIcon} Customer Portal <ExternalLink size={14} />
            </a>
            {isOnline && user && (
              <button className="text-brand-coral" onClick={() => onSignOut()}><LogOut size={17} /> Log out</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
