// Whether the server would still let the customer move an appointment online.
// Asked so the dashboard does not offer a Reschedule that ends in a refusal.
// A failed read stays "unknown" and the button stays: the database decides.
import { useEffect, useState } from "react";
import { onlineMove, recheckDelay, type OnlineMove } from "../../engine/customerAppointments";
import { logger } from "../../lib/logger";
import { customerSupabase } from "../customerClient";
import { resolveChangeDeadlinePreview } from "../customerBookingRules";

const UNKNOWN: OnlineMove = { state: "unknown" };

export function useOnlineMove(bookingDate: string | null, slot: string | null): OnlineMove {
  const [answer, setAnswer] = useState<OnlineMove>(UNKNOWN);

  useEffect(() => {
    setAnswer(UNKNOWN);
    const client = customerSupabase;
    if (!client || !bookingDate || !slot) return undefined;
    let current = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const report = (error: unknown) =>
      logger.error("Failed to read whether an appointment can be moved", error, {
        tags: { component: "BookingCard", op: "customer_change_deadline_preview" },
      });
    const ask = async () => {
      clearTimeout(timer);
      try {
        const preview = await resolveChangeDeadlinePreview(client, { bookingDate, slot }, report);
        if (!current) return;
        const next = onlineMove(preview);
        setAnswer(next);
        clearTimeout(timer);
        if (next.state === "open") timer = setTimeout(ask, recheckDelay(next.until, Date.now()));
      } catch (error) {
        report(error);
        if (current) setAnswer(UNKNOWN);
      }
    };
    void ask();
    // The page can sit open past the deadline, in front of them or in another tab.
    window.addEventListener("focus", ask);
    return () => {
      current = false;
      clearTimeout(timer);
      window.removeEventListener("focus", ask);
    };
  }, [bookingDate, slot]);

  return answer;
}
