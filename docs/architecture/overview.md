# Current architecture overview

**Status:** Active
**Authority:** Current component, trust-boundary and deployment map
**Baseline:** `main@8eb8800fb345aeeba4887b266a4ff95a85fb7802`
**Last verified:** 9 August 2026 at the historical baseline above. Routes, browser gates and the Edge auth inventory were rechecked on 27 November 2026 at `main@4f32ac83`.

This is a map of the system that exists, not a promise that every planned
capability is live. Where the distinction matters:

- **Confirmed** means the repository directly demonstrates the statement.
- **Prior observation (unverified here)** means a preceding planning audit
  reported the statement, but its target, query and execution record were not
  retained in the repository. See the [plan-versus-reality audit](../research/2026-08-09-issue-603-plan-reality-audit.md#unverified-prior-aggregate-snapshot).
- **Accepted target** means an architecture decision governs future work but
  the implementation is incomplete.
- **Inference** means the conclusion follows from several confirmed facts but
  is not itself an executable contract.

## System shape

Smarter Dog is a modular monolith: one React single-page application, one
Supabase project and a set of Deno Edge Functions around one PostgreSQL
database. The staff and customer interfaces share a deployment and domain
model, while database transactions and row-level security form the final data
boundary.

### Applications in this repository

Three clients share the one Supabase project. Rechecked 30 November 2026 at
`main@76505a0` for the [Architecture Evolution Programme](../plans/active/2026-11-30-architecture-evolution-programme.md).

| Application | Path | Stack | Ships through | Talks to Supabase |
|---|---|---|---|---|
| Booking app (staff `/staff`, customer `/book`) | `src/` | React 19 + Vite 7 SPA | Root Vercel deployment on merge to `main` | Yes: two clients, RLS, RPCs, Realtime, Edge Functions |
| iPhone app "Smarter Dog" (customers and staff) | `ios/`, `SmarterDog.xcodeproj` | SwiftUI | Xcode Cloud (Linux CI runs the sign-in tests only) | Yes: same Auth project; allowed calls are fixed by the [iOS API contract](../ios-api-contract.md) |
| Marketing website smarterdog.co.uk | `website/` | React 19 + Vite 8 with prerendered routes (not Astro) | The same root Vercel deployment via `scripts/build-combined.mjs`; `website.yml` only lints, tests and builds | No booking data; links into `/book` |

Consequences for architecture work: a database or RPC change has up to three
consumers (web, iOS, Edge Functions) and the iOS app updates on Apple's
schedule, not on merge, so contract changes need a compatibility window. A bad
root deployment takes down the marketing site as well as the booking app.
The apps keep separate CSS, routing, auth and service workers
([ADR 009](decisions/009-independent-applications-in-one-repository.md)).

```mermaid
flowchart LR
  subgraph callers["Untrusted and semi-trusted callers"]
    Staff["Staff browser<br/>React staff app"]
    Customer["Customer browser<br/>React customer portal"]
    MetaInbound["Meta webhooks<br/>and WhatsApp Flow"]
  end

  subgraph delivery["Public delivery boundary"]
    Vercel["Vercel<br/>static Vite build"]
  end

  subgraph supabase["Supabase managed boundary"]
    Auth["Supabase Auth<br/>staff password / customer OTP"]
    API["Data API and RPCs<br/>RLS and grants"]
    Edge["Deno Edge Functions<br/>caller-specific in-function auth"]
    DB["PostgreSQL<br/>transactions, triggers and capacity authority"]
    Realtime["Realtime"]
    Storage["Private Storage"]
  end

  subgraph providers["External service boundaries"]
    Messaging["Meta / Twilio / SendGrid"]
    AI["Anthropic"]
    Utility["APITier / Sentry / Turnstile"]
  end

  Staff -->|loads| Vercel
  Customer -->|loads| Vercel
  Staff --> Auth
  Customer --> Auth
  Staff -->|session + publishable key| API
  Customer -->|session + publishable key| API
  API --> DB
  DB --> Realtime
  Realtime --> Staff
  Realtime --> Customer
  Staff --> Storage
  Customer --> Storage
  Staff -->|session or signed internal request| Edge
  Customer -->|session or signed request| Edge
  MetaInbound -->|signature-protected request| Edge
  Edge -->|service role or constrained RPC| DB
  DB -->|pg_net / pg_cron dispatch| Edge
  Edge --> Messaging
  Edge --> AI
  Edge --> Utility
  Vercel --> Utility
```

The arrows show principal data flows. Edge Functions use caller-specific
authentication documented in the [Edge auth contract](../edge-function-auth.md).

## Components and responsibilities

The booking app's source folders, and which of them may import which, are
recorded in the [module map](module-map.md). The boundary rule is
[ADR 018](decisions/018-module-import-boundaries.md). That ADR is proposed:
the owner has not accepted it, and the lint that follows the map warns
rather than fails.

| Component | Current responsibility | Authority or limitation |
|---|---|---|
| React/Vite application | Staff dashboard at `/staff/*` and customer portal at `/book/*`; presentation, local preflight, optimistic UI and realtime reconciliation | It is not the final authority for capacity, identity, policy or permissions. The deterministic sample-data mode is not durable offline operation. |
| Supabase Auth | Staff email/password sessions and customer phone sign-in with password or OTP | A valid session establishes identity, not business permission. Database grants, RLS and command checks still apply. |
| Data API and RPCs | RLS-filtered reads, direct legacy writes and security-definer/invoker commands | The command transaction is the boundary for atomic domain changes. Direct booking-row writers remain a migration constraint. |
| PostgreSQL | Durable domain state, RLS, constraints, triggers, RPCs, audit events and capacity enforcement | **Confirmed:** it is the final capacity and transaction authority. |
| `bookings` | One operational row per dog/service line, including grooming status | **Confirmed current:** live staff write paths still create, update and delete these rows. |
| `booking_visits` and related tables | One visit aggregate, lineage, policy/deposit/incident records, projections and typed visit commands | **Confirmed substrate:** legacy writes dual-write `legacy_compat` visits. Most visit mutation commands are deliberately dark, so this is not yet the sole live authority. |
| Edge Functions | WhatsApp ingress and Flow handling, notifications, AI assistance, calendar feeds, postcode lookup and other privileged integration work | CI deploys with gateway JWT verification disabled; each function enforces its own caller contract. CI checks the inventory against the deployable sources. |
| Realtime | Reconciles browser state after database changes and powers live inbox/dashboard updates | It is a change signal, not a command or delivery guarantee. |
| Storage | Private dog and WhatsApp media objects | Access depends on bucket policy, RLS or signed access; object URLs must not be treated as public by default. |
| `notification_log` | Current booking/recipient/trigger-oriented notification state and provider evidence | It has `pending`, `sent` and `failed` states plus partial idempotency. It is not the proposed visit-level intent and append-only attempt history. |

## Booking and visit authority

There are deliberately two architectural generations in the same database:

1. **Live legacy authority — confirmed.** Staff hooks still mutate `bookings`
   rows. The atomic `create_staff_booking_group` command protects grouped
   creation, but ordinary update/delete paths remain booking-row operations.
2. **Dark visit substrate — confirmed.** Fourteen migrations beginning with
   `20260726144000_booking_visit_foundation.sql` add visits, lineages, policy
   state, customer/staff projections, typed receipts and idempotent commands.
   Compatibility triggers attach legacy rows to `legacy_compat` visits.
3. **Policy activation — separate by accepted decision.** Moving an operation
   to visit authority must not activate `previous_day_1500_v1`. The
   `V1_ONLY_COMMANDS` test prevents a dark policy mutation from gaining a
   production caller accidentally. See the [booking-policy routing
   specification](../specifications/booking-policy.md) and
   [ADR 002](decisions/002-separate-visit-authority-from-policy-activation.md).

The split is transitional, not a recommendation to maintain two authorities
forever. **Inference:** every additional direct booking-row caller increases
the reconciliation and retirement surface, so cutover work must inventory and
sequence callers rather than switch the whole system at once.

## Capacity authority

Capacity currently has three execution copies:

- TypeScript in the browser for immediate feedback;
- Deno helpers for WhatsApp/Edge preflight; and
- PostgreSQL triggers and functions for final writes and concurrency.

The [capacity reference](../capacity-engine.md) defines current rules and
documents the mirrored constants. PostgreSQL rejects the final stale or
invalid write, including a browser/Edge preflight that was valid moments
earlier. Browser and Deno results are advisory until the transaction commits.
This established decision is recorded in [ADR 001](decisions/001-postgresql-capacity-authority.md).
Which other booking rules share that authority, and which are still only in a
client, is the [booking rules inventory](booking-rules-inventory.md).

## Persistence and data flow

The principal durable domains are:

- humans, dogs, trusted contacts and staff profiles;
- booking lines, groups, capacity blocks, closures and booking events;
- visit aggregates, line membership, lineages, policy versions, change
  requests, deposits, incidents, credits and audit records;
- WhatsApp conversations, messages, provider events, drafts and action audits;
- notification records and staff web-push subscriptions; and
- private media in Supabase Storage.

Browser reads and writes normally use the publishable key plus an Auth session.
PostgreSQL applies grants, RLS and command checks. Edge Functions may use a
caller session for user-scoped work or the service role for trusted integration
work; service-role use bypasses RLS and therefore expands the importance of the
function's own authentication and projection limits.

Legacy booking writes can synchronously update booking/visit state and enqueue
asynchronous work through triggers. The browser then reconciles through
Realtime. A realtime echo proves a database change, not that an external
provider accepted or delivered a message.

## Authentication and trust boundaries

- **Staff:** Supabase Auth identifies the user; `staff_profiles`, `is_staff()`
  and owner-specific checks determine staff/owner authority.
- **Customers:** Supabase Auth identifies the account through phone sign-in. A guarded
  linking command binds the verified identity to the matching human before RLS
  exposes customer-owned records.
- **Anonymous callers:** only explicitly granted low-PII projections and
  signed webhook/Flow routes should be reachable. Anonymous table access is
  not a substitute for a public projection.
- **Edge Functions:** the deployment workflow currently uses
  `--no-verify-jwt`. Functions rely on HMACs, provider signatures, internal
  secrets, session checks, role checks and origin policy in different
  combinations. The [Edge auth contract](../edge-function-auth.md) describes
  the checked-in manifest, CI guard and limits of the checks.
- **External providers:** requests and callbacks cross organisational
  boundaries. Provider acceptance, provider delivery and customer receipt are
  distinct facts and must be represented honestly.

## External services

The current code integrates with:

- Meta WhatsApp Cloud API and encrypted WhatsApp Flows;
- Twilio Verify for customer OTP and Twilio messaging where configured;
- SendGrid for email;
- Anthropic for the staff-reviewed WhatsApp assistant and summaries;
- Geoapify for UK address suggestions through the existing `postcode-lookup`
  Edge proxy ([setup and recovery](../address-search.md));
- Cloudflare Turnstile for login abuse protection — the widget alone proves
  nothing, because Supabase only calls Cloudflare's siteverify endpoint when
  CAPTCHA protection is enabled; `npm run check:captcha` probes the live
  project and says which state it is in;
- Sentry for error reporting — live since 28 August 2026, verifiable with
  `npm run check:sentry` ([error-reporting.md](../error-reporting.md)); and
- browser Web Push providers through VAPID.

Secrets belong in Supabase/Vercel/GitHub secret stores or trusted local
processes. A `VITE_` variable is browser-visible and must never contain a
service-role or provider secret.

## Asynchronous work and delivery semantics

PostgreSQL triggers and scheduled jobs use `pg_net`/`pg_cron` to invoke Edge
Functions for notifications, reminders, waitlist work, staff push and WhatsApp
processing. Current notification functions claim partial idempotency by
inserting a `pending` row and later updating it to `sent` or `failed`; a reaper
marks stale pending rows failed.

The current [send contract](../send-outcomes.md) records ambiguous sends
explicitly within the existing log and defines when to stop retry or fallback.
The accepted target separates:

- the committed appointment operation;
- one durable visit-level notification intent; and
- append-only provider attempts, including `delivery_unknown`.

An ambiguous post-send attempt must not be retried blindly. The target contract
is in the [notification-delivery specification](../specifications/notification-delivery.md)
and [ADR 003](decisions/003-separate-operation-success-from-notification-delivery.md).

## Deployment and compatibility

| Layer | Current deployment path | Compatibility consequence |
|---|---|---|
| Frontend | Vercel deploys the Vite build after changes reach `main` | It can deploy before a manually applied schema unless the release gate is respected. |
| Edge Functions | GitHub Actions deploys changed functions on pushes to `main`; `_shared` changes redeploy all functions | Gateway JWT configuration is overridden by the workflow's blanket `--no-verify-jwt`. |
| PostgreSQL | Production migrations are applied manually | The exact target and exact migration must be verified before applying; no merge deploy applies schema automatically. |
| External prerequisites | Meta templates and provider configuration are managed outside Git | Code deployment does not prove that an approved template, sender or secret is usable. |

The repository has per-change `migrations-applied` and scheduled drift checks,
but no generic runtime schema/application capability contract. The accepted
programme keeps migration-bearing work serial and proposes a small named
capability projection so incompatible features fail closed. See
[ADR 004](decisions/004-serial-schema-convergence-and-runtime-capabilities.md)
and [ADR 006](decisions/006-manual-target-verified-database-rollout.md).

## Tests and assurance

- **Vitest logic tests:** pure domain engines, decoders, security/static
  migration guards and utilities.
- **Vitest component tests:** hooks and React behaviour in jsdom.
- **Deno tests and checks:** Edge Function modules and entry points.
- **pgTAP:** migrations, RLS, grants, database commands, policy/capacity rules
  and transaction behaviour on a disposable local Supabase stack.
- **Concurrency harnesses:** selected multi-session database races that a
  single pgTAP transaction cannot prove.
- **Playwright:** production-build browser journeys over deterministic sample
  data and a narrow intercepted policy transport.
- **CI:** lint, TypeScript, migration validation, Vitest and build run on pull
  requests. The [CI workflow](../../.github/workflows/ci.yml) runs production-build
  Chromium and WebKit smoke checks on PRs and a full browser matrix on main
  or manual dispatch. Database checks run for matching changes.

Tests prove the checked contract at a commit. They do not prove current
provider configuration, current production feature flags or a production
migration target; those need explicit release evidence.

## Constraints and invariants

- Preserve the React/Supabase/PostgreSQL architecture; no rewrite or
  microservice split is justified by the current programme.
- Do not activate `previous_day_1500_v1` incidentally.
- Whole-appointment operations are visit-level and atomic; per-dog grooming
  status may remain on booking lines.
- PostgreSQL remains the final capacity/concurrency authority.
- A database commit is not customer-message delivery proof.
- Ambiguous legacy visit grouping fails closed with typed
  `visit_review_required`; there is no raw-row mutation fallback.
- Migration-bearing changes and shared generated/RPC contracts land serially.
- Production database work remains manual, exact-target and exact-migration
  verified.
- Production evidence in general documentation stays aggregate-only unless
  separate authority permits identifiable data handling.

## Convergence gaps

| Area | Confirmed gap | Governing record |
|---|---|---|
| Staff reschedule | In-place booking-row moves do not create a customer reschedule notification | Issues #604/#609; [go/no-go research](../research/2026-08-09-reschedule-automation-go-no-go.md) |
| Runtime compatibility | Booking-policy status exists; generic named schema/application capabilities do not | Issue #607; [ADR 004](decisions/004-serial-schema-convergence-and-runtime-capabilities.md) |
| Capacity parity | Browser, Deno and SQL remain separate implementations. Parity and race suites guard against regression. | [Capacity contract](../capacity-engine.md); [ADR 001](decisions/001-postgresql-capacity-authority.md) |
| Visit cutover | Strong visit substrate exists, but live staff write authority remains split | Issue #609; [ADR 002](decisions/002-separate-visit-authority-from-policy-activation.md) |
| Notifications | No visit-level intent plus append-only attempt history or `delivery_unknown` state | Issue #610; [notification specification](../specifications/notification-delivery.md) |
| Measurement | The catalogue governs definitions and records signal limits. | [Measurement catalogue](../specifications/measurement-catalogue.md) |

The [9 August audit](../research/2026-08-09-issue-603-plan-reality-audit.md)
retains the earlier findings. The [roadmap](../../ROADMAP.md) records Tranche A
completion and the STOP decision for live convergence.
