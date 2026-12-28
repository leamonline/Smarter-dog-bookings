# Edge Functions

[Workflows](../README.md) · [Configuration](../configuration.md) · [Shared modules](shared.md)

Methods are the intended request shape. OPTIONS and handlers tolerating other verbs are not a method guarantee. The gateway setting in `supabase/config.toml` and deployment command in `.github/workflows/deploy-edge-functions.yml` leave authentication to the handler. `scripts/check-edge-function-auth.mjs` checks primitives and control flow against `supabase/functions/_shared/authManifest.json`. Caller, role, rejection and replay descriptions below use that manifest. Literal matches include configuration and may not establish an active caller. Success means the outcome returned, not delivery. Never blindly repeat an uncertain send.

## Authentication families

- `webhook-bearer` · Authorization: Bearer `WEBHOOK_SECRET`. Called by Postgres triggers via pg_net and by scheduled cron jobs, never by a browser.
- `webhook-bearer-or-internal-secret` · Either Authorization: Bearer `WEBHOOK_SECRET` (trigger/cron) or x-internal-secret: `SEND_INTERNAL_SECRET` (service-role caller, i.e. another Edge Function).
- `webhook-bearer-or-staff-jwt-or-internal-secret` · Authorization: Bearer `WEBHOOK_SECRET` (trigger), x-internal-secret: `SEND_INTERNAL_SECRET` (service caller), OR a staff Supabase session JWT verified via auth.getUser() + is_staff().
- `webhook-bearer-or-staff-jwt` · Either Authorization: Bearer `WEBHOOK_SECRET` (cron) or a staff user's Supabase JWT verified by auth.getUser() then gated on the is_staff() RPC.
- `authenticated-jwt` · Any signed-in Supabase user, customer or staff. The session JWT is verified via auth.getUser(). is_staff() is not a gate: it only decides the role stored on the caller's own row.
- `staff-jwt` · The staff member's own Supabase session JWT, verified against GoTrue via auth.getUser(), then authorised by the is_staff() RPC executed under that same user token.
- `staff-jwt-or-internal-secret` · Either a staff JWT (auth.getUser() + is_staff()) or x-internal-secret: `SEND_INTERNAL_SECRET` for service-role callers such as pg_net triggers and sibling Edge Functions.
- `internal-secret` · Service secret checked in the handler. Normally SEND_INTERNAL_SECRET. The confirmation endpoint reads APPLY_CONFIRM_INTERNAL_SECRET.
- `agent-secret` · x-agent-secret: `AGENT_CALLBACK_SECRET`. Only the SQL trigger and whatsapp-generate-reply hold this secret; it is never exposed to a browser.
- `meta-signature` · Meta-originated request authenticated by an HMAC-SHA256 X-Hub-Signature-256 over the raw body using META_APP_SECRET, and/or the hub.verify_token handshake.
- `feed-token` · Opaque bearer token from calendar_feed_tokens, supplied as a query parameter. Calendar clients (Apple, Google, Outlook) cannot carry JWTs.
- `public-rate-limited` · Pre-authentication lookup with per-IP and global limits. CORS headers restrict browser reads, not server requests.
- `square-signature` · Square webhook. HMAC-SHA256 of the configured notification URL concatenated with the raw body, keyed with SQUARE_WEBHOOK_SIGNATURE_KEY, compared with x-square-hmacsha256-signature.
- `customer-jwt` · The customer's own Supabase session JWT, verified against GoTrue via auth.getUser(). The handler then checks the booking belongs to that user. is_staff() is not involved.
- `twilio-signature` · Twilio-originated request authenticated by X-Twilio-Signature: a base64 HMAC-SHA1, keyed with the Twilio Auth Token, over the configured callback URL and every form parameter sorted by key. An API key secret cannot verify it.
- `invitation-token` · Cryptographic emergency-rebooking invitation token (24-128 URL-safe chars), verified before lookup and SHA-256 hashed before hitting service_role RPCs, paired with origin allowlisting, per-IP/per-token rate limiting, and a default-off feature flag.

### EDGE0001

**`apns-send`** · `supabase/functions/apns-send/index.ts`

**Gated** · `IOS_PUSH_ENABLED` off by default. `POST /functions/v1/apns-send`. Device target and alert → acceptance, dead-token removal or fallback. No Apple call when push is off.

- Caller · notify-booking-reminder and reminder-send, service-to-service. Authorisation · `internal-secret` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/apns-send/handler.ts` · `createApnsSendHandler`. Call sites and references · `supabase/functions/_shared/reminderPush.ts`.
- Direct named data dependencies · `device_tokens`. Configuration names · `APNS_BUNDLE_ID`, `APNS_KEY_ID`, `APNS_PRIVATE_KEY`, `APNS_TEAM_ID`, `IOS_PUSH_ENABLED`, `SEND_INTERNAL_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 unauthorized. Other status literals to inspect · `401`, `405`.
- Replay defence in the contract · none at the transport; a dead device token is deleted so a repeat does not keep calling Apple for it.
- Test evidence · `supabase/functions/apns-send/handler.test.ts`.

### EDGE0002

**`apply-customer-confirm`** · `supabase/functions/apply-customer-confirm/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/apply-customer-confirm`. Conversation, action and button decision → conditional rejection, expiry task or confirmed mutation. Verify conversation and state before applying. A second click cannot repeat the claim.

