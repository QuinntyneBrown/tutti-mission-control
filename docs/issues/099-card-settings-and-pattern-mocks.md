# 099 — Update Card settings mocks, design system patterns and gallery checks

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 1 day

## Goal

Update the card settings and telemetry configuration HTML mocks to show the focused Card settings modal over the in-place 12-column edit grid, and refresh the design system documentation and offline gallery index so every link, pattern, and contrast check passes.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC1, AC10, AC14, AC17–18)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1–2, AC6)
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC1–5)
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently (AC1–6)

## Design

- [Magic Patterns — Mission Control · Home board](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT)
- [Mission Control pattern guide](../design-system/patterns/mission-control.html)
- [HTML gallery](../mocks/index.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A — covered by slice 096
- [x] 2. Journeys updated at start — N/A — covered by slice 096
- [x] 3. Magic Patterns design confirmed (UI) — updated in `dwmg5h7uEto7UKdTWDrc7E`
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written — N/A — covered by slice 096
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](095-twelve-column-grid-alignment.md) · Depends on [098](098-in-place-edit-mocks.md).

Scope of Card settings mock, design system, and gallery updates:

- Update the card settings and telemetry configuration HTML mocks under `docs/mocks/dialogs/layout/`: `configure.html`, `table.html`, `list.html`, `source.html`, `presentation.html`, `swap.html`, `bucket.html`, `resolution.html`, `title.html`, `long-title.html`, `empty-metrics.html`, `limit.html`, `maximum.html`, `duplicate.html`, `invalid-definition.html`, `invalid-format.html`, `invalid-metric.html`, `invalid-scope.html`, `invalid-settings.html`, `repeated-id.html`, `metrics-changed.html`, `restore.html`, `summary-only.html`, `label-collision.html`, `two-charts.html`, and `in-review.html` so each renders the focused **Card settings** dialog (`Card title`, `Column 1–12`, `Row 1+`, `Width 2–12`, `Height 2+`, quick width presets `4 / 6 / 7 / 8 / 12 (Full)`, Events filter or Telemetry configuration, and `Delete card`) over the in-place 12-column edit grid.
- Update [docs/design-system/patterns/mission-control.html](../design-system/patterns/mission-control.html) and relevant component pages in `docs/design-system/` to document the 12-column guttered dashboard grid, in-place Edit toolbar, inert read-only card chrome, resize handles, and Card settings modal.
- Refresh `docs/mocks/manifest.json`, `docs/mocks/index.html`, `docs/mocks/README.md`, and [docs/design-iterations/077-series.md](../design-iterations/077-series.md), then verify `tests/series-design.test.mjs`, `tests/mission-patterns.test.mjs`, `tests/design-gallery.test.mjs`, and `scripts/check_contrast.py`.
