# Review a recorded run

## Overview

The owner reconstructs a run from the Mission Control archive even when its machine is offline. The playhead is the instant shared by charts, values, events and run state. Review reads history without dispatching work.

## Description

**Review telemetry** opens paused at completion. **Interval** edits machine, run, Start (UTC) and End (UTC) in a draft. Selecting another machine clears an incompatible run. Load interval replaces the selection only after validation. The interval includes both endpoints.

The time field and slider seek to the same instant. Previous event and Next event move to distinct earlier and later timestamps. Tied observations retain delivery order. Each step pauses playback. Jump to fault advances through failures and interruptions within the selection and wraps to the first. Unavailable destinations disable the corresponding controls. The rate selector offers 1×, 2×, 3×, 4×, 5×, 8× and 16×. Forward interval playback restarts at the beginning when invoked at the end. Reverse interval playback mirrors that behavior at the start.

In the [recorded example](../../../designs.md), the job enters the queue at 10:02 UTC. A fault occurs at 10:02:50. The next event records a start at 10:05. Queue time is 180 seconds. The count sample from 10:02 is stale at that point. The start event explains the transition without supplying a replacement count. The next sample at 10:06 stays hidden until the playhead reaches it.

The Angular `ReviewPanel` opens a completed run from submission through completion. A custom selection names a machine or run and two inclusive endpoints. Both the form and `HistoryEndpoints` reject invalid timestamps, an end at or before the start and future endpoints before querying storage.

`HistoryQuery` reads a board-scoped page and one preceding sample per selected series. The archive indexes board, machine, metric, observation time and delivery sequence. The metric catalog supplies the key, type, unit, source, expected interval and freshness threshold. Additional machine metrics and sampling rates remain `<TO SUPPLY>`.

The panel cancels obsolete reads. A failed request exposes Error and retries the same selection. A successful request with no applicable sample yields Missing. `Sample.statusAt` marks the value Stale only when its age exceeds the threshold. A 10:02 sample with a two-minute threshold remains Current at 10:04 and becomes Stale at 10:04:01. Live uses the current clock.

The panel selects the latest sample at or before the playhead. It clips charts to the trailing interval, leaves gaps in coverage and excludes later events from run state. For a bucket crossing the playhead, the panel requests a truncated bucket so later extrema stay hidden.

Dragging, keyboard time entry, event stepping and fault navigation update the same playhead. The playback controller multiplies elapsed time by the selected rate and applies the direction. Interval playback stops at the corresponding endpoint. Pause freezes the playhead while ingestion continues. Review disables board switching, machine administration and work submission. The shell retains the previous Live board, machine, run and range for restoration. Return to live waits for a fresh snapshot, subscription and target refresh. A failure keeps submission disabled and exposes retry.

**Continuous** enables `HistoryBuffer` alongside the visible window. The controller requests one adjacent interval in the direction of travel. It excludes the shared endpoint from the new segment and deduplicates by board sequence. A fixed archive cursor bounds pagination within each request. Reverse playback still reconstructs the last state at or before the playhead.

When the playhead crosses a loaded edge, the controller promotes the buffered segment. It preserves the visible trailing range and its preceding baseline, then releases older pages. A new generation invalidates pending reads after a seek, reversal, filter change or exit. Signing out clears both windows. A failed fetch pauses at the edge and Retry repeats that read. An empty successful response leaves a visible gap.

The earliest retained instant and current UTC time bound continuous movement. Reaching either pauses playback in Review. A direction change keeps the current timestamp. Pause retains rate and direction. Review renders archived cards on the same 12-column guttered grid from `768 px` (collapsing to one column below `768 px` without overwriting saved coordinates) and supports the same in-place inert Edit mode (`InPlaceEditToolbar`, `CardSettingsModal`). Layout edits never change the mode or enable commands, board switching, or machine administration (`L2-016` AC1, AC9).

### 043 · Load historical intervals

Use UTC millisecond bounds and pin the highest visible delivery sequence for a paged read. Keep the final earlier value for each selected series. Numeric buckets retain min, max and last. Individual events preserve observation order. Review uses the archive even when a connector is offline.

## Requirements

The [specification](../../../specs/L2.md) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-012` | `L1-005` | Mission Control must serve historical samples and events from its archive. Every metric must define its key, source, value type, unit, expected update interval and freshness threshold. |
| `L2-013` | `L1-005` | Review must synchronize all displayed history to one playhead while live ingestion continues independently. |
| `L2-019` | `L1-005` | Review must support backward and forward playback with bounded, directional prefetch of archived telemetry and events. |

## Diagrams

The owner reconstructs a run from the Mission Control archive even when its machine is offline.

![System context — Review a recorded run](diagrams/c4-context.png)

The Angular dashboard uses the Mission Control API to request archived samples and events.

![Containers — Review a recorded run](diagrams/c4-container.png)

`HistoryEndpoints` verifies access before `HistoryQuery` processes the request.

![Components — Review a recorded run](diagrams/c4-component.png)

`HistoryQuery` uses `Sample` to represent a measurement with a freshness threshold.

![Class structure — Review a recorded run](diagrams/class-structure.png)

A valid interval includes both endpoints and the preceding sample for each series.

![Open history — Review a recorded run](diagrams/sequence-open-history.png)

Playback uses one clock. A paused view remains fixed while new observations arrive.

![Replay history — Review a recorded run](diagrams/sequence-replay-history.png)

The dashboard restores submission only after all three live operations succeed.

![Return to live — Review a recorded run](diagrams/sequence-return-to-live.png)

Continuous playback swaps windows only when the playhead crosses the loaded edge. A reversal invalidates outstanding responses.

![Prefetch adjacent history](diagrams/sequence-prefetch-history.png)
