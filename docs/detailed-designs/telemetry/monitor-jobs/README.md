# Monitor machines and jobs

## Overview

The owner compares job activity across paired machines. A claimant accepts a command for a board. Tutti schedules its jobs and can run them on another machine. The dashboard separates the two identities so the owner can trace delays.

## Description

**Machine details** shows name and stable ID, connector status, last check-in in UTC, local origin, local Tutti reachability, advertised capabilities and outstanding claims. API down means the connector reported an unreachable local API. Offline describes connector contact. Filter dashboard scopes the views by paired ID. In Review, the machine tile labels current availability separately from recorded activity.

The Angular `Dashboard` presents Live observations. Its header keeps the board, machine selection, time range, connection state and last update visible. `Workspace` reads the owner’s board from `BoardStore` and the authorized feed from `Observations`. The dashboard associates capabilities and active claims by stable machine ID. Renaming a machine leaves filters intact.

With `DISPATCH_PEERS=1`, the connector reads the local Tutti presence snapshot from `GET /api/peers` separately from the job client. The local read uses no bearer token, cookies or redirects. A short timeout bounds the delay. A check-in replaces the paired machine’s previous snapshot. Missing or invalid snapshots clear the list. The API omits stale snapshots after 60 seconds. Only the node ID, display name, status, acceptance, reachability and slot counts travel to the board.

Live and Machines group peers under the reporting machine. Track each row by node ID within its group. The same peer can be visible through several machines. Only a paired identity can claim work or be revoked. Tutti schedules execution.

When explicitly enabled, the connector reads the local node, the six job status counters and the newest 100 jobs in parallel. A typed projection drops job content before advertising. Store one replaceable snapshot per connector. Hide snapshots after the same 60-second expiry as peer discovery. The Factory view selects one reporting connector at a time so a replicated ledger is never counted twice. The owner can still use Live for board-specific observations and Review for playback.

The machine row shows server receipt time for the last check-in. An advertisement older than 60 seconds marks the connector offline. A separate local API check yields reachable, unreachable or unknown. A recent check-in can coexist with a failed local check.

The count calculation retains the latest state for each tracked job, keyed by board, connector and local job reference. Running contributes to active. Queued and Blocked contribute to waiting. Completed and unrelated jobs contribute to neither. A queue interval ends at the recorded start. A missing endpoint produces Unknown. Selecting a waiting event locates its reason alongside count changes.

A run filter narrows charts and events together. Clearing it restores the board and machine selection. A point and its table row expose the same value, unit, source and observation time. The [board controls](../../boards/manage-boards/README.md) provide keyboard access and responsive layout.

The **Job counts** tile switches between Chart and Table with a common sample set. Both identify active and waiting jobs, source and UTC observation time. A 5, 15 or 30 minute range applies to counts and events. The **Events** tile switches between All and Faults without changing counts. Selecting a row focuses that run and timeline entry. Clearing the run restores the prior scope. A new machine selection discards the previous run and event focus.

Live renders elevated cards separated by 12 px gutters on a 12-cell-wide, unlimited-row grid from `768 px` (collapsing to one column below `768 px` without overwriting saved coordinates). The default four-card board places `Job counts` (`7×4`), `Machines` (`5×4`), `Runs` (`7×4`) and `Events` (`5×4`). **Edit layout** transitions the active dashboard in place into inert Edit mode with `InPlaceEditToolbar`, a `1–12` column ruler, move and resize handles, **Live settings** filter comparison, and `CardSettingsModal` for per-card title, geometry and metrics. Save layout needs at least one visible card. Restore all tiles selects all four defaults in the draft. Cancel discards edits and restores live interactive cards. The authorized board stores `(x, y, w, h)` card placements, tile visibility, machine ID, trailing range, Chart or Table and All or Faults. It excludes open dialogs, credentials and samples. Reopening a layout fetches current data through the [live delivery service](../resume-dashboard/README.md).

### 041 · Trace delays and faults

A fault predicate filters the event list only. Observation times determine queue duration and event selection opens the matching command at that UTC time. The chart and table share a point set.

### 048 · Configure metrics independently

A tile stores an ordered selection of active and waiting series, optionally scoped by a paired source ID. Validate distinct identifiers and the 500 limit in both processes. One polling loop serves all visible telemetry tiles. Removing the last consumer stops feed reads.

### 078 · Inspect an anonymous report

The [Factory design](../../../design-iterations/078-factory-inspection.md) uses synthetic samples. In [New job approaching](../../../mocks/pages/live/factory-arrival.html), choose **Inspect sample** and point at position 91. A later report leaves the selected failure in place. The activity and ledger each show their held time. Capacity uses the newest available reading. **Show latest** clears the selection because the connector supplies no stable job identifier. Activating a type in Recent jobs returns to its matching readout. Sorting leaves the plotted chronology intact.

The [100-job window](../../../mocks/pages/live/factory-failed-long.html) has five failures. The independent counters show nine failures among 124 finished jobs. The two reads can differ in time. Avoid inferring an exact number of older failures. Start delay measures creation to execution, which can include time before queue entry. The [pending-start notice](../../../mocks/pages/live/factory-delays.html) identifies seven queued and three blocked jobs without assuming a cause.

In the [capacity example](../../../mocks/pages/live/factory-slots.html), three computers advertise five configured slots. Two computers accept work on three slots. Loft has one reported opening, Studio omits its free count and Desk is paused. The total number of openings remains unknown. [Source expiry](../../../mocks/pages/live/factory-held-60.html) removes the held data as soon as the check-in exceeds 60 seconds. **Switch to Air** is a deliberate choice. A late check-in from Studio cannot undo it.

### 085 · Verify the evidence behind an owner decision

