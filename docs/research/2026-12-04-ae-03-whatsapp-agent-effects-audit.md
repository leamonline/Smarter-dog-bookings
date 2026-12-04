# AE-03 pilot step 0: WhatsApp agent external effects audit

**Status:** Read-only code audit, docs only. Authorises nothing.
**Issue:** [#1348](https://github.com/leamonline/Smarter-dog-bookings/issues/1348)
**Read against:** `main@981f194`, `supabase/functions/whatsapp-agent/handler.ts` (3,900 lines). Line numbers are for that SHA and will drift.
**Feeds:** [ADR 017](../architecture/decisions/017-postgresql-native-durable-job-mechanism.md) Rule 3, [pilot plan](2026-11-30-ae-03-job-mechanism-comparison-and-pilot-plan.md) step 0.

## What was and was not read

Read: the request entry (`handleAgentRequest`), the inbound-message insert, draft saving, opt-out, the send dispatchers, the booking-action writers, the final status updates and the error handler. **Not read in this pass:** the bodies of `whatsapp-send`, `sms-send` and `apply-customer-confirm` (so their own claims are taken from the inventory, not re-verified), the onboarding state machine, and the media download. Treat rows marked "not verified" accordingly.

## Headline: the existing duplicate guard stops work, it does not resume it

1. **Confirmed.** The event-level check (`processing_status !== "pending"` returns `already <status>`, line ~3068) is read-then-act. It is not a claim: two concurrent runs can both pass it.
2. **Confirmed.** The real claim is the unique insert of the inbound `whatsapp_messages` row (`insertInboundMessage`, line 622, unique index on the Meta message id). The loser gets `duplicate: true` and stops; if every message in the event was a duplicate the event is marked `ignored` (line ~3845).
3. **Confirmed, and the key finding.** That insert happens **early**. If a run dies after it and before the draft is saved or the event is marked `processed`, the event stays `pending`. Any later run, whether a redelivery or a job retry, now finds `duplicate: true`, treats the work as done, and marks the event `ignored`. **The customer's message is stored but never drafted or answered, and nothing records that.** So a retry built on the existing "duplicate means stop" rule cannot recover a crashed run. Recovery needs step-level keys (ADR 017 Rule 3), not the inbound insert.
4. **Confirmed.** On a thrown error the handler marks the event `failed` and returns 200 on purpose "so pg_net does not retry forever" (line ~3879). `pg_net` does not retry anyway, so this is safe but misleading. A run that is killed (timeout, platform restart) never reaches that handler and leaves `pending`. Edge Function maximum runtime is still **Unverified**.

## Effects

"Idempotent today" means a repeat of the same logical event cannot create a second effect, judged from this file only.

| # | Effect (line) | Where | Idempotent today? | Retry risk | Proposed step key |
|---|---|---|---|---|---|
| E1 | Insert inbound message (632) | `whatsapp_messages` | **Yes**: unique on Meta message id; duplicate returns a flag | None, but it hides crash recovery (headline 3) | `inbound:<meta_message_id>` |
| E2 | Download media to Storage (~3205) | Meta, Storage | Best-effort; failure ignored, `whatsapp-media` can retry later (**not verified**) | Low | `media:<meta_message_id>` |
| E3 | Opt-out (STOP) (1519, 3176) | `apply_whatsapp_stop` RPC, customer flags, staff to-do | **Yes**: once per Meta message; retries with fixed delays and carries state so a retry cannot undo a staff re-enable | None | `stop:<meta_message_id>` |
| E4 | Agent conversation state (1637) | `compare_and_set_whatsapp_agent_state` | **Yes**: compare-and-set on a revision | A stale writer is rejected, which is the behaviour a fence needs | existing revision |
| E5 | Model call (1033) | Anthropic | Not idempotent, but costs money only; no customer effect | Repeats cost tokens | `model:<event>:<attempt>` result stored |
| E6 | Save draft (1281, and many callers) | `whatsapp_drafts` | **Not verified**: the insert has no visible unique key in this file. Only the E1 winner reaches it | **A retry after E1 would create a second draft**, or none (headline 3) | `draft:<event>:<message>` unique |
| E7 | Booking-entry or Flow message (1724, 1762, 3294, 3577) | `whatsapp-send` to Meta | **Weak**: guarded by `recentlySentBookEntry`, a 3-minute time window, not a key. Gated by `WHATSAPP_BOOK_ENTRY_ENABLED` | **Can resend after 3 minutes; a customer-visible duplicate** | `bookentry:<event>` recorded before the send |
| E8 | Confirm buttons (2749) | `whatsapp-send` | `whatsapp-send` claim (**not verified here**) | Medium | `confirm:<draft_id>` |
| E9 | Auto-send a draft (1666, 3815) | `whatsapp-send` `mode: draft` | Off by default behind the documented gates; `whatsapp-send` claims the draft (**not verified here**) | Medium when enabled | `send:<draft_id>` |
| E10 | Booking action rows (2432, 2546) | `whatsapp_booking_actions` | **Not verified**: plain inserts | A retry could write a second action row | `bookaction:<draft_id>` unique |
| E11 | AI action audit (2232) | `whatsapp_ai_action_audit` | Append-only; duplicates would be extra audit rows | Noise, not harm | existing |
| E12 | Collection fallback SMS (2578) | `sms-send` | `sms-send` claim (**not verified here**) | Medium | `smsfallback:<draft_id>` |
| E13 | Mark reminder confirmed (3343, 3445) | `mark_reminder_confirmed` RPC | Likely idempotent by design (**not verified**) | Low | `reminderconfirm:<event>` |
| E14 | Apply customer confirm (3260) | `apply-customer-confirm` | Not verified here | Medium: touches a booking | `applyconfirm:<event>` |
| E15 | Event status update (3858, 3874) | `whatsapp_events` | `processed` and `failed` set unconditionally; `ignored` guarded on `pending` | Last writer wins | replaced by job state |

## What this changes in ADR 017

- Rule 3 gains an explicit statement: the inbound-message unique insert is an **idempotency guard for duplicates, not a progress marker**. A job retry must run through the step ledger and must not use `duplicate: true` as "already handled".
- E6, E7 and E10 need a unique step key before any retry exists. E7's time-window guard cannot be relied on once a retry can arrive more than three minutes later.
- E3 and E4 are already close to what the ledger and fence need and should be reused, not rebuilt.
- Pilot step 5 (crash matrix) gains the sharpest case: **kill after E1, before E6**. Today that case loses the reply silently.

## Still open

- Read `whatsapp-send`, `sms-send` and `apply-customer-confirm` claims to confirm E8, E9, E12 and E14.
- Establish the Edge Function maximum runtime and the agent's worst-case duration, for the lease length.
- Confirm in a read-only session whether any `pending` event is currently stuck behind headline 3.
