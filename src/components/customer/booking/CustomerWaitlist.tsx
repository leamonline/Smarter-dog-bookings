import { Button } from "../../ui/Button";
import { ToggleChip } from "../../ui/ToggleChip";
import { useNavigate } from "react-router-dom";
import "./waitlist.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BellRing } from "lucide-react";
import { SERVICES } from "../../../constants";
import {
  useCustomerWaitlist,
  type Waiting,
} from "../../../supabase/hooks/useCustomerWaitlist";

const dateLabel = (date: string) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-GB", {
    dateStyle: "full",
  });
const preferences = ["Any time", "Morning", "Afternoon"];

type Dog = { id: string; name: string };
function requestLabel(services: Record<string, string>, dogs: Dog[]) {
  return Object.entries(services)
    .map(([id, service]) =>
      [
        dogs.find((d) => d.id === id)?.name,
        SERVICES.find((s) => s.id === service)?.name,
      ]
        .filter(Boolean)
        .join(" · "),
    )
    .join(", ");
}

export function WaitlistDialog({
  date,
  entry,
  dogs,
  services,
  phone,
  save,
  close,
}: {
  date: string;
  entry?: Waiting;
  dogs: Dog[];
  services: Record<string, string>;
  phone?: string | null;
  save: (preference?: string) => Promise<void>;
  close: () => void;
}) {
  const [managing] = useState(!!entry);
  const dialog = useRef<HTMLDialogElement>(null);
  const [preference, choose] = useState(entry?.preference ?? "Any time");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [done, finish] = useState("");
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  async function submit(remove = false) {
    if (pending) return;
    setPending(true);
    setError(false);
    try {
      await save(remove ? undefined : preference);
      finish(
        remove
          ? "You’ve left the waitlist"
          : entry
            ? "Preference saved"
            : "You’re on the waitlist!",
      );
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <dialog
      className="waiting-dialog"
      ref={dialog}
      aria-labelledby="waiting-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) close();
      }}
    >
      <BellRing aria-hidden="true" size={28} />
      <h2 id="waiting-title" aria-live="polite">
        {done || (entry ? "Manage your waitlist" : "This day is fully booked")}
      </h2>
      <strong>{dateLabel(date)}</strong>
      <p>{requestLabel(entry?.services ?? services, dogs)}</p>
      {!done && (
        <>
          {!entry?.until && (
            <p>
              We’ll contact you
              {phone ? " on the number ending " + phone.slice(-4) : ""} if a
              suitable time opens up. Joining doesn’t guarantee a booking.
            </p>
          )}
          {!entry?.until && (
            <fieldset disabled={pending}>
              <legend>When can you drop off?</legend>
              {preferences.map((value) => (
                <ToggleChip
                  key={value}
                  pressed={value === preference}
                  onClick={() => choose(value)}
                >
                  {value}
                </ToggleChip>
              ))}
            </fieldset>
          )}
          {error && (
            <p role="alert">
              We couldn’t save that change. Check your waitlist and try again.
            </p>
          )}
          {!entry?.until && (
            <Button variant="unstyled"
              disabled={pending}
              className="wizard-btn wizard-btn--primary"
              onClick={() => submit()}
            >
              {pending
                ? "Saving…"
                : entry
                  ? "Save preference"
                  : "Join the waitlist"}
            </Button>
          )}
          {entry && (
            <Button variant="unstyled" disabled={pending} onClick={() => submit(true)}>
              Leave waitlist
            </Button>
          )}
        </>
      )}
      {done && !managing && (
        <p>
          {preference} · We’ll contact you if a space opens up. You can still
          book another date.
        </p>
      )}
      <Button variant="unstyled" disabled={pending} onClick={close}>
        {managing ? "Close" : "Find another date"}
      </Button>
    </dialog>
  );
}

type VisitLine = {
  id: string;
  bookingDate: string;
  dogId: string;
  service: string;
  groupId?: string;
  staffCapacityOverride?: boolean;
};
const isHeld = (entry: Waiting) =>
  Boolean(entry.time && entry.until && Date.parse(entry.until) > Date.now());

/**
 * `children` are the appointments. A held time runs out, so it goes above
 * them; an ordinary waitlist entry can wait below.
 */
export function CustomerWaitlist({
  humanId,
  dogs,
  upcoming = [],
  children,
}: {
  humanId: string;
  dogs: Dog[];
  upcoming?: VisitLine[];
  children?: ReactNode;
}) {
  const navigate = useNavigate();
  const { entries, change, failed, reload } = useCustomerWaitlist(humanId);
  const [editing, edit] = useState<Waiting>();
  if (!entries.length && !failed && !editing) return <>{children}</>;
  const offerFirst = entries.some(isHeld);
  const waitlist = (
    <section className="portal-section--full rounded-2xl bg-white p-5">
      <h2 className="font-display text-xl font-bold">Your waitlist</h2>
      {failed && (
        <Button variant="unstyled" onClick={reload}>Couldn’t load waitlist. Retry</Button>
      )}
      {entries.map((e) => {
        const active = isHeld(e);
        const later = upcoming.find((line) => {
          if (line.bookingDate <= e.date) return false;
          const group = line.groupId
            ? upcoming.filter(
                (b) =>
                  b.groupId === line.groupId &&
                  b.bookingDate === line.bookingDate,
              )
            : [line];
          return (
            group.length === Object.keys(e.services).length &&
            group.every(
              (b) =>
                !b.staffCapacityOverride && e.services[b.dogId] === b.service,
            )
          );
        });
        return (
          <div
            key={e.id}
            className="flex flex-wrap justify-between items-center gap-2 py-3"
          >
            <div>
              <strong>{dateLabel(e.date)}</strong> · {e.preference}
              <p>{requestLabel(e.services, dogs)}</p>
              {active && e.until ? (
                <>
                  <p>
                    Drop-off at {e.time} · Held until{" "}
                    {new Date(e.until).toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Europe/London",
                    })}{" "}
                    UK time
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                  {later && (
                    <Button variant="unstyled"
                      className="portal-btn portal-btn--cta"
                      onClick={() =>
                        navigate(
                          "/new?offer=" + e.id + "&reschedule=" + later.id,
                        )
                      }
                    >
                      Move my {dateLabel(later.bookingDate)} booking
                    </Button>
                  )}
                  <Button variant="unstyled"
                    className="portal-btn portal-btn--secondary"
                    onClick={() => navigate("/new?offer=" + e.id)}
                  >
                    Review as a new booking
                  </Button>
                  </div>
                </>
              ) : e.until ? (
                "Offer ended"
              ) : (
                "Waiting for availability"
              )}
            </div>
            <Button variant="unstyled"
              className="portal-btn portal-btn--secondary"
              onClick={() => edit(e)}
            >
              Manage waitlist
            </Button>
          </div>
        );
      })}
      {editing && (
        <WaitlistDialog
          entry={editing}
          date={editing.date}
          dogs={dogs}
          services={{}}
          save={(p) => change(editing.id, p)}
          close={() => edit(undefined)}
        />
      )}
    </section>
  );
  return (
    <>
      {offerFirst && waitlist}
      {children}
      {!offerFirst && waitlist}
    </>
  );
}
