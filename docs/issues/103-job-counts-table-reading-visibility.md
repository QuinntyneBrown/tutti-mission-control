# 103 — Keep the selected Job counts table reading visible across resizes and keyboard navigation

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

Keep the complete selected Job counts table reading visible below sticky column headings across resizes, screen rotation, stepping, and keyboard Tab inspection without clobbering manual scrolling or losing latest counts on late reports.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC1, AC12–14)
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC3, AC9)

## Design

- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)
- [Selected table row mock](../mocks/pages/live/point-table.html)
- [Observation visibility design issue 093](093-observation-visibility.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issue 093)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issue 093)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issue 093)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 093)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: none (independent).

Implementation scope:

- Port issue [093](093-observation-visibility.md) into `frontend/src/app/job-counts/job-counts.ts`, `job-counts.html`, and `job-counts.scss` (separate `.ts`/`.html`/`.scss` files, one type per file per `tests/source-layout.test.mjs`).
- Measure the sticky `thead` height and tallest observation row; keep the complete selected reading visible below the heading and above the scroll bottom edge across resize, rotation (`568×320`, desktop), and `‹`/`›` stepping.
- Start visible rows at a complete observation boundary where space allows so a detached coverage label cannot be mistaken for another reading.
- Let `Tab` reveal each complete row without changing the selection (`Enter`/click selects), preserve manual scroll position until the owner requests a reveal or the layout changes, and verify late reports preserve latest counts without clobbering a held selection.
- Add Playwright acceptance tests covering `568×320` landscape, rotation, theme switch, stepping, Tab inspection, and manual scroll.
- Milestone: closing this slice updates [docs/journeys.md](../journeys.md) Rank 6 (`Track live job counts`) from `90%` to `100%` and updates the corresponding `%` assertion in `tests/twelve-column-spec.test.mjs`.
