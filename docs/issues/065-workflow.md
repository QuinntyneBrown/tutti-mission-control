# 065 — Choose an advertised workflow and validate the exact version

**Status:** Completed · **Type:** Design · **Journey:** J01

## Goal

Keep the owner in control of which workflow and assignment are authorized, through catalog changes and uncertain receipts.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-001 AC5, AC8, AC10–11, L2-002 AC5 and AC7, L2-004 AC6 and AC8–9, L2-005 AC2–4, AC8–11 and AC14, L2-006 AC4, AC7–11, AC13–14 and AC17–18.

[Authorize work](../detailed-designs/boards/authorize-work/README.md) · [Run workflow](../mocks/dialogs/workflow/default.html) · [Version changed](../mocks/dialogs/workflow/version-changed.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Check explicit catalog refresh, input compatibility, target availability, retry identity and the receipt in both designs.

[Iterations 0309–0369](../design-iterations/065-workflows.md) and the [acceptance test](../../tests/owner-work-design.test.mjs) cover this change. Both acceptance tests initially failed on the old generic form. They now cover compatibility, required input validation, offline assignment, explicit replacement, retry and conflict recovery. Separate browser walks exercise both prototypes.

Magic Patterns passed type and build checks for all three frames. Across 81 views, 13 widths and both palettes, the 2,106 layout checks and 324 axe audits exposed a short disclosure target, corrected to the token minimum. An isolated overflow reading at 320 px cleared in a repeat scan and 50 alternations between 320 and 1280 px. The clean comparison of 486 local screenshot pairs found 461 identical and 25 with 1–23 edge pixels of difference each.
