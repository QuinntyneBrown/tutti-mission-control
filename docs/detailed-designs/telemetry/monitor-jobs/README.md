# Monitor machines and jobs

## Overview

The owner compares job activity across paired machines. A claimant accepts a command for a board. Tutti schedules its jobs and can run them on another machine. The dashboard separates the two identities so the owner can trace delays.

## Description

The Angular `DashboardPage` opens in Live. Its header keeps the board, machine selection, time range, connection state and last update visible. `DashboardEndpoints` authorizes the owner and loads a board-scoped snapshot through `DashboardQuery`. The query joins capabilities and active claims by stable machine ID. Renaming a machine leaves filters intact.

The machine card shows server receipt time for the last check-in. An advertisement older than 60 seconds marks the connector offline. A separate local API check yields reachable, unreachable or unknown. A recent check-in can coexist with a failed local check.

`JobSnapshot` holds the latest state for each tracked job, keyed by board, connector and local job reference. Running contributes to active. Queued and Blocked contribute to waiting. Completed and unrelated jobs contribute to neither. A queue interval ends at the recorded start. A missing endpoint produces Unknown. Selecting a waiting event locates its reason alongside count changes.

A run filter narrows charts and events together. Clearing it restores the board and machine selection. A point and its table row expose the same value, unit, source and observation time. The [board controls](../../boards/manage-boards/README.md) provide keyboard access and responsive layout.

Saved layouts persist only tile settings and filters under the authorized board. Reopening a layout fetches current data through the [live delivery service](../resume-dashboard/README.md).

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
