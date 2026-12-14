import { useEffect, useMemo, useState } from "react";
import { ShieldAlert, X } from "lucide-react";
import { Button, ErrorBanner, IconButton, ModalShell } from "../ui";
import { useSalon } from "../../contexts/SalonContext";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useEmergencyRebooking } from "../../supabase/hooks/useEmergencyRebooking";
import { EmergencyClosureSetupStages } from "./EmergencyClosureSetupStages.jsx";
import { EmergencyClosureDashboardStage } from "./EmergencyClosureDashboardStage.jsx";

export function EmergencyRebookingModal({
  onClose,
  defaultDateStr,
  onSelectDate,
  onRefreshDiary,
}) {
  const {
    dogs,
    humans,
    bookingsByDate,
    daySettings,
    currentDateStr,
    onRefreshBookings,
  } = useSalon();
  const toast = useToast();

  const initialClosureDate = defaultDateStr || currentDateStr;
  const [mode, setMode] = useState("setup");
  const [stage, setStage] = useState("closure");
  const [closureDate, setClosureDate] = useState(initialClosureDate);
  const [reasonCode, setReasonCode] = useState("staff_sickness");
  const [internalNote, setInternalNote] = useState("");
  const [replacementDates, setReplacementDates] = useState([]);
  const [allowPartialManualResolution, setAllowPartialManualResolution] = useState(false);

  const demoContext = useMemo(
    () => ({
      bookingsByDate,
      daySettings,
      dogs,
      humans,
      onMarkBookingUpdates: () => {
        void onRefreshDiary?.();
        void onRefreshBookings?.();
      },
    }),
    [bookingsByDate, daySettings, dogs, humans, onRefreshBookings, onRefreshDiary],
  );

  const emergency = useEmergencyRebooking({
    demoContext,
    onRefreshDiary: async () => {
      await onRefreshDiary?.();
      await onRefreshBookings?.();
    },
  });

  useEffect(() => {
    void emergency.loadClosures().then((list) => {
      const matchingActive = list.find(
        (c) => c.closureDate === initialClosureDate && c.status === "active",
      );
      if (matchingActive) {
        setMode("dashboard");
        void emergency.loadDashboard({ closureId: matchingActive.id });
      }
    });
    // Load initial closure list once when the modal opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mode !== "setup" || !closureDate) return;
    void emergency.runPreview(
      closureDate,
      replacementDates.map((d) => d.date),
    );
    // Re-preview when closureDate or replacementDates change in setup mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, closureDate, replacementDates]);

  const handleActivate = async () => {
    const dash = await emergency.activateClosure({
      idempotencyKey: crypto.randomUUID
        ? crypto.randomUUID()
        : `emg-${closureDate}-${Date.now()}`,
      closureDate,
      reasonCode,
      internalNote: internalNote.trim() || undefined,
      expectedDiaryFingerprint: emergency.preview?.diaryFingerprint,
      allowPartialManualResolution,
      replacementDates,
    });
    toast.show(
      dash?.closure.status === "resolved"
        ? "Closure activated and unused dates released automatically."
        : "Emergency closure activated. Review and confirm customer invitations to send.",
      "success",
    );
    setMode("dashboard");
  };

  return (
    <ModalShell
      onClose={onClose}
      titleId="emergency-rebooking-modal-title"
      accent={null}
      footer={null}
      widthClass="w-[min(880px,96vw)]"
      maxHeightClass="max-h-[min(92vh,840px)]"
      bodyClassName="p-5 flex flex-col gap-4"
      header={
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4 bg-[var(--color-brand-paper)] border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-brand-coral-light text-brand-coral flex items-center justify-center shrink-0">
              <ShieldAlert size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 id="emergency-rebooking-modal-title" className="font-display text-lg font-bold text-brand-ink m-0">
                Emergency Rebooking
              </h2>
              <p className="text-xs text-ink-muted m-0">
                Unexpected full-day closure and private priority rebooking invitations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={mode === "setup" ? "strong" : "ghost"}
              onClick={() => setMode("setup")}
            >
              New closure
            </Button>
            <Button
              size="sm"
              variant={mode === "dashboard" ? "strong" : "ghost"}
              onClick={() => {
                setMode("dashboard");
                if (!emergency.activeDashboard && emergency.closures[0]) {
                  void emergency.loadDashboard({ closureId: emergency.closures[0].id });
                }
              }}
            >
              Manage closures ({emergency.closures.length})
            </Button>
            <IconButton label="Close emergency rebooking" onClick={onClose}>
              <X size={18} aria-hidden="true" />
            </IconButton>
          </div>
        </header>
      }
    >
      {emergency.error && (
        <ErrorBanner
          title="Emergency Rebooking needs attention"
          message={emergency.error}
          onClose={emergency.clearError}
          retry={undefined}
        />
      )}

      {mode === "setup" ? (
        <EmergencyClosureSetupStages
          stage={stage}
          onChangeStage={setStage}
          closureDate={closureDate}
          onChangeClosureDate={setClosureDate}
          reasonCode={reasonCode}
          onChangeReasonCode={setReasonCode}
          internalNote={internalNote}
          onChangeInternalNote={setInternalNote}
          replacementDates={replacementDates}
          onChangeReplacementDates={setReplacementDates}
          allowPartialManualResolution={allowPartialManualResolution}
          onTogglePartialManualResolution={setAllowPartialManualResolution}
          preview={emergency.preview}
          loading={emergency.loading}
          busy={emergency.busy}
          onActivate={handleActivate}
        />
      ) : (
        <EmergencyClosureDashboardStage
          closures={emergency.closures}
          dashboard={emergency.activeDashboard}
          busy={emergency.busy}
          onSelectClosure={(closureId) => emergency.loadDashboard({ closureId })}
          onApproveNotifications={(closureId, visitIds) =>
            emergency.approveAndSendNotifications(closureId, visitIds)
          }
          onRetryOrReconcileNotification={(args) => emergency.retryOrReconcileNotification(args)}
          onRebookVisit={(args) => emergency.rebookVisit(args)}
          onResolveVisit={(args) => emergency.resolveVisit(args)}
          onMarkManualAssistance={(closureId, visitId) =>
            emergency.markManualAssistance(closureId, visitId)
          }
          onViewAppointmentDate={(isoDate) => {
            onSelectDate?.(isoDate);
            onClose();
          }}
          onStartNewClosure={() => {
            setMode("setup");
            setStage("closure");
          }}
        />
      )}
    </ModalShell>
  );
}
