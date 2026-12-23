# 058 — Keep private work out of sign-in and recovery

**Status:** Completed · **Type:** Design · **Journey:** J01

## Goal

An owner opening the remote site must know whether to enter a password, retry the connection, wait or sign out. No private board should appear during a check, on denial or after a session ends.

## Requirements and design

- [L2-008 AC1 and AC6–8](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation), [L2-004 AC1](../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes), [L2-015 AC3–4](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval) and [L2-006 AC1–2 and AC10–11](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods).
- [Sign in remotely and open Home locally](../journeys.md) · [Authorize the board owner](../detailed-designs/access/authorize-owner/README.md).
- Separate the access screen from the private view in the [dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj). Reuse the Tutti lockup, field, alert and button styles. Match the [HTML states](../mocks/pages/login/default.html). Keep the preview offline and make sample-only use explicit.

## Verification

Follow the [definition of done](../definition-of-done.md). Check the access boundary, error recovery, form behavior and local owner exception.

[Iterations 0041–0071](../design-iterations/058-access.md) and the [acceptance test](../../tests/access-design.test.mjs) cover the offline preview. The test first found a password field on Access denied. The revised design removes it, clears private views and offers an explicit exit. Actual authentication and session policy stay in the product.

Magic Patterns type-checked and built all three affected views. Chromium checked 20 access examples at 13 widths in two themes, including 80 axe checks. All 108 clean screenshot comparisons matched the 18 named access states at three widths in both themes.
