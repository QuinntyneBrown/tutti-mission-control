# Edit a dashboard layout

## Overview

A tile is one view on a board’s dashboard. An instance is one placement of that view with its own identity and settings. The owner can place two charts side by side to compare active and waiting jobs, then expand one chart for inspection.

Editing changes the arrangement. Live and Review determine the time shown by the tiles. An owner can rearrange the dashboard while investigating a historical fault without enabling commands.

## Description

The Angular `DashboardGrid` reads a saved `DashboardLayout` and a separate mode signal. **Edit layout** copies the ordered instances into a draft. **Add tile** resolves a [registered definition](../configure-tiles/README.md), assigns a new instance ID and copies default settings. Removing a draft entry leaves its saved counterpart intact until commit.

`LayoutEditor` previews the draft. Dragging a tile onto another inserts it at the destination index. Move up and Move down use the same operation, retain focus by ID and announce the resulting position. A size selector maps Standard, Full width, Tall and Full width + tall to column and row spans of one or two. A drop outside the grid changes nothing.

Placement follows document order, advancing to the next free slot that fits each span. Below 768 CSS pixels the grid projects every width onto one column without writing the projection back. Both palettes use the shared Tutti tokens. The layout editor uses the dialog and keyboard rules in L2-006.

`LayoutEndpoints` verifies owner access, origin and board scope. `LayoutService` validates unique IDs, allowed spans, registered settings and at least one visible tile. An unavailable type can retain its existing opaque configuration unchanged. A transaction replaces the stored revision only when the submitted revision matches. A conflict or validation failure preserves the draft for correction. Cancel discards it.

The saved layout contains ordered IDs, types, spans, settings and board filters. The API excludes credentials, samples, subscriptions, mode, playback buffers and transient focus. The prototype models persistence with browser storage per fictional board. The target service checks access before restoring a layout and fetching fresh values.

**Live settings** compares the machine, run, trailing range, Job counts presentation and Events filter with the saved choices for this board. A first save compares with the defaults. A difference in any of the five settings marks the draft as changed even if the grid is untouched. The save button describes the values that will reopen. In Review, the comparison uses the Live selection from entry. Clearing the machine or run explicitly selects the entire scope. Hiding a tile preserves its presentation for the next time it appears. See the [keyboard and reload checks](../../../issues/091-layout-live-settings.md).

`DashboardGrid` holds the maximized ID separately. Maximize expands one tile across the grid and hides its peers without destroying their settings. Restore or Escape returns focus to the invoking control. Removing that tile clears the maximized ID and focuses the next available tile. Neither action changes playback or grants command access.

### 047 · Add registered tile instances

Resolve dynamically installed components through an Angular multi-provider registry. Reject malformed or repeated keys independently. Persist only stable type and settings data. Preserve an unavailable type as a removable slot without loading external code.

## Requirements

The [acceptance criteria](../../../specs/L2.md) define the observable outcomes.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-016` | `L1-007` | The owner must be able to edit a board’s layout independently of data mode, persist tile instances and temporarily maximize a tile. |

## Diagrams

The owner uses Mission Control to arrange and focus dashboard tiles.

![Context — Edit a dashboard layout](diagrams/c4-context.png)

The Angular dashboard calls the board API to save and restore tile placements.

![Container — Edit a dashboard layout](diagrams/c4-container.png)

The dashboard keeps interaction state in Angular and sends board-scoped requests through authenticated endpoints.

![Component — Edit a dashboard layout](diagrams/c4-component.png)

The grid keeps temporary focus separate from the persisted placements.

![Layout ownership](diagrams/class-structure.png)

A failed revision check leaves the previous layout intact. Cancel releases the draft without a write.

![Arrange and save tiles](diagrams/sequence-arrange-tiles.png)

Focus stays local to the dashboard. Restoring the layout requires no additional write.

![Maximize and restore a tile](diagrams/sequence-focus-tile.png)
