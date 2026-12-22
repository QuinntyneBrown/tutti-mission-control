# 011 — Match Tutti’s design system and mock styling

**Status:** Completed · **Type:** Slice · **Journey:** J01

## Requirement and journey

Reviewers open the gallery, sign in, browse Home and open dialogs in either
theme. Preserve Mission Control’s states and actions across phone and desktop.

## Design

Mirror Tutti’s docs/design-system exactly. Use its tokens, components and
responsive dialogs directly in the gallery and mocks. Keep board layout local.
The [interactive design](../designs.md) supplies the existing board flows.

## Verification

The gallery initially failed the shared stylesheet assertion. All 35 states
and the gallery now pass at 360, 768 and 1280 px in both themes. The mock
checker reports no warnings or errors. All 88 application tests and 158
contrast checks pass. Keyboard navigation from Home to New Issue and back
preserves the selected theme.

The 129 catalog files match Tutti at ec917db. The catalog checker reports
374 references to 181 targets outside the mirror. All targets exist in Tutti.
The layout check fails on typography at 360 px (689 px wide). The job list
also overflows at 1280 px (1285 px wide). At 768 px, job list, settings
section and toast overflow in both themes. Keep the mirror exact pending
resolution of the source layout issues.

## Resolution

[024](024-html-mocks.md) superseded the original snapshot with the verified
Magic Patterns views and responsive catalog fixes. Rechecked the four previously
overflowing examples at 360, 768 and 1280 CSS pixels in both themes with
external font requests blocked. All 24 checks fit the viewport. The gallery
continues to use the shared tokens and component stylesheet. This closes the
design review only. Runtime accessibility verification remains in L2-006.
