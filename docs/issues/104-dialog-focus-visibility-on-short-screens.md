# 104 — Keep focused and invalid fields visible above dialog footers on short screens

**Status:** Completed · **Type:** Slice · **Journey:** J01, J02 · **Effort:** 0.4 day

## Goal

Keep the focused or invalid form field, its label, and its correction message scrolled cleanly into view above dialog footers on short viewports during entry, font load, Tab navigation, and resize without scrolling the page root.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC1, AC9–11, AC13, AC17–18)

## Design

- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Dialog component](../design-system/components/dialog.html)
- [Dialog focus design issue 082](082-dialog-focus.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issue 082)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issue 082)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issue 082)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 082)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: none (independent).

Implementation scope:

- Port issue [082](082-dialog-focus.md) into a reusable Angular directive/helper (`frontend/src/app/dialog-focus.ts`, one type per file per `tests/source-layout.test.mjs`).
- Wire it into `Workspace` dialogs (`New job`, `New issue`, `Run workflow`, `Review interval`, `Boards`, `Machines`, `Run details`) with fixed header/footer and scrollable `.dialog__body`.
- Measure the active control, its label, and any associated correction message against `.dialog__body` on dialog open, after `document.fonts.ready`, on `Tab`, and on viewport resize; keep `[scrollX, scrollY]` at `[0, 0]`.
- Add Playwright acceptance tests at `320×568`, `360×800`, `768×1024`, and `1280×800` across dark and light themes.
- Advances [docs/journeys.md](../journeys.md) Rank 27 (`Manage work across devices`) toward `80%` (update `tests/twelve-column-spec.test.mjs` if asserting an intermediate percentage, or keep final update at slice 116).
