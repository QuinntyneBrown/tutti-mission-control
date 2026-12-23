# 087 — Reveal the selected failure at a shared instant

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Select a particular delivery without losing a simultaneous event or mistaking a local job state for the command status.

## Requirements

- [L2-013](../specs/L2.md#l2-013-replay-a-run-without-sending-commands) AC9–11
- Related criteria in [L2-003](../specs/L2.md#l2-003-record-progress-and-outcomes), [L2-009](../specs/L2.md#l2-009-record-telemetry-once-and-preserve-observation-order), [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard), [L2-019](../specs/L2.md#l2-019-replay-history-in-either-direction-across-windows)

## Design

- [Monitoring design](../detailed-designs/telemetry/monitor-jobs/README.md) · [Magic Patterns dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj)
- [Interactive example](../mocks/pages/review/failure-selected.html) · [Design review](../design-iterations/072-events.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing with a green `npm test`
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Part of [085 Apply the five monitoring study findings](085-monitoring-evidence.md). Verify the [research reproduction](../research/mission-control/changes.md) on the compiled dashboard.
