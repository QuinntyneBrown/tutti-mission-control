# 024 — Review the Mission Control interface in static HTML

**Status:** Completed · **Type:** Design · **Journey:** J01, J02

## Goal

Cover [dispatch and monitoring](../journeys.md) across the [L2 acceptance criteria](../specs/L2.md). Include editing, plugin tiles, bidirectional playback and recovery.

## Design

Use the [Magic Patterns walkthrough](../designs.md), [detailed designs](../detailed-designs/README.md) and shared Tutti components. Give each state a direct local link in the [gallery](../mocks/index.html). Static examples use fictional data and make no network requests.

## Verification

- The gallery validator found 20 screens and 166 states with no errors or warnings. All states rendered at three widths in both themes (996 screenshots).
- All 35 [named views](../mocks/README.md#visual-checks) matched the original Magic Patterns source rendered in the same local Chromium at 360 × 800, 768 × 1024 and 1280 × 800 in both themes. All 210 PNG pairs were byte-identical with motion, caret and gallery controls excluded. The other 131 states have no independent reference image.
- Checked dialog focus, Escape and notification navigation. All 158 contrast pairs and 1,704 layout checks passed, including the typography guide and wide component examples on mobile.
