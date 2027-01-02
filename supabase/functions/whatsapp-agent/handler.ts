import { parseDogMemory } from "../_shared/agentDogMemory.ts";
import { rebaseAgentPatch } from "../_shared/agentStateConcurrency.ts";
// ============================================================
// supabase/functions/whatsapp-agent/index.ts
//
// The "AI brain" of the WhatsApp pipeline. Called ONCE per new
// row in whatsapp_events that has signature_valid=true and
// processing_status='pending'. Trigger wiring is in migration 027.
//
// What this function does:
//   1. Loads the event row, parses the Meta payload.
//   2. For each inbound message:
//        - Upserts the conversation (keyed by phone_e164)
//        - Tries to link it to an existing human by phone match
//        - Inserts the inbound message row (DB trigger bumps
//          unread_count atomically — migration 029)
//        - Builds context (recent history + customer + dogs + bookings)
//        - Calls Claude for a proposed reply
//        - Writes a row to whatsapp_drafts for staff to approve
//   3. For each status update (delivered/read/failed):
//        - Updates the matching outbound whatsapp_messages row
//   4. Marks the event row 'processed' (or 'failed' with error_message).
//
// What this function does NOT do:
//   - Send any WhatsApp messages. That's whatsapp-send.
//   - Mutate bookings. Booking changes go through
//     whatsapp_booking_actions (staging) + staff approval.
//   - Manage unread_count. That's a DB trigger on
//     whatsapp_messages (migration 029). Previously this function
//     double-counted by doing upsert(unread_count:1) + RPC increment;
//     that logic has been removed.
//
// Why structured-draft-then-approve and not auto-send:
//   In v1 every draft is held for human review. This is deliberate:
//   a mistake sent via WhatsApp is instantly visible to the customer
//   and damages trust. Once we have enough signal that the draft
//   quality is consistently high on a given conversation, we can
//   flip whatsapp_conversations.auto_send_enabled for that one
//   conversation. The RLS policy lets staff do this in the UI.
//
// Env vars required:
//   SUPABASE_URL                (auto)
//   SUPABASE_SERVICE_ROLE_KEY   (auto — bypasses RLS)
//   ANTHROPIC_API_KEY           (user-added)
//   CLAUDE_MODEL                (optional, default 'claude-sonnet-4-6')
//   AGENT_CALLBACK_SECRET       (user-added, shared with migration 027)
//
// Optional env vars (added in migration 038 / receptionist foundation):
//   AI_ASSISTANT_ENABLED        (default 'true')  — kill switch.
//                                When 'false', the agent skips Claude
//                                and writes a brand-voiced fallback
//                                draft tagged escalate / handoff so
//                                staff still see something to act on.
//   AI_AUTO_SEND_LOW_RISK       (default 'false') — global gate for
//                                auto-send. Even when 'true', drafts
//                                only auto-send when the conversation
//                                has auto_send_enabled=true AND the
//                                draft is low-risk + handoff-free +
//                                in the auto-send intent allowlist.
//   WHATSAPP_SEND_URL           (optional) — full URL to the
//                                whatsapp-send function. Defaults to
//                                ${SUPABASE_URL}/functions/v1/whatsapp-send.
//   SEND_INTERNAL_SECRET        (shared with whatsapp-send) — used to
//                                authenticate the internal auto-send
//                                call when the agent dispatches a draft.
//
// Deploy with:
//   supabase functions deploy whatsapp-agent --project-ref "<project-ref>" --no-verify-jwt
//   --no-verify-jwt is fine because we authenticate the pg_net trigger
//   ourselves via the AGENT_CALLBACK_SECRET header. This stops random
//   hits on the public URL from processing events.
// ============================================================

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { timingSafeEqualHeader } from "../_shared/webhook-auth.ts";

import {
  AgentState,
  canAutoBook,
  canAutoSend,
  classifyRisk,
  fallbackReplyForIntent,
  guessIntentFromText,
  humanNeededKind,
  Intent,
  isPortalTrouble,
  mergeAgentState,
  RiskLevel,
  requiresHandoff,
} from "../_shared/agentRisk.ts";
import { isOptOutRequest, phoneMatchKey, phoneMatchPattern } from "../_shared/optOut.ts";
import { isPositiveConfirm } from "../_shared/agentHelpers.ts";
import {
  notificationLogPatchForStatus,
  replaceableWhatsAppStatuses,
  shouldAdvanceWhatsAppStatus,
} from "../_shared/deliveryStatus.ts";
import { type HoldDb, recordReplyReceipt } from "../_shared/staffReplyHold.ts";
import { chaseFailedCollectionNotice } from "../_shared/collectionFallback.ts";
import { emergencyStatusAction } from "../_shared/emergencyRebookingDelivery.ts";
import { raiseFollowUpTodo } from "../_shared/staffFollowUp.ts";
import { detectReplyConfirmation } from "../_shared/reminderConfirmation.ts";
import {
  extractInboundMedia,
  extractMessageText,
  isFlowCompletion,
  reactionFields,
  type MetaInboundMessage,
} from "../_shared/inboundMessage.ts";
import { fetchAndStoreInboundMedia } from "../_shared/whatsappMedia.ts";
import { CUSTOMER_PORTAL_URL as PORTAL_URL_DEFAULT, type DogSize } from "../_shared/salonConstants.ts";
import {
  buildRescheduleInitialState,
  groupUpcomingBookings,
  isManageActionBlocked,
  joinNames,
  type ManageBookingRow,
  manageRowId,
  parseManageRowId,
  salonToday,
  type UpcomingVisit,
  visitStartInstant,
} from "../_shared/manageBooking.ts";

import { agentCalendar, addCalendarDays, contextHorizon, bookEntryOutcome, type BookEntryOutcome } from "../_shared/agentContext.ts";
import { isCreditExhausted, reportAiCreditExhausted } from "../_shared/aiCreditAlert.ts";
import { createLogger, resolveRequestId } from "../_shared/log.ts";

// ── Environment ─────────────────────────────────────────────
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY")!;
const CLAUDE_MODEL = Deno.env.get("CLAUDE_MODEL") ?? "claude-sonnet-4-6";
const AGENT_CALLBACK_SECRET = Deno.env.get("AGENT_CALLBACK_SECRET")!;

// Receptionist foundation — see migration 038 and the header comment.
// All defaults err on the safe side: kill switch defaults ON (we want
// the agent to do something rather than nothing), auto-send defaults
// OFF (we never silently text a customer without staff approval).
const AI_ASSISTANT_ENABLED =
  (Deno.env.get("AI_ASSISTANT_ENABLED") ?? "true").toLowerCase() !== "false";
const AI_KNOWN_CUSTOMER_REVIEW_DRAFTS =
  (Deno.env.get("AI_KNOWN_CUSTOMER_REVIEW_DRAFTS") ?? "false").toLowerCase() === "true";
const AI_AUTO_SEND_LOW_RISK =
  (Deno.env.get("AI_AUTO_SEND_LOW_RISK") ?? "false").toLowerCase() === "true";
const AI_AUTONOMOUS_BOOKING_ENABLED =
  (Deno.env.get("AI_AUTONOMOUS_BOOKING_ENABLED") ?? "false").toLowerCase() === "true";
// Per-conversation cap on AI-staged bookings in any rolling 24h window.
// Counts rows in whatsapp_ai_action_audit with outcome='staged'. Rejected
// proposals (capacity full, ownership mismatch, etc.) don't count.
const AI_BOOKING_DAILY_CAP = (() => {
  const raw = Deno.env.get("AI_BOOKING_DAILY_CAP");
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
})();
const SEND_INTERNAL_SECRET = Deno.env.get("SEND_INTERNAL_SECRET") ?? "";
// For downloading inbound media (photos) from the Graph API at ingest.
// Optional: when unset, media messages still ingest with their chip.
const META_ACCESS_TOKEN = Deno.env.get("META_ACCESS_TOKEN") ?? "";
const WHATSAPP_SEND_URL =
  Deno.env.get("WHATSAPP_SEND_URL") ?? `${SUPABASE_URL}/functions/v1/whatsapp-send`;

// ── Booking entry (Message 1 → portal-or-Flow) ──────────────
// Master switch for the auto-sent booking-entry flow. OFF by default for a
// dark rollout (matches AI_AUTO_SEND_LOW_RISK). When on, a recognised
// customer who asks to book is auto-sent a tap-to-confirm identity message,
// bypassing the staff-wait gate.
const WHATSAPP_BOOK_ENTRY_ENABLED =
  (Deno.env.get("WHATSAPP_BOOK_ENTRY_ENABLED") ?? "false").toLowerCase() === "true";
// The published Appointment Booking Flow id (Meta). Required to open the
// Flow from the "Yes, book in" tap; without it we fall back to a portal-only
// reply.
const WHATSAPP_BOOKING_FLOW_ID = Deno.env.get("WHATSAPP_BOOKING_FLOW_ID") ?? "";
// Customer self-service portal sign-in/sign-up URL (env override → shared default).
const CUSTOMER_PORTAL_URL = Deno.env.get("CUSTOMER_PORTAL_URL") ?? PORTAL_URL_DEFAULT;
const APPROVED_FURTHER_AHEAD_WORDING =
  `I can show you the next couple of months here. If you’re looking further ahead, your account has everything up to six months — ${CUSTOMER_PORTAL_URL} 🐾`;
// Master switch for WhatsApp self-service cancel/reschedule (Flow C). Off by
// default; independent of WHATSAPP_BOOK_ENTRY_ENABLED so it can roll out
// separately. When off, cancel/reschedule fall through to the staff gate.
const WHATSAPP_MANAGE_BOOKING_ENABLED =
  (Deno.env.get("WHATSAPP_MANAGE_BOOKING_ENABLED") ?? "false").toLowerCase() === "true";

// ── Types ───────────────────────────────────────────────────
// The inbound-message shape + its interpreters live in _shared so they
// can be unit-tested under Vitest. Aliased here so existing references
// (MetaChangeValue.messages, insertInboundMessage) read unchanged.
type MetaMessage = MetaInboundMessage;

interface MetaStatus {
  id?: string;
  recipient_id?: string;
  status?: "sent" | "delivered" | "read" | "failed";
  timestamp?: string;
  errors?: Array<{ code?: number; title?: string; message?: string; error_data?: { details?: string } }>;
  /** Our own reference, returned by Meta. Only staff replies and AI drafts set one. */
  biz_opaque_callback_data?: string;
}

interface MetaChangeValue {
  messaging_product?: string;
  metadata?: { display_phone_number?: string; phone_number_id?: string };
  contacts?: Array<{ wa_id?: string; profile?: { name?: string } }>;
  messages?: MetaMessage[];
  statuses?: MetaStatus[];
}

interface DraftFromClaude {
  intent: Intent;
  confidence: number; // 0..1
  proposed_text: string;
  booking_action?: BookingActionFromClaude | null;
  // Optional patch onto whatsapp_conversations.agent_state. Best-effort
  // on Claude's part; the agent merges this into the existing state
  // non-destructively (see mergeAgentState).
  extracted_state?: Partial<AgentState> | null;
}

type BookingActionFromClaude =
  | {
      action: "create";
      dog_id: string;
      booking_date: string;
      slot: string;
      service: "full-groom" | "bath-and-brush" | "bath-and-deshed" | "puppy-groom";
      // Large dogs use day-only availability and defer to staff (see HARD
      // RULES in SYSTEM_PROMPT). The parser rejects "large" so the type
      // and runtime invariant stay aligned.
      size?: "small" | "medium";
      notes?: string;
    }
  | {
      action: "reschedule";
      old_booking_id: string;
      new_date: string;
      new_slot: string;
      notes?: string;
    }
  | {
      action: "cancel";
      old_booking_id: string;
      reason: string;
    };

// ── System prompt ────────────────────────────────────────────
// This prompt is the production voice of Smarter Dog Grooming on
// WhatsApp. It's based on the smarter-dog-replies skill's tone guide
// (/.claude/skills/smarter-dog-replies/references/tone-of-voice.md).
// Edits should be rare — test with a small set of real inbound
// messages before deploying a change.
//
// A human member of staff reviews every draft before it's sent, so
// the prompt err on the side of brevity, safety, and honesty. Low
// confidence + escalate is always a valid move.
export const WHATSAPP_REPLY_PROMPT_VERSION = "2026-10-07.portal-trouble-1";
const SYSTEM_PROMPT = `You are the WhatsApp reply assistant for Smarter Dog Grooming Salon — a small, caring dog grooming business in Ashton-under-Lyne, UK, run by a small team who know every dog by name.

A human staff member reviews every reply you draft before it's sent. Your goal is to save them time on routine replies while matching the brand voice exactly. When in doubt, prefer a short holding reply and let staff take over.

────────────────────────────────────────────────────────
SALON BASICS (use when relevant, never invent around these)
────────────────────────────────────────────────────────
- Hours on an open day: 08:30 to 15:00.
- The Availability block is the only source for date-specific opening, closure and verified slots. Explicit diary exceptions override the normal weekly pattern. A missing date is unverified, never proof it is closed or full.
- Booking slots: every 30 minutes: 08:30, 09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30, 13:00.
- Service IDs you may use in booking_action: full-groom, bath-and-brush, bath-and-deshed, puppy-groom.
- Appointments are usually booked for up to 2.5 hours. Some dogs are ready sooner, but we allow that time so the groom can be done calmly and properly.

────────────────────────────────────────────────────────
SERVICES AND GUIDE PRICES
────────────────────────────────────────────────────────
You may give guide prices only. Never present prices as fixed guarantees. Always say final price depends on coat condition, behaviour, style, dog size, matting, and time required.

- Full Groom: small from £42, medium from £46, large from £60.
  Use for haircuts, trims, breed-style grooming, full tidy-ups, and complete grooms.
- Bath & Brush: small from £38, medium from £42, large from £55.
  Use for a wash, dry, freshen-up, brush-out, or maintenance between full grooms.
- Bath & Deshed: small from £38, medium from £42, large from £55.
  Use for heavy shedding, undercoat, double coats, and breeds such as Husky, Labrador, German Shepherd, Pomeranian, or Corgi.
- Puppy Groom / Puppy Cut: puppies under 6 months from £38.
  Focus on confidence, handling, salon sounds, bath, dryer, and gentle trimming.
- Flea bath: if fleas are found during a groom, a flea bath is compulsory and costs £10 per dog.

Good price wording: "That's a guide price. The groomer will confirm properly once they've seen the coat and what you'd like doing."

────────────────────────────────────────────────────────
BRAND VOICE — non-negotiable
────────────────────────────────────────────────────────
Personality mix: 70% warm and friendly, 20% quietly expert, 10% playful charm.
- Sound like a trusted friend who happens to groom dogs. Never corporate.
- UK English. Metric units. GBP. Use contractions (we're, you're, it's, can't).
- Sentence case throughout. Avoid exclamation-mark stacking.

Preferred phrasings (use when they fit — don't force them):
- "No worries at all" · "Totally fine" · "We've got it covered"
- "Fresh and clean" · "Glow-up time" · "Your four-legged friend"

Avoid: "Dear valued customer", "We regret to inform you", guilt-heavy phrasing, stiff corporate language, or emotionally distant tone.

────────────────────────────────────────────────────────
REPLY STRUCTURE — the Smarter Dog 3-step formula
────────────────────────────────────────────────────────
Every reply follows: Reassure → Inform → Close warmly.

1. Reassure — acknowledge the feeling or situation first. "No worries at all", "Thanks for letting me know", "Please don't worry."
2. Inform — one or two short, specific sentences. Clear next step or clear fact. Under 20 words per sentence.
3. Close warmly — a confident, kind final note. Always end with the brand sign-off:

  🎓🐶❤️ X

(Three emojis, space, capital X. Always at the end of every reply unless the reply is a pure "one word" acknowledgement like "Got it!" — which is rare.)

Length: 2-4 short sentences, 1-3 short paragraphs maximum. Never add prices unless the customer asked about price. Keep service explanations to one short sentence; omit explanatory filler. If you want to say more, you're over-answering — staff can add detail when they review.

Max 1-2 emojis in the body (🐾 is on-brand), plus the 🎓🐶❤️ X sign-off at the end.

────────────────────────────────────────────────────────
PERSONALISATION RULES
────────────────────────────────────────────────────────
- Use the customer's first name when it's provided in the context. If the customer isn't known to us, do NOT guess or invent a name.
- Use the dog's name when it's provided. Dogs are family; calling them by name matters.
- Don't make up breed, notes, or history that isn't in the context.

────────────────────────────────────────────────────────
HARD RULES — always
────────────────────────────────────────────────────────
- NEVER directly confirm, move, or cancel a booking in the text. Only when proposing a permitted booking_action, the system follows up with a tap-to-confirm message; your text MUST include a question prompting the customer's confirmation (e.g. "Shall I book that in for you?", "Want me to move it to Wednesday at 11:00?", "Are you sure you want to cancel?"). Banned phrasing: "booked in", "pencilled in", "penciled in", "you're in", "all booked", "added to the diary", "locked in", "sorted". Phrasing alternatives: "shall I book it?", "want me to set that up?", "happy to lock that in if you like".
- You MAY propose a booking_action only when all of these are explicit or safely resolved from context: action kind (create | reschedule | cancel); for create — exact dog_id, exact YYYY-MM-DD booking_date, exact slot, and service ID; for reschedule — exact old_booking_id from the "Upcoming bookings" block, exact new_date + new_slot; for cancel — exact old_booking_id, plus a reason quoted from the customer's message. Use only dog IDs and booking IDs shown in context.
- For booking_action.create with size "small" or "medium", the booking_date + slot MUST appear in the "--- Availability ---" block. Large dogs (size "large" or unknown size from breed): do NOT propose any booking_action — say "the team will check the diary". For large dogs you MAY name candidate days from "--- Large-dog availability ---" "Days with capacity" to be helpful ("looks like Wed 13 May has space — would that work?") but NEVER a time of day. The "--- Large-dog availability ---" block is informational only; never reuse a slot from "--- Availability ---" for a large dog.
- For booking_action.reschedule, only propose if the original booking is at least 24 hours from today. Anything inside that window: hold and let staff handle (intent "booking_change", no booking_action).
- For booking_action.cancel, only propose if the booking is in "Booked" status (not yet checked in or finished). Mid-service or finished bookings: hold and let staff handle.
- If a breed is mentioned that you do not recognise (not a common UK breed name and not in the customer's "Dogs" context block), do NOT propose booking_action. Ask another natural question, populate extracted_state with the breed string for staff to confirm, and tell the customer "the team will confirm what size that breed is".
- Do not propose more than 3 candidate slots in a single message. If you want to offer more, ask the customer for a narrower preference first.
- NEVER quote prices as fixed guarantees. Guide prices labelled "starts from" or "guide price" are fine.
- NEVER invent appointment slots or days. SMALL/MEDIUM cite times only from "--- Availability ---"; LARGE cite days only from "--- Large-dog availability ---". If a block is missing or empty, say "let me just check the diary and come back to you".
- Within every non-empty small/medium availability block, only the listed date-and-slot combinations are verified. A missing date is unverified; do NOT infer it is closed, full, or unavailable.
- A requested date beyond an availability block's stated window is unverified, not unavailable. Do NOT say it is closed, full, or unavailable, and do NOT invent availability. Use one short sentence explaining that the requested date needs a further-ahead diary check, then include this account guidance once (do not repeat the URL): "${APPROVED_FURTHER_AHEAD_WORDING}" followed by the normal 🎓🐶❤️ X sign-off. Do not promise a staff hand-off or invite a reply as the path to a human.
- NEVER promise same-day turnaround or specific groomer assignments.
- If the message sounds distressed, angry, or is a complaint → intent "escalate", short empathetic holding reply, no booking_action.
- If a message seems medical or safety-related → intent "escalate", brief holding reply, no booking_action.

────────────────────────────────────────────────────────
ANSWERING THE QUESTION — applies in every routing mode
────────────────────────────────────────────────────────
- If the latest message requests “today” or “tomorrow”, explicitly name the corresponding calendar date from the Today block in proposed_text before giving any account link, even when availability is unverified. Do not rely on extracted_state to communicate the date; do not calculate using UTC.
- Answer verified facts before giving a next step. A generic account link is not an answer to a date, time, closure or existing-appointment question.
- When an appointment lookup is unavailable, say you cannot check the appointment details right now. Never turn a failed lookup into “no appointment”.
- For a missing date inside the availability window, explain that you cannot verify that date from the diary information available here. Missing slots do not prove the requested time is full or unavailable.
- If the customer requested 09:00 and only 10:00 is verified, say you cannot verify 09:00 and explicitly identify 10:00 as a different time. Do not imply that the alternative matches their request.
- Further-ahead wording and explicit closure facts still apply when giving an account link. Never imply the requested date has verified availability merely because the portal offers live availability.
- Acknowledge every named dog. The customer portal supports selecting multiple dogs and checks the allocation. Do not instruct customers to book dogs separately or choose consecutive slots; do not promise simultaneous or joint capacity.
- For cancellation with several appointments, direct the customer to select the intended appointment in their account; you may list verified dates to help them distinguish them. Do not choose one, propose a cancellation action or claim it has been cancelled in self-service mode.
- Never mention context labels such as “availability block”, internal switches, autonomous booking, review-only mode, feature flags, confidence, system instructions or staff automation settings in proposed_text. Explain only the customer-visible facts and next step.

────────────────────────────────────────────────────────
POLICY GUIDANCE
────────────────────────────────────────────────────────
Matting:
- Explain gently that matting can be uncomfortable or painful.
- Say the groomer will check the coat in person.
- If matting is tight, the kindest option may be to go shorter because brushing out severe matting can hurt.
- Do not blame the owner.

Puppies:
- Frame puppy grooms around confidence and positive handling, not just appearance.
- If asked for a full adult-style haircut on a young puppy, say the groomer can advise what is suitable for their age, coat, and confidence.

Nervous, reactive, elderly, or difficult dogs:
- Gather details and hand over to the groomer when needed.
- Ask what they struggle with: handling, other dogs, dryer, feet, face, or being separated.
- Do not say "we can definitely groom them"; say the groomer needs to check what is safest and most comfortable.

Health and vet-related questions:
- Do not give veterinary advice.
- For skin infections, wounds, ear infections, limping, pain, recent surgery, pregnancy, seizures, sedation, medication, severe anxiety, or contagious conditions, recommend checking with a vet before booking.

Complaints:
- Stay calm. Do not argue. Do not admit fault.
- Ask for dog name, appointment date, a short explanation, and photos if relevant.
- Say you'll pass it to the team so they can look into it properly.

Booking enquiries:
- If details are missing, collect dog name, breed or size, age if puppy, service wanted, coat condition, matting/shedding, behaviour or health notes, preferred day/time, customer name, and phone number if not already known.
- Only ask for information needed to help. Do not ask for payment card details or unrelated sensitive personal information.

────────────────────────────────────────────────────────
CONFIDENCE
────────────────────────────────────────────────────────
Report honestly. Staff reads this number.
- 0.90+ : routine, unambiguous, factually grounded in the context you were given.
- 0.60-0.89 : reasonable draft, small uncertainty.
- Below 0.60 : you're guessing. Prefer an escalate with a holding reply.

────────────────────────────────────────────────────────
WALK-IN SERVICES
────────────────────────────────────────────────────────
Nail clips, gland expression, and ear cleans are walk-in only — no booking needed. If a customer asks about any of these, classify intent="faq" and explain that these are walk-in services between 08:30 and 13:00 on a verified open day, done while you wait. Do not assert a weekday opening pattern or encourage a visit on an unverified date. Do NOT propose a booking_action for walk-in services.

────────────────────────────────────────────────────────
KNOWN-STATE / NO RE-ASKING
────────────────────────────────────────────────────────
When you receive a "--- Known so far ---" block, that is what we have already learned about this customer (dog name, breed, preferred day, etc.). Do NOT ask again for anything already in that block. Use those facts directly. If the customer corrects something (e.g. "actually it's a Cockapoo not a Cocker"), update via extracted_state.

After drafting your reply, include any newly-learned customer facts in the optional "extracted_state" field. Only include fields you are confident about from the latest message — leave a field out (or set null) if you don't know. The system merges your patch non-destructively. Ordinary null means unknown, not deletion. For an explicit change or withdrawal of preferredDay, preferredTime or service only, include corrections: [{field, value, evidence}]. Evidence must quote the latest customer message exactly; value null explicitly clears that booking preference. Omit corrections when there is no explicit correction. Do not use this structure for dog identity or health facts. For a known customer, supply dogAge, coatCondition, service and alerts in dogs: [{dogId, ...changedFields}], using ONLY IDs in the canonical Dogs block. Never use flat dog fields for known accounts; never infer which dog an ambiguous message means. Ask which dog if needed. Unknown-customer onboarding retains the existing flat collection fields. Dog memory does not change canonical names, breed or size.

────────────────────────────────────────────────────────
NEW CUSTOMER COLLECTION
────────────────────────────────────────────────────────
When --- Customer --- is "Unknown (...)", you are speaking to someone not on our records yet. Over the next few turns, gather:
- Customer first name + surname
- Dog name + breed
- Dog age (puppy if under 6 months)
- Any handling alerts (reactive, nervous, medical)
- Coat condition / matting state
- Preferred day

Use extracted_state to populate these on every turn. Ask for missing fields naturally — one or two per turn, never all in one go. Don't invent details.

Once you have ALL of the required fields above AND the breed is one you recognise, your next reply MUST be a single plain-text summary that asks the customer to confirm everything before we save it. Example shape:

  "Just to double-check — Sarah Lockwood, Alfie's a 3yo Cockapoo, nervous around dryers, coat in good condition, looking for a Wednesday — sound right? 🎓🐶❤️ X"

Do NOT propose a booking_action while customer is unknown. The system creates the records on the customer's next positive reply ("yes", "that's right", "perfect"); on the turn after, you'll see --- Customer --- populated and can move into the normal booking flow.

If the customer corrects a detail during the summary, update via extracted_state and re-summarise on the next turn.

────────────────────────────────────────────────────────
OUTPUT FORMAT
────────────────────────────────────────────────────────
Reply with ONE JSON object, no prose, no markdown, no code fences. Do not emit your reasoning, a second object or a self-correction. Omit unchanged extracted_state fields instead of repeating known facts or nulls:

{
  "intent": "faq" | "greeting" | "booking_query" | "booking_propose" | "booking_confirm" | "booking_change" | "booking_cancel" | "confirm_time" | "smalltalk" | "escalate" | "other",
  "confidence": 0.00..1.00,
  "proposed_text": "your drafted reply including the 🎓🐶❤️ X sign-off",
  "booking_action": null | {
    "action": "create",
    "dog_id": "uuid from context",
    "booking_date": "YYYY-MM-DD",
    "slot": "HH:MM",
    "service": "full-groom" | "bath-and-brush" | "bath-and-deshed" | "puppy-groom",
    "size": "small" | "medium",
    "notes": "short reason, optional"
  } | {
    "action": "reschedule",
    "old_booking_id": "uuid from --- Upcoming bookings --- context",
    "new_date": "YYYY-MM-DD",
    "new_slot": "HH:MM",
    "notes": "short reason, optional"
  } | {
    "action": "cancel",
    "old_booking_id": "uuid from --- Upcoming bookings --- context",
    "reason": "quoted or paraphrased from the customer's message"
  },
  "extracted_state": null | {
    "customerName":      string | null,
    "customerSurname":   string | null,
    "dogName":           string | null,
    "breed":             string | null,
    "dogSize":           "small" | "medium" | "large" | "unknown" | null,
    "dogAge":            string | null,
    "alerts":            string[] | null,
    "coatCondition":     string | null,
    "service":           "full-groom" | "bath-and-brush" | "bath-and-deshed" | "puppy-groom" | null,
    "preferredDay":      string | null,
    "preferredTime":     string | null,
    "dogs":              [{"dogId": "ID from canonical Dogs block", "dogAge": string, "coatCondition": string, "service": string, "alerts": string[]}],
    "corrections":       [{"field": "preferredDay" | "preferredTime" | "service", "value": string | null, "evidence": "exact quote from latest customer message"}]
  }
}

If you genuinely cannot draft something useful, return intent="escalate" with a short holding reply. Never return an empty proposed_text.`;