- Caller · whatsapp-agent button branch. Incoming secret name is APPLY_CONFIRM_INTERNAL_SECRET. Authorisation · `internal-secret` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/apply-customer-confirm/handler.ts` · `handleApplyCustomerConfirm`. Call sites and references · `supabase/functions/whatsapp-agent/handler.ts`.
- Direct named data dependencies · `apply_whatsapp_booking_action`, `bookings`, `cancel_whatsapp_booking_by_id`, `dogs`, `whatsapp_booking_actions`, `whatsapp_conversations`. Configuration names · `APPLY_CONFIRM_INTERNAL_SECRET`, `SEND_INTERNAL_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WHATSAPP_SEND_URL`.
- Authentication failure · 401 unauthorized. Other status literals to inspect · `400`, `401`, `404`, `405`, `500`, `501`.
- Replay defence in the contract · none — idempotency is enforced downstream by booking state, not by the transport.
- Test evidence · `supabase/functions/apply-customer-confirm/expiry.test.ts`, `supabase/functions/apply-customer-confirm/handler.test.ts`.

### EDGE0003

**`broadcast-message`** · `supabase/functions/broadcast-message/index.ts`

**Gated** · `BROADCAST_MESSAGE_ENABLED` off by default. `POST /functions/v1/broadcast-message`. Closure date, reason and dry run → per-owner eligibility and results. Latest approved day_closure_v1 template required even for SMS. Claims notification_log before sending. A dry run is available while sending is disabled.

- Caller · staff dashboard browser. Authorisation · `staff-jwt` / `staff`. Service-role client declared · true.
- Evidence · `supabase/functions/broadcast-message/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/useStaffMessaging.ts`.
- Direct named data dependencies · `bookings`, `is_staff`, `notification_log`, `whatsapp_templates`. Configuration names · `BROADCAST_ENABLED`, `BROADCAST_MESSAGE_ENABLED`, `SEND_INTERNAL_SECRET`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 Unauthorized (missing or invalid token), 403 Forbidden (authenticated but not staff). Other status literals to inspect · `400`, `401`, `403`, `500`.
- Replay defence in the contract · none — a repeated broadcast is a staff-visible action, not a silent privilege escalation.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0004

**`calendar-feed`** · `supabase/functions/calendar-feed/index.ts`

**Reachable** for an authorised request. `GET /functions/v1/calendar-feed`. Feed token query → subscription calendar from seven days back to 90 days ahead. Scopes dogs to the customer or includes the staff diary. Invalid token refuses the feed. A later refresh is a new read. validateFeedToken attempts to stamp last_accessed on a valid active token.

- Caller · external calendar clients (Apple Calendar, Google Calendar, Outlook). Authorisation · `feed-token` / `customer or staff, determined by the token's feed_type`. Service-role client declared · true.
- Evidence · `supabase/functions/calendar-feed/handler.ts` · `handleCalendarFeed`. Call sites and references · `src/supabase/hooks/calendarFeedActions.ts`.
- Direct named data dependencies · `bookings`, `dogs`, `humans`, `salon_config`. Configuration names · `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 Unauthorized. Other status literals to inspect · `400`, `401`, `405`, `500`.
- Replay defence in the contract · none by design — a subscription URL is fetched repeatedly; the token is revocable via is_active and expires_at.
- Test evidence · `supabase/functions/calendar-feed/content.test.ts`, `supabase/functions/calendar-feed/handler.test.ts`.

### EDGE0005

**`calendar-ics`** · `supabase/functions/calendar-ics/index.ts`

**Reachable** for an authorised request. `GET /functions/v1/calendar-ics`. Feed token and booking_id query → individual iCalendar download. Checks customer ownership of the dog. Missing input, missing booking or wrong principal fails. validateFeedToken attempts to stamp last_accessed on a valid active token.

- Caller · external calendar clients. Authorisation · `feed-token` / `customer or staff, determined by the token's feed_type`. Service-role client declared · true.
- Evidence · `supabase/functions/calendar-ics/handler.ts` · `handleCalendarIcs`. Call sites and references · `src/supabase/hooks/calendarFeedActions.ts`.
- Direct named data dependencies · `bookings`, `dogs`, `humans`, `salon_config`. Configuration names · `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 Unauthorized (invalid token), 403 Forbidden (valid token requesting another owner's booking). Other status literals to inspect · `400`, `401`, `403`, `404`, `405`, `500`.
- Replay defence in the contract · none by design — see calendar-feed.
- Test evidence · `supabase/functions/calendar-ics/handler.test.ts`.

### EDGE0006

**`customer-phone-on-file`** · `supabase/functions/customer-phone-on-file/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/customer-phone-on-file`. Phone input → on_file and has_password state. Records lookup attempts. Invalid length or exhausted limits refuse before disclosure. Limiter faults fail closed.

- Caller · customer portal login page, before any session exists. Authorisation · `public-rate-limited` / `anonymous`. Service-role client declared · true.
- Evidence · `supabase/functions/customer-phone-on-file/handler.ts` · `handleCustomerPhoneOnFile`. Call sites and references · `ios/SmarterDog/SupabaseSessionClient.swift`, `src/supabase/hooks/useCustomerAuth.ts`.
- Direct named data dependencies · `customer_phone_login_state`, `customer_phone_lookup_rate_limit`. Configuration names · `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 400 invalid phone, 429 rate-limited. Other status literals to inspect · `400`, `405`, `429`, `500`.
- Replay defence in the contract · per-IP rate limit (5/60s) plus a global cap (200/60s) that survives IP rotation.
- Test evidence · `supabase/functions/customer-phone-on-file/handler.test.ts`.

### EDGE0007

**`dashboard-summary`** · `supabase/functions/dashboard-summary/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/dashboard-summary`. Staff refresh → awaiting conversations and model summary. Reuses dashboard_summary_cache while count and timestamp permit. Model or database failure can leave the previous cache.

- Caller · staff dashboard browser. Authorisation · `staff-jwt` / `staff`. Service-role client declared · true.
- Evidence · `supabase/functions/dashboard-summary/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/useWhatsAppSummary.ts`.
- Direct named data dependencies · `dashboard_summary_cache`, `is_staff`, `whatsapp_conversations`. Configuration names · `ANTHROPIC_API_KEY`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing authorization / invalid token, 403 not staff. Other status literals to inspect · `401`, `403`, `405`, `500`.
- Replay defence in the contract · no replay key. Cache upsert can repeat.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0008

**`emergency-rebooking-invite`** · `supabase/functions/emergency-rebooking-invite/index.ts`

**Gated** · `EMERGENCY_REBOOKING_ENABLED` off by default. `POST /functions/v1/emergency-rebooking-invite`. Token plus resolve or submit parameters → redacted choice, refusal or rebooking receipt. Checks rate buckets before invitation lookup. Expired, revoked and conflicting submissions cannot take the slot. Resolve is the default. decline_dates accepts a note up to 500 characters. rebook takes idempotencyKey, targetDate and allocations.

- Caller · displaced customer browser via /book/rebook/:token. Authorisation · `invitation-token` / `customer_invitation`. Service-role client declared · true.
- Evidence · `supabase/functions/emergency-rebooking-invite/handler.ts` · `createEmergencyRebookingInviteHandler`. Call sites and references · `src/supabase/hooks/useCustomerEmergencyRebooking.ts`.
- Direct named data dependencies · `emergency_rebooking_rate_limit`, `emergency_rebooking_resolve_invitation`, `emergency_rebooking_submit_choice`. Configuration names · `EMERGENCY_REBOOKING_ENABLED`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 200/400/401/404 uniform unavailable, 429 rate-limited. Other status literals to inspect · `400`, `401`, `404`, `405`, `409`, `429`, `500`, `503`.
- Replay defence in the contract · per-visit idempotencyKey + receipt replay + single-use consumed status on invitation.
- Test evidence · `supabase/functions/emergency-rebooking-invite/handler.test.ts`.

