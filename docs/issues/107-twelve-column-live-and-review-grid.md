# 107 — Render the 12-column guttered Live and Review card grid with 1-column mobile collapse

**Status:** Completed · **Type:** Slice · **Journey:** J01, J02 · **Effort:** 0.5 day

## Goal

Render Live and Review dashboard cards on the 12-cell-wide, unlimited-row guttered card grid from 768 px and collapse them into one column below 768 px without overwriting saved `(x, y, w, h)` coordinates.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC12, AC18)
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC5–6)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC5)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Tile grid component](../design-system/components/tile-grid.html)
- [Live default mock](../mocks/pages/live/default.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issues 095–097)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issue 097)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [105](105-layout-api-twelve-column-schema.md), [106](106-twelve-column-grid-geometry-engine.md).

Implementation scope:

- Add `../docs/design-system/assets/layout-editor.css` and `../docs/design-system/assets/telemetry.css` to `frontend/angular.json` styles.
- Update `frontend/src/app/dashboard/tile.ts`, `layout.ts`, `dashboard.ts`, `dashboard.html`, and `dashboard.scss` (one file per type, separate `.ts`/`.html`/`.scss`) to render `.tile-grid-stage` → `.tile-grid-canvas` → `.console__tiles.tile-grid` with `.tile-grid__cell` binding `--col-start`, `--col-span`, `--row-start`, `--row-span` (1-indexed), 12 px gutters (`--layout-dashboard-gutter`), elevated `--color-bg-surface` cards, custom card titles, and 1-column collapse below `768 px` preserving saved coordinates.
- Remove legacy `.dashboard__wide` / `.dashboard__tall` classes and remove the temporary legacy `size`-only `POST` fallback in `backend/MissionControl.Api/Layouts.cs` so `POST /api/boards/{id}/layout` strictly requires `(x, y, w, h)`.
- Add Playwright acceptance tests at `360`, `767`, `768`, and `1280` px in dark and light themes confirming default `(7×4, 5×4, 7×4, 5×4)` placement, zero horizontal page overflow, and intact coordinates after narrow/wide resize.
- Advances Rank 30 toward `55%` and Rank 27 toward `85%`.
