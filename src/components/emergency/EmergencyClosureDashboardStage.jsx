import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Send,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Select,
  ToggleChip,
} from "../ui";
import { SALON_SLOTS } from "../../constants/salon";
import {
  formatDateUk,
  formatEmergencyReason,
  RESOLUTION_OUTCOME_OPTIONS,
} from "../../engine/emergencyRebooking";

// "Staff only" is a normally closed day opened for replacements that still
// holds replacement bookings after the closure ended: open for those bookings
// and staff, never for ordinary online booking.
const RESERVATION_STATUS_LABEL = {
  active: "Reserved",
  retained_staff_only: "Staff only",
  released: "Released",
};

function matchesFilter(visit, filter) {
  if (filter === "all") return true;
  if (filter === "awaiting_notification") {
    return (
      visit.resolutionStatus !== "resolved" &&
      visit.notifications.some((n) => n.state === "awaiting_approval")
    );
  }
  if (filter === "notification_pending") {
    return (
      visit.resolutionStatus !== "resolved" &&
      visit.notifications.some((n) => ["pending", "reserved", "sending"].includes(n.state))
    );
  }
  if (filter === "sent_or_delivered") {
    return (
      visit.resolutionStatus === "unresolved" &&
      visit.notifications.some((n) => ["sent", "delivered"].includes(n.state))
    );
  }
  if (filter === "delivery_failed") {
    return (
      visit.resolutionStatus !== "resolved" &&
      visit.notifications.some((n) => ["failed", "delivery_unknown"].includes(n.state))
    );
  }
  if (filter === "awaiting_response") {
    return (
      visit.resolutionStatus === "unresolved" &&
      visit.notifications.some((n) => ["sent", "delivered"].includes(n.state))
    );
  }
  if (filter === "rebooked") {
    return (
      visit.displacementState === "rebooked_by_customer" ||
      visit.displacementState === "rebooked_by_staff"
    );
  }
  if (filter === "none_suitable") return visit.resolutionStatus === "none_suitable";
  if (filter === "manual_assistance") return visit.resolutionStatus === "needs_manual_assistance";
  if (filter === "resolved") return visit.resolutionStatus === "resolved";
  return true;
}

function notificationTone(state) {
  if (state === "delivered" || state === "sent") return "success";
  if (state === "failed" || state === "delivery_unknown") return "danger";
  if (
    state === "awaiting_approval" ||
    state === "pending" ||
    state === "reserved" ||
    state === "sending"
  ) {
    return "warning";
  }
  return "neutral";
}

