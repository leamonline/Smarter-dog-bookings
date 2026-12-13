Status: Active
Issue: Sentry 166957358 and 161936479 (related #1346)
Base: main abaac35f
Last verified: 2026-12-13
Owners: Customer web auth and booking reads
Dependencies: None
Related requirements: Customer ownership and server-owned booking policy
Related ADRs: None

## Goal and scope
Keep customer dog and policy reads bound to the current linked session. Preserve staff separation, server authority and grants. No hosted changes.

## Evidence and sequence
1. Reproduce stale bootstrap and delayed link races with synthetic sessions. Check the existing same-user refresh protection.
2. Make auth events authoritative, invalidate superseded work and time out restoration and linking. Check the SDK bearer at REST dispatch.
3. Scope wizard reads to the linked owner. Separate safe error copy from diagnostic categories. Retry temporary policy failures and label incomplete availability.
4. Exercise component, booking and permission suites and [local journeys](../../customer-journey-tests.md). Check type, lint, docs, migrations and build.

## Rollout and risks
Review stale account transitions, failed restores, sign-up, refresh and the 180-day calendar before release. Watch sanitised permission and server failures. Revert the frontend change if access regresses. Keep AE-01. Owner approval required before merge or deployment.

## Root-cause assessment

On 13 December 2026, three synthetic tests failed on the unmodified implementation at abaac35f. Resolving an old startup session after SIGNED_OUT resurrected the old user. Resolving it after SIGNED_IN replaced the new account. Signing out before the deferred link allowed the queued RPC to start. The existing run counter protected the completion of a link but did not establish which session was current. OTP verification could also set the user and linked record independently.

CustomerApp normally blocks routing while restoring or linking. The investigation did not show an unconditional anonymous read on a clean visit. The wizard singleton's connected flag checks configuration alone. Both the dashboard and wizard use dogsRepo. Supabase resolves the bearer asynchronously and can substitute its API key when the session disappears. The SDK test now exercises that path with synthetic credentials, without sending requests to a hosted service.

The November refresh fix (b3d024cf) kept a resolved screen mounted. The December hook extractions (6e52b5de and 82c604a4) retained one-shot policy loading and cancellation on unmount. Earlier tests resolved startup before simulating events, assumed a connected mock and even expected the raw dog repository message. They missed storage loss between render and dispatch. Browser history also retained display labels for a reschedule, so the wizard now requires the same human for those labels.

These mechanisms can cause failed reads, a misleading short calendar or stale UI. Neither the exact event order in the December Sentry reports nor unauthorised row access is established. The supplied production grants explain why anonymous requests would fail. AE-01 may have made a previously empty RLS result visible as a privilege error. It did not introduce the client race.

## Behaviour and verification

The customer auth hook owns restoration, expiry and linking. A bounded startup read loses to any newer auth event. Account changes remount the profile, signup and route subtree. A failed lookup is distinct from a successful lookup returning no match. A same-account refresh updates the bearer without discarding an in-progress booking. The customer client checks protected REST credentials at dispatch, including the linked owner for dogs and policy. This is a client guard only. RLS and the existing RPCs remain authoritative.

The calendar retains the existing first 28 days to browse during an outage. Pending and partial results do not state a configured limit. Network failures get two delayed retries and another attempt on reconnect. Unexpected denials and server errors use safe diagnostic categories. Manual retry remains available. No cancellation or rescheduling promise is inferred from the fallback.

Run `npm test -- customerSession useCustomerAuth.component customerBooking BookingWizard CustomerApp.loading useCustomerDashboardData wizardEntry dogsRepo`. Run the local journey procedure above and include tests 020 and 272 in the disposable project. Verify that real anonymous reads fail with 42501 and authorised owners can see only their own records.

## Separate follow-up for staging

The owner's evidence reports anonymous SELECT on staging dogs despite RLS. Before any alignment, separately review the target, migration ledger, table and default privileges against AE-01. Seek explicit owner approval to align staging with production and repeat the negative probes on disposable data. Do not grant anonymous access in production. This change contains no migration or hosted operation.
