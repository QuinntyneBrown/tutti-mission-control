# 044 — Synchronize playback and return to Live

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

## Goal

Seek, pause, change speed and jump to events with commands blocked. Restore selection and retry failed Live refresh before enabling writes.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods
- [L2-012](../specs/L2.md#l2-012-retrieve-and-interpret-archived-observations) — Retrieve and interpret archived observations
- [L2-013](../specs/L2.md#l2-013-replay-a-run-without-sending-commands) — Replay a run without sending commands
- [L2-014](../specs/L2.md#l2-014-bound-dashboard-work-and-resume-live-updates) — Bound dashboard work and resume live updates

## Design

- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Review a recorded run](../detailed-designs/telemetry/review-run/README.md)
- [Resume live updates and bound history reads](../detailed-designs/telemetry/resume-dashboard/README.md)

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

[Parent epic](026-mission-control.md) · Build on 043 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/live.test.mjs checks event stepping, a fault jump, failure on refresh and recovery without exposing commands during Review.
