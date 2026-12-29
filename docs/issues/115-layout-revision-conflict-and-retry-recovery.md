# 115 — Handle layout revision conflicts and failed saves in the Edit toolbar

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.4 day

## Goal

Detect stale layout revisions (`409 Conflict`) and save failures inside the in-place Edit toolbar without losing the owner's draft, offering Load saved version, Keep my draft, and Retry save recovery actions.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC6–7)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Edit toolbar component](../design-system/components/edit-toolbar.html)
- [Revision conflict mock](../mocks/dialogs/layout/conflict.html)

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

- Distinguish HTTP `409 Conflict` from validation/network save errors in `Dashboard.save()` (`frontend/src/app/dashboard/dashboard.ts`).
- Render `.layout-editor__problem` (`role="alert"`) in `InPlaceEditToolbar` preserving the in-place draft and exposing:
  - **Load saved version** — fetches and applies the latest saved layout, exiting conflict state.
  - **Keep my draft** — fetches the latest revision number while keeping local draft edits ready for a deliberate second Save.
  - **Retry save** — retries the current draft on transient network/server errors.
- Add Playwright acceptance tests simulating stale-revision `409` and transient `500` responses, plus a WCAG 2.2 AA axe scan of Edit mode in both dark and light themes.
- Milestone: closing this slice updates [docs/journeys.md](../journeys.md) Rank 30 (`Arrange dashboard tiles`) from `40%` to `100%` and updates the corresponding `%` assertion in `tests/twelve-column-spec.test.mjs`.
