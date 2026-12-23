# 082 — Keep the focused correction in view when opening a dialog

**Status:** Completed · **Type:** Design · **Journey:** J01 and J02

## Goal

Open a long example directly on a phone, see the field that needs attention and correct it with the keyboard. A preview embedded in the gallery must leave the owner's search in focus.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1, AC9–11, AC13, AC17–18 and L2-016 AC4 and AC6–7.

[Missing title](../mocks/dialogs/layout/title.html) · [Check 0900](../mocks/index.html?change=0900) · [Layout editor](../detailed-designs/telemetry/edit-layout/README.md) · [Shared dialog](../design-system/components/dialog.html)

## Verification

Follow the [definition of done](../definition-of-done.md). Compare the keyboard destination in the prototype and matching standalone mocks when opened directly. Exercise a short phone, a tablet and a desktop. Check the focused control against the actual scrollable region and retain the separate gallery preview test.

The [new focus tests](../../tests/dialog-focus-design.test.mjs) first caught a blank title 98 pixels below the visible panel and a partially hidden job prompt. In the toolbar example the request warning disappeared above the panel. Repeated openings also revealed an interval form that shifted as it loaded.

The shared Magic Patterns dialog and [mock controller](../mocks/assets/mock.js) now measure the active control, its label and a short associated correction against the scrollable body. They account for the entrance animation, check again when fonts are ready and follow the active field after resizing. The [toolbar](../mocks/assets/mock.css) reserves space only while visible. An embedded gallery sample still leaves focus in search or results.

All four focus checks and the six gallery checks passed. The [missing title](../mocks/dialogs/layout/title.html), [unavailable assignment](../mocks/dialogs/issue/permission.html), [changed request](../mocks/dialogs/job/sharing.html), [blank workflow input](../mocks/dialogs/workflow/whitespace.html) and [invalid interval](../mocks/dialogs/interval/bad-clock.html) cover short-screen entry, a correction, Tab, reflow and toolbar visibility. Magic Patterns type-checked and built all three frames. The hosted mobile preview showed the title, its correction and the Save layout action together.

The final browser comparison opened all 519 examples in the dialog section at 320 × 568, 360 × 800, 768 × 1,024 and 1,280 × 800, alternating themes. The [saved issue](../mocks/dialogs/issue/success.html) intentionally returns to the board. In the other 2,072 paired openings, focus stayed in the dialog, the control was wholly visible within its scrollable ancestors and its center was unobstructed. The local build of the Magic Patterns source and the HTML mocks agreed on the focused control and scroll position throughout. The first HTML sweep had found 15 clipped openings. Four new automated tests protect the correction. The [change log](../design-iterations/README.md) retains 1,000 numbered owner tasks.