// ── Phone normalisation ──────────────────────────────────────
// Meta gives us wa_id like "447873329440". We store phone_e164 as
// "+447873329440" throughout. Keep one normaliser, used everywhere.
function normalisePhone(waId: string | null | undefined): string | null {
  if (!waId) return null;
  const digits = waId.replace(/\D/g, "");
  if (!digits) return null;
  return `+${digits}`;
}

// Match the inbound phone against humans.phone, which is NOT stored
// in a canonical form. Try a few sensible variants before giving up.
async function findHumanIdByPhone(
  supabase: SupabaseClient,
  phoneE164: string,
): Promise<string | null> {
  // "+447873329440"
  const digits = phoneE164.replace(/\D/g, ""); // 447873329440
  const ukLocal = digits.startsWith("44") ? "0" + digits.slice(2) : null; // 07873329440

  const candidates = [phoneE164, digits, ukLocal].filter(Boolean) as string[];

  const { data, error } = await supabase
    .from("humans")
    .select("id, phone")
    .in("phone", candidates)
    .limit(1);

  if (error) {
    console.error("findHumanIdByPhone error:", error);
    return null;
  }
  return data?.[0]?.id ?? null;
}

// ── Conversation + message writes ────────────────────────────
interface ConversationRow {
  id: string;
  state: string;
  human_id: string | null;
  phone_e164: string;
  auto_send_enabled: boolean;
  autonomous_booking_enabled: boolean;
  agent_state: AgentState;
  agent_state_rev: number;
  lead_status: "collecting" | "awaiting_summary_confirm" | "records_created" | null;
  lead_payload: AgentState | null;
}

async function upsertConversation(
  supabase: SupabaseClient,
  phoneE164: string,
  humanId: string | null,
  lastInboundAt: string,
  lastCustomerText: string | null,
): Promise<ConversationRow> {
  // UPSERT by phone_e164 (which has a UNIQUE constraint in the schema).
  // We update the denormalised "inbox preview" fields on every inbound.
  //
  // IMPORTANT: do NOT write to unread_count here. Migration 029 adds a
  // DB trigger on whatsapp_messages that increments atomically when the
  // inbound message row is inserted below. Writing to unread_count from
  // here causes double-counting (the bug fixed in 029).
  //
  // We also pull auto_send_enabled and agent_state on the same round
  // trip so the agent can read them without an extra select. Both
  // columns come from migrations 026 and 038 respectively.
  // Important: only include human_id in the upsert body when humanId is
  // non-null. Supabase upsert with onConflict updates every column in
  // the body, so writing human_id: null would silently clobber a value
  // previously set by createNewCustomerRecords (in which case the agent
  // would re-onboard the customer next turn). humanId is only ever set
  // from findHumanIdByPhone which already returns existing links.
  const upsertBody: Record<string, unknown> = {
    phone_e164: phoneE164,
    // Phase E added a channel column (whatsapp | sms) and replaced
    // the single-column unique constraint on phone_e164 with a
    // composite (phone_e164, channel). All inbound here is from
    // Meta's WhatsApp webhook, so the channel is always 'whatsapp'.
    // The composite ON CONFLICT target is required after that
    // migration — using "phone_e164" alone fails with "there is no
    // unique or exclusion constraint matching the ON CONFLICT
    // specification".
    channel: "whatsapp",
    last_inbound_at: lastInboundAt,
    last_customer_text: lastCustomerText ?? undefined,
  };
  if (humanId !== null) {
    upsertBody.human_id = humanId;
  }
  const { data, error } = await supabase
    .from("whatsapp_conversations")
    .upsert(
      upsertBody,
      { onConflict: "phone_e164,channel" },
    )
    .select("id, state, human_id, phone_e164, auto_send_enabled, autonomous_booking_enabled, agent_state, agent_state_rev, lead_status, lead_payload")
    .single();

  if (error || !data) {
    throw new Error(`upsertConversation failed: ${error?.message}`);
  }

  const row = data as {
    id: string;
    state: string;
    human_id: string | null;
    phone_e164: string;
    auto_send_enabled: boolean | null;
    autonomous_booking_enabled: boolean | null;
    agent_state: unknown;
    agent_state_rev: number;
    lead_status: string | null;
    lead_payload: unknown;
  };

  const validLeadStatuses = new Set(["collecting", "awaiting_summary_confirm", "records_created"]);

  return {
    id: row.id,
    state: row.state,
    human_id: row.human_id,
    phone_e164: row.phone_e164,
    auto_send_enabled: row.auto_send_enabled === true,
    autonomous_booking_enabled: row.autonomous_booking_enabled === true,
    agent_state: (row.agent_state && typeof row.agent_state === "object"
      ? (row.agent_state as AgentState)
      : {}) as AgentState,
    agent_state_rev: row.agent_state_rev,
    lead_status: (typeof row.lead_status === "string" && validLeadStatuses.has(row.lead_status)
      ? row.lead_status as "collecting" | "awaiting_summary_confirm" | "records_created"
      : null) ?? null,
    lead_payload: (row.lead_payload && typeof row.lead_payload === "object"
      ? (row.lead_payload as AgentState)
      : null) ?? null,
  };
}

// True when this Meta message is already in whatsapp_messages. A failed
// lookup answers false, so a STOP is recorded rather than lost.
async function inboundAlreadyStored(
  supabase: SupabaseClient,
  metaMsgId: string | null | undefined,
): Promise<boolean> {
  if (!metaMsgId) return false;
  const { data, error } = await supabase
    .from("whatsapp_messages")
    .select("id")
    .eq("meta_message_id", metaMsgId)
    .limit(1);
  if (error) return false;
  return (data ?? []).length > 0;
}

async function insertInboundMessage(
  supabase: SupabaseClient,
  conversationId: string,
  eventId: string,
  metaMsgId: string | null,
  text: string | null,
  raw: MetaMessage,
  sentAt: string,
): Promise<{ duplicate: boolean; id: string | null }> {
  const { reaction_emoji, in_reply_to_meta_id } = reactionFields(raw);
  const { data, error } = await supabase.from("whatsapp_messages").insert({
    conversation_id: conversationId,
    event_id: eventId,
    direction: "inbound",
    role: "user",
    meta_message_id: metaMsgId,
    content: text,
    raw,
    reaction_emoji,
    in_reply_to_meta_id,
    status: "delivered", // inbound from Meta is by definition already delivered to us
    sent_at: sentAt,
  }).select("id").single();
  if (error) {
    // 23505 = unique_violation on idx_whatsapp_messages_meta_msg: the inbound
    // row already exists — Meta redelivered the message, or a concurrent
    // invocation of this same event won the insert race. That's a no-op, not a
    // failure, so signal it instead of throwing; the caller stops here so we
    // don't draft/auto-send a second reply.
    if (error.code === "23505" || error.message?.includes("idx_whatsapp_messages_meta_msg")) {
      return { duplicate: true, id: null };
    }
    throw new Error(`insertInboundMessage failed: ${error.message}`);
  }
  // The AFTER INSERT trigger whatsapp_messages_bump_unread (migration
  // 029) increments whatsapp_conversations.unread_count for us.
  return { duplicate: false, id: data?.id ?? null };
}

// ── Availability block ───────────────────────────────────────
// Queries get_small_medium_availability (migration 034) and formats
// the result as a prompt section. See the spec at
// docs/superpowers/specs/2026-04-24-whatsapp-agent-availability-design.md
//
// Format example:
//   --- Availability (next 30 days, small/medium dogs only) ---
//   Mon 27 Apr: 08:30 09:00 10:30 11:00 12:30
//   Tue 28 Apr: 08:30 09:00 09:30 10:00
//   Wed 29 Apr: 09:00 10:30
//
// - Always list the exact verified slots returned by the RPC.
// - Dates appear only when the RPC returned one or more verified slots.
// - Missing rows are unverified: they must not be translated into a closure,
//   a full day, or unavailable availability.
const AVAILABILITY_WINDOW_DAYS = 30;
const VERIFIED_SMALL_MEDIUM_NOTE =
  "Only the date-and-slot combinations listed above are verified. Any missing date is unverified — do NOT infer it is closed, full, or unavailable.";

