# Offline customer booking trial

Status: Draft
Issue: #1588
Base: main at 7a3d427e
Last verified: 2026-12-22
Owners: experiments/booking-trial
Dependencies: None for offline work
Related requirements: FLOW-03
Related ADRs: None accepted for hosted integration

## Goal

Review a group booking and cancellation with fictional dogs without exposing a live command.

## Why

The customer needs to see exactly which dogs would be affected before agreeing.

## Current behaviour

The public connector provides calendar suggestions and portal links. The trial is independent of the public and staff routes.

## Desired behaviour

A synthetic customer can review a visit and cancel the whole group. A failed second row leaves no partial change.

## Scope

Standalone local tests, a terminal walkthrough and a self-contained preview resource.

## Non-goals

No hosted authentication, deployment, live data, notifications, payments or changes to existing tools.

## Relevant code

See experiments/booking-trial/README.md and src/engine/capacity.ts.

## Architecture

Use the shared capacity code, synthetic signed sessions and a disposable SQLite database. Serve the generated preview separately with no access to the command harness.

## Data/database changes

No shared database changes. Local records disappear at exit.

## API changes

The isolated stdio preview offers one read-only tool. No hosted API changes.

## UI changes

Show grouped slots and separate review, confirmation, expiry and cancellation screens.

## Security/privacy considerations

Only the trusted local test caller can confirm. Never expose the synthetic issuer or local commands to a network. Keep hosted access disabled.

## Dependencies

Install the trial dependencies separately and build the engine from a trusted checkout.

## Risks

Single-process tests cannot prove PostgreSQL concurrency. The preview simulates local state. Host rendering remains unverified.

## Migration/rollout

No migration or rollout. Remove the experiment directory to discard the trial.

## Implementation sequence

Build the engine, generate examples, run the offline tests and review the host separately.

## Testing

Follow the README. Verify row rollback, owner isolation, duplicate confirmation, cancellation, expired reviews, website time parity and resource isolation.

## Observability

Retain aggregate test results only. No hosted telemetry.

## Documentation updates

See the experiment README and Deployment-review.md.

## Definition of done

The isolated tests pass, the preview has no live capability and no deployment settings are changed.

## Open questions

Which approved staging identity provider and callback can enforce narrowly scoped access? Resolve separately before integration.