### EDGE0009

**`emergency-rebooking-notify`** · `supabase/functions/emergency-rebooking-notify/index.ts`

**Gated** · `EMERGENCY_REBOOKING_ENABLED` off by default. `POST /functions/v1/emergency-rebooking-notify`. Dispatch action and closure_id → ok, unavailable or deliveryUnknown. Disabled returns 409. Inspect the outcome even on HTTP 200. Requires approval and a configured route.

- Caller · staff dashboard browser (Emergency Rebooking: send approved invitations). Authorisation · `staff-jwt` / `staff`. Service-role client declared · true.
- Evidence · `supabase/functions/emergency-rebooking-notify/handler.ts` · `createEmergencyNotifyHandler`. Call sites and references · `src/supabase/repositories/emergencyRebookingRepo.ts`.
- Direct named data dependencies · `is_staff`. Configuration names · `EMERGENCY_REBOOKING_ENABLED`, `EMERGENCY_REBOOKING_META_TEMPLATE_ID`, `EMERGENCY_REBOOKING_NOTIFICATION_ROUTE`, `SEND_INTERNAL_SECRET`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 Unauthorized, 403 when authenticated but not staff. Other status literals to inspect · `400`, `401`, `403`, `405`, `409`.
- Replay defence in the contract · emergency_rebooking_delivery claim/start/settle: each notification is sent at most once automatically; an uncertain result becomes delivery_unknown and is never resent.
- Test evidence · `supabase/functions/emergency-rebooking-notify/dispatch.test.ts`, `supabase/functions/emergency-rebooking-notify/handler.test.ts`.

### EDGE0010

**`notify-booking-cancelled`** · `supabase/functions/notify-booking-cancelled/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/notify-booking-cancelled`. Booking event and old state → channel outcome. Checks event identity, cause and recipients. Moves are suppressed. A salon cancellation may try WhatsApp before SMS and email.

- Caller · Postgres trigger via pg_net. Authorisation · `webhook-bearer` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/notify-booking-cancelled/handler.ts` · `handleBookingCancelled`. Call sites and references · `public.notify_on_booking_cancelled()`, `supabase/functions/resend-booking-notification/index.ts`.
- Direct named data dependencies · `booking_visits`, `dogs`, `notification_log`. Configuration names · `CANCELLATION_WHATSAPP_ENABLED`, `SEND_INTERNAL_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 Unauthorized, or 500 when WEBHOOK_SECRET is unset. Other status literals to inspect · `400`, `401`, `409`, `500`.
- Replay defence in the contract · none at the transport; duplicate sends are bounded by booking state.
- Test evidence · `supabase/functions/notify-booking-cancelled/__tests__/delivery.test.ts`.

### EDGE0011

**`notify-booking-confirmed`** · `supabase/functions/notify-booking-confirmed/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/notify-booking-confirmed`. Inserted booking or recovery action → confirmation or intent recovery result. A required unpaid deposit, inappropriate state or disabled contact suppresses confirmation. Manages staff moves and emergency recovery separately.

- Caller · Postgres trigger via pg_net. Authorisation · `webhook-bearer` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/notify-booking-confirmed/index.ts` · `serve`. Call sites and references · `emergency-rebooking-notification-recovery`, `public.notify_on_booking_insert()`, `staff-reschedule-notification-recovery`, `supabase/functions/resend-booking-notification/index.ts`.
- Direct named data dependencies · `bookings`, `dogs`, `notification_log`. Configuration names · `EMERGENCY_REBOOKING_ENABLED`, `EMERGENCY_REBOOKING_META_TEMPLATE_ID`, `EMERGENCY_REBOOKING_NOTIFICATION_ROUTE`, `SEND_INTERNAL_SECRET`, `STAFF_RESCHEDULE_META_TEMPLATE_ID`, `STAFF_RESCHEDULE_NOTIFICATION_ROUTE`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 Unauthorized, or 500 when WEBHOOK_SECRET is unset. Other status literals to inspect · `400`, `401`, `500`.
- Replay defence in the contract · none at the transport; duplicate sends are bounded by booking state.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0012

**`notify-booking-reminder`** · `supabase/functions/notify-booking-reminder/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/notify-booking-reminder`. Clock tick or authorised staff request → tomorrow’s grouped reminder outcomes. Skips closed dates and ineligible rows. A previous claim can suppress the batch. See the messaging guide for later receipts. With a staff booking ID, expands to qualifying rows for the same owner and date instead of using the tomorrow batch.

- Caller · cron via pg_net, and the staff dashboard's Tomorrow's reminders panel. Authorisation · `webhook-bearer-or-staff-jwt` / `service or staff`. Service-role client declared · true.
- Evidence · `supabase/functions/notify-booking-reminder/index.ts` · `serve`. Call sites and references · `daily-booking-reminder-1400-utc`, `daily-booking-reminder-1500-utc`, `daily-booking-reminder-late-1800-utc`, `daily-booking-reminder-late-1900-utc`, `src/supabase/hooks/useStaffMessaging.ts`, `supabase/functions/resend-booking-notification/index.ts`.
- Direct named data dependencies · `bookings`, `is_staff`, `notification_log`. Configuration names · `IOS_PUSH_ENABLED`, `SEND_INTERNAL_SECRET`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 Unauthorized, 403 Forbidden when authenticated but not staff. Other status literals to inspect · `401`, `403`, `404`, `422`, `500`.
- Replay defence in the contract · none at the transport; the staff path targets a single booking_id.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0013

**`notify-customer-welcome`** · `supabase/functions/notify-customer-welcome/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/notify-customer-welcome`. Approved customer reference → eligible WhatsApp, SMS or email and notification record. Duplicate claim skips. Unknown transport stops fallback. Other claim errors can still reach dispatch. Approval is a caller precondition, not a handler query. Accepts human_id or a record identity. Requires WEBHOOK_SECRET or SEND_INTERNAL_SECRET even for staff.

- Caller · staff approval through useHumanLifecycle. Authorisation · `webhook-bearer-or-staff-jwt-or-internal-secret` / `service or staff`. Service-role client declared · true.
- Evidence · `supabase/functions/notify-customer-welcome/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/humans/useHumanLifecycle.ts`.
- Direct named data dependencies · `humans`, `is_staff`, `notification_log`. Configuration names · `SEND_INTERNAL_SECRET`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 Unauthorized. Other status literals to inspect · `400`, `401`, `404`, `405`, `500`.
- Replay defence in the contract · none at the transport; idempotent pending claim in notification_log prevents duplicate welcomes.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0014

**`notify-staff`** · `supabase/functions/notify-staff/index.ts`

**Gated** · `STAFF_PUSH_ENABLED or STAFF_APNS_ENABLED` off by default. `POST /functions/v1/notify-staff`. Staff event and actor → per-device alert attempts. Excludes actor and respects preferences. Records deduplication claims and prunes invalid subscriptions or tokens.

- Caller · AFTER INSERT triggers on booking_events, whatsapp_messages, salon_todos and waitlist_entries, via pg_net. Authorisation · `webhook-bearer-or-internal-secret` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/notify-staff/handler.ts` · `createNotifyStaffHandler`. Call sites and references · `public.notify_staff_booking_event()`, `public.notify_staff_inbound_message()`, `public.notify_staff_signup_review()`, `public.notify_staff_waitlist_joined()`.
- Direct named data dependencies · `device_tokens`, `notification_log`, `staff_alert_prefs`, `staff_push_subscriptions`. Configuration names · `APNS_BUNDLE_ID`, `APNS_KEY_ID`, `APNS_PRIVATE_KEY`, `APNS_TEAM_ID`, `SEND_INTERNAL_SECRET`, `STAFF_APNS_ENABLED`, `STAFF_PUSH_ENABLED`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `VAPID_PRIVATE_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT`, `WEBHOOK_SECRET`.
- Authentication failure · 401 unauthorized. Other status literals to inspect · `400`, `401`, `500`.
- Replay defence in the contract · none at the transport.
- Test evidence · `supabase/functions/notify-staff/handler.test.ts`.