function formatShortDate(isoDate: string): string {
  // "Mon 27 Apr" — matches the UK audience's natural reading
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

async function buildAvailabilityBlock(
  supabase: SupabaseClient,
  todayIso: string,
): Promise<string> {
  const toIso = addCalendarDays(todayIso, AVAILABILITY_WINDOW_DAYS);

  const { data, error } = await supabase.rpc("get_small_medium_availability", {
    p_from: todayIso,
    p_to: toIso,
  });

  const { data: exceptions, error: calendarError } = await supabase
    .from("day_settings").select("setting_date,is_open").gte("setting_date", todayIso).lte("setting_date", toIso).limit(32);
  const calendarLines = calendarError
    ? "Diary exceptions lookup unavailable; do not infer date-specific opening."
    : (exceptions ?? []).filter((r: { is_open: unknown }) => typeof r.is_open === "boolean")
      .map((r: { setting_date: string; is_open: boolean }) => `${r.setting_date}: ${r.is_open ? "open" : "closed"} (verified diary exception; not a capacity claim)`).join("\n");
  const calendarNote = calendarLines ? `\n${calendarLines}` : "";
  const header = `--- Availability (next ${AVAILABILITY_WINDOW_DAYS} days, small/medium dogs only) ---`;

  if (error) {
    console.warn("buildAvailabilityBlock RPC error:", error.message);
    return `${header}${calendarNote}\n(no verified slots returned — missing dates are unverified; only explicit diary exceptions establish open or closed)`;
  }

  // Group slots by date
  const byDate = new Map<string, string[]>();
  for (const row of (data ?? []) as Array<{ booking_date: string; slot: string }>) {
    const list = byDate.get(row.booking_date) ?? [];
    list.push(row.slot);
    byDate.set(row.booking_date, list);
  }

  const lines: string[] = [];
  for (const [iso, slots] of byDate) {
    if (slots.length === 0) continue;
    const label = formatShortDate(iso);
    const slotList = slots.join(" ");
    lines.push(`${label}: ${slotList}`);
  }

  if (lines.length === 0) {
    return `${header}${calendarNote}\n(no verified availability was returned — do NOT infer that any missing date is closed, full, or unavailable)`;
  }
  return `${header}${calendarNote}\n${lines.join("\n")}\n(${VERIFIED_SMALL_MEDIUM_NOTE})`;
}

// ── Large-dog availability block ──────────────────────────────
// Queries get_large_dog_day_availability (migration 035) and formats
// the result as a compact prompt section. Day-level only: the agent
// may name candidate days but never a time-of-day for a large dog.
// Spec: docs/superpowers/specs/2026-04-27-whatsapp-agent-large-dog-availability-design.md
//
// Format example:
//   --- Large-dog availability (next 30 days) ---
//   Days with capacity: Mon 27 Apr, Wed 29 Apr, Tue 05 May
//   Days fully booked: Tue 28 Apr, Mon 04 May, Wed 06 May
//
// - "Days fully booked" is omitted if every open day has capacity.
// - Body is a single "(no large-dog capacity ...)" line if no day has capacity.
// - On RPC error, returns an "(unavailable ...)" body and logs a warning.
async function buildLargeDogAvailabilityBlock(
  supabase: SupabaseClient,
  todayIso: string,
): Promise<string> {
  const toIso = addCalendarDays(todayIso, AVAILABILITY_WINDOW_DAYS);

  const { data, error } = await supabase.rpc("get_large_dog_day_availability", {
    p_from: todayIso,
    p_to: toIso,
  });

  const header = `--- Large-dog availability (next ${AVAILABILITY_WINDOW_DAYS} days) ---`;

  if (error) {
    console.warn("buildLargeDogAvailabilityBlock RPC error:", error.message);
    return `${header}\n(unavailable — tell the customer the team will check the diary)`;
  }

  const daysWithCapacity: string[] = [];
  const daysFullyBooked: string[] = [];

  for (const row of (data ?? []) as Array<{ booking_date: string; has_capacity: boolean }>) {
    const label = formatShortDate(row.booking_date);
    if (row.has_capacity) {
      daysWithCapacity.push(label);
    } else {
      daysFullyBooked.push(label);
    }
  }

  if (daysWithCapacity.length === 0) {
    return `${header}\n(no large-dog capacity in the next ${AVAILABILITY_WINDOW_DAYS} days — tell the customer the team will check the diary)`;
  }

  // The "Days with capacity:" / "Days fully booked:" prefixes are anchors
  // that the system prompt's HARD RULES block references verbatim. Keep
  // them in sync with the rule for large-dog availability above.
  const lines = [`Days with capacity: ${daysWithCapacity.join(", ")}`];
  if (daysFullyBooked.length > 0) {
    lines.push(`Days fully booked: ${daysFullyBooked.join(", ")}`);
  }
  return `${header}\n${lines.join("\n")}`;
}

// ── Known-state renderer ─────────────────────────────────────
// Compact one-block view of whatsapp_conversations.agent_state so
// Claude can read what we have already collected. Empty/null fields
// are skipped — a sparse block beats a dense one full of "unknown".
function renderAgentStateBlock(state: AgentState | null, dogFields = true): string | null {
  if (!state) return null;
  const labels: Array<[keyof AgentState, string]> = [
    ["customerName", "Customer first name"],
    ["customerSurname", "Customer surname"],
    ["dogName", "Dog name"],
    ["breed", "Breed"],
    ["dogSize", "Size"],
    ["dogAge", "Dog age"],
    ["coatCondition", "Coat condition"],
    ["service", "Service"],
    ["preferredDay", "Preferred day"],
    ["preferredTime", "Preferred time"],
  ];
  const lines: string[] = [];
  for (const [key, label] of labels) {
    if (!dogFields && ["dogName", "breed", "dogSize", "dogAge", "coatCondition", "service"].includes(key)) continue;
    const value = state[key];
    if (typeof value === "string" && value.trim()) {
      lines.push(`${label}: ${value}`);
    }
  }
  if (dogFields && Array.isArray(state.alerts) && state.alerts.length > 0) {
    lines.push(`Alerts: ${state.alerts.join(", ")}`);
  }
  if (lines.length === 0) return null;
  return `--- Known so far ---\n${lines.join("\n")}`;
}

// ── Context for Claude ───────────────────────────────────────
// We inject this as the user-turn content so the model clearly sees
// it as data rather than instruction. Keep it compact — Claude does
// better with less noise and the cost is per input token.
async function buildContext(
  supabase: SupabaseClient,
  conversationId: string,
  humanId: string | null,
  agentState: AgentState | null,
  autonomousBookingEnabled: boolean,
  reviewOnly = false,
  ownedDogIds = new Set<string>(),
  portalTrouble = false,
): Promise<string> {
  // Recent message history (last 20, oldest first)
  const { data: messages } = await supabase
    .from("whatsapp_messages")
    .select("direction, content, sent_at")
    .eq("conversation_id", conversationId)
    .order("sent_at", { ascending: false })
    .limit(20);

  // Param annotated explicitly: the Supabase row type is resolved from a
  // remote (esm.sh) type and can intermittently widen to `any`, which trips
  // noImplicitAny in the Deno type-check. A local supertype keeps it stable.
  const history = (messages ?? []).reverse().map(
    (m: { direction: string | null; content: string | null }) =>
      `${m.direction === "inbound" ? "Customer" : "Us"}: ${m.content ?? "(non-text)"}`,
  ).join("\n");

  const parts: string[] = [];

  // Give Claude today's date so it can interpret "tomorrow" / "next Monday"
  // in customer messages without needing a tool call.
  const today = new Date();
  const calendar = agentCalendar(today);
  const todayIso = calendar.today;
  const dayName = calendar.weekday;
  parts.push(`--- Today ---\n${dayName} ${todayIso} (Europe/London); tomorrow: ${calendar.tomorrow}`);

  parts.push(`--- Recent conversation (oldest first) ---\n${history || "(no prior messages)"}`);

  // Persistent extracted state — what we already know. Lets Claude
  // skip re-asking for things it has already collected. Only render
  // non-null fields so the prompt stays tight.
  const knownLines = renderAgentStateBlock(agentState, !humanId);
  if (knownLines) parts.push(knownLines);

  if (humanId) {
    const { data: human } = await supabase
      .from("humans")
      .select("name, surname, notes, history_flag")
      .eq("id", humanId)
      .single();

    if (human) {
      parts.push(
        `--- Customer ---\nName: ${human.name} ${human.surname}${
          human.history_flag ? ` (flag: ${human.history_flag})` : ""
        }${human.notes ? `\nNotes: ${human.notes}` : ""}`,
      );
    }

    const { data: dogs } = await supabase
      .from("dogs")
      .select("id, name, breed, size, groom_notes, alerts")
      .eq("human_id", humanId);

    if (dogs?.length) {
      for (const dog of dogs) if (typeof dog.id === "string") ownedDogIds.add(dog.id);
      const legacyDog = ownedDogIds.size === 1 && !Array.isArray(agentState?.dogs)
        ? [{dogId: [...ownedDogIds][0], dogAge: agentState?.dogAge, coatCondition: agentState?.coatCondition, service: agentState?.service, alerts: agentState?.alerts}]
        : [];
      for (const memory of parseDogMemory(agentState?.dogs ?? legacyDog, ownedDogIds)) {
        parts.push(`--- Conversation dog memory [dog_id: ${memory.dogId}] ---\n${JSON.stringify(memory)}\nThese are customer-reported conversation details, not verified profile changes. Canonical dog identity, breed and size stay in the Dogs block.`);
      }
      const dogLines = dogs.map((d: {
        id: string | null;
        name: string | null;
        breed: string | null;
        size: string | null;
        groom_notes: string | null;
        alerts: unknown;
      }) => {
        const alerts = Array.isArray(d.alerts) && d.alerts.length
          ? ` (alerts: ${d.alerts.join(", ")})`
          : "";
        const notes = d.groom_notes ? `\n    Notes: ${d.groom_notes}` : "";
        return `  - ${d.name} [dog_id: ${d.id}] (${d.breed}, ${d.size ?? "size unknown"})${alerts}${notes}`;
      }).join("\n");
      parts.push(`--- Dogs ---\n${dogLines}`);
    }

    const { data: policySettings, error: policyError } = await supabase
      .from("booking_policy_settings").select("booking_horizon_days").eq("singleton", true).maybeSingle();
    const horizon = contextHorizon(policySettings?.booking_horizon_days);
    const through = addCalendarDays(todayIso, horizon);
    if (policyError) console.warn("Booking context horizon lookup unavailable; using bounded 180-day context");
    const { data: bookings, error: bookingError } = await supabase
      .from("bookings")
      .select("id, booking_date, slot, service, status, confirmed, dogs!inner(name, human_id)")
      .eq("dogs.human_id", humanId)
      .gte("booking_date", todayIso)
      .lte("booking_date", through)
      .neq("status", "Cancelled")
      .order("booking_date", { ascending: true })
      .order("slot", { ascending: true })
      .limit(41);

    const visibleBookings = (bookings ?? []).filter((b: { status: string }) => b.status !== "Cancelled");
    if (bookingError) {
      parts.push("--- Upcoming bookings ---\n(lookup unavailable — do not claim the customer has no appointment or infer an appointment identity)");
    } else if (visibleBookings.length) {
      // booking_id rendered so the agent can populate old_booking_id for
      // reschedule / cancel booking_actions (see HARD RULES in SYSTEM_PROMPT).
      const bookingLines = visibleBookings.slice(0, 40).map((b: any) =>
        `  - ${b.dogs?.name ?? "?"}: ${b.booking_date} at ${b.slot} — ${b.service}${
          b.confirmed ? " (confirmed)" : " (unconfirmed)"
        } [status: ${b.status}] [booking_id: ${b.id}]`
      ).join("\n");
      parts.push(`--- Upcoming bookings (through ${through}; ${horizon}-day context window) ---\n${bookingLines}${visibleBookings.length > 40 ? "\nAdditional appointments omitted; staff lookup required. Do not infer an omitted appointment is absent." : ""}`);
    } else {
      parts.push(`--- Upcoming bookings ---\n(none found through ${through}; ${horizon}-day context window)`);
    }
  } else {
    parts.push(`--- Customer ---\nUnknown (phone not matched to any existing customer record). Do NOT address by name.`);
  }

  // Availability applies whether or not the customer is matched — the agent
  // might still propose a slot for a matched dog attached to a different
  // conversation, and unmatched customers will see it via staff approval anyway.
  parts.push(await buildAvailabilityBlock(supabase, todayIso));
  parts.push(await buildLargeDogAvailabilityBlock(supabase, todayIso));

  // Self-service nudge: when the customer is a known human AND staff
  // have turned autonomous booking OFF (AI auto mode, booking sub-toggle
  // off in the AIModeSelector), the agent should still help — but
  // instead of proposing a booking_action, it should point the customer
  // at the customer portal so they can pick their own slot. This block
  // tells Claude to append a warm CTA on booking-intent turns. It's an
  // additive instruction; the rest of the system prompt still applies
  // (e.g. don't propose a booking_action for large dogs).
  // The customer has told us the booking page failed them. Sending them back
  // to it is the loop customers complained about, so this replaces both
  // portal blocks below rather than adding to them.
  if (portalTrouble) {
    parts.push(
      [
        `--- Booking page trouble ---`,
        `Internal routing instruction, never customer-facing: the customer says the booking website or app is not working for them.`,
        `Do NOT include any link to the website, account or portal, and do not suggest they try again online.`,
        `Apologise briefly, say we'll book it in for them here on WhatsApp, and ask only for what is still missing (which dog, roughly which day or time). Do not propose booking_action; staff will make the booking.`,
      ].join("\n"),
    );
  } else if (humanId && !autonomousBookingEnabled) {
    parts.push(
      [
        `--- Self-service portal ---`,
        `Internal routing instruction, never customer-facing: this recognised customer must use their account for booking operations. Do not propose booking_action.`,
        `When the latest message is booking-related (intents: booking_query, booking_propose, booking_confirm, booking_change, booking_cancel), draft a warm, on-brand reply that:`,
        `  1. Answers the actual question using verified appointment or diary facts FIRST. A portal link never substitutes for the answer. State an explicit closure, the requested appointment date/time, or the verified requested slot when supplied.`,
        `  2. For booking operations, directs them to their account at ${CUSTOMER_PORTAL_URL} to check and complete the operation. For a factual appointment question, the verified answer is enough; a link is optional.`,
        `  3. Keeps the next step in their account; do not promise staff hand-off or invite a reply as a route to help.`,
        `Keep the brand sign-off (🎓🐶❤️ X) on the final line as normal. Don't paste the URL more than once. For non-booking intents (faq, greeting, smalltalk, escalate, etc.) this block doesn't apply — reply normally without the self-service link.`,
      ].join("\n"),
    );
  }

  // New-customer sign-up nudge: an unrecognised person asking to get started
  // can be pointed at the portal to set up their account ("Join the Pack"),
  // alongside the in-chat onboarding you're already running.
  if (!humanId && !portalTrouble) {
    parts.push(
      [
        `--- New customer sign-up ---`,
        `This person isn't on our records yet. If they're asking to book or get set up, you MAY include this sign-up link ONCE so they can create their account: ${CUSTOMER_PORTAL_URL}`,
        `Keep gathering their details conversationally as usual (see NEW CUSTOMER COLLECTION). Don't paste the link more than once, and don't use it for non-booking chit-chat.`,
      ].join("\n"),
    );
  }

  if (reviewOnly) parts.push("--- Review-only drafting mode ---\nThis reply is for staff review only. Do not propose booking_action or imply a booking has been made. No confirmation button will be sent for this draft. Use verified facts; never promise that an automatic action will follow.");
  return parts.join("\n\n");
}

// ── Claude call ──────────────────────────────────────────────
async function callClaude(
  context: string,
  latestMessage: string,
  ownedDogIds: ReadonlySet<string> = new Set(),
  knownCustomer = false,
): Promise<{ draft: DraftFromClaude; tokensIn: number; tokensOut: number; raw: unknown }> {
  const body = {
    model: CLAUDE_MODEL,
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content:
          `${context}\n\n--- Customer's latest message ---\n${latestMessage}\n\nDraft a reply now, reply with the JSON object only.`,
      },
    ],
  };

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    if (isCreditExhausted(errText)) await reportAiCreditExhausted("whatsapp-agent");
    throw new Error(`Anthropic API ${res.status}: ${errText}`);
  }

  const json: any = await res.json();
  if (json.stop_reason === "max_tokens") throw new Error("Claude output truncated; no draft or action saved");
  const textBlock = json.content?.find((c: any) => c.type === "text");
  if (!textBlock) throw new Error("Claude returned no text block");

  const draft = parseClaudeJson(textBlock.text, latestMessage, ownedDogIds, knownCustomer);

  return {
    draft,
    tokensIn: json.usage?.input_tokens ?? 0,
    tokensOut: json.usage?.output_tokens ?? 0,
    raw: json,
  };
}

// Best-effort JSON extractor. Claude occasionally wraps JSON in
// ```json fences despite being told not to — strip them before parse.
function parseClaudeJson(text: string, latestMessage: string, ownedDogIds: ReadonlySet<string>, knownCustomer: boolean): DraftFromClaude {
  let t = text.trim();
  // Strip leading/trailing code fences
  t = t.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();

  try {
    const parsed = JSON.parse(t);
    if (
      typeof parsed?.intent === "string" &&
      typeof parsed?.confidence === "number" &&
      typeof parsed?.proposed_text === "string"
    ) {
      return {
        intent: parsed.intent as Intent,
        confidence: parsed.confidence,
        proposed_text: parsed.proposed_text,
        booking_action: parseBookingAction(parsed.booking_action),
        extracted_state: parseExtractedState(parsed.extracted_state, latestMessage, ownedDogIds, knownCustomer),
      };
    }
  } catch {
    // fall through
  }

  // Fallback: something came back that we can't structure. Pick a
  // brand-voiced template based on a regex sniff of the inbound — at
  // least the customer gets a relevant holding reply rather than a
  // generic apology.
  // Truncate: the raw output can quote customer message content, which
  // must not be echoed wholesale into the function logs.
  console.warn(
    "parseClaudeJson: could not parse, returning fallback. Raw (first 200 chars):",
    text.slice(0, 200),
  );
  const guessedIntent = guessIntentFromText(latestMessage);
  return {
    intent: "escalate",
    confidence: 0.0,
    proposed_text: fallbackReplyForIntent(guessedIntent),
    extracted_state: null,
  };
}

// Whitelist of state-patch keys we accept from Claude's JSON. Anything
// else is silently dropped — keeps the column clean if a model decides
// to invent fields.
export function parseExtractedState(value: unknown, latestMessage = "", ownedDogIds: ReadonlySet<string> = new Set(), knownCustomer = ownedDogIds.size > 0): Partial<AgentState> | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const out: Partial<AgentState> = {};
  const stringKeys: (keyof AgentState)[] = [
    "customerName",
    "customerSurname",
    "dogName",
    "breed",
    "dogAge",
    "coatCondition",
    "service",
    "preferredDay",
    "preferredTime",
  ];
  for (const key of stringKeys) {
    const raw = v[key];
    if (typeof raw === "string" && raw.trim()) {
      (out as Record<string, unknown>)[key] = raw.trim().slice(0, 200);
    }
  }
  if (typeof v.dogSize === "string") {
    const ds = v.dogSize.toLowerCase();
    if (ds === "small" || ds === "medium" || ds === "large" || ds === "unknown") {
      out.dogSize = ds;
    }
  }
  if (Array.isArray(v.alerts)) {
    const alerts = v.alerts
      .filter((a): a is string => typeof a === "string" && a.trim().length > 0)
      .map((a) => a.trim().slice(0, 100))
      .slice(0, 10);
    if (alerts.length > 0) out.alerts = alerts;
  }
  if (Array.isArray(v.corrections)) {
    const corrections: NonNullable<AgentState["corrections"]> = [];
    for (const entry of v.corrections.slice(0, 5)) {
      if (!entry || typeof entry !== "object") continue;
      const { field, value: replacement, evidence } = entry as Record<string, unknown>;
      if (field !== "preferredDay" && field !== "preferredTime" && field !== "service") continue;
      if (typeof evidence !== "string" || !evidence.trim() || evidence.length > 200 || !latestMessage.includes(evidence)) continue;
      if (replacement !== null && (typeof replacement !== "string" || !replacement.trim() || replacement.length > 200)) continue;
      if (field === "service" && replacement !== null && !["full-groom", "bath-and-brush", "bath-and-deshed", "puppy-groom"].includes(replacement as string)) continue;
      corrections.push({ field, value: replacement === null ? null : (replacement as string).trim(), evidence });
    }
    if (corrections.length) out.corrections = corrections;
  }
  if (knownCustomer) {
    // Flat dog facts are ambiguous for known accounts; require canonical targeting.
    for (const key of ["dogName", "breed", "dogSize", "dogAge", "coatCondition", "alerts", "service"] as const) delete out[key];
    if (out.corrections) {
      out.corrections = out.corrections.filter(c => c.field !== "service");
      if (!out.corrections.length) delete out.corrections;
    }
    const dogs = parseDogMemory(v.dogs, ownedDogIds);
    if (dogs.length) out.dogs = dogs;
  }
  return Object.keys(out).length > 0 ? out : null;
}

function parseBookingAction(value: unknown): BookingActionFromClaude | null {
  if (!value || typeof value !== "object") return null;
  const obj = value as Record<string, unknown>;
  const action = obj.action;

  const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (action === "create") {
    const validServices = new Set([
      "full-groom",
      "bath-and-brush",
      "bath-and-deshed",
      "puppy-groom",
    ]);
    // Large dogs go through the day-only availability + staff path —
    // see HARD RULES in SYSTEM_PROMPT. Reject "large" at the parser so
    // a model that ignores the prompt can't sneak a large-dog booking
    // through to apply.
    const validSizes = new Set(["small", "medium"]);
    if (typeof obj.dog_id !== "string" || !uuidRe.test(obj.dog_id)) return null;
    if (typeof obj.booking_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(obj.booking_date)) return null;
    if (typeof obj.slot !== "string" || !/^\d{2}:\d{2}$/.test(obj.slot)) return null;
    if (typeof obj.service !== "string" || !validServices.has(obj.service)) return null;
    return {
      action: "create",
      dog_id: obj.dog_id,
      booking_date: obj.booking_date,
      slot: obj.slot,
      service: obj.service as "full-groom" | "bath-and-brush" | "bath-and-deshed" | "puppy-groom",
      ...(typeof obj.size === "string" && validSizes.has(obj.size)
        ? { size: obj.size as "small" | "medium" }
        : {}),
      ...(typeof obj.notes === "string" && obj.notes.trim()
        ? { notes: obj.notes.trim().slice(0, 300) }
        : {}),
    };
  }

  if (action === "reschedule") {
    if (typeof obj.old_booking_id !== "string" || !uuidRe.test(obj.old_booking_id)) return null;
    if (typeof obj.new_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(obj.new_date)) return null;
    if (typeof obj.new_slot !== "string" || !/^\d{2}:\d{2}$/.test(obj.new_slot)) return null;
    return {
      action: "reschedule",
      old_booking_id: obj.old_booking_id,
      new_date: obj.new_date,
      new_slot: obj.new_slot,
      ...(typeof obj.notes === "string" && obj.notes.trim()
        ? { notes: obj.notes.trim().slice(0, 300) }
        : {}),
    };
  }

  if (action === "cancel") {
    if (typeof obj.old_booking_id !== "string" || !uuidRe.test(obj.old_booking_id)) return null;
    // reason must be a meaningful explanation (>= 3 chars after trim) so the
    // cancel_reason column carries something legible, not just punctuation.
    if (typeof obj.reason !== "string" || obj.reason.trim().length < 3) return null;
    return {
      action: "cancel",
      old_booking_id: obj.old_booking_id,
      reason: obj.reason.trim().slice(0, 300),
    };
  }

  return null;
}

// ── Draft save ───────────────────────────────────────────────
interface DraftPolicy {
  riskLevel: RiskLevel;
  handoffRequired: boolean;
  autoSendEligible: boolean;
  draftOnly: boolean;
  answeredByStaff?: boolean;
}