export function EmergencyClosureDashboardStage({
  closures,
  dashboard,
  busy,
  onSelectClosure,
  onApproveNotifications,
  onRetryOrReconcileNotification,
  onRebookVisit,
  onResolveVisit,
  onMarkManualAssistance,
  onViewAppointmentDate,
  onStartNewClosure,
}) {
  const [filter, setFilter] = useState("all");
  const [selectedVisitIds, setSelectedVisitIds] = useState(null);
  const [confirmSend, setConfirmSend] = useState(false);

  const [activeRebookVisitId, setActiveRebookVisitId] = useState(null);
  const [rebookDate, setRebookDate] = useState("");
  const [rebookSlots, setRebookSlots] = useState({});
  const [rebookOverride, setRebookOverride] = useState(false);
  const [rebookNote, setRebookNote] = useState("");

  const [activeResolveVisitId, setActiveResolveVisitId] = useState(null);
  const [resolveOutcome, setResolveOutcome] = useState("cancelled_by_agreement");
  const [resolveNote, setResolveNote] = useState("");
  const [cancelOriginalAsSalon, setCancelOriginalAsSalon] = useState(true);

  const [reconcilingNotifId, setReconcilingNotifId] = useState(null);
  const [reconcileEvidence, setReconcileEvidence] = useState("");
  const [reconcileReason, setReconcileReason] = useState("");

  if (!dashboard) {
    return (
      <EmptyState
        title="No emergency closures yet"
        description="Start a new Emergency Rebooking workflow to close a date and offer reserved replacement slots."
        action={
          <Button variant="primary" onClick={onStartNewClosure}>
            Start new emergency closure
          </Button>
        }
      />
    );
  }

  const awaitingVisits = dashboard.visits.filter(
    (v) =>
      v.resolutionStatus !== "resolved" &&
      v.notifications.some((n) => n.state === "awaiting_approval"),
  );
  const effectiveApprovedIds =
    selectedVisitIds ?? awaitingVisits.map((v) => v.id);

  const toggleVisitForApproval = (visitId) => {
    const current = new Set(effectiveApprovedIds);
    if (current.has(visitId)) current.delete(visitId);
    else current.add(visitId);
    setSelectedVisitIds([...current]);
  };

  const openRebookForm = (visit) => {
    const firstReserved =
      dashboard.reservations.find((r) => r.status === "active")?.reservedDate ||
      dashboard.reservations[0]?.reservedDate ||
      "";
    setActiveRebookVisitId(visit.id);
    setActiveResolveVisitId(null);
    setRebookDate(firstReserved);
    setRebookOverride(false);
    setRebookNote("");
    setRebookSlots(
      Object.fromEntries(visit.originalLines.map((l) => [l.bookingId, l.slot || SALON_SLOTS[0]])),
    );
  };

  const openResolveForm = (visit) => {
    setActiveResolveVisitId(visit.id);
    setActiveRebookVisitId(null);
    setResolveOutcome("cancelled_by_agreement");
    setResolveNote("");
    setCancelOriginalAsSalon(true);
  };

  const summaryBuckets = [
    { id: "all", label: "All visits", count: dashboard.summary.totalVisits },
    { id: "awaiting_notification", label: "Awaiting notification", count: dashboard.summary.awaitingNotification },
    { id: "notification_pending", label: "Notification pending", count: dashboard.summary.notificationPending },
    { id: "sent_or_delivered", label: "Message sent or delivered", count: dashboard.summary.messageSentOrDelivered },
    { id: "delivery_failed", label: "Delivery failed", count: dashboard.summary.deliveryFailed },
    { id: "awaiting_response", label: "Awaiting customer response", count: dashboard.summary.awaitingCustomerResponse },
    { id: "rebooked", label: "Rebooked", count: dashboard.summary.rebooked },
    { id: "none_suitable", label: "None of the dates suitable", count: dashboard.summary.noneSuitable },
    { id: "manual_assistance", label: "Needs manual assistance", count: dashboard.summary.needsManualAssistance },
    { id: "resolved", label: "Resolved", count: dashboard.summary.resolved },
  ];

  const visibleVisits = dashboard.visits.filter((v) => matchesFilter(v, filter));

  return (
    <div className="flex flex-col gap-4">
      <Card padding="compact" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {closures.length > 1 ? (
              <Select
                aria-label="Select emergency closure"
                size="sm"
                value={dashboard.closure.id}
                onChange={(e) => onSelectClosure(e.target.value)}
              >
                {closures.map((c) => (
                  <option key={c.id} value={c.id}>
                    {formatDateUk(c.closureDate)} — {formatEmergencyReason(c.reasonCode)} ({c.status})
                  </option>
                ))}
              </Select>
            ) : (
              <span className="text-sm font-bold text-brand-ink">
                {formatDateUk(dashboard.closure.closureDate)} — {formatEmergencyReason(dashboard.closure.reasonCode)}
              </span>
            )}
            <Badge
              tone={dashboard.closure.status === "resolved" ? "success" : "warning"}
              variant="soft"
            >
              {dashboard.closure.status === "resolved" ? "Resolved & auto-released" : "Active closure"}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewAppointmentDate(dashboard.closure.closureDate)}
            iconLeft={<ExternalLink size={13} aria-hidden="true" />}
          >
            View closed day
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dashboard.reservations.map((res) => (
            <Badge
              key={res.id}
              tone={res.status === "active" ? "brand" : "neutral"}
              variant="outline"
            >
              {formatDateUk(res.reservedDate)}: {RESERVATION_STATUS_LABEL[res.status] ?? "Released"}
            </Badge>
          ))}
        </div>

        {dashboard.closure.status === "resolved" && (
          <div className="rounded-tile border border-brand-green-300 bg-brand-green-100 px-3 py-2 text-xs text-brand-green-800 font-semibold flex items-center gap-2">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>
              All affected visits have been resolved. Unused reserved dates have been released automatically
              while preserving confirmed replacement appointments and independent closures.
            </span>
          </div>
        )}
      </Card>

      {dashboard.closure.status === "active" && awaitingVisits.length > 0 && (
        <Card padding="compact" className="border-sky-300 bg-sky-50 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-sky-950">
              Review and approve customer invitations ({awaitingVisits.length} awaiting approval)
            </div>
            <Badge tone="info" variant="outline">Separate confirmation required</Badge>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {awaitingVisits.map((v) => (
              <ToggleChip
                key={v.id}
                size="sm"
                tone="ink"
                pressed={effectiveApprovedIds.includes(v.id)}
                onClick={() => toggleVisitForApproval(v.id)}
              >
                {v.humanName || "Customer"} ({v.originalLines.map((l) => l.dogName).join(", ")})
              </ToggleChip>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <ToggleChip
              pressed={confirmSend}
              tone="cyan"
              onClick={() => setConfirmSend((prev) => !prev)}
            >
              Confirm sending WhatsApp invitations (with SMS fallback where eligible)
            </ToggleChip>
            <Button
              variant="primary"
              size="sm"
              loading={busy}
              disabled={!confirmSend || effectiveApprovedIds.length === 0}
              iconLeft={<Send size={14} aria-hidden="true" />}
              onClick={async () => {
                await onApproveNotifications(dashboard.closure.id, effectiveApprovedIds);
                setConfirmSend(false);
                setSelectedVisitIds(null);
              }}
            >
              Send approved invitations ({effectiveApprovedIds.length})
            </Button>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap gap-1.5" role="region" aria-label="Closure status filters">
        {summaryBuckets.map((bucket) => (
          <ToggleChip
            key={bucket.id}
            size="sm"
            tone="ink"
            pressed={filter === bucket.id}
            count={bucket.count}
            onClick={() => setFilter(bucket.id)}
          >
            {bucket.label}
          </ToggleChip>
        ))}
      </div>

      {visibleVisits.length === 0 ? (
        <EmptyState
          title="No visits match this filter"
          description="Choose another status filter above to view all displaced visits."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {visibleVisits.map((visit) => {
            const isResolved = visit.resolutionStatus === "resolved";
            const showRebook = activeRebookVisitId === visit.id;
            const showResolve = activeResolveVisitId === visit.id;
            return (
              <Card key={visit.id} padding="compact" className="flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-brand-ink">
                      {visit.humanName || "Customer"} ·{" "}
                      {visit.originalLines.map((l) => l.dogName).join(" & ")}
                    </div>
                    <div className="text-xs text-ink-muted">
                      Original: {formatDateUk(dashboard.closure.closureDate)} at{" "}
                      {visit.originalLines.map((l) => `${l.slot} (${l.service})`).join(", ")}
                    </div>
                    {visit.replacementDate && (
                      <div className="text-xs font-semibold text-brand-green-800 mt-0.5">
                        Replacement confirmed: {formatDateUk(visit.replacementDate)} at{" "}
                        {visit.replacementSlots.join(", ")}
                      </div>
                    )}
                    {visit.demoInvitationToken && (
                      <div className="text-xs text-slate-600 mt-0.5">
                        Synthetic invitation path: <code>/book/rebook/{visit.demoInvitationToken}</code>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      tone={isResolved ? "success" : visit.resolutionStatus === "none_suitable" ? "danger" : "warning"}
                      variant="soft"
                    >
                      {visit.resolutionStatus.replaceAll("_", " ")}
                    </Badge>
                    <Badge tone="neutral" variant="outline">
                      {visit.displacementState.replaceAll("_", " ")}
                    </Badge>
                  </div>
                </div>

                {visit.notifications.length > 0 && (
                  <div className="flex flex-col gap-2 border-t border-slate-100 pt-2">
                    {visit.notifications.map((notif) => (
                      <div key={notif.id} className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-slate-700">
                              {notif.recipientName || "Recipient"}
                            </span>
                            <Badge tone={notificationTone(notif.state)} variant="soft" size="xs">
                              {notif.state.replaceAll("_", " ")}
                            </Badge>
                            {notif.activeChannel && (
                              <span className="text-ink-muted uppercase">{notif.activeChannel}</span>
                            )}
                            {notif.failureCode && (
                              <span className="text-red-700">{notif.failureCode}</span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {notif.state === "failed" && !isResolved && (
                              <Button
                                size="sm"
                                variant="ghost"
                                loading={busy}
                                iconLeft={<RefreshCw size={12} aria-hidden="true" />}
                                onClick={() =>
                                  onRetryOrReconcileNotification({
                                    closureId: dashboard.closure.id,
                                    notificationId: notif.id,
                                    action: "retry",
                                  })
                                }
                              >
                                Retry notification
                              </Button>
                            )}
                            {notif.state === "delivery_unknown" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                iconLeft={<ShieldAlert size={12} aria-hidden="true" />}
                                onClick={() => {
                                  setReconcilingNotifId(
                                    reconcilingNotifId === notif.id ? null : notif.id,
                                  );
                                  setReconcileEvidence("");
                                  setReconcileReason("");
                                }}
                              >
                                Reconcile uncertain delivery
                              </Button>
                            )}
                          </div>
                        </div>

                        {reconcilingNotifId === notif.id && (
                          <div className="rounded-tile border border-slate-200 bg-white p-3 flex flex-col gap-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <Field label="Provider log evidence" required>
                                <Input
                                  size="sm"
                                  value={reconcileEvidence}
                                  placeholder="e.g. Meta WABA log check"
                                  onChange={(e) => setReconcileEvidence(e.target.value)}
                                />
                              </Field>
                              <Field label="Reason" required>
                                <Input
                                  size="sm"
                                  value={reconcileReason}
                                  placeholder="e.g. Confirmed unsent or already delivered"
                                  onChange={(e) => setReconcileReason(e.target.value)}
                                />
                              </Field>
                            </div>
                            <div className="flex flex-wrap gap-2 justify-end">
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={!reconcileEvidence.trim() || !reconcileReason.trim() || busy}
                                onClick={async () => {
                                  await onRetryOrReconcileNotification({
                                    closureId: dashboard.closure.id,
                                    notificationId: notif.id,
                                    action: "reconcile_delivered",
                                    evidence: reconcileEvidence,
                                    reason: reconcileReason,
                                  });
                                  setReconcilingNotifId(null);
                                }}
                              >
                                Confirm delivered
                              </Button>
                              <Button
                                size="sm"
                                variant="primary"
                                disabled={!reconcileEvidence.trim() || !reconcileReason.trim() || busy}
                                onClick={async () => {
                                  await onRetryOrReconcileNotification({
                                    closureId: dashboard.closure.id,
                                    notificationId: notif.id,
                                    action: "reconcile_confirmed_unsent",
                                    evidence: reconcileEvidence,
                                    reason: reconcileReason,
                                  });
                                  setReconcilingNotifId(null);
                                }}
                              >
                                Confirmed unsent — queue retry
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    iconLeft={<ExternalLink size={12} aria-hidden="true" />}
                    onClick={() =>
                      onViewAppointmentDate(visit.replacementDate || dashboard.closure.closureDate)
                    }
                  >
                    View appointment
                  </Button>
                  {!isResolved && (
                    <>
                      <Button
                        size="sm"
                        variant="strong"
                        iconLeft={<Wrench size={12} aria-hidden="true" />}
                        onClick={() =>
                          showRebook ? setActiveRebookVisitId(null) : openRebookForm(visit)
                        }
                      >
                        Manually arrange replacement
                      </Button>
                      {visit.resolutionStatus !== "needs_manual_assistance" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onMarkManualAssistance(dashboard.closure.id, visit.id)}
                        >
                          Flag manual assistance
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          showResolve ? setActiveResolveVisitId(null) : openResolveForm(visit)
                        }
                      >
                        Record resolution
                      </Button>
                    </>
                  )}
                </div>

                {showRebook && (
                  <div className="rounded-tile border border-slate-200 bg-white p-3 flex flex-col gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Field label="Target replacement date" required>
                        <Input
                          type="date"
                          size="sm"
                          value={rebookDate}
                          onChange={(e) => setRebookDate(e.target.value)}
                        />
                      </Field>
                      <Field label="Staff note">
                        <Input
                          size="sm"
                          value={rebookNote}
                          placeholder="e.g. Agreed by phone with customer"
                          onChange={(e) => setRebookNote(e.target.value)}
                        />
                      </Field>
                    </div>
                    <div className="flex flex-col gap-2">
                      {visit.originalLines.map((line) => (
                        <Field key={line.bookingId} label={`Slot for ${line.dogName} (${line.size})`}>
                          <Select
                            size="sm"
                            value={rebookSlots[line.bookingId] || SALON_SLOTS[0]}
                            onChange={(e) =>
                              setRebookSlots((prev) => ({
                                ...prev,
                                [line.bookingId]: e.target.value,
                              }))
                            }
                          >
                            {SALON_SLOTS.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </Select>
                        </Field>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <ToggleChip
                        size="sm"
                        pressed={rebookOverride}
                        tone="ink"
                        onClick={() => setRebookOverride((prev) => !prev)}
                      >
                        Staff capacity override
                      </ToggleChip>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={() => setActiveRebookVisitId(null)}>
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          loading={busy}
                          disabled={!rebookDate}
                          onClick={async () => {
                            await onRebookVisit({
                              closureId: dashboard.closure.id,
                              affectedVisitId: visit.id,
                              targetDate: rebookDate,
                              allocations: visit.originalLines.map((line) => ({
                                bookingId: line.bookingId,
                                dogId: line.dogId,
                                slot: rebookSlots[line.bookingId] || SALON_SLOTS[0],
                              })),
                              capacityOverride: rebookOverride,
                              note: rebookNote || null,
                            });
                            setActiveRebookVisitId(null);
                          }}
                        >
                          Save replacement appointment
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {showResolve && (
                  <div className="rounded-tile border border-slate-200 bg-white p-3 flex flex-col gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Field label="Resolution outcome" required>
                        <Select
                          size="sm"
                          value={resolveOutcome}
                          onChange={(e) => setResolveOutcome(e.target.value)}
                        >
                          {RESOLUTION_OUTCOME_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="Final outcome note" required>
                        <Input
                          size="sm"
                          value={resolveNote}
                          placeholder="e.g. Customer declined offered dates and accepted refund"
                          onChange={(e) => setResolveNote(e.target.value)}
                        />
                      </Field>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <ToggleChip
                        size="sm"
                        pressed={cancelOriginalAsSalon}
                        tone="ink"
                        onClick={() => setCancelOriginalAsSalon((prev) => !prev)}
                      >
                        Cancel original closed-day booking as salon cancellation
                      </ToggleChip>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={() => setActiveResolveVisitId(null)}>
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          loading={busy}
                          disabled={!resolveNote.trim()}
                          onClick={async () => {
                            await onResolveVisit({
                              closureId: dashboard.closure.id,
                              affectedVisitId: visit.id,
                              outcome: resolveOutcome,
                              note: resolveNote.trim(),
                              cancelOriginalAsSalon,
                            });
                            setActiveResolveVisitId(null);
                          }}
                        >
                          Complete resolution
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {dashboard.events.length > 0 && (
        <Card padding="compact" className="flex flex-col gap-1.5">
          <div className="text-xs font-bold text-slate-700">Audit trail</div>
          {dashboard.events.slice(0, 12).map((evt) => (
            <div key={evt.id} className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <span>{evt.eventType.replaceAll("_", " ")} ({evt.actorType})</span>
              <span>{new Date(evt.occurredAt).toLocaleString("en-GB")}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
