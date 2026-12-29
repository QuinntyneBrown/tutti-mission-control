# 119 — Enforce the 500-identifier budget with field errors and previous-selection recovery in Card settings

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.35 day

## Goal

Enforce the `1–500` distinct telemetry identifier budget and catalog validation inside Card settings with live counts, inline field errors, and `Use previous selection` recovery without mutating active bindings.

## Requirements

- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC2, AC5)
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently (AC3–4)

## Design

- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)
- [Card settings component](../design-system/components/card-settings.html)
- [One over the limit mock](../mocks/dialogs/layout/limit.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (already confirmed in issue 099)
- [x] 4. HTML mocks match the design (UI) — N/A (already aligned in issue 099)
- [x] 5. Design system updated (UI) — N/A (already extracted in issue 100)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: [118](118-card-settings-telemetry-series-and-preview.md).

Implementation scope:

- Compute live distinct identifier count (`n of 500 identifiers`) inside `CardSettingsModal`.
- Reject empty selections (`0`), `> 500` identifiers (`501`), duplicates, unknown metric keys, incompatible types, or malformed configurations in place with `.series-editor__issue` (`role="alert"`) without changing the card's active selection.
- Provide a **Use previous selection** button that restores the card's last valid selection and clears the error.
- Add Playwright acceptance tests covering `0`, `500`, and `501` identifiers (including restoring via **Use previous selection**) plus a WCAG 2.2 AA axe scan in both themes.
- Advances Rank 7 toward `90%`.
