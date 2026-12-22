# 021 — Design the Mission Control owner flows in Magic Patterns

**Status:** Completed · **Type:** Design · **Journey:** J01, J02

## Goal

Use the [architecture brief](../brain%20dump.md) and [owner journeys](../journeys.md)
to connect private work, command receipts, machine health, live job counts
and offline review. Keep historical playback read-only.

## Requirements and design

- [L2-001 through L2-008](../specs/L2.md) cover the board, access, commands and recovery.
- [L2-009 through L2-015](../specs/L2.md#l2-009-record-telemetry-once-and-preserve-observation-order) cover monitoring, playback and privacy.
- The [interactive walkthrough](../designs.md) uses Tutti components and fictional observations.
  The [engineering designs](../detailed-designs/README.md) describe the proposed services.

## Verification

Checked the prototype at the 11 widths in L2-006 in both themes across 35
starting views. The first accessibility pass found a filter button label
mismatch and two keyboard scrolling issues. After correction, all 770 layout
checks passed. Automated accessibility checks across the views in both themes
at 1280px reported no violations. At 320px and 1280px, exercised workflow
submission, receipt, archived fault navigation, table view, playback, return
to Live and issue release. Magic Patterns type-checked and built the design
and both screens.

These checks concern the prototype. Production dispatch, authentication,
storage and live delivery remain outside this design change. The repository
test suite checks the issue records and viewer.
