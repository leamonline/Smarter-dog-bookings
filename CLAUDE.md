# CLAUDE.md — Smarter Dog Bookings

@AGENTS.md

> Onboarding for AI agents. Keep it lean; verify against code if anything here looks stale.
> Real customer data flows through production — accuracy and care matter.
>
> Read [`AGENTS.md`](AGENTS.md), [`PROJECT.md`](PROJECT.md), [`ROADMAP.md`](ROADMAP.md) and the
> relevant route from [`docs/README.md`](docs/README.md) first. They are the tool-neutral authority;
> this file adds repository detail useful to Claude. Nothing in this file grants production access,
> permission to inspect sensitive material or authority to bypass a release control.
>
> Before planning substantial work, run the read-only `@codebase-memory` subagent
> ([`.claude/agents/codebase-memory.md`](.claude/agents/codebase-memory.md)). It follows the shared
> [codebase memory skill](.agents/skills/smarter-dog-codebase-memory/SKILL.md) that Codex and Antigravity use.

## What this is

A booking + management platform for **Smarter Dog Grooming**, shipping **two interfaces from one
codebase**: a **staff dashboard** (`/staff` — weekly calendar, capacity engine, directories,
WhatsApp inbox, reminders, reports; staff type `/stafflogin`, which lands on the sign-in screen) and
a **customer portal** (`/book` — self-service login, booking wizard, dog/contact management). Stack:
**React 19 + Vite 7 SPA**, **Supabase** (Postgres + Auth + RLS + Deno Edge Functions), Tailwind 4,
deployed on **Vercel**. The app does not own `/` — that is the marketing site (below) — so each
entrance runs its own React Router with a `basename`, which is why absolute paths written inside the
apps (`/today`, `/dogs/:id`) still work unchanged. See [entrypoints.ts](src/routing/entrypoints.ts);
old `/`, `/today` and `/customer/*` URLs redirect, so bookmarks keep working.

**Also in this repository:** the public marketing site under `website/` — an *independent*
application (own `package.json`, lockfile, configs, build; React 19 + Vite 8) imported with full
history per [ADR 009](docs/architecture/decisions/009-independent-applications-in-one-repository.md).
Root lint, test and build discovery exclude it; use the `website:*` scripts (`npm run website:test` etc.). Its CI is
`.github/workflows/website.yml`.

**Also in this repository:** `ios/` is the SwiftUI iPhone app (home-screen name Smarter Dog).
The Xcode project is `SmarterDog.xcodeproj` at the repository root, because Xcode Cloud looks
for that name there; the sources stay in `ios/`. It signs customers and staff in through the
same Supabase project as the website. What it may call beyond sign-in is
[docs/ios-api-contract.md](docs/ios-api-contract.md). Headings use bundled Poppins; other text,
including button labels, is the system font. Colours are named asset-catalogue sets with light
and dark appearances, not the website palette. It is not part of the web build. Root lint, Vitest
and the docs link check ignore `ios/`. Linux CI runs the sign-in tests
(`.github/workflows/ios-auth.yml`) and does not compile the app. Xcode Cloud does that.
Instructions: [ios/README.md](ios/README.md).

