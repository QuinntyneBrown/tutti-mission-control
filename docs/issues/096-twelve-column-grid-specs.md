# 096 — Update L1/L2 specs and journeys for the 12-column in-place grid

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 1 day

## Goal

Update the Mission Control specifications, journeys, detailed layout design, and prototype walkthrough so they describe the 12-cell-wide, unlimited-cell-high guttered card grid and in-place inert edit mode implemented in Magic Patterns.

## Requirements

- [L1-007](../specs/L1.md#l1-007-customize-the-dashboard-for-each-board) — Customize the dashboard for each board
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC12)
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC5–7)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1–9)
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Magic Patterns — Mission Control · Home board](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT)
- [Prototype walkthrough](../designs.md#compare-tiles)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — updated in `dwmg5h7uEto7UKdTWDrc7E`
- [x] 4. HTML mocks match the design (UI) — N/A — covered by sibling slices 097–099
- [x] 5. Design system updated (UI) — N/A — covered by sibling slices 097 and 099
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](095-twelve-column-grid-alignment.md)

Specific spec and design updates needed to align with Magic Patterns:

- **L2-006 AC12**: Replace the two-column rule from `768px` with the **12-cell-wide** grid from `768px` (collapsing to 1 column below `768px` without overwriting saved coordinates) with a small gutter between cards and unlimited vertical rows.
- **L2-011 AC5–7 & L2-016 AC1–9**: Specify explicit per-card `(x, y, w, h)` placement (`x` `0–11`, `y` `0..∞`, `w` `2–12` cells / up to 6 cards per row, `h` `2..∞` unlimited rows) with automatic downward collision resolution, small card gutters (not flush dividers), live interactive populated cards in Live mode, and **in-place Edit mode** (same dashboard transitioning in place with a sticky Edit toolbar, `1–12` column ruler, dashed cell backdrop, **inert read-only** card bodies, per-card move drag handle, corner/edge resize handle, Settings button opening Card Settings, Delete button, and keyboard arrow-key move / Shift+Arrow resize).
- **Journeys & Detailed Design**: Update [docs/journeys.md](../journeys.md) (ranks 7, 27, 30), [docs/detailed-designs/telemetry/edit-layout/README.md](../detailed-designs/telemetry/edit-layout/README.md) (replacing the modal `LayoutEditor` preview and 4-enum `Standard/Full width/Tall` span model with the 12-column `(x, y, w, h)` model, in-place inert edit chrome, and focused `CardSettingsModal`), and [docs/designs.md](../designs.md#compare-tiles).
