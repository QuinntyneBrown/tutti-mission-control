# 109 — Build the sticky in-place Edit toolbar with Add tile, Undo/Redo, Restore all and empty-draft guard

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

Mount the sticky in-place Edit toolbar above the Live or Review 12-column grid with registered Add tile insertion, Undo/Redo, Restore all tiles, empty-draft protection, Cancel, Save layout, and Review command isolation.

## Requirements

- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC7)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1–2, AC6–7, AC9)
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC1)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Edit toolbar component](../design-system/components/edit-toolbar.html)
- [In-place edit default mock](../mocks/dialogs/layout/default.html)
- [Empty draft mock](../mocks/dialogs/layout/invalid.html)
- [Edit during Review mock](../mocks/dialogs/layout/review.html)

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

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [107](107-twelve-column-live-and-review-grid.md).

Implementation scope:

- Create standalone `InPlaceEditToolbar` component under `frontend/src/app/dashboard/in-place-edit-toolbar.{ts,html,scss}` (separate `.ts`/`.html`/`.scss`, one type per file per `tests/source-layout.test.mjs`) matching `docs/design-system/components/edit-toolbar.html`.
- Include `.edit-toolbar__badge` (`Edit mode`), `.edit-toolbar__grid-tag` (`12×∞`), board/mode label, Tile type selector + `Add tile` (using `findNextSpot` from slice [106](106-twelve-column-grid-geometry-engine.md)), `Undo`/`Redo` wired to `LayoutHistory`, `Restore all tiles`, draft state (`No changes` / `Unsaved changes` / `Saving…`), `Cancel`, `Save layout` (disabled on empty draft alongside `.layout-editor__empty` guidance), `.edit-toolbar__status` (`role="status"`), and post-save `.layout-notice`.
- Verify entering Edit mode in Review retains the UTC playhead and keeps work submission, machine administration, and board switching disabled.
- Add Playwright acceptance tests covering add duplicate types, undo/redo, restore all, empty draft, cancel, save, and Review command isolation.
- Advances Rank 30 toward `65%`.
