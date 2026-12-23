# 091 — Show which Live settings will reopen after a layout save

**Status:** Completed · **Type:** Design · **Journey:** J02

## Goal

An owner can change the machine, run, range or presentation without moving any tiles. Show those pending choices before saving. During Review, distinguish the Live settings that will reopen from the historical view being inspected.

## Requirements and design

[J02](../journeys.md) · [L2-011 AC5 and AC7, L2-016 AC6–9](../specs/L2.md) · [Edit layout](../detailed-designs/telemetry/edit-layout/README.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj)

[Live with Air](../mocks/pages/live/filter-air.html) · [Review](../mocks/pages/review/default.html) · [Empty draft](../mocks/dialogs/layout/invalid.html) · [Changes 0897–0898 and 0910–0911](../design-iterations/076-layout.md)

## Verification

Follow the [definition of done](../definition-of-done.md). Change only Live filters. Compare the proposed values with saved settings, cancel and reopen. Inspect the same settings from Review after switching its presentation. Clear a saved machine and run, then confirm they stay cleared. Verify keyboard disclosure, empty-draft recovery, board-local reload and the absence of readings and playback time in the saved example.

## Result

Four new [layout checks](../../tests/layout-design.test.mjs) first exposed a misleading “No changes” message, missing information about Review saves, a previously cleared machine and run returning, and hidden tiles losing their presentation. The 41 checks for layout, monitoring, Review, telemetry and dialog focus now pass together.

**Live settings** shows the five choices that will reopen on this board. Changed values include their previous settings. The first comparison uses defaults. Saving a layout in Review preserves the Live selection from entry. Hiding Job counts and Events, reloading and restoring the defaults keeps Table and Faults selected. A saved example contains configuration and selection data only.

- The hosted phone and desktop previews showed the disclosure in Review and Live. An interaction in Magic Patterns selected Table and Faults on Air, opened Edit layout and confirmed three differences from the defaults. The shared source and all three frames passed the project build.
- Across all 54 editor examples at four sizes, 216 pairs agreed on the initial focused control and scroll position. No control was obscured.
- A separate pass opened all 54 examples in both versions on a light phone and a dark desktop. In 132 cases, Enter and Space toggled the panel, focus stayed on its button and the Save layout description matched the proposed values with the panel closed. In the other 84 cases the owner was configuring metrics, so the board settings stayed hidden.
- Both versions passed save, reopen and accessibility checks at 320, 360, 768 and 1,280 pixels. The [gallery](../mocks/index.html?change=0910) still returns all 1,000 checks. The revised entry points also appear in the [walkthrough](../designs.md#compare-tiles) and [pattern guide](../design-system/patterns/mission-control.html).