### EDGE0015

**`notify-waitlist-joined`** · `supabase/functions/notify-waitlist-joined/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/notify-waitlist-joined`. New waitlist record → salon alert email when configured. The staff push path is separate. Absence of a destination cannot prove delivery.

- Caller · Postgres trigger via pg_net. Authorisation · `webhook-bearer` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/notify-waitlist-joined/handler.ts` · `handleWaitlistJoined`. Call sites and references · `public.notify_waitlist_joined_trigger()`.
- Direct named data dependencies · `dogs`, `humans`, `notification_log`. Configuration names · `SALON_ALERT_EMAIL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 Unauthorized, or 500 when WEBHOOK_SECRET is unset. Other status literals to inspect · `400`, `401`, `500`.
- Replay defence in the contract · none at the transport.
- Test evidence · `supabase/functions/notify-waitlist-joined/__tests__/email.test.ts`.

### EDGE0016

**`postcode-lookup`** · `supabase/functions/postcode-lookup/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/postcode-lookup`. Postcode request → address candidates from Geoapify. Logs rate-limit attempts. Eight per IP and 300 globally per minute. Invalid requests, exhausted quotas or missing provider configuration prevent useful lookup. Accepts text or legacy postcode.

- Caller · customer onboarding address step, which may run before a session exists. Authorisation · `public-rate-limited` / `anonymous`. Service-role client declared · true.
- Evidence · `supabase/functions/postcode-lookup/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/useCustomerOnboardingActions.ts`.
- Direct named data dependencies · `customer_phone_lookup_rate_limit`. Configuration names · `GEOAPIFY_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 400 invalid search or legacy postcode, 429 rate-limited, 500 when GEOAPIFY_API_KEY is unset, 502 on upstream failure. Other status literals to inspect · `400`, `405`, `429`, `500`, `502`.
- Replay defence in the contract · per-IP rate limit (8/60s) plus a global cap.
- Test evidence · `supabase/functions/postcode-lookup/input.test.ts`, `supabase/functions/postcode-lookup/provider.test.ts`.

### EDGE0017

**`register-device-token`** · `supabase/functions/register-device-token/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/register-device-token`. Device registration and notification preference → user-bound device_tokens entry. Derives staff status from the session. Rejects invalid payload or identity.

- Caller · the iPhone app, after a customer or staff member has signed in. Authorisation · `authenticated-jwt` / `customer or staff`. Service-role client declared · true.
- Evidence · `supabase/functions/register-device-token/handler.ts` · `createRegisterDeviceTokenHandler`. Call sites and references · `ios/SmarterDog/SupabasePushClient.swift`.
- Direct named data dependencies · `device_tokens`, `is_staff`. Configuration names · `APNS_BUNDLE_ID`, `IOS_PUSH_ENABLED`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 unauthorized. Other status literals to inspect · `400`, `401`, `405`, `422`, `500`, `503`.
- Replay defence in the contract · upsert on the APNs token; a repeat refreshes last_seen_at and can move the token to the signed-in user.
- Test evidence · `supabase/functions/register-device-token/handler.test.ts`.

### EDGE0018

**`reminder-send`** · `supabase/functions/reminder-send/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/reminder-send`. Booking selection → manual reminder outcome with notification log and WhatsApp thread updates where applicable. Reads current recipient state and attempts eligible channels.

- Caller · staff dashboard browser, or a service-role Edge Function. Authorisation · `staff-jwt-or-internal-secret` / `staff or service`. Service-role client declared · true.
- Evidence · `supabase/functions/reminder-send/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/useStaffMessaging.ts`.
- Direct named data dependencies · `bookings`, `humans`, `is_staff`, `notification_log`, `whatsapp_conversations`, `whatsapp_messages`. Configuration names · `IOS_PUSH_ENABLED`, `SEND_INTERNAL_SECRET`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing authorization / invalid token, 403 not staff. Other status literals to inspect · `400`, `401`, `403`, `404`, `405`, `422`, `500`, `502`.
- Replay defence in the contract · none at the transport.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0019

**`reminder-sms-fallback`** · `supabase/functions/reminder-sms-fallback/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/reminder-sms-fallback`. Scheduled scan → eligible delayed text attempts. Checks earlier message ID, age, receipt, booking state, cancellation version and prior claims. Unknown outcomes are excluded.

- Caller · cron via pg_net only. Authorisation · `webhook-bearer` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/reminder-sms-fallback/handler.ts` · `handleSmsFallback`. Call sites and references · `reminder-sms-fallback-hourly`.
- Direct named data dependencies · `bookings`, `humans`, `notification_log`, `whatsapp_messages`. Configuration names · `CANCELLATION_WHATSAPP_ENABLED`, `SEND_INTERNAL_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 Unauthorized. Other status literals to inspect · `401`, `405`, `500`.
- Replay defence in the contract · none at the transport.
- Test evidence · `supabase/functions/reminder-sms-fallback/__tests__/cancelled.test.ts`, `supabase/functions/reminder-sms-fallback/__tests__/closedDay.test.ts`, `supabase/functions/reminder-sms-fallback/__tests__/delivered-despite-failed-log.test.ts`, `supabase/functions/reminder-sms-fallback/__tests__/unknownOutcome.test.ts`.

### EDGE0020

**`resend-booking-notification`** · `supabase/functions/resend-booking-notification/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/resend-booking-notification`. Booking ID, confirmed/reminder/cancelled type and cancellation event ID when required → server-side reload and dispatch. Invalid target returns 400, missing booking 404, unverifiable cancellation 409.

- Caller · staff dashboard browser. Authorisation · `staff-jwt` / `staff`. Service-role client declared · true.
- Evidence · `supabase/functions/resend-booking-notification/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/useStaffMessaging.ts`.
- Direct named data dependencies · `bookings`, `is_staff`. Configuration names · `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 Unauthorized, 403 when authenticated but not staff. Other status literals to inspect · `400`, `401`, `403`, `404`, `409`, `500`, `502`.
- Replay defence in the contract · none — resending is the explicit purpose of the endpoint.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0021

