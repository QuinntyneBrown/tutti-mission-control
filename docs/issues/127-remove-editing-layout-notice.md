# 127 — Remove the Editing layout caption

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

Opening Edit layout in Live or Review shows the toolbar without a redundant “Editing layout” line or a replacement instruction paragraph.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1, AC4).
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Responsive layout and keyboard access.

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Edit toolbar](../design-system/components/edit-toolbar.html)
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

- Entering or re-entering Edit layout shows no idle status copy, empty row or extra gap. Keep the Edit layout action, Edit mode badge, board and view context.
- Feedback about actual changes, errors, conflicts and recovery remains available. Keyboard users still receive movement and resize announcements.

### Implementation plan

1. Clarify idle toolbar behavior in L2-016 and [Arrange dashboard tiles](../journeys.md). Confirm the compact toolbar in Magic Patterns. Update the linked design and toolbar examples. Keep this change independent of [125](125-remove-grid-badge.md).
2. Extend [edit-layout.test.mjs](../../tests/edit-layout.test.mjs) for Live and Review. Wait for the toolbar, then assert its status has no visible text or layout footprint on entry and after Cancel and re-entry. Check both “Editing layout” and the “Cards are read-only while editing” fallback are absent. Trigger Restore all tiles and verify “Restored four default tiles” still appears. Retain conflict and failed-save tests. Run before implementation to confirm the failure.
3. In [dashboard.ts](../../frontend/src/app/dashboard/dashboard.ts), change `this.notice.set('Editing layout')` in `edit()` to `this.notice.set('')` so a previous message cannot leak into the new draft. Preserve the other notice writers and the `[status]="notice()"` binding.
4. In [in-place-edit-toolbar.html](../../frontend/src/app/dashboard/in-place-edit-toolbar.html) remove the fallback paragraph from `.edit-toolbar__status`. Render only `status()` and apply the existing `sr-only` class when empty to keep the live region mounted without consuming space. Preserve `role="status"`, the separate grid announcement region and keyboard instructions on the move handles.
5. In [layout-editor.js](../mocks/assets/layout-editor.js) clear the initial status text and the default branch of the mode message map. Keep messages for specific outcomes. Align static layout mocks and toolbar examples, and extend [layout-design.test.mjs](../../tests/layout-design.test.mjs) to check the idle state after the mock renders. Verify the toolbar contracts with no message and expands for real feedback.

Run `npm run build && node --test tests/edit-layout.test.mjs tests/layout-design.test.mjs tests/design-system-alignment.test.mjs` from the root. Check Live and Review at 360 and 1280 px in both themes, then run `npm test` before publishing.

The browser test failed on the idle caption in both Live and Review before the fix. Angular, the mocks and Magic Patterns now enter Edit mode quietly. The status region remains mounted for action-specific feedback.
