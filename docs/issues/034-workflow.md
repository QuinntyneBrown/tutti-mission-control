# 034 — Run an advertised workflow

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

Validate required and undeclared inputs on both sides. Change the advertised version mid-edit and require refresh and explicit confirmation.

## Requirements

- [L2-001](../specs/L2.md#l2-001-save-ideas-and-release-work) — Save ideas and release work
- [L2-002](../specs/L2.md#l2-002-match-ready-work-to-an-eligible-machine) — Match Ready work to an eligible machine
- [L2-005](../specs/L2.md#l2-005-execute-work-through-the-home-connector) — Execute work through the home connector

## Design

- [Authorize work](../detailed-designs/boards/authorize-work/README.md)
- [Claim eligible work](../detailed-designs/execution/claim-work/README.md)
- [Run work through local Tutti](../detailed-designs/execution/run-work/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Build on 033 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/workflow.test.mjs verifies invalid fields, a changed version at commit, catalog refresh and explicit Run. Generated SubmitWorkflow uses protocol 1cb97d5.
