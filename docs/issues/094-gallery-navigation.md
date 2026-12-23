# 094 — Keep keyboard navigation and bookmarks on the chosen design

**Status:** Completed · **Type:** Design · **Journey:** J01 and J02

## Goal

Let someone move quickly through all 1,000 design checks, then reload or share the last selection. Keep focus on search or the results while the scaled example loads. When the owner opens the standalone example, put focus on its normal starting control.

## Requirements and design

[Owner journeys](../journeys.md) · [L2-006 AC1–2, AC10, AC13–14 and AC18](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) · [Magic Patterns states](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [Offline gallery](../mocks/index.html) · [Gallery design](079-gallery.md)

Start with [Sign in](../mocks/index.html?change=0050), [an invalid time](../mocks/index.html?view=review/bad-time) or [a workflow confirmation](../mocks/index.html?view=workflow/discard). Compare the focus behavior in the preview and the full example.

## Verification

Follow the [definition of done](../definition-of-done.md). Type into search and hold the arrow keys through several examples. Confirm that the highlight, preview, address and reopened design agree, including after rapid changes, a theme switch and a filter change. Verify all 988 previews and every numbered lookup. Open the sign-in form and a dialog from the gallery and check their initial focus.

## Result

Eleven previews took focus before the gallery could finish loading them. Holding Down from #0001 stopped at #0051 in Chromium. Sign-in, Review and workflow examples now disable interaction in the embedded preview before they set initial focus. Opening the full example still puts the owner on the password field, error summary, time field or Keep button.

WebKit previously highlighted #0861 but reopened #0820 after 140 rapid steps. The gallery now combines rapid address changes and saves the current result when the key is released. In both browsers, holding Down for 140 steps from #0001 reopened #0141. Replaying a burst from #0721 without a release event reopened #0861. A local browser that allows only fragment changes can restore the same selection. If it blocks both ways of saving the address, the gallery explains the limit and the example still opens.

All 988 previews kept focus in the gallery in both Chromium and WebKit. The 11 affected examples passed 44 standalone openings across both browsers and themes. Both browsers resolved all 1,000 numbered checks to the matching task, state name and file. All 13 [gallery tests](../../tests/design-gallery.test.mjs) passed with the access, Review and owner workflow tests, 40 in total. This change affects the offline gallery only.

The gallery passed 190 layout checks across 19 widths. The 60 filtered visits returned the same 900 matching rows for compact and spaced criterion numbers. Home and End selected the correct results. Automated checks found no violations of the selected accessibility rules in 20 general and 60 filtered scans.
