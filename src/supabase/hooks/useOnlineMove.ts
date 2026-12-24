// Whether the server would still let the customer move an appointment online.
// Asked so the dashboard does not offer a Reschedule that ends in a refusal.
// A failed read stays "unknown" and the button stays: the database decides.
import { useEffect, useState } from "react";
import { onlineMove, type OnlineMove } from "../../engine/customerAppointments";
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
    const report = (error: unknown) =>
      logger.error("Failed to read whether an appointment can be moved", error, {
        tags: { component: "BookingCard", op: "customer_change_deadline_preview" },
      });
    const ask = async () => {
      try {
        const preview = await resolveChangeDeadlinePreview(client, { bookingDate, slot }, report);
        if (current) setAnswer(onlineMove(preview));
      } catch (error) {
        report(error);
        if (current) setAnswer(UNKNOWN);
      }
    };
    void ask();
    // The page can sit open past the deadline.
    window.addEventListener("focus", ask);
    return () => {
      current = false;
      window.removeEventListener("focus", ask);
    };
  }, [bookingDate, slot]);

  return answer;
}
