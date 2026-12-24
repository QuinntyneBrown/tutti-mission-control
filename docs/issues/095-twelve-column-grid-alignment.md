# 095 — Align specs and HTML mocks with the 12-column in-place grid

**Status:** Completed · **Type:** Epic · **Journey:** J02 · **Effort:** 7 days

## Goal

Update the Mission Control requirements, detailed designs, design system styles, and offline HTML mocks to match the updated Magic Patterns dashboard designs: a 12-cell-wide, unlimited-cell-high grid with small gutters between cards, live populated cards in Live mode, and in-place inert read-only cards with move/resize handles and settings/delete controls in Edit mode.

## Requirements

- [L1-007](../specs/L1.md#l1-007-customize-the-dashboard-for-each-board) — Customize the dashboard for each board
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently

## Design

- [Magic Patterns — Mission Control · Home board](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT)
- [Magic Patterns — Release Watch](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=ktzqMNGnqBXTypmW96b2KT)
- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [HTML gallery](../mocks/index.html)

## Slices

- [x] [096 Update L1/L2 specs and journeys for the 12-column in-place grid](096-twelve-column-grid-specs.md)
- [x] [097 Update Live and Review HTML mocks to the 12-column guttered card grid](097-twelve-column-live-mocks.md)
- [x] [098 Update Edit layout HTML mocks to in-place inert edit mode with card handles](098-in-place-edit-mocks.md)
- [x] [099 Update Card settings mocks, design system patterns and gallery checks](099-card-settings-and-pattern-mocks.md)

## Notes

Both Magic Patterns designs (`Mission Control · Home board` and `Release Watch` in file `dwmg5h7uEto7UKdTWDrc7E`) were updated to:

- Use a **12-cell-wide** desktop/tablet grid (`≥ 768px`, collapsing to 1 column `< 768px`) with **unlimited cells high** (fixed-height row units in an unbounded vertical scroll stage).
- Separate elevated surface cards with a **small `12px` (`--space-3`) gutter** and outer canvas padding rather than flush `1px` dividers, in both dark and light themes.
- Display live, interactive, data-populated cards in **Live mode** (and read-only archive cards in **Review**).
- Transition the **same dashboard in place** into **Edit mode** (no separate page or layout-editor modal): cards enter an **inert read-only state** (`inert` body + `Read-only` badge) behind active edit chrome providing a **move drag handle** (with `w×h` badge and snap-target ghost preview), **corner and edge resize handles** (`w` `2–12` cells, `h` `2+` unlimited rows), a **Settings** button (opening the focused Card Settings modal), and a **Delete** button.