**`slack-alerts`** · `supabase/functions/slack-alerts/index.ts`

**Gated** · `SLACK_ALERTS_ENABLED` off by default. `POST /functions/v1/slack-alerts`. Event, sweep, summary or health check → deduplicated alert record and eligible Slack post. Dry run records decisions separately. A missing webhook prevents that destination.

- Caller · booking events, sweep, summary, pipeline health and ai_credit from reportAiCreditExhausted. Authorisation · `webhook-bearer` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/slack-alerts/index.ts` · `serve`. Call sites and references · `public.notify_slack_booking_event()`, `slack-alerts-pipeline-health-0600-utc`, `slack-alerts-pipeline-health-0700-utc`, `slack-alerts-summary-0715-utc`, `slack-alerts-summary-0815-utc`, `slack-alerts-sweep`.
- Direct named data dependencies · `bookings`, `day_settings`, `dogs`, `pipeline_health_counts`, `slack_alerts`, `whatsapp_conversations`. Configuration names · `SLACK_ALERTS_DRY_RUN`, `SLACK_ALERTS_ENABLED`, `SLACK_OPS_WEBHOOK`, `SLACK_SALON_TODAY_WEBHOOK`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 unauthorized. Other status literals to inspect · `400`, `401`.
- Replay defence in the contract · none at the transport; a replayed call re-derives the same alert_key and is refused by the unique claim on slack_alerts.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0022

**`sms-send`** · `supabase/functions/sms-send/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/sms-send`. Recipient and message or collection payload → Twilio acknowledgement and SID when available. Rechecks number STOP. Explicit refusal differs from timeout. Collection uses its own claim.

- Caller · staff dashboard browser, or a service-role Edge Function such as reminder-sms-fallback. Authorisation · `staff-jwt-or-internal-secret` / `staff or service`. Service-role client declared · true.
- Evidence · `supabase/functions/sms-send/handler.ts` · `handleSendRequest`. Call sites and references · `ios/SmarterDog/SupabaseStaffDayClient.swift`, `src/supabase/hooks/inbox/useOutboundSender.ts`, `src/supabase/hooks/useStaffMessaging.ts`, `supabase/functions/_shared/sendIdentity.ts`, `supabase/functions/broadcast-message/index.ts`, `supabase/functions/emergency-rebooking-notify/dispatch.ts`.
- Direct named data dependencies · `is_staff`, `staff_reschedule_delivery`, `whatsapp_conversations`, `whatsapp_messages`. Configuration names · `SEND_INTERNAL_SECRET`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing authorization / invalid token, 403 not staff. Other status literals to inspect · `400`, `401`, `403`, `405`, `409`, `500`, `502`, `503`.
- Replay defence in the contract · none at the transport.
- Test evidence · `supabase/functions/sms-send/__tests__/notConfigured.test.ts`, `supabase/functions/sms-send/__tests__/sendOutcomes.test.ts`, `supabase/functions/sms-send/collectionFallback.test.ts`.

### EDGE0023

**`square-deposit-charge`** · `supabase/functions/square-deposit-charge/index.ts`

**Gated** · `IOS_DEPOSITS_ENABLED` off by default. `POST /functions/v1/square-deposit-charge`. Booking and payment token → locked preparation, Square request and settlement. Reuses an active key. Unclear result stays pending. A late or mismatched settlement can require a refund.

- Caller · the iPhone app, after the customer has signed in. Authorisation · `customer-jwt` / `customer`. Service-role client declared · true.
- Evidence · `supabase/functions/square-deposit-charge/handler.ts` · `createSquareDepositChargeHandler`. Call sites and references · `ios/SmarterDog/SupabaseDepositClient.swift`.
- Direct named data dependencies · `bookings`, `prepare_square_deposit_charge`, `settle_square_deposit_charge`. Configuration names · `IOS_DEPOSITS_ENABLED`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing or invalid token, 403 when the feature flag is off or the Origin is not allowed, 404 when the booking is not theirs. Other status literals to inspect · `400`, `401`, `403`, `404`, `405`, `409`, `500`, `502`, `503`.
- Replay defence in the contract · one pending or completed payment per booking, and the Square idempotency key is stored before the charge is sent.
- Test evidence · `supabase/functions/square-deposit-charge/handler.test.ts`.

### EDGE0024

**`square-deposit-refund`** · `supabase/functions/square-deposit-refund/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/square-deposit-refund`. Payment reference → locked refund claim, Square call and settlement. Unresolved outcomes remain for review. A definitive partial or rejected refund can restore refund_due.

- Caller · Postgres trigger via pg_net when a deposit becomes refund_due. Authorisation · `webhook-bearer` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/square-deposit-refund/handler.ts` · `createSquareDepositRefundHandler`. Call sites and references · `public.dispatch_square_deposit_refund()`.
- Direct named data dependencies · `begin_square_deposit_refund`, `settle_square_deposit_refund`. Configuration names · `IOS_DEPOSITS_ENABLED`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 unauthorized, or 500 when WEBHOOK_SECRET is unset. Other status literals to inspect · `400`, `401`, `405`, `500`.
- Replay defence in the contract · the refund idempotency key is stored on the row and Square will not refund the same key twice.
- Test evidence · `supabase/functions/square-deposit-refund/handler.test.ts`.

### EDGE0025

**`square-deposit-staff`** · `supabase/functions/square-deposit-staff/index.ts`

**Unknown** · authorised handler exists. No literal client call found. Confirm operator use separately. `POST /functions/v1/square-deposit-staff`. Waive or refund with booking or payment reference and reason → staff decision. Waiver requires the deposit switch, refund remains possible when off. Pending money blocks waiver.

