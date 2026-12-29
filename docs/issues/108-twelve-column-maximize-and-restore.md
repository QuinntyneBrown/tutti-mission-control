# 108 — Upgrade 12-column card maximize and restore with focus return

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.3 day

## Goal

Expand a single Live or Review card across the 12-column grid with `.tile-grid__focus` and restore the original grid and trigger focus via button, Escape, or card removal without mutating saved layout or filters.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC10)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC8)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Tile grid component](../design-system/components/tile-grid.html)
- [Maximized Live mock](../mocks/pages/live/maximized.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issue 097)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issue 097)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [107](107-twelve-column-live-and-review-grid.md).

Implementation scope:

- Update maximize chrome in `frontend/src/app/dashboard/dashboard.{ts,html,scss}` to use `.tile-grid__focus`, `[attr.data-maximized]`, and `[attr.data-focused="true"]` (spanning `1 / -1` on both axes while peers remain hidden).
- Return focus to the invoking Maximize button on Restore or `Escape`, or to the next available card if the maximized card is removed; verify saved coordinates/revision, Live/Review mode, filters, and playhead remain untouched.
- Add Playwright acceptance tests covering maximize/restore in both Live and Review modes and verifying no layout `POST` is sent.
- Advances Rank 7 toward `60%`.
