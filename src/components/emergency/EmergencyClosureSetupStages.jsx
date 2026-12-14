import { useState } from "react";
import { AlertTriangle, CalendarCheck2, CheckCircle2, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Select,
  Textarea,
  ToggleChip,
} from "../ui";
import {
  EMERGENCY_REASON_OPTIONS,
  FLAG_REASON_LABELS,
  formatDateUk,
  formatEmergencyReason,
} from "../../engine/emergencyRebooking";

export function EmergencyClosureSetupStages({
  stage,
  onChangeStage,
  closureDate,
  onChangeClosureDate,
  reasonCode,
  onChangeReasonCode,
  internalNote,
  onChangeInternalNote,
  replacementDates,
  onChangeReplacementDates,
  allowPartialManualResolution,
  onTogglePartialManualResolution,
  preview,
  loading,
  busy,
  onActivate,
}) {
  const [candidateDate, setCandidateDate] = useState("");
  const [confirmActivation, setConfirmActivation] = useState(false);

  const assessments = preview?.replacementDateAssessments ?? [];
  const selectedByDate = new Map(replacementDates.map((d) => [d.date, d]));

  const hasInvalidReplacementDate =
    replacementDates.length === 0 ||
    replacementDates.length > 3 ||
    assessments.some((a) => !a.validBaseDate) ||
    assessments.some((a) => a.wasNormallyClosed && !selectedByDate.get(a.date)?.staffingAuthorised);

  const blockedByInsufficientCapacity =
    Boolean(preview) &&
    (preview?.totalAffectedDogs ?? 0) > 0 &&
    !preview?.capacitySufficient &&
    !allowPartialManualResolution;

  const blockedByExistingActive = Boolean(preview?.existingActiveClosureId);

  const handleAddReplacementDate = () => {
    if (!candidateDate || replacementDates.length >= 3) return;
    if (replacementDates.some((d) => d.date === candidateDate)) {
      setCandidateDate("");
      return;
    }
    onChangeReplacementDates([...replacementDates, { date: candidateDate }]);
    setCandidateDate("");
  };

  const handleRemoveDate = (date) => {
    onChangeReplacementDates(replacementDates.filter((d) => d.date !== date));
  };

  const handleUpdateDateAuth = (date, patch) => {
    onChangeReplacementDates(
      replacementDates.map((d) => (d.date === date ? { ...d, ...patch } : d)),
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <ToggleChip
          pressed={stage === "closure"}
          tone="ink"
          onClick={() => onChangeStage("closure")}
        >
          1. Select closure
        </ToggleChip>
        <ToggleChip
          pressed={stage === "dates"}
          tone="ink"
          onClick={() => onChangeStage("dates")}
        >
          2. Replacement dates
        </ToggleChip>
        <ToggleChip
          pressed={stage === "review"}
          tone="ink"
          onClick={() => onChangeStage("review")}
        >
          3. Review and confirm
        </ToggleChip>
      </div>

      {stage === "closure" && (
        <div className="flex flex-col gap-4">
          <Card padding="compact" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-brand-ink">Full-day emergency closure</div>
              <Badge tone="warning" variant="soft">Full-day closures only (v1)</Badge>
            </div>
            <p className="text-caption text-ink-muted m-0">
              Select the date that must close unexpectedly. Completed, cancelled and no-show appointments are
              excluded automatically; already-started or unusual appointments are flagged for manual review.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Closure date" required>
                <Input
                  type="date"
                  value={closureDate}
                  onChange={(e) => {
                    setConfirmActivation(false);
                    onChangeClosureDate(e.target.value);
                  }}
                />
              </Field>
              <Field label="Closure reason" required>
                <Select
                  value={reasonCode}
                  onChange={(e) => onChangeReasonCode(e.target.value)}
                >
                  {EMERGENCY_REASON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Internal explanation (staff only)" hint="Never sent to customers.">
              <Textarea
                rows={2}
                value={internalNote}
                maxLength={1000}
                placeholder="e.g. Second groomer unwell; closing salon for full day"
                onChange={(e) => onChangeInternalNote(e.target.value)}
              />
            </Field>
          </Card>

          {blockedByExistingActive && (
            <Card padding="compact" className="border-red-300 bg-red-50 flex items-center gap-2 text-xs font-semibold text-red-800">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>An active Emergency Rebooking closure already exists for {formatDateUk(closureDate)}.</span>
            </Card>
          )}

          {loading ? (
            <div className="text-xs text-ink-muted py-4 text-center">
              Loading appointments for {formatDateUk(closureDate)}…
            </div>
          ) : preview ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand" variant="soft">
                  {preview.totalAffectedVisits} visit{preview.totalAffectedVisits === 1 ? "" : "s"} needing rearrangement
                </Badge>
                <Badge tone="info" variant="soft">
                  {preview.totalAffectedDogs} dog{preview.totalAffectedDogs === 1 ? "" : "s"} affected
                </Badge>
                {preview.flaggedReviewCount > 0 && (
                  <Badge tone="warning" variant="soft">
                    {preview.flaggedReviewCount} flagged for staff review
                  </Badge>
                )}
                {preview.excludedBookings.length > 0 && (
                  <Badge tone="neutral" variant="soft">
                    {preview.excludedBookings.length} completed/cancelled/no-show excluded
                  </Badge>
                )}
              </div>

              {preview.affectedVisits.length === 0 ? (
                <EmptyState
                  title="No active appointments require customer displacement"
                  description="You can still activate the closure to mark the day closed safely; unused replacement reservations will release automatically."
                />
              ) : (
                <div className="flex flex-col gap-2">
                  {preview.affectedVisits.map((visit) => (
                    <Card key={visit.visitId} padding="compact" className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-bold text-brand-ink">
                          {visit.humanName || "Customer"} · {visit.dogCount} dog{visit.dogCount === 1 ? "" : "s"}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {visit.warnings.map((w) => (
                            <Badge key={w} tone="warning" variant="outline" size="xs">
                              {w.replaceAll("_", " ")}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        {visit.lines.map((line) => (
                          <div key={line.bookingId} className="flex flex-wrap items-center justify-between text-xs text-slate-700 gap-2">
                            <span>
                              <strong>{line.slot}</strong> · {line.dogName} ({line.size}) · {line.service}
                            </span>
                            <span className="text-ink-muted">
                              {line.status}
                              {line.payment ? ` · ${line.payment}` : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {preview.flaggedVisits.length > 0 && (
                <Card padding="compact" className="border-feedback-warning bg-feedback-warning-tint flex flex-col gap-2">
                  <div className="text-xs font-bold text-feedback-warning-ink">
                    Flagged states requiring staff review
                  </div>
                  {preview.flaggedVisits.map((flag, idx) => (
                    <div key={flag.visitId ?? `flag-${idx}`} className="text-xs text-feedback-warning-ink">
                      <strong>{flag.humanName || "Customer"}</strong> ({flag.firstSlot}):{" "}
                      {FLAG_REASON_LABELS[flag.flagReason] ?? flag.flagReason}
                    </div>
                  ))}
                </Card>
              )}

              {preview.excludedBookings.length > 0 && (
                <Card padding="compact" className="flex flex-col gap-1">
                  <div className="text-xs font-bold text-slate-700">
                    Excluded bookings (not displaced)
                  </div>
                  {preview.excludedBookings.map((ex) => (
                    <div key={ex.bookingId} className="text-xs text-ink-muted">
                      {ex.slot} · {ex.dogName} ({ex.humanName || "Customer"}) — {ex.status}
                    </div>
                  ))}
                </Card>
              )}
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="primary"
              disabled={!closureDate || blockedByExistingActive || loading}
              onClick={() => onChangeStage("dates")}
            >
              Next: Select replacement dates
            </Button>
          </div>
        </div>
      )}

      {stage === "dates" && (
        <div className="flex flex-col gap-4">
          <Card padding="compact" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-brand-ink">
                Reserve 1 to 3 replacement dates
              </div>
              <Badge tone="info" variant="soft">
                {replacementDates.length} / 3 selected
              </Badge>
            </div>
            <p className="text-caption text-ink-muted m-0">
              Selected dates become private to this emergency closure on the server. Ordinary online bookings
              cannot use these dates until every displaced visit is resolved.
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <div className="flex-1 min-w-44">
                <Field label="Add replacement date">
                  <Input
                    type="date"
                    value={candidateDate}
                    disabled={replacementDates.length >= 3}
                    onChange={(e) => setCandidateDate(e.target.value)}
                  />
                </Field>
              </div>
              <Button
                variant="strong"
                size="md"
                iconLeft={<Plus size={15} aria-hidden="true" />}
                disabled={!candidateDate || replacementDates.length >= 3}
                onClick={handleAddReplacementDate}
              >
                Add date
              </Button>
            </div>
          </Card>

          {replacementDates.length === 0 ? (
            <EmptyState
              title="No replacement dates chosen yet"
              description="Add between one and three future dates to check remaining capacity and staffing rules."
            />
          ) : (
            <div className="flex flex-col gap-2">
              {replacementDates.map((sel) => {
                const assessment = assessments.find((a) => a.date === sel.date);
                return (
                  <Card key={sel.date} padding="compact" className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-brand-ink">{formatDateUk(sel.date)}</span>
                        {assessment && assessment.validBaseDate && !assessment.wasNormallyClosed && (
                          <Badge tone="success" variant="soft">Open diary day</Badge>
                        )}
                        {assessment?.wasNormallyClosed && (
                          <Badge tone="warning" variant="soft">Normally closed — requires staffing auth</Badge>
                        )}
                        {assessment && !assessment.validBaseDate && (
                          <Badge tone="danger" variant="soft">
                            Unavailable ({assessment.reasons.join(", ").replaceAll("_", " ")})
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${sel.date}`}
                        iconLeft={<Trash2 size={13} aria-hidden="true" />}
                        onClick={() => handleRemoveDate(sel.date)}
                      >
                        Remove
                      </Button>
                    </div>

                    {assessment && (
                      <div className="flex flex-wrap gap-3 text-xs text-slate-700">
                        <span>
                          Existing bookings preserved: <strong>{assessment.existingBookingsCount}</strong>
                        </span>
                        <span>
                          Remaining daily spaces: <strong>{assessment.remainingDailyCapacity}</strong> / {assessment.dailyDogCap}
                        </span>
                        <span>
                          Large dogs can fit: <strong>{assessment.largeDogCanFit ? "Yes" : "No"}</strong>
                        </span>
                        {assessment.blockedSeatsCount > 0 && (
                          <span>Staff-blocked seats: {assessment.blockedSeatsCount}</span>
                        )}
                      </div>
                    )}

                    {assessment?.wasNormallyClosed && assessment.validBaseDate && (
                      <div className="flex flex-col gap-2 border-t border-slate-200 pt-2">
                        <ToggleChip
                          pressed={Boolean(sel.staffingAuthorised)}
                          tone="ink"
                          onClick={() =>
                            handleUpdateDateAuth(sel.date, {
                              staffingAuthorised: !sel.staffingAuthorised,
                            })
                          }
                        >
                          Confirm staffing and salon opening for {formatDateUk(sel.date)}
                        </ToggleChip>
                        {sel.staffingAuthorised && (
                          <Input
                            size="sm"
                            value={sel.staffingNote ?? ""}
                            placeholder="Optional staffing cover note (e.g. Extra Thursday cover confirmed)"
                            onChange={(e) =>
                              handleUpdateDateAuth(sel.date, { staffingNote: e.target.value })
                            }
                          />
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}

          {preview && replacementDates.length > 0 && (
            <Card
              padding="compact"
              className={`flex flex-col gap-2 ${
                preview.capacitySufficient ? "border-brand-green-300" : "border-feedback-warning bg-feedback-warning-tint"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span>
                  Capacity check: {preview.totalRemainingCapacity} remaining place
                  {preview.totalRemainingCapacity === 1 ? "" : "s"} for {preview.totalAffectedDogs} displaced dog
                  {preview.totalAffectedDogs === 1 ? "" : "s"}
                </span>
                {preview.capacitySufficient ? (
                  <Badge tone="success" variant="soft">Capacity sufficient</Badge>
                ) : (
                  <Badge tone="warning" variant="soft">Insufficient capacity</Badge>
                )}
              </div>
              {!preview.capacitySufficient && preview.totalAffectedDogs > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs text-feedback-warning-ink m-0">
                    The chosen replacement dates cannot hold every displaced dog automatically. Add more dates,
                    or opt in explicitly to resolve remaining visits manually by phone.
                  </p>
                  <ToggleChip
                    pressed={allowPartialManualResolution}
                    tone="ink"
                    onClick={() => onTogglePartialManualResolution(!allowPartialManualResolution)}
                  >
                    Allow activation with manual resolution for overflow visits
                  </ToggleChip>
                </div>
              )}
            </Card>
          )}

          <div className="flex justify-between gap-2 pt-2">
            <Button variant="ghost" onClick={() => onChangeStage("closure")}>
              Back
            </Button>
            <Button
              variant="primary"
              disabled={
                hasInvalidReplacementDate ||
                blockedByInsufficientCapacity ||
                blockedByExistingActive ||
                loading
              }
              onClick={() => onChangeStage("review")}
            >
              Next: Review and confirm
            </Button>
          </div>
        </div>
      )}

      {stage === "review" && (
        <div className="flex flex-col gap-4">
          <Card padding="compact" className="flex flex-col gap-3">
            <div className="text-sm font-bold text-brand-ink flex items-center gap-2">
              <CalendarCheck2 size={16} aria-hidden="true" />
              <span>Emergency closure activation summary</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
              <div>
                <span className="text-ink-muted">Day being closed:</span>{" "}
                <strong>{formatDateUk(closureDate)}</strong>
              </div>
              <div>
                <span className="text-ink-muted">Reason:</span>{" "}
                <strong>{formatEmergencyReason(reasonCode)}</strong>
              </div>
              <div>
                <span className="text-ink-muted">Affected visits &amp; dogs:</span>{" "}
                <strong>
                  {preview?.totalAffectedVisits ?? 0} visits ({preview?.totalAffectedDogs ?? 0} dogs)
                </strong>
              </div>
              <div>
                <span className="text-ink-muted">Flagged for staff attention:</span>{" "}
                <strong>{preview?.flaggedReviewCount ?? 0}</strong>
              </div>
              <div>
                <span className="text-ink-muted">Reserved replacement dates:</span>{" "}
                <strong>{replacementDates.map((d) => formatDateUk(d.date)).join(", ")}</strong>
              </div>
              <div>
                <span className="text-ink-muted">Combined capacity:</span>{" "}
                <strong>
                  {preview?.totalRemainingCapacity ?? 0} open spaces (existing appointments preserved)
                </strong>
              </div>
            </div>

            {internalNote && (
              <div className="text-xs text-slate-700 border-t border-slate-200 pt-2">
                <span className="text-ink-muted">Internal note:</span> {internalNote}
              </div>
            )}

            <div className="rounded-tile border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
              <strong>Two-step messaging safety:</strong> Activating the closure marks{" "}
              {formatDateUk(closureDate)} as closed and locks the replacement dates exclusively for these
              affected customers. No WhatsApp or SMS messages will be sent until you review and confirm them
              separately on the management dashboard.
            </div>

            <ToggleChip
              pressed={confirmActivation}
              tone="cyan"
              onClick={() => setConfirmActivation((prev) => !prev)}
            >
              I confirm activating this full-day emergency closure and reserving these dates
            </ToggleChip>
          </Card>

          <div className="flex justify-between gap-2 pt-2">
            <Button variant="ghost" onClick={() => onChangeStage("dates")}>
              Back
            </Button>
            <Button
              variant="danger"
              loading={busy}
              disabled={
                !confirmActivation ||
                hasInvalidReplacementDate ||
                blockedByInsufficientCapacity ||
                blockedByExistingActive
              }
              iconLeft={<CheckCircle2 size={15} aria-hidden="true" />}
              onClick={onActivate}
            >
              Activate emergency closure
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
