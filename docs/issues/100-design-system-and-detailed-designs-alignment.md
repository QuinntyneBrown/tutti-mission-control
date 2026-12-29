# 100 — Extract updated design system and align detailed designs with the 12-column mocks

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Extract the 12-column in-place dashboard grid tokens, contrast pairings, cleaned stylesheets, and dedicated component pages (`Tile grid`, `Edit toolbar`, `Card settings`) from `docs/mocks/` into `docs/design-system/`, and align the affected software detailed designs, PlantUML diagrams, and `L2.md` status notes with the updated HTML mocks.

## Requirements

- [L1-007](../specs/L1.md#l1-007-customize-the-dashboard-for-each-board) — Customize the dashboard for each board
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC1, AC10–14, AC18)
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC5–7)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1–9)
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC1–5)
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently (AC1–6)

## Design

- [Tutti design system](../design-system/README.md)
- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)
- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)
- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Review a recorded run](../detailed-designs/telemetry/review-run/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start — N/A — journeys were updated for the 12-column in-place grid in slice 096
- [x] 3. Magic Patterns design confirmed (UI) — updated in `dwmg5h7uEto7UKdTWDrc7E` (issues 095–099)
- [x] 4. HTML mocks match the design (UI) — updated in slices 097–099 and re-verified with `check_mocks.py`
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

Follows epic [095](095-twelve-column-grid-alignment.md) and slices [096](096-twelve-column-grid-specs.md)–[099](099-card-settings-and-pattern-mocks.md).

Scope:
- Add `--layout-dashboard-gutter` and `--layout-dashboard-row-unit` to `docs/design-system/tokens/tokens.css`, regenerate `tokens.json`, extend `contrast-pairs.json`, and remove unused legacy `.layout-plan*` / `[data-placement="..."]` CSS rules.
- Update foundations (`layout`, `responsive`, `elevation`, `accessibility`), add `components/tile-grid.html`, `components/edit-toolbar.html`, and `components/card-settings.html`, update `components/dashboard-canvas.html`, patterns (`mission-control`, `dialogs-and-overlays`, `navigation`), shared nav across all 121 pages, `index.html`, and `README.md`.
- Align `boards/manage-boards`, `telemetry/configure-tiles` (with diagrams), `telemetry/monitor-jobs` (with `sequence-restore-layout.puml`), `telemetry/edit-layout`, `telemetry/review-run`, and `docs/detailed-designs/README.md`.
