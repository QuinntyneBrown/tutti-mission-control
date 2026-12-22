# 019 — Specify live monitoring and telemetry review

**Status:** Completed · **Type:** Documentation · **Journey:** J01, J02

## Goal

Extend the [requirements](../specs/L1.md) so the owner can dispatch work to a machine running Tutti, explain a delay from live telemetry and replay a completed run offline.

## Design and scope

Keep the existing claim and recovery rules. Separate job observations from authorized board transitions. Use one time reference across dashboard views and keep historical review read-only. This issue specifies behavior only. UI designs, implementation and acceptance test execution belong to subsequent slices.

## Traceability

| Capability | [Detailed requirements](../specs/L2.md) |
| --- | --- |
| L1-001 · Owner workflows | L2-001, L2-006 |
| L1-002 · Home execution | L2-002, L2-003, L2-005 |
| L1-003 · Access and recovery | L2-004, L2-007, L2-008, L2-015 |
| L1-004 · Live monitoring | L2-009 through L2-011 |
| L1-005 · Historical review | L2-012, L2-013 |
| L1-006 · Delivery and resource use | L2-014 |

## Open decisions

Additional machine metrics and sampling rates, archive retention, offline buffering, cancellation and partial workflow outcomes, live transport and resume duration remain undecided.

## Verification

The initial requirements lacked telemetry access criteria. Checked 6 sequential L1 IDs, 15 sequential L2 IDs, one parent per L2, complete parent coverage and 111 numbered Given/When/Then criteria. The repository checks in `npm test` cover issue format and the Issues Viewer. They do not establish product behavior.
