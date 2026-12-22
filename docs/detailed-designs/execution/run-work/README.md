# Run work through local Tutti

## Overview

The owner authorizes a home connector to run selected work through Tutti. A local journal records the pairing and the last submission phase. It lets the connector recover after a lost response without starting a second run.

## Description

The command form presents **Share answer text with this board** as an opt-in request. The connector checks both the request and its local permission. Either denial keeps the answer at home. The telemetry feed excludes answers in both cases.

**Uncertain submission** appears when local acceptance cannot be confirmed. Run details shows Failed and asks the owner to inspect Tutti. The browser’s [Retry request](../../boards/authorize-work/README.md) recovers a board receipt only. It cannot repeat a local Tutti submission.

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

In `backend/MissionControl.Connector/`, `ConnectorWorker` follows `connect`, `refresh`, `tick` and `monitor` in [`connector.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/connector.mjs). Startup validates the remote HTTPS board and local Tutti address before sending credentials. Each journal belongs to one installation and board endpoint. A separate exclusive lock limits the journal to one process.

`ExecutionPolicy` filters locally allowed, non-repeating workflows. The advertisement contains machine identity, prompt permission, workflow titles, versioned keys, input names and required flags. Definitions and defaults stay home. Before submission it checks the claimant, permissions, exact version and inputs again. A released issue supplies its description. A job supplies its prompt. A workflow uses the local definition and binds the approved values. Tutti schedules the actual execution.

`RunJournal` saves a request ID before the claim. A conditional update reserves the submitting phase before the local call. An accepted response supplies a local ID. Recovery with that ID resumes monitoring. An uncertain submission produces a Failed report and an inspection warning. The connector never automatically resubmits it.

The default report carries a status and local reference. With sharing enabled, the policy follows `permittedOutput` for an explicit job answer or the final workflow job. It excludes summaries, transcript fallbacks, structured tasks, logs and files. The complete result including any truncation marker fits 4,096 UTF-16 code units. Angular displays only the reported result.

Each connector submits approved work through its own `POST https://tutti.local/api/jobs`. The remote browser contacts only Mission Control. The connector derives job requests from local workflow steps and journals each returned ID against the claim. A version or permission mismatch produces a start failure without a submission. The [observation path](../../telemetry/record-observations/README.md) follows local job status and reconciles missed updates.

## Requirements

The [specification](../../../specs/L2.md#l2-005-execute-work-through-the-home-connector) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-005` | `L1-002` | The connector must poll outbound, execute approved work through local Tutti and keep private execution data at home. |

## Diagrams

### System context

The owner authorizes a home connector to run selected work through Tutti.

![System context — Run work through local Tutti](diagrams/c4-context.png)

### Containers

The home connector opens the connection to the API. Angular reads the resulting board state.

![Containers — Run work through local Tutti](diagrams/c4-container.png)

### Components

ConnectorWorker delegates the decision to ExecutionPolicy.

![Components — Run work through local Tutti](diagrams/c4-component.png)

### Class structure

ExecutionPolicy uses RunState to check local permissions and inputs.

![Class structure — Run work through local Tutti](diagrams/class-structure.png)

### Advertise and submit

Only approved metadata crosses the home boundary. The journal reserves submission before Tutti receives work.

![Advertise and submit — Run work through local Tutti](diagrams/sequence-advertise-and-submit.png)

### Recover a run

The journal distinguishes a lost claim response from uncertain local acceptance.

![Recover a run — Run work through local Tutti](diagrams/sequence-recover-a-run.png)

### Share an outcome

The output policy bounds the entire message and keeps private artifacts local.

![Share an outcome — Run work through local Tutti](diagrams/sequence-share-an-outcome.png)
