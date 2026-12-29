# 125 — Remove the 12×∞ badge from the Edit layout toolbar

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

When editing a Live or Review dashboard, the owner sees Edit mode followed by the board and view, with no fixed grid dimensions displayed in the toolbar.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1).
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Responsive layout and keyboard access.

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Edit toolbar](../design-system/components/edit-toolbar.html)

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

The grid dimensions are constant. Remove the reminder entirely, including any accessible copy. Leave the functional ruler, card dimensions, width presets and grid calculations intact.

### Acceptance criteria

- In Live and Review, entering Edit layout shows no `12×∞` badge, substitute column-count label, empty slot or extra separator. The Edit mode badge, board name, view and toolbar controls remain visible and usable.
- Board names containing numbers such as “Studio 12” display unchanged. Moving, resizing, saving and cancelling still work. Both themes and narrow screens retain normal spacing and keyboard order.

### Implementation plan

1. Clarify toolbar content in L2-016 AC1 and review [Arrange dashboard tiles](../journeys.md). Confirm the revised toolbar in Magic Patterns and remove the badge from the linked detailed design's in-place editing description.
2. Change the two tests that currently require this badge. In [edit-layout.test.mjs](../../tests/edit-layout.test.mjs) and [layout-design.test.mjs](../../tests/layout-design.test.mjs), wait for the visible `[data-edit-toolbar]`, assert zero `.edit-toolbar__grid-tag` descendants and use `assert.doesNotMatch` on the toolbar text with `/12\s*×\s*∞/`. Keep the Edit mode and ruler assertions. Check board/view context in Live and Review. Run the focused tests before implementation and confirm the new absence checks fail.
3. In [in-place-edit-toolbar.html](../../frontend/src/app/dashboard/in-place-edit-toolbar.html), delete the entire `span.edit-toolbar__grid-tag` between `.edit-toolbar__badge` and `[data-layout-context]`. Retain the existing group gap. No TypeScript, backend or saved layout changes are needed.
4. Remove the same span from the dynamic [mock toolbar](../mocks/assets/layout-editor.js) and all 54 affected static HTML files under `docs/mocks/dialogs/layout/`. Check both initial markup and the toolbar after a mock rerender.
5. Remove the unused selector from [layout-editor.css](../design-system/assets/layout-editor.css). Update the toolbar component examples, anatomy, guidance and escaped HTML snippet. Review [tile-grid.html](../design-system/components/tile-grid.html) for toolbar references. Keep technical grid specifications and historical tickets intact.
6. Run `npm run build && node --test tests/edit-layout.test.mjs tests/layout-design.test.mjs tests/design-system-alignment.test.mjs`. Inspect Live and Review in both themes at 320, 768 and 1280 px, including a long board name. Check for clipping or extra space and run `npm test` before publishing.

The Magic Patterns toolbar already omits the dimensions badge. The Angular acceptance test failed on the presence of the badge before removal. The updated Angular and mock tests also check the toolbar context and keep exercising the ruler and layout behavior.
