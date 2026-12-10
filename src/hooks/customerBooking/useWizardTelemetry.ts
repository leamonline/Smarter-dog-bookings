import { useCallback, useEffect, useMemo, useRef } from "react";
import { claimFunnelBlocker, claimFunnelStep } from "../../lib/funnelSession";
import { mirrorIfLogged, type FunnelAnalyticsEvent } from "../../lib/analytics";
import { dateStepBlocker, dogStepBlocker, type FunnelBlockedReason } from "../../engine/funnelBlockers";
import type { ConfirmFailure } from "../../engine/confirmFailure";
import type { useCustomerBookingWizard } from "../../supabase/hooks/useCustomerBookingWizard";
import type { CustomerDog } from "../../supabase/repositories/dogsRepo";
import type { BookingDenialInput } from "../../supabase/rpc";
import type { WizardDog, ServiceId } from "../../types/index";

type Wizard = ReturnType<typeof useCustomerBookingWizard>;

export interface WizardTelemetryInput {
  /** The module-singleton wizard client; stable, so safe in dependency arrays. */
  wizard: Wizard;
  humanId: string;
  step: number;
  selectedDogs: WizardDog[];
  services: Record<string, ServiceId>;
  dogs: CustomerDog[];
  dogsLoading: boolean;
}

/**
 * Everything the booking wizard reports about itself: capacity denials, funnel
 * steps, blockers and confirm failures. All of it is best-effort and must never
 * throw or reject into the wizard.
 *
 * Effect order is behaviour: call this where these effects used to sit (after
 * the dog-list and repeat-booking effects, before the handlers).
 */
