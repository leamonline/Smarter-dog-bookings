import { CalendarPlus, ChevronDown, ChevronRight, Images, Info, MessageCircle, Pencil, Phone, RotateCcw, TriangleAlert } from "lucide-react";
import { ALERT_OPTIONS, BOOKING_STATUS } from "../../../constants/index";
import { formatPhoneForDisplay } from "../../../utils/phone.js";
import { formatGBP, poundsToPence } from "../../../utils/money";
import { londonNowParts } from "../../../engine/londonTime";
import { LastGroomPhoto } from "./LastGroomPhoto.jsx";
import { returnWindow } from "./returnWindow";
import { formatBookingDate, isGroomed, serviceName, telLink, titleCase, waLink } from "./helpers.js";

const card = "bg-white border border-brand-paper-line rounded-2xl mb-2 sm:mb-3 px-3 sm:px-4";
const contact = "inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 min-w-11 min-h-11 rounded-full bg-sd-sky-tint text-brand-cyan-dark font-semibold text-sm hover:underline";

export function HandlingAlerts({ dog }) {
  const alerts = new Set(dog.alerts || []);
  if (dog.isPregnant) alerts.add("Pregnant");
  if (!alerts.size) return null;
  const groups = { caution: [], information: [], individual: [] };
  for (const label of alerts) {
    const tone = ALERT_OPTIONS.find((option) => option.label === label)?.tone;
    if (tone === "caution" || tone === "information") groups[tone].push(label);
    else groups.individual.push(label);
  }
  return (
    <div className="grid gap-1.5 mb-2 sm:mb-3">
      {groups.individual.map((label) => (
        <div key={label} className="flex items-center gap-2 rounded-xl px-4 py-2 font-bold border bg-[#FDE8E7] border-rose-200 text-[#982F32]">
          <TriangleAlert size={19} className="shrink-0" aria-hidden="true" />{label}
        </div>
      ))}
      {groups.caution.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl px-4 py-2 font-semibold border bg-[#FFF3DC] border-[#F3D29A] text-[#8A4500]">
          <TriangleAlert size={19} className="shrink-0" aria-hidden="true" />{groups.caution.join(" · ")}
        </div>
      )}
      {groups.information.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl px-4 py-2 font-semibold bg-sd-sky-tint text-brand-cyan-dark">
          <Info size={19} className="shrink-0" aria-hidden="true" />{groups.information.join(" · ")}
        </div>
      )}
    </div>
  );
}

