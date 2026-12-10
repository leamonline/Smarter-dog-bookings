import type { ServiceId, WizardDog } from "../types/index";
import { resolveServicePricePence } from "./bookingRules";

/**
 * The running "from £N" estimate shown from step 2. Dogs with no chosen
 * service, or a service with no price for their size, are skipped. Returns
 * null when nothing is priced. Moved out of BookingWizard.tsx unchanged; the
 * "only show from step 2 with a service picked" guard stays with the markup.
 */
export function estimatedTotalPounds(
  selectedDogs: WizardDog[],
  services: Record<string, ServiceId>,
): number | null {
  const prices = selectedDogs
    .filter((d) => services[d.dogId])
    .map((d) => resolveServicePricePence(services[d.dogId] as string, d.size))
    .filter((p): p is number => p != null);
  if (prices.length === 0) return null;
  return prices.reduce((sum, p) => sum + p, 0) / 100;
}
