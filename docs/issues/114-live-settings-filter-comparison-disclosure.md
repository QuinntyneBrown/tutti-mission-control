# 114 — Add Live settings 5-filter comparison disclosure and Review filter preservation

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

Show the five Live settings (`Machine`, `Run`, `Range`, `Job counts`, `Events`) that will reopen when saving a layout, mark filter-only edits as unsaved, and preserve Live entry settings when editing a layout during Review.

## Requirements

- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC5, AC7)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC6–7, AC9)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Edit toolbar component](../design-system/components/edit-toolbar.html)
- [Live settings design issue 091](091-layout-live-settings.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 091 and 096)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issues 091 and 098)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issues 091 and 098)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [109](109-in-place-edit-toolbar.md).

Implementation scope:

- Port issue [091](091-layout-live-settings.md) into `InPlaceEditToolbar` and `Dashboard` (keep one type per file per `tests/source-layout.test.mjs`).
- Add expandable `.layout-editor__live` disclosure (`aria-expanded`, `aria-controls`) comparing `Machine`, `Run`, `Range`, `Job counts` (`Chart`/`Table`), and `Events` (`All`/`Faults`) against saved choices (or defaults on first save), showing `was …` diffs and marking filter-only changes as `Unsaved changes`.
- Describe what `Save layout` restores via `aria-describedby` even when the disclosure is collapsed.
- Persist `run` (`selected()`), preserve Live entry filters when editing from Review, respect deliberate reset to All machines / All runs, and retain `table`/`faults` preferences when Job counts or Events cards are hidden and restored.
- Add Playwright acceptance tests covering filter-only edits, Review entry preservation, deliberate reset, keyboard `Enter`/`Space` disclosure toggle, and reload persistence.
- Advances Rank 30 toward `96%`.
