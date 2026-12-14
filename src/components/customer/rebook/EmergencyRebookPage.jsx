import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Calendar, CheckCircle2, Clock, PhoneCall } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  ErrorBanner,
  Field,
  LoadingSpinner,
  Select,
  Textarea,
  ToggleChip,
} from "../../ui";
import { CenteredScreen, PortalCard } from "../../ui/PageShell.jsx";
import { SALON_SLOTS } from "../../../constants/salon";
import {
  computeEligibleSlotsForVisit,
  formatDateUk,
} from "../../../engine/emergencyRebooking";
import { useCustomerEmergencyRebooking } from "../../../supabase/hooks/useCustomerEmergencyRebooking";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";

/**
 * @param {{ enabledOverride?: boolean }} [props]
 */
export function EmergencyRebookPage(props = {}) {
  const { enabledOverride } = props;
  const { token = "" } = useParams();
  useDocumentTitle("customer", "in");

  const {
    resolution,
    loading,
    submitting,
    error,
    clearError,
    submitRebook,
    submitDeclineDates,
  } = useCustomerEmergencyRebooking(token, { enabledOverride });

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlots, setSelectedSlots] = useState({});
  const [showDeclineForm, setShowDeclineForm] = useState(false);
  const [declineNote, setDeclineNote] = useState("");
  const idempotencyKeyRef = useRef(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `rebook-${Date.now()}`,
  );

  const activeResolution = resolution?.status === "active" ? resolution : null;

  const dateComputations = useMemo(() => {
    if (!activeResolution) return new Map();
    const map = new Map();
    for (const dateEntry of activeResolution.reservedDates) {
      map.set(
        dateEntry.date,
        computeEligibleSlotsForVisit({
          date: dateEntry.date,
          activeSlots: dateEntry.activeSlots,
          occupancy: dateEntry.occupancy,
          overrides: dateEntry.overrides,
          blockedSlots: activeResolution.blockedSlots,
          dailyDogCap: activeResolution.dailyDogCap,
          lines: activeResolution.lines,
        }),
      );
    }
    return map;
  }, [activeResolution]);

  useEffect(() => {
    if (!activeResolution) return;
    if (selectedDate && activeResolution.reservedDates.some((d) => d.date === selectedDate)) {
      return;
    }
    const firstSuitable = activeResolution.reservedDates.find(
      (d) => dateComputations.get(d.date)?.canFitWholeVisit,
    );
    const fallbackDate = firstSuitable?.date || activeResolution.reservedDates[0]?.date || "";
    if (fallbackDate) setSelectedDate(fallbackDate);
  }, [activeResolution, dateComputations, selectedDate]);

  useEffect(() => {
    if (!activeResolution || !selectedDate) return;
    const comp = dateComputations.get(selectedDate);
    if (!comp) return;
    setSelectedSlots((prev) => {
      const next = { ...prev };
      for (const line of activeResolution.lines) {
        const eligible = comp.slotsByDogId[line.dogId] ?? [];
        if (!eligible.includes(next[line.bookingId])) {
          next[line.bookingId] = eligible[0] ?? "";
        }
      }
      return next;
    });
  }, [activeResolution, dateComputations, selectedDate]);

  if (loading) {
    return (
      <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
        <LoadingSpinner label="Checking your invitation…" />
      </CenteredScreen>
    );
  }

  if (!resolution || resolution.status === "unavailable") {
    return (
      <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
        <PortalCard className="max-w-lg w-full">
          <div className="flex flex-col gap-3 text-center py-4">
            <h1 className="font-display text-xl font-bold text-brand-ink m-0">
              Rebooking link unavailable
            </h1>
            <p className="text-sm text-ink-muted m-0">
              This invitation link is no longer active or cannot be used. Please contact Smarter Dog Grooming
              Salon and we will be happy to arrange a suitable appointment for you.
            </p>
          </div>
        </PortalCard>
      </CenteredScreen>
    );
  }

  if (resolution.status === "rebooked") {
    return (
      <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
        <PortalCard className="max-w-lg w-full">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-brand-green-800">
              <CheckCircle2 size={22} aria-hidden="true" />
              <h1 className="font-display text-xl font-bold m-0">Appointment confirmed</h1>
            </div>
            <p className="text-sm text-slate-700 m-0">
              Thank you, {resolution.customerFirstName}. Your replacement appointment has been reserved for{" "}
              <strong>{formatDateUk(resolution.replacementDate)}</strong>.
            </p>
            <Card padding="compact" className="flex flex-col gap-2">
              {resolution.originalLines.map((line, idx) => (
                <div key={line.bookingId} className="flex justify-between text-xs text-slate-700">
                  <span>
                    <strong>{line.dogName}</strong> · {line.service}
                  </span>
                  <span className="font-bold">
                    {resolution.replacementSlots[idx] || resolution.replacementSlots[0]}
                  </span>
                </div>
              ))}
            </Card>
            <p className="text-xs text-ink-muted m-0">
              Your existing deposit and booking details have been carried across — no extra deposit is required.
            </p>
          </div>
        </PortalCard>
      </CenteredScreen>
    );
  }

  if (resolution.status === "declined") {
    return (
      <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
        <PortalCard className="max-w-lg w-full">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-brand-ink">
              <PhoneCall size={20} aria-hidden="true" />
              <h1 className="font-display text-xl font-bold m-0">We have let the salon know</h1>
            </div>
            <p className="text-sm text-slate-700 m-0">
              Thank you, {resolution.customerFirstName}. We have recorded that none of the offered replacement
              dates suit you, and our team will contact you directly to find an alternative appointment for{" "}
              {resolution.originalLines.map((l) => l.dogName).join(" & ")}.
            </p>
          </div>
        </PortalCard>
      </CenteredScreen>
    );
  }

  const currentComp = selectedDate ? dateComputations.get(selectedDate) : null;
  const allDogsHaveSlot =
    Boolean(currentComp?.canFitWholeVisit) &&
    resolution.lines.every((line) => Boolean(selectedSlots[line.bookingId]));

  return (
    <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
      <PortalCard className="max-w-xl w-full">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Badge tone="warning" variant="soft" className="self-start">
              Priority Emergency Rebooking
            </Badge>
            <h1 className="font-display text-xl font-bold text-brand-ink m-0">
              Hi {resolution.customerFirstName}, choose a replacement appointment
            </h1>
            <p className="text-sm text-slate-700 m-0">
              Due to an unexpected salon closure on{" "}
              <strong>{formatDateUk(resolution.closureDate)}</strong>, we need to move your grooming
              appointment. We have reserved priority spaces exclusively for affected customers.
            </p>
          </div>

          {error && (
            <ErrorBanner
              title="Could not confirm that slot"
              message={error}
              onClose={clearError}
              retry={undefined}
            />
          )}

          {/* Original appointment details */}
          <Card padding="compact" className="flex flex-col gap-1.5">
            <div className="text-xs font-bold text-ink-muted uppercase">Original appointment</div>
            {resolution.lines.map((line) => (
              <div key={line.bookingId} className="flex flex-wrap justify-between gap-2 text-xs text-slate-700">
                <span>
                  <strong>{line.dogName}</strong>
                  {line.breed ? ` (${line.breed})` : ""} · {line.service}
                </span>
                <span>
                  {formatDateUk(resolution.closureDate)} at {line.slot}
                </span>
              </div>
            ))}
          </Card>

          {/* Authorised replacement date selector */}
          <div className="flex flex-col gap-2">
            <div className="text-sm font-bold text-brand-ink flex items-center gap-1.5">
              <Calendar size={15} aria-hidden="true" />
              <span>1. Choose one of your reserved dates</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {resolution.reservedDates.map((d) => {
                const comp = dateComputations.get(d.date);
                return (
                  <ToggleChip
                    key={d.date}
                    pressed={selectedDate === d.date}
                    tone="cyan"
                    disabled={!comp?.canFitWholeVisit}
                    onClick={() => {
                      clearError();
                      setShowDeclineForm(false);
                      setSelectedDate(d.date);
                    }}
                  >
                    {formatDateUk(d.date)}
                    {!comp?.canFitWholeVisit ? " (Full)" : ""}
                  </ToggleChip>
                );
              })}
            </div>
          </div>

          {/* Per-dog time selection */}
          {selectedDate && currentComp && (
            <div className="flex flex-col gap-3">
              <div className="text-sm font-bold text-brand-ink flex items-center gap-1.5">
                <Clock size={15} aria-hidden="true" />
                <span>2. Choose an appointment time</span>
              </div>

              {!currentComp.canFitWholeVisit ? (
                <Card padding="compact" className="text-xs text-slate-700">
                  {currentComp.reasonIfUnavailable || "No suitable slots remain on this date."}
                </Card>
              ) : (
                <div className="flex flex-col gap-2">
                  {resolution.lines.map((line) => {
                    const options = currentComp.slotsByDogId[line.dogId] ?? SALON_SLOTS;
                    return (
                      <Field
                        key={line.bookingId}
                        label={`Time for ${line.dogName} (${line.service})`}
                      >
                        <Select
                          size="portal"
                          value={selectedSlots[line.bookingId] || ""}
                          onChange={(e) => {
                            clearError();
                            setSelectedSlots((prev) => ({
                              ...prev,
                              [line.bookingId]: e.target.value,
                            }));
                          }}
                        >
                          {options.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </Select>
                      </Field>
                    );
                  })}

                  <Button
                    variant="primary"
                    fullWidth
                    loading={submitting}
                    disabled={!allDogsHaveSlot}
                    onClick={() =>
                      submitRebook(
                        selectedDate,
                        resolution.lines.map((l) => ({
                          bookingId: l.bookingId,
                          dogId: l.dogId,
                          slot: selectedSlots[l.bookingId],
                        })),
                        idempotencyKeyRef.current,
                      )
                    }
                  >
                    Confirm replacement appointment
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Decline offered dates escape hatch */}
          <div className="border-t border-slate-200 pt-3 flex flex-col gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeclineForm((prev) => !prev)}
            >
              None of these dates work
            </Button>

            {showDeclineForm && (
              <Card padding="compact" className="flex flex-col gap-2">
                <Field label="Any preferred days or notes for the salon (optional)">
                  <Textarea
                    rows={2}
                    maxLength={500}
                    value={declineNote}
                    placeholder="e.g. Away until the following Monday"
                    onChange={(e) => setDeclineNote(e.target.value)}
                  />
                </Field>
                <Button
                  variant="strong"
                  loading={submitting}
                  onClick={() => submitDeclineDates(declineNote.trim() || undefined)}
                >
                  Ask the salon to contact me
                </Button>
              </Card>
            )}
          </div>
        </div>
      </PortalCard>
    </CenteredScreen>
  );
}
