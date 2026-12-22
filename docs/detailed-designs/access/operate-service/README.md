# Operate the private service

## Overview

The operator hosts Mission Control alongside other HTTPS sites. A gateway selects a site using the TLS server name and HTTP Host header. A loopback connection originates on the gateway computer.

## Description

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

The [installation and recovery guide](../../../operations.md) and [verification guide](../../../verification.md) describe the earlier release. L2-007 retains the Node.js 24 checkout steps `npm ci`, `npx playwright install chromium` and `npm test`. These steps now exercise repository tooling. The target acceptance suite uses a Tutti test double and temporary storage. The target packages the Angular output with the ASP.NET Core host in `backend/MissionControl.Api/`. The .NET backend build and test commands are `<TO SUPPLY>`. The target build requires a .NET SDK in addition to the frontend toolchain.

`DispatchHost` applies `StartupPolicy` before listening on loopback. It carries forward `createDispatch` in [`server.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/server.mjs). Production requires an HTTPS origin. Password mode requires at least 20 characters. Only explicit [local owner access](../authorize-owner/README.md) permits passwordless startup.

The shared listener calls `DispatchGateway` in `backend/MissionControl.Gateway/` first. It preserves the routing contract of `routeDispatch` in [`tools/local-gateway.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/tools/local-gateway.mjs). Two unrelated names leave routing to existing handlers. A partial match or a remote peer targeting the board receives 421. Matching local traffic for `tutti-dispatch.local` goes to the fixed loopback port 4310. An unavailable upstream returns 502. The gateway forwards the original origin, cookie, authorization and content type for the API checks.

For backup the operator stops the service and copies the database directory with its SQLite sidecars. Journals remain private on their original hosts. Before restoring an older snapshot the operator pauses connectors and reconciles Ready work, local runs and revocations. The restart check exercises one prompt and one allowed workflow with inputs on the paired Home board and reads both outcomes after a second restart.

### 049 · Serve a trusted local owner

The gateway accepts TLS on loopback and requires both SNI and Host to identify the same configured site. Forward the board to the numeric loopback API and Tutti to its configured loopback listener. Local owner mode is opt-in and accepts the exact board origin only.

## Requirements

The [specification](../../../specs/L2.md#l2-007-install-and-operate-mission-control-alongside-tutti) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-007` | `L1-003` | Operators must be able to reproduce the installation, enforce secure startup and route a private HTTPS site alongside existing sites. |

## Diagrams

### System context

The operator hosts Mission Control alongside other HTTPS sites.

![System context — Operate the private service](diagrams/c4-context.png)

### Containers

The shared gateway routes the local Angular board and connector to the same ASP.NET Core service.

![Containers — Operate the private service](diagrams/c4-container.png)

### Components

DispatchHost delegates the decision to StartupPolicy.

![Components — Operate the private service](diagrams/c4-component.png)

### Class structure

StartupPolicy uses HostSettings to validate production startup settings.

![Class structure — Operate the private service](diagrams/class-structure.png)

### Start and route

The gateway forwards only matching local traffic. A stopped service never redirects the request to another site.

![Start and route — Operate the private service](diagrams/sequence-start-and-route.png)

### Recover board data

The operator reconciles restored records before allowing new claims.

![Recover board data — Operate the private service](diagrams/sequence-recover-board-data.png)
