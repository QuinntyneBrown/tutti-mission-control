# 093 — Keep the inspected reading below the Job counts headings

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

Keep the observation time, values and reporter details visible together in Table. On a short landscape screen the heading can cover the time. After rotation the row can also fall below the visible table. Where space allows, start the visible rows at a complete observation so a detached coverage label cannot be mistaken for another reading. Let the owner tab to another reading without changing the selection.

## Requirements and design

[Owner journeys](../journeys.md) · [L2-006 AC1 and AC12–14](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) · [L2-011 AC3 and AC9](../specs/L2.md) · [Monitor jobs](../detailed-designs/telemetry/monitor-jobs/README.md)

[Magic Patterns dashboard](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [Selected table row](../mocks/pages/live/point-table.html) · [Held reading](../mocks/pages/live/point.html) · [Different reading times](../mocks/pages/live/independent.html) · [Checks 0674–0679](../design-iterations/070-counts.md)

## Verification

Follow the [definition of done](../definition-of-done.md). Open the selected example at 568 × 320. Rotate the screen and change the theme. Switch between Chart and Table, step in both directions and inspect multiple rows with Tab. Check the full row against the visible space below the sticky heading. A layout change must preserve focus, the selected instant and the surrounding dashboard.

## Result

At 568 × 320 the heading covered 17 pixels of the selected row. Stepping to the previous reading hid 11 pixels. Tabbing to a different time left 22 pixels of its details below the table. A separate check found that the earlier Waiting time could disappear below the newer Active reading.

The shared design measures the header and the tallest reading. It reserves space for both and repositions a held reading when the table changes size. The visible list starts at a row boundary when space allows. Tab reveals each complete row without selecting it. Enter selects that reading. A manual scroll stays in place until the owner asks to reveal a reading or the layout changes.

The [five regression tests](../../tests/dashboard-design.test.mjs) exposed these failures and a detached coverage label above the selection. They passed with the other dashboard, series, layout, monitoring and gallery tests, 54 in all.

In the hosted Magic Patterns preview, stepping to 10:08:30, choosing Chart and returning to Table preserved two active jobs and zero waiting. Changing to the light theme kept the same selection. All three frames built and passed the type check.

A local build of the shared Magic Patterns source and the offline HTML agreed in 626 paired checks across 15 Live and Review examples in both themes. These included 270 Tab stops and 270 checks at different viewport sizes. Each pair agreed on the selected time, focus, visible row text and scroll position. The row stayed entirely below the heading and above the lower edge of the scroll area.

WebKit passed another 80 checks in light and dark themes. Eight filtered gallery visits opened the intended offline files. Six Live and Review examples kept the same selected time and complete row across six screen sizes in both themes. On the selected example, Earlier observation moved to 10:08:30 and switching to Chart and back kept that time.

The [full design comparison](../design-iterations/README.md#verification) found identical images for the selected table example at all three sizes in both themes. A second pass on the first 200 views also passed all 5,200 layout checks and 800 automated accessibility scans.
