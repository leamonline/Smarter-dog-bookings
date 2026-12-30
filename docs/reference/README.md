# Smarter Dog Bookings reference

**Baseline** · `main` at `de8de6a27b6645972e872fdccaaa4c2b88587d87` · 28 December 2026, 02:06:31 UTC.

Start with the journey you need. Each guide opens with a staff summary, then follows the code through the write, failure and recovery paths. Select a linked routine for its signature, caller evidence and migration. Use the [coverage ledger](coverage.md) to locate an individual screen, setting, command, flag or object. [Differences and owner decisions](gaps.md) are separate from implemented behaviour.

## System map

```mermaid
flowchart TD
    Site[Public website] --> Portal[Customer portal]
    Portal --> API[Supabase Auth and Data API]
    Staff[Staff dashboard] --> API
    Phone[iPhone customer and staff] --> API
    MCP[MCP and consent] --> API
    API --> DB[(PostgreSQL)]
    WA[WhatsApp and Flow] --> Edge[Edge Functions]
    Staff --> Edge
    Phone --> Edge
    Edge --> DB
    DB --> Jobs[Triggers and scheduled work]
    Jobs --> Edge
    Edge --> Providers[Message and payment providers]
    Providers --> Edge
    DB --> Updates[Realtime and stored history]
```

A row can commit while a notification is pending. A confirmed booking, an accepted payment, a delivered message and a deployed build each need their own evidence. The diagram omits static assets, callbacks within a channel and direct Storage access for clarity.

## Journeys

| Staff question | Follow the workflow |
|---|---|
| How does a new customer join or get linked? | [Signup and review](workflows/customers.md) |
| Can I offer this time or change the diary? | [Opening and availability](workflows/availability.md) |
| How do I book one dog, a group or a series? | [All booking channels](workflows/booking.md) |
| What happens after a move or cancellation? | [Changes, attendance and reschedule notices](workflows/changes.md) |
| Who gets a freed or emergency slot? | [Waitlist and emergency rebooking](workflows/exceptions.md) |
| What has been paid and what is still owed? | [Deposits, Terminal and cash-up](workflows/money.md) |
| What still needs doing today? | [Arrival, collection and closing](workflows/salon-day.md) |
| Who can be contacted and did the message arrive? | [Consent, reminders, fallback and replies](workflows/messaging.md) |
| How do we manage access, records and photos? | [Staff access and record maintenance](workflows/records.md) |
| How can a change be verified or recovered? | [Development, release, backups and rollback](workflows/operations.md) |

## Surfaces and contracts

