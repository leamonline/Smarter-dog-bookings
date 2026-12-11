import { useEffect, useState } from "react";
import { deadlineAnchorSlot } from "../../engine/changeDeadline";
import { logger } from "../../lib/logger";
import type { ChangeDeadlinePreview } from "../../supabase/customerBookingRules";
import type { SlotAllocation } from "../../types/index";
import type { WizardClient } from "./wizardClient";

/**
 * Is the slot in hand already past the online change deadline? Asked only
 * while `enabled` (the confirm step), for the exact date and anchor slot the
 * customer is about to commit to, and re-asked whenever either changes.
 *
 * September 2026: a customer booked at 10:32 for 08:30 the next morning —
 * 22h58m ahead, so already inside the 24-hour window as she confirmed — and
 * found out only when a change was refused 2h47m later. The confirm step said
 * "Changes close 24 hours before your appointment", which was true and, for
 * that booking, useless.
 *
 * Fail-quiet: a failed read leaves this null and the generic sentence stands.
 * The booking gate is unaffected either way.
 */
export function useChangeDeadlinePreview({
  wizard,
  enabled,
  selectedDate,
  slotAllocation,
}: {
  wizard: WizardClient;
  enabled: boolean;
  selectedDate: string | null;
  slotAllocation: SlotAllocation | null;
}): ChangeDeadlinePreview | null {
  const [changeDeadline, setChangeDeadline] = useState<ChangeDeadlinePreview | null>(null);

  useEffect(() => {
    if (!wizard.connected) return undefined;
    if (!enabled) {
      // Leaving the confirm step: the answer was for that date and slot. Keep
      // it and the customer who goes Back, picks another day and returns sees
      // the old day's warning until the new answer lands.
      setChangeDeadline(null);
      return undefined;
    }
    const anchorSlot = deadlineAnchorSlot(slotAllocation);
    if (!selectedDate || !anchorSlot) {
      setChangeDeadline(null);
      return undefined;
    }
    let cancelled = false;
    void wizard.resolveChangeDeadlinePreview(
      { bookingDate: selectedDate, slot: anchorSlot },
      (rpcError) => {
        logger.error("Failed to fetch the change-deadline preview", rpcError, {
          tags: { component: "BookingWizard", op: "customer_change_deadline_preview" },
        });
      },
    ).then((preview) => {
      if (cancelled) return;
      setChangeDeadline(preview);
    }).catch((rpcError) => {
      if (cancelled) return;
      setChangeDeadline(null);
      logger.error("Failed to fetch the change-deadline preview", rpcError, {
        tags: { component: "BookingWizard", op: "customer_change_deadline_preview" },
      });
    });
    return () => { cancelled = true; };
  }, [wizard, enabled, selectedDate, slotAllocation]);

  return changeDeadline;
}
