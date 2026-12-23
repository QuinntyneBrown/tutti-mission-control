# 062 — Write and save a private issue without starting work

**Status:** Completed · **Type:** Design · **Journey:** J01

## Goal

Make the boundary between writing and authorizing work explicit. Preserve the title, description and assignment through correction, cancel checks and failed saves.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-001 AC1, AC9 and AC11, L2-002 AC2–4, L2-004 AC4 and L2-006 AC1, AC4, AC9–11 and AC17–19 cover private drafting.

Start from [Authorize work](../detailed-designs/boards/authorize-work/README.md) and [New issue](../mocks/dialogs/issue/default.html). Title and description precede optional assignment. BoardStore trims the title, preserves the description and permits an unpinned issue or a prompt-enabled target on the board. Keep sharing and dispatch in the separate release step.

## Verification

Follow the [definition of done](../definition-of-done.md). Check whitespace correction, safe cancellation, stale assignment, first use with no machine, multiline preview and an item-specific Backlog confirmation.

[Iterations 0171–0212](../design-iterations/062-drafts.md) and the [acceptance test](../../tests/owner-work-design.test.mjs) cover this change. The missing required state failed first. The updated editor handles whitespace independently, retains content on correction, explains unavailable assignments and prevents a duplicate save during recovery. The interactive design stores a sample in memory. The offline examples retain only fixture choices after navigation.

Magic Patterns built and type-checked all affected views. Chromium passed both keyboard walkthroughs, 1,040 layout checks and 160 axe scans. Of 240 paired screenshots, 238 were byte identical. The other two differed at seven and two edge pixels on light phone controls.