- Caller · staff, from the iPhone app or a later staff screen. Authorisation · `staff-jwt` / `staff`. Service-role client declared · true.
- Evidence · `supabase/functions/square-deposit-staff/handler.ts` · `createSquareDepositStaffHandler`. Call sites and references · no literal caller matched beyond the declared calling contract.
- Direct named data dependencies · `begin_square_deposit_refund`, `is_staff`, `settle_square_deposit_refund`, `staff_refund_booking_deposit`, `staff_waive_booking_deposit`. Configuration names · `IOS_DEPOSITS_ENABLED`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing or invalid token, 403 not staff or origin not allowed. Other status literals to inspect · `400`, `401`, `403`, `404`, `405`, `409`, `500`.
- Replay defence in the contract · staff_refund_booking_deposit returns the existing row and the same Square idempotency key when the refund was already requested.
- Test evidence · `supabase/functions/square-deposit-staff/handler.test.ts`.

### EDGE0026

**`square-deposit-webhook`** · `supabase/functions/square-deposit-webhook/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/square-deposit-webhook`. Signed Square event → matched payment or refund reconciliation. Invalid signature or mismatched reference cannot authorise a booking update. Repeated events meet locked settlement logic.

- Caller · Square payment, refund and Terminal checkout webhooks. Authorisation · `square-signature` / `external`. Service-role client declared · true.
- Evidence · `supabase/functions/square-deposit-webhook/handler.ts` · `createSquareDepositWebhookHandler`. Call sites and references · `.github/workflows/staging-square-terminal.yml`.
- Direct named data dependencies · `deposit_payment_for_square_event`, `record_square_terminal_checkout`, `settle_square_deposit_charge`, `settle_square_deposit_refund`. Configuration names · `IOS_DEPOSITS_ENABLED`, `SQUARE_TERMINAL_ENABLED`, `SQUARE_WEBHOOK_NOTIFICATION_URL`, `SQUARE_WEBHOOK_SIGNATURE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 403 invalid signature; 500 when the signature key or notification URL is unset. Other status literals to inspect · `400`, `403`, `405`, `500`, `503`.
- Replay defence in the contract · settle functions are idempotent once a payment has left pending, and a refund that is already refunded is left as it is.
- Test evidence · `supabase/functions/square-deposit-webhook/handler.test.ts`.

### EDGE0027

**`square-terminal`** · `supabase/functions/square-terminal/index.ts`

**Gated** · `SQUARE_TERMINAL_ENABLED for start only` off by default. `POST /functions/v1/square-terminal`. Config, open, find, start, status, cancel or checked request → checkout state or staff check. New charge requires the switch and paired target. A time-out retains a hold. Verified completion records actual money.

- Caller · staff, from the check-out (Card) on the iPhone Today screen and the website's /staff/today. Authorisation · `staff-jwt` / `staff`. Service-role client declared · true.
- Evidence · `supabase/functions/square-terminal/handler.ts` · `createSquareTerminalHandler`. Call sites and references · `.github/workflows/staging-square-terminal.yml`, `ios/SmarterDog/SupabaseStaffDayClient.swift`, `src/supabase/hooks/useSquareTerminal.ts`.
- Direct named data dependencies · `begin_square_terminal_checkout`, `confirm_square_terminal_checked`, `is_staff`, `record_square_terminal_checkout`, `square_terminal_checkouts`. Configuration names · `SQUARE_TERMINAL_ENABLED`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing or invalid token, 403 not staff, origin not allowed, or start while SQUARE_TERMINAL_ENABLED is not true. Other status literals to inspect · `400`, `401`, `403`, `404`, `405`, `409`, `500`, `502`, `503`.
- Replay defence in the contract · one open attempt per booking (unique partial index), the attempt id is the Square idempotency key, and the booking is settled once (applied_at) and never over an existing Paid in Full.
- Test evidence · `supabase/functions/square-terminal/handler.test.ts`.

### EDGE0028

**`staff-invite`** · `supabase/functions/staff-invite/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/staff-invite`. Email, display name and role → Auth user, staff profile and invitation. Owner only. Duplicate returns conflict. If creating the profile or invitation fails, attempts compensating deletion.

- Caller · staff dashboard browser (Settings, Team, owners only). Authorisation · `staff-jwt` / `owner`. Service-role client declared · true.
- Evidence · `supabase/functions/staff-invite/handler.ts` · `createStaffInviteHandler`. Call sites and references · `src/supabase/hooks/useStaffTeam.ts`.
- Direct named data dependencies · `is_staff`, `staff_profiles`. Configuration names · `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 Unauthorized (missing or invalid token), 403 Forbidden (not staff, not an owner, or origin not allowed). Other status literals to inspect · `400`, `401`, `403`, `405`, `409`, `500`, `502`.
- Replay defence in the contract · none — a repeat is refused (409) because the admin createUser call rejects any email that already has an account, confirmed or not, and the owner sees the failure.
- Test evidence · `supabase/functions/staff-invite/handler.test.ts`.

### EDGE0029

**`twilio-status`** · `supabase/functions/twilio-status/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/twilio-status`. Signed delivery callback and SID → matched SMS status, STOP evidence or failure task where applicable. A receipt is separate from the initial provider response.

