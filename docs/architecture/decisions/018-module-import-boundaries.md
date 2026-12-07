# ADR 018: Import boundaries for `src/`

Status: **Proposed**. Not accepted. Leam decides whether this record stands. Acceptance is required before the warn-level check becomes an error, and before any file is moved to satisfy it. This record authorises no refactor, no migration and no production change.
Date: 2026-12-02
Depends on: [ADR 016](016-architecture-evolution-programme.md) (incremental modular monolith; boundaries enforced by checks)
Issue: [#1349](https://github.com/leamonline/Smarter-dog-bookings/issues/1349) (AE-04.1 module map, AE-04.2 warn-first ratchet)
Evidence: [Module map](../module-map.md), counted at `main@5fc5ba2f93245a30eab98a898830de7b8d8b60a2`

## Context

The staff dashboard and the customer portal are one React application under `src/`. The largest files (`BookingWizard.tsx`, `rpc.ts`, `engine/today.ts`, `useBookings.ts`) are shared by several product areas, so a change in one area moves through files that also serve the others. [#1349](https://github.com/leamonline/Smarter-dog-bookings/issues/1349) asks for named domains — booking, capacity, customers, messaging, payments, reporting and staff day — and for a lint ratchet that warns on new cross-boundary imports before it fails them.

The folders that exist today are technical layers (UI, hooks, data access, pure engine), not those domains. The import graph of the 619 production files is recorded in the module map. 62 import statements cross the layering the rest of the tree already follows: UI reaching past `supabase/hooks` into repositories, transforms and `rpc.ts`; `src/` importing `supabase/functions/_shared`; two UI hooks importing a component module; `constants` and `types` importing each other.

`no-restricted-imports` is already an error on `src/components/**` for the Supabase client (Debt #12). In flat config a later block replaces that rule's options, so a second `no-restricted-imports` setting would either drop the error or raise the new boundaries to an error. Raising them to an error would fail `npm run lint` on the 62 current imports. Specifier globs also cannot tell `src/hooks` from `src/supabase/hooks` when the importing file sits at a different depth. A new ESLint plugin dependency was not added.

The Architecture Evolution programme says module moves wait until the RPC contracts are typed, so the same file is not moved twice. AE-04.3 (splitting `rpc.ts`, then the largest component) stays out of this decision.

## Decision (proposed)

1. **Layers first.** Until files move, the enforced boundary is the top-level area matrix in the [module map](../module-map.md). `shell` may import the rest of `src/`. `components` may import `supabase/hooks` and may not import the client, repositories, transforms, `rpc.ts` or `src/data`. `engine` may import `engine`, `constants`, `types` and `utils`. The full matrix is the one the script and the lint both read (`scripts/moduleBoundaries.mjs`).
2. **Domains are names, not folders yet.** The module map records which paths are the primary home of each domain in #1349. Domain-to-domain import rules wait until a move puts each file in one domain folder.
3. **Warn, and leave the 62 imports where they are.** `smarter-dog/import-boundaries` reports them as warnings. `npm run lint` does not treat warnings as failures. Tests, `src/test/` and `src/security/` are exempt. The Debt #12 client ban stays an error on its own rule.
4. **An error-level ratchet is a later change.** It waits until this ADR is accepted and the 62 imports are either listed as exceptions or removed by a behaviour-preserving move. That move also waits on the programme's contract-typing order and on a separate go-ahead for the move.
5. **No application code moves in the change that introduces the warning.**

## Consequences

- A new import that breaks the matrix shows up in lint output and can still merge while the rule is a warning. That is the warn-first step #1349 asks for.
- The current `main` lint stays green: the new findings are warnings, and the client-import error is unchanged.
- The Edge `_shared` imports in the engine and the reminder templates remain the single copy of those rules. The warning records the cross-runtime edge. Deleting the import would mean a second copy of the rule, which this decision does not ask for.
- Accepting this ADR adopts the matrix as the boundary. It does not approve splitting `rpc.ts` or moving components.

## Alternatives considered

- **`no-restricted-imports` alone.** Already in the ESLint setup, and used for Debt #12. It cannot sit beside that error at a different severity, and its patterns do not resolve relative paths, so `../hooks` means a different folder from different files.
- **`eslint-plugin-import` or `eslint-plugin-boundaries`.** A new dependency. Rejected for this step.
- **Fix the 62 imports in the same change.** A behaviour-preserving move is AE-04.3. Doing it here would touch screens and the booking write path while other feature branches are open.

## Owner decision

Leam accepts this ADR, or sends it back with changes to the matrix, before the warning becomes an error.

The edges most likely to change in that review are:

- whether a component may import a repository, `transforms.ts` or `rpc.ts` (39 imports do this today);
- whether `src/` may import `supabase/functions/_shared` (14 imports), given those files are the shared copy of channel and confirmation rules;
- whether `engine` may import the data layer (2 imports).
