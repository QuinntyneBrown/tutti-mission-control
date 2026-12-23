# 071 — Explain repeated and incomplete waits for each job

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Let the owner tell an open wait from a completed queue duration, see repeated blocking, and check each estimate against the actual local job reports visible at the selected time.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-003 AC3 and AC5–7, L2-006 AC10–15 and AC17–18, L2-009 AC1–5, L2-010 AC3–5, L2-011 AC4, L2-012 AC7, L2-013 AC1 and AC4 and L2-015 AC5–6.

[Monitor jobs](../detailed-designs/telemetry/monitor-jobs/README.md) · [Explain the wait](../research/mission-control/changes.md) · [Job timing](../mocks/dialogs/result/wait.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Check repeated phases and interruptions, missing queue boundaries, a cancelled job, separate attempts, changing reasons, keyboard navigation and replay with no future evidence.

[Iterations 0688–0720](../design-iterations/071-waits.md) and the [acceptance test](../../tests/owner-work-design.test.mjs) cover this change. The three new tests initially failed for absent timing and filtering controls. All twelve owner workflow tests passed after implementation and a full export. Both versions passed repeated visits, incomplete history, archive cutoff, cancellation, reason matching and keyboard focus checks.

All three Magic Patterns frames built. The hosted preview showed the four separate visits and totals. Across 150 examples, 3,900 responsive checks and 600 axe scans passed. In a separate 900-pair comparison, 835 screenshots matched exactly. The remaining pairs differed by at most 17 pixels each and two levels per color channel.
