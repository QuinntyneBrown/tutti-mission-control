# 033 — Advertise permissions and pin work

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

Show contact and local availability separately. Pin to a permitted ID, rename and disconnect it, then verify the work waits through release.

## Requirements

- [L2-001](../specs/L2.md#l2-001-save-ideas-and-release-work) — Save ideas and release work
- [L2-002](../specs/L2.md#l2-002-match-ready-work-to-an-eligible-machine) — Match Ready work to an eligible machine
- [L2-005](../specs/L2.md#l2-005-execute-work-through-the-home-connector) — Execute work through the home connector
- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) — Explain machine availability and job counts

## Design

- [Authorize work](../detailed-designs/boards/authorize-work/README.md)
- [Claim eligible work](../detailed-designs/execution/claim-work/README.md)
- [Run work through local Tutti](../detailed-designs/execution/run-work/README.md)
- [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md)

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

[Parent epic](026-mission-control.md) · Build on 032 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/targets.test.mjs checks denied pins, rename, failed reassignment and offline release.
