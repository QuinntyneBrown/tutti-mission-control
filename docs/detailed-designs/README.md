# Mission Control detailed designs

The owner uses an Angular application in `frontend/`. The .NET backend in
`backend/` separates the ASP.NET Core board API from the worker that calls
Tutti on a home machine. The worker initiates every connection across the home
network boundary. The board stores work while the worker is offline.

## Target project layout

| Path | Responsibility |
| --- | --- |
| `frontend/src/app/` | Angular standalone components, signal state, forms and a typed `HttpClient` service for the same-origin JSON API. |
| `backend/MissionControl.Api/` | ASP.NET Core endpoints, owner and machine authorization, and SQLite transactions. The host serves the compiled Angular files alongside `/api`. |
| `backend/MissionControl.Gateway/` | .NET routing handler for the shared HTTPS listener. It validates the client address and both site names before proxying to the API. |
| `backend/MissionControl.Domain/` | C# status, assignment and workflow rules shared by the API and connector. |
| `backend/MissionControl.Connector/` | .NET worker with an outbound board client, a local Tutti client and a private SQLite journal. |

## Implementation status

[Issue 014](../issues/014-remove-implementation.md) removed the earlier application.
The paths above describe proposed projects. The repository currently tests
the Issues Viewer and checks numbered issues. The [operations guide](../operations.md)
and [verification record](../verification.md) describe the previous implementation.

The [historical overview](dispatch/board/README.md) and
[JavaScript sources at fa62097](https://github.com/QuinntyneBrown/tutti-mission-control/tree/fa620970c1f12c71efd8d98b95c02fbab652c23e)
document the behavior behind the target contracts. References to `.js` and
`.mjs` files in the feature designs point to that revision.

## Feature map

The [owner journey](../journeys.md) crosses three subsystems. Each design quotes
the statement from [L2](../specs/L2.md) and identifies its [L1](../specs/L1.md)
parent. The numbered acceptance criteria remain in the specification.

| Requirement | Feature | Subsystem |
| --- | --- | --- |
| L2-001 | [Authorize work](boards/authorize-work/README.md) | Boards |
| L2-002 | [Claim eligible work](execution/claim-work/README.md) | Execution |
| L2-003 | [Report progress and outcomes](execution/report-progress/README.md) | Execution |
| L2-004 | [Protect boards and submissions](access/protect-boards/README.md) | Access |
| L2-005 | [Run work through local Tutti](execution/run-work/README.md) | Execution |
| L2-006 | [Manage boards across devices](boards/manage-boards/README.md) | Boards |
| L2-007 | [Operate the private service](access/operate-service/README.md) | Access |
| L2-008 | [Authorize the board owner](access/authorize-owner/README.md) | Access |
