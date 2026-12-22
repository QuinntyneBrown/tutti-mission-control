# Authorize work

## Overview

The owner decides when a private idea becomes executable. An issue is a written idea in Backlog. Ready means that an eligible home machine can claim the work. A job carries a prompt. A workflow selects a stored procedure and supplies its inputs.

## Description

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

In `frontend/`, `ComposeDialog` preserves the submission ID across retries. `IssueDetails` starts release with the saved assignment. Any uses a null machine ID. A named assignment identifies a particular installation.

In `backend/`, `WorkEndpoints` accepts the historical JSON contracts from `compose` and `showIssue` in [`public/app.js`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/public/app.js). `WorkService` carries forward `initialStatus` and `release` from [`core/release.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/core/release.mjs). It validates the work type, board membership and nonblank prompt. For workflows it checks the advertised version, rejects undeclared inputs and checks each required value. A job uses its first prompt line as its title.

`BoardStore` writes the item and its first history entry together. Release checks Backlog again inside the write transaction. An unchanged assignment survives an offline machine. A changed pin requires a prompt-enabled machine on the same board. A rejected release leaves both assignment and history intact.

In Live, `ComposeDialog` shows the target, advertised version and required inputs. Missing required values disable Run. During [historical review](../../telemetry/review-run/README.md), the dashboard disables both Run and Release until the live target refresh succeeds.

## Requirements

The [specification](../../../specs/L2.md#l2-001-save-ideas-and-release-work) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-001` | `L1-001` | The owner must control when written issues become eligible for execution. Running a job or workflow authorizes it immediately. |

## Diagrams

### System context

The owner decides when a private idea becomes executable.

![System context — Authorize work](diagrams/c4-context.png)

### Containers

The Angular board calls the ASP.NET Core API. The service owns the SQLite board database.

![Containers — Authorize work](diagrams/c4-container.png)

### Components

WorkEndpoints delegates the decision to WorkService.

![Components — Authorize work](diagrams/c4-component.png)

### Class structure

WorkService uses WorkItem to validate work and authorize release.

![Class structure — Authorize work](diagrams/class-structure.png)

### Create work

The selected work type determines the first history entry.

![Create work — Authorize work](diagrams/sequence-create-work.png)

### Release an issue

A repeated release cannot append another Ready entry.

![Release an issue — Authorize work](diagrams/sequence-release-an-issue.png)
