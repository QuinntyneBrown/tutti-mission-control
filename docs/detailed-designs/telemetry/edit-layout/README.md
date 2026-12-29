# Edit a dashboard layout

## Overview

A dashboard card is one view instance on a board’s dashboard. Each instance owns a stable identity, explicit grid geometry `(x, y, w, h)` and typed settings. The owner can place up to six cards across a row or place two charts side by side to compare active and waiting jobs, then maximize one card for focused inspection.

Editing transitions the active dashboard in place into Edit mode rather than opening a separate page or preview modal. Live and Review determine the time shown by the cards. An owner can rearrange the dashboard while investigating a historical fault without enabling work commands.

## Description

The Angular `DashboardGrid` reads a saved `DashboardLayout` and a separate data-mode signal. From `768px` and wider, the stage renders a **12-cell-wide, unlimited-row** grid (`repeat(12, minmax(0, 1fr))`) with small `12px` (`--space-3`) gutters and outer canvas padding separating elevated `--color-bg-surface` cards. Each card occupies an explicit `(x, y, w, h)` rectangle where `x` is `0–11`, `y` is `0..∞`, `w` is `2–12` cells and `h` is `2..∞` fixed-height row units. The default four-card board places `Job counts` (`0, 0, 7, 4`), `Machines` (`7, 0, 5, 4`), `Runs` (`0, 4, 7, 4`) and `Events` (`7, 4, 5, 4`). Below `768px` the grid projects cards into a single column in reading order without overwriting saved `(x, y, w, h)` coordinates. Both dark and light palettes use the shared Tutti tokens.

In Live mode, cards remain interactive and populated with live readings (and read-only archive readings in Review). Selecting **Edit layout** copies the active placements into an in-place draft and enables `InPlaceEditToolbar`, a sticky bar showing `Edit mode`, the board and view, the **Live settings** comparison disclosure, a card-type selector with **Add tile** (resolving a [registered definition](../configure-tiles/README.md) into the next free slot via `findNextSpot`), Undo/Redo, **Restore all tiles**, **Cancel** and **Save layout**.

The toolbar leaves its status region empty and out of the visual layout until there is feedback. The region stays mounted to announce changes.

The card header offers a trash icon with the accessible name “Delete” followed by the card title. Removal follows the existing draft history and focus flow.

While Edit mode is active, the grid stage displays a `1–12` column ruler and a dashed cell backdrop behind the cards. Each card body becomes **inert and read-only** (`inert` attribute, dimmed read-only overlay) behind active edit chrome: a **move drag handle** (projecting a snap-target ghost preview during pointer drag), **corner (`se`) and edge (`e`, `s`) resize handles** (clamping `w` to `2–12` and `h` to `2+` rows with live dimension readout), a **Settings** button opening `CardSettingsModal`, and a **Delete** button. Dropping or resizing a card triggers automatic downward collision resolution (`resolveCollisions`) so cards never overlap. Keyboard users move the focused card with arrow keys and resize it with `Shift+Arrow`, hearing the updated `(x, y, w, h)` coordinates through a live region while retaining focus.

`CardSettingsModal` opens as a focused dialog over the in-place edit grid for a single card instance. It edits the card title (up to 42 characters), explicit coordinates (`Column 1–12`, `Row 1+`, `Width 2–12`, `Height 2+`, plus quick width presets `4 / 6 / 7 / 8 / 12`), Events filtering or telemetry series configuration (`Telemetry chart`, `Telemetry table`, `Telemetry list`), and **Replace with a chart** for unavailable saved types. Footer actions provide **Delete card**, **Cancel**, and **Apply**. The modal follows the dialog and keyboard focus rules in L2-006. The extracted component specs live in [Tile grid](../../../design-system/components/tile-grid.html), [Edit toolbar](../../../design-system/components/edit-toolbar.html), and [Card settings](../../../design-system/components/card-settings.html).

`LayoutEndpoints` verifies owner access, origin and board scope. `LayoutService` validates unique IDs, valid `(x, y, w, h)` bounds (`0 <= x <= 11`, `2 <= w <= 12`, `x + w <= 12`, `y >= 0`, `h >= 2`), non-overlapping geometry, registered settings and at least one visible card. An unavailable type retains its existing opaque configuration unchanged as a removable card. A transaction replaces the stored revision only when the submitted revision matches. A conflict or validation failure preserves the in-place draft for correction. Cancel discards it and restores live interactive cards.

The saved layout contains ordered IDs, types, `(x, y, w, h)` geometry, settings and board filters. The API excludes credentials, samples, subscriptions, mode, playback buffers and transient focus. The prototype models persistence with browser storage per fictional board. The target service checks access before restoring a layout and fetching fresh values.

**Live settings** compares the machine, run, trailing range, Job counts presentation and Events filter with the saved choices for this board. A first save compares with the defaults. A difference in any of the five settings marks the draft as changed even if no card moved. The save button describes the values that will reopen. In Review, the comparison uses the Live selection from entry. Clearing the machine or run explicitly selects the entire scope. Hiding a card preserves its presentation for the next time it appears. See the [keyboard and reload checks](../../../issues/091-layout-live-settings.md).

`DashboardGrid` holds the maximized ID separately. Maximize expands one card across the grid and hides its peers without destroying their settings or coordinates. Restore or Escape returns focus to the invoking control. Removing that card clears the maximized ID and focuses the next available card. Neither action changes playback or grants command access.

### 047 · Add registered tile instances

Resolve dynamically installed components through an Angular multi-provider registry. Reject malformed or repeated keys independently. Persist only stable type, `(x, y, w, h)` geometry and settings data. Preserve an unavailable type as a removable card without loading external code.

## Requirements

The [acceptance criteria](../../../specs/L2.md) define the observable outcomes.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-016` | `L1-007` | The owner must be able to edit a board’s 12-column layout in place independently of data mode, persist tile instances and temporarily maximize a card. |

## Diagrams

The owner uses Mission Control to arrange and focus dashboard cards.

![Context — Edit a dashboard layout](diagrams/c4-context.png)

The Angular dashboard calls the board API to save and restore card placements.

![Container — Edit a dashboard layout](diagrams/c4-container.png)

The dashboard keeps in-place edit chrome, geometry resolution and Card settings in Angular and sends board-scoped requests through authenticated endpoints.

![Component — Edit a dashboard layout](diagrams/c4-component.png)

The grid keeps temporary focus separate from persisted `(x, y, w, h)` placements and opens Card settings for one instance at a time.

![Layout ownership](diagrams/class-structure.png)

A failed revision check leaves the previous layout intact. Cancel releases the in-place draft and restores live interactive cards without a write.

![Arrange and save tiles](diagrams/sequence-arrange-tiles.png)

Focus stays local to the dashboard. Restoring the 12-column layout requires no additional write.

![Maximize and restore a tile](diagrams/sequence-focus-tile.png)
