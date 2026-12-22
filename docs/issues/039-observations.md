# 039 — Archive authorized observations

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days

## Goal

Ingest generated telemetry messages with source and receipt times. Reject forbidden fields and cross-board writes, deduplicate retries and assign board sequence numbers.

## Requirements

- [L2-009](../specs/L2.md#l2-009-record-telemetry-once-and-preserve-observation-order) — Record telemetry once and preserve observation order
- [L2-015](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval) — Protect telemetry at collection and retrieval

## Design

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

[Parent epic](026-mission-control.md) · Build on 038 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/telemetry.test.mjs rejects foreign claims, private fields, malformed counts and revoked credentials. Connector tests also traverse the generated telemetry writer. No visual changes.
