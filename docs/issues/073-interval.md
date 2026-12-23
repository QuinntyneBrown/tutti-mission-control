# 073 — Validate a UTC archive interval before replacing Review

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Let an owner select a machine or run, inspect the scope and inclusive time span, correct errors and retry a failed read while keeping the previous Review intact and read-only.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1, AC10–14 and AC17–18, L2-009 AC4–5, L2-010 AC2 and AC5, L2-011 AC2, L2-012 AC1–7, L2-013 AC1, AC4 and AC8, L2-014 AC4, L2-015 AC3 and AC5–6 and L2-019 AC6–7.

[Review a run](../detailed-designs/telemetry/review-run/README.md) · [Interval](../mocks/dialogs/interval/default.html) · [Review](../mocks/pages/review/default.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Exercise invalid dates, empty endpoints, ordering, current-time limits, compatible and incompatible filters, retry, cancellation, time boundaries and a machine that cannot be reached. Verify desktop, mobile, keyboard and touch paths in both designs.

[Iterations 0765–0807](../design-iterations/073-interval.md) and the [acceptance test](../../tests/review-design.test.mjs) cover this change. Initial tests failed for the missing draft, scope and retry controls. We corrected gallery navigation that bypassed validation, a lost run on reopening, missing scope error associations and the position of loading feedback. Five Review tests passed. Both versions also passed eleven invalid drafts, seven valid ranges, matching endpoints, cancellation, recovery and access checks.

All three Magic Patterns frames built. The hosted read showed the prior and proposed run independently. The 91 mapped examples passed 2,366 responsive checks and 364 axe scans. Of 546 separate screenshot comparisons, 520 matched exactly and 26 differed by at most 45 pixels and seven levels per color channel.
