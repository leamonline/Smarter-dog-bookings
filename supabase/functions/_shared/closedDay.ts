// Is the salon explicitly marked closed on a date?
//
// Shared by the reminder senders so a customer is never told "see you
// tomorrow" for a day staff have closed. Closing a day moves and cancels
// nothing (the rearrangement to-dos are only a list), so bookings stay on the
// closed date and would otherwise still be reminded.
//
// Only an explicit `day_settings.is_open = false` counts. No row, or a null
// flag, is NOT closed: staff can book any date, and the Mon–Wed default is a
// customer-booking rule, not a reason to silence a reminder for a booking that
// is really in the diary.
//
// Fails OPEN. If the lookup errors we cannot know the day is closed, and a
// missed reminder for a genuine appointment is the worse outcome.

import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

export async function isDayClosed(
  supabase: SupabaseClient,
  dateStr: string | null | undefined,
): Promise<boolean> {
  if (!dateStr) return false;
  const { data, error } = await supabase
    .from("day_settings")
    .select("is_open")
    .eq("setting_date", dateStr)
    .maybeSingle();
  if (error) {
    console.error(`closedDay: day_settings lookup failed for ${dateStr}:`, error.message);
    return false;
  }
  return data?.is_open === false;
}
