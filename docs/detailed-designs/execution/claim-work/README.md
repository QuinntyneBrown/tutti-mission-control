# Claim eligible work

## Overview

The owner assigns Ready work to one home machine or leaves it open to any eligible machine. A claim reserves the item for one connector, the process that polls from home. The machine ID stays stable when its display name changes.

## Description

**Any eligible** stores no machine ID. A pin stores the paired identity shown beside the display name. The Offline target view warns before confirmation and keeps the assignment visible in Ready. Another connector becoming available cannot take the pin. A version change before confirmation returns the owner to [Run workflow](../../boards/authorize-work/README.md). After confirmation the original version stays attached to the work.

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

The .NET `ConnectorWorker` persists a request ID before polling. `ClaimEndpoints` resolves the bearer credential to a board, machine and current catalog. `ClaimService` preserves the rules in [`core/claim.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/core/claim.mjs) and [`store.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/store.mjs) function `agent`. It rejects malformed catalogs and compares the stable assignment before checking prompt permission or the exact workflow key. A missing pin or changed workflow version leaves the item waiting.

`BoardStore` starts an immediate SQLite write transaction. It looks up the credential and request together, then scans Ready rows on that board in ascending creation ID. The first eligible row receives the request key, credential digest, machine ID, display name and Claimed entry in one commit. A competing writer sees the new status. Angular displays the claimant on the next board read.

### 035 · Claim the oldest eligible item

Authenticate and reserve the oldest matching Ready row in one immediate transaction. The request ID is scoped to the claimant and a retry returns only the original active work. Match exact workflow keys against current metadata.

## Requirements

The [specification](../../../specs/L2.md#l2-002-match-ready-work-to-an-eligible-machine) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-002` | `L1-002` | A claim must match the board, stable machine identity and local permissions. Any allows every otherwise eligible machine on that board to compete. |

## Diagrams

### System context

The owner assigns Ready work to one home machine or leaves it open to any eligible machine.

![System context — Claim eligible work](diagrams/c4-context.png)

### Containers

The home connector opens the connection to the API. Angular reads the resulting board state.

![Containers — Claim eligible work](diagrams/c4-container.png)

### Components

ClaimEndpoints delegates the decision to ClaimService.

![Components — Claim eligible work](diagrams/c4-component.png)

### Class structure

ClaimService uses Candidate to select the oldest eligible item.

![Class structure — Claim eligible work](diagrams/class-structure.png)

### Poll for work

The transaction skips older ineligible rows and returns at most one item.

![Poll for work — Claim eligible work](diagrams/sequence-poll-for-work.png)
