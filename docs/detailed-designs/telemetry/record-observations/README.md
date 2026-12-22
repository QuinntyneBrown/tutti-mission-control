# Record Tutti observations

## Overview

The owner follows jobs through observations from paired machines. A sample measures a value at an instant. An event records a change. A command report changes board status only after the [progress service](../../execution/report-progress/README.md) verifies the claim holder.

## Description

**Events** displays the observation timestamp in UTC and retains the run and source IDs. Selecting an event passes its timestamp and delivery sequence to Run details. The connector’s last check-in instead uses server receipt time. The query returns only allowed fields to the chart, table and event list. Shared command results stay outside all three.

Each machine runs `ConnectorWorker` alongside its own Tutti instance at `https://tutti.local`. The worker follows `GET /api/jobs/{id}/events?include=status` with a local client credential. After a gap, `GET /api/jobs/{id}` supplies current state. The worker preserves the gap in historical coverage.

The worker persists a stable record ID before delivery. An allowlist copies the source ID, observation time, metric or event details and applicable command and job references. Final status messages pass through the same filter. Credentials, definitions, logs, journals, artifacts and answer text stay outside telemetry. Explicit result sharing follows the [separate command path](../../execution/run-work/README.md).

`ObservationEndpoints` derives board and machine from the active credential. It rejects source or claim mismatches, malformed records and metric keys or types outside the catalog. `ObservationService` checks the credential again inside the write transaction to handle concurrent revocation.

`TelemetryStore` enforces uniqueness on board, source and record ID. A retry compares the approved content with the stored record before allocating a sequence. Equal content returns the original receipt. A conflict leaves the database unchanged. The same transaction appends the observation, stamps receipt time, advances the board sequence and updates the latest value by observation time with sequence as the tie breaker.

`EventList` reads through the owner policy. The same policy protects snapshots, layouts, tables, history and subscriptions. Each delivery checks the active session and board. Sign-out or expiry closes the feed. The [local owner policy](../../access/authorize-owner/README.md) retains its host and peer checks. Offline buffer capacity and retention periods remain `<TO SUPPLY>`.

### 039 · Archive authorized observations

A generated observation records source, observed UTC time, run and job IDs, key and a validated scalar payload. SQLite assigns board sequence and receipt time under a write lock. Job state events are separate from command transitions. The worker journals one pending delivery and retries it before the next poll.

### 040 · Show live counts and machines

The dashboard consumes an authorized board feed. Reduce in observation time and delivery sequence order by stable machine and job. Only Running counts as active and Queued or Blocked as waiting. The machine selector clears the run scope.

### 042 · Resume bounded live reads

Use one five-second polling loop for visible interests. A board ID and last sequence scope the cursor. Older than 2000 records requires a replacement snapshot. Discard obsolete reads and block submissions until both the board and telemetry responses succeed.

## Requirements

The [specification](../../../specs/L2.md) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-009` | `L1-004` | Mission Control must distinguish samples, events and command reports. Only a valid claim-holder report under L2-003 can change board status. |
| `L2-015` | `L1-003` | Mission Control must enforce the owner access rules in L2-004 and L2-008 for snapshots, subscriptions, layouts, exports of chart data to tables and historical queries. The connector must keep its Tutti credential local. |

## Diagrams

The owner follows jobs through observations from paired machines.

![System context — Record Tutti observations](diagrams/c4-context.png)

The Angular dashboard uses the Mission Control API to read authorized events.

![Containers — Record Tutti observations](diagrams/c4-container.png)

`ObservationEndpoints` verifies access before `ObservationService` processes the request.

![Components — Record Tutti observations](diagrams/c4-component.png)

`ObservationService` uses `Observation` to represent a timestamped sample or event.

![Class structure — Record Tutti observations](diagrams/class-structure.png)

A local stream interruption triggers a status read for the existing job. The connector sends only approved fields.

![Accept observation — Record Tutti observations](diagrams/sequence-accept-observation.png)

A repeat delivery preserves the sequence. A late observation fills history without moving a newer live value backward.

![Resolve retries — Record Tutti observations](diagrams/sequence-resolve-retries.png)

The service checks scope on every read and terminates a remote subscription when its session ends.

![Protect reads — Record Tutti observations](diagrams/sequence-protect-reads.png)
