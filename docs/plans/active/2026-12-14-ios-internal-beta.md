Status: Active
Issue: #1505
Base: main db475066
Last verified: 2026-12-14
Owners: iPhone booking UI and archive configuration
Dependencies: None

## Goal and scope

Let one named internal tester exercise existing booking actions. Ordinary Release currently hides multi-dog selection and rescheduling, and cancellation is only wired into sample or staging routes. Preserve staff roles, normal rollout and the walk-in rule. Exclude payment activation, reminder delivery and unfinished preferences.

## Architecture and sequence

1. Have the internal workflow supply a SHA-256 fingerprint of a single customer auth UUID. Never put the identifier or contact details in source. Require both a matching session and a positive booking switch response. The ordinary switch alone can also mean everyone.
2. Connect CustomerShell, BookGroomView and the existing CancelSheet. Retain the existing database commands, RLS and eligibility rules. The fingerprint controls presentation only. No schema or API change.
3. Test missing, mismatched, failed and revoked access. Verify ordinary Release and internal archives independently. Document the workflow in the iPhone contract.

## Risks, verification and rollout

Run Swift package tests and Xcode Cloud. With synthetic staging accounts verify single and multi-dog confirmation, move, cancel, refresh and account switching. Compare the resulting visits and payment state. Record only sanitised outcomes. Require review and the existing staging checks before live use. Keep distribution limited to the named internal tester. Confirm the customer identity and obtain separate permission for live configuration. Disable booking access and expire the internal build to withdraw it. Existing writes persist.

## Checkpoint

Discovery at db475066 on 2026-12-14. No hosted changes. Follow #1505 for the candidate and evidence.
