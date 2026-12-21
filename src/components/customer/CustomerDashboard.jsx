import { CustomerWaitlist } from "./booking/CustomerWaitlist";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerDashboardData } from "../../supabase/hooks/useCustomerDashboardData";
import { useDraftPersistence } from "../../hooks/useDraftPersistence";
import { toDateStr } from "../../supabase/transforms";
import { MyDetailsCard } from "./MyDetailsCard.jsx";
import { DogsSection } from "./DogsSection.jsx";
import { TrustedHumansSection } from "./TrustedHumansSection.jsx";
import { AppointmentsSection } from "./AppointmentsSection.jsx";
import { BookingCard } from "./BookingCard.jsx";
import { CalendarSubscribeModal } from "./CalendarSubscribeModal";
import { Button } from "../ui/Button.jsx";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { friendlySaveError } from "../../utils/friendlyError";
import { CalendarDays, PawPrint, MessageCircle, Mail, ShieldAlert } from "lucide-react";
import { BOOKING_STATUS } from "../../constants/salon";
import { lastVisitEntries } from "../../engine/repeatBooking";
import { isOnlineBookableDog } from "../../engine/nextAvailableSlot";
import { useNextAvailableSlot } from "../../supabase/hooks/useNextAvailableSlot";
import {
  SALON_PHONE_DISPLAY,
  SALON_WHATSAPP_URL,
  SALON_EMAIL,
  SALON_EMAIL_HREF,
} from "../../constants/salonContact.ts";
import {
  SALON_PRIVACY_URL,
  SALON_TERMS_URL,
} from "../../constants/salonPolicies.ts";
import { SALON_SLOGAN } from "../../constants/salonBrand";
import { BrandStripe } from "../ui/BrandStripe.jsx";
import { greetingName } from "../../engine/customerName";

const OVERDUE_DAYS = 42; // 6 weeks; the 'due for another?' threshold.

// The editable copy of a profile. `postcode` travels with `address` — the
// address picker reports both — so a save never pairs a new address with the
// postcode the page was opened with.
function detailsFrom(profile) {
  return {
    name: profile?.name || "",
    surname: profile?.surname || "",
    address: profile?.address || "",
    postcode: profile?.postcode || null,
    email: profile?.email || "",
    whatsapp: profile?.whatsapp || false,
    fb: profile?.fb || "",
    insta: profile?.insta || "",
    tiktok: profile?.tiktok || "",
  };
}

