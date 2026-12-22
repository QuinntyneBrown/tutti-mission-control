# 041 — Trace delays and faults

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Filter Events without altering counts. Open a run at the fault time, compare chart and table, then clear the selection.

## Requirements

- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) — Explain machine availability and job counts
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard

## Design

- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)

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

[Parent epic](026-mission-control.md) · Build on 040 in the planned delivery order. Start with a failing acceptance test for the outcome above.
