# 126 — Remove size and Read-only captions from dashboard cards

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

In Edit layout, every card shows its title and controls without the repeated dimensions (such as 4×4) or Read-only caption.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1, AC4).
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Responsive layout and keyboard access.

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Tile grid](../design-system/components/tile-grid.html)
- [Edit layout mock](../mocks/dialogs/layout/default.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

### Acceptance criteria

- No card header in Live or Review displays a size or Read-only badge on entry, during resizing, after undo/redo or after reopening the editor. This includes newly added and unavailable cards.
- The move handle, title, Settings and delete action remain usable. Card bodies stay inert during editing. Preserve user titles, editable dimensions in Card settings, accessible handle descriptions and placement announcements.

### Implementation plan

1. Clarify L2-016 AC1 and [Arrange dashboard tiles](../journeys.md). Update the detailed design paragraph describing the two badges. Confirm the simplified header in Magic Patterns and the tile grid component examples.
2. In [edit-layout.test.mjs](../../tests/edit-layout.test.mjs) replace the four-badge expectation with zero matches for both badge classes. Retain the four header and inert-body checks. In [layout-design.test.mjs](../../tests/layout-design.test.mjs) replace the Read-only, 7×4 and 8×5 badge assertions with absence checks before and after resizing. Verify the initial 7×4 via `tileData()` and retain the 8×5 geometry checks. Confirm the new tests fail first.
3. In [dashboard.html](../../frontend/src/app/dashboard/dashboard.html) remove the two spans `.tile-card__size` and `.tile-card__readonly` between the handle and actions. Keep the dynamic aria-label and inert binding. Preserve any work from [123](123-card-delete-icon.md).
4. In [layout-editor.js](../mocks/assets/layout-editor.js) remove creation of `sizeBadge` and `roBadge`, use `chrome.append(handle, actions)` and remove both size badge updates in the pointer handlers. Preserve ghost sizing and the early return on cancellation.
5. Remove those spans from the 53 affected static layout mocks under `docs/mocks/dialogs/layout/` and remove obsolete rules from [layout-editor.css](../design-system/assets/layout-editor.css). Check long titles and narrow cards for clipping. Verify keyboard and pointer resize, Settings, delete and Cancel.

Run `npm run build && node --test tests/edit-layout.test.mjs tests/layout-design.test.mjs tests/design-system-alignment.test.mjs` from the root. Check Live and Review at 360 and 1280 px in both themes, then run `npm test` before publishing.

The original browser test found eight caption elements. The new checks verify their absence while covering inert bodies, focus transfer and resize geometry. Magic Patterns keeps its quick-size action as an icon and removes the repeated dimensions and Read-only text.
