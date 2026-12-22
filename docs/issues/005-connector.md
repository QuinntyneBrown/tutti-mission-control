# 005 — Poll and submit to Tutti

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

Check scoped catalog, local requests, restart and terminal outcomes.

## Requirements

- [L2-005](../specs/L2.md) — Poll and submit to Tutti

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

Depends on 004.

The live check found that a standalone Tutti job summary can include execution logs. Permit only explicit text output when the owner opts in. Discard summaries, known summary fallbacks and structured generator output.
