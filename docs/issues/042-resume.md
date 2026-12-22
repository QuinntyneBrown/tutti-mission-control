# 042 — Resume bounded live reads

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

## Goal

Interrupt delivery, retain last update time and pause commands. Resume from the sequence cursor without duplicates and bound browser buffers.

## Requirements

- [L2-009](../specs/L2.md#l2-009-record-telemetry-once-and-preserve-observation-order) — Record telemetry once and preserve observation order
- [L2-014](../specs/L2.md#l2-014-bound-dashboard-work-and-resume-live-updates) — Bound dashboard work and resume live updates
- [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval) — Protect telemetry at collection and retrieval

## Design

- [Record Tutti observations](../detailed-designs/telemetry/record-observations/README.md)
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

[Parent epic](026-mission-control.md) · Build on 041 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/live.test.mjs interrupts a scheduled poll, checks disabled commands and resumes at the previous sequence without duplicates.
