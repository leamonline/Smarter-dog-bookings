# ADR 016: Evolve incrementally as a PostgreSQL-centred modular monolith

Status: Accepted in principle by the owner on 30 November 2026. The job mechanism itself needs its own evidence-backed ADR (AE-03.2) before any schema or implementation.
Date: 2026-11-30
Plan: [Architecture Evolution Programme](../../plans/active/2026-11-30-architecture-evolution-programme.md)
Evidence: [AE-00 discovery](../../research/2026-11-30-ae-00-architecture-discovery.md)

## Context

The system is one Supabase project with one PostgreSQL database that holds
booking authority (ADR 001), 31 Deno Edge Functions, and three clients: the
React booking SPA (staff and customer), the native SwiftUI iPhone app and the
marketing website (see the [overview](../overview.md#applications-in-this-repository)). Release
controls and agent governance are strong. AE-00 found the main structural
gaps: side effects leave the database through fire-and-forget `pg_net` calls,
and only notifications have a partial durable record (`notification_log`);
the advisor baseline flags many executable SECURITY DEFINER functions whose
practical exposure is unverified; server-side
failures are not reported; and change risk concentrates in a few large shared
files. The #603 roadmap deliberately excluded a generic queue from Tranche B.

## Decision

1. **Keep the shape.** The target is a modular monolith on the existing stack. No microservices, broker or second datastore unless a later ADR shows the PostgreSQL-native option cannot meet a measured need.
2. **PostgreSQL stays the authority** for booking rules (ADR 001) and becomes the record of background work. Durable processing means a database-recorded job with claim, attempt history and the `accepted`/`rejected`/`unknown` outcomes of ADR 003; `unknown` is never retried automatically. A generic PostgreSQL-native job mechanism is acceptable in principle. Its design (own table, `pgmq` or other) is not decided here: it needs a separate ADR backed by the AE-03.1 inventory, and owner approval of that ADR, before any schema change.
3. **Every client counts.** Web SPA, iOS app and Edge Functions are all consumers of the database contract. The website stays an independent application (ADR 009).
4. **Incremental only.** Each workstream starts with a read-only inventory, then small pull requests that pass the programme gates. Expand/contract changes span separate pull requests (ADR 006).
5. **Boundaries are enforced by checks**, not convention: module import rules, typed RPC contracts and parity fixtures, each introduced as a ratchet.
6. **This ADR does not reopen the #603 `STOP`** and authorises no production change.

## Consequences

- A generic job mechanism is acceptable in principle (owner, 30 November 2026), which the #603 roadmap did not allow for Tranche B. That Tranche B `STOP` is unchanged.
- Some work slows: grant revocations and job migration go one path at a time.
- New infrastructure proposals must first beat the boring option in writing.
- If the AE-03.2 ADR is rejected, AE-03 narrows to inventory and per-path hardening, and the rest of the programme still stands.
