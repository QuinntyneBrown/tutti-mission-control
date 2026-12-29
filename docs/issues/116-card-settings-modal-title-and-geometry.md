# 116 — Create focused Card settings modal with title, 12-column geometry, quick width presets and delete

**Status:** Completed · **Type:** Slice · **Journey:** J01, J02 · **Effort:** 0.5 day

## Goal

Open a focused Card settings modal from any card's Settings button in Edit mode to edit its title, 12-column `(Column, Row, Width, Height)` coordinates, quick width presets (`4 / 6 / 7 / 8 / 12`), or delete the card with full keyboard and short-screen support.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC1, AC10–11, AC17–18)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC4, AC6)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)
- [Card settings component](../design-system/components/card-settings.html)
- [Missing title mock](../mocks/dialogs/layout/title.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issue 099)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issue 099)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [104](104-dialog-focus-visibility-on-short-screens.md), [110](110-inert-card-chrome-and-grid-ruler.md).

Implementation scope:

- Create standalone `CardSettingsModal` component under `frontend/src/app/dashboard/card-settings-modal.{ts,html,scss}` (separate `.ts`/`.html`/`.scss`, one type per file per `tests/source-layout.test.mjs`) matching `docs/design-system/components/card-settings.html`.
- Reuse `dialog-focus.ts` (slice [104](104-dialog-focus-visibility-on-short-screens.md)) so focused/invalid fields and corrections remain visible above the footer on short viewports.
- Include required `1–42` character card title with live counter and `aria-invalid`, 1-indexed `Column (1–12)`, `Row (1+)`, `Width (2–12)`, and `Height (2+)` inputs, quick width presets (`4`, `6`, `7`, `8`, `12 (Full)` with `aria-pressed`), and footer actions `Delete card` (pinned left), `Cancel`, and `Apply` (updates only this card in the draft with `resolveCollisions` and an undo snapshot).
- Pressing `Escape` or `Cancel` discards unapplied edits and returns focus to the card's Settings button; theme switching preserves modal edits.
- Add Playwright acceptance tests plus WCAG 2.2 AA axe checks across `320×568`, `360×800`, `768×1024`, and `1280×800` in both themes.
- Milestone: closing this slice updates [docs/journeys.md](../journeys.md) Rank 27 (`Manage work across devices`) from `70%` to `100%` and updates the corresponding `%` assertion in `tests/twelve-column-spec.test.mjs`; advances Rank 7 toward `70%`.