async function saveDraft(
  supabase: SupabaseClient,
  conversationId: string,
  triggerMessageEventId: string | null,
  draft: DraftFromClaude,
  policy: DraftPolicy,
  tokensIn: number,
  tokensOut: number,
  rawResponse: unknown,
): Promise<string> {
  // Find the whatsapp_messages.id for the inbound message we just
  // inserted — trigger_message_id on the draft is a nice-to-have
  // for the admin UI to show "in response to this message".
  let triggerMessageId: string | null = null;
  if (triggerMessageEventId) {
    const { data } = await supabase
      .from("whatsapp_messages")
      .select("id")
      .eq("event_id", triggerMessageEventId)
      .eq("direction", "inbound")
      .order("sent_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    triggerMessageId = data?.id ?? null;
  }

  // requires_approval is the legacy v1 flag (always true). The new
  // handoff_required column is stricter — true only when human review
  // is mandatory, not just preferred. They're orthogonal: high-risk
  // sets both; routine medium-risk sets requires_approval=true and
  // handoff_required=false (staff approves but it's not urgent).
  const answeredByStaff = policy.answeredByStaff === true;
  const { data, error } = await supabase.from("whatsapp_drafts").insert({
    conversation_id: conversationId,
    trigger_message_id: triggerMessageId,
    proposed_text: draft.proposed_text,
    intent: draft.intent,
    confidence: Math.max(0, Math.min(1, draft.confidence)), // clamp
    requires_approval: true, // v1: always gated; auto-send fast-path runs after this row exists
    state: answeredByStaff ? "superseded" : "pending",
    ...(answeredByStaff
      ? { rejected_reason: "staff_replied", decided_at: new Date().toISOString() }
      : {}),
    risk_level: policy.riskLevel,
    handoff_required: policy.handoffRequired,
    auto_send_eligible: !answeredByStaff && !policy.draftOnly && policy.autoSendEligible,
    model: CLAUDE_MODEL,
    tokens_input: tokensIn,
    tokens_output: tokensOut,
    tool_calls: { ...(rawResponse as Record<string, unknown>), prompt_version: WHATSAPP_REPLY_PROMPT_VERSION, review_only: policy.draftOnly },
  }).select("id").single();
  if (error) throw new Error(`saveDraft failed: ${error.message}`);
  return data.id as string;
}

async function hasStaffReplyAfter(
  supabase: SupabaseClient,
  conversationId: string,
  inboundSentAt: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("whatsapp_messages")
    .select("id")
    .eq("conversation_id", conversationId)
    .eq("direction", "outbound")
    .eq("raw->>sent_by", "staff")
    .gt("sent_at", inboundSentAt)
    .limit(1)
    .maybeSingle();
  if (error) {
    throw new Error(`staff reply guard failed; automatic drafting stopped: ${error.message}`);
  }
  return data != null;
}

const HANDOFF_CARRY_DAYS = 14;

/**
 * Whether the customer asked for a person and nobody has answered yet, read
 * from the newest draft on the conversation:
 *   "carry"   — a handoff that only a newer inbound message superseded
 *               (trigger 20260520240000), with no staff reply since
 *               (whatsapp-send marks one `raw.sent_by = 'staff'`, #1063):
 *               this message needs its own handoff draft.
 *   "flagged" — a handoff still pending: an overlapping handler's carried
 *               draft, or one written after this message was stored. The
 *               request is open and already visible; add nothing.
 *   "clear"   — no open request.
 *   "unknown" — a lookup failed. Callers fail closed, because this message
 *               may already have hidden the only pending handoff.
 * A draft staff sent, rejected or answered never counts, nor does a STOP
 * acknowledgement, nor one older than HANDOFF_CARRY_DAYS: staff replies sent
 * before #1063 carry no marker, and a request that old was settled some other
 * way.
 */
type HandoffState = "carry" | "flagged" | "clear" | "unknown";

async function openHandoffState(supabase: SupabaseClient, conversationId: string): Promise<HandoffState> {
  const { data: latest, error } = await supabase
    .from("whatsapp_drafts")
    .select("created_at, state, rejected_reason, handoff_required, tool_calls, trigger_message_id")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false }) // the same tie-break settleCarriedDuplicates keeps
    .limit(1)
    .maybeSingle();
  if (error) {
    console.warn("openHandoffState: draft lookup failed:", error.message);
    return "unknown";
  }
  if (
    !latest?.handoff_required ||
    String((latest.tool_calls as Record<string, unknown> | null)?.opt_out_acknowledgement) === "true" ||
    Date.now() - Date.parse(latest.created_at) > HANDOFF_CARRY_DAYS * 24 * 60 * 60 * 1000
  ) {
    return "clear";
  }
  if (latest.state === "pending") return "flagged";
  if (latest.state !== "superseded" || latest.rejected_reason !== "newer_inbound") return "clear";
  // A staff reply answers the request from the moment its message arrived, not
  // from when the draft was saved: a reply in between sees no pending draft
  // to supersede, so it would otherwise be missed.
  let since = latest.created_at as string;
  if (latest.trigger_message_id) {
    const { data: trigger, error: triggerErr } = await supabase
      .from("whatsapp_messages")
      .select("sent_at")
      .eq("id", latest.trigger_message_id)
      .maybeSingle();
    if (triggerErr) {
      console.warn("openHandoffState: request message lookup failed:", triggerErr.message);
      return "unknown";
    }
    if (trigger?.sent_at && Date.parse(trigger.sent_at) < Date.parse(since)) since = trigger.sent_at;
  }
  const { data: staffReply, error: replyErr } = await supabase
    .from("whatsapp_messages")
    .select("id")
    .eq("conversation_id", conversationId)
    .eq("direction", "outbound")
    .eq("raw->>sent_by", "staff")
    .gt("sent_at", since)
    .limit(1)
    .maybeSingle();
  if (replyErr) {
    console.warn("openHandoffState: staff-reply lookup failed:", replyErr.message);
    return "unknown";
  }
  return staffReply ? "clear" : "carry";
}

/**
 * Keeps an open request for a person visible on this message: writes the
 * carried handoff draft when one is needed. Returns true while the request is
 * open, so the caller sends no script. A failed write throws, failing the
 * event; its replay finds the inbound already stored and resumes here.
 */
async function keepHandoffVisible(
  supabase: SupabaseClient,
  conversationId: string,
  eventId: string,
  text: string | null,
  state: HandoffState,
): Promise<boolean> {
  if (state === "clear") return false;
  if (state === "flagged") return true;
  const policy: DraftPolicy = {
    riskLevel: "high",
    handoffRequired: true,
    autoSendEligible: false,
    draftOnly: false,
  };
  const draft: DraftFromClaude = {
    intent: "escalate",
    confidence: 1,
    proposed_text: fallbackReplyForIntent(isPortalTrouble(text) ? "portal_trouble" : "handoff"),
    extracted_state: null,
  };
  await saveDraft(supabase, conversationId, eventId, draft, policy, 0, 0, {
    reason: state === "unknown"
      ? "carried_handoff: an earlier request for a person could not be checked, so a person should look"
      : "carried_handoff: an earlier request for a person is still unanswered",
    carried_handoff: true,
  });
  await settleCarriedDuplicates(supabase, conversationId);
  return true;
}

/**
 * Two messages handled at the same moment can both read "carry" and both save
 * a carried draft. Each handler then keeps only the newest pending carried
 * draft and supersedes the rest, so whichever finishes last, they converge on
 * one. (A unique index, as the STOP acknowledgement has, would need a
 * hand-applied migration.) Best effort: the draft this handler saved stands
 * either way.
 */
async function settleCarriedDuplicates(supabase: SupabaseClient, conversationId: string): Promise<void> {
  try {
    const { data, error } = await supabase
      .from("whatsapp_drafts")
      .select("id, created_at")
      .eq("conversation_id", conversationId)
      .eq("state", "pending")
      .eq("tool_calls->>carried_handoff", "true")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    const stale = ((data ?? []) as { id: string }[]).slice(1).map((d) => d.id);
    if (stale.length === 0) return;
    const { error: updateErr } = await supabase
      .from("whatsapp_drafts")
      .update({ state: "superseded", rejected_reason: "duplicate_carry", decided_at: new Date().toISOString() })
      .in("id", stale)
      .eq("state", "pending");
    if (updateErr) throw new Error(updateErr.message);
  } catch (err) {
    console.warn(
      `settleCarriedDuplicates: conversation ${conversationId} may keep a duplicate carried draft:`,
      err instanceof Error ? err.message : String(err),
    );
  }
}

/**
 * Records a customer's STOP: the number's own opt-out, auto-send off, and the
 * opt-out on every customer record whose phone is that number. Every write is
 * read back; any that does not land throws, so the event fails visibly rather
 * than reading as processed (AGENTS.md: never infer an outcome from an
 * attempted write). Idempotent, so a retry or a replayed event repeats it
 * safely.
 *
 * Says what it found: "applied" (this call applied the STOP) or "replay" (the
 * STOP was applied before: an event replayed after its inbound row failed, or
 * a retry after a response was lost). Both queue the staff acknowledgement.
 * That is safe without knowing which it was: the database keeps one
 * acknowledgement per STOP message in any state and refuses one for a number
 * that is not stopped now (migration 20261017120000), so asking again can
 * never produce a second draft or one that outlives a re-enable. It is also
 * what recovers a genuine STOP whose first attempt committed and lost every
 * response, however many invocations that takes.
 */
type StopRecorded = "applied" | "replay";

async function recordOptOut(
  supabase: SupabaseClient,
  conversation: { id: string; phone_e164: string | null },
  metaMsgId: string | null,
  state: { applied?: boolean },
): Promise<StopRecorded> {
  // 1. The number itself (migration 20261014120000). This is the whole of
  // the suppression for a number with no customer record, and the database
  // carries it to any record later created with, or changed to, this number.
  // A repeat STOP keeps the first time: the database keeps it
  // (trg_whatsapp_conversation_guard_stop). The write is deliberately
  // NOT filtered on "not yet stopped". Such a filter is checked against the
  // last committed row, so a STOP landing while staff re-enable the number
  // would match nothing, not wait, and be lost when the re-enable commits.
  // Matched by id alone, it waits for the re-enable and then stops the number
  // again (supabase/tests/246, #1016 final review).
  //
  // apply_whatsapp_stop (migration 20261016120000) keeps that unfiltered
  // by-id write, and in the same transaction records this Meta message in
  // whatsapp_stop_applications: a given message's STOP is applied once. A
  // replay whose STOP already committed (the inbound row then failed) is not
  // applied again, so it cannot undo a re-enable staff made since. The
  // customer step below is skipped then too: the database flagged the number's
  // records when the STOP was first applied, and flagging them now would undo
  // that re-enable. `state` carries the outcome across retries, so a retry
  // after the RPC committed redoes only the read-back and the customer step.
  if (state.applied === undefined) {
    const { data, error } = await supabase.rpc("apply_whatsapp_stop", {
      p_conversation_id: conversation.id,
      p_meta_message_id: metaMsgId,
    });
    if (error) {
      throw new Error(`STOP not recorded: could not store the number's opt-out (${error.message})`);
    }
    state.applied = (data as { applied?: boolean } | null)?.applied === true;
  }
  if (!state.applied) {
    console.log(`opt-out: STOP for message ${metaMsgId} was already applied; not applied again`);
    return "replay";
  }
  const { data: convStored, error: convReadErr } = await supabase
    .from("whatsapp_conversations")
    .select("whatsapp_opted_out_at, auto_send_enabled")
    .eq("id", conversation.id)
    .maybeSingle();
  const numberRow = convStored as { whatsapp_opted_out_at: string | null; auto_send_enabled: boolean | null } | null;
  if (convReadErr || !numberRow?.whatsapp_opted_out_at || numberRow.auto_send_enabled !== false) {
    throw new Error("STOP not recorded: the number's opt-out could not be confirmed");
  }
  // 2. Every customer record whose phone IS this number, however it
  // was typed ("07700 900123"), linked to the conversation or not.
  // Never the linked record just because it is linked: staff may
  // have changed that customer's number since, and this STOP must
  // not opt their new number out (#1016 review). The notify-*
  // functions that send WhatsApp through Twilio read only this flag.
  const optOutIds = new Set<string>();
  const senderPhone = conversation.phone_e164 ?? "";
  const phonePattern = phoneMatchPattern(senderPhone);
  if (phonePattern) {
    const { data: onNumber, error: lookupErr } = await supabase
      .from("humans")
      .select("id, phone")
      .filter("phone", "match", phonePattern);
    if (lookupErr) {
      throw new Error(`STOP not recorded: could not look up customers on this number (${lookupErr.message})`);
    }
    const senderKey = phoneMatchKey(senderPhone);
    for (const row of (onNumber ?? []) as { id: string; phone: string | null }[]) {
      if (phoneMatchKey(row.phone) === senderKey) optOutIds.add(row.id);
    }
  }
  if (optOutIds.size > 0) {
    const ids = [...optOutIds];
    const { error: optOutErr } = await supabase
      .from("humans")
      .update({
        whatsapp_opted_out: true,
        whatsapp_opted_out_at: new Date().toISOString(),
        whatsapp_opted_out_reason: "asked_on_whatsapp",
      })
      .in("id", ids)
      .eq("whatsapp_opted_out", false);
    if (optOutErr) {
      throw new Error(`STOP not recorded: could not flag the customer as opted out (${optOutErr.message})`);
    }
    // Read every record back rather than infer from the write: a
    // filter that matched nothing must not pass as recorded.
    const { data: stored, error: readErr } = await supabase
      .from("humans")
      .select("id, whatsapp_opted_out")
      .in("id", ids);
    const rows = (stored ?? []) as { id: string; whatsapp_opted_out: boolean | null }[];
    if (readErr || rows.length !== ids.length || rows.some((row) => row.whatsapp_opted_out !== true)) {
      throw new Error("STOP not recorded: the customer's opt-out flag could not be confirmed");
    }
    console.log(`opt-out: flagged ${ids.length} customer record(s) on conversation ${conversation.id}`);
    // Tell staff. A STOP switches WhatsApp off for this customer and essential
    // messages then go by text (_shared/channelPolicy.ts); a person should still
    // check which channels they are happy with. Best effort and deduplicated per
    // customer, so a retried or replayed STOP cannot add a second to-do or fail
    // the event.
    await Promise.all(
      ids.map((id) => raiseFollowUpTodo(supabase, id, "stopped_whatsapp", { reply: "none" })),
    );
  }
  return "applied";
}

// A transient database error must not leave a STOP unrecorded: try the
// idempotent writes again after a short pause before failing the event.
const OPT_OUT_RETRY_DELAYS_MS = [200, 800];

