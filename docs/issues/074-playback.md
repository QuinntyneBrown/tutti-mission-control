# 074 — Seek and step through a recorded run without losing the selected report

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Give Review one accessible clock for direct UTC entry, scrubbing, real-time playback and event or fault jumps. Make each stop explain what happened and which tiles changed with it.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1 and AC10–14 and AC18, L2-009 AC4–5, L2-010 AC3–5, L2-011 AC3–4 and AC8, L2-012 AC1–5 and AC7, L2-013 AC1–4 and AC6–8 and L2-019 AC1–3 and AC5.

[Playback](../detailed-designs/telemetry/review-run/README.md) · [Fault research](../research/mission-control/changes.md) · [Review](../mocks/pages/review/default.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Check strict event stepping at ties, fault selection and wrap, visibility, focus, UTC bounds, synchronized counts and reporting, two-way rates, pause, restart and read-only behavior. Exercise both versions with a controlled clock.

[Iterations 0808–0843](../design-iterations/074-playback.md) and the [acceptance test](../../tests/review-design.test.mjs) cover this change. The initial three playback checks lacked a working transport. The follow-up sample check caught a collapse of the open evidence panel during a seek. All nine interval and playback checks passed after correction.

Magic Patterns built all three frames. Both versions passed both directions at all seven rates, strict stepping, ties, wrap, UTC entry, cutoff and endpoint tests. The 122 views passed 3,172 layout checks and 488 automated accessibility scans. Of 732 paired screenshots, 709 matched exactly. The other 23 differed by at most 47 pixels per image with a maximum channel change of 7 out of 255.
