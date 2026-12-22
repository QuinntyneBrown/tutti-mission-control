# 012 — Align Mission Control requirements with the engineering requirements format

**Status:** Completed · **Type:** Documentation · **Journey:** J01

## Goal

Give each [high-level requirement](../specs/L1.md) a capability statement and each [detailed requirement](../specs/L2.md) one parent and numbered Given/When/Then criteria. Preserve existing IDs and consolidate the assignment, lost response, output and gateway addenda.

## Traceability

| Capability | Detailed requirements |
| --- | --- |
| L1-001 · Owner experience | L2-001, L2-006 |
| L1-002 · Home execution | L2-002, L2-003, L2-005 |
| L1-003 · Access and recovery | L2-004, L2-007, L2-008 |

## Verification

Verified 11 unique IDs, complete parent coverage and 64 numbered criteria. All 88 tests passed with `npm test`. The viewport matrix in L2-006 defines acceptance targets. See [verification](../verification.md) for the subset exercised by existing tests.

The [journey](../journeys.md) and behavior are unchanged. UI design, mocks, detailed design and a failing implementation test do not apply to this documentation change.
