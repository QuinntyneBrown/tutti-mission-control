# 079 — Find a design by task, requirement or iteration

**Status:** Completed · **Type:** Design · **Journey:** J01 and J02

## Goal

Make the full Mission Control review navigable from disk. Find a specific change, inspect the corresponding screen in either theme, open its working HTML mock and identify the matching state in Magic Patterns.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-006 AC1, AC10–14 and AC18 in the [owner interface](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods). Every change must point to an existing criterion, an existing mock and a named prototype state.

[Review log](../design-iterations/README.md) · [Design walkthrough](../designs.md) · [View map](../detailed-designs/README.md#magic-patterns-view-map) · [Mock manifest](../mocks/manifest.json)

## Verification

Follow the [definition of done](../definition-of-done.md). Verify the sequence, criteria and links. Exercise search, keyboard navigation, deep links, empty search recovery and preview sizing in both themes from a local file. Confirm the no-script index keeps every mock reachable.

The [gallery checks](../../tests/design-gallery.test.mjs) initially failed for all five scenarios. A later test caught dialog previews taking keyboard focus while the owner searched. The test now awaits the dialog load. A sixth check verifies that opening the actual dialog still transfers focus. All 20 screen groups retained the search field in the embedded preview exercise. The [generator](../../tools/build-design-gallery.mjs) now verifies the review ranges, individual criteria, unique changes and 988 named examples. The [gallery](../mocks/index.html) searches all 1,000 checks from a local file. A separate pass searched every numbered entry and verified its displayed check, state name and target file. With scripting disabled, all mock files remain linked.

The new index passed 190 layout checks and 20 automated accessibility scans in Chromium. The first run found that resizing could move the active result out of sight and the result counts were missing from the accessible names. Both are covered in the current tests. The [walkthrough](../designs.md) and [usage notes](../mocks/README.md#find-a-design) cover keyboard controls, direct links and the limits of the fictional examples. The review tools are separate from the 1,000 owner-facing design changes.
