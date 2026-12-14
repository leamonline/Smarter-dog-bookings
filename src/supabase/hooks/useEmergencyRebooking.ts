import { useCallback, useState } from "react";
import { supabase } from "../client";
import { logger } from "../../lib/logger";
import {
  activateDemoEmergencyClosure,
  approveDemoEmergencyNotifications,
  demoRetryOrReconcileNotification,
  demoStaffMarkManualAssistance,
  demoStaffRebookVisit,
  demoStaffResolveVisit,
  getDemoEmergencyClosureDashboard,
  listDemoEmergencyClosures,
  previewDemoEmergencyClosure,
  type DemoStoreContext,
  type EmergencyClosureDashboard,
  type EmergencyClosureListItem,
  type EmergencyClosurePreview,
  type EmergencyClosureReason,
  type EmergencyResolutionOutcome,
  type RebookAllocation,
  type ReplacementDateSelection,
} from "../../engine/emergencyRebooking";
import {
  activateEmergencyClosure,
  dispatchEmergencyNotifications,
  getEmergencyClosureDashboard,
  listEmergencyClosures,
  previewEmergencyClosure,
  staffApproveEmergencyNotifications,
  staffEmergencyRebookVisit,
  staffMarkEmergencyVisitManualAssistance,
  staffResolveEmergencyVisit,
  staffRetryOrReconcileEmergencyNotification,
} from "../repositories/emergencyRebookingRepo";

