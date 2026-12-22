# 046 — Edit and restore board layouts

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

## Goal

Move and resize tiles by keyboard and touch. Save and cancel per board, maximize and restore across Live and Review without losing filters.

## Requirements

- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods
- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid

## Design

- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)
- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Build on 045 in the planned delivery order. Start with a failing acceptance test for the outcome above.
