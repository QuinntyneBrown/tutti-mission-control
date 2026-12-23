# 055 — Show live factory activity on the dashboard

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

## Goal

Open a populated dashboard before submitting board work. Inspect real Tutti outcomes, recent jobs and computer load without sharing job content.

## Requirements

- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) — Explain machine availability and job counts

- [L2-008 AC8](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation) — Retain the expiry notice when dashboard requests overlap.

## Design

- [Detailed design](../detailed-designs/telemetry/monitor-jobs/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Checked the existing Magic Patterns Live frame and reused its layout conventions
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Extend [factory discovery](054-factory-peers.md).

The first acceptance run failed because the factory snapshot was absent. The test now verifies opt-in sharing, privacy, CPU readings, outcome filtering, empty history and navigation to Live. Desktop and phone checks confirmed the deployed dashboard displays actual factory data.

Two simultaneous session checks reproduced the disappearing expiry notice. The first unauthorized response now sets the notice and later responses preserve it.
