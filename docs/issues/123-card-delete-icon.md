# 123 — Show a trash can icon on dashboard cards

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

When I edit a Live or Review dashboard, each card shows a trash can beside Settings in place of the visible Delete label. Screen readers still identify the action and the card it affects.

## Requirements

- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid, including Edit-only controls and draft changes.
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Responsive layout, themes and keyboard access.

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Design system iconography](../design-system/foundations/iconography.html)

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

> On the cards, I shall see a trash can icon, not the word delete.

Scope is the shared Edit layout card header. Keep the Settings label and the **Delete card** button in the Card settings modal unchanged. Preserve removal, focus recovery, undo/redo, Save and Cancel behavior.

### Implementation plan

1. Add the icon and accessible-name criteria to L2-016 AC1 and update [Arrange dashboard tiles](../journeys.md). Confirm the trash can artwork against the design system and update the Edit header in the layout mocks, design system example and detailed design.
2. In [edit-layout.test.mjs](../../tests/edit-layout.test.mjs), extend the existing Edit coverage before changing Angular. Locate the button by exact accessible name `Delete Events` within the Events card. Assert its trimmed text content is empty and it contains a visible, decorative SVG whose use reference resolves to the trash can symbol. Check every card action group, including unavailable cards. Run the focused test against the current build and confirm the text assertion fails.
3. In [app.html](../../frontend/src/app/app.html), add one `mc-trash-2` symbol beside `mc-maximize-2` using the approved lid, bin and vertical strokes. Match the existing 24×24 viewBox, currentColor stroke and rounded ends. Reuse the shared sprite without adding a package.
4. In [dashboard.html](../../frontend/src/app/dashboard/dashboard.html), find the button calling `remove(tile.id)` in `.tile-card__actions`. Add `btn--icon` to its existing classes. Replace only its text node with `<svg class="icon" width="16" height="16" aria-hidden="true"><use href="#mc-trash-2"/></svg>`. Keep the native button, type, click binding and dynamic `'Delete '+label(tile)` aria-label. Follow the nearby Maximize button pattern. Use existing tokens and BEM if spacing needs adjustment.
5. Verify both Live and Review in Edit mode. Check light and dark themes at phone and desktop widths with a long card title. The glyph must render clearly, with a visible focus ring and an unclipped touch target beside Settings. Outside Edit mode the control must be absent.
6. Exercise click and keyboard activation on separate runs. Only the targeted card leaves the draft, focus moves to the next handle when available, Undo restores it and Cancel leaves the saved layout intact. Retain existing role-based selectors such as `Delete Job counts` and modal coverage. Run `npm run build && node --test tests/edit-layout.test.mjs tests/layout.test.mjs tests/card-settings.test.mjs`, then `npm test` from the repository root.

The existing Magic Patterns layout and offline mocks use a trash icon. The Angular acceptance test first failed on the visible Delete text. It verifies the SVG and accessible names alongside the existing draft and removal tests.
