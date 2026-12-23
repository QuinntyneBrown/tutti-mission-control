# 072 — Select a report without losing another event at the same instant

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Let the owner investigate an individual job event, identify the actual command state and inspect a late or simultaneous observation without losing the active machine, range or chart.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-003 AC1–7, L2-006 AC1 and AC10–18, L2-009 AC1–5, L2-010 AC2–5, L2-011 AC1–4 and AC6–9, L2-012 AC2, L2-013 AC1 and AC3–6, L2-014 AC2 and AC5, L2-015 AC5–6 and L2-019 AC5–6.

[Monitor jobs](../detailed-designs/telemetry/monitor-jobs/README.md) · [Two events at the same instant](../research/mission-control/charts.md) · [Live dashboard](../mocks/pages/live/default.html) · [Review](../mocks/pages/review/default.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Check command and local state independently, equal timestamps, distinct deliveries, new and removed selections, scopes, interruptions, late receipts, keyboard and touch. Verify the reveal position on a narrow phone and around 992 px.

[Iterations 0721–0764](../design-iterations/072-events.md) and the [acceptance test](../../tests/dashboard-design.test.mjs) cover this change. The three initial tests failed on missing delivery identity, absent event controls and a local queue shown as a board state. We also corrected a count of commands presented as recorded jobs and restored keyboard scrolling while disconnected. All 29 dashboard and owner tests passed. Both versions passed keyboard, touch, delayed receipt, identical machine name and tied fault checks.

Magic Patterns built all three frames. The hosted preview showed the B failure, the C start and the retained claim at 10:00:55. Across 327 static states, 8,502 layout checks and 1,308 axe scans passed. A separate comparison of 302 mapped examples produced 1,740 identical pairs and 72 differing by at most 15 pixels and two color levels per channel.
