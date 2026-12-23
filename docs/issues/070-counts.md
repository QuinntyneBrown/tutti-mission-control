# 070 — Trace a count to its jobs or reporting machines

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Replace the assumed samples in Job counts with a shared chart and table that explain which jobs are counted, which reporters are current and when gaps prevent a complete total. Preserve the difference between zero and missing observations.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-003 AC6–7, L2-006 AC1, AC10–14 and AC18, L2-009 AC1–5, L2-010 AC2–6, L2-011 AC1–4, AC6 and AC8–9, L2-012 AC2–5, L2-014 AC5–7, L2-015 AC5–6 and L2-018 AC1–3 and AC6.

[Monitor jobs](../detailed-designs/telemetry/monitor-jobs/README.md) · [Count examples](../research/mission-control/changes.md) · [Live](../mocks/pages/live/default.html) · [Table](../mocks/pages/live/table.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Test state-only and measured counts, mixed freshness, repeated references, a held keyboard selection, touch, table equivalence, bounded range and the exact 120/121 second threshold. Keep observations separate from commands and private outcomes.

[Iterations 0625–0687](../design-iterations/070-counts.md) and the [acceptance test](../../tests/dashboard-design.test.mjs) cover this change. Initial tests failed on the assumed count series, missing source details and inaccessible chart marks. A further check caught a board-wide source label on a two-reporter measurement. All twelve dashboard tests passed after the corrections. Both versions passed touch, keyboard, table, scope, range, recovery and fifteen state or measurement scenarios.

Magic Patterns built all three frames. The hosted previews showed partial coverage and a tracked workflow. We corrected a clipped end marker and keyboard access and contrast in the evidence panel. Across 158 examples, 4,108 responsive checks and 632 axe scans passed. All 948 screenshot pairs matched in the separate comparison without accessibility instrumentation.
