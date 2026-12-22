// src/components/views/SettingsView.jsx — tabbed settings interface
import { useState, useRef, useEffect } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { BusinessSettings } from "./settings/BusinessSettings.jsx";
import { HolidaySettings } from "./settings/HolidaySettings";
import { HoursSettings } from "./settings/HoursSettings.jsx";
import { AccountSettings } from "./settings/AccountSettings.jsx";
import { TeamSettings } from "./settings/TeamSettings.jsx";
import { PricingSettings } from "./settings/PricingSettings.jsx";
import { BookingRulesSettings } from "./settings/BookingRulesSettings.jsx";
import { CapacitySettings } from "./settings/CapacitySettings.jsx";
import { CustomerPortalSettings } from "./settings/CustomerPortalSettings.jsx";
import { NotificationSettings } from "./settings/NotificationSettings.jsx";
import { CalendarSettings } from "./settings/CalendarSettings.jsx";
import { AiWhatsAppSettings } from "./settings/AiWhatsAppSettings.jsx";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { Field, Select } from "../ui/index.js";

// Owners also get a Team tab (right after "Your Account"). Staff never see it;
// the staff-invite function re-checks the role, so this is convenience only.
const TEAM_SECTION = { id: "team", slug: "team", label: "Team" };

// `slug` is the section's address (/staff/settings/<slug>). People bookmark and
// share these, so treat a slug as permanent even if the label changes.
const SECTIONS = [
  { id: "business", slug: "business", label: "Your Business" },
  { id: "hours", slug: "hours", label: "Hours & Closures" },
  { id: "holidays", slug: "holidays", label: "Holidays" },
  { id: "account", slug: "account", label: "Your Account" },
  { id: "pricing", slug: "pricing", label: "Services & Pricing" },
  { id: "rules", slug: "booking-rules", label: "Booking Rules" },
  { id: "capacity", slug: "capacity", label: "Capacity Engine" },
  { id: "portal", slug: "customer-portal", label: "Customer Portal" },
  { id: "notifs", slug: "notifications", label: "Notifications" },
  { id: "aiMessaging", slug: "ai-messaging", label: "AI Messaging" },
  { id: "calendar", slug: "calendar", label: "Calendar Sync" },
];

