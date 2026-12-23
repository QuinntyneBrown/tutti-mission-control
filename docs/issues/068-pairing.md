# 068 — Hand off one pairing code and inspect revocation impact

**Status:** Completed · **Type:** Design · **Journey:** J01

## Goal

Separate issuing a board code from successful connector enrollment. Show the exact installation and affected work before access is removed.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-002 AC2–3, L2-003 AC5, L2-004 AC3–5 and AC10–12, L2-005 AC1–2, AC6 and AC11, L2-006 AC1, AC3, AC9–11 and AC17–18, L2-007 AC2 and AC10.

[Manage boards](../detailed-designs/boards/manage-boards/README.md) · [Operations](../operations.md) · [Pair machine](../mocks/dialogs/pair/default.html) · [Revoke access](../mocks/dialogs/remove/default.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Test code replacement, expiry, status lookup, private handoff, cancel, affected claims and pins, and access recovery. Use only unmistakable sample values.

[Iterations 0504–0564](../design-iterations/068-enrollment.md) and the [acceptance test](../../tests/machine-design.test.mjs) cover this change. The initial tests failed on unguarded code display and missing impact controls. Follow-up tests caught re-pairing on the wrong board and old work behind the access warning. All eight machine tests passed after correction. The two interactive versions passed replacement, cancellation, duplicate name, re-enrollment and recovery exercises. All 101 exceptional item and timeline round trips restored focus.

Magic Patterns checked all three frames and rendered the expanded revocation review. Across 67 examples the two themes and 13 widths passed 1,742 layout checks and 268 axe scans. Of 402 screenshot pairs, 391 matched exactly and the remaining 11 differed by at most 14 pixels along rendered edges. The prototypes simulate code issuance, check-in and revocation with fictional data.