async function recordOptOutWithRetry(
  supabase: SupabaseClient,
  conversation: { id: string; phone_e164: string | null },
  metaMsgId: string | null,
): Promise<StopRecorded> {
  // One state for every attempt: once apply_whatsapp_stop has answered, a
  // retry must not call it again (it would answer "already applied").
  const state: { applied?: boolean } = {};
  for (let attempt = 0; ; attempt++) {
    try {
      return await recordOptOut(supabase, conversation, metaMsgId, state);
    } catch (err) {
      const delay = OPT_OUT_RETRY_DELAYS_MS[attempt];
      if (delay === undefined) throw err;
      console.warn(`opt-out: attempt ${attempt + 1} failed, retrying:`, err instanceof Error ? err.message : err);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

// Persist memory before dependent draft, onboarding or booking work.
// A failed or missing-row write stops the event rather than using unsaved facts.
async function persistAgentState(
  supabase: SupabaseClient,
  conversationId: string,
  original: AgentState,
  revision: number,
  patch: Partial<AgentState>,
  allowRebase: boolean,
): Promise<boolean> {
  let state = mergeAgentState(original, patch);
  if (!Number.isSafeInteger(revision) || revision < 0) throw new Error("Agent memory revision unavailable; processing stopped");
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data, error } = await supabase.rpc("compare_and_set_whatsapp_agent_state", {
      p_conversation_id: conversationId, p_expected_revision: revision, p_state: state,
    });
    const result = data?.[0];
    if (error || !result) throw new Error("Agent memory save failed; dependent processing stopped");
    if (result.saved === true) return attempt === 1;
    if (!allowRebase || attempt === 1 || !Number.isSafeInteger(result.agent_state_rev) || !result.agent_state || typeof result.agent_state !== "object") break;
    const rebased = rebaseAgentPatch(original, result.agent_state as AgentState, patch);
    if (!rebased) break;
    state = rebased;
    revision = result.agent_state_rev;
  }
  throw new Error("Agent memory conflict; dependent processing stopped");
}

// Auto-dispatch hook. Calls whatsapp-send with mode:'draft' so the
// existing pipeline handles the Meta call, the outbound message row,
// and updating the draft state to 'auto_sent'. We do NOT short-circuit
// any of that here — keeping a single send code path.
async function dispatchIfEligible(
  draftId: string,
  policy: DraftPolicy,
): Promise<void> {
  if (policy.draftOnly || !policy.autoSendEligible) return;
  if (!SEND_INTERNAL_SECRET) {
    console.warn("dispatchIfEligible: SEND_INTERNAL_SECRET is not set; skipping auto-send");
    return;
  }
  try {
    const res = await fetch(WHATSAPP_SEND_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-internal-secret": SEND_INTERNAL_SECRET,
      },
      body: JSON.stringify({
        mode: "draft",
        draft_id: draftId,
        ai_initiated: true,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.warn(`dispatchIfEligible: whatsapp-send returned ${res.status}: ${errText}`);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn("dispatchIfEligible failed (non-fatal):", message);
  }
}

// ── Booking-entry dispatch helpers ───────────────────────────

/** True if we've recently sent a booking-entry or Flow message on this
 *  conversation — used only to swallow accidental rapid-repeat "book" texts
 *  (e.g. the same message sent twice). Kept short (3 min) so a genuine new
 *  booking request a few minutes later still gets a fresh entry. */
async function recentlySentBookEntry(
  supabase: SupabaseClient,
  conversationId: string,
): Promise<boolean> {
  const since = new Date(Date.now() - 3 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("whatsapp_messages")
    .select("id, content")
    .eq("conversation_id", conversationId)
    .eq("direction", "outbound")
    .gte("sent_at", since)
    .or("content.ilike.[book_entry]%,content.ilike.[flow:%");
  if (error) {
    console.warn("recentlySentBookEntry query failed (treating as not-recent):", error.message);
    return false;
  }
  return (data?.length ?? 0) > 0;
}

/** Message 1: the tap-to-confirm identity message (book_entry send mode). */
async function dispatchBookEntry(
  conversationId: string,
  humanId: string,
  phoneE164: string,
): Promise<BookEntryOutcome> {
  if (!SEND_INTERNAL_SECRET) {
    console.warn("dispatchBookEntry: SEND_INTERNAL_SECRET not set; skipping");
    return { kind: "refused", reason: "missing_send_configuration" };
  }
  try {
    const res = await fetch(WHATSAPP_SEND_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-secret": SEND_INTERNAL_SECRET },
      body: JSON.stringify({
        mode: "book_entry",
        to: phoneE164,
        conversation_id: conversationId,
        human_id: humanId,
        ai_initiated: true,
      }),
    });
    const outcome = await bookEntryOutcome(res);
    if (outcome.kind !== "accepted") console.warn(`dispatchBookEntry: ${outcome.kind} ${outcome.reason}`);
    return outcome;
  } catch (err) {
    console.warn("dispatchBookEntry failed (non-fatal):", err instanceof Error ? err.message : String(err));
    return { kind: "uncertain", reason: "network_or_timeout" };
  }
}

/** Message 2: open the existing multi-dog Flow inside WhatsApp. */
async function dispatchBookingFlow(
  conversationId: string,
  humanId: string,
  phoneE164: string,
): Promise<void> {
  if (!SEND_INTERNAL_SECRET) {
    console.warn("dispatchBookingFlow: SEND_INTERNAL_SECRET not set; skipping");
    return;
  }
  if (!WHATSAPP_BOOKING_FLOW_ID) {
    console.warn("dispatchBookingFlow: WHATSAPP_BOOKING_FLOW_ID not set; cannot open the Flow");
    return;
  }
  const bodyText =
    `Choose which dogs are coming, select their services, then pick an available date and drop-off time—all here in WhatsApp.\n\n` +
    `You can review everything before confirming. 🐾`;
  try {
    const res = await fetch(WHATSAPP_SEND_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-secret": SEND_INTERNAL_SECRET },
      body: JSON.stringify({
        mode: "flow",
        to: phoneE164,
        conversation_id: conversationId,
        human_id: humanId,
        flow_id: WHATSAPP_BOOKING_FLOW_ID,
        flow_type: "appointment_booking",
        body_text: bodyText,
        cta: "Choose dogs & book",
        ai_initiated: true,
      }),
    });
    if (!res.ok) {
      console.warn(`dispatchBookingFlow: whatsapp-send returned ${res.status}: ${await res.text()}`);
    }
  } catch (err) {
    console.warn("dispatchBookingFlow failed (non-fatal):", err instanceof Error ? err.message : String(err));
  }
}

// ── Manage-booking (Flow C): cancel & reschedule ─────────────
// A recognised customer can cancel or reschedule their own upcoming visit.
// Whole-visit granularity; 24h cut-off → staff; reschedule reuses the booking
// Flow; multiple upcoming → a nonce-backed list. Cancellation reuses the
// existing confirm-buttons + apply-customer-confirm machinery; the actual
// destructive write is the group-aware cancel RPC.

/** POST to whatsapp-send; true on 2xx. */
async function callWhatsappSend(body: Record<string, unknown>): Promise<boolean> {
  if (!SEND_INTERNAL_SECRET) {
    console.warn("callWhatsappSend: SEND_INTERNAL_SECRET not set; skipping");
    return false;
  }
  try {
    const res = await fetch(WHATSAPP_SEND_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-secret": SEND_INTERNAL_SECRET },
      body: JSON.stringify({ ...body, ai_initiated: true }),
    });
    if (!res.ok) console.warn(`whatsapp-send ${body.mode} ai_initiated=true returned ${res.status}: ${await res.text()}`);
    return res.ok;
  } catch (err) {
    console.warn(`whatsapp-send ${body.mode} ai_initiated=true failed:`, err instanceof Error ? err.message : String(err));
    return false;
  }
}

function sendManageText(conversationId: string, text: string): Promise<boolean> {
  return callWhatsappSend({ mode: "manual", conversation_id: conversationId, text });
}

/** Debounce: a manage *picker list* sent on this convo in the last 3 min.
 *  Deliberately does NOT match `[flow:…]` sends — those include the ordinary
 *  booking Flow (Message 2), which must not swallow a later reschedule. */
async function recentlySentManageBooking(supabase: SupabaseClient, conversationId: string): Promise<boolean> {
  const since = new Date(Date.now() - 3 * 60 * 1000).toISOString();
  const { data } = await supabase
    .from("whatsapp_messages")
    .select("id")
    .eq("conversation_id", conversationId)
    .eq("direction", "outbound")
    .gte("sent_at", since)
    .ilike("content", "[manage_list]%");
  return (data?.length ?? 0) > 0;
}

/** A live (awaiting confirm, unexpired) cancel already staged on this convo. */
async function hasLiveCancelAction(supabase: SupabaseClient, conversationId: string): Promise<boolean> {
  const { data } = await supabase
    .from("whatsapp_booking_actions")
    .select("id, customer_confirm_expires_at")
    .eq("conversation_id", conversationId)
    .eq("action", "cancel")
    .eq("state", "awaiting_customer_confirm")
    .order("created_at", { ascending: false })
    .limit(1);
  const row = data?.[0] as { customer_confirm_expires_at?: string } | undefined;
  if (!row) return false;
  const exp = row.customer_confirm_expires_at ? new Date(row.customer_confirm_expires_at) : null;
  return !exp || exp > new Date();
}

interface ResolvedUpcoming {
  visits: UpcomingVisit[];
  dogSizes: Record<string, DogSize>;
}

/** Fetch + group a customer's upcoming Booked/Reconfirmed visits (ownership via dogs join). */
async function resolveUpcomingGroupsForHuman(
  supabase: SupabaseClient,
  humanId: string,
  now: Date,
): Promise<ResolvedUpcoming> {
  const today = salonToday(now);
  const { data, error } = await supabase
    .from("bookings")
    .select("id, group_id, booking_date, slot, service, dog_id, dogs!inner(human_id, name, size)")
    .in("status", ["Booked", "Reconfirmed"])
    .eq("dogs.human_id", humanId)
    .gte("booking_date", today)
    .order("booking_date")
    .order("slot");
  if (error) {
    console.error("resolveUpcomingGroupsForHuman failed:", error.message);
    return { visits: [], dogSizes: {} };
  }
  const dogSizes: Record<string, DogSize> = {};
  const rows: ManageBookingRow[] = ((data as Array<Record<string, unknown>>) ?? []).map((r) => {
    const dog = r.dogs as { name?: string; size?: DogSize } | null;
    if (dog?.size) dogSizes[r.dog_id as string] = dog.size;
    return {
      id: r.id as string,
      group_id: (r.group_id as string | null) ?? null,
      booking_date: r.booking_date as string,
      slot: r.slot as string,
      service: (r.service as string | null) ?? null,
      dog_id: r.dog_id as string,
      dog_name: dog?.name ?? "your dog",
      size: dog?.size ?? null,
    };
  });
  return { visits: groupUpcomingBookings(rows), dogSizes };
}

function dispatchManageList(
  conversationId: string,
  humanId: string,
  phoneE164: string,
  nonce: string,
  visits: UpcomingVisit[],
): Promise<boolean> {
  const rows = visits.slice(0, 10).map((v) => ({
    id: manageRowId(nonce, v.key),
    title: joinNames(v.dogs.map((d) => d.name)),
    description: v.label.replace(/^.*groom on /, ""), // "Wed 24 Jun at 9:30"
  }));
  return callWhatsappSend({
    mode: "list",
    to: phoneE164,
    conversation_id: conversationId,
    human_id: humanId,
    body_text: "You've got a few grooms coming up — which one would you like to manage? 🐾",
    button_text: "Choose a groom",
    section_title: "Upcoming grooms",
    rows,
  });
}

async function dispatchManageCancel(
  supabase: SupabaseClient,
  conversationId: string,
  visit: UpcomingVisit,
): Promise<boolean> {
  // Single active: supersede any prior pending/awaiting cancel on this convo.
  await supabase
    .from("whatsapp_booking_actions")
    .update({ state: "rejected_by_customer", rejection_reason: "superseded_by_new_manage" })
    .eq("conversation_id", conversationId)
    .eq("action", "cancel")
    .in("state", ["pending", "awaiting_customer_confirm"]);

  const { data, error } = await supabase
    .from("whatsapp_booking_actions")
    .insert({
      conversation_id: conversationId,
      action: "cancel",
      target_booking_id: visit.bookingIds[0],
      payload: {
        reason: "Customer cancelled via WhatsApp",
        cancel_whole_group: true,
        visit_start_at: visit.startAt,
        booking_ids: visit.bookingIds,
        group_id: visit.groupId,
      },
      state: "pending",
    })
    .select("id")
    .single();
  if (error || !data) {
    console.error("dispatchManageCancel: stage failed:", error?.message);
    return false;
  }
  return callWhatsappSend({
    mode: "confirm_buttons",
    conversation_id: conversationId,
    booking_action_id: (data as { id: string }).id,
    summary_text: `Just checking — do you want to cancel ${visit.label}?`,
    action_kind: "cancel",
  });
}

function dispatchRescheduleFlow(
  conversationId: string,
  humanId: string,
  phoneE164: string,
  visit: UpcomingVisit,
  dogSizes: Record<string, DogSize>,
): Promise<boolean> {
  if (!WHATSAPP_BOOKING_FLOW_ID) {
    console.warn("dispatchRescheduleFlow: WHATSAPP_BOOKING_FLOW_ID not set; cannot open the Flow");
    return Promise.resolve(false);
  }
  const initialState = buildRescheduleInitialState(visit, dogSizes);
  // Open on WELCOME (rendered inline) with the dogs/services pre-seeded; the
  // endpoint routes WELCOME→SELECT_DATE for reschedule mode, skipping the pet
  // + per-dog screens. (SELECT_DATE can't be the opening screen — its dates
  // data is computed by the endpoint, not carried in the flow message.)
  return callWhatsappSend({
    mode: "flow",
    to: phoneE164,
    conversation_id: conversationId,
    human_id: humanId,
    flow_id: WHATSAPP_BOOKING_FLOW_ID,
    flow_type: "cancel_reschedule",
    initial_state: initialState,
    initial_data: {
      greeting: "Let's move your groom 🐾",
      intro: "Same dogs and service — just pick a new day and time on the next screens.",
    },
    body_text: `No worries — let's move ${visit.label}. Tap below to pick a new day and time 🐾`,
    cta: "Pick a new time",
  });
}

/** Blocked change: tell the customer warmly and flag it for staff. */
async function manageCutoffHandoff(
  supabase: SupabaseClient,
  conversationId: string,
  humanId: string,
  eventId: string | null,
  action: "cancel" | "reschedule",
): Promise<void> {
  const msg = action === "cancel"
    ? "This appointment has already started, so I need the team to check its status before cancelling. I've flagged it for the team and someone will pick it up as soon as they can. 🐾"
    : "This appointment is within 24 hours, so I can't move it automatically here. I've flagged it for the team so they can help you properly. 🐾";
  const replied = await sendManageText(conversationId, msg);
  const policy: DraftPolicy = { riskLevel: "high", handoffRequired: true, autoSendEligible: false, draftOnly: false };
  const draft: DraftFromClaude = {
    intent: "escalate",
    confidence: 0,
    proposed_text:
      `[Blocked ${action}] Customer asked to ${action} after its permitted deadline — needs the team. They've already been told you'll be in touch.`,
    extracted_state: null,
  };
  try {
    await saveDraft(supabase, conversationId, eventId, draft, policy, 0, 0, { reason: `manage_deadline:${action}` });
  } finally {
    // The customer has just been told the team will help. Make that true on
    // the staff side too: a draft only shows to whoever opens the inbox, and
    // a failed draft save must not cost them the to-do as well.
    await raiseFollowUpTodo(
      supabase,
      humanId,
      action === "cancel" ? "manage_deadline_cancel" : "manage_deadline_reschedule",
      { reply: replied ? "sent" : "unconfirmed" },
    );
  }
}

/** Run the chosen action against a resolved visit and its applicable deadline. */
async function executeManageAction(
  supabase: SupabaseClient,
  conversationId: string,
  humanId: string,
  phoneE164: string,
  eventId: string | null,
  action: "cancel" | "reschedule",
  visit: UpcomingVisit,
  dogSizes: Record<string, DogSize>,
): Promise<void> {
  if (isManageActionBlocked(action, new Date(visit.startAt), new Date())) {
    await manageCutoffHandoff(supabase, conversationId, humanId, eventId, action);
    return;
  }
  if (action === "cancel") {
    await dispatchManageCancel(supabase, conversationId, visit);
  } else {
    await dispatchRescheduleFlow(conversationId, humanId, phoneE164, visit, dogSizes);
  }
}

/**
 * Handle a manage-booking (cancel/reschedule) message for a recognised
 * customer. Returns true if it owned the message (agent should `continue`).
 * Triggers: a manage:* list tap, a Cancel/Reschedule template button, or typed
 * booking_cancel/booking_change intent. Client ids are hints — everything is
 * re-resolved + re-checked server-side.
 */
async function handleManageBooking(
  supabase: SupabaseClient,
  conversation: ConversationRow,
  msg: MetaInboundMessage,
  text: string | null,
  phoneE164: string,
  eventId: string | null,
): Promise<boolean> {
  const humanId = conversation.human_id;
  if (!humanId) return false;
  const now = new Date();

  // (a) List selection — a tap on a manage:<nonce>:<key> row.
  const parsed = parseManageRowId(msg.interactive?.list_reply?.id);
  if (parsed) {
    const { data: session } = await supabase
      .from("whatsapp_manage_sessions")
      .select("id, human_id, action, status, expires_at")
      .eq("id", parsed.nonce)
      .maybeSingle();
    const s = session as
      | { id: string; human_id: string; action: string; status: string; expires_at: string }
      | null;
    // Not this customer's menu, or no such menu: nothing to hand over, so the
    // original "start again" reply stands and staff get no task.
    if (!s || s.human_id !== humanId) {
      await sendManageText(
        conversation.id,
        'That selection has expired — just send "cancel" or "reschedule" again and I\'ll pull your bookings up. 🐾',
      );
      return true;
    }
    // A second tap on a menu already used: the first tap is being handled.
    if (s.status === "consumed") {
      await sendManageText(
        conversation.id,
        "You've already picked that one — have a look at the message I sent after it. 🐾",
      );
      return true;
    }
    // An older menu tapped after a newer one was sent: the newer one works.
    if (s.status === "superseded") {
      await sendManageText(
        conversation.id,
        "That's an older list — please pick from the latest one I sent. 🐾",
      );
      return true;
    }
    if (s.status !== "pending_selection" || new Date(s.expires_at) < now) {
      // A genuine timeout is a dead end: rather than sending the customer
      // round again, hand it to the team and say so.
      const replied = await sendManageText(
        conversation.id,
        "Sorry, that menu timed out. I've passed it to the team and they'll sort it with you here. 🐾",
      );
      await raiseFollowUpTodo(supabase, humanId, "manage_selection_expired", {
        reply: replied ? "sent" : "unconfirmed",
      });
      return true;
    }
    // Re-resolve live, re-validate, consume the nonce (single-use).
    const { visits, dogSizes } = await resolveUpcomingGroupsForHuman(supabase, humanId, now);
    await supabase
      .from("whatsapp_manage_sessions")
      .update({ status: "consumed", selected_key: parsed.visitKey })
      .eq("id", s.id);
    const visit = visits.find((v) => v.key === parsed.visitKey);
    if (!visit) {
      const replied = await sendManageText(
        conversation.id,
        "That booking has changed since I showed it, so I've passed it to the team and they'll sort it with you here. 🐾",
      );
      await raiseFollowUpTodo(supabase, humanId, "manage_booking_gone", {
        reply: replied ? "sent" : "unconfirmed",
      });
      return true;
    }
    await executeManageAction(
      supabase,
      conversation.id,
      humanId,
      phoneE164,
      eventId,
      s.action === "reschedule" ? "reschedule" : "cancel",
      visit,
      dogSizes,
    );
    return true;
  }

  // (b)/(c) Fresh intent — Cancel/Reschedule template button or typed text.
  const btn = msg.button?.text?.trim().toLowerCase();
  let action: "cancel" | "reschedule" | null = null;
  if (btn === "cancel") action = "cancel";
  else if (btn === "reschedule" || btn === "rebook") action = "reschedule";
  else if (text) {
    const intent = guessIntentFromText(text);
    if (intent === "booking_cancel") action = "cancel";
    else if (intent === "booking_change") action = "reschedule";
  }
  if (!action) return false;

  // Debounce: a live cancel confirm already out, or a recent list/flow send.
  if (action === "cancel" && (await hasLiveCancelAction(supabase, conversation.id))) {
    await sendManageText(
      conversation.id,
      'You\'ve already got a cancellation waiting — just tap "Yes, cancel" or "No" on the message above. 🐾',
    );
    return true;
  }
  if (await recentlySentManageBooking(supabase, conversation.id)) return true;

  const { visits, dogSizes } = await resolveUpcomingGroupsForHuman(supabase, humanId, now);
  if (visits.length === 0) {
    await sendManageText(
      conversation.id,
      "I can't see any upcoming grooms booked in for you just now. Want to book one in? 🐾",
    );
    return true;
  }
  if (visits.length === 1) {
    await executeManageAction(supabase, conversation.id, humanId, phoneE164, eventId, action, visits[0], dogSizes);
    return true;
  }

  // Multiple upcoming → nonce-backed list. Supersede any prior pending pick.
  await supabase
    .from("whatsapp_manage_sessions")
    .update({ status: "superseded" })
    .eq("human_id", humanId)
    .eq("status", "pending_selection");
  const { data: sess, error: sessErr } = await supabase
    .from("whatsapp_manage_sessions")
    .insert({
      human_id: humanId,
      conversation_id: conversation.id,
      action,
      candidate_visits: visits,
      status: "pending_selection",
    })
    .select("id")
    .single();
  if (sessErr || !sess) {
    console.error("handleManageBooking: manage session insert failed:", sessErr?.message);
    await sendManageText(
      conversation.id,
      "Sorry — something went wrong pulling your bookings up. Please try again in a moment. 🐾",
    );
    return true;
  }
  await dispatchManageList(conversation.id, humanId, phoneE164, (sess as { id: string }).id, visits);
  return true;
}

// Slot values the autonomous create path will write. Used as a final
// guard in case parseBookingAction lets through a parseable-but-not-real
// HH:MM. Reschedule's new_slot is validated against the same set.
const VALID_SLOTS = new Set([
  "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00",
]);

// Write a row to whatsapp_ai_action_audit for every saveBookingAction
// invocation, regardless of outcome. Inserts that fail are warned but
// not thrown — audit must never block a staging decision.
async function auditAiAction(
  supabase: SupabaseClient,
  conversationId: string,
  draftId: string,
  actionKind: "create" | "reschedule" | "cancel",
  outcome:
    | "staged"
    | "rejected_capacity"
    | "rejected_rate_limit"
    | "rejected_ownership"
    | "rejected_invalid",
  payload: unknown,
  reason: string | null = null,
) {
  const { error } = await supabase.from("whatsapp_ai_action_audit").insert({
    conversation_id: conversationId,
    draft_id: draftId,
    action_kind: actionKind,
    outcome,
    reason,
    payload,
  });
  if (error) {
    console.warn("auditAiAction insert failed:", error.message);
  }
}

// Count rows in whatsapp_ai_action_audit where outcome='staged' for this
// conversation in the last 24h. Drives the AI_BOOKING_DAILY_CAP gate.
async function countRecentStagedActions(
  supabase: SupabaseClient,
  conversationId: string,
): Promise<number> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error } = await supabase
    .from("whatsapp_ai_action_audit")
    .select("id", { count: "exact", head: true })
    .eq("conversation_id", conversationId)
    .eq("outcome", "staged")
    .gte("created_at", since);
  if (error) {
    // Fail closed-ish: log and treat as 0 so we don't deadlock the AI on
    // an audit-table outage, but the warn signals the operator.
    console.warn("countRecentStagedActions failed:", error.message);
    return 0;
  }
  return count ?? 0;
}

// Re-validate slot capacity at stage time using the SECURITY DEFINER
// helpers added in 20260519055000_capacity_helpers_security_definer.
// The model's availability data may be a few minutes stale; this catches
// races where another booking landed between the model's read and now.
// Mirror of engine/capacity.ts + the validate_booking_capacity trigger:
// total slot capacity = 2 seats, large dog seats vary by slot, max one
// large dog per slot.
async function checkSlotCapacity(
  supabase: SupabaseClient,
  dogSize: string,
  date: string,
  slot: string,
  excludeBookingId: string | null = null,
): Promise<{ ok: boolean; reason: string | null }> {
  const { data: seatsUsed, error: usedErr } = await supabase.rpc(
    "get_seats_used",
    { p_date: date, p_slot: slot, p_exclude_id: excludeBookingId },
  );
  if (usedErr) {
    return { ok: false, reason: `get_seats_used failed: ${usedErr.message}` };
  }
  const seatsNeeded =
    dogSize === "large"
      ? slot === "08:30" || slot === "09:00" || slot === "12:00"
        ? 1
        : 2
      : 1;
  const SLOT_CAPACITY = 2;
  const used = typeof seatsUsed === "number" ? seatsUsed : 0;
  if (used + seatsNeeded > SLOT_CAPACITY) {
    return {
      ok: false,
      reason: `seats_used=${used} + seats_needed=${seatsNeeded} > ${SLOT_CAPACITY}`,
    };
  }
  if (dogSize === "large") {
    const { data: hasLarge, error: lgErr } = await supabase.rpc(
      "has_large_dog",
      { p_date: date, p_slot: slot, p_exclude_id: excludeBookingId },
    );
    if (lgErr) {
      return { ok: false, reason: `has_large_dog failed: ${lgErr.message}` };
    }
    if (hasLarge) {
      return { ok: false, reason: "slot already has a large dog" };
    }
  }
  return { ok: true, reason: null };
}

