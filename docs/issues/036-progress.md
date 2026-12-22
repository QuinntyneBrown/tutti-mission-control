# 036 — Follow claimant history

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

Follow the receipt to run details. Accept only legal claimant updates, cap result size and distinguish claimant from execution host.

## Requirements

- [L2-003](../specs/L2.md#l2-003-record-progress-and-outcomes) — Record progress and outcomes
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard

## Design

- [Report progress and outcomes](../detailed-designs/execution/report-progress/README.md)
- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)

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

[Parent epic](026-mission-control.md) · Build on 035 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/progress.test.mjs verifies queued references, duplicate reports, illegal transitions, credential ownership and ordered details.
