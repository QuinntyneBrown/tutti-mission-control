# 061 — Find work and distinguish a claim from a running job

**Status:** Completed · **Type:** Design · **Journey:** J01 and J02

## Goal

Help the owner locate an issue, see why work is waiting, and distinguish assignment from execution without losing the four-lane model.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1, AC4–6, AC9–11 and AC15–18, L2-001 AC1, L2-002 AC2–5 and L2-003 AC5–9 define lane meaning, retained work and device scope.

Use the [board design](../detailed-designs/boards/manage-boards/README.md), [Board mock](../mocks/pages/board/default.html) and [work items in Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=mvj145md3UypfSXLdwmT64). Separate item state from the nested job progression and provide a keyboard route to each lane on a narrow screen.

## Verification

Follow the [definition of done](../definition-of-done.md). Check card interpretation, combined filtering, empty recovery, uncertain outcomes and focus. Preserve selected board privacy, counts and updates across width transitions.

[Iterations 0116–0170](../design-iterations/061-lanes.md) and the [acceptance test](../../tests/owner-work-design.test.mjs) cover this change. The first check could not find named lanes. The design now supports scoped searches, persistent filters, an offline reading mode and item-specific dialogs. Browser checks exercised column counts, queue semantics, sort order, focus restoration and keyboard shortcuts in both the prototype and HTML.

Magic Patterns type-checked and built all three affected views. Chromium passed 1,456 layout checks and 224 axe scans across 56 examples. All 330 clean screenshot pairs for 55 directly named views matched. An additional 76 inert dialog templates keep exceptional and long examples attached to the correct record.
