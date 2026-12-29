# 117 — Add Events filter settings and unavailable-tile replacement to Card settings

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.35 day

## Goal

Configure Events filtering (`All events` / `Faults only`) and repair unavailable saved plugin cards via `Replace with a chart` inside Card settings while preserving 12-column `(x, y, w, h)` geometry.

## Requirements

- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC8)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC2, AC6)
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC4–5)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)
- [Card settings component](../design-system/components/card-settings.html)
- [Unavailable plugin mock](../mocks/dialogs/layout/unavailable.html)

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

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [116](116-card-settings-modal-title-and-geometry.md).

Implementation scope:

- Add Events filter (`All events` / `Faults only`) inside `CardSettingsModal` when editing an Events card, confirming it leaves Job counts unchanged.
- For unavailable saved plugin types, display the missing-definition explanation and offer **Replace with a chart** (converting the instance to registered `chart` type with valid default metrics while preserving `(x, y, w, h)` geometry and never mounting untrusted code or URLs).
- Add Playwright acceptance tests covering Events filter updates and replacing an unavailable saved plugin card through save and reload.
- Advances Rank 7 toward `76%`.
