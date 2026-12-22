# Authorize work

## Overview

The owner decides when a private idea becomes executable. An issue is a written idea in Backlog. Ready means that an eligible home machine can claim the work. A job carries a prompt. A workflow selects a stored procedure and supplies its inputs.

## Description

**New issue** collects a title, description and assignment. Save to Backlog validates both text fields after trimming. A field error keeps the draft open. Opening a Backlog item restores its assignment and displays the description that Move to Ready will authorize. Release retains the item ID.

**New job** collects a prompt. **Run workflow** builds fields from the selected advertised version. The target summary distinguishes an incompatible version from a compatible offline machine. Refresh catalog retrieves the current advertisement, preserves compatible entries and requires fresh confirmation. The API validates the version again on submission.

A pending write disables repeat activation. Success opens **Submission receipt** for an authorized command. Follow run selects its ID in [Live](../../telemetry/monitor-jobs/README.md). A draft returns to Board. On a lost response, Retry request reuses the original ID and serialized payload. After a conflict, Inspect board opens the selected board without another write.

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

In `frontend/`, `ComposeDialog` preserves the submission ID across retries. `IssueDetails` starts release with the saved assignment. Any uses a null machine ID. A named assignment identifies a particular installation.

In `backend/`, `WorkEndpoints` accepts the historical JSON contracts from `compose` and `showIssue` in [`public/app.js`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/public/app.js). `WorkService` carries forward `initialStatus` and `release` from [`core/release.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/core/release.mjs). It validates the work type, board membership and nonblank prompt. For workflows it checks the advertised version, rejects undeclared inputs and checks each required value. A job uses its first prompt line as its title.

`BoardStore` writes the item and its first history entry together. Release checks Backlog again inside the write transaction. An unchanged assignment survives an offline machine. A changed pin requires a prompt-enabled machine on the same board. A rejected release leaves both assignment and history intact.

In Live, `ComposeDialog` shows the target, advertised version and required inputs. Missing required values disable Run. During [historical review](../../telemetry/review-run/README.md), the dashboard disables both Run and Release until the live target refresh succeeds.

### Standalone jobs for Any eligible

[027](../../../issues/027-job-receipts.md) starts inside the service boundary. The future endpoint supplies the authorized board ID separately. The generated SubmitJob reader accepts only submissionId and prompt. The service rejects blank values and derives the title from the first nonblank line. This path always leaves the machine unassigned.

A SQLite write transaction serializes competing submissions. A unique board and submission pair identifies the original request. Compare the complete prompt ordinally before returning a stored ID. A mismatch raises a conflict. A new item and its timestamped Ready event commit together. JobReceipt carries the immutable item ID, initial status and event time. Follow run will query subsequent history separately.

### 030 · Run a job from the board

The browser creates one UUID per dialog. Retrying uses the same generated SubmitJob message. A changed prompt conflicts after commit. The receipt links to the saved board item.

### 031 · Save and release a draft

Save validates both draft fields and writes Backlog history. A conditional update and event insert in one transaction authorize the stored description once.

### 033 · Advertise permissions and pin work

The machine advertises prompt permission, display name and optional local reachability over its authenticated channel. A stable ID identifies a pin. Check new pins inside the write transaction and allow an unchanged saved assignment to wait.

### 034 · Run an advertised workflow

Catalog entries carry an opaque versioned key, title and required input metadata. Match the current target on commit. Store the generated workflow request separately from display fields and preserve retries independently of catalog changes.

## Requirements

The [specification](../../../specs/L2.md#l2-001-save-ideas-and-release-work) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-001` | `L1-001` | The owner must control when written issues become eligible for execution. Running a job or workflow authorizes it immediately. |
| `L2-004` | `L1-003` | The service must separate owner and machine access, validate writes and preserve board data across restarts. Concurrent claims and repeated submissions must have a single effect. |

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
