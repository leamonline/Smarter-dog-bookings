# Completed implementation plans

This directory is the durable completion record for plans created under the
current planning standard.

No current-standard plans had completed at the point this directory was
introduced on 9 August 2026. Earlier completed plans remain in
[`../../archive/superpowers/plans/`](../../archive/superpowers/plans/) so their
links and history are preserved.

When a plan completes:

1. verify its definition of done and record the evidence;
2. move the file from `../active/` without rewriting its original decisions;
3. link the closing pull request and release evidence; and
4. update the issue and changelog.

## AE-08.2 (2 December 2026)

Moved, because the work is merged:

- [`2026-10-24-drop-large-dog-slots.md`](2026-10-24-drop-large-dog-slots.md) — [#1077](https://github.com/leamonline/Smarter-dog-bookings/pull/1077) merged 24 October 2026 (`e138ae69`). Production apply [run 40100364743](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/40100364743). The plan's last paragraph was waiting on that merge.

The other plans in [`../active/`](../active/) were read and left. Each still names unfinished work or an open acceptance gate (for example the domain-routing staff-device check, the late-cancellation owner acceptance, the production-workflow wrong-ref smoke record, and the same-day no-show live check), or the plan was superseded and its replacement is already filed. A superseded plan whose own work did not merge stays where it is.