export function useEmergencyRebooking(params: {
  demoContext: DemoStoreContext;
  onRefreshDiary?: () => void | Promise<void>;
}) {
  const { demoContext, onRefreshDiary } = params;
  const [closures, setClosures] = useState<EmergencyClosureListItem[]>([]);
  const [activeDashboard, setActiveDashboard] = useState<EmergencyClosureDashboard | null>(null);
  const [preview, setPreview] = useState<EmergencyClosurePreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLive = Boolean(supabase);

  const clearError = useCallback(() => setError(null), []);

  const loadClosures = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = isLive ? await listEmergencyClosures(25) : listDemoEmergencyClosures();
      setClosures(list);
      return list;
    } catch (err) {
      logger.error("useEmergencyRebooking.loadClosures failed", err);
      setError(err instanceof Error ? err.message : "Could not load emergency closures.");
      return [];
    } finally {
      setLoading(false);
    }
  }, [isLive]);

  const loadDashboard = useCallback(
    async (opts: { closureId?: string | null; closureDate?: string | null } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const dash = isLive
          ? await getEmergencyClosureDashboard(opts)
          : getDemoEmergencyClosureDashboard(opts.closureId);
        setActiveDashboard(dash);
        return dash;
      } catch (err) {
        logger.error("useEmergencyRebooking.loadDashboard failed", err);
        setError(err instanceof Error ? err.message : "Could not load closure dashboard.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [isLive],
  );

  const runPreview = useCallback(
    async (closureDate: string, replacementDates: string[]) => {
      setLoading(true);
      setError(null);
      try {
        const result = isLive
          ? await previewEmergencyClosure(closureDate, replacementDates)
          : previewDemoEmergencyClosure(demoContext, closureDate, replacementDates);
        setPreview(result);
        return result;
      } catch (err) {
        logger.error("useEmergencyRebooking.runPreview failed", err);
        setError(err instanceof Error ? err.message : "Could not inspect bookings for this date.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [demoContext, isLive],
  );

  const activateClosure = useCallback(
    async (input: {
      idempotencyKey: string;
      closureDate: string;
      reasonCode: EmergencyClosureReason;
      internalNote?: string;
      expectedDiaryFingerprint?: string;
      allowPartialManualResolution?: boolean;
      replacementDates: ReplacementDateSelection[];
    }) => {
      setBusy(true);
      setError(null);
      try {
        let closureId: string;
        if (isLive) {
          const res = await activateEmergencyClosure(input);
          closureId = res.closureId;
        } else {
          const dash = activateDemoEmergencyClosure(demoContext, input);
          closureId = dash.closure.id;
        }
        await loadClosures();
        const dash = await loadDashboard({ closureId });
        await onRefreshDiary?.();
        return dash;
      } catch (err) {
        logger.error("useEmergencyRebooking.activateClosure failed", err);
        setError(err instanceof Error ? err.message : "Could not activate emergency closure.");
        throw err;
      } finally {
        setBusy(false);
      }
    },
    [demoContext, isLive, loadClosures, loadDashboard, onRefreshDiary],
  );

  const approveAndSendNotifications = useCallback(
    async (closureId: string, visitIds: string[] | null) => {
      setBusy(true);
      setError(null);
      try {
        if (isLive) {
          await staffApproveEmergencyNotifications(closureId, visitIds);
          try {
            await dispatchEmergencyNotifications(closureId);
          } catch (dispatchErr) {
            logger.warn("useEmergencyRebooking.dispatchNotifications deferred", {
              extra: { err: dispatchErr },
            });
          }
        } else {
          approveDemoEmergencyNotifications(closureId, visitIds);
        }
        await loadClosures();
        return await loadDashboard({ closureId });
      } catch (err) {
        logger.error("useEmergencyRebooking.approveAndSendNotifications failed", err);
        setError(err instanceof Error ? err.message : "Could not approve notifications.");
        throw err;
      } finally {
        setBusy(false);
      }
    },
    [isLive, loadClosures, loadDashboard],
  );

  const retryOrReconcileNotification = useCallback(
    async (paramsArg: {
      closureId: string;
      notificationId: string;
      action: "retry" | "reconcile_delivered" | "reconcile_confirmed_unsent" | "suppress";
      evidence?: string;
      reason?: string;
    }) => {
      setBusy(true);
      setError(null);
      try {
        if (isLive) {
          await staffRetryOrReconcileEmergencyNotification(
            paramsArg.notificationId,
            paramsArg.action,
            { evidence: paramsArg.evidence, reason: paramsArg.reason },
          );
          if (paramsArg.action === "retry" || paramsArg.action === "reconcile_confirmed_unsent") {
            try {
              await dispatchEmergencyNotifications(paramsArg.closureId);
            } catch (dispatchErr) {
              logger.warn("useEmergencyRebooking.retry dispatch deferred", {
                extra: { err: dispatchErr },
              });
            }
          }
        } else {
          demoRetryOrReconcileNotification(paramsArg.notificationId, paramsArg.action);
        }
        return await loadDashboard({ closureId: paramsArg.closureId });
      } catch (err) {
        logger.error("useEmergencyRebooking.retryOrReconcileNotification failed", err);
        setError(err instanceof Error ? err.message : "Could not update notification state.");
        throw err;
      } finally {
        setBusy(false);
      }
    },
    [isLive, loadDashboard],
  );

  const rebookVisit = useCallback(
    async (paramsArg: {
      closureId: string;
      affectedVisitId: string;
      targetDate: string;
      allocations: RebookAllocation[];
      capacityOverride?: boolean;
      note?: string | null;
    }) => {
      setBusy(true);
      setError(null);
      try {
        if (isLive) {
          await staffEmergencyRebookVisit(paramsArg);
        } else {
          demoStaffRebookVisit(
            demoContext,
            paramsArg.affectedVisitId,
            paramsArg.targetDate,
            paramsArg.allocations,
            paramsArg.note,
          );
        }
        await loadClosures();
        const dash = await loadDashboard({ closureId: paramsArg.closureId });
        await onRefreshDiary?.();
        return dash;
      } catch (err) {
        logger.error("useEmergencyRebooking.rebookVisit failed", err);
        setError(err instanceof Error ? err.message : "Could not rebook this visit.");
        throw err;
      } finally {
        setBusy(false);
      }
    },
    [demoContext, isLive, loadClosures, loadDashboard, onRefreshDiary],
  );

  const resolveVisit = useCallback(
    async (paramsArg: {
      closureId: string;
      affectedVisitId: string;
      outcome: EmergencyResolutionOutcome;
      note: string;
      cancelOriginalAsSalon?: boolean;
    }) => {
      setBusy(true);
      setError(null);
      try {
        if (isLive) {
          await staffResolveEmergencyVisit(paramsArg);
        } else {
          demoStaffResolveVisit(
            demoContext,
            paramsArg.affectedVisitId,
            paramsArg.outcome,
            paramsArg.note,
            Boolean(paramsArg.cancelOriginalAsSalon),
          );
        }
        await loadClosures();
        const dash = await loadDashboard({ closureId: paramsArg.closureId });
        await onRefreshDiary?.();
        return dash;
      } catch (err) {
        logger.error("useEmergencyRebooking.resolveVisit failed", err);
        setError(err instanceof Error ? err.message : "Could not record resolution.");
        throw err;
      } finally {
        setBusy(false);
      }
    },
    [demoContext, isLive, loadClosures, loadDashboard, onRefreshDiary],
  );

  const markManualAssistance = useCallback(
    async (closureId: string, affectedVisitId: string, note?: string | null) => {
      setBusy(true);
      setError(null);
      try {
        if (isLive) {
          await staffMarkEmergencyVisitManualAssistance(affectedVisitId, note);
        } else {
          demoStaffMarkManualAssistance(affectedVisitId, note);
        }
        await loadClosures();
        return await loadDashboard({ closureId });
      } catch (err) {
        logger.error("useEmergencyRebooking.markManualAssistance failed", err);
        setError(err instanceof Error ? err.message : "Could not flag for manual assistance.");
        throw err;
      } finally {
        setBusy(false);
      }
    },
    [isLive, loadClosures, loadDashboard],
  );

  return {
    closures,
    activeDashboard,
    preview,
    loading,
    busy,
    error,
    clearError,
    loadClosures,
    loadDashboard,
    runPreview,
    activateClosure,
    approveAndSendNotifications,
    retryOrReconcileNotification,
    rebookVisit,
    resolveVisit,
    markManualAssistance,
  };
}