export function DogProfile({ dog, history, current, galleryOpen, onBook, onRepeat, onOpenBooking, onGallery, onEditNotes, owner, ownerLabel, onOpenOwner, children }) {
  const { dateStr, minutesOfDay } = londonNowParts();
  // The history query returns only the latest ten rows. Never pair a service
  // with a different groom date or imply an empty result proves no bookings.
  const latest = history.find((row) => isGroomed(row) && (!current || row.id !== current.id));
  const recorded = current && dog.lastGroomedDate === dateStr ? null : dog.lastGroomedDate;
  const date = [recorded, latest?.date].filter(Boolean).sort().at(-1);
  const last = latest?.date === date ? latest : null;
  const days = (Date.parse(dateStr) - Date.parse(date)) / 86400000;
  const elapsed = days === 0 ? "Today" : days === 1 ? "Yesterday"
    : days > 0 && days < 14 ? `${days} days ago`
    : days >= 14 ? `${Math.floor(days / 7)} weeks ago` : "";
  const upcoming = history.filter((row) => {
    if (!row.id || ![BOOKING_STATUS.BOOKED, BOOKING_STATUS.RECONFIRMED].includes(row.status)) return false;
    const [hour, minute] = (row.slot || "").split(":").map(Number);
    return row.date > dateStr || (row.date === dateStr && hour * 60 + minute >= minutesOfDay);
  }).sort((a, b) => a.date.localeCompare(b.date) || (a.slot || "").localeCompare(b.slot || "", "en", { numeric: true }))[0];
  const appointment = current || upcoming;
  const manage = appointment && onOpenBooking;
  const repeat = onRepeat && last?.service && last._dogId === dog.id && last._ownerId === owner?.id;
  const estimate = !appointment && returnWindow(history, date, dateStr);
  const collecting = current?.status === BOOKING_STATUS.READY_FOR_COLLECTION;
  const customer = owner ? titleCase(ownerLabel) : ownerLabel || "No owner assigned";

  return (
    <>
      <section className={card}>
        <div className="flex items-center justify-between gap-x-2 flex-wrap">
          <h3 className="font-bold text-base max-[380px]:pt-2">Grooming notes</h3>
          <div className="flex gap-3 text-brand-cyan font-semibold text-sm">
            <button type="button" onClick={onGallery} className="inline-flex items-center gap-1 min-h-11 cursor-pointer hover:underline">
              <Images size={16} aria-hidden="true" />Photos
            </button>
            <button type="button" onClick={onEditNotes} aria-label={dog.groomNotes?.trim() ? "Edit notes" : "Add notes"} className="inline-flex items-center gap-1 min-h-11 cursor-pointer hover:underline">
              <Pencil size={15} aria-hidden="true" />{dog.groomNotes?.trim() ? <span>Edit<span className="max-sm:hidden"> notes</span></span> : "Add notes"}
            </button>
          </div>
        </div>
        <div className="flex items-start gap-3">
          {!galleryOpen && dog.id && last?.id && last._dogId === dog.id && (
            <LastGroomPhoto key={dog.id + ":" + last.id} dogId={dog.id} booking={last} />
          )}
          <div className="min-w-0 flex-1">
            {dog.groomNotes?.trim() && <p className="text-base font-medium leading-snug whitespace-pre-wrap pb-3">{dog.groomNotes}</p>}
            {current?.notes?.trim() && (
              <div className="pb-3">
                <h4 className="text-sm font-semibold text-brand-cyan-dark">This appointment only</h4>
                <p className="whitespace-pre-wrap leading-snug">{current.notes}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className={`${card} pt-2.5`} aria-label="Appointments">
        <dl className="flex justify-between gap-3 text-sm text-ink-muted">
          <div>
            <dt>{current ? ["Today", current.slot].filter(Boolean).join(" · ") : "Last groom"}</dt>
            {(current || last) && (
              <dd className="font-bold text-base sm:text-lg text-brand-ink">{serviceName((current || last).service)}</dd>
            )}
            {(!current || date) && (
              <dd>{current && "Last groom · "}<span>{formatBookingDate(date)}</span>{!current && elapsed && <span> · {elapsed}</span>}</dd>
            )}
          </div>
          <div className="text-right shrink-0">
            <dt>Usual price</dt>
            <dd className="text-lg font-bold text-brand-ink tabular-nums">
              {dog.customPrice != null ? formatGBP(poundsToPence(dog.customPrice)) : "Guide price"}
            </dd>
          </div>
        </dl>
        {estimate && (
          <div className="mt-2 border-t border-brand-paper-line pt-2 text-sm text-ink-muted">
            <span className="font-semibold text-brand-ink">{estimate.overdue ? "Past estimated return" : "Estimated return"} · {estimate.label}</span>
            <div>Usually every {estimate.frequency}</div>
          </div>
        )}
        <div className={`flex flex-col sm:flex-row sm:gap-3 pt-2 ${repeat && !manage ? "sm:pb-3" : "pb-3"}`}>
          {(manage || onBook) && (
            <button type="button" onClick={manage ? () => onOpenBooking(appointment.id, appointment) : onBook}
              className="grow rounded-full flex items-center justify-center gap-2 min-h-11 px-3 py-2 text-base max-[360px]:text-sm font-bold bg-action text-on-action hover:bg-brand-yellow-dark cursor-pointer transition-colors">
              {manage ? (
                <>{current ? (collecting ? "Open collection details" : "Open current appointment") : `Manage appointment · ${formatBookingDate(upcoming.date)} ${upcoming.slot || ""}`}<ChevronRight size={18} /></>
              ) : <><CalendarPlus size={18} />New appointment</>}
            </button>
          )}
          {repeat && !manage && (
            <button type="button" onClick={() => onRepeat(last)}
              className="inline-flex items-center justify-center gap-2 px-3 min-h-11 text-sm font-semibold text-brand-cyan rounded-full sm:border sm:border-brand-cyan cursor-pointer hover:bg-sd-sky-tint">
              <RotateCcw size={16} aria-hidden="true" />Book same service
            </button>
          )}
        </div>
      </section>

      <section className={`${card} pt-2`}>
        <h3 className="font-bold text-base">Customer</h3>
        <div className="flex flex-wrap items-center justify-between gap-1 pb-2">
          <div>
            {onOpenOwner ? (
              <button type="button" onClick={onOpenOwner} className="block min-h-11 text-left cursor-pointer text-brand-cyan hover:underline">
                <span className="flex items-center gap-1 text-base font-semibold [overflow-wrap:anywhere]">{customer}<ChevronRight size={16} /></span>
                {owner?.phone && <span className="block text-sm text-slate-700 tabular-nums">{formatPhoneForDisplay(owner.phone)}</span>}
              </button>
            ) : customer}
          </div>
          {owner?.phone && (
            <div className="flex flex-wrap gap-2">
              <a className={contact} href={telLink(owner.phone)}><Phone size={16} />Call</a>
              <a className={contact} href={waLink(owner.phone)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} />WhatsApp</a>
            </div>
          )}
        </div>
        {children}
      </section>
    </>
  );
}

export function AboutDog({ dog }) {
  return (
    <details className={card}>
      <summary className="group flex min-h-13 items-center justify-between font-bold cursor-pointer list-none">
        <span className="flex items-center gap-2"><Info className="text-brand-cyan" size={17} />About {titleCase(dog.name)}</span><ChevronDown className="group-open:rotate-180" size={18} />
      </summary>
      <dl className="text-sm divide-y divide-slate-100">
        {[
          ["Sex", titleCase(dog.sex)],
          ["Colour & markings", dog.colour],
          ["Neutered", dog.neutered == null ? "Unknown" : dog.neutered ? "Yes" : "No"],
          ["Microchip", dog.microchip],
          ["Vet", dog.vet],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-slate-600">{label}</dt>
            <dd className="font-semibold text-right">{value || "Not recorded"}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
