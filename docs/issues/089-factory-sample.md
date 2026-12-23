# 089 — Hold a dated Factory sample during inspection

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Inspect an anonymous mark and return from its exact table row while new reports arrive. Keep recent outcomes distinct from the ledger.

## Requirements

- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) AC19–21
- Related criteria in [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods), [L2-008](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation), [L2-014](../specs/L2.md#l2-014-bound-dashboard-work-and-resume-live-updates), [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval)

## Design

- [Monitoring design](../detailed-designs/telemetry/monitor-jobs/README.md) · [Magic Patterns dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj)
- [Interactive example](../mocks/pages/live/factory-held.html) · [Design review](../design-iterations/078-factory-inspection.md)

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

The [compiled tests](../../tests/factory-sample.test.mjs) initially found no keyboard controls on the marks and no denominator for recent failures. They now cover roving keyboard focus, a round trip to either of two identical rows, a 320 px touch screen, enlarged targets, forced colors, ordering, pending starts, filter recovery and source changes. Five failed rows among 100 recent jobs remain separate from nine failures among 124 finished jobs.

The [stationary-pointer check](../../tools/research/check-snapshot.mjs) verified that the failure at position 91 keeps its position and readout while a newer report arrives. Show latest moves that failure to position 90 and clears the selection. The [walkthrough](../../tools/research/capture-dashboard.mjs) reported no page overflow or automated accessibility violations across 72 combinations of view, width and theme. Additional Factory screens passed 84 layout checks and 24 accessibility scans.
