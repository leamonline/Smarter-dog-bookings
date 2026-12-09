// ============================================================
// src/components/views/inbox/customer-context/CustomerContextPanel.jsx
//
// The panel's Customer tab, top to bottom: contact (phone, then Call /
// WhatsApp / Email), the dog(s), grooming notes, customer notes, history,
// trusted contacts, address and Open full profile. The customer's name is
// the panel's title (BookingCustomerPane), so it is not repeated here.
//
// The panel itself doesn't fetch — it accepts the data shape
// returned by useCustomerContext so the same shell renders in
// either mode without spawning duplicate queries.
// ============================================================

import { useState } from "react";
import { LoadingSpinner } from "../../../ui/LoadingSpinner.jsx";
import { Button, SectionLabel } from "../../../ui/index.js";
import { titleCase } from "../../../../utils/text";
import { formatPhoneForDisplay } from "../../../../utils/phone.js";
import { waMeLink, telLink } from "../hooks/customerContextSummary.js";
import { DogSummaryCard } from "./DogSummaryCard.jsx";
import { GroomTimeline } from "./GroomTimeline.jsx";
import { TrustedHumansChips } from "./TrustedHumansChips.jsx";
import { formatAddress } from "./panelText";

export function CustomerContextPanel({
  context,
  conversation,
  onOpenHuman,
  onOpenDog,
  onOpenBooking,
  onUpdateNotes,
}) {
  const { human, dogs, trustedContacts, loading, error } = context;
  const customerAddedContacts = context.customerAddedContacts ?? [];
  const pastBookings = context.pastBookings ?? [];
  const upcomingBookings = context.upcomingBookings ?? [];
  const upcomingComplete = context.upcomingComplete !== false;
  // Archived dogs (passed away, moved on) get no card. The groom list still
  // receives every dog, because it needs to know which ones are archived.
  const allDogs = dogs ?? [];
  const activeDogs = allDogs.filter((dog) => !dog.archivedAt);
  const displayHuman = loading ? null : human;
  const [updatingNotes, setUpdatingNotes] = useState(false);

  async function handleUpdateNotes() {
    if (!onUpdateNotes || updatingNotes) return;
    setUpdatingNotes(true);
    try {
      await onUpdateNotes();
    } finally {
      setUpdatingNotes(false);
    }
  }

  const phoneE164 = conversation?.phone_e164 || displayHuman?.phone || "";
  const rawPhone = displayHuman?.phone || phoneE164;
  const displayPhone = formatPhoneForDisplay(rawPhone) || rawPhone;
  const tel = telLink(rawPhone);
  const waMe = waMeLink(rawPhone);

  const channelName = { sms: "SMS", app: "the app", email: "email" }[conversation?.channel] ?? "WhatsApp";
  const ready = !loading && !error && displayHuman;
  const address = ready ? formatAddress(displayHuman.address) : "";

  return (
    <aside className="flex flex-col bg-white" aria-label="Customer details">
      <div className="flex flex-col gap-5 px-4 py-4">
        {loading ? (
          <div className="py-6"><LoadingSpinner label="Loading customer…" /></div>
        ) : error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs text-rose-700">
            Couldn't load customer details: {error}
          </div>
        ) : !displayHuman ? (
          <UnmatchedEmptyState phone={displayPhone} />
        ) : null}

        {ready && (
          <section aria-labelledby="inbox-contact-heading">
            <SectionLabel as="h3" id="inbox-contact-heading">Contact</SectionLabel>
            {displayPhone && (
              <p className="mt-1 text-base font-bold text-brand-ink">{displayPhone}</p>
            )}
            {(tel || waMe || displayHuman.email) && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {tel ? (
                  <Button as="a" variant="ghost" size="sm" href={tel} aria-label={`Call ${displayPhone}`}>
                    Call
                  </Button>
                ) : <span />}
                {waMe ? (
                  <Button
                    as="a"
                    variant="ghost"
                    size="sm"
                    href={waMe}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open WhatsApp for ${displayPhone}`}
                  >
                    WhatsApp
                  </Button>
                ) : <span />}
                {displayHuman.email ? (
                  <Button as="a" variant="ghost" size="sm" href={`mailto:${displayHuman.email}`} aria-label={`Email ${displayHuman.email}`}>
                    Email
                  </Button>
                ) : <span />}
              </div>
            )}
            {conversation && (
              <p className="mt-2 text-xs text-ink-muted">This chat is on {channelName}.</p>
            )}
          </section>
        )}

        {ready && activeDogs.length > 0 && (
          <section aria-labelledby="inbox-dog-heading">
            <SectionLabel as="h3" id="inbox-dog-heading">{activeDogs.length === 1 ? "Dog" : "Dogs"}</SectionLabel>
            <div className="mt-1 flex flex-col gap-3">
              {activeDogs.map((dog) => (
                <DogSummaryCard key={dog.id} dog={dog} />
              ))}
            </div>
          </section>
        )}

        {ready && activeDogs.length > 0 && (
          <section aria-labelledby="inbox-grooming-heading">
            <SectionLabel as="h3" id="inbox-grooming-heading">Grooming notes</SectionLabel>
            <div className="mt-1 flex flex-col gap-2">
              {activeDogs.map((dog) => (
                <GroomingNotes
                  key={dog.id}
                  dog={dog}
                  showName={activeDogs.length > 1}
                  onEdit={onOpenDog ? () => onOpenDog(dog.id) : undefined}
                />
              ))}
            </div>
          </section>
        )}

        {/* Durable profile notes (humans.notes), read-only here. Staff edit
            them on the full profile. */}
        {ready && displayHuman.notes && (
          <section aria-labelledby="inbox-customer-notes-heading">
            <SectionLabel as="h3" id="inbox-customer-notes-heading">Customer notes</SectionLabel>
            <p className="mt-1 whitespace-pre-wrap rounded-tile bg-slate-100 px-3 py-2 text-sm text-brand-ink">
              {displayHuman.notes}
            </p>
          </section>
        )}

        {ready && (
          <GroomTimeline
            key={displayHuman.id}
            dogs={allDogs}
            pastBookings={pastBookings}
            upcomingBookings={upcomingBookings}
            upcomingComplete={upcomingComplete}
            onOpenBooking={onOpenBooking}
          />
        )}

        {ready && (trustedContacts.length > 0 || customerAddedContacts.length > 0) && (
          <section aria-labelledby="inbox-trusted-heading">
            <SectionLabel as="h3" id="inbox-trusted-heading" className="mb-1">Trusted contacts</SectionLabel>
            <TrustedHumansChips
              contacts={[...trustedContacts, ...customerAddedContacts]}
              onOpenHuman={onOpenHuman}
            />
          </section>
        )}

        {ready && (address || displayHuman.historyFlag) && (
          <section aria-labelledby="inbox-address-heading">
            {address && (
              <>
                <SectionLabel as="h3" id="inbox-address-heading">Address</SectionLabel>
                <p className="mt-1 text-sm text-brand-ink">{address}</p>
              </>
            )}
            {displayHuman.historyFlag && (
              <p className="mt-2 text-sm font-semibold text-rose-700">Flag: {displayHuman.historyFlag}</p>
            )}
          </section>
        )}

        {ready && (onOpenHuman || onUpdateNotes) && (
          <div className="flex flex-col gap-2">
            {onOpenHuman && (
              <Button variant="ghost" fullWidth onClick={() => onOpenHuman(displayHuman.id)}>
                Open full profile
              </Button>
            )}
            {onUpdateNotes && (
              <Button
                variant="quiet"
                size="sm"
                onClick={handleUpdateNotes}
                loading={updatingNotes}
                title="Have the AI read this chat and save any durable customer notes and dog grooming requests to their records. Nothing is sent to the customer."
              >
                {updatingNotes ? "Saving…" : "Update notes"}
              </Button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

function GroomingNotes({ dog, showName, onEdit }) {
  const notes = dog.groomNotes?.trim();
  const name = titleCase(dog.name || "Unnamed dog");
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        {showName ? <p className="text-sm font-bold text-brand-ink">{name}</p> : <span />}
        {onEdit && (
          <Button variant="link" size="sm" onClick={onEdit} aria-label={`Edit notes for ${name}`} className="pointer-coarse:min-h-11 pointer-coarse:px-2">
            Edit notes
          </Button>
        )}
      </div>
      <p className={`mt-1 whitespace-pre-wrap rounded-tile bg-slate-100 px-3 py-2 text-sm ${notes ? "text-brand-ink" : "text-ink-muted"}`}>
        {notes || "No grooming notes yet."}
      </p>
    </div>
  );
}

function UnmatchedEmptyState({ phone }) {
  return (
    <div className="text-body text-slate-600 leading-snug bg-feedback-warning-tint border border-brand-mustard-tint rounded-lg p-3">
      <p className="font-bold text-feedback-warning-ink mb-1">No customer match yet</p>
      <p className="text-feedback-warning-ink/80">
        We haven&apos;t linked {phone || "this number"} to a customer record. Adding a quick profile means the AI can personalise replies and the diary stays accurate.
      </p>
    </div>
  );
}
