# 063 — Review the exact prompt and move one issue to Ready

**Status:** Completed · **Type:** Design · **Journey:** J01

## Goal

Authorize a single saved issue, keep its identity intact and avoid confusing a change in assignment with a started job.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-001 AC2–4, AC6 and AC11, L2-002 AC2–4 and AC7, L2-005 AC3, AC8–10 and AC14, L2-006 AC4, AC9–11 and AC17–18 apply.

Use [Authorize work](../detailed-designs/boards/authorize-work/README.md) and [Move to Ready](../mocks/dialogs/detail/default.html). The stored issue is read-only. Review the target change and answer policy before authorizing. An unchanged assignment can enter Ready and wait. Check prompt permission for a new pin and reconfirm Backlog status before release.

## Verification

Follow the [definition of done](../definition-of-done.md). Exercise unassigned work before first pairing, changed permissions, offline pins, consent, a concurrent release and a receipt that retains the ID.

[Iterations 0213–0255](../design-iterations/063-release.md) and the [acceptance test](../../tests/owner-work-design.test.mjs) cover this change. The initial check found no issue identity. The corrected release flow also updates the previous first-use assertion. The API accepts an unchanged unassigned issue before first pairing. Review 059 had blocked this unnecessarily. The test now follows the issue into Ready and checks that no machine is fabricated.

Both prototype and local walkthroughs passed, including reassignment to an offline pin and following a first issue without machines. Magic Patterns type-checked and built the three views. Chromium passed 1,456 width and palette checks and 224 axe scans. Of 336 screenshot pairs, 333 were identical and three differed by one pixel apiece on the input edge.
