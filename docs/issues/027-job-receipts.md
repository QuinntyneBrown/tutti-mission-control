# 027 — Persist standalone jobs and recover receipts

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

Send a generated Any eligible job message to the .NET service. Verify one Ready item and history entry after concurrent retries, restart, invalid input and changed content.

## Requirements

- [L2-001](../specs/L2.md#l2-001-save-ideas-and-release-work) — Save ideas and release work
- [L2-004](../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes) — Protect private boards and prevent duplicate writes

## Design

- [Authorize work](../detailed-designs/boards/authorize-work/README.md)
- [Protect boards and submissions](../detailed-designs/access/protect-boards/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A, no screen changes
- [x] 4. HTML mocks match the design (UI) — N/A, no screen changes
- [x] 5. Design system updated (UI) — N/A, no screen changes
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Start with the local tutti-protocol generator. Start with a failing acceptance test for the outcome above.
