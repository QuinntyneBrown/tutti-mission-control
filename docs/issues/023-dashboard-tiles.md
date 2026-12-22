# 023 — Configure dashboard tiles and replay adjacent history

**Status:** Completed · **Type:** Documentation · **Journey:** J02

## Goal

Extend [J02](../journeys.md) so the owner can arrange multiple tile instances, compare independently configured telemetry and follow a change backward or forward across history windows.

## Design

Align the [specifications](../specs/L2.md), [Magic Patterns walkthrough](../designs.md) and [feature map](../detailed-designs/README.md). Keep the existing Live and Review permissions independent of layout editing. This issue covers the prototype and target designs. Application implementation and its acceptance tests remain separate.

## Verification

The baseline lacked resize and directional prefetch criteria. The updated specifications contain seven L1 capabilities, 19 L2 requirements and 163 numbered Given/When/Then criteria. All 19 statements and parent IDs match the design tables. PlantUML checked and rendered all 94 diagrams, including 13 new diagrams.

Magic Patterns type checking and all three affected frame builds passed. Desktop and mobile previews exercised adding a chart, saving, maximizing, restoring with Escape and reopening the layout. Mobile playback moved backward and crossed the original end in continuous forward mode. The prototype uses fictional observations and browser storage. The repository suite covers issue structure and the Issues Viewer.