- [Staff and settings](features/staff.md) · [Portal](features/portal.md) · [Website](features/website.md) · [Routes](features/routing.md) · [Browser components](features/web-components.md)
- [iPhone](features/iphone.md) · [Views](features/iphone-views.md) · [Clients](features/iphone-clients.md) · [Swift methods](functions/swift.md)
- [WhatsApp](features/whatsapp.md) · [MCP](features/mcp.md) · [HTTP and tools](functions/endpoints.md) · [Edge Functions](functions/edge.md) · [Shared modules](functions/shared.md)
- [Business rules](business-rules.md) · [Data model](data-model.md) · [Configuration](configuration.md) · [Integrations](integrations.md)
- [SQL routine index](coverage.md#rpc) · [Triggers](functions/triggers.md) · [Policies](functions/policies.md) · [Indexes](functions/schema.md) · [Cron](functions/jobs.md) · [Migration and pgTAP register](functions/migrations.md)
- [TypeScript and JavaScript](functions/exports.md) · [GitHub workflows](features/operations.md) · [Scripts and prompts](features/tooling.md) · [Rebuild source](inventory.md)

## Reading the evidence

| Status | Meaning at this revision |
|---|---|
| **Reachable** | A repository-default path exists for an eligible caller with normal configuration. |
| **Gated** | A switch, build, policy, approval or named eligibility condition restricts the path. |
| **Dormant** | An implementation remains without an identified ordinary production caller. |
| **Partial** | A required step is missing or the evidence only establishes part of the path. |
| **Retired** | A later change removes the former binding or route. |
| **Unknown** | Static evidence cannot settle the question. Check the indicated caller, catalogue or environment. |

No entry claims live confirmation. Open PRs are excluded from the baseline. [Accepted decisions](../architecture/decisions/README.md) and [specifications](../specifications/booking-policy.md) describe intent. The final code and tests at this SHA describe implementation. A named test is evidence of an assertion to inspect, not a report that it passed here.

The database pass is ordered static analysis because the local Docker daemon was unavailable. Generated public names are a second check, not a catalogue replay. References and inferred dependencies can include inactive branches. Operational metadata, dynamic SQL, runtime caller paths and end-to-end behaviour remain subject to the [verification limits](gaps.md#checks-that-require-separate-authority). The ledger measures detected declarations and their destinations. It cannot by itself establish exhaustive semantic coverage.

## Verification performed on 28 December 2026

- The inventory was extracted from the [embedded listing](inventory.md) and run again against the pinned checkout. The two ordered outputs matched byte for byte. Each ID, name, source path and destination was compared with the ledger. Every ID had one destination heading. Every trigger had a surviving routine. Automated name checks establish token presence. They cannot establish intent, callability or the correctness of every possible branch.
- `npm run check:docs`, `git diff --cached --check` and `scripts/check-edge-function-auth.mjs` passed. The latter checks the authentication contracts for the 39 Edge Functions.
- 758 tests passed in 32 Vitest files with offline staff mode, and 24 tests passed with `python3 -B -m unittest discover -s scripts/operations -p 'test_*.py'`. The exact focused Vitest selection is below. Two additional suites, `mcp/booking.test.ts` and `mcp/customerTools.test.ts`, could not bind a loopback server in this sandbox. Those results are excluded.
- SwiftPM could not start its nested sandbox. The unmodified `ios/AuthCoreTests/CapacityParityTests.swift` suite ran separately with swiftc and XCTest on macOS against `ios/SmarterDog/CapacityEngine.swift` and the unchanged `BookingSlots` declaration extracted from `ios/SmarterDog/BookingModels.swift`. All 12 tests passed. This covered the capacity fixtures, not the full Swift package or signed application.
- The SQL analysis did not execute pgTAP. No hosted data, provider state, release, app build or message delivery was tested. For follow-up, replay in a disposable database, compare the inferred objects and privileges, and run the two blocked suites on a host allowing loopback. Review **Partial** and **Unknown** callers before using them as evidence of a customer journey.

Run the focused selection in a credential-free checkout with installed dependencies and a shell supporting brace expansion.

```bash
CI=1 VITE_FORCE_OFFLINE=1 ./node_modules/.bin/vitest run --no-cache --maxWorkers=3 --reporter=dot src/engine/{capacity,capacityParityFixtures.ios,capacityParityFixtures,cashup,deposits,repeatBooking,reportsAnalytics,closures,slotGrid,collectionNotice,pricing,addonPriceDate}.test.ts mcp/{availabilityParity,oauthAllowlist,widget}.test.ts \
  src/lib/whatsapp/{flowBooking,manageBooking,rescheduleConfirm,capacityParity}.test.ts \
  src/lib/ai/agentRisk.test.ts \
  src/lib/appInboxFlag.test.ts \
  src/lib/analytics.test.ts \
  src/supabase/appInbox.test.ts \
  src/security/bookingPolicyInactiveIsolation.test.ts \
  src/security/staffBookingGroupRpc.test.ts \
  src/security/iosProjectIsolation.test.ts \
  src/engine/signupDecline.test.ts \
  src/routing/{todayLanding,entrypoints}.test.ts \
  src/supabase/customerBookingRules.test.ts \
  src/components/views/today/useBookingActions.component.test.tsx \
  src/components/modals/booking-detail/PaymentStateSection.component.test.jsx
```
