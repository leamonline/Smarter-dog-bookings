import type { useCustomerBookingWizard } from "../../supabase/hooks/useCustomerBookingWizard";

/** The booking wizard's data client: a module singleton, so stable in dependency arrays. */
export type WizardClient = ReturnType<typeof useCustomerBookingWizard>;
