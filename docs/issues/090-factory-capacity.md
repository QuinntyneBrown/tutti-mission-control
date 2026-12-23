# 090 — Keep capacity with the chosen reporting machine

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Keep the source selected when its report expires. Compare advertised slots, acceptance and known openings without adding independent ledgers.

## Requirements

- [L2-010](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) AC22–24
- Related criteria in [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods), [L2-008](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation), [L2-014](../specs/L2.md#l2-014-bound-dashboard-work-and-resume-live-updates), [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval)

## Design

- [Monitoring design](../detailed-designs/telemetry/monitor-jobs/README.md) · [Magic Patterns dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj)
- [Interactive example](../mocks/pages/live/factory-slots.html) · [Design review](../design-iterations/078-factory-inspection.md)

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

The [compiled tests](../../tests/factory-capacity.test.mjs) initially found no source-specific breakdown or recovery controls. They now confirm five configured slots, three accepting and one reported opening. Total free remains unknown when the reporting computer accepts work without reporting its own openings. Paused, disconnected, incompatible and uncertain peers contribute no openings.

The [expiry check](../../tools/research/check-source-expiry.mjs) kept the first source through 60 seconds and removed its evidence at 61. When the owner chose the second source and the first returned, the selection stayed on the second. Tests also cover two sources reporting the same peer, failed reads and retries, a late response, open dialogs, board changes and sign-out. Both themes passed 112 layout checks and 32 automated accessibility scans.