export function useWizardTelemetry({
  wizard,
  humanId,
  step,
  selectedDogs,
  services,
  dogs,
  dogsLoading,
}: WizardTelemetryInput) {
  // Best-effort capacity-denial logging (report 2F). Strictly fire-and-forget:
  // it never awaits into the booking flow and swallows every error, so a
  // logging failure can't change what the customer sees. Dedupes the "date had
  // no availability" signal per date + dog-set so browsing doesn't spam it.
  const loggedEmptyDates = useRef<Set<string>>(new Set());
  const fireDenialLog = useCallback(
    (input: Omit<BookingDenialInput, "source" | "humanId">) => {
      // Belt-and-braces: this is called from inside the booking flow's own
      // try/catch, so it must not throw synchronously OR reject — either could
      // change what the customer sees. Swallow both.
      try {
        if (!wizard.connected) return;
        wizard.logDenial({ ...input, source: "portal", humanId: humanId }).then(
          undefined,
          () => {},
        );
      } catch {
        /* never surface a logging failure into the booking flow */
      }
    },
    [humanId, wizard],
  );
  const handleNoAvailability = useCallback(
    (info: { date: string; isToday: boolean }) => {
      const key = `${info.date}|${selectedDogs.map((d) => d.dogId).sort().join(",")}`;
      if (loggedEmptyDates.current.has(key)) return;
      loggedEmptyDates.current.add(key);
      fireDenialLog({
        reasonCode: "unavailable",
        requestedDate: info.date,
        size: selectedDogs[0]?.size ?? null,
        service: selectedDogs[0] ? services[selectedDogs[0].dogId] : null,
        dogCount: selectedDogs.length,
        reasonDetail: info.isToday
          ? "No last-minute slots for these dogs today"
          : "No availability for these dogs on this date",
        alternativeShown: true,
      });
    },
    [selectedDogs, services, fireDenialLog],
  );

  // Booking-wizard funnel telemetry (improvement #4) — best-effort, one
  // session_id per booking *attempt* (sessionStorage via funnelSession.ts, so
  // it survives remounts / refreshes and is cleared when a booking lands).
  // Each event carries a monotonic step index and a client timestamp captured
  // synchronously at the call site, so ordering never depends on the server's
  // insert time. Wrapped/swallowed exactly like fireDenialLog so a telemetry
  // failure can never affect the wizard.
  const funnelMeta = useRef<{ humanId: string; dogCount: number | null }>({
    humanId: humanId,
    dogCount: selectedDogs.length || null,
  });
  useEffect(() => {
    funnelMeta.current = {
      humanId: humanId,
      dogCount: selectedDogs.length || null,
    };
  }, [humanId, selectedDogs.length]);
  const fireFunnel = useCallback((funnelStep: string) => {
    try {
      if (!wizard.connected) return;
      const claim = claimFunnelStep(funnelStep);
      if (!claim) return;
      const occurredAt = new Date().toISOString();
      const mirror: FunnelAnalyticsEvent = {
        sessionId: claim.sessionId,
        step: funnelStep,
        stepIndex: claim.stepIndex,
        dogCount: funnelMeta.current.dogCount,
      };
      wizard.logFunnel({
        sessionId: claim.sessionId,
        step: funnelStep,
        stepIndex: claim.stepIndex,
        occurredAt,
        humanId: funnelMeta.current.humanId,
        dogCount: funnelMeta.current.dogCount,
      }).then((result) => mirrorIfLogged(result, mirror), () => {});
    } catch {
      /* telemetry must never surface into the wizard */
    }
  }, [wizard]);
  /**
   * Record that the wizard could offer no way forward at this step.
   *
   * Separate from fireFunnel because the two answer different questions:
   * fireFunnel says which step was reached, this says why the customer could
   * not leave it. Logged at most once per reason per attempt — the blockers
   * are evaluated on render, so without the claim an empty dog step would
   * emit a row per render and bury its own signal.
   */
  const fireBlocker = useCallback((step: string, reason: FunnelBlockedReason) => {
    try {
      if (!wizard.connected) return;
      const claim = claimFunnelBlocker(reason);
      if (!claim) return;
      const mirror: FunnelAnalyticsEvent = {
        sessionId: claim.sessionId,
        step,
        stepIndex: claim.stepIndex,
        dogCount: funnelMeta.current.dogCount,
        blockedReason: reason,
      };
      wizard.logFunnel({
        sessionId: claim.sessionId,
        step,
        stepIndex: claim.stepIndex,
        occurredAt: new Date().toISOString(),
        humanId: funnelMeta.current.humanId,
        dogCount: funnelMeta.current.dogCount,
        blockedReason: reason,
      }).then((result) => mirrorIfLogged(result, mirror), () => {});
    } catch {
      /* telemetry must never surface into the wizard */
    }
  }, [wizard]);
  /**
   * Record that a confirm click produced no booking, and why (#708).
   *
   * This is the database-visible half of the failure report: logger.error
   * below reaches Sentry only once a DSN is configured, but the funnel
   * table demonstrably works in production — it is how #708 was measured.
   * Logged through claimFunnelStep like any step, so it carries the same
   * session id and ordering fields and joins directly against "confirm".
   */
  const fireConfirmFailed = useCallback((failure: ConfirmFailure) => {
    try {
      if (!wizard.connected) return;
      const claim = claimFunnelStep("confirm_failed");
      if (!claim) return;
      const mirror: FunnelAnalyticsEvent = {
        sessionId: claim.sessionId,
        step: "confirm_failed",
        stepIndex: claim.stepIndex,
        dogCount: funnelMeta.current.dogCount,
        failureCode: failure.code,
      };
      wizard.logFunnel({
        sessionId: claim.sessionId,
        step: "confirm_failed",
        stepIndex: claim.stepIndex,
        occurredAt: new Date().toISOString(),
        humanId: funnelMeta.current.humanId,
        dogCount: funnelMeta.current.dogCount,
        failureCode: failure.code,
        failureDetail: failure.detail,
      }).then((result) => mirrorIfLogged(result, mirror), () => {});
    } catch {
      /* telemetry must never surface into the wizard */
    }
  }, [wizard]);

  // "started" is the one funnel event with no user click behind it, so a
  // mount effect is genuinely needed. fireFunnel is stable ([] deps), and the
  // startedLogged flag persisted with the session record makes this once per
  // attempt — not once per mount, however often auth refreshes remount us.
  useEffect(() => {
    fireFunnel("started");
  }, [fireFunnel]);

  // The two front-of-wizard blockers. Both are evaluated from state the
  // wizard already holds, and both only fire when the customer genuinely had
  // nothing to pick — someone who had a choice and left anyway is recorded by
  // the ABSENCE of a reason, which is the more interesting case.
  useEffect(() => {
    if (step !== 1) return;
    const reason = dogStepBlocker(dogs, dogsLoading);
    if (reason) fireBlocker("select_dogs", reason);
  }, [step, dogs, dogsLoading, fireBlocker]);

  const handleDateAvailability = useCallback(
    (summary: { pageIndex: number; openDayCount: number; complete: boolean }) => {
      const reason = dateStepBlocker(summary);
      if (reason) fireBlocker("select_date", reason);
    },
    [fireBlocker],
  );

  return useMemo(
    () => ({ fireDenialLog, handleNoAvailability, fireFunnel, fireBlocker, fireConfirmFailed, handleDateAvailability }),
    [fireDenialLog, handleNoAvailability, fireFunnel, fireBlocker, fireConfirmFailed, handleDateAvailability],
  );
}
