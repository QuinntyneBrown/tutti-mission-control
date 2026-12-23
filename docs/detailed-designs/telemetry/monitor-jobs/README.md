# Monitor machines and jobs

## Overview

The owner compares job activity across paired machines. A claimant accepts a command for a board. Tutti schedules its jobs and can run them on another machine. The dashboard separates the two identities so the owner can trace delays.

## Description

**Machine details** shows name and stable ID, connector status, last check-in in UTC, local origin, local Tutti reachability, advertised capabilities and outstanding claims. API down means the connector reported an unreachable local API. Offline describes connector contact. Filter dashboard scopes the views by paired ID. In Review, the machine tile labels current availability separately from recorded activity.

The Angular `DashboardPage` opens in Live. Its header keeps the board, machine selection, time range, connection state and last update visible. `DashboardEndpoints` authorizes the owner and loads a board-scoped snapshot through `DashboardQuery`. The query joins capabilities and active claims by stable machine ID. Renaming a machine leaves filters intact.

With `DISPATCH_PEERS=1`, the connector reads the local Tutti presence snapshot from `GET /api/peers` separately from the job client. The local read uses no bearer token, cookies or redirects. A short timeout bounds the delay. A check-in replaces the paired machine’s previous snapshot. Missing or invalid snapshots clear the list. The API omits stale snapshots after 60 seconds. Only the node ID, display name, status, acceptance, reachability and slot counts travel to the board.

Live and Machines group peers under the reporting machine. Track each row by node ID within its group. The same peer can be visible through several machines. Only a paired identity can claim work or be revoked. Tutti schedules execution.

When explicitly enabled, the connector reads the local node, the six job status counters and the newest 100 jobs in parallel. A typed projection drops job content before advertising. Store one replaceable snapshot per connector. Hide snapshots after the same 60-second expiry as peer discovery. The Factory view selects one reporting connector at a time so a replicated ledger is never counted twice. The owner can still use Live for board-specific observations and Review for playback.

The machine row shows server receipt time for the last check-in. An advertisement older than 60 seconds marks the connector offline. A separate local API check yields reachable, unreachable or unknown. A recent check-in can coexist with a failed local check.

`JobSnapshot` holds the latest state for each tracked job, keyed by board, connector and local job reference. Running contributes to active. Queued and Blocked contribute to waiting. Completed and unrelated jobs contribute to neither. A queue interval ends at the recorded start. A missing endpoint produces Unknown. Selecting a waiting event locates its reason alongside count changes.

A run filter narrows charts and events together. Clearing it restores the board and machine selection. A point and its table row expose the same value, unit, source and observation time. The [board controls](../../boards/manage-boards/README.md) provide keyboard access and responsive layout.

The **Job counts** tile switches between Chart and Table with a common sample set. Both identify active and waiting jobs, source and UTC observation time. A 5, 15 or 30 minute range applies to counts and events. The **Events** tile switches between All and Faults without changing counts. Selecting a row focuses that run and timeline entry. Clearing the run restores the prior scope. A new machine selection discards the previous run and event focus.

**Edit layout** opens a [grid draft](../edit-layout/README.md) with the four defaults or the saved [tile instances](../configure-tiles/README.md). Save layout needs at least one visible tile. Restore all tiles selects all four in the draft. Cancel discards edits. The authorized board stores tile visibility, machine ID, trailing range, Chart or Table and All or Faults. It excludes open dialogs, credentials and samples. Reopening a layout fetches current data through the [live delivery service](../resume-dashboard/README.md).

### 041 · Trace delays and faults

A fault predicate filters the event list only. Observation times determine queue duration and event selection opens the matching command at that UTC time. The chart and table share a point set.

### 048 · Configure metrics independently

A tile stores an ordered selection of active and waiting series, optionally scoped by a paired source ID. Validate distinct identifiers and the 500 limit in both processes. One polling loop serves all visible telemetry tiles. Removing the last consumer stops feed reads.

### 078 · Inspect an anonymous report

The [Factory design](../../../design-iterations/078-factory-inspection.md) uses synthetic samples. In [New job approaching](../../../mocks/pages/live/factory-arrival.html), choose **Inspect sample** and point at position 91. A later report leaves the selected failure in place. The activity and ledger each show their held time. Capacity uses the newest available reading. **Show latest** clears the selection because the connector supplies no stable job identifier. Activating a type in Recent jobs returns to its matching readout. Sorting leaves the plotted chronology intact.

The [100-job window](../../../mocks/pages/live/factory-failed-long.html) has five failures. The independent counters show nine failures among 124 finished jobs. The two reads can differ in time. Avoid inferring an exact number of older failures. Start delay measures creation to execution, which can include time before queue entry. The [pending-start notice](../../../mocks/pages/live/factory-delays.html) identifies seven queued and three blocked jobs without assuming a cause.

In the [capacity example](../../../mocks/pages/live/factory-slots.html), three computers advertise five configured slots. Two computers accept work on three slots. Loft has one reported opening, Studio omits its free count and Desk is paused. The total number of openings remains unknown. [Source expiry](../../../mocks/pages/live/factory-held-60.html) removes the held data as soon as the check-in exceeds 60 seconds. **Switch to Air** is a deliberate choice. A late check-in from Studio cannot undo it.

## Requirements

The [specification](../../../specs/L2.md) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-010` | `L1-004` | The owner must be able to distinguish connector contact, local Tutti reachability and the state of jobs tracked by each connector. |
| `L2-011` | `L1-004` | Mission Control must present a consistent selection across charts, events, command controls and run details. |

## Diagrams

The owner compares job activity across paired machines.

![System context — Monitor machines and jobs](diagrams/c4-context.png)

The Angular dashboard uses the Mission Control API to fetch live machine and job state.

![Containers — Monitor machines and jobs](diagrams/c4-container.png)

`DashboardEndpoints` verifies access before `DashboardQuery` processes the request.

![Components — Monitor machines and jobs](diagrams/c4-component.png)

`DashboardQuery` uses `JobSnapshot` to represent one tracked job at the selected instant.

![Class structure — Monitor machines and jobs](diagrams/class-structure.png)

A connector check-in establishes last contact. The local API check independently establishes Tutti availability.

![Inspect availability — Monitor machines and jobs](diagrams/sequence-inspect-availability.png)

The timeline aligns waiting reasons with changes in job counts and records missing durations as unknown.

![Explain waiting — Monitor machines and jobs](diagrams/sequence-explain-waiting.png)

Layout restoration reloads live values after checking the saved selection.

![Restore layout — Monitor machines and jobs](diagrams/sequence-restore-layout.png)
