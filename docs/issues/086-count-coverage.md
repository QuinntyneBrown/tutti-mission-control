# 086 — Show which reports contribute to each job count

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Inspect Active and Waiting independently, including missing measurements and stale sources. Keep tracked jobs separate from numeric reports.

## Requirements

- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) AC13–15
- Related criteria in [L2-009](../specs/L2.md#l2-009-record-telemetry-once-and-preserve-observation-order), [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard), [L2-012](../specs/L2.md#l2-012-retrieve-and-interpret-archived-observations), [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently)

## Design

- [Monitoring design](../detailed-designs/telemetry/monitor-jobs/README.md) · [Magic Patterns dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj)
- [Interactive example](../mocks/pages/live/partial.html) · [Design review](../design-iterations/070-counts.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing with a green `npm test`
- [x] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Part of [085 Apply the five monitoring study findings](085-monitoring-evidence.md). Verify the [research reproduction](../research/mission-control/changes.md) on the compiled dashboard.

## Verification

The [compiled dashboard tests](../../tests/count-coverage.test.mjs) first reproduced a current-looking two and a fabricated Waiting zero. The [two-source check](../../tools/research/check-freshness.mjs) now shows a partial zero, an excluded two and no Waiting measurement. A single source stays current at 120 seconds and becomes stale at 121. Tests cover the reverse crossing, independent tiles, tied state reports, machine selection, Live expiry between polls, and keyboard inspection across Chart and Table.

The board has no registry of expected numeric reporters. The unfiltered reading therefore gives the current report count and stale exclusions without claiming fleet coverage. The machine filter identifies one expected source. Tracked jobs and measurements are selectable independently.
