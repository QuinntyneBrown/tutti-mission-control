# 102 — Complete 12-column dashboard, Card settings and remaining journeys

**Status:** Completed · **Type:** Epic · **Journey:** J01, J02 · **Effort:** 8.25 days

## Goal

Implement the remaining aligned Angular and .NET behaviors from issues 082, 091, 093, and 095–100 in thin, independently verifiable slices (0.3–0.5 day each) to bring owner journey ranks 6, 7, 27, and 30 — and all 36 journeys in [docs/journeys.md](../journeys.md) — to 100%.

## Requirements

- [L1-001](../specs/L1.md#l1-001-manage-work-from-an-accessible-private-board) — Manage work from an accessible private board
- [L1-004](../specs/L1.md#l1-004-monitor-tutti-machines-and-jobs-live) — Monitor Tutti machines and jobs live
- [L1-007](../specs/L1.md#l1-007-customize-the-dashboard-for-each-board) — Customize the dashboard for each board
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently

## Design

- [Owner journeys](../journeys.md)
- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)
- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)
- [Tile grid](../design-system/components/tile-grid.html)
- [Edit toolbar](../design-system/components/edit-toolbar.html)
- [Card settings](../design-system/components/card-settings.html)
- [Dialog](../design-system/components/dialog.html)

## Slices

### Track A — Independent quick wins (0.9 day)

- [x] [103 Keep the selected Job counts table reading visible across resizes and keyboard navigation](103-job-counts-table-reading-visibility.md)
- [x] [104 Keep focused and invalid fields visible above dialog footers on short screens](104-dialog-focus-visibility-on-short-screens.md)

### Track B — Backend contract and pure geometry engine (0.9 day)

- [x] [105 Persist 12-column (x, y, w, h) geometry, card metadata and run filter in the layout API](105-layout-api-twelve-column-schema.md)
- [x] [106 Implement the 12-column grid geometry, collision reflow and undo/redo engine](106-twelve-column-grid-geometry-engine.md)

### Track C — 12-column Live/Review grid and in-place Edit mode (4.0 days)

- [x] [107 Render the 12-column guttered Live and Review card grid with 1-column mobile collapse](107-twelve-column-live-and-review-grid.md)
- [x] [108 Upgrade 12-column card maximize and restore with focus return](108-twelve-column-maximize-and-restore.md)
- [x] [109 Build the sticky in-place Edit toolbar with Add tile, Undo/Redo, Restore all and empty-draft guard](109-in-place-edit-toolbar.md)
- [x] [110 Render inert read-only card chrome, 1–12 column ruler, dashed backdrop and delete focus flow](110-inert-card-chrome-and-grid-ruler.md)
- [x] [111 Implement pointer drag-to-move with snap-target ghost preview and downward collision reflow](111-pointer-drag-move-and-snap-ghost.md)
- [x] [112 Implement east, south and corner resize handles with clamping and collision reflow](112-pointer-resize-handles-with-reflow.md)
- [x] [113 Add keyboard Arrow move, Shift+Arrow resize, live announcements and theme-preserving edits](113-keyboard-grid-controls-and-theme-preservation.md)
- [x] [114 Add Live settings 5-filter comparison disclosure and Review filter preservation](114-live-settings-filter-comparison-disclosure.md)
- [x] [115 Handle layout revision conflicts and failed saves in the Edit toolbar](115-layout-revision-conflict-and-retry-recovery.md)

### Track D — Card settings modal and telemetry tile upgrades (2.45 days)

- [x] [116 Create focused Card settings modal with title, 12-column geometry, quick width presets and delete](116-card-settings-modal-title-and-geometry.md)
- [x] [117 Add Events filter settings and unavailable-tile replacement to Card settings](117-card-settings-events-and-unavailable-repair.md)
- [x] [118 Add telemetry series editor (presentation, source, interval, ordered metrics and live preview) to Card settings](118-card-settings-telemetry-series-and-preview.md)
- [x] [119 Enforce the 500-identifier budget with field errors and previous-selection recovery in Card settings](119-card-settings-identifier-budget-and-recovery.md)
- [x] [120 Compute playhead-clipped 1-minute and 5-minute summaries and source intersection for MetricTile](120-metric-tile-downsampling-and-source-scoping.md)
- [x] [121 Render custom titles, telemetry Table/List views and collapsible Sources breakdown in MetricTile](121-metric-tile-table-list-and-sources-view.md)

## Notes

Journey targets in [docs/journeys.md](../journeys.md) when this epic closes:

- Rank 6 — Track live job counts: `90%` → `100%` (slice [103](103-job-counts-table-reading-visibility.md))
- Rank 27 — Manage work across devices: `70%` → `100%` (slices [104](104-dialog-focus-visibility-on-short-screens.md), [107](107-twelve-column-live-and-review-grid.md), [113](113-keyboard-grid-controls-and-theme-preservation.md), [116](116-card-settings-modal-title-and-geometry.md))
- Rank 30 — Arrange dashboard tiles: `40%` → `100%` (slices [105](105-layout-api-twelve-column-schema.md)–[115](115-layout-revision-conflict-and-retry-recovery.md))
- Rank 7 — Compare telemetry tiles: `50%` → `100%` (slices [108](108-twelve-column-maximize-and-restore.md), [116](116-card-settings-modal-title-and-geometry.md)–[121](121-metric-tile-table-list-and-sources-view.md))

Repository rules apply to every slice: one type per file in C# and TypeScript (`tests/source-layout.test.mjs`), separate `.ts`/`.html`/`.scss` files for Angular components, Tutti design tokens and BEM classes, failing acceptance test first, `npm test` green before pushing straight to `main`.
