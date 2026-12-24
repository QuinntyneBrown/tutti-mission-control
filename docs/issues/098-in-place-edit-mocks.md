# 098 — Update Edit layout HTML mocks to in-place inert edit mode with card handles

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

## Goal

Replace the modal-based layout preview in the offline Edit layout HTML mocks and interactive script with the in-place 12-column edit mode from Magic Patterns, where cards become inert and read-only and expose move handles, resize handles, and settings/delete buttons directly on the dashboard.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods (AC1, AC10, AC12, AC14, AC18)
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC5, AC7)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC1–9)
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC1–4)

## Design

- [Magic Patterns — Mission Control · Home board (Layout state)](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT)
- [Magic Patterns — Release Watch (Edit layout state)](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=ktzqMNGnqBXTypmW96b2KT)
- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Edit layout mocks](../mocks/dialogs/layout/default.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A — covered by slice 096
- [x] 2. Journeys updated at start — N/A — covered by slice 096
- [x] 3. Magic Patterns design confirmed (UI) — updated in `dwmg5h7uEto7UKdTWDrc7E`
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI) — N/A — shared edit styles updated in slice 097/098 and patterns in slice 099
- [x] 6. Detailed design written — N/A — covered by slice 096
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](095-twelve-column-grid-alignment.md) · Depends on [096](096-twelve-column-grid-specs.md) and [097](097-twelve-column-live-mocks.md).

Scope of Edit layout HTML mock and script updates:

- Update `docs/mocks/assets/layout-editor.js` to implement the 12-column unlimited-row geometry engine (`(x, y, w, h)` clamping, `findNextSpot`, downward collision reflow, `gridRowCount`), in-place Edit toolbar (`Edit mode`, `12×∞` badge, `Live settings` comparison disclosure, card type selector + Add, Undo/Redo, Restore defaults, Cancel, Save layout, conflict/error banners), inert card bodies (`inert` + dimmed read-only overlay + `Read-only` pill), pointer drag-to-move via `.tile-card__handle` with live snap-target ghost preview, pointer drag-to-resize via corner (`se`) and edge (`e`, `s`) handles with live dimension badge, keyboard arrow-key move and Shift+Arrow resize, and per-card Settings and Delete actions.
- Update the layout edit state HTML mocks under `docs/mocks/dialogs/layout/` (preserving all existing URLs and gallery links): `default.html`, `added.html`, `busy.html`, `conflict.html`, `discard.html`, `drag.html`, `duplicate-chart.html`, `failed.html`, `full.html`, `gap.html`, `invalid.html`, `keyboard.html`, `last-position.html`, `moved.html`, `only.html`, `phone.html`, `rejected.html`, `removed.html`, `reset.html`, `resized.html`, `review-error.html`, `review.html`, `revision.html`, `scroll.html`, `storage.html`, `tall.html`, `unavailable.html`, and `undo.html`.
- Update `tests/layout-design.test.mjs` and [docs/design-iterations/076-layout.md](../design-iterations/076-layout.md) to verify inert read-only card behavior, drag-to-move, drag-to-resize, delete, undo/redo, live settings disclosure, save/cancel, conflict/error recovery, Review read-only safety, keyboard nudging, responsive widths, and WCAG 2.2 AA contrast/accessibility in both themes.
