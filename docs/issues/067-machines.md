# 067 — Compare paired machines and inspect reported Tutti peers

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Let the owner find a paired installation, inspect local availability and claims, then scope Live by stable ID without treating a discovered peer as paired.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-002 AC2–5, L2-003 AC5–7, L2-005 AC2 and AC11, L2-006 AC1, AC3, AC5–6, AC9–11 and AC17–18, L2-010 AC1–2 and AC6–9, L2-011 AC2 and AC9, L2-013 AC1 and AC8, L2-015 AC3.

[Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md) · [Manage machines](../mocks/dialogs/machines/default.html) · [Machine details](../mocks/dialogs/machine/default.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Verify board scope, connectivity, permission, claimant and execution distinctions, peer expiry and read-only discovery.

[Iterations 0438–0503](../design-iterations/067-machines.md) and the [acceptance test](../../tests/machine-design.test.mjs) cover this change. The generic list and detail views failed both initial tests. The three passing acceptance tests cover the directory, first and expired observations, peer capacity and archived access. Walkthroughs on both surfaces verified filtering and keyboard return. Another 76 offline transitions retained the expected IDs and fit at 320 px.

Magic Patterns built all three frames. The 75 views passed 1,950 layout checks and 300 axe audits in both themes. A long peer list initially scrolled past the machine identity. Focusing the heading resolved the mismatch. Of 450 clean local screenshot pairs, 408 matched byte for byte and 42 differed on 1–24 edge pixels.