- Caller · Twilio delivery-status callbacks for texts. Authorisation · `twilio-signature` / `external`. Service-role client declared · true.
- Evidence · `supabase/functions/twilio-status/handler.ts` · `handleTwilioStatus`. Call sites and references · `supabase/functions/_shared/twilio.ts`.
- Direct named data dependencies · none matched locally. Configuration names · `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `TWILIO_AUTH_TOKEN`, `TWILIO_STATUS_CALLBACK_URL`.
- Authentication failure · 403 invalid signature (nothing is written); 500 not configured when TWILIO_AUTH_TOKEN or TWILIO_STATUS_CALLBACK_URL is unset. Other status literals to inspect · `400`, `403`, `405`, `500`.
- Replay defence in the contract · none at the transport; a status never moves backwards and a repeated one changes nothing, so a replay is harmless.
- Test evidence · `supabase/functions/twilio-status/__tests__/handler.test.ts`.

### EDGE0030

**`waitlist-offers`** · `supabase/functions/waitlist-offers/index.ts`

**Gated** · `WAITLIST_OFFERS_ENABLED` off by default. `POST /functions/v1/waitlist-offers`. Scheduled pass → first eligible hold, stored allocation and one channel attempt. Refusal or missing configuration expires the offer. Unknown outcomes retain the time limit. At most one successful claim per target date in a pass.

- Caller · Postgres cron via pg_net. Authorisation · `webhook-bearer` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/waitlist-offers/index.ts` · `serve`. Call sites and references · `scripts/customer-e2e/prepare.mjs`, `waitlist-offers`.
- Direct named data dependencies · `bookings`, `day_settings`, `dogs`, `humans`, `offer_waitlist_entry`, `salon_config`, `waitlist_entries`. Configuration names · `CUSTOMER_PORTAL_URL`, `META_ACCESS_TOKEN`, `META_PHONE_NUMBER_ID`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WAITLIST_OFFERS_ENABLED`, `WAITLIST_WHATSAPP_TEMPLATE`, `WEBHOOK_SECRET`.
- Authentication failure · 401 Unauthorized. Other status literals to inspect · `401`, `503`.
- Replay defence in the contract · Single database claim before any notification attempt.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0031

**`whatsapp-admin`** · `supabase/functions/whatsapp-admin/index.ts`

**Unknown** · authorised handler exists. No literal client call found. Confirm operator use separately. `POST /functions/v1/whatsapp-admin`. Subscription, phone status or template action → Meta result. Creation and synchronisation can update template IDs and approval state. Verify remote state before retrying a mutation.

- Caller · trusted operator scripts only. Authorisation · `internal-secret` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/whatsapp-admin/index.ts` · `serve`. Call sites and references · no literal caller matched beyond the declared calling contract.
- Direct named data dependencies · `whatsapp_templates`. Configuration names · `META_ACCESS_TOKEN`, `META_PHONE_NUMBER_ID`, `META_WABA_ID`, `SEND_INTERNAL_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 Unauthorized. Other status literals to inspect · `400`, `401`, `404`, `405`, `500`, `502`.
- Replay defence in the contract · none at the transport.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0032

**`whatsapp-agent`** · `supabase/functions/whatsapp-agent/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/whatsapp-agent`. Pending event or suggestion request → inbound records, routing, actions, draft or reply. Duplicate Meta messages are checked. STOP and deterministic decisions precede the model. Suggestion mode must not send.

- Caller · fire_whatsapp_agent using app_settings and whatsapp-generate-reply suggestion mode. Authorisation · `agent-secret` / `service`. Service-role client declared · true.
- Evidence · `supabase/functions/whatsapp-agent/handler.ts` · `handleAgentRequest`. Call sites and references · `supabase/functions/whatsapp-generate-reply/index.ts`.
- Direct named data dependencies · `apply_whatsapp_stop`, `booking_policy_settings`, `bookings`, `compare_and_set_whatsapp_agent_state`, `day_settings`, `dogs`, `emergency_rebooking_delivery`, `get_large_dog_day_availability`, `get_seats_used`, `get_small_medium_availability`, `has_large_dog`, `humans`, `mark_reminder_confirmed`, `notification_log`, `staff_reschedule_delivery`, `whatsapp_ai_action_audit`, `whatsapp_booking_actions`, `whatsapp_conversations`, `whatsapp_drafts`, `whatsapp_events`, `whatsapp_manage_sessions`, `whatsapp_messages`. Configuration names · `AGENT_CALLBACK_SECRET`, `AI_ASSISTANT_ENABLED`, `AI_AUTONOMOUS_BOOKING_ENABLED`, `AI_AUTO_SEND_LOW_RISK`, `AI_BOOKING_DAILY_CAP`, `AI_KNOWN_CUSTOMER_REVIEW_DRAFTS`, `ANTHROPIC_API_KEY`, `APPLY_CONFIRM_INTERNAL_SECRET`, `CLAUDE_MODEL`, `CUSTOMER_PORTAL_URL`, `EMERGENCY_REBOOKING_ENABLED`, `META_ACCESS_TOKEN`, `SEND_INTERNAL_SECRET`, `STAFF_RESCHEDULE_NOTIFICATION_ROUTE`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WHATSAPP_BOOKING_FLOW_ID`, `WHATSAPP_BOOK_ENTRY_ENABLED`, `WHATSAPP_MANAGE_BOOKING_ENABLED`, `WHATSAPP_SEND_URL`.
- Authentication failure · 401 unauthorized. Other status literals to inspect · `400`, `401`, `404`, `405`.
- Replay defence in the contract · no transport replay guard. AI_ASSISTANT_ENABLED gates the model only.
- Test evidence · `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/functions/whatsapp-agent/__tests__/corrections.test.ts`, `supabase/functions/whatsapp-agent/__tests__/dispatch.test.ts`, `supabase/functions/whatsapp-agent/__tests__/humanNeeded.test.ts`, `supabase/functions/whatsapp-agent/__tests__/manageDeadEnds.test.ts`.

### EDGE0033

**`whatsapp-flow-endpoint`** · `supabase/functions/whatsapp-flow-endpoint/index.ts`

**Reachable** for an authorised request. `GET or POST /functions/v1/whatsapp-flow-endpoint`. Health query or encrypted ping, INIT, BACK or exchange → next encrypted screen, refusal or booking receipt. Signature check depends on META_APP_SECRET being present. Decryption failure returns 421. Session validity is a separate check.

- Caller · Meta WhatsApp Flows runtime. Authorisation · `meta-signature` / `external`. Service-role client declared · true.
- Evidence · `supabase/functions/whatsapp-flow-endpoint/index.ts` · `serve`. Call sites and references · no literal caller matched beyond the declared calling contract.
- Direct named data dependencies · `humans`, `log_booking_denial`. Configuration names · `FLOW_PASSPHRASE`, `FLOW_PRIVATE_KEY`, `FLOW_PRIVATE_KEY_B64`, `META_APP_SECRET`.
- Authentication failure · 401 missing signature / invalid signature, 400 bad request. Other status literals to inspect · `400`, `401`, `405`, `421`.
- Replay defence in the contract · encrypted envelope and flow session. HMAC verification conditional on META_APP_SECRET.
- Test evidence · `supabase/functions/whatsapp-flow-endpoint/clientError.test.ts`, `supabase/functions/whatsapp-flow-endpoint/db.test.ts`, `supabase/functions/whatsapp-flow-endpoint/index.test.ts`.

### EDGE0034

**`whatsapp-generate-reply`** · `supabase/functions/whatsapp-generate-reply/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/whatsapp-generate-reply`. Staff conversation request → suggest_only agent text for the composer. Does not create a durable sent message. Model failure leaves manual composition available.

- Caller · staff inbox Generate reply button. Authorisation · `staff-jwt` / `staff`. Service-role client declared · true.
- Evidence · `supabase/functions/whatsapp-generate-reply/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/useWhatsAppInbox.ts`.
- Direct named data dependencies · `is_staff`, `whatsapp_conversations`, `whatsapp_messages`. Configuration names · `AGENT_CALLBACK_SECRET`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing authorization / invalid token, 403 not staff. Other status literals to inspect · `400`, `401`, `403`, `404`, `405`, `422`, `500`, `502`.
- Replay defence in the contract · no automatic send or new draft. Agent conversation metadata can be upserted.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0035

