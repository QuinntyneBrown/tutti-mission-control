# 110 — Render inert read-only card chrome, 1–12 column ruler, dashed backdrop and delete focus flow

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

Transition dashboard card bodies into an inert read-only state behind active edit chrome (move handle, `w×h` size badge, `Read-only` badge, Settings, Delete) with the `1–12` column ruler, dashed cell backdrop, unavailable plugin placeholders, and safe delete focus transfer.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1–2, AC4, AC7)
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC4)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Tile grid component](../design-system/components/tile-grid.html)
- [In-place edit default mock](../mocks/dialogs/layout/default.html)
- [Unavailable plugin mock](../mocks/dialogs/layout/unavailable.html)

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

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [109](109-in-place-edit-toolbar.md).

Implementation scope:

- Render `.tile-grid-ruler` (`1`–`12`), `.tile-grid-backdrop` (dashed cells spanning current rows, hidden below `768 px`), `.tile-card__chrome` (`.tile-card__handle` with descriptive `aria-label`, `.tile-card__size` formatted `w×h`, `.tile-card__readonly`, Settings button, Delete button), and `[inert]="editing()"` on inner `.console__tile` bodies in `frontend/src/app/dashboard/dashboard.{ts,html,scss}`.
- Hide `.tile-grid__focus` during Edit mode; ensure outside Edit mode no add/delete/move/resize/Settings controls exist.
- Render unavailable plugin cards with `data-missing="true"` dashed styling while preserving their saved slot and config.
- On Delete, push an undo snapshot and transfer focus to the next remaining card's move handle (or the toolbar's Add/Restore control when the grid becomes empty).
- Add Playwright tests verifying `inert` bodies block clicks/focus, ruler/backdrop visibility at `768 px` vs `360 px`, missing plugin placeholder, and delete focus transfer.
- Advances Rank 30 toward `75%`.
