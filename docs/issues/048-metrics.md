# 048 — Configure metrics independently

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Configure chart, table and list separately. Restore choices after reload and verify synchronized values at the selected time.

## Requirements

- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently

## Design

- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)
- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)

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

[Parent epic](026-mission-control.md) · Build on 047 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/layout.test.mjs checks independent configurations after reload, accepts exactly 500 metric IDs and rejects 501 or unknown metrics.
