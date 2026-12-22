# Report progress and outcomes

## Overview

The owner follows a run from its first claim to its final result. The holder is the credential that won the claim. History records each accepted change in order so a restart leaves the last known state visible.

## Description

**Submission receipt** and **Run details** read the same item. The receipt shows the committed ID before a connector responds. The timeline keeps assignment, claimant and execution identity separate. A missing job ID reads Unconfirmed. A missing start leaves queue time Unknown. Accepted, Queued and Blocked describe local jobs inside In progress.

Follow run scopes Live to the active item. A terminal item offers [Review telemetry](../../telemetry/review-run/README.md). An event opens the timeline at its observation time. The Result section renders approved text literally or explains why no answer is available.

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

The .NET `ConnectorWorker` reads the local Tutti run and posts status and result. `ReportEndpoints` authenticates each report. `ProgressService` compares the board, machine ID and holder digest, including after a machine with the same ID pairs again. It rejects results longer than 4,096 UTF-16 code units.

The rules follow `transition` in [`core/progress.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/core/progress.mjs) and `record` in [`store.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/store.mjs). Claimed accepts Running or Failed. Running accepts new Running progress, Succeeded or Failed. An identical latest status and result receive an acknowledgement even after completion. Other terminal changes fail. The 500-entry guard blocks further Running entries and leaves room for a terminal report.

`BoardStore` writes the timestamp, claimant, result and new status in one transaction. A disconnect leaves ownership in place. Angular `IssueDetails` reads the saved order without sorting by the client clock.

A receipt identifies the saved command. A claim identifies the connector. A local job ID records acceptance by Tutti. A queued job leaves the board item Claimed until the holder reports a start or failure. `IssueDetails` groups local references, waiting reasons and execution machines by claim and shows the last report time. [Job observations](../../telemetry/record-observations/README.md) alone never advance the board item. Cancellation and partial workflow outcomes remain `<TO SUPPLY>`.

### 036 · Follow claimant history

Store the latest full job list on each report. Identical replays are no-ops. An acceptance update may attach queued references while Claimed. The detail dialog reads the ordered history for the selected item only.

### 037 · Submit approved work to local Tutti

The connector uses separate nonredirecting HTTP clients and a local Tutti client token. A private SQLite journal stores the board identity, claim request, current step and local job IDs. Approved local templates contain a title, an immutable versioned key, required inputs and sequential job prompts. Only input metadata crosses the board boundary.

### 038 · Recover interrupted submissions

Keep the checkpoint until the board acknowledges the final report. A job ID resumes monitoring through the status event endpoint and a reconciled job read. A missing response after submission becomes a visible inspection warning. Result sharing requires an explicit board choice and local permission.

## Requirements

The [specification](../../../specs/L2.md#l2-003-record-progress-and-outcomes) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-003` | `L1-002` | The board must accept progress only from the credential that claimed the item. The board must preserve an ordered history for inspection. |

## Diagrams

### System context

The owner follows a run from its first claim to its final result.

![System context — Report progress and outcomes](diagrams/c4-context.png)

### Containers

The home connector opens the connection to the API. Angular reads the resulting board state.

![Containers — Report progress and outcomes](diagrams/c4-container.png)

### Components

ReportEndpoints delegates the decision to ProgressService.

![Components — Report progress and outcomes](diagrams/c4-component.png)

### Class structure

ProgressService uses ClaimedItem to check holder and status transitions.

![Class structure — Report progress and outcomes](diagrams/class-structure.png)

### Record a report

The service checks ownership before treating a repeated report as successful.

![Record a report — Report progress and outcomes](diagrams/sequence-record-a-report.png)
