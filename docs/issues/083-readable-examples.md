# 083 — Make the shared examples readable by keyboard and speech

**Status:** Completed · **Type:** Design · **Journey:** J01 and J02

## Goal

Use the Mission Control guide to compare a job, a capacity indicator and an error in both themes. Keep the ratio of each measured swatch accurate while making its label readable. Preserve the meaning of muted states and match visible and spoken control names.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1 and AC10–14, L2-010 AC1–3, AC7–8 and AC10–12, L2-011 AC4 and L2-014 AC7.

[Mission Control guide](../design-system/patterns/mission-control.html) · [Job list](../design-system/components/job-list.html) · [Capacity](../design-system/components/slots.html) · [Colors](../design-system/foundations/color.html) · [Dated Factory report](../mocks/pages/live/factory.html) · [Machine directory](../mocks/dialogs/machines/default.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Use the [guide review](080-mission-patterns.md) as the baseline. Run the applicable automated WCAG checks in both themes and inspect a non-text pair, a de-emphasized job, a disabled picker and a machine's accessible name. Keep the shared product tokens and the comparison data intact.

## Result

The [five regression tests](../../tests/guide-accessibility.test.mjs) first exposed problems with names and contrast, swatch labels, clipped tooltips, references between examples and the small network diagram. All five now pass. The earlier guide review found issues on 30 pages. The follow-up checked all 118 pages, including examples that share the same styles.

- The [color reference](../design-system/foundations/color.html) shows a measured pair inside a swatch and prints its ratio and threshold on a readable surface. Decorative lines carry a separate label. Both palettes retain their original token values.
- A capacity indicator announces used and total slots. Muted job rows keep readable text. The [job picker](../design-system/components/job-picker.html) distinguishes an unavailable action from an empty list. Each example owns its labels and popup references.
- The [network diagram](../design-system/components/network-ring.html#anatomy) includes an expandable list for each labelled example. At 320 pixels, Enter reveals all five names and statuses in the anatomy sample. The text matches the graphic's accessible names.

In Chromium, 472 automated accessibility scans at 320 and 1,280 pixels in both themes reported no violations of the selected WCAG A and AA rules. The guide passed 3,068 layout checks across 13 widths and both themes without external requests or script errors. Visual checks included the tooltip, job list, status badges, slots, color reference and expanded network list. These checks cover the reference examples. The [design review](../design-iterations/README.md#verification) covers the working prototype and mocks.
