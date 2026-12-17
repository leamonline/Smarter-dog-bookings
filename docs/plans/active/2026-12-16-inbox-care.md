Status: Active
Issue: Owner request, related #1522
Base: origin/main 1196fc4b
Last verified: 2026-12-16
Owners: Inbox, staff dog and visit views, database
Dependencies: None
Related requirements: Owner approval of private grooming notes and welfare alerts
Related ADRs: None

## Goal
Review a customer's grooming or safety request in context and deliberately attach it to the right dog or visit.
## Why
Staff need to distinguish a one-off cut from a continuing instruction or safety concern.
## Current behaviour
Manual profile editing and a separate extraction shortcut coexist. Existing dog fields can reach customers or reply generation.
## Desired behaviour
Suggest locally. Staff edit, choose dog and scope, dismiss or approve. Show saved alerts when booking and grooming. Allow undo.
## Scope
Staff inbox and care visibility on dog, appointment, new booking and Today.
## Non-goals
Changing outbound automation, customer data, scheduling rules or existing free-text notes.
## Relevant code
ThreadPane, CustomerContextPanel, DogSearchSection, BookingDetailModal, DogCardModal and TodayView.
## Architecture
Match inbound phrases locally. Use independent review state and fetch private data only for displayed dogs.
## Data/database changes
Append staff_dog_care with staff RLS and source and visit checks. Null booking means standing. Delete with the visit, never promote it.
## API changes
Typed client reads, inserts and deletes. No customer API changes.
## UI changes
Private review below the source message and separate welfare emphasis.
## Security/privacy considerations
No customer reads, assistant prompt changes, draft persistence, note logging or hosted data tests.
## Dependencies
Existing authenticated staff role, linked conversation, active dog and optional live booking.
## Risks
Heuristics miss or misclassify requests. Let staff review manually and correct the category. Reject stale associations.
## Migration/rollout
Apply the additive migration before releasing the client. Roll back UI first and retain approved data.
## Implementation sequence
Verify policies, implement local suggestions and approval, connect staff views, exercise synthetic workflows.
## Testing
pgTAP row assertions, component and logic tests, responsive smoke tests and repository checks.
## Observability
Show inline read and write failures. Do not send message contents to analytics.
## Documentation updates
Update migration notes and design system.
## Definition of done
Verify saved rows, staff privacy, scope isolation, dismissal, undo and release checks.
## Open questions
Hosted promotion remains separate.

## Local checkpoint, 16 December 2026

The implementation uses local phrase matching and quotes the inbound sentence for review.
Existing manual profile edits remain separate. The Inbox no longer offers the automatic
profile update shortcut. Care is stored separately because profile fields can feed
customer reads and reply generation. A second migration addresses an existing
direct anonymous grant uncovered by the inbox authorisation regression in pgTAP 273.
It leaves the authenticated staff path unchanged.

The disposable local database passed 119 pgTAP files including all 14 new assertions.
The generated public types matched the CI-pinned generator. The app build, type
check, lint, docs and migration checks passed. The original full Vitest run passed
and the final focused run passed 72 tests. Both Playwright viewport suites passed
23 tests in Chromium. The approval and rotation test passed again after the
repository mapping change with a fresh offline build. A non-fixture build cannot
run the Sarah demo test. Hosted rollout and physical device verification remain open.
