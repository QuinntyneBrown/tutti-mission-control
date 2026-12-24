# 097 — Update Live and Review HTML mocks to the 12-column guttered card grid

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Update the shared Mission Control grid stylesheets and all Live and Review HTML mocks so they render the 12-cell-wide, unlimited-cell-high card grid with small `12px` gutters and elevated rounded surface cards in both dark and light themes.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC1, AC12, AC14, AC18)
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC5–6)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC3, AC5, AC8)

## Design

- [Magic Patterns — Mission Control · Home board](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT)
- [Magic Patterns — Release Watch](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=ktzqMNGnqBXTypmW96b2KT)
- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Live HTML mocks](../mocks/pages/live/default.html) · [Review HTML mocks](../mocks/pages/review/default.html)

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

[Parent epic](095-twelve-column-grid-alignment.md) · Depends on [096](096-twelve-column-grid-specs.md).

Scope of stylesheet and HTML mock updates:

- Sync `docs/design-system/assets/mission-control.css`, `docs/design-system/assets/layout-editor.css`, and `docs/design-system/assets/job-count.css` with the updated Magic Patterns CSS (`console.css`, `layout-editor.css`, `job-count.css`):
  - Replace the flush `gap: 1px` 2-column `7fr/5fr` grid with `.tile-grid-stage` + 12-column `.tile-grid` (`repeat(12, minmax(0, 1fr))`, `--grid-gutter: var(--space-3)`, `--grid-row-unit: 5.25rem`).
  - Style `.tile-grid__cell` as elevated `--color-bg-surface` cards on `--color-bg-canvas` with `1px solid var(--color-border-default)`, `--radius-lg`, and `--shadow-1`, updating sticky `.console__head`, table headers, and chart point halos to `--color-bg-surface`.
  - Cap non-maximized `.job-count__graph` height (`7.5rem`) so chart axes and readouts fit cleanly inside 4-row cards even on tall multi-row dashboards.
- Update Live and Review HTML mocks under `docs/mocks/pages/live/*.html`, `docs/mocks/pages/review/*.html`, and `docs/mocks/notifications/layout-feedback/*.html` (including `default.html`, `long.html`, `tall.html`, `custom.html`, `single.html`, `maximized.html`, `missing-kind.html`, `unavailable.html`, and `series-*.html`) to wrap the grid in `.tile-grid-stage` and set `--col-start`, `--col-span`, `--row-start`, `--row-span`, and `(x, y, w, h)` tile JSON (default 4-card board: `Job counts` `7×4`, `Machines` `5×4`, `Runs` `7×4`, `Events` `5×4`).
- Verify light and dark themes, maximize/Escape restore, unbounded vertical scrolling on tall layouts (`long.html`), single-column responsive stacking below `768px`, and zero WCAG 2.2 AA / overflow regressions across `tests/dashboard-design.test.mjs`, `tests/review-design.test.mjs`, and `tests/monitoring-examples.test.mjs`.
