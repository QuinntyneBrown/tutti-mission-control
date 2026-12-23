# 075 — Cross archive boundaries and return to Live safely

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Show which adjacent interval is ready, pending, missing or unavailable. Stop at known limits, preserve the last usable frame and restore the owner’s Live selection only after all required checks succeed.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1 and AC10–14 and AC17–18, L2-010 AC4–5, L2-011 AC3–4 and AC8, L2-012 AC2–7, L2-013 AC1–8, L2-014 AC1–2 and AC4–7, L2-015 AC3–6 and L2-019 AC1–7.

[Directional playback](../detailed-designs/telemetry/review-run/README.md) · [Research](../research/mission-control/changes.md) · [Continuous](../mocks/pages/review/continuous.html) · [Refresh failure](../mocks/pages/review/refresh-failed.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Check both directions at the shared endpoint, a late response after reversal and exit, failed and empty reads, live and archive limits and restored filters. Inspect current evidence while waiting, the error path, keyboard recovery and the command interlock in both prototypes.

[Iterations 0844–0879](../design-iterations/075-continuity.md) and the [acceptance test](../../tests/review-design.test.mjs) cover this change. The first checks failed on static window labels, an untracked refresh and a lost Live run. The corrected designs passed clock-controlled crossings, retry, cancellation, expiry, permission loss, sign-out and filter restoration. The HTML checks include a selected run reached from a Live event.

Magic Patterns built all three frames. The 157 views passed 4,082 layout checks and 628 automated accessibility scans after improving failure text contrast. Of 942 paired screenshots, 914 matched exactly. The largest variation was 67 pixels, with a maximum channel difference of 7 out of 255.
