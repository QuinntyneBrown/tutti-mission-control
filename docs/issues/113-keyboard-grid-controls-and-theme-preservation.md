# 113 — Add keyboard Arrow move, Shift+Arrow resize, live announcements and theme-preserving edits

**Status:** Completed · **Type:** Slice · **Journey:** J01, J02 · **Effort:** 0.4 day

## Goal

Enable keyboard Arrow moving and `Shift+Arrow` resizing on focused card handles with polite live-region announcements while preserving unsaved layout drafts, undo history, and focus across dark/light theme switches.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC10, AC13–14, AC18)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC4)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Tile grid component](../design-system/components/tile-grid.html)
- [Keyboard reorder mock](../mocks/dialogs/layout/keyboard.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issue 098)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issue 098)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [110](110-inert-card-chrome-and-grid-ruler.md).

Implementation scope:

- Handle `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown` (move 1 cell) and `Shift+Arrow*` (resize `w: 2–12`, `h: 2+`) on `.tile-card__handle` in `frontend/src/app/dashboard/` with `resolveCollisions`, undo snapshot, and retained focus on the moved/resized handle.
- Render a polite `role="status"` `[data-grid-announcement]` live region announcing updated `(column, row, w×h)` coordinates.
- Verify switching dark/light theme during Edit mode or inside open dialogs preserves unsaved drafts, undo stack, entered values, and focus.
- Add Playwright acceptance tests plus WCAG 2.2 AA axe checks across `320`, `768`, and `1280` px in both themes.
- Advances Rank 27 toward `90%` and Rank 30 toward `92%`.
