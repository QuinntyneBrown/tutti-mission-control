# 069 — Show the last confirmed update during a connection loss

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Let the owner tell a live board from its last known snapshot, inspect the reason commands are paused and resume once the board and capabilities have been verified. Separate persistent connection warnings from individual command feedback.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-001 AC1–2, AC5 and AC11, L2-002 AC3–4, L2-003 AC2–3, AC5–6 and AC8, L2-004 AC1 and AC8–9, L2-005 AC7, L2-006 AC1, AC7–14 and AC18–19, L2-008 AC1 and AC8, L2-009 AC3, L2-010 AC1 and AC8, L2-011 AC1–2, AC6 and AC9, L2-012 AC4, L2-014 AC1–2 and AC7, L2-015 AC3–6.

[Resume Live](../detailed-designs/telemetry/resume-dashboard/README.md) · [Monitor jobs](../detailed-designs/telemetry/monitor-jobs/README.md) · [Reconnect](../mocks/pages/live/reconnecting.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Exercise interrupted, expired, denied, overlapping and failed refreshes. Verify that pause applies across navigation and that successful retry preserves filters. Test both artwork and keyboard paths with sample data only.

[Iterations 0565–0624](../design-iterations/069-live.md) and the [acceptance test](../../tests/dashboard-design.test.mjs) cover this change. The initial acceptance cases failed without last-known labels, recovery steps or individual notification actions. New tests also caught a Board detour bypassing the simulated access outcome and two different failures sharing the same history. All seven dashboard cases passed. The two versions passed interactive recovery, missing-grant, filter, original-request and keyboard exercises.

Magic Patterns built all three frames. The hosted preview showed the interrupted five-minute view of #34. A cramped action at 639 px and a mismatch between the displayed connection label and accessible name were corrected. All 73 examples passed 1,898 layout checks and 292 axe scans. All 438 screenshot pairs matched in a separate comparison without accessibility instrumentation.
