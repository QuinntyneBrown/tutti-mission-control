# 003 — Record legal transitions

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

Reject skipped and repeated terminal updates.

## Requirements

- [L2-003](../specs/L2.md) — Record legal transitions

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

Independent core rule.

The Software Development workflow produced the [implementation](../../core/progress.mjs) and its [tests](../../core/progress.test.mjs).
