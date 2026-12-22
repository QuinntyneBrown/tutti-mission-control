# 038 — Recover interrupted submissions

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

Restart after a known submission and resume tracking. Stop on uncertain delivery and show inspection guidance without automatic resubmission.

## Requirements

- [L2-003](../specs/L2.md#l2-003-record-progress-and-outcomes) — Record progress and outcomes
- [L2-005](../specs/L2.md#l2-005-execute-work-through-the-home-connector) — Execute work through the home connector

## Design

- [Report progress and outcomes](../detailed-designs/execution/report-progress/README.md)
- [Run work through local Tutti](../detailed-designs/execution/run-work/README.md)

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

[Parent epic](026-mission-control.md) · Build on 037 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/connector.test.mjs interrupts a status read and a submission separately. Restart sends no second POST to Tutti. Run details includes inspection guidance.