export function SettingsView({
  config,
  onUpdateConfig,
  bookingRules,
  bookingPolicyRuntime,
  bookingRulesLoading,
  bookingRulesConfirmed,
  bookingRulesError,
  onUpdateBookingRules,
  user,
  staffProfile,
  canEdit = true,
}) {
  const { section: slug } = useParams();
  const navigate = useNavigate();
  const isOwner = staffProfile?.role === "owner";
  const sections = isOwner
    ? SECTIONS.flatMap((section) => (section.id === "account" ? [section, TEAM_SECTION] : [section]))
    : SECTIONS;
  const pathFor = (id) => `/settings/${sections.find((s) => s.id === id).slug}`;
  const tablistRef = useRef(null);
  const keyboardNav = useRef(false);

  // The editable Account tab reports unsaved edits up here so we can guard
  // against losing them on a tab switch or page unload.
  const [dirty, setDirty] = useState(false);
  const [clickedTab, setClickedTab] = useState(null);

  // The address decides the section; plain /settings is Your Business. The one
  // exception is unsaved edits: Back can change the address without asking, so
  // the section on screen stays put until the person answers the dialog.
  const urlTab = slug ? sections.find((s) => s.slug === slug)?.id : "business";
  const [activeTab, setActiveTab] = useState(urlTab ?? "business");
  const urlMoved = Boolean(urlTab) && urlTab !== activeTab;
  if (urlMoved && !dirty) setActiveTab(urlTab);
  const pendingTab = clickedTab ?? (urlMoved && dirty ? urlTab : null);

  useEffect(() => {
    if (!keyboardNav.current) return;
    tablistRef.current
      ?.querySelector('[role="tab"][aria-selected="true"]')
      ?.focus();
    keyboardNav.current = false;
  }, [activeTab]);

  // Warn before a full-page unload (refresh/close) when there are unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // Guarded tab switch — if the current tab has unsaved edits, confirm before
  // leaving (which would discard them). Clean tabs switch immediately.
  const requestTab = (id, viaKeyboard = false) => {
    if (id === activeTab) return;
    keyboardNav.current = viaKeyboard;
    if (dirty) {
      setClickedTab(id);
      return;
    }
    navigate(pathFor(id));
  };

  const confirmDiscard = () => {
    setDirty(false);
    if (clickedTab) navigate(pathFor(clickedTab));
    setClickedTab(null);
  };

  const keepEditing = () => {
    // After Back, put the address right again so it matches what is on screen.
    if (!clickedTab) navigate(pathFor(activeTab));
    setClickedTab(null);
  };

  const handleKeyDown = (e) => {
    const idx = sections.findIndex((s) => s.id === activeTab);
    let next;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % sections.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + sections.length) % sections.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = sections.length - 1;
    else return;
    e.preventDefault();
    requestTab(sections[next].id, true);
  };

  // A mistyped or out-of-date address, or Team for someone who isn't an owner.
  if (!urlTab) return <Navigate to="/settings" replace />;

  // Both pickers are always in the page and CSS shows one of them, so folding or
  // turning the device never remounts the section and loses what was typed.
  return (
    <div className="animate-[fadeIn_0.2s_ease-in] md:grid md:grid-cols-[12.5rem_minmax(0,1fr)] md:items-start md:gap-x-5">
      <h1 className="sr-only">Salon Settings</h1>

      <Field label="Settings section" className="mb-4 md:hidden">
        <Select
          value={activeTab}
          onChange={(e) => requestTab(e.target.value)}
          className="min-h-11 w-full"
        >
          {sections.map((section) => (
            <option key={section.id} value={section.id}>{section.label}</option>
          ))}
        </Select>
      </Field>

      <div
        ref={tablistRef}
        role="tablist"
        aria-label="Settings sections"
        aria-orientation="vertical"
        onKeyDown={handleKeyDown}
        className="hidden flex-col gap-1 rounded-card border border-slate-200 bg-white p-2 shadow-sm md:flex"
      >
        {sections.map((section) => {
          const isActive = activeTab === section.id;
          return (
            <button
              key={section.id}
              role="tab"
              id={`settings-tab-${section.id}`}
              aria-selected={isActive}
              aria-controls="settings-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => requestTab(section.id)}
              className={`flex min-h-11 w-full items-center rounded-control px-3 text-left text-body font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-1 ${
                isActive
                  ? "bg-brand-ink text-white shadow-sm"
                  : "text-slate-600 hover:bg-brand-ink/5 hover:text-brand-ink"
              }`}
            >
              {section.label}
            </button>
          );
        })}
      </div>

      <div className="min-w-0">
        {!canEdit && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-brand-mustard-tint bg-feedback-warning-tint px-4 py-3 text-body font-semibold text-feedback-warning-ink"
          >
            Staff can't edit these settings — please ask an owner to make changes
          </div>
        )}

        {/* Active section */}
        <div
          role="tabpanel"
          id="settings-panel"
          aria-labelledby={`settings-tab-${activeTab}`}
          tabIndex={0}
          className="focus:outline-none"
        >
          {activeTab === "business" && <BusinessSettings config={config} onUpdateConfig={onUpdateConfig} canEdit={canEdit} onDirtyChange={setDirty} />}
          {activeTab === "holidays" && <HolidaySettings canEdit={canEdit} onDirtyChange={setDirty} />}
          {activeTab === "hours" && <HoursSettings config={config} onUpdateConfig={onUpdateConfig} canEdit={canEdit} onDirtyChange={setDirty} />}
          {activeTab === "account" && <AccountSettings user={user} staffProfile={staffProfile} onDirtyChange={setDirty} />}
          {activeTab === "team" && isOwner && <TeamSettings staffProfile={staffProfile} />}
          {activeTab === "pricing" && <PricingSettings config={config} onUpdateConfig={onUpdateConfig} canEdit={canEdit} />}
          {activeTab === "rules" && (
            <BookingRulesSettings
              config={config}
              bookingRules={bookingRules}
              bookingPolicyRuntime={bookingPolicyRuntime}
              bookingPolicyLoading={bookingRulesLoading}
              bookingPolicyConfirmed={bookingRulesConfirmed}
              bookingPolicyError={bookingRulesError}
              onUpdateConfig={onUpdateConfig}
              onUpdateBookingRules={onUpdateBookingRules}
              canEdit={canEdit}
            />
          )}
          {activeTab === "capacity" && <CapacitySettings />}
          {activeTab === "portal" && (
            <CustomerPortalSettings
              bookingRules={bookingRules}
              bookingPolicyRuntime={bookingPolicyRuntime}
              bookingRulesLoading={bookingRulesLoading}
              bookingRulesConfirmed={bookingRulesConfirmed}
              bookingRulesError={bookingRulesError}
              onUpdateBookingRules={onUpdateBookingRules}
              canEdit={canEdit}
            />
          )}
          {activeTab === "notifs" && <NotificationSettings />}
          {activeTab === "aiMessaging" && <AiWhatsAppSettings />}
          {activeTab === "calendar" && <CalendarSettings />}
        </div>
      </div>

      {pendingTab && (
        <ConfirmDialog
          title="Discard unsaved changes?"
          message="You've made changes here. If you leave now, they'll be lost."
          confirmLabel="Discard changes"
          cancelLabel="Keep editing"
          variant="danger"
          onConfirm={confirmDiscard}
          onCancel={keepEditing}
        />
      )}
    </div>
  );
}
