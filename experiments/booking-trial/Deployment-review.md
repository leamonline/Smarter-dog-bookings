# Smarter Dog customer authentication review

22 December 2026 · Issue #1588 · Draft PR #1590 · Decision pending

**Keep hosted access disabled.** The local trial exercises booking changes with synthetic dogs. It does not establish that the hosted identity service can grant the narrow access needed for a customer trial.

## Evidence

| Item | Observation | Consequence |
| --- | --- | --- |
| Staging project | Project reference btjnxvgkpdbfrrqxvkfj matched the repository target guard and prior project metadata | Recheck before any hosted work. The calendar response alone cannot attest its backend. |
| Repository settings | supabase/config.toml enables auth and gives https://smarterdoggrooming.co.uk as site URL and https://smarterdoggrooming.co.uk/admin as an additional redirect | These are checked-in values only. The customer portal links to https://smarterdog.co.uk/book. Verify intentional domain ownership and actual redirect behaviour before changing either. |
| Hosted settings | No scoped staging diagnostics credential in this session. The project guard disallows using the general connector as a substitute. | Issuer, grants, accepted redirects, client registration and provider capability remain unknown. No tenant or credential changes made. |
| Draft #1590 | GitHub CI and iPhone auth passed for a67dc5e6 | Covers the design PR only. The new code is local. |
| Offline trial | 35 tests, 18 website component comparisons and an interactive two-dog walkthrough passed | One occupancy pattern and a single SQLite connection. No hosted concurrency, payment, messaging, real login or pricing proof. |

## Authentication candidate

auth-review.mjs is a reviewable verifier for a proposed read-only resource. It is deliberately disconnected from both the synthetic issuer and any hosted route. It requires a pinned verification key and a trusted grant lookup. The candidate expects short-lived ES256 access tokens with an explicit resource, client, customer role and exactly two read scopes. This is a proposed contract, not a claim about current Supabase token format. If the issuer cannot meet it, stop and review the architecture. Never broaden the accepted token types as a workaround.

The evidence file contains no credentials. The audit checks evidence shape and explicit attestations. It cannot verify the truth of an attestation or deploy anything. Keep the hosted resource disabled until an independent reviewer verifies the following.

1. Use only a project-scoped read channel authorised for the staging authentication settings. Record the target, verified date, site URL, allowed redirects and whether the issuer supports the proposed code flow. Capture no user lists, provider secrets, private keys or tokens.
2. Identify the issuer, separate customer resource URL, registered client ID and exact client callback through their trusted configurations. The customer website redirect and the ChatGPT client callback have different roles. Do not guess one from the other.
3. Demonstrate authorisation code flow with PKCE S256, one-use state, exact callback matching, short expiry, signing key rotation and rejection of a second resource. Keep credentials and verification codes on the sign-in surface. A separate implementation is required for issuer integration and consent.
4. Verify that each synthetic account links to one active non-staff customer. The server must resolve every dog and booking from that identity. Prove immediate revocation and denial of unrelated API, database and storage access. Never pass a broad website session into chat.
5. Obtain separate approval before configuring a hosted client or deploying a read-only pilot. Verify the website and iPhone flows remain intact. On mismatch disable the new route, revoke test grants and keep the public handoff.

## Booking commands remain local

The MCP session can prepare a proposed create or cancellation. A separate local caller reads the canonical summary and accepts or declines. The host interface is a test double, not a deployed confirmation mechanism. The local extended grant is synthetic. No token issued by this kit should be trusted outside the process.

For a later implementation, preserve the existing customer RPCs in src/supabase/rpc.ts. Use create_customer_booking_group with p_booking_date and p_bookings, and cancel_customer_booking with p_booking_id and p_reason. The local identifiers and service labels are fixtures and must never be forwarded. The database determines the group, authoritative size, policy and final outcome. Do not deploy the SQLite schema or use dormant visit commands.

Before write review, verify canonical service identifiers and server quotes, current cancellation consequences, deposit routing, real confirmation binding, a durable replay and reconciliation strategy, and notification isolation. Exercise last-seat races from independent PostgreSQL connections and prove atomic rollback. Do not attempt blind retries on unknown commit results. Confirm the database receipt separately from notification delivery. No write rollout is authorised by this package.