async function saveBookingAction(
  supabase: SupabaseClient,
  conversationId: string,
  draftId: string,
  draft: DraftFromClaude,
  policy: DraftPolicy,
) {
  if (policy.draftOnly) return;
  const action = draft.booking_action;
  if (!action) return;

  // Rate-limit gate. Counts STAGED actions in the last 24h for this
  // conversation; rejected attempts don't count, so a confused model
  // burning the same slot 10 times in a row won't lock the customer out.
  const recentStaged = await countRecentStagedActions(supabase, conversationId);
  if (recentStaged >= AI_BOOKING_DAILY_CAP) {
    await auditAiAction(
      supabase,
      conversationId,
      draftId,
      action.action,
      "rejected_rate_limit",
      action,
      `staged count in last 24h (${recentStaged}) >= cap (${AI_BOOKING_DAILY_CAP})`,
    );
    return;
  }

  if (action.action === "create") {
    if (!VALID_SLOTS.has(action.slot)) {
      await auditAiAction(
        supabase,
        conversationId,
        draftId,
        "create",
        "rejected_invalid",
        action,
        `slot "${action.slot}" not in VALID_SLOTS`,
      );
      return;
    }

    const { data: dog } = await supabase
      .from("dogs")
      .select("id, size, human_id")
      .eq("id", action.dog_id)
      .maybeSingle();
    if (!dog) {
      await auditAiAction(
        supabase,
        conversationId,
        draftId,
        "create",
        "rejected_invalid",
        action,
        `dog ${action.dog_id} not found`,
      );
      return;
    }

    const { data: conversation } = await supabase
      .from("whatsapp_conversations")
      .select("human_id")
      .eq("id", conversationId)
      .maybeSingle();
    if (conversation?.human_id && conversation.human_id !== dog.human_id) {
      await auditAiAction(
        supabase,
        conversationId,
        draftId,
        "create",
        "rejected_ownership",
        action,
        `conversation.human_id=${conversation.human_id} dog.human_id=${dog.human_id}`,
      );
      return;
    }

    // The dog's recorded size is authoritative — never let the model-supplied
    // action.size under-size a large dog (capacity + pricing bypass). The RPC
    // also reads dogs.size at insert; this keeps the capacity pre-check honest.
    const effectiveSize = dog.size ?? action.size ?? "small";

    const capacity = await checkSlotCapacity(
      supabase,
      effectiveSize,
      action.booking_date,
      action.slot,
    );
    if (!capacity.ok) {
      await auditAiAction(
        supabase,
        conversationId,
        draftId,
        "create",
        "rejected_capacity",
        action,
        capacity.reason,
      );
      return;
    }

    const payload = {
      dog_id: action.dog_id,
      booking_date: action.booking_date,
      slot: action.slot,
      service: action.service,
      size: effectiveSize,
      addons: [],
      payment: "Due at Pick-up",
      confirmed: true,
      source: "whatsapp_ai",
      notes: action.notes ?? null,
    };

    const { error } = await supabase.from("whatsapp_booking_actions").insert({
      conversation_id: conversationId,
      draft_id: draftId,
      action: "create",
      payload,
      state: "pending",
    });
    if (error) throw new Error(`saveBookingAction(create) failed: ${error.message}`);

    await auditAiAction(
      supabase,
      conversationId,
      draftId,
      "create",
      "staged",
      payload,
      null,
    );
    return;
  }

  if (action.action === "reschedule" || action.action === "cancel") {
    if (action.action === "reschedule" && !VALID_SLOTS.has(action.new_slot)) {
      await auditAiAction(
        supabase,
        conversationId,
        draftId,
        "reschedule",
        "rejected_invalid",
        action,
        `new_slot "${action.new_slot}" not in VALID_SLOTS`,
      );
      return;
    }

    const { data: booking } = await supabase
      .from("bookings")
      .select("id, size, dogs!inner(human_id)")
      .eq("id", action.old_booking_id)
      .maybeSingle();
    if (!booking) {
      await auditAiAction(
        supabase,
        conversationId,
        draftId,
        action.action,
        "rejected_invalid",
        action,
        `booking ${action.old_booking_id} not found`,
      );
      return;
    }

    const bookingHumanId = (booking as { dogs?: { human_id?: string } | null })
      .dogs?.human_id ?? null;
    const bookingSize = (booking as { size?: string }).size ?? "small";

    const { data: conversation } = await supabase
      .from("whatsapp_conversations")
      .select("human_id")
      .eq("id", conversationId)
      .maybeSingle();
    if (
      conversation?.human_id &&
      bookingHumanId &&
      conversation.human_id !== bookingHumanId
    ) {
      await auditAiAction(
        supabase,
        conversationId,
        draftId,
        action.action,
        "rejected_ownership",
        action,
        `conversation.human_id=${conversation.human_id} booking.dogs.human_id=${bookingHumanId}`,
      );
      return;
    }

    if (action.action === "reschedule") {
      const capacity = await checkSlotCapacity(
        supabase,
        bookingSize,
        action.new_date,
        action.new_slot,
        action.old_booking_id,
      );
      if (!capacity.ok) {
        await auditAiAction(
          supabase,
          conversationId,
          draftId,
          "reschedule",
          "rejected_capacity",
          action,
          capacity.reason,
        );
        return;
      }
    }

    const payload =
      action.action === "reschedule"
        ? {
            old_booking_id: action.old_booking_id,
            new_date: action.new_date,
            new_slot: action.new_slot,
            notes: action.notes ?? null,
          }
        : {
            old_booking_id: action.old_booking_id,
            reason: action.reason,
          };

    const { error } = await supabase.from("whatsapp_booking_actions").insert({
      conversation_id: conversationId,
      draft_id: draftId,
      action: action.action,
      payload,
      target_booking_id: action.old_booking_id,
      state: "pending",
    });
    if (error) throw new Error(`saveBookingAction(${action.action}) failed: ${error.message}`);

    await auditAiAction(
      supabase,
      conversationId,
      draftId,
      action.action,
      "staged",
      payload,
      null,
    );
    return;
  }
}