**What actually publishes smarterdog.co.uk:** since the [domain cutover](docs/superpowers/runbooks/2026-09-11-smarterdog-domain-cutover.md)
on 11 September 2026 the domain points at **Vercel**, so the live site is the combined build
([scripts/build-combined.mjs](scripts/build-combined.mjs)) that a merge to `main` deploys — the same
deployment that carries the booking app. A `website/**` change therefore reaches visitors through the
**root** deployment, not through `website.yml`, which only lints, tests and builds. The old FTP
publisher, kept warm as a DNS-rollback target after the cutover, was retired on 20 October 2026
(#999); rolling back now means a Vercel rollback: Vercel → project **smarter-dogs-smart-humans** →
Deployments → the last good production deployment → **Instant Rollback** (or `vercel rollback <url>`).
DNS and the mailbox have since left Bluehost too. As checked on 21 December 2026, the
nameservers are **Spaceship** (`launch1/launch2.spaceship.net`) and MX is **Spacemail**
(`mx1/mx2.spacemail.com`). Add or change records at Spaceship. Don't touch the apex MX unless the
mailbox moves with it. App email is sent through **Resend**, which uses the subdomain records
`send` and `resend._domainkey` (see `supabase/functions/_shared/email.ts`).

Do not merge the two apps' CSS, routing, auth or service workers.

## Run it

Package manager **npm**; **Node 24** (matches CI — pinned via `.nvmrc`, so `nvm`/`fnm` auto-switch
on `cd`; every workflow sets `node-version: 24` explicitly and ignores the file). `package.json`
declares `engines.node: >=24`, so **`npm ci` hard-fails on an older Node** — that is the intended
signal, not a broken checkout. `.npmrc` sets `legacy-peer-deps=true`, so use `npm` (not
`pnpm`/`yarn`). [docs/node-runtime.md](docs/node-runtime.md) is canonical; `.nvmrc`,
`engines.node` and every workflow pin must change in one commit, and
[a test](src/security/nodeRuntimeConsistency.test.ts) fails if they disagree.

```bash
npm ci
npm run dev            # Vite dev server on :5173 — SAMPLE DATA, whatever .env.local holds (#875)
npm run dev:live       # same, but connected to the project in .env.local (usually PROD); shows a banner
npm run build          # production build → dist/
npm run preview        # serve the built app
npm run lint           # eslint + repo check scripts (import extensions, duplicate files,
                       #   lockfile platform, hosted-Supabase target guard)
npm run typecheck      # tsc --noEmit (app + tsconfig.node-tests.json)
npm run test           # all Vitest (test:logic = node, test:component = jsdom)
npm run e2e            # Playwright; builds+previews OFFLINE on :4173 with sample data
                       #   (sandbox: PLAYWRIGHT_CHROMIUM_EXECUTABLE=/opt/pw-browsers/chromium)
npm run check:migrations  # validate migration filenames/order
npm run check:sentry   # is browser error reporting actually live on prod? (ACTIVE/INACTIVE)
npm run check:design-system  # every design-system ratchet count vs its ceiling; -- --lower writes lower ceilings
npm run check:advisors # diff the hosted Supabase advisors against supabase/advisors/baseline.json
                       #   (needs SUPABASE_ACCESS_TOKEN; --update rewrites the baseline)
```

**Before pushing**, follow the [shared CI guidance](AGENTS.md#before-pushing-or-retrying-ci).
Run the focused tests and local bar on Node 24, then batch related fixes into one authorised
push. Diagnose failures from the logs. Retry only confirmed transient failures on the same
head, keeping all required evidence intact.

The local bar includes `npm run test` and `npm run build`. In CI, `build` checks lint, docs,
types and migrations and verifies the combined website and booking output. `coverage` runs
both Vitest projects and enforces the ratchets. On PRs, `pr-production-smoke` runs every
desktop Chromium spec, WebKit smoke and continuity journeys, and changed specs on tablet
and mobile Chromium. The full matrix and boot probe run on main and manual dispatch.
`npm run dev` uses offline sample data. Only `npm run dev:live` connects to a real project
([scripts/dev.mjs](scripts/dev.mjs)).

## Environment

Names only — never commit values. Full documented list: [.env.example](.env.example).

- **Browser (`VITE_`, bundled into the client — never put a secret here):**
  `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (legacy fallback `VITE_SUPABASE_ANON_KEY`),
  `VITE_TURNSTILE_SITE_KEY`, `VITE_SENTRY_DSN` / `VITE_SENTRY_ENVIRONMENT` (error reporting is
  **LIVE in prod** since 28 Aug 2026 — verify with `npm run check:sentry`; see
  [docs/error-reporting.md](docs/error-reporting.md)),
  `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` (cookieless PostHog mirror of the booking funnel,
  production builds only — see [docs/product-analytics.md](docs/product-analytics.md)),
  `VITE_FORCE_OFFLINE` (set `=1` for offline/sample-data mode; used by E2E). Missing Supabase vars
  in a **prod** build is a hard error page; in dev it just goes offline.
- **Server/admin scripts only (NEVER `VITE_`):** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
  (bypasses RLS = root password; used transiently by `scripts/seed-first-owner.mjs`, then delete it).
- **Edge Function secrets** — set via `supabase secrets set`, **not** `.env.local`. Includes
  `ANTHROPIC_API_KEY`, `CLAUDE_MODEL`, `AGENT_CALLBACK_SECRET`, `META_ACCESS_TOKEN`,
  `META_PHONE_NUMBER_ID`, `META_APP_SECRET`, `META_WABA_ID`, `SEND_INTERNAL_SECRET`,
  `AI_ASSISTANT_ENABLED`, `AI_AUTO_SEND_LOW_RISK`, `AI_AUTONOMOUS_BOOKING_ENABLED`,
  `AI_BOOKING_DAILY_CAP`, `FLOW_PRIVATE_KEY`, `FLOW_PASSPHRASE`, `APITIER_API_KEY`,
  `RESEND_API_KEY` / `EMAIL_FROM` (email), `SALON_ALERT_EMAIL`, CORS allowlists.
- **GitHub Actions secret:** `SUPABASE_ACCESS_TOKEN` (edge-function deploys).

## Architecture map

Data flow: **UI → hooks → repositories / RPC → Supabase client → Postgres (RLS + triggers).**

- `src/index.jsx` — entry. Asks [entrypoints.ts](src/routing/entrypoints.ts) where a URL belongs:
  `/book/*` → `CustomerApp.jsx`, `/staff/*` → `App.jsx`, `/reset-password` standalone, anything else
  redirected. If Supabase creds are missing it renders error pages instead.
- **`src/App.jsx` — read this first.** The staff shell: auth gate, then `AuthedApp` composes
  `useStaffAppData` (every data hook, online/offline resolved — [src/hooks/useStaffAppData.ts](src/hooks/useStaffAppData.ts)),
  `useBookingSession` (new-booking drawer session + park/resume), `useProfileRouting` (`/dogs/:id`,
  `/humans/:id` ↔ profile modals), `SalonProvider`, the route map
  ([StaffRoutes.jsx](src/components/layout/StaffRoutes.jsx)) and the modal stack
  ([StaffModals.jsx](src/components/layout/StaffModals.jsx)). `useStaffAppData` is the clearest map of
  what data exists and how it flows; a ratchet test (`src/appShell.test.ts`) keeps App.jsx thin. Staff
  views read shared salon data and core actions via `useSalon()` ([SalonContext.tsx](src/contexts/SalonContext.tsx))
  and take only their per-view controls as props — follow that shape for new views.
- `src/CustomerApp.jsx` — customer portal's gated onboarding lifecycle (login → human record →
  password → signup approval → profile → dashboard/booking wizard).
- **`/today` day stack** — the **default staff landing** (`/staff/today`; `/staff` stays the
  calendar). One card per dog in **strict appointment order**, stacked like a wallet: a 72px strip
  per card states its status as a word and carries the timing, and a tap lifts the card out for
  details and that dog's actions while the rest collapse into a pile. No new
  statuses, no new transitions — `tokenActions` in `salonBoard.ts` is still the single source of
  legal moves. Replaced the four-zone salon board in September 2026, because a zone says where a dog
  is but cannot say how long it has been there; the board itself was deleted in October 2026 (#995),
  leaving only the zone vocabulary in `salonBoard.ts`. Plus six decision reports (2A–2F) on
  `/reports`. Pure engines drive both; deep dive:
  [docs/today-command-centre.md](docs/today-command-centre.md).
- `src/engine/` — **pure TS business logic, zero React**: `capacity.ts` (the 2-2-1 engine),
  `bookingRules.ts` (pricing + the `resolveBookingDisplay` selector), `pricing.ts`, `utilisation.ts`,
  `today.ts` (Today-view selectors), `londonTime.ts` (shared Europe/London wall-clock helpers),
  `salonBoard.ts` (zone mapping, priority gravity, **`tokenActions` — the per-state action list the
  day stack reads**, drag legality, undo), `dayStack.ts` (the `/today` stack: time ordering, the
  timing line, the check-out chain), `lifecycleStamps.ts` (offline mirror of the arrival/ready/
  completion triggers), `dailyBrief.ts`, `reportsAnalytics.ts` + `denials.ts` (decision-report maths;
  `denials.ts` maps gate rejections → stable reason codes), and the booking-funnel telemetry trio
  `funnel.ts` / `funnelBlockers.ts` / `confirmFailure.ts` (why wizard attempts stall or a confirm
  produced no booking — DB-visible via `booking_funnel_events`).
- `src/constants/` — salon config: `salon.ts` (slots, services, `LARGE_DOG_SLOTS`, statuses),
  `salonSettings.ts` (config defaults), `salonContact.ts`.
- `src/hooks/` — UI-level state hooks. `src/supabase/hooks/` — data hooks (facades composing focused
  sub-hooks). `src/supabase/repositories/` — transform snake_case DB rows → camelCase app objects.
  `src/supabase/rpc.ts` — RPC wrappers. `src/supabase/client.ts` + `customerClient.ts` — two clients.
- `supabase/migrations/` — ordered SQL history, applied in **filename order**, **by hand** (see Gotchas).
  `supabase/functions/` — Deno Edge Functions (`_shared/` is common code). Do not hardcode
  counts in documentation; discovery checks should enumerate them.

## Domain rules (the booking logic)

These are the rules most easily broken by a careless change. The capacity rules are enforced in the
**frontend engine** *and* an **authoritative Postgres trigger** (the DB is the source of truth). Deep
dive: [docs/capacity-engine.md](docs/capacity-engine.md).

- **Bookable slots:** the canonical grid is `08:30`–`13:00`, **30-minute** intervals (10 slots) —
  `SALON_SLOTS` [salon.ts](src/constants/salon.ts#L1); `SLOT_MINUTES = 30` [utilisation.ts](src/engine/utilisation.ts#L85).
  Staff can add per-date **extra slots** after 13:00 (`day_settings.extra_slots`); the bookable grid
  for a date is `active_slots_for(date)` = canonical ∪ sanitised extras
  ([migration 20260702170000](supabase/migrations/20260702170000_extra_slots_bookable.sql); TS mirror
  `buildSlotGrid` in [slotGrid.ts](src/engine/slotGrid.ts) + `_shared/salonConstants.ts`). Extra slots
  reach **customers only as same-day "last minute" openings** (see below); staff book them any day.
  Large dogs are never extra-slot eligible.
- **Open days:** Mon–Wed. `ALL_DAYS` defaults `mon/tue/wed` open [salon.ts](src/constants/salon.ts#L35);
  at runtime the authoritative open/closed days live in the DB (`day_settings`, read by
  `validate_booking_calendar()`). ⚠️ A second, conflicting default exists — `DEFAULT_BUSINESS_HOURS`
  in [salonSettings.ts](src/constants/salonSettings.ts#L15) lists Mon–Sat 08:00–17:00; it's a settings
  template, **not** the booking constraint. Don't treat it as the hours.
- **Capacity — the "2-2-1" rule:** each slot holds **2 seats** (2 small/medium dogs, or 1 large dog
  that usually takes the whole slot). The 2-2-1 rule caps throughput across *consecutive* slots: you
  can't have three back-to-back double slots — the offending one drops to 1 seat — so any rolling
  3-slot window holds at most **2+2+1 = 5 dogs** (`MAX_DOGS_PER_SLOT = 5`).
  `getMaxSeatsForSlot` [capacity.ts](src/engine/capacity.ts#L38); enforced in DB by
  `validate_booking_capacity()` ([migration 20260331083432](supabase/migrations/20260331083432_capacity_trigger.sql)) (original trigger; the latest baseline definition is in [migration 20260712115759](supabase/migrations/20260712115759_legal_risk_tranche1.sql) — always search every migration for qualified and unqualified definitions before editing).
- **Large dogs:** slot-dependent seat cost + conditional rules (1 seat at 08:30/09:00/12:00; 2-seat
  full takeover at 12:30/13:00; a 12:00 large dog early-closes 13:00). `LARGE_DOG_SLOTS`
  [salon.ts](src/constants/salon.ts#L50); logic in `canBookSlot` [capacity.ts](src/engine/capacity.ts#L282).
- **Daily cap:** **14 dogs/day** (`salon_config.daily_dog_cap`), enforced for non-staff only via a
  per-date advisory lock ([migration 20260622100000](supabase/migrations/20260622100000_daily_dog_cap.sql)).
  This is a separate throughput cap, **not** slots×2. Frontend mirror: `findGroupedSlots`
  [capacity.ts](src/engine/capacity.ts#L618).
- **Double-booking prevention:** same dog can't book the same slot twice (`canBookSlot` +
  unique constraint on `(dog_id, booking_date, slot)` for non-cancelled rows). Concurrent inserts are
  serialised by per-slot + per-date advisory locks in the capacity trigger. Cancelled rows free capacity.
- **Same-day ("last minute") booking:** customers can book **today** only when staff flag the slot
  ("Open for immediate booking" on today's staff calendar → `day_settings.immediate_slots`), and only
  until **30 minutes before** the slot (Europe/London). Authority: `validate_booking_calendar()` +
  the availability RPCs + `get_immediate_slots()`
  ([migration 20260702130000](supabase/migrations/20260702130000_last_minute_immediate_slots.sql));
  `IMMEDIATE_CUTOFF_MINUTES` is mirrored in `salon.ts`/`salonConstants.ts` for UI gating only. A
  multi-dog group needs **every** assigned slot flagged. Future dates unchanged (portal: tomorrow+28;
  the WhatsApp Flow shows "Today — last minute" when flagged).
- **Partial-day closures:** staff close part of a date (late start, early finish) in
  half-hour steps. `day_settings.closures` holds `[{id, from, to, reason}]` — `from`
  inclusive, `to` exclusive — and is **display + authoring only**. Saving one also blocks
  both seats on every covered slot in `day_settings.overrides`, and **those blocks are the
  enforcement**, via the existing `seat_blocked` path; no gate, RPC or capacity engine
  changed. A closure and its blocks are written in ONE update payload so they can never
  disagree. A booking already in the range is kept and flagged NEEDS ATTENTION, never moved
  or cancelled, and its reminders still send. Overlaps are refused, not merged.
  [migration 20260919140000](supabase/migrations/20260919140000_day_settings_closures.sql);
  see [docs/partial-day-closures.md](docs/partial-day-closures.md).
- **Services:** only 4 are bookable — Full Groom, Bath & Brush, Bath & De-shed, Puppy Groom
  ([salon.ts](src/constants/salon.ts#L28)). Add-ons: Flea Bath (£10),
  Sensitive Shampoo (no charge), Anal Glands (£10 for appointments from 25 Dec 2026, free before:
  `getAddonPrice(addon, bookingDate)`).
- **Walk-ins (nail clip, anal gland, ear clean):** ✅ as stated, **not booked at all**. There is no
  walk-in booking type; the WhatsApp agent only recognises them by keyword and replies "pop in
  08:30–13:00 Mon–Wed" (`_shared/agentRisk.ts`).
- **Pregnant dogs:** staff tick `dogs.is_pregnant` (the dog-edit form). A pregnant dog is then
  **blocked from every non-staff booking insert** by the `enforce_dog_not_pregnant()` `BEFORE INSERT`
  trigger on `bookings` (raises `P0001`), while **staff can still book it** (the trigger bypasses on
  `is_staff()` — clinical judgement). The booking wizard also greys out a pregnant dog (preflight only —
  the trigger is the authority). [migration 20260623130000](supabase/migrations/20260623130000_dog_pregnancy_gate.sql).
  (Separately, "pregnan" is also a WhatsApp medical keyword that escalates a chat to a human in
  `_shared/agentRisk.ts`.)

## Conventions

- **JS-first, TS bolted on:** ~357 `.js/.jsx` vs ~114 `.ts/.tsx` (non-test); `tsconfig` has `checkJs: false`, so
  `.js` files get **no** type checking. New logic-heavy code → `.ts`/`.tsx`; React components are
  usually `.jsx`. Engine/logic in TS, UI in JSX.
- **No Redux.** State = React Context (`SalonContext`, `ToastContext`) + custom hooks. Data hooks are
  facades composing focused sub-hooks with stable references. Repositories own the snake_case↔camelCase
  boundary — keep DB column names out of components.
- **No bare `console` in `src/`** (ESLint) — use [src/lib/logger.ts](src/lib/logger.ts) (forwards
  errors to Sentry).
- **Import extensions:** never write a `.js`/`.jsx` extension on a relative import whose target is
  actually `.ts`/`.tsx` — `scripts/check-import-extensions.mjs` fails `npm run lint`. Use extensionless
  specifiers (run with `--fix` to auto-rewrite).
- **Constants over literals:** statuses via `BOOKING_STATUS`, sizes via `DOG_SIZE`, all from
  `constants/salon.ts`. Render booking text only through `resolveBookingDisplay()` — never show a raw
  dog/owner UUID.
- **Tests colocated:** `*.test.ts/js` → logic project; `*.component.test.jsx/tsx` → component project.

## Gotchas & landmines

- **The capacity engine is implemented THREE times** and must stay in sync: `src/engine/capacity.ts`
  (frontend), `supabase/functions/_shared/capacity.ts` (Deno, ~line-for-line duplicate), and the
  Postgres trigger (originally [20260331083432](supabase/migrations/20260331083432_capacity_trigger.sql); latest baseline definition [20260712115759](supabase/migrations/20260712115759_legal_risk_tranche1.sql)). Search every migration before editing because later migrations can replace the function. Change one rule → change all three, and add the scenario to the one governed list
  (`src/engine/capacityParityFixtures.ts`) that every parity harness reads — browser↔Deno
  (`src/lib/whatsapp/capacityParity.test.ts`) and browser↔PostgreSQL
  (`src/engine/capacityParityFixtures.test.ts` + `supabase/tests/036_capacity_parity.test.sql`).
- **Migrations are applied to prod BY HAND.** Merging to `main` deploys the frontend (Vercel) and
  changed Edge Functions (GH Action) **but not the database** (README §"⚠️ Database migrations").
  Apply a migration to prod **before** merging code that depends on it, or prod breaks. The
  repeatable way is the manual, approval-gated **Apply named migrations to production** workflow
  (`production-apply-migrations.yml`, `production` GitHub environment; see [docs/migrations.md](docs/migrations.md)). CI's
  `migrations-applied` check supplies that evidence, and the `Protect main` ruleset makes it a
  **required status check** — a pull request adding a migration that is not yet live on prod, or
  whose committed SQL differs from what prod recorded applying, is
  refused at merge with `405 Repository rule violations found`. It is a gate, not a discipline.
  ⚠️ That means an **expand/contract rollout cannot live in one pull request**: the contract phase
  must not run until the new frontend is deployed, but the check demands it already be applied.
  Split it — ship the expand phase and the app change together, then the contract phase in a
  follow-up pull request opened after the deploy. A daily
  `check-migrations-drift` job backstops it. Keep
  migrations **idempotent**; don't `db push` or blind-rerun (early migrations aren't idempotent;
  prod history has known gaps). See [docs/migrations.md](docs/migrations.md).
- **`vite.config.js` manual chunks must use `rollupOptions`, not `rolldownOptions`** — the wrong key is
  silently ignored and ships one 443 KB chunk that thrashes the PWA precache. A logic test guards it.
- **The customer portal reloads itself when it is out of date** and removes any service worker not
  scoped to `/staff/` ([docs/portal-freshness.md](docs/portal-freshness.md)). Never give the
  customer portal a worker again, and keep `/app/version.json` out of every cache.
- **`npm run dev:live` hits the LIVE cloud Supabase** (real PII, real outbound messages). Plain
  `npm run dev` does not: since #875 it forces `VITE_FORCE_OFFLINE=1` and serves
  `src/data/sample.js`, deterministic test data rather than durable offline operation. Use
  `dev:live` only deliberately; a red "LIVE DATA" banner names the project while it is connected.
- **Use `npm ci` locally, not `npm install`.** A darwin `npm install` silently strips the Linux
  `libc` (glibc/musl) metadata from `package-lock.json` for 12 Linux-only optional binaries, and
  CI runs `npm ci` on ubuntu-24.04 where that discriminator matters. It has been committed
  accidentally twice. `npm run lint` now fails via `scripts/check-lockfile-platform.mjs`; the fix
  is `git restore package-lock.json`. Only run `npm install` when deliberately changing deps.
- **`deno.lock` drifts on every Dependabot bump.** It mirrors `package.json`'s dependency ranges
  under `workspace.packageJson`, but Dependabot only updates `package.json`/`package-lock.json` —
  so the next `deno test` rewrites it and dirties your tree. Resync it in its own commit; never
  let it ride along in a feature commit.
- **Tests are forced offline and must stay that way.** `vitest.config.ts` sets
  `VITE_FORCE_OFFLINE: "1"` on **every** project, so `npm run test` never builds a Supabase client
  even though your `.env.local` holds real production credentials (Vitest loads `.env` files exactly
  like Vite). This lives in committed config on purpose — it replaced an untracked `.env.test.local`
  that silently went missing. Don't add per-file overrides or a new project without `env: offlineEnv`;
  [src/supabase/offlineTestGuard.test.ts](src/supabase/offlineTestGuard.test.ts) fails if you do.
- **Customers cannot raw-INSERT bookings.** The only customer write path is the
  `create_customer_booking_group` RPC (SECURITY DEFINER; validates ownership + takes authoritative size
  from `dogs.size`). Staff INSERT directly via RLS. Don't re-add a customer INSERT policy.
- **Customers read views, not tables.** Anything acting as a customer (the portal, the iPhone customer
  screens, the ChatGPT connector, `square-deposit-charge`) reads `customer_profile`, `customer_dogs` and
  `customer_bookings`. The views hold only columns meant for customers. `humans`, `dogs` and `bookings`
  have no customer read policy, so do not add one. pgTAP 302 and 303 pin both.
- **Every non-staff booking insert passes three `BEFORE INSERT` gates on `bookings`** — calendar
  (`enforce_booking_calendar`), capacity (`validate_booking_capacity`), and pregnancy
  (`enforce_dog_not_pregnant`) — each bypassing on `is_staff()`. All raise **P0001**, and since
  [migration 20260826120000](supabase/migrations/20260826120000_gate_reason_codes.sql) every gate also
  emits a **stable machine-readable reason code in the exception's `DETAIL` field** (e.g.
  `capacity_2_2_1`, `daily_cap`, `seat_blocked`, `pregnant`) alongside — never instead of — the human
  message. `mapDenialReason` in [denials.ts](src/engine/denials.ts) prefers `DETAIL` and falls back to
  prose matching; the wizard and denial telemetry depend on both, so preserve the code, the DETAIL
  contract, and the message shape (governed by `denialCodeContract.test.ts`). The gates are **table-level**, so any new booking route (RPC,
  Edge Function, future path) inherits all three automatically — don't re-implement them per-RPC.
- **Two Supabase clients** (`client.ts` staff, `customerClient.ts` customer) use separate auth storage
  keys so sessions don't clobber each other. Keep them separate.
- **WhatsApp auto-send / autonomous booking are OFF by default** behind 7 gates (5 in the agent, 2 in
  `whatsapp-send`) + a kill switch (`AI_ASSISTANT_ENABLED`); booking-touching intents never auto-send
  (unit-test-enforced). WhatsApp opt-out belongs to the **number**: a `STOP` sets
  `whatsapp_conversations.whatsapp_opted_out_at` and `humans.whatsapp_opted_out` on every record with
  that number. DB triggers keep the two in step, always by number, never by a conversation link.
  Nothing undoes a STOP but the audited, staff-only `staff_reenable_whatsapp_number` — staff reach it from "Switch WhatsApp back on…" on the customer profile or the inbox thread banner; never an ordinary untick; a merge keeps a STOP label; a STOP is applied once per Meta message (`apply_whatsapp_stop`).
  `whatsapp-send` refuses in every mode, for every caller; the Twilio notify paths skip opted-out
  customers via `recipients.ts`. Don't loosen casually. See
  [docs/whatsapp-agent.md](docs/whatsapp-agent.md#customer-opt-out).
- **Who may be messaged on which channel is decided in ONE place:**
  [`supabase/functions/_shared/channelPolicy.ts`](supabase/functions/_shared/channelPolicy.ts), shared by every
  notifier, the SMS fallback, the staff UI and the tests. SMS is a **required operational channel**: the optional
  `humans.sms` tickbox (default off) is deliberately NOT consulted, and don't reintroduce it. An `sms_opted_out`
  always blocks SMS. A STOP is honoured for the channel it was sent on: a `whatsapp_opted_out` switches **WhatsApp**
  off and essential messages go by SMS instead; either STOP raises a "STOP received:" staff to-do. Marketing is a
  separate class that stays disabled (no consent flag exists yet). SMS needs a **textable number** (UK mobile or
  international; a landline stays on email) and `sms-send` itself refuses opted-out numbers for every caller. Don't write
  a per-function copy of the rule. See [docs/messaging-policy.md](docs/messaging-policy.md).
- **In-app messages sit beside WhatsApp, and the website inbox does not show
  them unless `VITE_APP_INBOX_ENABLED=1`.** Tables `app_conversations` /
  `app_messages` (migration `20261122170000`). Customers read only their own
  thread; staff read all. Sends are `send_app_message` / `mark_app_messages_read`,
  not `whatsapp-send`. Do not add an APNs or `notify-staff` call on insert —
  that hook is left for the push work. See [docs/app-inbox.md](docs/app-inbox.md).
- **Staff Web Push (additive, staff-only):** installed-PWA staff can opt in (Settings → Your Account →
  Device notifications) to a device push for new messages/bookings/cancellations/reschedules/signups/
  waitlist. Dark-launched behind `STAFF_PUSH_ENABLED` (default off); changes NOTHING for customers or
  un-enabled staff. New `notify-staff` edge fn + `_shared/webpush.ts` (pure Web Crypto VAPID/RFC-8291) +
  `_shared/staffPush.ts` + AFTER-INSERT triggers on `booking_events`/`whatsapp_messages`/`salon_todos`/
  `waitlist_entries` (each swallows POST errors so it can't roll back a write). iOS needs
  Add-to-Home-Screen (16.4+). Don't fold it into the customer `notify-*` fns or
  `salon_config.settings.notifications`. See [docs/staff-web-push.md](docs/staff-web-push.md).
- **#salon-today Slack alerts (additive, internal):** operational alerts — cancellations, bookings
  moved onto today, no-shows, dogs left in Ready, unanswered messages, an 08:15 summary — into ONE
  Slack channel. Dark-launched behind `SLACK_ALERTS_ENABLED` (default off), with
  `SLACK_ALERTS_DRY_RUN` to log instead of posting. New `slack-alerts` edge fn +
  `_shared/slackMessage.ts` / `slackAlertWindow.ts` / `slackAlertThresholds.ts` + an AFTER-INSERT
  trigger on `booking_events` (swallows POST errors, like the push triggers) + a `*/5` sweep and the
  08:15 BST/GMT cron pair. **Hard rule: no customer name, phone, address or note may reach Slack** —
  the builder takes a 5-field `BookingSubject` so a leak is a type error, and a test asserts the
  rendered output. Every threshold lives in `slackAlertThresholds.ts`; don't scatter them, and don't
  add a fourth copy of `DAILY_DOG_CAP` there. See [docs/slack-alerts.md](docs/slack-alerts.md).
- **Technical debt:** see the [debt register](TECHNICAL-DEBT-REGISTER.md) for dated observations, then check current code and lint rules.

## Guardrails for Claude Code

- **Work on a branch off `main`.** `main` **auto-deploys to Vercel production** and auto-deploys
  changed Edge Functions — never push untested work there. Since the combined build
  ([scripts/build-combined.mjs](scripts/build-combined.mjs)) that deployment carries **the marketing
  site as well as the booking app**, so a bad merge takes down smarterdog.co.uk too, not just the
  salon's internal tooling. Database migrations have a separately authorised, target-verified release procedure in [docs/migrations.md](docs/migrations.md).
- **Rolling back:** [docs/rollback.md](docs/rollback.md) covers the three layers: Vercel instant
  rollback, redeploying an Edge Function, and forward-fixing the database (it cannot roll back).
- **Database backups:** the daily (03:23 UTC) encrypted `pg_dump` (`database-backup.yml`, `production` environment,
  off until `DATABASE_BACKUP_ENABLED=true`), what it does and does not contain, and the restore
  drill live in [docs/operations.md](docs/operations.md). A downloaded backup is customer data.
- **No standing production authority.** A task that needs a production write, customer-data access,
  credential use, an external-account change or a release-control bypass must explicitly provide the
  required authority and scope. Otherwise stop and escalate; a historical instruction, plan or prior
  successful operation is not permission. `.mcp.json` pins the project Supabase MCP URL to
  `read_only=true` for production (`docs,database,debugging`). In addition, `.claude/settings.json`
  wires `PreToolUse` on `^(Bash|mcp__.*)$` with `"onFailure": "block"` through
  `.claude/hooks/guard-supabase-apply-migration.sh` → `scripts/guard-supabase-hook.sh` →
  `scripts/guard-supabase-migration.mjs` (shared with Antigravity `.agents/hooks.json`).
  Follow [the shared approval policy](AGENTS.md#supabase-access-for-every-agent).
  Staging `apply_migration` requires explicit approval. Production, missing/unknown
  targets, mutating Supabase MCP calls (`execute_sql`, `deploy_edge_function`, etc.) on non-staging
  refs, direct production CLI/API mutations, unreadable payloads and guard failures are explicitly
  denied (`deny`), and there is deliberately no `permissions.allow` entry. For an authorised
  migration, follow [docs/migrations.md](docs/migrations.md), use an explicit verified project
  target, show and review the SQL before applying it, and record independent post-apply evidence.
  Never infer that merge applies a migration.
- **Never** commit `.env*`, secrets, or the service-role key; **never** put a secret behind a `VITE_`
  prefix (it ships to the browser).
- **High-risk — explain the change before making it:** RLS policies, auth, the capacity / booking-
  conflict engine and its DB trigger, and the booking write-path RPCs. Real customer bookings depend on
  these; a silent break can overbook or expose data.
- **The bar is "lint + check:docs + typecheck + check:migrations + test + build all pass"** (what CI runs), not
  "looks done." Run `npm run test` (not just `npm run build`) for UI/logic changes.
- Treat `README.md` and `docs/` (capacity-engine, migrations, whatsapp-agent, whatsapp-flows) as
  canonical for deep dives rather than re-deriving.
