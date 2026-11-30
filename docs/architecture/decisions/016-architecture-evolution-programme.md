# ADR 016: Evolve incrementally as a PostgreSQL-centred modular monolith

Status: Proposed, 30 November 2026. Awaiting owner acceptance on [#1345](https://github.com/leamonline/Smarter-dog-bookings/issues/1345).
Date: 2026-11-30
Plan: [Architecture Evolution Programme](../../plans/active/2026-11-30-architecture-evolution-programme.md)
Evidence: [AE-00 discovery](../../research/2026-11-30-ae-00-architecture-discovery.md)

## Context

The system is one React SPA, one Supabase project, 31 Deno Edge Functions and
one PostgreSQL database that holds booking authority (ADR 001). Release
controls and agent governance are strong. AE-00 found the main structural
gaps: side effects leave the database through fire-and-forget `pg_net` calls
with no durable record; privileges are broader than callers need; server-side
failures are not reported; and change risk concentrates in a few large shared
files. The #603 roadmap deliberately excluded a generic queue from Tranche B.

## Decision

1. **Keep the shape.** The target is a modular monolith on the existing stack. No microservices, broker or second datastore unless a later ADR shows the PostgreSQL-native option cannot meet a measured need.
2. **PostgreSQL stays the authority** for booking rules (ADR 001) and becomes the record of background work. Durable processing means a database-recorded job with claim, attempt history and the `accepted`/`rejected`/`unknown` outcomes of ADR 003; `unknown` is never retried automatically. The exact mechanism (own table or `pgmq`) is decided in AE-03.2.
3. **Incremental only.** Each workstream starts with a read-only inventory, then small pull requests that pass the programme gates. Expand/contract changes span separate pull requests (ADR 006).
4. **Boundaries are enforced by checks**, not convention: module import rules, typed RPC contracts and parity fixtures, each introduced as a ratchet.
5. **This ADR does not reopen the #603 `STOP`** and authorises no production change.

## Consequences

- A generic job mechanism becomes acceptable in principle, which the #603 roadmap did not allow. The owner should accept that explicitly.
- Some work slows: grant revocations and job migration go one path at a time.
- New infrastructure proposals must first beat the boring option in writing.
- If rejected, AE-03 narrows to inventory and per-path hardening, and the rest of the programme still stands.
