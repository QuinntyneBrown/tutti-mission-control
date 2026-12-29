# 122 — Align the Angular console with the existing mocks

**Status:** Completed

## Goal

For L2-006 and the existing [owner journeys](../journeys.md), keep one theme control in the header and match the responsive layout of the implemented screens without changing functionality.

## Design

Use the [prototype references](../designs.md), [Live](../mocks/pages/live/default.html), [board chooser](../mocks/dialogs/boards/default.html), [job](../mocks/dialogs/job/default.html), [Board](../mocks/pages/board/default.html) and extracted [patterns](../design-system/patterns/mission-control.html).

## Verification

Check dialog focus, visual structure, both themes and responsive layouts with Playwright and run npm test.

The initial Card settings regression check found one unwanted theme button. The corrected shared header owns the theme control. Both kinds of dialog inherit the palette. The Playwright comparison checks the header, dialog, prompt and footer against the standalone mock at 360, 768 and 1280 pixels. The existing journey scope and mock files are unchanged.
