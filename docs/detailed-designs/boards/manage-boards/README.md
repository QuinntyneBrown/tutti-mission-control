# Manage boards across devices

## Overview

The owner uses a private board to group work and inspect results. A lane groups items by status. A dialog lets the owner edit a request or inspect a run without losing the board selection.

## Description

The [Magic Patterns shell](../../README.md#magic-patterns-view-map) opens an authorized board in **Live**. The Boards dialog lists private boards and validates a new name before creation. On a switch, the shell cancels prior reads, clears run and machine selection and loads the new board’s layout. **Board** opens the lane grid. **Review** replaces command controls with playback.

| Lane | Board status | Open action |
| --- | --- | --- |
| Backlog | Backlog | Review the saved description and assignment before Move to Ready. |
| Ready | Ready | Inspect the receipt and target, including an offline pin. |
| In progress | Claimed or Running | Inspect acceptance, waiting reason, local jobs and execution machine. |
| Finished | Succeeded or Failed | Inspect the outcome and open Review telemetry. |

The top bar retains board selection, Machines, theme and owner actions. Narrow screens collapse labels to named icons. New job remains reachable. New issue belongs to Board. Run workflow is available from Board and Live. The theme switch preserves the draft and keyboard focus. Inter carries interface text. JetBrains Mono carries machine names, IDs, times, counts and output.

| CSS width | Board lanes | Dashboard tiles | Dialog presentation |
| --- | --- | --- | --- |
| Below 640 px | One | One column | Full screen |
| 640–767 px | Two | One column | Centered except full-screen New job |
| 768–991 px | Two | Two columns | Centered |
| 992 px and up | Four | Two columns with independent scrolling when height permits | Centered |

Job counts and Runs occupy the wider column. Machines and Events occupy the other column. The dialog header names the task and provides Close. The body scrolls between the header and footer so the primary action stays reachable. The test matrix adds 639 and 640 px to the L2-006 widths to cover the lane and dialog transition.

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

`BoardPage` owns the selected board ID and a signal for the latest snapshot. `BoardClient` uses typed `HttpClient` calls. `BoardEndpoints` delegates to `BoardService` in the .NET API. `BoardStore` reads the selected board, board choices, machines and issues in descending ID order. These responsibilities correspond to `load`, `finish` and `render` in [`public/app.js`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/public/app.js) and `board` in [`store.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/store.mjs).

`BoardPage` retains the authorized selection in session storage and requests a refresh every five seconds while Board is visible. It discards stale responses. A machine appears offline after more than 60 seconds without an advertisement. A heartbeat preserves focus and form data. A failed refresh retains the last snapshot and exposes retry status. Empty lanes explain the next action.

`ComposeDialog` keeps input and submission identity on failure. A conflict directs the owner to inspect the board. A new form creates a fresh ID. `IssueDetails` shows assignment, claimant, ordered history and result. `MachinesDialog` handles pairing and revocation. The [access design](../../access/authorize-owner/README.md) covers sign-in and sign-out.

Standalone components use the [design tokens](../../../design-system/tokens/tokens.css), BEM classes and the [component catalog](../../../design-system/index.html). Native buttons support Enter. Modal dialogs contain focus, close on Escape and return focus to the invoking control. Stable item IDs preserve that control across refreshes. Templates bind private content as text. The acceptance matrix above applies to both themes. At every width the board and dialogs reflow without horizontal page scrolling. The sign-in, board, compose, details and machine views target zero applicable WCAG A and AA axe violations through 2.2. [Historical test coverage](../../../verification.md) records the exercised subset.

Every width and theme in L2-006 supports keyboard time entry, event stepping and playback. Status text accompanies color. A table exposes chart values. The accessibility checks include the command panel, event list and playback controls.

### 044 · Synchronize playback and return to Live

A single UTC playhead drives dashboard samples, events and history. Seeking pauses playback. Freeze Live filters while in Review. Returning to Live keeps all command controls locked until an authorized snapshot and capability refresh succeed.

### 046 · Edit and restore board layouts

Store an ordered per-board revision with typed tile sizes and filter fields. Preview moves by stable ID and only persist after revision-checked validation. Maximization remains transient.

## Requirements

The [specification](../../../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-006` | `L1-001` | All owner flows must work in light and dark themes across XS (below 576 px), S (576–767 px), M (768–991 px), L (992–1199 px) and XL (1,200 px and above). Exercise the flows below at 320, 360, 575, 576, 767, 768, 991, 992, 1,199, 1,200 and 1,280 CSS pixels. |

## Diagrams

### System context

The owner uses a private board to group work and inspect results.

![System context — Manage boards across devices](diagrams/c4-context.png)

### Containers

The Angular board calls the ASP.NET Core API. The service owns the SQLite board database.

![Containers — Manage boards across devices](diagrams/c4-container.png)

### Components

BoardEndpoints delegates the decision to BoardService.

![Components — Manage boards across devices](diagrams/c4-component.png)

### Class structure

BoardService uses BoardSnapshot to load the selected board.

![Class structure — Manage boards across devices](diagrams/class-structure.png)

### Select or create a board

Creation returns a board ID that follows the same selection path as an existing board.

![Select or create a board — Manage boards across devices](diagrams/sequence-select-or-create-a-board.png)

### Refresh and inspect

A late response cannot replace a newer selection or reset a draft.

![Refresh and inspect — Manage boards across devices](diagrams/sequence-refresh-and-inspect.png)
