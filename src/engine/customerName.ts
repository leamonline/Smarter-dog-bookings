// What follows "Hi" for a customer. The rule lives in the Edge tree so the
// notify-* functions and the browser share one copy (like channelPolicy.ts);
// screens import it from here so only the engine crosses into that tree.
export {
  GREETING_FALLBACK,
  greetingName,
  isPlaceholderName,
  realFirstName,
} from "../../supabase/functions/_shared/customerName";
