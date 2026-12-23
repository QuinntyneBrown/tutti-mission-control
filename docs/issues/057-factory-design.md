# 057 — Read factory activity without confusing it with board work

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Check a reporting connector, distinguish historical outcomes from current load and investigate a recent job without exposing its contents. Keep the board and its commands separate.

## Requirements and design

- [L2-010 AC7–12](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) covers reporting identities, expiry, capacity and job history.
- [L2-006 AC1, 10–14, 18](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) covers themes, keyboard use and narrow screens.
- [Check a target](../journeys.md) and [Monitor machines and jobs](../detailed-designs/telemetry/monitor-jobs/README.md) define the owner flow.
- Reuse the [Live dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj), its shared tokens and the existing [Factory mock](../mocks/pages/live/factory.html). Place a source selector over ledger totals, recent activity, current CPU and finished outcomes. Keep missing, stale and zero measurements distinct.

## Verification

Follow the [definition of done](../definition-of-done.md). Exercise filtering, source changes, keyboard inspection and loss of a current report.

[Iterations 0001–0040](../design-iterations/057-factory.md) cover the design and 14 exported examples. The new [acceptance test](../../tests/factory-design.test.mjs) initially failed because the manifest had no Factory starting view. It now exercises both reporting sources, filtering, empty and stale reports, row navigation and measured zeros. The design uses fictional records and makes no changes to the running Angular product.

Magic Patterns type-checked and built the design and both screens. Chromium checked 364 width/theme combinations and 56 axe runs on Factory. All 84 clean screenshot pairs matched the static files to the same prototype code at 360, 768 and 1280 pixels in both themes. A mixed pass that ran axe before screenshots showed minor raster differences, so the visual comparison used fresh pages.
