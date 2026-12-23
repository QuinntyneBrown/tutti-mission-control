# 066 — Inspect a claim, its jobs and its outcome

**Status:** Completed · **Type:** Design · **Journey:** J01 and J02

## Goal

Trace a saved item through acceptance and execution. Separate observed waiting intervals, preserve the owner’s place in history and keep answer text outside telemetry.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-001 AC11, L2-003 AC1–9, L2-005 AC5–10, AC12 and AC14, L2-006 AC5–6, AC10–11 and AC17–18, L2-010 AC3–5, L2-011, L2-013 AC1 and AC4, L2-015 AC5–6.

[Monitor jobs](../detailed-designs/telemetry/monitor-jobs/README.md) · [Observed waiting](../research/mission-control/tutti.md) · [Run details](../mocks/dialogs/result/default.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Verify job state, claimant, execution, blocked versus queued time, interruption, partial reports, authorized result text and keyboard return paths.

[Iterations 0370–0437](../design-iterations/066-inspection.md) and the [acceptance test](../../tests/owner-work-design.test.mjs) cover this change. The original single-line references failed both new checks. Tests now exercise per-job references, timing, privacy, paused inspection and keyboard return. The same walkthroughs passed against Magic Patterns source and HTML. All 61 exceptional and long-board follow paths preserved the record ID and restored focus.

Magic Patterns checked all three frames. All 3,016 layout checks across 116 views and 464 axe audits passed. Among 696 clean local screenshot comparisons, 624 were byte-identical and 72 differed on 1–18 edge pixels each.
