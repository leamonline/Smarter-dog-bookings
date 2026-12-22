# Customer read pilot for ChatGPT

Status: Draft
Issue: #1588
Base: main at 7a3d427e38b74adc5a27b20b31c4350bfca3bf72
Last verified: 2026-12-22
Owners: customer access design and staging verification
Dependencies: #1589 for public tool improvements only
Related requirements: FLOW-03
Related ADRs: None accepted for this integration

## Goal

Let a linked customer review a suitable appointment for their own dogs, with the same choices as the website. Keep booking completion in the portal during the read pilot.

## Why

A day below the daily cap can still have no suitable seat. A customer also needs to know whether choosing a time actually reserved it.

## Current behaviour

On the base revision, mcp/booking.ts returns public dates and portal links. Draft #1589 is separate. On 22 December the staging connector returned 4, 5 and 6 January 2027, returned only 5 January for equal bounds, found no days for 9–10 January and rejected reversed bounds. Those results establish day filters only. Supabase project metadata matched the staging guard in scripts/run-hosted-pgtap.sh. The connector's backing project was not independently attested.

## Desired behaviour

Offer only times supported by a complete, current eligibility check. Explain that the customer must finish in the portal. For conflicts between a saved draft and a new date, offer a choice before continuing.

## Scope

This change records a proposed decision and a test procedure. Authentication experiments remain local. It does not alter the public tools.

## Non-goals

No hosted authentication, account changes, SQL, deployment, staff access, reservations, payments, writes, credentials in chat or messages to customers.

## Relevant code

Review src/components/customer/booking/SlotSelection.tsx, src/supabase/hooks/useCustomerAvailability.ts, src/engine/capacity.ts and src/engine/deposits.ts. Keep PostgreSQL authoritative. Use the existing public portal if the read path cannot reproduce the website rules.

## Architecture

### Proposed decision for review

Use a separate customer resource and a narrowly scoped server-side grant for each linked account. Keep public and staff connections separate. Reject forwarding a general website session to the model or relying on OAuth scope text alone. A wider token might otherwise reach existing APIs outside the agreed tool list.

Before implementation, record the accepted decision in an ADR. Verify issuer support for authorisation code with PKCE, registered callbacks, state binding and resource-specific access. Run sign-in and consent on the trusted website. Bind a verified identity to precisely one active customer. Reject staff, pending and ambiguous links. Check the signing key, issuer, single audience, authorised client, token lifetime, read scopes and current grant on every call. Revocation invalidates pending reviews. Do not replace a missing ownership check with an elevated credential.

## Data/database changes

None. With separately authorised synthetic accounts, verify enforcement at every reachable database and API boundary. Block activation if a read grant can be reused for unrelated REST, RPC, storage, Edge or write operations.

## API changes

Proposed tools only. List owned dogs with opaque references and display names. Resolve service and dog eligibility on the server. Return eligible drop-off times based on a complete snapshot. Prepare a short-lived review bound to account, session, selection, quote and allocation. Recheck it once and direct the customer to the portal. Never accept an owner identifier as an argument. A review cannot execute a command.

## UI changes

No runtime changes. Distinguish loading, empty, unavailable, expired and changed availability. Clear stale selections after edits. Display an explicit unreserved state. Keep a sign-in link when private tools are unavailable.

## Security/privacy considerations

| Risk | Required evidence |
| --- | --- |
| A second account supplies a dog reference | Deny mixed groups as a whole without disclosing which reference exists |
| A grant expires or is withdrawn | Deny the next call and invalidate pending reviews |
| A token has broader access than the customer authorised | Demonstrate isolation at the target resource and all other reachable APIs before enabling access |
| A slot disappears during review | Recheck eligibility and allocation, then return to selection on any mismatch |
| Required data is missing | Report unavailable and offer the portal. Never substitute an empty diary |
| A tool response leaks details | Restrict output fields, disable shared caching and omit identities, tokens and payloads from logs |

## Dependencies

The deployed staging connector exposes a date tool only. A verified synthetic tenant, approved identity design, isolated test issuer and a separately approved staging configuration are prerequisites for a hosted account test.

## Risks

The offline test issuer cannot demonstrate provider consent, direct API restrictions, account linking, database policies or revocation propagation. The local test rechecks a drop-off time only. It does not verify a price or exact seat assignment.

## Migration/rollout

No migration or rollout in this PR. Keep the customer resource disabled pending evidence. If a later trial fails, disable that resource, revoke trial grants and retain the existing portal and public calendar.

## Implementation sequence

1. Review this proposal independently of the public changes in #1589.
2. Verify identity-provider compatibility and record the accepted ADR with the explicit grant boundary.
3. Obtain exact approval for any hosted setup. Verify staging against the target guard and verify fixture provenance before accessing synthetic accounts.
4. Run read-only comparisons against identical portal and tool inputs. Stop on any difference.
5. Review evidence before a separate rollout decision. Any write capability requires a separate design and approval.

## Testing

Offline evidence on 22 December 2026 came from a separate local prototype. Its 16 tests passed with ephemeral signing keys and in-memory MCP sessions. Cases included foreign references, wrong audience, expired and revoked grants, incomplete data, stale reviews and replay. The website slot component also matched the offline time sets in 18 comparisons across three date labels, three dog groups and two service labels. These share one synthetic occupancy pattern. The two service labels do not establish service eligibility parity.

For the hosted trial, compare exact time sets, allocations and pricing on synthetic accounts A and B. Include a blocked seat, large dogs, two dogs at the daily boundary, 2–2–1 windows, closures, same-day extra slots, London midnight, unavailable dependencies and a changed slot. Repeat after switching accounts and revoking access. Verify website and iPhone sign-in remain unaffected. Record the environment, revisions and sanitised outcomes. No hosted account test has run.

## Observability

Use aggregate counts of outcomes, latency and failure categories only. Keep raw tool input, dog references, tokens and booking details out of telemetry.

## Documentation updates

This plan complements #1589. Record any accepted architecture separately before integrating private reads.

## Definition of done

For this design slice, review the access decision, staging evidence and unresolved gates. For a later hosted pilot, require zero cross-account disclosures, exact portal parity and verified revocation and rollback before enabling any private reads.

## Open questions

Can the selected issuer and API boundaries enforce a grant limited to this resource? Which proven synthetic fixtures can be used for the hosted comparison? Until both are resolved, keep the portal handoff.
