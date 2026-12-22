# 045 — Replay across windows in either direction

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Build on 044 in the planned delivery order. Start with a failing acceptance test for the outcome above.
