# 076 — Preview, save and restore a board layout

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Edit a working copy of the current dashboard, preview its actual placement and restore each saved board independently. Make movement, sizing, maximize, cancellation and error recovery available on touch and keyboard in Live and Review.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1 and AC10–18, L2-013 AC4 and AC8, L2-014 AC3, L2-015 AC3–6, L2-016 AC1–9, L2-017 AC1 and AC3–5 and L2-018 AC3 and AC5–6.

[Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md) · [Registered tiles](../detailed-designs/telemetry/configure-tiles/README.md) · [Live](../mocks/pages/live/default.html) · [Layout editor](../mocks/dialogs/layout/default.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Check saved versus draft state, insertions and duplicate identity, all four sizes and responsive placement. Exercise drag, touch, keyboard, validation, undo, reset, cancel, save failure, conflict, reload, unavailable types, temporary maximize and read-only Review. Compare the built design and offline examples.

[Iterations 0880–0918](../design-iterations/076-layout.md) and the [acceptance test](../../tests/layout-design.test.mjs) cover this change. The initial tests failed on working copies, duplicate chart identity and temporary focus. Follow-up checks exposed lost Live filters and misplaced focus after removing a maximized tile. Both prototypes now pass these paths, including undo, retry, touch, keyboard and actual drag and drop. A newer saved revision requires an explicit decision.

Magic Patterns built all three frames. The 54 examples passed 1,404 layout checks and 216 automated accessibility scans. Of 324 paired screenshots, 299 matched exactly. The largest variation was 28 pixels, with a maximum channel difference of 7 out of 255. A separate hosted preview verified space between the Events filter and restore control.
