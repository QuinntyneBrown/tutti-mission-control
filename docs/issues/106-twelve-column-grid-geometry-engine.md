# 106 — Implement the 12-column grid geometry, collision reflow and undo/redo engine

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.4 day

## Goal

Provide a deterministic, pure TypeScript geometry, collision-resolution, next-slot finder, and undo/redo history engine for the 12-column unlimited-row dashboard grid.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC2–3, AC5–7)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Tile grid component](../design-system/components/tile-grid.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (pure TypeScript geometry module, no UI change)
- [x] 4. HTML mocks match the design (UI) — N/A (pure TypeScript geometry module, no UI change)
- [x] 5. Design system updated (UI) — N/A (pure TypeScript geometry module, no UI change)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: none (independent).

Implementation scope:

- Add pure TypeScript modules under `frontend/src/app/dashboard/` (one file per type per `tests/source-layout.test.mjs`):
  - `tile-rect.ts` — `TileRect` interface (`x`, `y`, `w`, `h`).
  - `grid-geometry.ts` — default 4-card board (`Job counts 0,0,7,4`, `Machines 7,0,5,4`, `Runs 0,4,7,4`, `Events 7,4,5,4`), `clampRect`, deterministic downward `resolveCollisions`, and row-major `findNextSpot`.
  - `layout-history.ts` — `LayoutHistory` class (`push`, `undo`, `redo`, `canUndo`, `canRedo`, `reset`).
- Keep geometry invariant: `0 <= x <= 11`, `2 <= w <= 12`, `x + w <= 12`, `y >= 0`, `h >= 2`, zero overlapping pairs after `resolveCollisions`.
- Add fast Node acceptance tests covering 6-wide rows (`w=2`), cascading downward collisions, row-major gap filling, clamping edge cases, and undo/redo branching.
