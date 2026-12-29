# 101 — Align owner journeys with updated designs and mocks

**Status:** Completed · **Type:** Documentation · **Journey:** J02 · **Effort:** 0.5 day

## Goal

Update [docs/journeys.md](../journeys.md) (ranks 6, 7, 27, and 30) to reflect the design and mock changes from issues 082, 091, 093, and 095–100 and lower completion percentages where the Angular/ .NET implementation still uses the legacy layout model.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently

## Design

- [Owner journeys](../journeys.md)
- [Tile grid](../design-system/components/tile-grid.html)
- [Edit toolbar](../design-system/components/edit-toolbar.html)
- [Card settings](../design-system/components/card-settings.html)
- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A — covered by issues 095–100
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A — covered by issues 095–099
- [x] 4. HTML mocks match the design (UI) — N/A — covered by issues 097–099
- [x] 5. Design system updated (UI) — N/A — covered by issue 100
- [x] 6. Detailed design written — N/A — covered by issue 100
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

Updates ranks 6 (`90%`), 7 (`50%`), 27 (`70%`), and 30 (`40%`) in [docs/journeys.md](../journeys.md) while keeping the no-heading table format from [issue 052](052-documentation.md) and all 36 ranked rows intact.
