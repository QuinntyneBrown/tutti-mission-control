# 111 — Implement pointer drag-to-move with snap-target ghost preview and downward collision reflow

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

Let owners drag card move handles across the 12-column grid with a snapped ghost preview and automatic downward collision reflow, restoring prior coordinates if cancelled or dropped invalidly.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC3)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Tile grid component](../design-system/components/tile-grid.html)
- [Drag and snap ghost mock](../mocks/dialogs/layout/drag.html)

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

- Implement pointer-capture drag (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) on `.tile-card__handle` (`>= 768 px`) inside `frontend/src/app/dashboard/`. Place any new helper/state type in its own file (one type per file per `tests/source-layout.test.mjs`).
- Clamp target `(x, y)` to `0..12-w` and `0..∞`, display `.tile-grid__ghost` (`Col X · Row Y · W×H`) and `[data-dragging="true"]`, and run live downward `resolveCollisions` previewing reflow without overlap.
- Push a single undo snapshot on drop if coordinates changed; restore pre-drag coordinates on `Escape`, `pointercancel`, or invalid drop.
- Add Playwright acceptance tests verifying drag-to-move, ghost preview, zero overlap after reflow, undo, and `Escape` cancel.
- Advances Rank 30 toward `82%`.
