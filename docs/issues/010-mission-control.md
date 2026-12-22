# 010 — Rename the board to Tutti Mission Control

**Status:** Completed · **Type:** Slice · **Journey:** J01

## Requirement and journey

Owners opening sign-in or Home see Tutti Mission Control. Developers clone
tutti-mission-control. Existing local HTTPS origins and connector settings stay valid.

## Design

Use [Tutti's tokens](../design-system/README.md) in both themes across the
[board and its dialogs](../designs.md). Check narrow and wide layouts,
keyboard focus and text contrast before publication.

## Verification

The browser test first failed on the old page title. The renamed board passed
88 tests, 220 layout checks and 11 contrast pairs in each theme. Magic Patterns
type-checked and built the Home board and Private board with all 15 states.
