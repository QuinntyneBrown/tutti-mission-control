# 031 — Save and release a draft

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

Retain invalid edits, save a valid issue to Backlog and release the same ID once. Reject repeat release without history changes.

## Requirements

- [L2-001](../specs/L2.md#l2-001-save-ideas-and-release-work) — Save ideas and release work
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods

## Design

- [Authorize work](../detailed-designs/boards/authorize-work/README.md)
- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)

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

[Parent epic](026-mission-control.md) · Build on 030 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/drafts.test.mjs validates fields, saves a Backlog item and verifies repeat release is rejected.