The [five examples](../../../designs.md#five-checks-for-monitoring-and-review) use observations already available to the owner. Command history belongs to the private board. The anonymous Factory sample has no join key to that history.

**086 · Count coverage.** `Dashboard` filters by machine and run before calculating counts. It processes each timestamp in delivery order and plots the result after all observations at that time. Tracked jobs use the latest state by reporting machine and local job. Running contributes to Active. Queued and Blocked contribute to Waiting. Numeric reports use the latest observation for each reporter and metric. Where both feeds exist, the owner can inspect them separately. A machine filter names a single reporter. A board’s list of paired machines does not establish a reporting set.

The count chart, table, details and configured `MetricTile` instances share the same calculations. The Live clock or Review playhead determines freshness. Numeric contributions expire after 120 seconds. A report of zero draws a mark. A missing or entirely stale series leaves a gap. The readout preserves excluded values and their UTC times. State changes have no age cutoff. Filtered details list each job once. Baseline records can establish an earlier value without appearing as new events.

**087 · Fault selection.** `Review` pauses on the selected observation time. `Dashboard` uses board delivery sequence to distinguish reports at that instant, including tied failures. A fault jump reveals the row within Events and announces the selection while the invoking control retains focus. Chart and Table use the same time. Faults changes only the event list. Changing scope, moving outside the range or replacing a window clears incompatible selection. Previous and Next move between distinct times.

`Archive` returns command status changes scoped to the authorized machine or run, including the prior status where available. The replay excludes later changes and reports Unknown without evidence. A local failure leaves a claim intact. `Workspace` limits Run details to the selected time and discards obsolete responses. Review excludes answer text. A failed return keeps command controls unavailable.

**088 · Waiting.** Within a run, each source and job has its own ordered visits. Consecutive updates to one state retain the entry time. A transition closes the previous visit. A start completes the wait only when the last phase is queued. A block followed by a start with no observed queue entry supports elapsed waiting but leaves the split unknown. An open age ends at the reading time. A terminal state ends the attempt. An interruption breaks continuity. The chart table and Run details use the same timing calculation.

The connector preserves the observation timestamp with a waiting job reference in the authorized progress report. The reason belongs only to that run, job, phase and observation. A missing match displays Reason not reported. The telemetry payload remains a status alone. Claimant identity comes from the board and execution identity from a matching report.

**089 · Dated inspection.** `FactoryOverview` holds the selected reporter’s recent positions, counters and check-in time in memory. A mark and its table row share an index in this sample, even if their public fields repeat. The grid has one tab stop. Arrows follow the rendered columns and Enter locates the selected row. Show latest clears selection. A later report can update CPU and slots independently. Filters apply only to recent jobs. Ledger outcomes use finished jobs as the denominator. Both readings identify their time.

**090 · Capacity.** `MachineAccess` supplies one snapshot per connector. The UI retains the selected ID across reordering or expiry. A missing response never selects a replacement ledger. At a check-in age above 60 seconds or on a failed read, the corresponding capacity disappears. A deliberate switch clears inspection and filters. Ending access or changing boards releases the held sample. Stale responses cannot repopulate it.

The capacity panel adds configured slots within the chosen report. Acceptance requires an online, reachable computer accepting work. A free count contributes only for an accepting peer with a reading. The source reports configured slots and omits its own free count. Any accepting computer with unreported openings leaves total free unknown. A failed discovery clears peer data. Last contact, local service health, CPU and acceptance remain separate. The same peer seen by two reporters appears in each source group, never in a combined total.

## Requirements

The [specification](../../../specs/L2.md) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-010` | `L1-004` | The owner must be able to distinguish connector contact, local Tutti reachability and the state of jobs tracked by each connector. |
| `L2-011` | `L1-004` | Mission Control must present a consistent selection across charts, events, command controls and run details. |
| `L2-013` | `L1-005` | Review must synchronize all displayed history to one playhead while live ingestion continues independently. |
| `L2-015` | `L1-003` | Mission Control must enforce the owner access rules in L2-004 and L2-008 for snapshots, subscriptions, layouts, exports of chart data to tables and historical queries. The connector must keep its Tutti credential local. |
| `L2-018` | `L1-007` | Each telemetry tile must bind a validated configuration to its own series and presentation while sharing the dashboard time and board access rules. |

## Diagrams

The owner compares job activity across paired machines.

![System context — Monitor machines and jobs](diagrams/c4-context.png)

The Angular dashboard uses the Mission Control API to fetch live machine and job state.

![Containers — Monitor machines and jobs](diagrams/c4-container.png)

The owner session protects board, archive, observation and command history reads.

![Components — Monitor machines and jobs](diagrams/c4-component.png)

The dashboard, configured tiles and replay use a common observation model.

![Class structure — Monitor machines and jobs](diagrams/class-structure.png)

A connector check-in establishes last contact. The local API check independently establishes Tutti availability.

![Inspect availability — Monitor machines and jobs](diagrams/sequence-inspect-availability.png)

The timeline aligns waiting reasons with changes in job counts and records missing durations as unknown.

![Explain waiting — Monitor machines and jobs](diagrams/sequence-explain-waiting.png)

Layout restoration reloads live values after checking the saved selection.

![Restore layout — Monitor machines and jobs](diagrams/sequence-restore-layout.png)

The same observation can change an active count without renewing the waiting value.

![Calculate count coverage](diagrams/sequence-count-coverage.png)

The selected delivery distinguishes a failed job from a simultaneous start.

![Select a failure in Review](diagrams/sequence-select-failure.png)

A held sample preserves anonymous positions while new capacity arrives.

![Inspect a dated sample](diagrams/sequence-inspect-sample.png)
