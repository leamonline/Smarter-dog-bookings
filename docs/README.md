# Documentation map

**Status:** Active
**Authority:** Navigation and source-precedence guide
**Last verified:** 2 September 2026 against
`main@e456aa00cdf2ff8b22fb8df473f7095a9f080a91`
(the map and its links; earlier baseline 11 August 2026 at `main@e01823e8`)

This repository contains years of useful design notes, implementation plans and
operational evidence. This page explains which source answers which question.
It does not duplicate those sources.

## Start here

| Question | Read |
|---|---|
| What is the product and what matters? | [`../PROJECT.md`](../PROJECT.md) |
| What is being done, and in what order? | [`../ROADMAP.md`](../ROADMAP.md), [GitHub issue #603](https://github.com/leamonline/Smarter-dog-bookings/issues/603) and the [Architecture Evolution Programme](plans/active/2026-11-30-architecture-evolution-programme.md) (epic [#1344](https://github.com/leamonline/Smarter-dog-bookings/issues/1344); evidence in the [AE-00 discovery](research/2026-11-30-ae-00-architecture-discovery.md)) |
| How do I claim or hand over work so agents do not collide? | [Work claims](project-management.md#work-claims) |
| How should an AI agent work here? | [`../AGENTS.md`](../AGENTS.md) |
| How do I pick up or hand over authorised work? | [Task intake and recovery](project-management.md#authorised-development-and-session-recovery) and the [skill registry](../prompts/README.md#repository-skills) |
| Where do cloud development and verification run? | [Cloud development runbook](runbooks/cloud-development.md) |
| How should a substantial change be planned? | [`../.agent/PLANS.md`](../.agent/PLANS.md) |
| How do the apps, workflows and backend fit together at a verified revision? | [System reference and coverage ledger](reference/README.md) |
| What does the product currently do? | [`product/`](product/) and [`architecture/overview.md`](architecture/overview.md) |
| How is the booking app's `src/` laid out, and which areas may import which? | [`architecture/module-map.md`](architecture/module-map.md) and proposed [ADR 018](architecture/decisions/018-module-import-boundaries.md) |
| How should server-side failures be observed? | [`architecture/server-observability.md`](architecture/server-observability.md) (proposal) |
| Which decisions are settled? | [`architecture/decisions/`](architecture/decisions/) |
| Which plan is active? | [`plans/active/`](plans/active/) |
| Where is the marketing website, and how is it published? | [`../website/`](../website/) — an independent application in this repository ([ADR 009](architecture/decisions/009-independent-applications-in-one-repository.md)); the [approved design](superpowers/specs/2026-09-07-website-repository-consolidation-design.md) records the boundary; the site is published by the root Vercel deployment since the 11 September 2026 domain cutover; the old FTP publisher was retired on 20 October 2026, #999 (history: [publisher runbook](superpowers/runbooks/2026-09-07-website-publisher-cutover.md), [completed plan](plans/completed/2026-09-05-website-consolidation.md)) |
| How are exact local database release packages prepared and accepted? | [`local-production-release.md`](local-production-release.md) — implementation and remaining operator gates |
| How are hosted Supabase CLI targets guarded? | [`hosted-supabase-target-guard.md`](hosted-supabase-target-guard.md) |
| Is the database backed up, and how is a backup restored? | [`operations.md`](operations.md) |
| Do the staging and production migration ledgers agree, and how are they reconciled? | [Migration-ledger reconciliation runbook](runbooks/migration-ledger-reconciliation.md) |
| Who may be messaged on which channel (SMS, WhatsApp, STOP, marketing), and the audit of existing customers? | [`messaging-policy.md`](messaging-policy.md) |
| How do messages typed in the iPhone app sit next to WhatsApp? | [`app-inbox.md`](app-inbox.md) |
| What do `whatsapp-send` and `sms-send` promise when a send is uncertain, unrecorded, or aimed at the wrong thread? | [`send-outcomes.md`](send-outcomes.md) |
| What happens when nobody knows whether a staff reply was sent, and who can release the hold? | [`staff-reply-holds.md`](staff-reply-holds.md) |
| How are Emergency Rebooking invitations sent, retried and recovered? | [`emergency-rebooking.md`](emergency-rebooking.md) |
| How does the customer portal stay on the current build (stale copies, leftover service workers)? | [`portal-freshness.md`](portal-freshness.md) |
| How is the customer portal tested in a browser against a real local database? | [`customer-journey-tests.md`](customer-journey-tests.md) |
| How is the SMS safety net rehearsed against a real local database? | [`sms-fallback-rehearsal.md`](sms-fallback-rehearsal.md) |
| Which features are supported, enabled or deliberately unavailable? | [`interface-capability-truth.md`](interface-capability-truth.md) |
| Which facts remain uncertain? | [`research/`](research/) |
| Where are detailed behavioural contracts? | [`specifications/`](specifications/) and the domain references below |
| How are issues, pull requests and the Project organised? | [`project-management.md`](project-management.md) |
| Where are reusable AI prompts? | [`../prompts/README.md`](../prompts/README.md) |

## Source precedence

Different questions have different authorities:

1. **Actual current behaviour:** executable code, the latest migration that
   defines an object, configuration and passing tests. Documentation must not
   overrule observed implementation.
2. **Product policy and desired behaviour:** an approved specification or
   accepted architecture decision record (ADR). If implementation differs,
   record the discrepancy instead of silently changing either side.
3. **Current programme intent and ordering:** [`../ROADMAP.md`](../ROADMAP.md),
   the active programme plan and GitHub issues.
4. **Live status, ownership and blockers:** GitHub Issues and the repository
   Project. Markdown records durable intent, not a second task board.
5. **Historical reasoning:** completed plans, dated evidence and `docs/archive/`.
   These explain why something happened; they are not automatically current.

The signed booking cancellation and rescheduling policy is deliberately
preserved at
[`archive/superpowers/specs/2026-07-22-booking-cancellation-rescheduling-policy-design.md`](archive/superpowers/specs/2026-07-22-booking-cancellation-rescheduling-policy-design.md).
Its location under `archive/` records the implementation programme's history;
[`specifications/booking-policy.md`](specifications/booking-policy.md) is the
current routing document and must not become a second copy of that policy.

## Current programme

The active cross-cutting programme is the booking, notification and release
architecture convergence tracked by [issue #603](https://github.com/leamonline/Smarter-dog-bookings/issues/603).

- Programme plan:
  [`plans/active/2026-08-09-issue-603-architecture-convergence.md`](plans/active/2026-08-09-issue-603-architecture-convergence.md)
- Evidence audit:
  [`research/2026-08-09-issue-603-plan-reality-audit.md`](research/2026-08-09-issue-603-plan-reality-audit.md)
- Roadmap and stop/go gate: [`../ROADMAP.md`](../ROADMAP.md)
- End-to-end audit (12 Oct 2026, research; findings and a prioritised roadmap, not a decision):
  [`research/2026-10-12-end-to-end-audit.md`](research/2026-10-12-end-to-end-audit.md)
- UX/UI audit (10 November 2026; local sample screenshots, ranked friction, historical rechecks and live-access limits):
  [`research/2026-11-10-ux-ui-audit.md`](research/2026-11-10-ux-ui-audit.md)
- UX/UI audit, second pass (11 November 2026; live website and sign-in evidence, new findings and an adversarial check, building on the 10 November audit):
  [`research/2026-11-11-ux-ui-audit-second-pass.md`](research/2026-11-11-ux-ui-audit-second-pass.md)
- Traceability: [`traceability.md`](traceability.md)

## Existing authoritative domain references

These files remain authoritative for their bounded topics:

- [`capacity-engine.md`](capacity-engine.md) — current 2-2-1, large-dog,
  blocked-seat, extra-slot and daily-cap behaviour.
- [`partial-day-closures.md`](partial-day-closures.md) — closing part of a date
  (late starts, early finishes) and how it rides on staff seat blocks rather
  than adding a gate of its own.
- [`dog-size-confirmation.md`](dog-size-confirmation.md) — what happens while a
  customer waits for staff to confirm a dog's size: the to-do, its wording and
  lifecycle, and what the booking wizard promises. Size itself stays staff-only.
- [`migrations.md`](migrations.md) — migration history, known tracking
  exceptions and database-function permission convention.
- [`rollback.md`](rollback.md) — how to roll back the website and app, an Edge
  Function, or (forward-fix only) the database after a bad release.
- [`operations.md`](operations.md) — database backup posture (owner-recorded),
  the daily encrypted dump workflow, the restore procedure and the drill log.
- [`edge-function-auth.md`](edge-function-auth.md) — caller and authentication
  contract for every deployable Edge Function, and what it does not prove.
- [`node-runtime.md`](node-runtime.md) — the supported Node version, where it is
  declared, and how a bump is kept consistent.
- [`supabase-advisors.md`](supabase-advisors.md) — the accepted Supabase advisor
  findings, why each is accepted, and the `check:advisors` diff against the baseline.
  The [AE-08.1 index review](research/2026-12-02-ae-08-index-review.md) classifies
  the unused-index and unindexed-foreign-key rows and does not change the baseline.
- [`slack-alerts.md`](slack-alerts.md) — the #salon-today operational alert
  channel: what posts, the thresholds, the privacy rule and how to switch it off.
- [`ios-deposits.md`](ios-deposits.md) — £10 card and Apple Pay deposits from the
  iPhone app: when the money is refunded, kept or carried, and how to switch
  the feature on in Square's sandbox.
- [`square-terminal.md`](square-terminal.md) — staff card payments on the counter
  Square Terminal from the iPhone check-out: how the booking settles, and how
  to switch it on and pair the Terminal.
- [`messaging-policy.md`](messaging-policy.md) — who may be messaged on which
  channel, STOP, and the audit of existing customers.
- [`staff-reply-holds.md`](staff-reply-holds.md) — holds on a customer after an
  unclear staff reply: database only, switched off.
- [`app-inbox.md`](app-inbox.md) — in-app messages beside WhatsApp, the staff
  inbox flag, and what has to be applied on staging before anyone tries it.
- [`ios-api-contract.md`](ios-api-contract.md) — what the iPhone app may call,
  the calls the current Swift sources make, and the dark-launched APNs path
  for booking reminders.
- [`whatsapp-agent.md`](whatsapp-agent.md) — AI receptionist operation and
  guarded rollout.
- [`whatsapp-flows.md`](whatsapp-flows.md) — interactive WhatsApp Flow setup and
  behaviour.
- [`whatsapp-templates/booking_cancelled_v1.md`](whatsapp-templates/booking_cancelled_v1.md)
  — the approved salon-cancellation template (do not resubmit it) and the flag
  that keeps that WhatsApp send off until it is switched on.
- [`address-search.md`](address-search.md) — Geoapify free-plan address search,
  server-held key setup, attribution and manual signup recovery.
- [`booking-pane-actions-spec.md`](booking-pane-actions-spec.md) — current
  appointment-offer interaction; it is not the future visit notification
  authority.
- [`interface-capability-truth.md`](interface-capability-truth.md) — current
  user-facing capability, error and sample-data boundaries verified against
  code.
- [`today-command-centre.md`](today-command-centre.md) — the Today screen and report
  behaviour.
- [`payment-history.md`](payment-history.md) — prepared payment-history schema,
  operator recovery contract and release prerequisites; not yet live.
- [`superpowers/runbooks/`](superpowers/runbooks/) — production and operational
  procedures. Treat embedded evidence as dated unless it is freshly rerun.
- [`.design-sync/`](../.design-sync/) — design system evidence. The early rebrand spec
  ([`archive/DESIGN.md`](archive/DESIGN.md)) is superseded; `src/index.css` and
  [`modal-standard.md`](modal-standard.md) are canonical.
- [`ux/warm-colours.md`](ux/warm-colours.md) — which job each yellow, gold and
  mustard token does, and why warnings must not use the action yellow. Draft.
- [`ux/design-system-health.md`](ux/design-system-health.md) — the six ratchet counts,
  the one command that shows them, and the rule that ceilings only go down.
- [`ux/design-decisions.md`](ux/design-decisions.md) — what the owner chose about how
  the website and app look, and why. Read before changing either.
- [`ux/design-system.md`](ux/design-system.md) — current visual and interaction rules, source precedence and export limitations.
- [`ux/buttons.md`](ux/buttons.md) — which button for which job: yellow primary,
  charcoal strong secondary, and the rest.
- [`ux/radius-and-elevation.md`](ux/radius-and-elevation.md) — the one scale for
  corner radius and shadow, and the ratchet that holds it.
- [`ux/message-voice.md`](ux/message-voice.md) — how customer messages are
  written: the conversational and automated registers, and what the code already
  enforces (sign-off, allowed emoji, one SMS segment). Draft.

## Document status vocabulary

| Status | Meaning |
|---|---|
| Draft | Under discussion; not an implementation authority |
| Proposed | A concrete decision awaiting acceptance |
| Accepted | The decision governs future work, even if implementation is incomplete |
| Active | Current operational, planning or reference material |
| Implemented | Verified in code; preserve as completion evidence |
| Superseded | Replaced by a named newer authority |
| Historical | Useful context, not current instruction |

When status changes, add the new status and the replacing source. Do not edit a
completed plan to make its history look cleaner.

## Archive and private material

- `docs/archive/` is retained history. Link to it when it explains a decision,
  but do not revive an archived task merely because its file exists.
  The dated root reports moved here on 2 September 2026 (assessment item 2.7):
  the May 2026 QA pass and security scan, the superseded launch plan, design
  spec and inbox plan, and the UX reviews under [`archive/ux-reviews/`](archive/ux-reviews/).
- `docs/private/`, `.env.local` and `flow-keys/` may contain sensitive or
  operational material. None of them is in the repository; they are local-only, and
  these rules apply wherever one exists. Do not inspect, quote, move or commit their contents
  unless the task explicitly requires it and the appropriate authority exists.
- Point-in-time production evidence must identify its observation date and
  environment. It must never include identifiable customer data in general
  project documentation.

## Keeping this map accurate

When behaviour changes:

1. update the governing requirement, specification or ADR if its contract
   changed;
2. update the relevant domain reference;
3. link the issue, implementation plan and pull request;
4. move the verified implementation plan to `plans/completed/` without
   rewriting it; and
5. add a meaningful entry to [`../CHANGELOG.md`](../CHANGELOG.md).

Run `npm run check:docs` before claiming documentation work is complete. The
check discovers repository Markdown rather than relying on a hand-maintained
allow-list, and validates local targets, heading anchors and reference-style
links. It excludes only `docs/archive/`, `docs/private/` and generated
`.design-sync/docs-stubs/`; the exclusions are negative-control tested.
