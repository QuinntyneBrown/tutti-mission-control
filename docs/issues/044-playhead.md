# 044 — Synchronize playback and return to Live

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Build on 043 in the planned delivery order. Start with a failing acceptance test for the outcome above.
