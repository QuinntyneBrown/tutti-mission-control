# 118 — Add telemetry series editor (presentation, source, interval, ordered metrics and live preview) to Card settings

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.45 day

## Goal

Configure a telemetry card's presentation (`Chart`, `Table`, `List`), source (`Follow dashboard` or paired machine), summary interval (`1 minute` / `5 minutes`), ordered metrics, and live `Tile preview` inside Card settings.

## Requirements

- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC2–3)
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently (AC1–3, AC6)

## Design

- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)
- [Card settings component](../design-system/components/card-settings.html)
- [Configure chart mock](../mocks/dialogs/layout/configure.html)
- [Table settings mock](../mocks/dialogs/layout/table.html)
- [List settings mock](../mocks/dialogs/layout/list.html)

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

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [116](116-card-settings-modal-title-and-geometry.md).

Implementation scope:

- Embed `.series-editor` (`telemetry.css`) inside `CardSettingsModal` (one file per type for any new series-draft model per `tests/source-layout.test.mjs`):
  - `Presentation`: `Chart`, `Table`, or `List`.
  - `Source`: `Follow dashboard` or a paired board machine.
  - `Summary interval`: `1 minute` or `5 minutes` (shown for `Table` and `List`).
  - `Metrics in display order`: checkboxes plus keyboard `Move up` / `Move down` reorder controls.
  - Live `.series-editor__preview` (`Tile preview`) clarifying only this card changes until `Save layout`.
- Remove the legacy inline `dashboard__settings` fieldset from `frontend/src/app/dashboard/dashboard.html` and migrate `tests/layout.test.mjs` to open `Card settings`.
- Add Playwright acceptance tests verifying independent per-instance presentation, source, summary interval, and metric order survive undo, save, and reload.
- Advances Rank 7 toward `84%`.
