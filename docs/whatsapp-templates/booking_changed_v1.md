# booking_changed_v1

**Status as of 13 December 2026:** The historically verified wording matches the
reschedule sender. Current approval, category and the exact Meta template ID
remain unverified.

The [20 May 2026 Meta comparison](https://github.com/leamonline/Smarter-dog-bookings/commit/76ad615570d82d7b6857c6dc1a62f1721ca35b8b)
recorded approval, language code `en` and the following positional body:

```text
Hi {{1}}, a quick update on {{2}}'s booking: {{3}}. If this isn't right or you have any questions, just reply here.
```

The parameter order is the customer's first name, the affected dog or dogs,
then the change description. The [reschedule sender](../../supabase/functions/whatsapp-send/staffReschedule.ts)
requires the configured Meta ID, exact name, `en`, `UTILITY`, approved status
and this single body component before submitting a WhatsApp message.

On 11 December 2026, Meta Developer Tools confirmed that the Smarter Dog
Bookings app has WhatsApp Business Messaging configured. A scoped read of
`public.whatsapp_templates` on the Smarter Dog Grooming production project
returned no `booking_changed_v1` row. That mirror had one record in total,
last updated on 30 June 2026. Absence in the mirror does not establish Meta's
approval state. Template listing is provided by the separate
[WhatsApp Business Tools connector](https://developers.facebook.com/documentation/mcp/whatsapp-business-tools-mcp).

On 13 December 2026, a lookup by exact name returned no rows in either the
staging or production mirror. Current approval still requires direct verification.

Before enabling WhatsApp for #604, obtain the exact template ID, language,
category, current status and complete component list from WhatsApp Manager or
the WhatsApp Business API. Compare it with the sender and record the evidence.
The feature remains disabled in production.
