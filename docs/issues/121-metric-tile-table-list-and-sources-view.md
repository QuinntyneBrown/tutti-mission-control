# 121 — Render custom titles, telemetry Table/List views and collapsible Sources breakdown in MetricTile

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.4 day

## Goal

Render custom card titles, downsampled `.telemetry-table` and `.telemetry-list` views, and collapsible `Sources` breakdowns in `MetricTile`, keeping `Chart` at full resolution with an accessible point table and bringing every owner journey to 100%.

## Requirements

- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC3)
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently (AC1–3, AC5–6)

## Design

- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)
- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)
- [Card settings component](../design-system/components/card-settings.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issue 099)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issue 099)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [118](118-card-settings-telemetry-series-and-preview.md), [120](120-metric-tile-downsampling-and-source-scoping.md).

Implementation scope:

- Update `frontend/src/app/metric-tile/metric-tile.ts`, `metric-tile.html`, and `metric-tile.scss` (separate `.ts`/`.html`/`.scss`, one type per file per `tests/source-layout.test.mjs`).
- Display `context().tile.title || context().label` as the card heading.
- Render `.telemetry-table` and `.telemetry-list` views using `metric-summary.ts` (slice [120](120-metric-tile-downsampling-and-source-scoping.md)) and `telemetry.css` classes (`.telemetry-reading`, `<details class="telemetry-sources"><summary>Sources</summary>…</details>`).
- Keep `Chart` plotting full-resolution samples with its accessible point table.
- Verify removing a tile releases unused feed consumers and late responses cannot populate a replacement instance.
- Add Playwright acceptance tests in both Live and Review plus a WCAG 2.2 AA axe scan in dark and light themes.
- Milestone: closing this slice updates [docs/journeys.md](../journeys.md) Rank 7 (`Compare telemetry tiles`) from `50%` to `100%` and updates the corresponding `%` assertion in `tests/twelve-column-spec.test.mjs` — bringing all 36 journeys to `100%`.
