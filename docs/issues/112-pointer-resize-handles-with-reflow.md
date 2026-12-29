# 112 — Implement east, south and corner resize handles with clamping and collision reflow

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.4 day

## Goal

Let owners resize cards in Edit mode using east, south, and southeast corner handles clamped to `2–12` columns and `2+` rows with live ghost dimensions and automatic downward collision reflow.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC3)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Tile grid component](../design-system/components/tile-grid.html)
- [Drag and resize mock](../mocks/dialogs/layout/drag.html)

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

- Add `.tile-card__resize--e`, `.tile-card__resize--s`, and `.tile-card__resize--se` handles on `.tile-grid__cell` when editing (hidden below `768 px` per `layout-editor.css`).
- Use pointer capture (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) to resize width `w` (`2..12`, `x + w <= 12`) and height `h` (`2..∞`) with live `.tile-grid__ghost` dimension readout and downward `resolveCollisions`.
- Push a single undo snapshot on pointerup if geometry changed; restore pre-resize coordinates on `Escape` or `pointercancel`. Keep one type per file per `tests/source-layout.test.mjs`.
- Add Playwright acceptance tests verifying east, south, and corner resize, minimum/maximum clamps, collision reflow, undo, and `Escape` abort.
- Advances Rank 30 toward `88%`.
