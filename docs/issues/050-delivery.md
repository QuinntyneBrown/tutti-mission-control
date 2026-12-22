# 050 — Verify installation and recovery

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

Exercise clean install, backup and restore with synthetic data. Recheck isolation, keyboard access, themes and viewport matrix through dispatch and offline review.

## Requirements

- [L2-004](../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes) — Protect private boards and prevent duplicate writes
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods
- [L2-007](../specs/L2.md#l2-007-install-and-operate-mission-control-alongside-tutti) — Install and operate Mission Control alongside Tutti
- [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval) — Protect telemetry at collection and retrieval

## Design

- [Protect boards and submissions](../detailed-designs/access/protect-boards/README.md)
- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Operate the private service](../detailed-designs/access/operate-service/README.md)
- [Record Tutti observations](../detailed-designs/telemetry/record-observations/README.md)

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

[Parent epic](026-mission-control.md) · Build on 049 in the planned delivery order. Start with a failing acceptance test for the outcome above.

See [verification](../verification.md) and [recovery](../operations.md). The delivery tests cover keyboard and theme changes, viewport boundaries and offline review. Connector and gateway tests cover stopped backups, status stream negotiation and local-only session routes. The existing design references, mock states and tokens apply. No new design primitives were introduced.