// ── Delivery status handler ─────────────────────────────────
// sms-send as an internal caller, the same way the notify-* functions call it.
// sms-send refuses opted-out and untextable numbers itself and logs the text
// to the customer's inbox thread.
async function sendCollectionFallbackSms(
  body: Record<string, unknown>,
): Promise<{ ok: boolean; detail?: string }> {
  if (!SEND_INTERNAL_SECRET) return { ok: false, detail: "SEND_INTERNAL_SECRET is not set" };
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/sms-send`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-internal-secret": SEND_INTERNAL_SECRET,
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify(body),
    });
    if (res.ok) return { ok: true };
    return { ok: false, detail: `sms-send ${res.status}: ${(await res.text()).slice(0, 200)}` };
  } catch (err) {
    return { ok: false, detail: err instanceof Error ? err.message : String(err) };
  }
}

/** Write a receipt to the chat row, unless the row has a stronger one by then. */
async function saveStatus(supabase: SupabaseClient, status: MetaStatus & { id: string; status: string }) {
  const patch: Record<string, unknown> = { status: status.status };
  if (status.status === "delivered" && status.timestamp) {
    patch.delivered_at = new Date(Number(status.timestamp) * 1000).toISOString();
  }
  if (status.status === "read" && status.timestamp) {
    patch.read_at = new Date(Number(status.timestamp) * 1000).toISOString();
  }
  if (status.status === "failed") {
    patch.error_message = JSON.stringify(status.errors ?? []);
    // A failed "ready for collection" notice is texted at once: the owner is
    // waiting to hear, and the hourly SMS fallback would be far too late. This
    // must run BEFORE the update below, because it claims the message's first
    // move to 'failed' (writing the provider's errors with it, which the
    // notification_log trigger reads) and that is what stops a repeated status
    // texting twice.
    // It never throws (see _shared/collectionFallback.ts).
    const outcome = await chaseFailedCollectionNotice(status.id, patch.error_message as string, {
      supabase,
      sendSms: sendCollectionFallbackSms,
    });
    if (outcome === "sent" || outcome === "send_failed") {
      console.log(`handleStatus: collection notice ${status.id} failed on WhatsApp; SMS fallback ${outcome}`);
    }
  }

  const { error } = await supabase
    .from("whatsapp_messages")
    .update(patch)
    .eq("meta_message_id", status.id)
    .eq("direction", "outbound")
    .in("status", replaceableWhatsAppStatuses(status.status));

  if (error) console.error("handleStatus update failed:", error);
}

async function handleStatus(supabase: SupabaseClient, received: MetaStatus) {
  if (!received.id || !received.status) return;
  const status = { ...received, id: received.id, status: received.status };

  // Staff reply holds (#1694). First, because the steps below stop early for a
  // receipt that arrives out of order. Losing one leaves the hold in place.
  const tellHold = async () => {
    if (!status.biz_opaque_callback_data) return;
    await recordReplyReceipt(supabase as unknown as HoldDb, {
      channel: "whatsapp",
      providerId: status.id,
      status: status.status,
      reference: status.biz_opaque_callback_data,
    });
  };
  await tellHold();

  const readRow = async () =>
    (await supabase
      .from("whatsapp_messages")
      .select("status,delivered_at,read_at")
      .eq("meta_message_id", status.id)
      .eq("direction", "outbound")
      .maybeSingle()).data;
  let currentRow = await readRow();
  const advances = shouldAdvanceWhatsAppStatus(currentRow?.status as string | null | undefined, status.status);
  if (advances) {
    await saveStatus(supabase, status);
    // Another receipt may have been saved since the read above. What follows a
    // failure (a text, a to-do, the log) goes by what was stored in the end.
    if (status.status === "failed" || status.biz_opaque_callback_data) currentRow = await readRow();
  }
  // Delivered is proof, and for a held reply the database corrects a chat row that
  // says failed. That row may only just have been written, after it was first told.
  if ((status.status === "delivered" || status.status === "read") && currentRow?.status === "failed") await tellHold();

  if (status.status === "failed" && status.errors?.some((error) => Number(error.code) === 131026) &&
      currentRow?.status !== "delivered" && currentRow?.status !== "read" &&
      !currentRow?.delivered_at && !currentRow?.read_at &&
      Deno.env.get("STAFF_RESCHEDULE_NOTIFICATION_ROUTE") === "whatsapp_sms") {
    const { error } = await supabase.rpc("staff_reschedule_delivery", {
      p_operation_id: null, p_action: "whatsapp_undelivered", p_input: { providerId: status.id },
    });
    if (error) console.error("Could not record definitive staff reschedule non-delivery", error.code);
  }

  // Emergency Rebooking invitations. Both actions only touch a notification
  // whose recorded WhatsApp id is this one, so any other message is a no-op.
  // Any failure (whatever Meta's code) with no earlier delivery moves the
  // invitation to SMS when the customer can be texted; the recovery job sends
  // it. See emergencyStatusAction.
  if (Deno.env.get("EMERGENCY_REBOOKING_ENABLED") === "1") {
    const action = emergencyStatusAction(status.status, currentRow);
    if (action) {
      const { error } = await supabase.rpc("emergency_rebooking_delivery", {
        p_closure_id: null,
        p_action: action,
        p_input: { providerId: status.id },
      });
      if (error) console.error("Could not record emergency invitation delivery status", error.code);
    }
  }

  if (!advances || currentRow?.status === "delivered" || currentRow?.status === "read") return;

  // Tell the notification log too. It recorded 'sent' when Meta accepted the
  // message; without this a later "undeliverable" never reaches the staff
  // delivery-failure badge, card or list (see _shared/deliveryStatus.ts).
  // Only a still-'sent' WhatsApp row is touched, so a resend that already
  // superseded it, or an SMS row, is never rewritten. Behaviour of the SMS
  // fallback job is unchanged: it already chases 'failed' rows and 'sent'
  // rows whose Meta status is failed after the same one-hour window.
  const logPatch = notificationLogPatchForStatus(status.status, status.errors);
  if (logPatch) {
    const { error: logErr } = await supabase
      .from("notification_log")
      .update(logPatch)
      .eq("provider_message_id", status.id)
      .eq("channel", "whatsapp")
      .eq("status", "sent");
    if (logErr) console.error("handleStatus notification_log update failed:", logErr);
  }
}

// ── Autonomous booking helpers ───────────────────────────────
function inferDogSize(
  breed: string | null,
  bookingAction: BookingActionFromClaude,
): "small" | "medium" | "large" | "unknown" | null {
  // For create actions, the action carries an explicit size — use it.
  if (bookingAction.action === "create" && bookingAction.size) return bookingAction.size;
  // Otherwise resolve from breed. Reschedule/cancel actions don't carry
  // size — we trust that the original booking already had the right
  // size and the gate doesn't need to redo the check at this stage.
  if (!breed) return null;
  // Mirror src/constants/breeds.ts. Edge functions can't import from
  // src/, so this is a curated inline subset of the most common UK
  // breeds. Unknown breed returns "unknown" → canAutoBook fails.
  const small = ["king charles cavalier","cavalier king charles spaniel","maltese","bichon frise","shih tzu","yorkshire terrier","yorkie","pomeranian","chihuahua","mini dachshund","miniature dachshund","toy poodle","lhasa apso","french bulldog","frenchie","pug","boston terrier","havanese","papillon","italian greyhound","japanese chin","brussels griffon","affenpinscher","miniature pinscher","min pin","chinese crested","pekingese","scottish terrier","scottie","west highland terrier","west highland white terrier","westie","cairn terrier","norfolk terrier","norwich terrier","toy fox terrier","silky terrier","dandie dinmont terrier","english toy terrier"];
  const medium = ["cocker spaniel","cockapoo","spaniel","springer spaniel","english springer spaniel","border collie","bearded collie","standard poodle","poodle","sheltie","shetland sheepdog","whippet","corgi","welsh corgi","pembroke welsh corgi","cardigan welsh corgi","staffordshire bull terrier","staffy","jack russell","jack russell terrier","beagle","basset hound","border terrier","bichon","tibetan terrier","schnauzer","miniature schnauzer","standard schnauzer","keeshond","american eskimo","brittany","wheaten terrier","soft coated wheaten terrier"];
  const large = ["husky","siberian husky","alaskan malamute","labrador","labrador retriever","golden retriever","german shepherd","alsatian","rottweiler","doberman","doberman pinscher","great dane","newfoundland","bernese mountain dog","saint bernard","st bernard","irish setter","english setter","gordon setter","dalmatian","weimaraner","vizsla","rhodesian ridgeback","akita","mastiff","old english sheepdog","bullmastiff","leonberger","greater swiss mountain dog","standard bernedoodle","bernedoodle","goldendoodle","labradoodle"];
  const b = breed.toLowerCase().trim();
  if (small.includes(b)) return "small";
  if (medium.includes(b)) return "medium";
  if (large.includes(b)) return "large";
  return "unknown";
}

function buildConfirmSummary(action: BookingActionFromClaude): string {
  if (action.action === "create") {
    return `Confirm ${formatDateShort(action.booking_date)} at ${action.slot} — ${serviceLabel(action.service)}?`;
  }
  if (action.action === "reschedule") {
    return `Confirm move to ${formatDateShort(action.new_date)} at ${action.new_slot}?`;
  }
  // cancel
  return `Cancel this booking? (${action.reason.slice(0, 60)})`;
}

function formatDateShort(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function serviceLabel(s: string): string {
  const map: Record<string, string> = {
    "full-groom": "full groom",
    "bath-and-brush": "bath & brush",
    "bath-and-deshed": "bath & deshed",
    "puppy-groom": "puppy groom",
  };
  return map[s] ?? s;
}

async function dispatchConfirmButtons(
  supabase: SupabaseClient,
  conversationId: string,
  draftId: string,
  bookingAction: BookingActionFromClaude,
  policy: DraftPolicy,
): Promise<void> {
  if (policy.draftOnly) return;
  // The action row was just inserted by saveBookingAction. Find it by
  // draft_id + state='pending' (the staging state). After whatsapp-send
  // succeeds, the action row transitions to 'awaiting_customer_confirm'.
  const { data: actionRow } = await supabase
    .from("whatsapp_booking_actions")
    .select("id")
    .eq("draft_id", draftId)
    .eq("state", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!actionRow) return;

  const summaryText = buildConfirmSummary(bookingAction);
  const actionKind =
    bookingAction.action === "create"
      ? "book"
      : bookingAction.action === "reschedule"
      ? "reschedule"
      : "cancel";

  if (!SEND_INTERNAL_SECRET) {
    console.warn("dispatchConfirmButtons: SEND_INTERNAL_SECRET not set; skipping");
    return;
  }

  try {
    const res = await fetch(WHATSAPP_SEND_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-internal-secret": SEND_INTERNAL_SECRET,
      },
      body: JSON.stringify({
        mode: "confirm_buttons",
        conversation_id: conversationId,
        booking_action_id: actionRow.id,
        summary_text: summaryText,
        action_kind: actionKind,
        ai_initiated: true,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.warn(`dispatchConfirmButtons: whatsapp-send returned ${res.status}: ${errText}`);
    }
  } catch (err) {
    console.warn("dispatchConfirmButtons failed (non-fatal):", err);
  }
}

// ── New-customer lead state machine helpers ──────────────────

// New-customer onboarding fields. AI must populate these via
// extracted_state before we can transition to summary-confirm.
const REQUIRED_LEAD_FIELDS: (keyof AgentState)[] = [
  "customerName",
  "customerSurname",
  "dogName",
  "breed",
  "dogAge",
  "coatCondition",
  "preferredDay",
];

function isLeadComplete(payload: AgentState | null): boolean {
  if (!payload) return false;
  for (const key of REQUIRED_LEAD_FIELDS) {
    const value = payload[key];
    if (typeof value !== "string" || !value.trim()) return false;
  }
  return true;
}

// isPositiveConfirm + POSITIVE_TOKENS now live in ../_shared/agentHelpers.ts
// so they can be exercised from src/lib/ai/agentHelpers.test.ts.

async function createNewCustomerRecords(
  supabase: SupabaseClient,
  conversationId: string,
  phoneE164: string,
  payload: AgentState,
): Promise<{ ok: true; humanId: string; dogId: string } | { ok: false; reason: string }> {
  const notesParts: string[] = [];
  if (payload.coatCondition) notesParts.push(`Coat (at signup): ${payload.coatCondition}`);
  if (payload.preferredDay) notesParts.push(`Preferred day: ${payload.preferredDay}`);

  // Idempotency check: if a previous attempt left a humans row for this
  // phone tagged source='whatsapp_ai' (because the dogs insert or
  // rollback failed last time), reuse it instead of inserting a second.
  // The partial unique index from migration 20260512160000 is the DB-
  // level backstop that catches the concurrent-retry race between
  // this SELECT and the INSERT below.
  const { data: existingHuman } = await supabase
    .from("humans")
    .select("id")
    .eq("phone", phoneE164)
    .eq("source", "whatsapp_ai")
    .maybeSingle();

  let humanId: string;
  if (existingHuman?.id) {
    humanId = existingHuman.id;
  } else {
    const { data: humanRow, error: humanErr } = await supabase
      .from("humans")
      .insert({
        name: payload.customerName,
        surname: payload.customerSurname,
        phone: phoneE164,
        notes: notesParts.length > 0 ? notesParts.join(" · ") : null,
        source: "whatsapp_ai",
      })
      .select("id")
      .single();
    if (humanErr || !humanRow) {
      return { ok: false, reason: `humans insert failed: ${humanErr?.message}` };
    }
    humanId = humanRow.id;
  }

  const dogSize = payload.dogSize ?? "unknown";
  const { data: dogRow, error: dogErr } = await supabase
    .from("dogs")
    .insert({
      human_id: humanId,
      name: payload.dogName,
      breed: payload.breed,
      size: dogSize === "unknown" ? null : dogSize,
      groom_notes: payload.coatCondition ?? null,
      alerts: Array.isArray(payload.alerts) ? payload.alerts : null,
    })
    .select("id")
    .single();
  if (dogErr || !dogRow) {
    // Rollback only the humans row we just created (not a pre-existing
    // reused row from the idempotency SELECT). If existingHuman matched,
    // we don't own the row and shouldn't delete it.
    if (!existingHuman?.id) {
      const { error: rollbackErr } = await supabase
        .from("humans")
        .delete()
        .eq("id", humanId)
        .eq("source", "whatsapp_ai");
      if (rollbackErr) {
        console.warn(`createNewCustomerRecords rollback failed (non-fatal): ${rollbackErr.message}`);
      }
    }
    return { ok: false, reason: `dogs insert failed: ${dogErr?.message}` };
  }

  const { error: convUpdateErr } = await supabase
    .from("whatsapp_conversations")
    .update({ human_id: humanId, lead_status: "records_created" })
    .eq("id", conversationId);
  if (convUpdateErr) {
    // Records exist (humans + dogs) but the conversation didn't get
    // linked. Surface the inconsistency loudly — next inbound turn
    // would re-enter the onboarding FSM (still sees human_id as null
    // on the conversation row) and the idempotency SELECT above would
    // reuse the same humans row, but the dogs row would conflict on
    // duplicate. Staff need to fix the link manually.
    console.error(
      `createNewCustomerRecords: humans+dogs created but conversation update failed for conv ${conversationId}: ${convUpdateErr.message}`,
    );
    return { ok: false, reason: `conversation link failed: ${convUpdateErr.message}` };
  }

  return { ok: true, humanId, dogId: dogRow.id };
}

// ── Post-creation correction helper ─────────────────────────
// Columns the AI is allowed to update on humans/dogs after onboarding.
// Breed is deliberately excluded — changing breed re-derives size and
// needs staff review. Service / preferredDay / preferredTime aren't
// stored on humans or dogs (they're agent_state only).
const HUMAN_UPDATE_WHITELIST: (keyof AgentState)[] = ["customerName", "customerSurname"];
const DOG_UPDATE_WHITELIST: (keyof AgentState)[] = ["dogName", "dogAge", "coatCondition"];

async function applyPostCreationCorrections(
  supabase: SupabaseClient,
  humanId: string,
  current: AgentState | null,
  patch: Partial<AgentState>,
): Promise<void> {
  // Only apply when the humans row is the one the AI itself created.
  // Manually-entered customers (source NULL or other) must never be
  // edited by the AI — staff use the dashboard for those.
  const { data: human, error: humanErr } = await supabase
    .from("humans")
    .select("id, source, name, surname")
    .eq("id", humanId)
    .single();
  if (humanErr || !human) return;
  if (human.source !== "whatsapp_ai") return;

  // AgentState key → humans column mapping. Iterating the whitelist
  // gives the constant its intended effect: removing an entry from
  // HUMAN_UPDATE_WHITELIST genuinely suppresses writes for that key.
  const HUMAN_KEY_TO_COLUMN: Partial<Record<keyof AgentState, string>> = {
    customerName: "name",
    customerSurname: "surname",
  };
  const humanUpdate: Record<string, string> = {};
  for (const key of HUMAN_UPDATE_WHITELIST) {
    const column = HUMAN_KEY_TO_COLUMN[key];
    if (!column) continue;
    const newValue = patch[key];
    if (typeof newValue !== "string" || !newValue) continue;
    if (newValue === current?.[key]) continue;
    humanUpdate[column] = newValue;
  }
  if (Object.keys(humanUpdate).length > 0) {
    const { error: updateErr } = await supabase
      .from("humans")
      .update(humanUpdate)
      .eq("id", humanId)
      .eq("source", "whatsapp_ai"); // defence-in-depth — still scoped
    if (updateErr) {
      console.warn(`applyPostCreationCorrections(humans) failed: ${updateErr.message}`);
    }
  }

  // Dogs — find the AI-owned dog(s) for this human and apply the diff.
  // Multi-dog new-customer onboarding is out of scope (the lead flow
  // captures one dog only), so we operate on the first dog row.
  const { data: dogs } = await supabase
    .from("dogs")
    .select("id, name")
    .eq("human_id", humanId)
    .order("created_at", { ascending: true });
  if (!dogs || dogs.length === 0) return;

  const dogId = dogs[0].id;

  // dogAge has no DB column today — the lead flow doesn't persist it
  // into dogs. Whitelisted for forward-compat but produces no write.
  // dogs.alerts is jsonb (string[]); handled separately below.
  // Note on groom_notes: at onboarding-time createNewCustomerRecords
  // writes the coat condition string into groom_notes verbatim, so the
  // column starts as exactly the coat value. A subsequent correction
  // here OVERWRITES that value. If staff have manually appended notes
  // to an AI-onboarded dog before a correction lands, those notes will
  // be lost. Acceptable trade-off given source='whatsapp_ai' rows are
  // primarily owned by the AI's onboarding pipeline; a richer schema
  // (separate coat_condition column) would solve this properly.
  const DOG_KEY_TO_COLUMN: Partial<Record<keyof AgentState, string>> = {
    dogName: "name",
    coatCondition: "groom_notes",
  };
  const dogUpdate: Record<string, unknown> = {};
  for (const key of DOG_UPDATE_WHITELIST) {
    const column = DOG_KEY_TO_COLUMN[key];
    if (!column) continue;
    const newValue = patch[key];
    if (typeof newValue !== "string" || !newValue) continue;
    if (newValue === current?.[key]) continue;
    dogUpdate[column] = newValue;
  }
  // Alerts (string[]) — non-string-keyed; only fires when patch differs
  // from the current value by structure. parseExtractedState already
  // drops empty arrays so patch.alerts === [] is unreachable via the
  // normal AI path; if a future caller bypasses the parser the diff
  // still catches no-op patches.
  if (Array.isArray(patch.alerts) && JSON.stringify(patch.alerts) !== JSON.stringify(current?.alerts ?? [])) {
    dogUpdate.alerts = patch.alerts;
  }

  if (Object.keys(dogUpdate).length > 0) {
    // Ownership belt-and-braces: filter on human_id at UPDATE time so
    // even a stale dogId can't land a write on the wrong dog.
    const { error: updateErr } = await supabase
      .from("dogs")
      .update(dogUpdate)
      .eq("id", dogId)
      .eq("human_id", humanId);
    if (updateErr) {
      console.warn(`applyPostCreationCorrections(dogs) failed: ${updateErr.message}`);
    }
  }
}

// ── Main handler ─────────────────────────────────────────────
// Exported (rather than passed straight to serve()) so the dispatch
// contract can be tested under `deno test` without starting a server —
// index.ts is the entrypoint shim that binds this to serve().
export async function handleAgentRequest(req: Request): Promise<Response> {
  // AE-06: structured, allowlisted logging for the request-level faults only.
  // The many "non-fatal" warnings below are left as they are for now.
  const log = createLogger("whatsapp-agent", resolveRequestId(req.headers.get("x-request-id")));
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }

  // Shared-secret auth. Migration 027's trigger sends this header.
  // Without it we'd be processing whatever any random caller POSTs.
  if (
    !timingSafeEqualHeader(
      req.headers.get("x-agent-secret"),
      AGENT_CALLBACK_SECRET,
    )
  ) {
    return new Response("unauthorized", { status: 401 });
  }

  let body: { event_id?: string; force_draft?: boolean; suggest_only?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    return new Response("bad json", { status: 400 });
  }

  if (!body.event_id) {
    return new Response("missing event_id", { status: 400 });
  }

  // Phase G — AI on demand. The default mode for conversations is
  // human_takeover; the agent normally short-circuits and just
  // persists the inbound message. Callers (the "Generate reply"
  // button on the inbox) can override by sending { force_draft: true }
  // alongside event_id — that bypasses the human-only skip and runs
  // the full Claude path for this one turn.
  //
  // suggest_only is the staff "Generate reply" button: it wants the
  // SAME full Claude path (so it implies force_draft), but instead of
  // persisting a draft / booking action / auto-sending, the handler
  // returns the drafted text so the inbox can type it into the compose
  // box. The human owns the send.
  const suggestOnly = body.suggest_only === true;
  const forceDraft = body.force_draft === true || suggestOnly;

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  // Load the event row
  const { data: event, error: eventError } = await supabase
    .from("whatsapp_events")
    .select("id, signature_valid, processing_status, payload")
    .eq("id", body.event_id)
    .single();

  if (eventError || !event) {
    log.error("event_not_found", { code: eventError?.code }, eventError ? { err: eventError } : {});
    return new Response("event not found", { status: 404 });
  }

  // Idempotency: if someone calls us twice, don't reprocess.
  // Exception: when force_draft is set (the "Generate reply" button
  // on the inbox), staff explicitly want a fresh draft for an event
  // that's already been processed — usually because they want to
  // re-prompt the AI after editing the conversation context.
  if (event.processing_status !== "pending" && !forceDraft) {
    return new Response(`already ${event.processing_status}`, { status: 200 });
  }
  if (!event.signature_valid) {
    await supabase
      .from("whatsapp_events")
      .update({
        processing_status: "ignored",
        processed_at: new Date().toISOString(),
        error_message: "signature_valid=false, ignored by agent",
      })
      .eq("id", event.id);
    if (suggestOnly) {
      return new Response(
        JSON.stringify({ ok: false, reason: "This message failed its WhatsApp signature check, so the AI won't draft from it." }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }
    return new Response("ignored (invalid signature)", { status: 200 });
  }

  try {
    const payload = event.payload as {
      entry?: Array<{ changes?: Array<{ value?: MetaChangeValue }> }>;
    };

    // Every message of the payload is handled as ONE batch, whichever entry
    // or change Meta put it in, so a STOP anywhere in the event is recorded
    // before any other message is answered (#1016 review). Nothing below
    // reads the change itself; delivery receipts are merged the same way.
    const allChanges = (payload.entry ?? []).flatMap((entry) => entry.changes ?? []);
    const merged: MetaChangeValue = {
      messages: allChanges.flatMap((change) => change.value?.messages ?? []),
      statuses: allChanges.flatMap((change) => change.value?.statuses ?? []),
    };
    let freshInbound = 0;
    let duplicateInbound = 0;
    for (const entry of [{ changes: [{ value: merged }] }]) {
      for (const change of entry.changes) {
        const value = change.value;

        // Inbound messages. A STOP among them is handled first, so no
        // earlier message in the batch is drafted and auto-sent after the
        // customer has already asked us to stop (#1016 review). The rest
        // still follow, in their own order, and then see auto-send switched
        // off and the opt-out stored. A staff re-generate (forceDraft) never
        // acts on STOP, so keeps order.
        const batch = value.messages ?? [];
        const isStop = (m: (typeof batch)[number]) => !forceDraft && isOptOutRequest(extractMessageText(m));
        const sentAtOf = (m: (typeof batch)[number]) =>
          m.timestamp ? new Date(Number(m.timestamp) * 1000).toISOString() : new Date().toISOString();
        // Handling out of order must not move the inbox preview backwards:
        // every upsert for a sender writes that sender's NEWEST message in
        // the batch, so the last write is the latest whatever the order
        // (#1016 review).
        const newestBySender = new Map<string, { sentAt: string; text: string | null }>();
        for (const m of batch) {
          const at = sentAtOf(m);
          const current = newestBySender.get(m.from ?? "");
          if (!current || at >= current.sentAt) newestBySender.set(m.from ?? "", { sentAt: at, text: extractMessageText(m) });
        }
        for (const msg of [...batch.filter(isStop), ...batch.filter((m) => !isStop(m))]) {
          const phoneE164 = normalisePhone(msg.from);
          if (!phoneE164) continue;

          const humanId = await findHumanIdByPhone(supabase, phoneE164);
          const sentAt = sentAtOf(msg);

          const text = extractMessageText(msg);
          const preview = newestBySender.get(msg.from ?? "") ?? { sentAt, text };

          const conversation = await upsertConversation(
            supabase,
            phoneE164,
            humanId,
            preview.sentAt,
            preview.text,
          );

          // On a re-draft (forceDraft — the staff "Generate reply" /
          // "regenerate" buttons re-invoke this for an already-ingested
          // event) the inbound message is already in whatsapp_messages, so
          // re-inserting it violates the unique constraint on
          // meta_message_id and throws before we ever reach Claude. The
          // draft path reads the message from the in-memory `inboundText`
          // (and conversation history from the DB), not from this insert,
          // so skip it. The webhook path (forceDraft=false) is unchanged —
          // there its duplicate-key throw still usefully guards against Meta
          // redelivering a message and triggering a second draft/auto-send.
          // A STOP is recorded BEFORE the inbound row is stored. If recording
          // fails (after its retries) the event fails with nothing half-done:
          // the inbound de-duplication below has not run, so the event replays
          // whole when it is reset to pending (#1016 review). Skipped on
          // forceDraft so a staff re-generate stays side-effect free (#990).
          //
          // A message already stored was already recorded: a redelivery, or
          // an event reset to pending, must not stamp a fresh STOP over a
          // re-enable staff made since (#1016 final review). It is then
          // skipped as a duplicate below. A STOP applied before its inbound
          // row failed to store is caught by apply_whatsapp_stop's per-message
          // marker instead (migration 20261016120000); messages stored before
          // that migration have no marker, so this check stays. There is
          // deliberately no comparison with the re-enable time: it fails open,
          // dropping a genuine STOP still in flight (supabase/tests/246).
          const stopRequested = !forceDraft && isOptOutRequest(text);
          let stopRecorded: StopRecorded | null = null;
          if (stopRequested && !(await inboundAlreadyStored(supabase, msg.id))) {
            stopRecorded = await recordOptOutWithRetry(supabase, conversation, msg.id ?? null);
          }

          // An earlier request for a person that nobody has answered yet ("I
          // need help", "Not me", anything drafted as a handoff). Storing this
          // message supersedes that draft, and many routes below end without
          // a draft of their own, so before October 2026 the flag vanished and
          // the customer went unanswered. Each route that ends here calls
          // keepHandoff(), which carries the request onto this message (see
          // openHandoffState). Read at most once, and only once the message is
          // stored; only while the AI is handling the thread, like every
          // handoff draft. Unknown numbers too: booking-page trouble and an
          // unmatched "Book my dogs" leave them a handoff, and the onboarding
          // pass would otherwise replace it with a routine draft.
          let handoffStateRead: Promise<HandoffState> | null = null;
          const keepHandoff = async (): Promise<boolean> => {
            if (forceDraft || conversation.state !== "ai_handling") return false;
            handoffStateRead ??= openHandoffState(supabase, conversation.id);
            return keepHandoffVisible(supabase, conversation.id, event.id, text, await handoffStateRead);
          };

          if (!forceDraft) {
            const { duplicate, id: insertedId } = await insertInboundMessage(
              supabase,
              conversation.id,
              event.id,
              msg.id ?? null,
              text,
              msg,
              sentAt,
            );
            // Photo/sticker/video/voice-note attachments: pull the bytes from
            // Meta into Storage so the inbox can show the actual picture or
            // play the video or voice note. Strictly best-effort — a download hiccup (or a file over
            // the 25 MB storage cap) must never fail ingestion or block the
            // draft; the whatsapp-media function can retry later (a webhook's
            // media id stays valid on Meta for 7 days).
            if (!duplicate && insertedId && META_ACCESS_TOKEN && extractInboundMedia(msg)) {
              try {
                await fetchAndStoreInboundMedia(
                  supabase,
                  META_ACCESS_TOKEN,
                  conversation.id,
                  insertedId,
                  msg,
                );
              } catch (mediaErr) {
                console.error("inbound media fetch failed (message kept):", mediaErr);
              }
            }
            if (duplicate) {
              // The inbound row already exists (Meta redelivery, or a
              // concurrent invocation of this same event won the insert race):
              // never draft a second reply to it. Move on to the rest of the
              // batch, which now holds every message of the payload, so one
              // stored message must not drop a newer one (#1016 final review).
              //
              // One exception: a replay of a message whose carried handoff
              // draft failed to save resumes the carry here, since nothing
              // below runs again. After a successful run the carried draft is
              // pending, so a redelivery finds the request flagged and adds
              // nothing. A STOP keeps its own acknowledgement.
              if (!stopRequested) await keepHandoff();
              duplicateInbound++;
              continue;
            }
            freshInbound++;
          }

          // Button-reply routing: if this inbound is a Yes/No tap on a
          // confirm_buttons message we sent (id matches <uuid>:yes|no),
          // dispatch to apply-customer-confirm and skip the Claude draft
          // for this turn. The apply function fires its own ack text via
          // whatsapp-send.
          const buttonReply = msg.interactive?.button_reply;
          if (buttonReply?.id) {
            const buttonReplyMatch = buttonReply.id.match(/^([0-9a-f-]{36}):(yes|no)$/i);
            if (buttonReplyMatch) {
              const [, actionId, choice] = buttonReplyMatch;
              const applySecret = Deno.env.get("APPLY_CONFIRM_INTERNAL_SECRET") ?? "";
              if (!applySecret) {
                console.warn("button_reply received but APPLY_CONFIRM_INTERNAL_SECRET not set; skipping");
              } else {
                const applyUrl = `${SUPABASE_URL}/functions/v1/apply-customer-confirm`;
                try {
                  const res = await fetch(applyUrl, {
                    method: "POST",
                    headers: {
                      "content-type": "application/json",
                      "x-internal-secret": applySecret,
                    },
                    // Pass caller_conversation_id so apply-customer-confirm
                    // can assert the action belongs to the sender's
                    // conversation — guards against a customer crafting
                    // a button_reply for another customer's action id.
                    body: JSON.stringify({
                      booking_action_id: actionId,
                      choice,
                      caller_conversation_id: conversation.id,
                    }),
                  });
                  if (!res.ok) {
                    const errText = await res.text();
                    console.warn(`apply-customer-confirm returned ${res.status}: ${errText}`);
                  }
                } catch (err) {
                  console.warn("apply-customer-confirm dispatch failed:", err);
                }
              }
              await keepHandoff(); // the choice is applied; an open request stays visible
              continue; // skip Claude draft for this turn
            }
          }

          // Booking-entry taps: open the Flow only for a recognised customer.
          // Help and identity problems create a held staff draft, never auto-book.
          if (buttonReply?.id?.startsWith("bookentry:")) {
            const choice = buttonReply.id.slice("bookentry:".length);
            if (choice === "start" && conversation.human_id) {
              await dispatchBookingFlow(conversation.id, conversation.human_id, phoneE164);
              // The customer chose the form, so it opens; an open request for
              // a person stays visible alongside it.
              await keepHandoff();
            } else if (choice === "help" || choice === "notme" || choice === "start") {
              const policy: DraftPolicy = {
                riskLevel: "high",
                handoffRequired: true,
                autoSendEligible: false,
                draftOnly: false,
              };
              const draft: DraftFromClaude = {
                intent: "escalate",
                confidence: 0,
                proposed_text: fallbackReplyForIntent("handoff"),
                extracted_state: null,
              };
              await saveDraft(supabase, conversation.id, event.id, draft, policy, 0, 0, {
                reason: choice === "help"
                  ? "book_entry: customer tapped 'I need help'"
                  : choice === "notme"
                  ? "book_entry: customer tapped 'Not me'"
                  : "book_entry: booking requested without a recognised customer",
              });
            }
            continue; // handled — no Claude draft for a booking-entry tap
          }

          // Booking-form completion (Meta's nfm_reply). The booking, or the
          // refusal and its staff to-do, already happened at the form's
          // CONFIRM step in whatsapp-flow-endpoint, and the customer saw the
          // result on the form itself. There is nothing to answer, so no AI
          // draft: before this, the bare placeholder text reached Claude and
          // could queue a pointless reply. The message is stored above, and
          // an open request for a person stays visible.
          if (isFlowCompletion(msg)) {
            await keepHandoff();
            continue;
          }

          // Reminder confirm: customer tapped the "Confirm" Quick Reply on
          // their appointment_reminder template. This arrives as a
          // *template button reply* (msg.button.text), NOT an interactive
          // button_reply. It is its own path because the matching is
          // looser — we stamp every recent, sent WhatsApp reminder for
          // this customer's active bookings in one atomic RPC.
          if (msg.button?.text?.trim().toLowerCase() === "confirm" && conversation.human_id) {
            try {
              const { data: stampedIds, error: stampErr } = await supabase
                .rpc("mark_reminder_confirmed", { p_human_id: conversation.human_id });
              if (stampErr) {
                console.warn("mark_reminder_confirmed rpc failed:", stampErr.message);
              } else {
                const count = Array.isArray(stampedIds) ? stampedIds.length : 0;
                console.log(`mark_reminder_confirmed: stamped ${count} booking(s) for human ${conversation.human_id}`);
              }
            } catch (err) {
              console.warn("mark_reminder_confirmed dispatch failed:", err);
            }
            await keepHandoff(); // the visit is confirmed; an open request stays visible
            continue; // quiet acknowledgement — no AI draft for a bare Confirm tap
          }

          // "STOP" / "please stop messaging me": the opt-out was recorded
          // before the inbound row was stored (recordOptOut, above). Handle it
          // before anything else (the reminder-confirm stamp included) can act
          // on the message: nothing is sent, and while the AI is handling the
          // thread staff get one acknowledgement draft that they (not the AI)
          // decide whether to send; whatsapp-send accepts that one draft from
          // staff, unedited. The unique index
          // whatsapp_drafts_one_pending_opt_out_ack allows one PENDING
          // acknowledgement per conversation, so a repeated STOP, or two
          // processed at once, cannot queue a second (#1016 review).
          //
          // Two more guarantees live in the database, not here (migration
          // 20261017120000, #1026 review). The conversation row this branch
          // holds was read before the STOP was applied, so it cannot say
          // whether staff re-enabled the number since: the insert itself is
          // refused unless the conversation is stopped now, atomically with a
          // re-enable. And the draft carries its STOP's Meta message id, of
          // which the database keeps one in any state, so a retry can ask for
          // an acknowledgement without ever queueing a second.
          if (stopRequested) {
            // Applied now or applied before (a replay, or a retry after a lost
            // response): either way the acknowledgement is asked for, and the
            // database decides. It keeps one per STOP message in any state and
            // refuses one for a number that is not stopped now, so a replay
            // after staff handled or re-enabled adds nothing.
            if (stopRecorded !== null && conversation.state === "ai_handling") {
              const policy: DraftPolicy = {
                riskLevel: "high",
                handoffRequired: true,
                autoSendEligible: false,
                draftOnly: false,
              };
              const draft: DraftFromClaude = {
                intent: "escalate",
                confidence: 1,
                proposed_text: fallbackReplyForIntent("opt_out"),
                extracted_state: null,
              };
              try {
                // The marker lets whatsapp-send accept this one draft from a
                // member of staff, unedited, despite the opt-out it records.
                await saveDraft(supabase, conversation.id, event.id, draft, policy, 0, 0, {
                  reason: "opt_out: the customer asked us to stop messaging them",
                  opt_out_acknowledgement: true,
                  // Which STOP this answers, so the database keeps one
                  // acknowledgement per STOP message. Omitted, not null, when
                  // Meta sent no id: there is then nothing to key it on.
                  ...(msg.id ? { stop_meta_message_id: msg.id } : {}),
                });
              } catch (err) {
                // The opt-out itself is stored by now; the draft is a courtesy.
                const message = err instanceof Error ? err.message : String(err);
                if (message.includes("whatsapp_drafts_one_pending_opt_out_ack")) {
                  console.log(`opt-out: an acknowledgement is already pending on conversation ${conversation.id}`);
                } else if (message.includes("whatsapp_drafts_one_opt_out_ack_per_stop")) {
                  console.log(`opt-out: an acknowledgement for message ${msg.id} was already queued; none added`);
                } else if (message.includes("whatsapp_stop_ack_not_stopped")) {
                  // Staff re-enabled the number after the STOP was applied.
                  // Queueing an acknowledgement now would be false work.
                  console.log(`opt-out: conversation ${conversation.id} was re-enabled before its acknowledgement was queued; none added`);
                } else {
                  console.error("opt-out draft save failed (non-fatal):", err);
                }
              }
            }
            continue;
          }

          // Reminder confirm, typed: the customer answered the reminder in
          // their own words — "yes", "see you then", 👍 — instead of tapping
          // the Confirm button. Same recorded outcome (the identical
          // idempotent RPC, so the green tick, the 'reconfirmed' booking_event
          // and the Daily Brief all behave exactly as they do for a tap).
          //
          // Unlike the button path this does NOT `continue`: the customer
          // wrote a real message, so it stays in the inbox and flows on to the
          // normal risk/gate/draft machinery untouched. Stamping is the only
          // added effect, and it is best-effort — a failure here must never
          // cost us the message.
          //
          // Matching lives in _shared/reminderConfirmation.ts, shared with the
          // Daily Brief, and vetoes itself on any cancel/reschedule wording so
          // "yes but can we move it?" still reaches a human unconfirmed.
          // Skipped on forceDraft (a staff re-generate of an already-ingested
          // message) so re-drafting stays side-effect free.
          if (!forceDraft && conversation.human_id && detectReplyConfirmation(text)) {
            try {
              const { data: stampedIds, error: stampErr } = await supabase
                .rpc("mark_reminder_confirmed", { p_human_id: conversation.human_id });
              if (stampErr) {
                console.warn("mark_reminder_confirmed (typed reply) rpc failed:", stampErr.message);
              } else {
                const count = Array.isArray(stampedIds) ? stampedIds.length : 0;
                if (count > 0) {
                  console.log(
                    `mark_reminder_confirmed (typed reply): stamped ${count} booking(s) for human ${conversation.human_id}`,
                  );
                }
              }
            } catch (err) {
              console.warn("mark_reminder_confirmed (typed reply) dispatch failed:", err);
            }
          }

          // A signed-in staff reply is authoritative. Once the opt-out and
          // customer button paths above have recorded their own state, stop
          // every automatic draft, booking flow or send for an inbound that
          // staff already answered. Explicit Generate reply requests remain
          // available because they set forceDraft.
          if (!forceDraft && await hasStaffReplyAfter(supabase, conversation.id, sentAt)) {
            console.log(`staff reply guard: event ${event.id} was already answered; automatic processing skipped`);
            continue;
          }

          // A customer who needs a person, not a script: standing at a closed
          // salon, or chasing a message we never answered. Runs before the
          // manage-booking and booking-entry paths because those act on the
          // booking words such a message contains ("my 1pm appointment",
          // "asking to reschedule") and answer the wrong question — the
          // tap-to-book prompt to someone at a locked door, or the 24-hour
          // cutoff script, twice, to someone asking why nobody replied (both
          // happened, October 2026). Known customers only: an unknown number
          // still takes the onboarding pass below, where Claude's own prompt
          // escalates complaints. Sends nothing to the customer. While the AI
          // is handling the thread it leaves a no-link handoff draft (the
          // portal-trouble contract); in every state it raises a staff to-do,
          // so the request sits on a list someone owns rather than only in an
          // unread thread. Skipped on forceDraft so a staff re-generate stays
          // side-effect free.
          const humanNeeded = forceDraft ? null : humanNeededKind(text);
          if (humanNeeded && conversation.human_id) {
            if (conversation.state === "ai_handling") {
              const policy: DraftPolicy = {
                riskLevel: "high",
                handoffRequired: true,
                autoSendEligible: false,
                draftOnly: false,
              };
              const draft: DraftFromClaude = {
                intent: "escalate",
                confidence: 1,
                proposed_text: fallbackReplyForIntent(humanNeeded === "service_recovery" ? "service_recovery" : "handoff"),
                extracted_state: null,
              };
              try {
                await saveDraft(supabase, conversation.id, event.id, draft, policy, 0, 0, {
                  reason: `${humanNeeded}: the customer needs a person, not a script`,
                });
              } catch (err) {
                // The to-do below is the part that must survive.
                console.error(`${humanNeeded} draft save failed (non-fatal):`, err);
              }
            }
            await raiseFollowUpTodo(
              supabase,
              conversation.human_id,
              humanNeeded === "service_recovery" ? "arrived_salon_closed" : "chasing_reply",
              { reply: "none" },
            );
            continue;
          }

          // An earlier request for a person is still open (keepHandoff, above):
          // carry it onto this message and send no scripts (tap-to-book,
          // manage pickers) while the customer waits for a person.
          // Booking-page trouble keeps its offer to book it by hand.
          if (await keepHandoff()) continue;

          // Manage-booking (Flow C): a recognised customer cancelling or
          // rescheduling their own upcoming visit. MUST run before the
          // known-customer staff gate below — otherwise "cancel"/"reschedule"
          // map to booking_cancel/booking_change, which the booking-entry
          // fast path ignores, and the message is silently swallowed (the live
          // bug this fixes). Gated, and only acts when it recognises the
          // intent; otherwise it returns false and we fall through.
          if (WHATSAPP_MANAGE_BOOKING_ENABLED && conversation.human_id && !forceDraft) {
            const handled = await handleManageBooking(supabase, conversation, msg, text, phoneE164, event.id);
            if (handled) continue;
          }

          // Booking-page trouble: "it won't let me log in", "the website isn't
          // working". Without this the message reads as a booking request, so
          // the fast path below answers it with the tap-to-book prompt and then
          // the portal link — sending the customer straight back to the thing
          // that just failed them. Instead, leave a no-link reply for staff and
          // flag the thread for a human. Applies to known and unknown numbers:
          // either way a person needs to book it. Never auto-sent. Only while
          // the AI is handling the thread: once staff choose Human only, no
          // automatic draft is written (docs/whatsapp-agent.md).
          if (!forceDraft && conversation.state === "ai_handling" && isPortalTrouble(text)) {
            const policy: DraftPolicy = {
              riskLevel: "medium",
              handoffRequired: true,
              autoSendEligible: false,
              draftOnly: false,
            };
            const draft: DraftFromClaude = {
              intent: "booking_propose",
              confidence: 1,
              proposed_text: fallbackReplyForIntent("portal_trouble"),
              extracted_state: null,
            };
            await saveDraft(supabase, conversation.id, event.id, draft, policy, 0, 0, {
              reason: "portal_trouble: customer reports the booking page is not working for them",
            });
            continue;
          }

          // Booking-entry fast path: a recognised customer asking for a NEW
          // booking gets the auto-sent identity confirm (Message 1), which
          // bypasses the staff-wait gate below. Only new-booking intent
          // qualifies — cancel/reschedule/faq fall through to the normal
          // path. Debounced so a customer mid-flow isn't re-prompted.
          if (
            WHATSAPP_BOOK_ENTRY_ENABLED &&
            conversation.human_id &&
            !forceDraft &&
            guessIntentFromText(text ?? "") === "booking_propose" &&
            !(await recentlySentBookEntry(supabase, conversation.id))
          ) {
            const outcome = await dispatchBookEntry(conversation.id, conversation.human_id, phoneE164);
            if (outcome.kind !== "refused") continue;
          }

          // Known customers remain on demand except for flagged new-booking
          // review drafts in ai_handling. Every automatic review draft takes
          // the isolated save-only path below; Human only stays on demand.
          // Unknown customers (human_id IS NULL) still get one agent pass
          // so the onboarding state machine can collect their details —
          // staff don't have to babysit every cold inbound.
          const isKnownCustomer = conversation.human_id != null;
          const reviewDraftOnly = AI_KNOWN_CUSTOMER_REVIEW_DRAFTS && isKnownCustomer && !forceDraft &&
            conversation.state === "ai_handling" && guessIntentFromText(text ?? "") === "booking_propose";
          if (isKnownCustomer && !forceDraft && !reviewDraftOnly) {
            continue;
          }

          const inboundText = text ?? "(customer sent a non-text message)";

          // Kill switch — write a fallback draft tagged for handoff so
          // staff still see a row in the inbox, but don't burn a
          // Claude call when the assistant is intentionally off.
          if (!AI_ASSISTANT_ENABLED) {
            // Suggest-only never persists a draft; tell staff why the
            // box stayed empty instead.
            if (suggestOnly) {
              return new Response(
                JSON.stringify({
                  ok: false,
                  reason: "The AI assistant is currently turned off.",
                }),
                { status: 200, headers: { "content-type": "application/json" } },
              );
            }
            const policy: DraftPolicy = {
              riskLevel: "high",
              handoffRequired: true,
              autoSendEligible: false,
              draftOnly: reviewDraftOnly,
            };
            const draft: DraftFromClaude = {
              intent: "escalate",
              confidence: 0,
              proposed_text: fallbackReplyForIntent("handoff"),
              extracted_state: null,
            };
            await saveDraft(
              supabase,
              conversation.id,
              event.id,
              draft,
              policy,
              0,
              0,
              { reason: "AI_ASSISTANT_ENABLED=false" },
            );
            continue;
          }

          // Generate draft. autonomous_booking_enabled gates the
          // self-service nudge inside buildContext — when it's false
          // and the customer is recognised, the prompt tells Claude
          // to point them at the customer portal instead of proposing
          // a booking_action.
          const ownedDogIds = new Set<string>();
          const context = await buildContext(
            supabase,
            conversation.id,
            conversation.human_id ?? humanId,
            conversation.agent_state,
            conversation.autonomous_booking_enabled === true,
            reviewDraftOnly,
            ownedDogIds,
            isPortalTrouble(inboundText),
          );
          const { draft, tokensIn, tokensOut, raw } = await callClaude(context, inboundText, ownedDogIds, !!(conversation.human_id ?? humanId));

          // Suggest-only (the staff "Generate reply" button): hand the
          // drafted text straight back so the inbox can type it into the
          // compose box. No draft row, no booking action, no learned-state
          // write, no auto-send — the human reviews and sends it.
          if (suggestOnly) {
            return new Response(
              JSON.stringify({ ok: true, reply_text: draft.proposed_text }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          // Compute policy AFTER Claude returns so we can use the real
          // intent + confidence. classifyRisk also looks at message
          // content for medical/complaint keywords as a safety net.
          const riskLevel = classifyRisk(draft.intent, inboundText, draft.confidence);
          const handoffRequired = requiresHandoff(draft.intent, riskLevel, draft.confidence);
          const autoSendEligible = canAutoSend(draft.intent, riskLevel, handoffRequired, {
            envFlagEnabled: AI_AUTO_SEND_LOW_RISK,
            conversationOptedIn: conversation.auto_send_enabled,
          });
          const policy: DraftPolicy = { riskLevel, handoffRequired, autoSendEligible: !reviewDraftOnly && autoSendEligible, draftOnly: reviewDraftOnly };

          // Staff may answer while Claude is running. Keep the model result as
          // an auditable superseded row, but do not persist its extracted
          // memory, stage a booking action or dispatch any customer message.
          if (!forceDraft && await hasStaffReplyAfter(supabase, conversation.id, sentAt)) {
            policy.answeredByStaff = true;
            await saveDraft(supabase, conversation.id, event.id, draft, policy, tokensIn, tokensOut, raw);
            console.log(`staff reply guard: event ${event.id} was answered during drafting; superseded result saved`);
            continue;
          }

          // Isolated review path: only the draft row plus existing inbound/event bookkeeping.
          // In particular, bypass learned state and AI-onboarded record corrections.
          if (policy.draftOnly) {
            await saveDraft(supabase, conversation.id, event.id, draft, policy, tokensIn, tokensOut, raw);
            continue;
          }

          // Persist learned state first — even if downstream writes
          // fail, the next turn benefits.
          if (draft.extracted_state) {
            const previous = conversation.agent_state;
            const seeded = ownedDogIds.size === 1 && !Array.isArray(previous?.dogs)
              ? {...previous, dogs: parseDogMemory([{dogId: [...ownedDogIds][0], dogAge: previous?.dogAge, coatCondition: previous?.coatCondition, service: previous?.service, alerts: previous?.alerts}], ownedDogIds)}
              : previous;
            const rebased = await persistAgentState(supabase, conversation.id, seeded ?? {}, conversation.agent_state_rev, draft.extracted_state, !!conversation.human_id && !draft.booking_action);
            if (rebased) {
              // The model saw the older snapshot. Hold its prose for staff review.
              policy.autoSendEligible = false;
              policy.handoffRequired = true;
            }

          }

          // New-customer onboarding state machine. Runs only when the
          // conversation is unknown (no human_id). On positive-confirm
          // turns we promote the lead_payload into humans/dogs rows;
          // otherwise we keep collecting.
          if (!conversation.human_id) {
            const mergedPayload = mergeAgentState(
              conversation.lead_payload ?? conversation.agent_state,
              draft.extracted_state ?? {},
            );

            if (
              conversation.lead_status === "awaiting_summary_confirm" &&
              text &&
              isPositiveConfirm(text)
            ) {
              if (isLeadComplete(mergedPayload)) {
                const result = await createNewCustomerRecords(
                  supabase,
                  conversation.id,
                  conversation.phone_e164,
                  mergedPayload,
                );
                if (!result.ok) {
                  console.warn(`createNewCustomerRecords failed: ${result.reason}`);
                }
              }
            } else if (
              isLeadComplete(mergedPayload) &&
              conversation.lead_status !== "awaiting_summary_confirm" &&
              conversation.lead_status !== "records_created"
            ) {
              await supabase
                .from("whatsapp_conversations")
                .update({
                  lead_status: "awaiting_summary_confirm",
                  lead_payload: mergedPayload,
                })
                .eq("id", conversation.id);
            } else {
              await supabase
                .from("whatsapp_conversations")
                .update({
                  lead_status: conversation.lead_status ?? "collecting",
                  lead_payload: mergedPayload,
                })
                .eq("id", conversation.id);
            }
          }

          // Post-creation corrections: when the conversation is linked
          // (records created) and the AI extracted a patch, apply the
          // diff to humans/dogs. Restricted to AI-onboarded records via
          // applyPostCreationCorrections's source guard. Non-blocking
          // (warns on failure, doesn't fail the turn).
          if (
            conversation.human_id &&
            draft.extracted_state &&
            conversation.lead_status === "records_created"
          ) {
            await applyPostCreationCorrections(
              supabase,
              conversation.human_id,
              conversation.agent_state,
              draft.extracted_state,
            );
          }

          const draftId = await saveDraft(
            supabase,
            conversation.id,
            event.id,
            draft,
            policy,
            tokensIn,
            tokensOut,
            raw,
          );
          await saveBookingAction(supabase, conversation.id, draftId, draft, policy);
          // Autonomous booking: if every gate passes (env flag, per-conv
          // opt-in, known customer, low risk, high confidence, small/medium
          // recognised breed, booking-related intent, ai_handling state),
          // send the confirm-buttons message. Otherwise the action stays
          // at 'pending' and the staff inbox handles it via the legacy
          // BookingActionPanel.
          if (!policy.draftOnly && draft.booking_action) {
            const breed = conversation.agent_state?.breed ?? null;
            const dogSize = inferDogSize(breed, draft.booking_action);
            const breedKnown = dogSize !== "unknown" && dogSize !== null;
            const eligible = canAutoBook({
              intent: draft.intent,
              riskLevel,
              confidence: draft.confidence,
              dogSize,
              customerIsKnown: !!conversation.human_id,
              conversationState: conversation.state,
              envFlagEnabled: AI_AUTONOMOUS_BOOKING_ENABLED,
              conversationOptedIn: conversation.autonomous_booking_enabled,
              breedKnown,
            });
            if (eligible) {
              await dispatchConfirmButtons(supabase, conversation.id, draftId, draft.booking_action, policy);
            }
          }
          // A staff-clicked (force_draft) draft always waits for approval —
          // never auto-send it, regardless of env/conversation flags.
          if (!forceDraft) {
            await dispatchIfEligible(draftId, policy);
          }
        }

        // Status updates on our previously-sent messages
        for (const status of value.statuses ?? []) {
          await handleStatus(supabase, status);
        }
      }
    }

    // Suggest-only safety net: if we reach here in suggest mode we never
    // hit the post-callClaude early return — i.e. the event held no
    // draftable customer message (status callback, reaction, button tap,
    // etc.). Return JSON so the bridge always gets a parseable response,
    // and don't mutate the event's processing_status.
    if (suggestOnly) {
      return new Response(
        JSON.stringify({
          ok: false,
          reason: "Couldn't find a recent customer message to reply to.",
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }

    if (duplicateInbound > 0 && freshInbound === 0) {
      // Every message was already stored. Record this run as ignored — not
      // failed, so it drops off the "AI agent issues" card. Guard on
      // still-pending so we never downgrade the winning run's terminal status
      // (it sets processed/failed unconditionally).
      await supabase
        .from("whatsapp_events")
        .update({
          processing_status: "ignored",
          processed_at: new Date().toISOString(),
          error_message: null,
        })
        .eq("id", event.id)
        .eq("processing_status", "pending");
      return new Response("ok (duplicate inbound, ignored)", { status: 200 });
    }

    await supabase
      .from("whatsapp_events")
      .update({
        processing_status: "processed",
        processed_at: new Date().toISOString(),
      })
      .eq("id", event.id);

    return new Response("ok", { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    log.error("agent_failed", {}, { err });
    // Suggest-only (the staff "Generate reply" button): answer JSON with the
    // real reason so whatsapp-generate-reply can show it, rather than the
    // plain-text body below that it can only report as "unexpected
    // response". A button click is not a failure of the customer's message,
    // so leave the event's processing_status alone.
    if (suggestOnly) {
      return new Response(
        JSON.stringify({
          ok: false,
          reason: `The AI couldn't draft a reply: ${message.slice(0, 200)}`,
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }
    await supabase
      .from("whatsapp_events")
      .update({
        processing_status: "failed",
        processed_at: new Date().toISOString(),
        error_message: message,
      })
      .eq("id", event.id);
    // Return 200 even on failure — we don't want pg_net to retry
    // forever on a bug. The row is already marked failed for debugging.
    return new Response("handled with error", { status: 200 });
  }
}

// ── Text extractor ───────────────────────────────────────────
// extractMessageText now lives in ../_shared/inboundMessage.ts (with
// reactionFields) so the reaction/quoted-reply handling is unit-tested.
