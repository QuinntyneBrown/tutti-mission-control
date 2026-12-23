# 085 — Apply the five monitoring study findings

**Status:** Completed · **Type:** Epic · **Journey:** J02 · **Effort:** 10 days

## Goal

Let an owner verify a count, locate a failure, explain a delay and inspect one reporting machine’s activity and capacity safely. Apply all [five findings from study 060](../research/mission-control/changes.md).

## Requirements

[L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) AC13–24 and [L2-013](../specs/L2.md#l2-013-replay-a-run-without-sending-commands) AC9–11 apply across both themes and the [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) width and input matrix. Keep the existing access and privacy boundaries in [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval).

## Design

[Magic Patterns dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [Monitoring design](../detailed-designs/telemetry/monitor-jobs/README.md) · [Owner journeys](../journeys.md)

## Slices

- [x] [086 Show which reports contribute to each job count](086-count-coverage.md)
- [x] [087 Reveal the selected failure at a shared instant](087-fault-selection.md)
- [x] [088 Explain blocked and queued time for each job](088-wait-phases.md)
- [x] [089 Hold a dated Factory sample during inspection](089-factory-sample.md)
- [x] [090 Keep capacity with the chosen reporting machine](090-factory-capacity.md)

## Design verification

[Five checks for monitoring and review](../designs.md#five-checks-for-monitoring-and-review) is the final row of the [Magic Patterns canvas](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=5a28PcroZq59jtor6uQHie). The dashboard, board and prototype passed the hosted type and build checks. The [offline acceptance test](../../tests/monitoring-examples.test.mjs) first showed an incorrect Current label for a partial reading. All five examples passed after synchronization. The gallery checker verified 988 mocks. The design system checker verified 118 pages and all 158 token contrast checks passed.

## Delivery checks

The five linked issues record the failing examples and the results on the compiled app. The design suite passed 6,642 layout checks. The [study walkthrough](../../tools/research/capture-dashboard.mjs) covered 72 combinations of view, width and theme with no page overflow or automated accessibility violations. Every Review check kept the time axis and selected failure in view. The [operator guide](../operations.md) covers inspection, returning to the latest data and interpreting reported openings.

These checks used synthetic reports. [Testing with owners](../research/mission-control/evaluation.md) is a separate way to measure the effect on decisions.
