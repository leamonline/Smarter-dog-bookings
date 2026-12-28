# Architecture decision records

**Status:** Active
**Authority:** Index of accepted and proposed architecture decisions
**Last verified:** 25 December 2026

An architecture decision record (ADR) states a durable choice, the evidence
available when it was made and its consequences. `Accepted` means future work
must respect the decision; it does not by itself mean implementation is
complete.

| ADR | Decision | Status |
|---|---|---|
| [001](001-postgresql-capacity-authority.md) | PostgreSQL is the final capacity authority | Accepted — established |
| [002](002-separate-visit-authority-from-policy-activation.md) | Visit authority is separate from customer-policy activation | Accepted |
| [003](003-separate-operation-success-from-notification-delivery.md) | Operation success and notification delivery have separate outcomes | Accepted intent; implementation proposed |
| [004](004-serial-schema-convergence-and-runtime-capabilities.md) | Schema convergence is serial and consumers use named runtime capabilities | Ordering accepted; capability implementation proposed |
| [005](005-fail-closed-on-ambiguous-legacy-visit-grouping.md) | Ambiguous legacy visit grouping fails closed | Accepted plan decision |
| [006](006-manual-target-verified-database-rollout.md) | Production database rollout remains manual and target verified | Accepted — current release model |
| [007](007-customer-capacity-read-disclosure.md) | Customer capacity-read RPCs disclose occupancy shape only, range reads capped at 92 days | Accepted — gap found and fixed |
| [008](008-customer-facing-refusal-wording.md) | A refused customer is told what to do next, never the rule, the clock or the capacity number | Accepted — wording rule decided and enforced |

| [009](009-independent-applications-in-one-repository.md) | Website and bookings retain independent builds and deployments in one repository | Accepted |

| [010](010-holiday-notices-operational-closures.md) | Scheduled holiday notices assert operational diary closures | Accepted |

| [011](011-booking-payment-history.md) | Database-owned payment history and guarded recovery | Accepted and implemented; staff UI included, retention decision outstanding |

| [012](012-review-drafts-for-known-customers.md) | Known customers in `ai_handling` conversations get review-only drafts; unanswered requests are visible in every state | Proposed |
| [013](013-allow-late-cancellations-with-customer-history.md) | Allow late cancellations with attributable customer history and a third-incident deposit response | Accepted and implemented; live on prod since 1 October 2026 |
| [014](014-customer-added-trusted-humans-live-on-save.md) | Customer-added trusted humans are live on save, stored apart from customer records, never looked up | Accepted; implemented on a branch, migration not yet applied |
| [015](015-same-day-cancellation-is-a-no-show.md) | A customer's same-day cancellation is a no-show; two in 12 months requires a deposit | Accepted 24 November 2026. [Production migration recorded on 24 November](../../migrations.md#same-day-customer-cancellation-is-a-no-show-1300--production-applied-24-november-2026). |
| [016](016-architecture-evolution-programme.md) | Evolve incrementally as a PostgreSQL-centred modular monolith; background work becomes database-recorded | Accepted in principle 30 November 2026; job mechanism needs its own ADR |
| [017](017-postgresql-native-durable-job-mechanism.md) | PostgreSQL-native durable job mechanism: leased job and attempt tables, enqueue separated from dispatch, `unknown` never retried; synthetic pilot first | Proposed |
| [018](018-module-import-boundaries.md) | `src/` import boundaries follow the module-map layers; the lint warns until the owner accepts the rule | Proposed |
| [019](019-chatgpt-mcp-customer-oauth-and-isolation.md) | ChatGPT MCP customer OAuth 2.1 verification and PostgreSQL `client_id` isolation | Accepted 25 December 2026 |
| [020](020-mcp-granular-permissions-and-widget-v3.md) | Granular MCP customer permissions, PII-free audit log, per-client revocation and interactive Widget v3 | Deferred 28 December 2026 (customer MCP narrowed to read-only by Decision 10 / #1644) |

The [architecture overview](../overview.md) explains how these decisions fit
together. Implementation status and issue differences are recorded separately
in the [dated audit](../../research/2026-08-09-issue-603-plan-reality-audit.md).
