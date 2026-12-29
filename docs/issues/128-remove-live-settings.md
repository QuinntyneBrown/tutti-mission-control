# 128 — Remove Live settings from the Edit layout toolbar

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

In Live and Review, the owner can edit the dashboard without a Live settings button or a “When Live reopens” comparison panel. Saving and reopening a board still restores the owner's filters.

## Requirements

- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Restore dashboard settings and filters (AC5, AC7).
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Preserve board filters, cancellation and Review isolation (AC6–7, AC9).

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Monitor jobs](../detailed-designs/telemetry/monitor-jobs/README.md)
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

This supersedes the comparison panel in [114](114-live-settings-filter-comparison-disclosure.md). Retain the filter persistence work from that issue.

### Acceptance criteria

- Neither Live nor Review renders the Live settings button or its panel, even hidden. Leave no replacement label, menu item, gap, keyboard stop or broken ARIA reference.
- The board and view context, Add tile, Card settings, history, restore, Cancel and Save layout remain usable.
- A filter-only change still marks the layout unsaved. Saving and reloading restores Machine, Run, Range, Job counts and Events choices, including intentionally cleared selections. Cancel preserves the prior layout.
- Saving from Review preserves the Live choices in effect on entry. Review-only changes stay out of the saved Live settings.

### Implementation plan

1. Clarify toolbar scope in L2-016 AC1. Update [Arrange dashboard tiles](../journeys.md) row 30 to describe filter preservation and change the matching assertion in [twelve-column-spec.test.mjs](../../tests/twelve-column-spec.test.mjs). Align the linked designs and diagrams, Magic Patterns reference and design system examples. Leave historical issues intact.
2. Start with failing tests in [edit-layout.test.mjs](../../tests/edit-layout.test.mjs) and [layout-design.test.mjs](../../tests/layout-design.test.mjs). After the toolbar appears in each mode, assert zero matches for the Live settings button, `.layout-editor__live-toggle` and `#layout-live-settings`. Replace panel-specific comparisons with checks of the unsaved state and actual saved values. Keep hidden-tile, reset and reload cases. In the Review test, enter with Table, switch to Chart in Review, save the layout, reload Live and verify Table returns.
3. In [in-place-edit-toolbar.html](../../frontend/src/app/dashboard/in-place-edit-toolbar.html) remove the toggle and entire comparison section. Keep the Save layout button's accessible description and its matching `layout-live-description` element outside the removed panel. Preserve unrelated toolbar changes from issues 125 and 127.
4. Remove `liveOpen`, `anyLiveChanged()`, `liveDiffs`, `hasSavedBaseline` and unused imports from [in-place-edit-toolbar.ts](../../frontend/src/app/dashboard/in-place-edit-toolbar.ts). Drop the two corresponding input bindings from [dashboard.html](../../frontend/src/app/dashboard/dashboard.html). Remove the now-unused `hasSavedLayout` signal and writes in [dashboard.ts](../../frontend/src/app/dashboard/dashboard.ts) while keeping layout application and baseline updates.
5. Preserve `liveSettingsDiffs()` because `editDirty` and the accessible save description still use it. Keep `liveEntry`, `activeLiveSettings()`, `savedBaseline` and snapshot logic. No API, database or saved format changes are needed.
6. In [layout-editor.js](../mocks/assets/layout-editor.js) remove the toggle and panel markup, click listener and panel-only DOM updates. Preserve `liveSettings()`, dirty checks, board context and the save description. Update all 54 affected static layout mocks under `docs/mocks/dialogs/layout/`. Remove unused panel styles from [layout-editor.css](../design-system/assets/layout-editor.css) and check for dangling selectors.
7. Run `npm run build && node --test tests/edit-layout.test.mjs tests/layout-design.test.mjs tests/twelve-column-spec.test.mjs tests/design-system-alignment.test.mjs`. Check tab order and toolbar spacing at 360 and 1280 px in both themes. Run `npm test` before publishing.

The initial regression test found the comparison button and panel. The updated browser tests save in Live and Review and verify that filters reopen correctly. The toolbar retains its accessible save description and its existing dirty-state behavior.
