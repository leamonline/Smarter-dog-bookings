# Mounts, redirects and rewrites

Read redirects before rewrites in `vercel.json`. `src/routing/entrypoints.ts` selects a basename with segment boundaries and maps old customer and staff URLs. The browser router then chooses the view. A host rule matters even where the same path appears twice. Tests · `src/routing/entrypoints.test.ts`, `src/test/vercelRouting.test.ts`.

### ROUTING0001

**`redirects 1 /`** · `vercel.json`

Permanent redirect → `https://smarterdog.co.uk/` · host `www.smarterdog.co.uk`.

### ROUTING0002

**`redirects 10 /f-a-qs/`** · `vercel.json`

Permanent redirect → `/faq`.

### ROUTING0003

**`redirects 11 /raw-food`** · `vercel.json`

Permanent redirect → `/`.

### ROUTING0004

**`redirects 12 /raw-food/`** · `vercel.json`

Permanent redirect → `/`.

### ROUTING0005

**`redirects 13 /services/`** · `vercel.json`

Permanent redirect → `/services`.

### ROUTING0006

**`redirects 14 /approach/`** · `vercel.json`

Permanent redirect → `/approach`.

### ROUTING0007

**`redirects 15 /faq/`** · `vercel.json`

Permanent redirect → `/faq`.

### ROUTING0008

**`redirects 16 /houndsly/`** · `vercel.json`

Permanent redirect → `/houndsly`.

### ROUTING0009

**`redirects 17 /privacy-policy`** · `vercel.json`

Permanent redirect → `/privacy`.

### ROUTING0010

**`redirects 18 /privacy-policy/`** · `vercel.json`

Permanent redirect → `/privacy`.

### ROUTING0011

**`redirects 19 /privacy/`** · `vercel.json`

Permanent redirect → `/privacy`.

### ROUTING0012

**`redirects 2 /:path*`** · `vercel.json`

Permanent redirect → `https://smarterdog.co.uk/:path*` · host `www.smarterdog.co.uk`.

### ROUTING0013

**`redirects 20 /terms/`** · `vercel.json`

Permanent redirect → `/terms`.

### ROUTING0014

**`redirects 21 /support/`** · `vercel.json`

Permanent redirect → `/support`.

### ROUTING0015

**`redirects 22 /matted-coat-policy/`** · `vercel.json`

Permanent redirect → `/matted-coat-policy`.

### ROUTING0016

**`redirects 23 /community/`** · `vercel.json`

Permanent redirect → `/community`.

### ROUTING0017

**`redirects 24 /nervous-anxious-dog-grooming/`** · `vercel.json`

Permanent redirect → `/nervous-anxious-dog-grooming`.

### ROUTING0018

**`redirects 25 /senior-blind-deaf-dog-grooming/`** · `vercel.json`

Permanent redirect → `/senior-blind-deaf-dog-grooming`.

### ROUTING0019

**`redirects 26 /doodle-grooming-matted-coats/`** · `vercel.json`

Permanent redirect → `/doodle-grooming-matted-coats`.

### ROUTING0020

**`redirects 27 /dog-de-shedding-ashton-under-lyne/`** · `vercel.json`

Permanent redirect → `/dog-de-shedding-ashton-under-lyne`.

### ROUTING0021

**`redirects 28 /sensitive-skin-dog-grooming-natural-shampoo/`** · `vercel.json`

Permanent redirect → `/sensitive-skin-dog-grooming-natural-shampoo`.

### ROUTING0022

**`redirects 29 /independent-dog-groomer-vs-chain/`** · `vercel.json`

Permanent redirect → `/independent-dog-groomer-vs-chain`.

### ROUTING0023

**`redirects 3 /home`** · `vercel.json`

Permanent redirect → `/`.

### ROUTING0024

**`redirects 30 /customer/book`** · `vercel.json`

Permanent redirect → `/book/new`.

### ROUTING0025

**`redirects 31 /customer`** · `vercel.json`

