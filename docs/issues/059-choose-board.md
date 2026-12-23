# 059 — Choose a board and start private work

**Status:** Completed · **Type:** Design · **Journey:** J01

## Goal

Select the right private workspace, handle duplicates and begin a new board without seeing results from the previous selection.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1–4, AC9–11, AC17–19, L2-008 AC1 and L2-015 AC3 apply to board selection, access and recovery.

Use the [boards design](../detailed-designs/boards/manage-boards/README.md). Separate the list of authorized boards from creation in the [Boards dialog](../mocks/dialogs/boards/default.html). Hide old content during a switch. Land on Live and guide the owner to New issue through Board.

## Verification

Follow the [definition of done](../definition-of-done.md). Exercise keyboard selection, trimmed names, caps, duplicate recovery, switching to an empty board and Backlog entry.

[Iterations 0072–0115](../design-iterations/059-boards.md) cover the selection and first-use flow. The [acceptance test](../../tests/board-choice-design.test.mjs) first found an unbounded name. It now checks keyboard return, filtering, creation, switching and a first private draft. The prototype preserves drafts during its session. Offline submission continues with a fixed sample issue to avoid recording private work.

Magic Patterns built and type-checked all three affected views. Chromium verified 34 paired examples at 13 widths in both themes and 136 axe scans. Of 204 clean screenshot pairs, 201 matched exactly. Three tablet views differed by 13–16 pixels on the scroll edge. The full name preview and the starting scroll position matched after correction.
