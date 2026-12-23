# 088 — Explain blocked and queued time for each job

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Inspect each wait, its recorded boundaries and any matching reason. Identify missing evidence before attributing a delay to capacity.

## Requirements

- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) AC16–18
- Related criteria in [L2-003](../specs/L2.md#l2-003-record-progress-and-outcomes), [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard), [L2-013](../specs/L2.md#l2-013-replay-a-run-without-sending-commands), [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval)

## Design

- [Monitoring design](../detailed-designs/telemetry/monitor-jobs/README.md) · [Magic Patterns dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj)
- [Interactive example](../mocks/dialogs/result/wait.html) · [Design review](../design-iterations/071-waits.md)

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

The [compiled tests](../../tests/wait-phases.test.mjs) first found no phase breakdown, and repeated queues returned only the last visit. The [real connector test](../../tests/connector.test.mjs) found no timestamp on a waiting reason. The worker now preserves that timestamp across restarts. The accepted board history can explain a particular visit without adding the reason to telemetry.

The walkthrough recovered 285 seconds blocked, 120 seconds queued and 405 seconds total. Tests cover missing queue entry or start, ten open queues with no starts, repeated phases, dated updates, unrelated and future reasons, interrupted and cancelled attempts and a start in a later replay window. Earlier visits are read on demand for that run at the same archive cutoff. The event list stays within the requested interval.

Both themes passed 56 layout checks and 16 automated accessibility scans for open and completed waits. The scrollable details support keyboard navigation.