Permanent redirect → `/book`.

### ROUTING0026

**`redirects 32 /customer/:path*`** · `vercel.json`

Permanent redirect → `/book/:path*`.

### ROUTING0027

**`redirects 33 /stafflogin`** · `vercel.json`

Redirect → `/staff`.

### ROUTING0028

**`redirects 34 /today`** · `vercel.json`

Permanent redirect → `/staff/today`.

### ROUTING0029

**`redirects 35 /today/:path*`** · `vercel.json`

Permanent redirect → `/staff/today/:path*`.

### ROUTING0030

**`redirects 36 /dogs`** · `vercel.json`

Permanent redirect → `/staff/dogs`.

### ROUTING0031

**`redirects 37 /dogs/:path*`** · `vercel.json`

Permanent redirect → `/staff/dogs/:path*`.

### ROUTING0032

**`redirects 38 /humans`** · `vercel.json`

Permanent redirect → `/staff/humans`.

### ROUTING0033

**`redirects 39 /humans/:path*`** · `vercel.json`

Permanent redirect → `/staff/humans/:path*`.

### ROUTING0034

**`redirects 4 /home/`** · `vercel.json`

Permanent redirect → `/`.

### ROUTING0035

**`redirects 40 /inbox`** · `vercel.json`

Permanent redirect → `/staff/inbox`.

### ROUTING0036

**`redirects 41 /inbox/:path*`** · `vercel.json`

Permanent redirect → `/staff/inbox/:path*`.

### ROUTING0037

**`redirects 42 /reports`** · `vercel.json`

Permanent redirect → `/staff/reports`.

### ROUTING0038

**`redirects 43 /reports/:path*`** · `vercel.json`

Permanent redirect → `/staff/reports/:path*`.

### ROUTING0039

**`redirects 44 /settings`** · `vercel.json`

Permanent redirect → `/staff/settings`.

### ROUTING0040

**`redirects 45 /settings/:path*`** · `vercel.json`

Permanent redirect → `/staff/settings/:path*`.

### ROUTING0041

**`redirects 46 /whatsapp`** · `vercel.json`

Permanent redirect → `/staff/whatsapp`.

### ROUTING0042

**`redirects 47 /whatsapp/:path*`** · `vercel.json`

Permanent redirect → `/staff/whatsapp/:path*`.

### ROUTING0043

**`redirects 48 /needs-attention`** · `vercel.json`

Permanent redirect → `/staff/needs-attention`.

### ROUTING0044

**`redirects 49 /needs-attention/:path*`** · `vercel.json`

Permanent redirect → `/staff/needs-attention/:path*`.

### ROUTING0045

**`redirects 5 /about`** · `vercel.json`

Permanent redirect → `/approach`.

### ROUTING0046

**`redirects 50 /booking-workspace`** · `vercel.json`

Permanent redirect → `/staff/booking-workspace`.

### ROUTING0047

**`redirects 51 /booking-workspace/:path*`** · `vercel.json`

Permanent redirect → `/staff/booking-workspace/:path*`.

### ROUTING0048

**`redirects 52 /dev`** · `vercel.json`

Permanent redirect → `/staff/dev`.

### ROUTING0049

**`redirects 53 /dev/:path*`** · `vercel.json`

Permanent redirect → `/staff/dev/:path*`.

### ROUTING0050

**`redirects 6 /about/`** · `vercel.json`

Permanent redirect → `/approach`.

### ROUTING0051

**`redirects 7 /contact-us`** · `vercel.json`

Permanent redirect → `/`.

### ROUTING0052

**`redirects 8 /contact-us/`** · `vercel.json`

Permanent redirect → `/`.

### ROUTING0053

**`redirects 9 /f-a-qs`** · `vercel.json`

Permanent redirect → `/faq`.

### ROUTING0054

**`rewrites 1 /.well-known/oauth-protected-resource`** · `vercel.json`

Internal rewrite → `/api/oauth-protected-resource`.

