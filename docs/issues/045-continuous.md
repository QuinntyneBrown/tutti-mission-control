# 045 — Replay across windows in either direction

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Cross adjacent intervals forward and backward without skipping boundary events. Retry a failed window from the last visible instant.

## Requirements

- [L2-014](../specs/L2.md#l2-014-bound-dashboard-work-and-resume-live-updates) — Bound dashboard work and resume live updates
- [L2-019](../specs/L2.md#l2-019-replay-history-in-either-direction-across-windows) — Replay history in either direction across windows

## Design

- [Resume live updates and bound history reads](../detailed-designs/telemetry/resume-dashboard/README.md)
- [Review a recorded run](../detailed-designs/telemetry/review-run/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Build on 044 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/live.test.mjs drives the browser clock backward at 2× and crosses a prefetched interval.
