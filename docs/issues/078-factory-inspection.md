# 078 — Hold a dated Factory sample and assess reported capacity

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Preserve a dated activity sample during inspection and make a new arrival, expired source, ambiguous job and uncertain free capacity understandable. Help an owner choose a reporting source and inspect work without exposing job content.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1 and AC10–18, L2-008 AC7–8, L2-010 AC1–2 and AC6–12, L2-014 AC7 and L2-015 AC3–6.

[Monitoring design](../detailed-designs/telemetry/monitor-jobs/README.md) · [Stationary pointer](../research/mission-control/tutti.md#what-changes-under-a-stationary-pointer) · [Capacity](../research/mission-control/charts.md#capacity-is-a-separate-question) · [Factory](../mocks/pages/live/factory.html) · [Full sample](../mocks/pages/live/factory-long.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Test a stationary pointer, two indistinguishable anonymous entries, releasing an inspection, five failures out of 100 and nine out of 124, explicit switching at 60 and 61 seconds, connection and access loss, free and unknown capacity, grouped delays, keyboard, touch, forced colors and the same workflows in both designs.

[Iterations 0963–1000](../design-iterations/078-factory-inspection.md) and the [acceptance test](../../tests/factory-inspection.test.mjs) cover this change. The original acceptance checks failed. A further test reproduced a stationary pointer moving from position 91 to 71 as a notice appeared. Keeping the notice below the grid fixed the issue. The 14 new interaction checks passed against the local build of the Magic Patterns source and the HTML examples, as did the earlier Factory test in the gallery.

Magic Patterns type-checked and built all three frames. The catalog pairs 988 named views with 988 HTML files. The Factory and adjacent Live examples passed 1,456 layout checks and 224 automated accessibility scans. All 336 uninstrumented screenshot pairs matched. A separate keyboard and touch exercise tested 15 widths in each theme, including forced colors, sticky column headings and immediate movement after resizing the marks.