### ROUTING0055

**`rewrites 10 /reset-password/`** · `vercel.json`

Internal rewrite → `/app/index.html`.

### ROUTING0056

**`rewrites 11 /services`** · `vercel.json`

Internal rewrite → `/services/index.html`.

### ROUTING0057

**`rewrites 12 /approach`** · `vercel.json`

Internal rewrite → `/approach/index.html`.

### ROUTING0058

**`rewrites 13 /faq`** · `vercel.json`

Internal rewrite → `/faq/index.html`.

### ROUTING0059

**`rewrites 14 /houndsly`** · `vercel.json`

Internal rewrite → `/houndsly/index.html`.

### ROUTING0060

**`rewrites 15 /privacy`** · `vercel.json`

Internal rewrite → `/privacy/index.html`.

### ROUTING0061

**`rewrites 16 /terms`** · `vercel.json`

Internal rewrite → `/terms/index.html`.

### ROUTING0062

**`rewrites 17 /support`** · `vercel.json`

Internal rewrite → `/support/index.html`.

### ROUTING0063

**`rewrites 18 /matted-coat-policy`** · `vercel.json`

Internal rewrite → `/matted-coat-policy/index.html`.

### ROUTING0064

**`rewrites 19 /community`** · `vercel.json`

Internal rewrite → `/community/index.html`.

### ROUTING0065

**`rewrites 2 /.well-known/oauth-protected-resource/:path*`** · `vercel.json`

Internal rewrite → `/api/oauth-protected-resource`.

### ROUTING0066

**`rewrites 20 /nervous-anxious-dog-grooming`** · `vercel.json`

Internal rewrite → `/nervous-anxious-dog-grooming/index.html`.

### ROUTING0067

**`rewrites 21 /senior-blind-deaf-dog-grooming`** · `vercel.json`

Internal rewrite → `/senior-blind-deaf-dog-grooming/index.html`.

### ROUTING0068

**`rewrites 22 /doodle-grooming-matted-coats`** · `vercel.json`

Internal rewrite → `/doodle-grooming-matted-coats/index.html`.

### ROUTING0069

**`rewrites 23 /dog-de-shedding-ashton-under-lyne`** · `vercel.json`

Internal rewrite → `/dog-de-shedding-ashton-under-lyne/index.html`.

### ROUTING0070

**`rewrites 24 /sensitive-skin-dog-grooming-natural-shampoo`** · `vercel.json`

Internal rewrite → `/sensitive-skin-dog-grooming-natural-shampoo/index.html`.

### ROUTING0071

**`rewrites 25 /independent-dog-groomer-vs-chain`** · `vercel.json`

Internal rewrite → `/independent-dog-groomer-vs-chain/index.html`.

### ROUTING0072

**`rewrites 3 /oauth/consent`** · `vercel.json`

Internal rewrite → `/api/oauth-consent`.

### ROUTING0073

**`rewrites 4 /book`** · `vercel.json`

Internal rewrite → `/app/index.html`.

### ROUTING0074

**`rewrites 5 /book/:path*`** · `vercel.json`

Internal rewrite → `/app/index.html`.

### ROUTING0075

**`rewrites 6 /staff`** · `vercel.json`

Internal rewrite → `/app/index.html`.

### ROUTING0076

**`rewrites 7 /staff/`** · `vercel.json`

Internal rewrite → `/app/index.html`.

### ROUTING0077

**`rewrites 8 /staff/:path*`** · `vercel.json`

Internal rewrite → `/app/index.html`.

### ROUTING0078

**`rewrites 9 /reset-password`** · `vercel.json`

Internal rewrite → `/app/index.html`.

### ROUTE0001

**`/book`** · `src/routing/entrypoints.ts`

**Reachable** · CustomerApp account gates then CustomerDashboard.

### ROUTE0002

**`/book/*`** · `src/CustomerApp.jsx`

**Reachable** · CustomerApp account gates then CustomerDashboard.

