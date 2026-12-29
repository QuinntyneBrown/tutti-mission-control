# 120 — Compute playhead-clipped 1-minute and 5-minute summaries and source intersection for MetricTile

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.4 day

## Goal

Compute playhead-clipped 1-minute and 5-minute downsampled summary buckets (`latest`, `min`, `max`, unit, timestamp, freshness, and per-source contributions) and enforce dashboard-filter source intersection for `MetricTile`.

## Requirements

- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC3)
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently (AC1–3, AC5–6)

## Design

- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)
- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (pure TypeScript aggregation logic; UI rendering in slice 121)
- [x] 4. HTML mocks match the design (UI) — N/A (pure TypeScript aggregation logic; UI rendering in slice 121)
- [x] 5. Design system updated (UI) — N/A (pure TypeScript aggregation logic; UI rendering in slice 121)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [107](107-twelve-column-live-and-review-grid.md).

Implementation scope:

- Add pure TypeScript summary calculator under `frontend/src/app/metric-tile/metric-summary.ts` with each supporting interface/type in its own file (one file per type per `tests/source-layout.test.mjs`).
- Aggregate 1-minute and 5-minute buckets exposing `latest`, `min`, `max`, unit, source, observation timestamp, freshness (`Current` / `Partial` / `Stale` / `No measurement`), and per-source contributions.
- Clip strictly to `time <= referenceTime` so Review playback never leaks future observations.
- Intersect a tile's configured `source` with the active dashboard machine scope so a tile can never broaden the dashboard filter or expose another machine's readings.
- Add fast Node unit/acceptance tests covering 1-minute vs. 5-minute buckets, missing values staying missing, stale exclusions, playhead clipping, and source intersection.
- Advances Rank 7 toward `95%`.
