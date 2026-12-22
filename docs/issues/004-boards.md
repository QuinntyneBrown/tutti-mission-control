# 004 — Store private boards

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

Check session boundaries, persistence, revocation and atomic claims.

## Requirements

- [L2-004](../specs/L2.md) — Store private boards

## Design

- [Detailed design](../detailed-designs/dispatch/board/README.md)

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

## Verification

See [acceptance tests](../verification.md), the [design](../designs.md), [mock gallery](../mocks/index.html) and [components](../design-system/index.html).

## Notes

Depends on 001, 002 and 003.

A browser retry after a dropped Run response must not create another job. Test replay after restart and reject a changed payload on the same form identifier.