**`whatsapp-media`** · `supabase/functions/whatsapp-media/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/whatsapp-media`. Message ID and optional service force flag → retrieve media, store privately and update message metadata. Existing media can be reused. A failed download need not discard inbound text.

- Caller · staff Inbox. Initial ingestion can call fetchAndStoreInboundMedia directly. Authorisation · `webhook-bearer-or-staff-jwt-or-internal-secret` / `service or staff`. Service-role client declared · true.
- Evidence · `supabase/functions/whatsapp-media/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/useInboundMediaLoader.ts`, `src/supabase/hooks/useSignedMediaUrl.ts`, `supabase/functions/_shared/whatsappMedia.ts`.
- Direct named data dependencies · `is_staff`, `whatsapp_messages`. Configuration names · `META_ACCESS_TOKEN`, `SEND_INTERNAL_SECRET`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `WEBHOOK_SECRET`.
- Authentication failure · 401 unauthorized. Other status literals to inspect · `400`, `401`, `404`, `405`, `413`, `500`, `502`.
- Replay defence in the contract · none at the transport; an already-stored file is returned, not re-fetched, and only service callers may force a re-fetch.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0036

**`whatsapp-register`** · `supabase/functions/whatsapp-register/index.ts`

**Unknown** · authorised handler exists. No literal client call found. Confirm operator use separately. `POST /functions/v1/whatsapp-register`. Registration input → Meta registration status and response. Invalid request fails before registration. Inspect provider state before repeating setup.

- Caller · trusted operator scripts only. Authorisation · `internal-secret` / `service`. Service-role client declared · false.
- Evidence · `supabase/functions/whatsapp-register/index.ts` · `serve`. Call sites and references · no literal caller matched beyond the declared calling contract.
- Direct named data dependencies · none matched locally. Configuration names · `META_ACCESS_TOKEN`, `META_PHONE_NUMBER_ID`, `SEND_INTERNAL_SECRET`.
- Authentication failure · 401 Unauthorized. Other status literals to inspect · `400`, `401`, `405`, `500`.
- Replay defence in the contract · none at the transport.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0037

**`whatsapp-send`** · `supabase/functions/whatsapp-send/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/whatsapp-send`. Manual text, draft, template, collection or reschedule request → Meta acceptance, refusal or unknown. Applies the appropriate window, STOP check, claim and message updates. A pending draft is restored only on definite refusal.

- Caller · staff composer or internal channel adapter. Authorisation · `staff-jwt-or-internal-secret` / `staff or service`. Service-role client declared · true.
- Evidence · `supabase/functions/whatsapp-send/handler.ts` · `handleSendRequest`. Call sites and references · `ios/SmarterDog/SupabaseStaffDayClient.swift`, `src/supabase/hooks/inbox/helpers.ts`, `src/supabase/hooks/useStaffMessaging.ts`, `src/supabase/staffRescheduleNotification.ts`, `supabase/functions/_shared/sendIdentity.ts`, `supabase/functions/broadcast-message/index.ts`.
- Direct named data dependencies · `ai_whatsapp_settings`, `humans`, `is_staff`, `staff_reschedule_delivery`, `whatsapp_booking_actions`, `whatsapp_conversations`, `whatsapp_drafts`, `whatsapp_flow_sessions`, `whatsapp_messages`. Configuration names · `META_ACCESS_TOKEN`, `META_PHONE_NUMBER_ID`, `SEND_INTERNAL_SECRET`, `STAFF_RESCHEDULE_META_TEMPLATE_ID`, `STAFF_RESCHEDULE_NOTIFICATION_ROUTE`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing authorization / invalid token, 403 not staff. Other status literals to inspect · `400`, `401`, `403`, `404`, `405`, `409`, `422`, `500`, `502`, `503`.
- Replay defence in the contract · none at the transport.
- Test evidence · `supabase/functions/whatsapp-send/__tests__/confirmationCompletes.test.ts`, `supabase/functions/whatsapp-send/__tests__/optOut.test.ts`, `supabase/functions/whatsapp-send/__tests__/sendOutcomes.test.ts`, `supabase/functions/whatsapp-send/__tests__/staffReply.test.ts`, `supabase/functions/whatsapp-send/staffReschedule.test.ts`.

### EDGE0038

**`whatsapp-update-notes`** · `supabase/functions/whatsapp-update-notes/index.ts`

**Reachable** for an authorised request. `POST /functions/v1/whatsapp-update-notes`. Conversation ID → extract from up to 25 messages, append customer and matched dog notes. Requires linked records and AI configuration. Inspect partial writes before repeating.

- Caller · staff inbox browser. Authorisation · `staff-jwt` / `staff`. Service-role client declared · true.
- Evidence · `supabase/functions/whatsapp-update-notes/index.ts` · `serve`. Call sites and references · `src/supabase/hooks/useWhatsAppInbox.ts`.
- Direct named data dependencies · `dogs`, `humans`, `is_staff`, `whatsapp_conversations`, `whatsapp_messages`. Configuration names · `ANTHROPIC_API_KEY`, `CLAUDE_MODEL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 401 missing authorization / invalid token, 403 not staff. Other status literals to inspect · `400`, `401`, `403`, `404`, `405`, `500`.
- Replay defence in the contract · none — last write wins on a notes field.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.

### EDGE0039

**`whatsapp-webhook`** · `supabase/functions/whatsapp-webhook/index.ts`

**Reachable** for an authorised request. `GET or POST /functions/v1/whatsapp-webhook`. GET challenge or POST signed event → verification answer or persisted whatsapp_events record. Invalid signature is recorded failed with HTTP 200. Persistence failure returns 500. Template callbacks update approval state.

- Caller · Meta WhatsApp Cloud API. Authorisation · `meta-signature` / `external`. Service-role client declared · true.
- Evidence · `supabase/functions/whatsapp-webhook/index.ts` · `serve`. Call sites and references · no literal caller matched beyond the declared calling contract.
- Direct named data dependencies · `whatsapp_events`, `whatsapp_templates`. Configuration names · `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.
- Authentication failure · 403 forbidden on a failed hub.verify_token handshake; 200 with the event stored as signature_valid=false and processing_status='failed' on a bad POST signature. Other status literals to inspect · `403`, `405`, `413`, `500`.
- Replay defence in the contract · HMAC over the raw body; inbound events are deduplicated downstream by meta_message_id.
- Test evidence · shared checks only · `supabase/functions/_shared/authContracts.test.ts`.
