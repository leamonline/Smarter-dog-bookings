// ============================================================
// src/components/views/inbox/customer-context/CustomerContextPanel.jsx
//
// The panel's Customer tab, top to bottom: contact (phone, then Call /
// Email), the dog(s), grooming notes, customer notes, history,
// trusted contacts, address and Open full profile. The customer's name is
// the panel's title (BookingCustomerPane), so it is not repeated here.
//
// The panel itself doesn't fetch — it accepts the data shape
// returned by useCustomerContext so the same shell renders in
// either mode without spawning duplicate queries.
// ============================================================

import { CareList } from "../../../StaffCare.jsx";
import { useStaffDogCare } from "../../../../supabase/hooks/useStaffDogCare";
import { Mail, Pencil, Phone } from "lucide-react";
import { useState } from "react";
import { LoadingSpinner } from "../../../ui/LoadingSpinner.jsx";
import { Button, SectionLabel, Textarea } from "../../../ui/index.js";
import { titleCase } from "../../../../utils/text";
import { formatPhoneForDisplay } from "../../../../utils/phone.js";
import { telLink } from "../hooks/customerContextSummary.js";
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
  const care = useStaffDogCare(activeDogs.map(dog => dog.id));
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


  const email = displayHuman?.email?.trim();
  const channelName = { sms: "SMS", app: "the app", email: "email" }[conversation?.channel] ?? "WhatsApp";
  const ready = !loading && !error && displayHuman;
  const address = ready ? formatAddress(displayHuman.address) : "";

  return (
    <aside className="flex flex-col bg-white" aria-label="Customer details">
      <div className="flex flex-col gap-4 px-3 py-3 [&_button]:min-h-11 [&_button]:min-w-11">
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
            {email && <p className="text-sm text-slate-700 [overflow-wrap:anywhere]">{email}</p>}
            {conversation && <p className="mt-1 text-xs text-ink-muted">Current chat · {channelName}</p>}
            {(tel || email) && (
              <div className="mt-2 flex gap-1.5">
                {tel && <ContactTile href={tel} icon={Phone} label="Call" detail={displayPhone} />}
                {email && <ContactTile href={`mailto:${email}`} icon={Mail} label="Email" detail={email} />}
              </div>
            )}
          </section>
        )}

        {ready && activeDogs.length > 0 && (
          <section aria-labelledby="inbox-dog-heading">
            <SectionLabel as="h3" id="inbox-dog-heading">{activeDogs.length === 1 ? "Dog" : "Dogs"}</SectionLabel>
            <div className="mt-1 grid gap-3">
              {activeDogs.map(dog => (
                <div key={dog.id} className="min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <DogSummaryCard dog={dog} />
                    {onOpenDog && (
                      <Button variant="quiet" size="sm" aria-label={`Profile for ${dog.name}`} onClick={() => onOpenDog(dog.id)}>Profile</Button>
                    )}
                  </div>
                  <CareList care={care} dogId={dog.id} manage />
                  <NoteCard title="Grooming notes" owner={titleCase(dog.name || "Unnamed dog")}
                    value={dog.groomNotes} dogId={dog.id} save={context.saveNotes} />
                </div>
              ))}
            </div>
          </section>
        )}

        {ready && (
          <NoteCard key={`customer-${displayHuman.id}`} title="Customer notes" owner={displayHuman.fullName}
            value={displayHuman.notes} dogId={null} save={context.saveNotes} />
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

function ContactTile({ href, icon: Icon, label, detail }) {
  return (
    <a href={href}
      aria-label={`${label} ${detail}`}
      className="flex min-h-14 min-w-11 flex-1 flex-col items-center justify-center gap-1 rounded-tile border border-slate-200 text-xs font-semibold text-slate-700 no-underline hover:bg-slate-50">
      <Icon size={18} aria-hidden="true" />
      {label}
    </a>
  );
}

function NoteCard({ title, owner, value, dogId, save }) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const action = value?.trim() ? "Edit notes" : "Add notes";
  const content = value?.trim() || `No ${title.toLowerCase()} yet.`;

  async function submit() {
    setSaving(true);
    setFailed(false);
    try {
      await save(dogId, draft.trim());
      setDraft(null);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-1 min-w-0 border-l-2 border-slate-200 pl-2">
      <SectionLabel as="h4">{title}</SectionLabel>
      {draft !== null ? (
        <>
          <Textarea autoFocus className="mt-1"
            aria-label={`${title} for ${owner}`} value={draft} disabled={saving} onChange={event => setDraft(event.target.value)} />
          {failed && <p role="alert" className="text-sm text-rose-800">Couldn’t save notes. Check the latest profile before retrying.</p>}
          <div className="flex justify-end gap-2">
            <Button variant="quiet" disabled={saving} onClick={() => setDraft(null)}>Cancel</Button>
            <Button disabled={saving} onClick={submit}>{saving ? "Saving…" : "Save"}</Button>
          </div>
        </>
      ) : save ? (
        <button type="button" aria-label={`${action} for ${owner}`} aria-describedby={`note-${dogId ?? "customer"}`}
          onClick={() => { setFailed(false); setDraft(value || ""); }}
          className="flex w-full cursor-pointer items-start justify-between gap-2 rounded-lg py-1.5 text-left text-sm hover:bg-slate-50">
          <span id={`note-${dogId ?? "customer"}`} className="whitespace-pre-wrap [overflow-wrap:anywhere]">{content}</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-cyan">
            <Pencil size={14} aria-hidden="true" />{action}
          </span>
        </button>
      ) : <p className="whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">{content}</p>}
    </section>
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
