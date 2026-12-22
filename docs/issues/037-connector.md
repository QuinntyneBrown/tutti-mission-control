# 037 — Submit approved work to local Tutti

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

Use the outbound worker and private journal to submit allowed work locally. Follow local job references and withhold answer text by default.

## Requirements

- [L2-003](../specs/L2.md#l2-003-record-progress-and-outcomes) — Record progress and outcomes
- [L2-005](../specs/L2.md#l2-005-execute-work-through-the-home-connector) — Execute work through the home connector
- [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval) — Protect telemetry at collection and retrieval

## Design

- [Report progress and outcomes](../detailed-designs/execution/report-progress/README.md)
- [Run work through local Tutti](../detailed-designs/execution/run-work/README.md)
- [Record Tutti observations](../detailed-designs/telemetry/record-observations/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A, no screen changes
- [x] 4. HTML mocks match the design (UI) — N/A, no screen changes
- [x] 5. Design system updated (UI) — N/A, no screen changes
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Build on 036 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/connector.test.mjs uses a loopback Tutti double and two-step local template. The worker requires DISPATCH_URL, DISPATCH_NAME, DISPATCH_JOURNAL, TUTTI_TOKEN and an initial DISPATCH_PAIR_CODE. UI steps are N/A for this worker.
