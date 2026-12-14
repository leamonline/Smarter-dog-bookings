/**
 * Feature flag for Emergency Closure & Priority Rebooking.
 *
 * Disabled by default. Enable explicitly in a build environment with
 * VITE_EMERGENCY_REBOOKING_ENABLED=1.
 */
export function isEmergencyRebookingEnabled(
  flag: string | undefined = import.meta.env.VITE_EMERGENCY_REBOOKING_ENABLED,
): boolean {
  return flag === "1";
}
