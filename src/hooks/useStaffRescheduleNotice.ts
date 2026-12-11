import { useRef } from "react";
import {
  dispatchStaffRescheduleNotification,
  saveStaffRescheduleNotification,
  staffRescheduleNotificationsEnabled,
} from "../supabase/staffRescheduleNotification";

type Toast = { show: (message: string, variant: string, undo?: () => void) => void };
type Move = { bookingId: string; revision: number; date: string; slot: string; capacityOverride: boolean };

export async function notifyStaffReschedule(toast: Toast, id: string) {
  try {
    const result = await dispatchStaffRescheduleNotification(id);
    if (result) toast.show(result.message, result.variant);
  } catch {
    toast.show("Check the customer update before sending again.", "error");
  }
}

export function useStaffRescheduleNotice(toast: Toast) {
  const attempt = useRef<{ key: string; id: string } | null>(null);
  const inProgress = useRef(false);
  const notify = (id: string) => notifyStaffReschedule(toast, id);

  async function move(input: Move) {
    if (inProgress.current) return false;
    const key = JSON.stringify(input);
    const id = attempt.current?.key === key ? attempt.current.id : crypto.randomUUID();
    attempt.current = { key, id };
    inProgress.current = true;
    let hasIntents: boolean;
    try {
      hasIntents = await saveStaffRescheduleNotification(id, "move", input);
    } catch {
      toast.show("Couldn't confirm the booking move. Check the diary before trying again.", "error");
      return false;
    } finally {
      inProgress.current = false;
    }

    attempt.current = null;
    toast.show(hasIntents ? "Booking moved. Customer update pending." : "Booking rescheduled", "success", async () => {
      try {
        const remaining = await saveStaffRescheduleNotification(id, "undo");
        toast.show("Booking move undone.", "success");
        if (remaining) void notify(id);
      } catch {
        toast.show("Couldn't confirm Undo. Check the diary and customer update.", "error");
      }
    });
    if (hasIntents) void notify(id);
    return true;
  }

  return { enabled: staffRescheduleNotificationsEnabled(), move, notify };
}
