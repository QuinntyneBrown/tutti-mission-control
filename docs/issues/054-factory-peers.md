# 054 — Show Tutti factory peers in Mission Control

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

See other computers available to Tutti from a single paired machine. Keep direct board assignment and factory scheduling distinct.

## Requirements

- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) — Explain machine availability and job counts

## Design

- [Detailed design](../detailed-designs/telemetry/monitor-jobs/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Checked the existing Magic Patterns Live frame and reused the Machines layout
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Use the existing Machines tile and dialog. Peer discovery must never grant board access.

The first acceptance run failed because the board had no peer collection. The real connector now reports a bounded snapshot. The browser test covers both views, assignment restrictions and continued job processing during a discovery failure. On the local deployment, the displayed IDs matched Tutti at 360 and 1440 pixels.
