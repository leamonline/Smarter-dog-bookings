# Staff dashboard

**Reachable** through `/stafflogin` and `/staff`. Staff need a profile for a connected session. Owners have additional settings. The offline sample is not evidence of backend permissions.

1. `src/App.jsx` loads `AuthedApp` after the staff gate. The initial landing rule can send a fresh entry to Today. The calendar is the staff root after navigation. `src/components/layout/StaffRoutes.jsx` mounts views. `src/components/layout/StaffModals.jsx` supplies shared booking, directory, photo, date, deletion and task actions.
2. Today presents the date, appointment stack, household actions, waitlist and end-of-day work. The week supports navigation, dated slot exceptions, closures and booking. Needs Attention is a read-only backlog that opens editable detail. `src/hooks/useBookingDeepLink.ts` resolves booking, date and optional reschedule parameters. A stale or unloaded target needs a refresh. Follow [the salon day](../workflows/salon-day.md) and [availability](../workflows/availability.md).
3. Inbox combines conversation selection, thread media, composer, drafts, booking actions, human linkage and opt-out controls. `/staff/whatsapp` redirects to Inbox. App messages require the overlay flag. A failed overlay can leave only WhatsApp. See [messaging](../workflows/messaging.md).
4. Humans and Dogs retain the directory behind profile URLs. Search, signup approval, archive, restore, merge, trusted contacts, dog care, photos and financial history have different write paths. [Staff and record controls](../workflows/records.md).
5. Reports opens Cash-up. Insights components under `src/components/views/reports/` cover service value and mix, source, outcomes, trends, demand, customers, retention, booking health, slot fill, funnel, prevented capacity and collection methods. `src/hooks/useReportsData.ts` and `src/engine/reportsAnalytics.ts` combine booking snapshots and event evidence. Missing measurement pages or a failed data read weaken the totals. Weekly expected value differs from collected money. [Money](../workflows/money.md).
6. `src/components/views/SettingsView.jsx` resolves section slugs and guards unsaved changes. Missing or invalid sections fall back to Business. A non-owner Team link redirects to the settings root. The route passes `canEdit` for owner or offline mode. Account and Calendar have independent controls. Team is owner-only. The global AI panel does not receive canEdit. Any staff member can change that setting through [`set_ai_whatsapp_enabled`](../functions/database-5.md#rpc0238), even if the general settings warning suggests otherwise. Online write authority belongs to the database or handler. Read-only sections do not configure enforcement.
7. `src/hooks/useStaffPush.ts` requests permission in a supported standalone context with the VAPID public binding and a user gesture. `public/push-sw.js` handles background notification interaction. Staff events require the separate server switches. Refresh expired subscriptions before attributing a missed alert to booking failure.

[Screen and modal register](web-components.md) · [Route table](routing.md) · [Settings tests and source](../../../src/components/views/settings/). Each section below gives the backing control and its boundary. Tests · `src/appShell.test.ts`, `src/components/views/SettingsView.component.test.jsx`, `src/routing/todayLanding.test.ts`, `src/engine/reportsAnalytics.test.ts`.

### SETTING0001

**`account`** · `src/components/views/SettingsView.jsx`

`/staff/settings/account` · AccountSettings · own login and contact details, device notification choices. Unsaved changes can intercept tab navigation. `src/components/views/settings/AccountSettings.jsx`. Tests · `src/components/views/settings/AccountSettings.component.test.jsx`.

### SETTING0002

**`ai-messaging`** · `src/components/views/SettingsView.jsx`

`/staff/settings/ai-messaging` · AiWhatsAppSettings · automatic WhatsApp permission for the salon. The database accepts any staff role. Per-person and agent gates still apply. Manual staff replies remain separate. `src/components/views/settings/AiWhatsAppSettings.jsx`. Tests · `src/components/views/settings/AiWhatsAppSettings.component.test.jsx`.

### SETTING0003

**`booking-rules`** · `src/components/views/SettingsView.jsx`

`/staff/settings/booking-rules` · BookingRulesSettings · calendar pickup offset, legacy deposit window, upcoming policy, transfer instructions and terms. Distinguish config patches from typed policy updates. `src/components/views/settings/BookingRulesSettings.jsx`. Tests · `src/components/views/settings/BusinessSettings.component.test.jsx`.

### SETTING0004

**`business`** · `src/components/views/SettingsView.jsx`

`/staff/settings/business` · BusinessSettings · public salon details. Changes use the salon configuration save path. Public clients can cache or fall back to static facts. `src/components/views/settings/BusinessSettings.jsx`. Tests · `src/components/views/settings/BusinessSettings.component.test.jsx`.

### SETTING0005

**`calendar`** · `src/components/views/SettingsView.jsx`

`/staff/settings/calendar` · CalendarSettings · get or rotate the feed token and copy the subscription. Anyone with a usable token can read its scoped feed. `src/components/views/settings/CalendarSettings.jsx`. Tests · `src/components/views/settings/CalendarSettings.component.test.jsx`.

### SETTING0006

**`capacity`** · `src/components/views/SettingsView.jsx`

`/staff/settings/capacity` · CapacitySettings · explains the seat pattern and large-dog rules. The database checks the actual booking. `src/components/views/settings/CapacitySettings.jsx`. Tests · `src/components/views/settings/CapacitySettings.component.test.jsx`.

### SETTING0007

**`customer-portal`** · `src/components/views/SettingsView.jsx`

`/staff/settings/customer-portal` · CustomerPortalSettings · history, repeat, cancellation and rescheduling controls. Wait for the confirmed policy. A displayed toggle does not prove a caller obeys it. `src/components/views/settings/CustomerPortalSettings.jsx`. Tests · `src/components/views/settings/BusinessSettings.component.test.jsx`.

### SETTING0008

**`holidays`** · `src/components/views/SettingsView.jsx`

`/staff/settings/holidays` · HolidaySettings · schedule a notice and operational closures with save_salon_holiday. A revision conflict requires refresh. Disabling a notice leaves dates closed. `src/components/views/settings/HolidaySettings.tsx`. Tests · `src/components/views/settings/HolidaySettings.component.test.tsx`.

### SETTING0009

**`hours`** · `src/components/views/SettingsView.jsx`

`/staff/settings/hours` · HoursSettings · weekly hours and labelled closures in configuration. Confirm dated capacity separately in day_settings. `src/components/views/settings/HoursSettings.jsx`. Tests · `src/components/views/settings/HoursSettings.component.test.jsx`.

### SETTING0010

**`notifications`** · `src/components/views/SettingsView.jsx`

`/staff/settings/notifications` · NotificationSettings · read-only dispatch explanations. Channel eligibility lives in notification handlers and recipient records. `src/components/views/settings/NotificationSettings.jsx`. Tests · no direct test reference located.

### SETTING0011

**`pricing`** · `src/components/views/SettingsView.jsx`

`/staff/settings/pricing` · PricingSettings · read-only service and add-on guide. Controls are disabled. Saved price exceptions are a separate workflow. `src/components/views/settings/PricingSettings.jsx`. Tests · `src/components/views/settings/PricingSettings.component.test.jsx`.

### SETTING0012

**`team`** · `src/components/views/SettingsView.jsx`

`/staff/settings/team` · TeamSettings · owner-only tab after Account. useStaffTeam reloads profiles and invokes staff-invite with a verified session. Sample mode cannot invite. `src/components/views/settings/TeamSettings.jsx`. Tests · `src/components/views/settings/TeamSettings.component.test.jsx`.
