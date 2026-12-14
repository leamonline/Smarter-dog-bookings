# Emergency Rebooking: invitation messages

**Status:** Built, not live. Every switch below defaults off.
**Authority:** How invitations are sent, retried and recovered. The database
functions in migrations `20261215100000`, `20261215110000` and `20261215120000`
(per-recipient links and the recovery job) are the source of truth; this page
explains them.

When staff close a day in an emergency, every displaced visit gets a
notification row for each person the booking notifies. Staff approve those
rows on the closure dashboard. Approved rows are then sent: each one carries a
private link to `/book/rebook/<token>`, where the customer picks a reserved
replacement time.

## Switches

| Name | Where | Default | What it does |
|---|---|---|---|
| `EMERGENCY_REBOOKING_ENABLED` | Edge Function secret | unset (off) | `emergency-rebooking-notify` answers 409, the recovery route sends nothing, the WhatsApp agent ignores invitation receipts, and the invite page answers "unavailable". |
| `VITE_EMERGENCY_REBOOKING_ENABLED` | browser build | unset (off) | Hides the staff dashboard. |
| `EMERGENCY_REBOOKING_NOTIFICATION_ROUTE` | Edge Function secret | unset | Must be `whatsapp_sms` before anything is claimed or sent. |
| `EMERGENCY_REBOOKING_META_TEMPLATE_ID` | Edge Function secret | unset | Meta's id for `emergency_rebooking_invite_v1`. Without it, or if the stored template is not approved word for word, invitations go by SMS only. |
| `EMERGENCY_REBOOKING_ALLOWED_ORIGINS` | Edge Function secret | unset | CORS allow-list for the staff and customer calls. |
| `SEND_INTERNAL_SECRET` | Edge Function secret | (existing) | Needed for the onward call to `whatsapp-send` / `sms-send`. |

## How one invitation is sent

`emergency-rebooking-notify` (staff JWT) runs this for each approved
notification. The recovery job runs the same thing later.

1. **Claim.** `emergency_rebooking_delivery('claim')` reserves one
   notification and says which channel to try: WhatsApp, unless the customer's
   preference is SMS, or an earlier attempt already moved it to SMS.
2. **Choose.** WhatsApp is used only when the template row is approved and
   matches the code exactly, and the channel policy allows WhatsApp for this
   person (`_shared/channelPolicy.ts`, via `recipients.ts`). SMS needs a
   textable number that has not sent STOP. A preference of `none` is never
   sent.
3. **Link.** A new random token (32 bytes, base64url) is made for this
   attempt. Only its SHA-256 hash reaches the database
   (`emergency_rebooking_issue_invitation`). Issuing it revokes that person's
   previous link for the visit, and nobody else's. Each notified person holds
   their own link, and nobody outside the notification list can be issued one.
4. **Send.** `whatsapp-send` (template plus URL button) or `sms-send` (link in
   the text) is called internally with an `emergency_attempt`. Right before the
   provider call, the sender marks the attempt `sending`. The moment the
   provider accepts, it records the provider's id. Both senders refuse an
   `emergency_attempt` that is not internal, not the exact template, or not a
   well-formed token.
5. **Read the result.**
   - *Sent*: settled `sent`.
   - *Definitely not sent* (template not ready, opted out, provider refused):
     WhatsApp falls back to SMS once, when SMS is allowed. Otherwise the row is
     settled `failed` with a reason code.
   - *Uncertain* (timeout, 5xx, unreadable answer): settled
     `delivery_unknown`. **Never resent automatically.** Staff reconcile it on
     the dashboard ("delivered" or "confirmed unsent").

Afterwards, the WhatsApp agent's status webhook marks a delivered invitation
`delivered`. A sent invitation that Meta later reports as **failed**, with no
earlier delivery or read receipt, is moved to SMS whatever Meta's error code:
131026 (not on WhatsApp) is the usual one, but a paused template, a rate limit
or a policy block leaves the customer just as uninformed. This matches the
ready-for-collection and reminder fallbacks. The move happens only while the
closure is active, the visit is unresolved, the customer's channel preference
allows SMS and they can be texted. The recovery job sends that SMS with a fresh
link, which revokes the WhatsApp one. The rule is `emergencyStatusAction` in
`_shared/emergencyRebookingDelivery.ts`.

The staff reschedule path still falls back on 131026 only; changing it is
separate work.

## The link is a credential

The token is sent to the provider and the customer, and nowhere else.

- `whatsapp-send` records only `[template:…] params` and never the button
  parameter.
- `sms-send` stores and returns the text with the link replaced by
  `…/book/rebook/[link]`.
- No log line names the token.

## Recovery

Cron job `emergency-rebooking-notification-recovery` runs every two minutes.
It posts `{"emergency_rebooking_recovery": true}` to `notify-booking-confirmed`
(webhook bearer), but only while a notification is `pending`, or stuck in
`reserved` or `sending` for more than two minutes. The `recover` action:

- marks a stuck `sending` as `delivery_unknown`;
- drains up to 20 closures with pending work.

## What has been verified, and what has not

Verified locally:

- the Deno unit tests in `emergency-rebooking-notify/`, run with mock
  providers and synthetic recipients;
- the shared gate and redaction tests;
- pgTAP `291_emergency_rebooking_invitation_delivery`, covering per-person
  links, claim, start, settle, delivered, SMS fallback, stuck-send recovery and
  the cron job.

Not verified, because it needs live accounts:

- Meta approval of `emergency_rebooking_invite_v1`. The row is seeded as
  `pending`.
- A real WhatsApp send with a URL button parameter.
- A real Twilio send.

Approving the template, setting the secrets, and turning the feature on are
production actions. Each needs explicit authorisation.
