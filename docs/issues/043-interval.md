# 043 — Load historical intervals

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

## Goal

Review an offline run at completion. Validate UTC bounds, preserve prior results on invalid input and distinguish loading, missing, stale, gaps and errors.

## Requirements

- [L2-012](../specs/L2.md#l2-012-retrieve-and-interpret-archived-observations) — Retrieve and interpret archived observations
- [L2-014](../specs/L2.md#l2-014-bound-dashboard-work-and-resume-live-updates) — Bound dashboard work and resume live updates
- [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval) — Protect telemetry at collection and retrieval

## Design

- [Review a recorded run](../detailed-designs/telemetry/review-run/README.md)
- [Resume live updates and bound history reads](../detailed-designs/telemetry/resume-dashboard/README.md)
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

[Parent epic](026-mission-control.md) · Build on 042 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/archive.test.mjs checks a revoked source, 235 records in three pages and the min, max and last values of a bucket.