export function CustomerDashboard({
  humanRecord,
  onSignOut,
  passwordCompromised = false,
  onChangePassword,
  onDismissPasswordWarning,
}) {
  const navigate = useNavigate();
  const toast = useToast();
  const {
    dogs,
    bookings,
    olderBookings,
    trustedHumans,
    customerContacts,
    // `loading` gates only on dogs → bookings, the reads the booking card
    // needs. `loadError` is their failure; trusted humans has its own.
    loading,
    retrying,
    loadError,
    trustedHumansError,
    // Past the loading gate an array is only meaningful if the fetch that
    // fills it actually succeeded: a failure leaves it at its initial [],
    // which must never be read out as "nothing booked" / "no dogs yet".
    // Loading, empty and error are three different states and do not share
    // copy. Per resource, because each read fails on its own — a
    // trusted-humans failure must not take a good booking list with it.
    loaded,
    hasMorePast,
    loadingMore,
    loadMore,
    refreshBookings,
    retryLoad,
    retryTrustedHumans,
    saveContactDetails,
    updateDog,
    addDog,
    saveTrustedContact,
    removeTrustedContact,
  } = useCustomerDashboardData(humanRecord);
  const [editing, setEditing] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [pastExpanded, setPastExpanded] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  // What the server last saved. Cancel returns here and the address picker
  // starts from it — not from the humanRecord the page opened with, which a
  // save does not refresh.
  const [savedProfile, setSavedProfile] = useState(() => detailsFrom(humanRecord));
  const [details, setDetails] = useState(() => detailsFrom(humanRecord));
  // False while the address picker holds an unfinished search, so Save can't
  // send an address the customer hasn't actually chosen.
  const [addressReady, setAddressReady] = useState(true);

  // Persist an in-progress edit of "My details" so navigating away mid-edit
  // doesn't discard it. The card shows live server data until the customer
  // hits Edit, so we hydrate from the draft on entering edit mode (once),
  // save while editing, and clear on save/cancel.
  const detailsDraftKey = `sdb:draft:mydetails:${humanRecord?.id ?? "anon"}`;
  const {
    restored: restoredDetails,
    save: saveDetailsDraft,
    clear: clearDetailsDraft,
  } = useDraftPersistence(detailsDraftKey);
  const draftAppliedRef = useRef(false);

  useEffect(() => {
    if (editing) saveDetailsDraft(details);
  }, [editing, details, saveDetailsDraft]);

  // Wrap setEditing so entering edit mode hydrates any saved draft exactly
  // once per mount (re-applying it after a save would clobber fresh data).
  const handleSetEditing = useCallback(
    (next) => {
      if (next === true && !draftAppliedRef.current && restoredDetails) {
        // A draft from before postcodes travelled with the address has none;
        // the saved one fills in and stays visible in the picker to correct.
        setDetails({ ...savedProfile, ...restoredDetails });
        draftAppliedRef.current = true;
      }
      setEditing(next);
    },
    [restoredDetails, savedProfile],
  );

  // The picker reports { ready, address, postcode }. Only a usable answer
  // becomes the edited address, so an unfinished search can't blank it.
  const handleAddressChange = useCallback(({ ready, address, postcode }) => {
    setAddressReady(ready);
    if (!ready) return;
    const nextAddress = address ?? "";
    const nextPostcode = postcode ?? null;
    setDetails((d) =>
      d.address === nextAddress && d.postcode === nextPostcode
        ? d
        : { ...d, address: nextAddress, postcode: nextPostcode },
    );
  }, []);

  const humanName = `${savedProfile.name} ${savedProfile.surname}`.trim();

  const handleSave = useCallback(async () => {
    if (!addressReady) {
      setSaveError("Choose your address from the list, or enter it manually.");
      return;
    }
    setSaving(true);
    setSaveError(null);
    const { error: err, saved, profile } = await saveContactDetails({
      name: details.name,
      surname: details.surname,
      address: details.address,
      postcode: details.postcode,
      email: details.email,
      whatsapp: details.whatsapp,
      fb: details.fb,
      insta: details.insta,
      tiktok: details.tiktok,
    });
    setSaving(false);
    if (err) {
      // Inline saveError is the primary feedback channel — it persists
      // alongside the still-open form so the user can read and react.
      // No error toast to avoid duplicating the same signal. Never splice the
      // raw DB/RLS message into the copy.
      setSaveError(
        friendlySaveError(err, "We couldn't save your changes. Try again, or refresh if it keeps failing."),
      );
      return;
    }
    if (!saved) return;
    // The server's row is the truth (trimmed, postcode upper-cased); with no
    // row back, what was sent is the best record of what was saved.
    const next = detailsFrom(profile ?? details);
    setSavedProfile(next);
    setDetails(next);
    clearDetailsDraft();
    setEditing(false);
    toast.show("Details saved", "success");
  }, [addressReady, details, toast, clearDetailsDraft, saveContactDetails]);

  const handleCancel = useCallback(() => {
    setSaveError(null);
    setDetails(savedProfile);
    setAddressReady(true);
    clearDetailsDraft();
    setEditing(false);
  }, [savedProfile, clearDetailsDraft]);

  const today = toDateStr(new Date());

  const upcomingBookings = useMemo(() =>
    bookings.filter(b => b.bookingDate >= today &&
      b.status !== BOOKING_STATUS.CANCELLED && b.status !== BOOKING_STATUS.NO_SHOW)
      .sort((a, b) => a.bookingDate.localeCompare(b.bookingDate) || a.slot.localeCompare(b.slot)),
    [bookings, today]
  );

  const pastBookings = useMemo(() =>
    [...bookings.filter(b => b.bookingDate < today), ...olderBookings]
      .filter(b => b.status !== BOOKING_STATUS.CANCELLED)
      .sort((a, b) => b.bookingDate.localeCompare(a.bookingDate) || b.slot.localeCompare(a.slot)),
    [bookings, olderBookings, today]
  );

  // Status line — shown beneath the welcome tagline ONLY when there's no
  // upcoming booking, so it doesn't repeat the BookingCard (the single
  // source of truth for the next groom). Two flavours:
  //   • last groom ≥ 6 weeks → amber ("Alfie's last groom was X — due for another?")
  //   • last groom < 6 weeks → mute  ("Alfie's last groom was X weeks ago")
  const statusLine = useMemo(() => {
    if (upcomingBookings.length > 0) return null;
    if (pastBookings.length === 0) return null;
    const last = pastBookings[0];
    const lastDog = last.dog?.name || dogs[0]?.name || "your pup";
    const lastDate = new Date(last.bookingDate + "T00:00:00");
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const daysAgo = Math.round((today - lastDate) / 86400000);
    const weeksAgo = Math.max(1, Math.round(daysAgo / 7));
    const friendlyDate = lastDate.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    if (daysAgo >= OVERDUE_DAYS) {
      return {
        tone: "amber",
        text: `${lastDog}'s last groom was ${friendlyDate} — due for another?`,
      };
    }
    return {
      tone: "mute",
      text: `${lastDog}'s last groom was ${weeksAgo} ${weeksAgo === 1 ? "week" : "weeks"} ago.`,
    };
  }, [upcomingBookings, pastBookings, dogs]);

  // Pre-compute "last groom" per dog for DogsSection.
  const lastGroomByDog = useMemo(() => {
    const map = {};
    for (const b of pastBookings) {
      if (!b.dogId || map[b.dogId]) continue;
      map[b.dogId] = b.bookingDate;
    }
    return map;
  }, [pastBookings]);

  // "Book the same groom again": the dogs and services of the last visit that
  // actually happened. The wizard re-checks every one against fresh dog data.
  const repeatEntries = useMemo(
    () => lastVisitEntries(pastBookings.filter(b => b.status !== BOOKING_STATUS.NO_SHOW)),
    [pastBookings]
  );

  // The booking card's "next free slot": only while nothing is booked, and
  // only for a dog the wizard would actually let them book online.
  const nextSlotDog = useMemo(() => dogs.find(isOnlineBookableDog) ?? null, [dogs]);
  const nextSlot = useNextAvailableSlot(
    nextSlotDog,
    humanRecord?.id,
    loaded.bookings && upcomingBookings.length === 0,
  );

  if (loading) {
    return (
      <div className="portal-loading">
        <PawPrint size={40} className="portal-loading-icon" />
        <div className="portal-loading-text">Just a sec, fetching your details…</div>
      </div>
    );
  }

  const requestSignOut = () => {
    if (editing) { setShowSignOutConfirm(true); return; }
    onSignOut();
  };
  const firstName = greetingName(savedProfile.name || humanName);
  const handleBook = () => navigate("/new");
  const handleBookAgain = () =>
    navigate("/new?again=1", { state: { repeatFrom: repeatEntries } });


  return (
    <div className="customer-portal">
      <a href="#main-content" className="portal-skip-link">Skip to content</a>

      {/* ===== TOP NAV (no in-header CTA — the in-page Booking card carries the action) ===== */}
      <nav className="portal-topnav" aria-label="Primary">
        <BrandStripe />
        <div className="portal-topnav-inner">
          <a href="https://smarterdog.co.uk" target="_blank" rel="noopener noreferrer" className="portal-topnav-logo" aria-label="Smarter Dog home (opens in a new tab)">
            <img src="/app/logos/smarter-dog-lockup-black.svg" alt="Smarter Dog Grooming" />
          </a>
          <div className="portal-topnav-links">
            <a className="portal-topnav-link--hide-sm" href="https://smarterdog.co.uk/#services" target="_blank" rel="noopener noreferrer">Services</a>
            <a className="portal-topnav-link--hide-sm" href="https://smarterdog.co.uk/#faq" target="_blank" rel="noopener noreferrer">FAQ</a>
            <a className="portal-topnav-link--hide-sm" href="https://smarterdog.co.uk/houndsly" target="_blank" rel="noopener noreferrer">Houndsly</a>
            <button type="button" onClick={requestSignOut}>Sign out</button>
          </div>
        </div>
      </nav>

      {/* ===== GREETING BAND ===== */}
      <header className="portal-header">
        <div className="portal-header-inner">
          <div className="portal-header-text">
            <h1 className="portal-welcome">
              Hi,&nbsp;
              <span className="portal-welcome-name">
                {firstName}
                <svg
                  className="portal-welcome-underline"
                  viewBox="0 0 200 14"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 10 C 40 3, 80 13, 120 7 S 180 3, 198 9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="portal-tagline">{SALON_SLOGAN}</p>
            {statusLine && (
              <p className={`portal-status-line portal-status-line--${statusLine.tone}`}>
                {statusLine.text}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <main id="main-content" className="portal-main">
        <div className="portal-content">

          {loadError && (
            <div role="alert" className="portal-section--full portal-alert portal-alert--error">
              {/* Don't surface the raw fetch/RLS error; a dropped connection gets its own line. */}
              {friendlySaveError(loadError, "We couldn't load your details. Please try again, or message us if it keeps happening.")}
              <button
                type="button"
                className="portal-btn portal-btn--secondary"
                style={{ display: "block", marginTop: 12 }}
                onClick={retryLoad}
                disabled={retrying}
                aria-busy={retrying}
              >
                {retrying ? "Trying again…" : "Try again"}
              </button>
            </div>
          )}

          {passwordCompromised && (
            <div
              role="region"
              aria-label="Password security notice"
              className="portal-section--full portal-alert portal-alert--warning"
            >
              <ShieldAlert size={18} aria-hidden="true" className="shrink-0 mt-0.5" />
              <div className="portal-alert-body">
                <p className="portal-alert-title">
                  Your password has appeared in a known data breach
                </p>
                <p className="portal-alert-text">
                  The password you signed in with is on a public list of leaked passwords from other websites, so it isn&apos;t safe to keep. This doesn&apos;t mean Smarter Dog has had a data breach — you can still book as normal and update it whenever you&apos;re ready.
                </p>
                <div className="portal-alert-actions">
                  <button
                    type="button"
                    className="portal-btn portal-btn--secondary"
                    onClick={onChangePassword}
                  >
                    Change password
                  </button>
                  <button
                    type="button"
                    className="portal-btn portal-btn--secondary"
                    onClick={onDismissPasswordWarning}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Booking card — single source of truth for the next-action block. */}
          <BookingCard
            humanId={humanRecord.id}
            upcomingBookings={upcomingBookings}
            visitBookings={bookings}
            dogs={dogs}
            dataLoaded={loaded.bookings}
            onBook={handleBook}
            onBookAgain={repeatEntries.length > 0 ? handleBookAgain : undefined}
            onBookingChanged={refreshBookings}
            nextSlot={nextSlot}
            onChooseSlot={(slot) => navigate(`/new?${new URLSearchParams({ date: slot.date, time: slot.dropOffTime })}`)}
            nextSlotDogName={nextSlotDog?.name}
          />

          <CustomerWaitlist upcoming={upcomingBookings} key={humanRecord.id} humanId={humanRecord.id} dogs={dogs} />
          {upcomingBookings.length > 0 && (
            <Button
              variant="link"
              className="portal-section--full min-h-11 whitespace-normal! text-brand-cyan! hover:text-brand-cyan-dark!"
              iconLeft={<CalendarDays size={18} aria-hidden="true" className="shrink-0" />}
              onClick={() => setShowCalendarModal(true)}
            >
              Sync all appointments to your calendar
            </Button>
          )}

          {/* Three-column row: My details | My dogs | Trusted humans */}
          <div className="portal-section--full portal-trio">
            <MyDetailsCard
              editing={editing}
              setEditing={handleSetEditing}
              saving={saving}
              saveError={saveError}
              details={details}
              setDetails={setDetails}
              humanRecord={humanRecord}
              savedAddress={savedProfile.address}
              savedPostcode={savedProfile.postcode}
              onAddressChange={handleAddressChange}
              onSave={handleSave}
              onCancel={handleCancel}
            />

            <DogsSection
              dogs={dogs}
              lastGroomByDog={lastGroomByDog}
              humanId={humanRecord?.id}
              dataLoaded={loaded.dogs}
              onBook={handleBook}
              onDogUpdated={updateDog}
              onDogAdded={addDog}
            />

            <TrustedHumansSection
              trustedHumans={trustedHumans}
              customerContacts={customerContacts}
              status={loaded.trustedHumans ? "loaded" : trustedHumansError ? "error" : "loading"}
              onRetry={retryTrustedHumans}
              onSave={saveTrustedContact}
              onRemove={removeTrustedContact}
              onChanged={(outcome) =>
                toast.show(
                  outcome === "added" ? "Trusted human added" : outcome === "removed" ? "Trusted human removed" : "Trusted human saved",
                  "success",
                )
              }
              dogName={dogs.length === 1 ? dogs[0].name : "your dogs"}
            />
          </div>

          {/* Past appointments — collapsed by default. */}
          <div className="portal-section--full">
            <AppointmentsSection
              pastBookings={pastBookings}
              dogs={dogs}
              dataLoaded={loaded.bookings}
              pastExpanded={pastExpanded}
              setPastExpanded={setPastExpanded}
              hasMorePast={hasMorePast}
              loadingMore={loadingMore}
              onLoadMore={loadMore}
            />
          </div>

        </div>

        {/* ===== FOOTER ===== */}
        <footer className="portal-footer">
          <div className="portal-footer-inner">
            <div className="portal-footer-row">
              <p className="portal-footer-tagline">{SALON_SLOGAN}</p>
              <span className="portal-footer-contact">
                <a
                  className="portal-footer-phone"
                  href={SALON_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Message Smarter Dog on WhatsApp at ${SALON_PHONE_DISPLAY}`}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  {SALON_PHONE_DISPLAY}
                </a>
                <a
                  className="portal-footer-phone"
                  href={SALON_EMAIL_HREF}
                  aria-label={`Email Smarter Dog at ${SALON_EMAIL}`}
                >
                  <Mail size={16} aria-hidden="true" />
                  {SALON_EMAIL}
                </a>
              </span>
            </div>
            <div className="portal-footer-row portal-footer-row--right">
              <div className="portal-footer-links">
                <a href="https://smarterdog.co.uk/#services" target="_blank" rel="noopener noreferrer">Services</a>
                <span className="portal-footer-links-sep" aria-hidden="true">·</span>
                <a href="https://smarterdog.co.uk/#faq" target="_blank" rel="noopener noreferrer">FAQ</a>
                <span className="portal-footer-links-sep" aria-hidden="true">·</span>
                <a href={SALON_PRIVACY_URL} target="_blank" rel="noopener noreferrer">Privacy</a>
                <span className="portal-footer-links-sep" aria-hidden="true">·</span>
                <a href={SALON_TERMS_URL} target="_blank" rel="noopener noreferrer">Terms</a>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Sticky mobile CTA — kept because the header CTA is gone and the page
          CTA scrolls off-screen on mobile. Hidden while the diary is unknown:
          this bar is `display:none` above 640px, so leaving it up after a
          failed booking fetch would keep on phones the exact duplicate-booking
          path the in-page card drops. */}
      {loaded.bookings && !editing && (
        <div className="portal-sticky-cta">
          <button className="portal-btn portal-btn--cta" onClick={handleBook}>
            <PawPrint size={18} aria-hidden="true" />
            Book a groom
          </button>
        </div>
      )}

      {showCalendarModal && (
        <CalendarSubscribeModal onClose={() => setShowCalendarModal(false)} />
      )}

      {showSignOutConfirm && (
        <ConfirmDialog
          title="Unsaved changes"
          message="You have unsaved changes. Sign out anyway?"
          confirmLabel="Sign out"
          variant="danger"
          onConfirm={() => { setShowSignOutConfirm(false); onSignOut(); }}
          onCancel={() => setShowSignOutConfirm(false)}
        />
      )}
    </div>
  );
}
