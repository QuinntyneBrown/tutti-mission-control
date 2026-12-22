# 040 — Show live counts and machines

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

## Goal

Load the default Live tiles from authorized reads. Check late samples, target details, machine filters and active versus waiting counts.

## Requirements

- [L2-009](../specs/L2.md#l2-009-record-telemetry-once-and-preserve-observation-order) — Record telemetry once and preserve observation order
- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) — Explain machine availability and job counts
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard
- [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval) — Protect telemetry at collection and retrieval

## Design

- [Record Tutti observations](../detailed-designs/telemetry/record-observations/README.md)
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

[Parent epic](026-mission-control.md) · Build on 039 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/live.test.mjs verifies a late queue event, running and waiting totals, machine details and tile order.
