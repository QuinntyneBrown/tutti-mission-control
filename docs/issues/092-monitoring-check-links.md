# 092 — Find the monitoring examples by their current acceptance criteria

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Let a reviewer open the evidence for one [monitoring requirement](085-monitoring-evidence.md) without guessing which example names to search for. Keep the existing 1,000 change numbers stable. Show related checks for a criterion alongside one selected starting example. Keep each criterion together, emphasize the match and allow a whole result to fit on short phones.

## Requirements and design

[J02](../journeys.md) · [L2-010 AC13–24 and L2-013 AC9–11](../specs/L2.md) · [Magic Patterns canvas](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=5a28PcroZq59jtor6uQHie) · [Five monitoring checks](../designs.md#five-checks-for-monitoring-and-review) · [Gallery](../mocks/index.html) · [Change log](../design-iterations/README.md)

## Verification

Follow the [definition of done](../definition-of-done.md). Open each filtered link from the change log. Compare the selected number, state name and HTML destination against the design. Check every result for the exact requested criterion. Test compact and spaced searches, keyboard selection, narrow screens and both themes.

## Result

The [15 monitoring criteria](../design-iterations/README.md#monitoring-and-review) now lead to 196 existing checks. A check can illustrate more than one criterion. The 225 references preserve the original numbers, mock files and Magic Patterns names. The Factory checks use the current Capacity and CPU panel and describe the expected result of keyboard navigation.

Three [gallery tests](../../tests/design-gallery.test.mjs) first exposed missing links, broad matches for a spaced number and a clipped selection. The gallery now treats **AC 1** and **AC1** alike, keeps each requirement number together and highlights the matching pair. Try [the held report](../mocks/index.html?change=0993&q=L2-010+AC+22), then press End to find the last matching change.

- The gallery, pattern guide and monitoring suites passed all 15 tests. All 1,000 numbered lookups opened the expected view, check and local file.
- Each link passed in light and dark themes at 320 and 1,280 pixels. The 60 visits returned 900 matching rows across the four combinations. Compact and spaced searches agreed. Home and End correctly selected the first and last results.
- At 320 × 480, 17 of the 1,000 entries exceeded the original list height. Every entry now fits individually. The general gallery checks passed at 19 widths in both themes. Automated checks found no violations of the selected accessibility rules across 20 general and 60 filtered gallery scans.