### ROUTE0003

**`/book/new`** · `src/CustomerApp.jsx`

**Reachable** · CustomerApp account gates then BookingWizard.

### ROUTE0004

**`/book/rebook`** · `src/CustomerApp.jsx`

**Partial** · no invitation token. The load guard in src/supabase/hooks/useCustomerEmergencyRebooking.ts returns unavailable.

### ROUTE0005

**`/book/rebook/:token`** · `src/CustomerApp.jsx`

**Gated** · EmergencyRebookPage before account routing. Token and VITE_EMERGENCY_REBOOKING_ENABLED set to 1 required. The flag defaults off.

### ROUTE0006

**`/reset-password`** · `src/routing/entrypoints.ts`

**Reachable** · resolveMount or resolveLegacyRedirect selects the staff shell or password recovery.

### ROUTE0007

**`/staff`** · `src/routing/entrypoints.ts`

**Reachable** · landsOnToday in src/routing/todayLanding.ts can redirect an initial bare root to Today. The calendar query keeps the week.

### ROUTE0008

**`/staff/`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · landsOnToday in src/routing/todayLanding.ts can redirect an initial bare root to Today. The calendar query keeps the week.

### ROUTE0009

**`/staff/*`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `StaffRoutes` after staff authentication. Unknown paths select Today.

### ROUTE0010

**`/staff/dev/booking-wizard-shell-preview`** · `src/components/layout/StaffRoutes.jsx`

**Gated** · bookingWizardPreviewEnabled permits DEV or VITE_FORCE_OFFLINE set to 1. Both are off in the normal connected build.

### ROUTE0011

**`/staff/dev/compose-preview`** · `src/components/layout/StaffRoutes.jsx`

**Gated** · import.meta.env.DEV. Development preview only.

### ROUTE0012

**`/staff/dev/customer-dashboard-cards-preview`** · `src/components/layout/StaffRoutes.jsx`

**Gated** · import.meta.env.DEV. Development preview only.

### ROUTE0013

**`/staff/dev/new-client`** · `src/components/layout/StaffRoutes.jsx`

**Gated** · import.meta.env.DEV. Development preview only.

### ROUTE0014

**`/staff/dev/right-rail-preview`** · `src/components/layout/StaffRoutes.jsx`

**Gated** · import.meta.env.DEV. Development preview only.

### ROUTE0015

**`/staff/dev/ui`** · `src/App.jsx`

**Gated** · import.meta.env.DEV. Development preview only.

### ROUTE0016

**`/staff/dogs`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `DogsView` after staff authentication.

### ROUTE0017

**`/staff/dogs/:id`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `DogsView` after staff authentication. Profile IDs open over the directory.

### ROUTE0018

**`/staff/humans`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `HumansView` after staff authentication.

### ROUTE0019

**`/staff/humans/:id`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `HumansView` after staff authentication. Profile IDs open over the directory.

### ROUTE0020

**`/staff/inbox`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `InboxView` after staff authentication.

### ROUTE0021

**`/staff/needs-attention`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `NeedsAttentionView` after staff authentication.

### ROUTE0022

**`/staff/reports`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `ReportsLayout` after staff authentication. Index selects cash-up.

### ROUTE0023

**`/staff/reports/cash-up`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `CashUpView` after staff authentication.

### ROUTE0024

**`/staff/reports/insights`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `ReportsInsightsView` after staff authentication.

### ROUTE0025

**`/staff/settings/:section?`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `SettingsView` after staff authentication.

### ROUTE0026

**`/staff/today`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · `TodayView` after staff authentication.

### ROUTE0027

**`/staff/whatsapp`** · `src/components/layout/StaffRoutes.jsx`

**Reachable** · replace the legacy location with /staff/inbox.

### ROUTE0028

**`/stafflogin`** · `src/routing/entrypoints.ts`

**Reachable** · Vercel redirects to /staff. resolveLegacyRedirect selects /staff/ in the browser.
