# Mission Control detailed designs

The owner uses an Angular application in `frontend/`. The .NET backend in
`backend/` separates the ASP.NET Core board API from the worker that calls
Tutti on a home machine. The worker initiates every connection across the home
network boundary. The board stores work while the worker is offline.

## Target project layout

Each C# or frontend type has its own source file, including generated contracts. Angular components keep their own template and stylesheet. Package indexes re-export the generated API.

| Path | Responsibility |
| --- | --- |
| `frontend/src/app/` | Angular standalone components, signal state, forms and a fetch wrapper for the same-origin JSON API. |
| `backend/MissionControl.Api/` | ASP.NET Core endpoints, owner and machine authorization, and SQLite transactions. The host serves the compiled Angular files alongside `/api`. |
| `backend/MissionControl.Gateway/` | .NET routing handler for the shared HTTPS listener. It validates the client address and both site names before proxying to the API. |
| `backend/Messages/` | Generated C# contracts and serializers shared by the API and connector. |
| `backend/MissionControl.Connector/` | .NET worker with an outbound board client, a local Tutti client and a private SQLite journal. |

## Implementation status

[Epic 026](../issues/026-mission-control.md) tracks the Angular and .NET implementation.
See the [operations guide](../operations.md) and [verification record](../verification.md).

The [historical overview](dispatch/board/README.md) and
[JavaScript sources at fa62097](https://github.com/QuinntyneBrown/tutti-mission-control/tree/fa620970c1f12c71efd8d98b95c02fbab652c23e)
document the behavior behind the target contracts. References to `.js` and
`.mjs` files in the feature designs point to that revision.

## Feature map

The [owner journeys](../journeys.md) cross four subsystems. Each design quotes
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
| L2-009 | [Record Tutti observations](telemetry/record-observations/README.md) | Telemetry |
| L2-010 | [Monitor machines and jobs](telemetry/monitor-jobs/README.md) | Telemetry |
| L2-011 | [Monitor machines and jobs](telemetry/monitor-jobs/README.md) | Telemetry |
| L2-012 | [Review a recorded run](telemetry/review-run/README.md) | Telemetry |
| L2-013 | [Review a recorded run](telemetry/review-run/README.md) | Telemetry |
| L2-014 | [Resume live updates and bound history reads](telemetry/resume-dashboard/README.md) | Telemetry |
| L2-015 | [Record Tutti observations](telemetry/record-observations/README.md) | Telemetry |
| L2-016 | [Edit a dashboard layout](telemetry/edit-layout/README.md) | Telemetry |
| L2-017 | [Register and configure telemetry tiles](telemetry/configure-tiles/README.md) | Telemetry |
| L2-018 | [Register and configure telemetry tiles](telemetry/configure-tiles/README.md) | Telemetry |
| L2-019 | [Review a recorded run](telemetry/review-run/README.md) | Telemetry |

## Magic Patterns view map

The [canvas](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=5a28PcroZq59jtor6uQHie)
shows 35 starting views. The [interactive design](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT)
opens in Live. The [dashboard state selector](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj)
includes the views below and 988 named states in total. The [offline gallery](../mocks/index.html) searches by task, change number, screen or acceptance criterion. The [full state map](../mocks/README.md#visual-checks) links the HTML files in both themes. The [1,000 checks](../design-iterations/README.md) cover the owner journeys, including failure and recovery paths. The [private board](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=mvj145md3UypfSXLdwmT64)
opens the same shell in Board. These views share an owner session and a selection.

Each row links to the primary requirement and gives its acceptance criterion (AC).
L2-006 applies across the table. The [walkthrough](../designs.md) uses fictional
data. Production uses the authorized API for access, pairing, commands and
observations. The prototype simulates these operations.

| Starting view | Owner action or visible result | Criterion | Detailed design |
| --- | --- | --- | --- |
| **Live** | Start with Job counts, Machines, Runs and Events. | [L2-011 AC6](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) | [Monitor machines and jobs](telemetry/monitor-jobs/README.md) |
| **Factory** | Hold a dated job sample and compare it with current CPU and reported openings. | [L2-010 AC10–12](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) | [Factory inspection](../design-iterations/078-factory-inspection.md) |
| **Work board** | Open Board to group work by command status. | [L2-006 AC15](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) | [Manage boards across devices](boards/manage-boards/README.md) |
| **Command** | Run workflow shows the target, version and required inputs. | [L2-001 AC8](../specs/L2.md#l2-001-save-ideas-and-release-work) | [Authorize work](boards/authorize-work/README.md) |
| **Receipt** | Follow run selects the committed item without repeating the write. | [L2-001 AC11](../specs/L2.md#l2-001-save-ideas-and-release-work) | [Authorize work](boards/authorize-work/README.md) |
| **Run details** | Compare assignment, claimant, execution, job references, queue time and result. | [L2-003 AC7](../specs/L2.md#l2-003-record-progress-and-outcomes) | [Report progress and outcomes](execution/report-progress/README.md) |
| **Review** | Inspect synchronized history through the UTC playhead. | [L2-013 AC1](../specs/L2.md#l2-013-replay-a-run-without-sending-commands) | [Review a recorded run](telemetry/review-run/README.md) |
| **Review interval** | Validate machine, run and UTC bounds before loading. | [L2-012 AC6](../specs/L2.md#l2-012-retrieve-and-interpret-archived-observations) | [Review a recorded run](telemetry/review-run/README.md) |
| **Stale** | Retain the last sample and its observation time beyond the freshness threshold. | [L2-012 AC4](../specs/L2.md#l2-012-retrieve-and-interpret-archived-observations) | [Review a recorded run](telemetry/review-run/README.md) |
| **Chart table** | Inspect the chart values in a keyboard-accessible table. | [L2-011 AC3](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) | [Monitor machines and jobs](telemetry/monitor-jobs/README.md) |
| **Faults** | Isolate failures and interruptions and locate an event on its timeline. | [L2-011 AC8](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) | [Monitor machines and jobs](telemetry/monitor-jobs/README.md) |
| **Layout** | Enter in-place Edit mode on the 12-column grid to move, resize, configure or delete inert cards. Save filters for this board. | [L2-011 AC7](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) | [Edit a dashboard layout](telemetry/edit-layout/README.md) |
| **Machine details** | Inspect contact and Tutti separately, then filter by stable ID. | [L2-010 AC6](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts) | [Monitor machines and jobs](telemetry/monitor-jobs/README.md) |
| **Manage machines** | List paired machines on this board. | [L2-006 AC3](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) | [Manage boards across devices](boards/manage-boards/README.md) |
| **Pair machine** | Issue a single-use code and await connector redemption. | [L2-004 AC11](../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes) | [Protect boards and submissions](access/protect-boards/README.md) |
| **Revoke access** | Confirm removal or cancel without changing access. | [L2-004 AC12](../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes) | [Protect boards and submissions](access/protect-boards/README.md) |
| **New job** | Run a prompt with an assignment. | [L2-001 AC5](../specs/L2.md#l2-001-save-ideas-and-release-work) | [Authorize work](boards/authorize-work/README.md) |
| **New issue** | Save a draft in Backlog. | [L2-001 AC1](../specs/L2.md#l2-001-save-ideas-and-release-work) | [Authorize work](boards/authorize-work/README.md) |
| **Invalid issue** | Retain the draft and identify the missing field. | [L2-001 AC9](../specs/L2.md#l2-001-save-ideas-and-release-work) | [Authorize work](boards/authorize-work/README.md) |
| **Release issue** | Move to Ready authorizes the description on the same item. | [L2-001 AC2](../specs/L2.md#l2-001-save-ideas-and-release-work) | [Authorize work](boards/authorize-work/README.md) |
| **Offline target** | Explain why the pinned work will wait. | [L2-002 AC7](../specs/L2.md#l2-002-match-ready-work-to-an-eligible-machine) | [Claim eligible work](execution/claim-work/README.md) |
| **Uncertain submission** | Inspect Tutti before considering another submission. | [L2-005 AC7](../specs/L2.md#l2-005-execute-work-through-the-home-connector) | [Run work through local Tutti](execution/run-work/README.md) |
| **Lost response** | Retry request preserves the original ID and payload. | [L2-006 AC7](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) | [Manage boards across devices](boards/manage-boards/README.md) |
| **Conflicting retry** | Inspect board leaves the original item intact. | [L2-006 AC8](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) | [Manage boards across devices](boards/manage-boards/README.md) |
| **Version changed** | Refresh catalog and validate the new selection. | [L2-001 AC10](../specs/L2.md#l2-001-save-ideas-and-release-work) | [Authorize work](boards/authorize-work/README.md) |
| **Loading** | Show a pending query without substituting zero. | [L2-012 AC3](../specs/L2.md#l2-012-retrieve-and-interpret-archived-observations) | [Review a recorded run](telemetry/review-run/README.md) |
| **Missing** | Identify a completed query without applicable observations. | [L2-012 AC3](../specs/L2.md#l2-012-retrieve-and-interpret-archived-observations) | [Review a recorded run](telemetry/review-run/README.md) |
| **Error** | Retry the failed query with unchanged filters. | [L2-012 AC3](../specs/L2.md#l2-012-retrieve-and-interpret-archived-observations) | [Review a recorded run](telemetry/review-run/README.md) |
| **Reconnecting** | Retain the last update and pause commands. | [L2-014 AC7](../specs/L2.md#l2-014-bound-dashboard-work-and-resume-live-updates) | [Resume live updates and bound history reads](telemetry/resume-dashboard/README.md) |
| **Refresh failed** | Keep Review read-only and offer Retry. | [L2-013 AC5](../specs/L2.md#l2-013-replay-a-run-without-sending-commands) | [Review a recorded run](telemetry/review-run/README.md) |
| **Sign in** | Authenticate before fetching private data. | [L2-008 AC6](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation) | [Authorize the board owner](access/authorize-owner/README.md) |
| **Session expired** | Clear private views and require sign-in again. | [L2-008 AC8](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation) | [Authorize the board owner](access/authorize-owner/README.md) |
| **Access denied** | Withhold board and telemetry contents. | [L2-015 AC3](../specs/L2.md#l2-015-protect-telemetry-at-collection-and-retrieval) | [Record Tutti observations](telemetry/record-observations/README.md) |
| **Local owner** | Enter Live without Sign out on a trusted installation. | [L2-008 AC1](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation) | [Authorize the board owner](access/authorize-owner/README.md) |
| **Boards** | Switch boards or create a private board. | [L2-006 AC19](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) | [Manage boards across devices](boards/manage-boards/README.md) |
| **Empty board** | Show empty lanes and the New issue action. | [L2-006 AC19](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) | [Manage boards across devices](boards/manage-boards/README.md) |

### Dashboard interactions

| Control | Outcome | Acceptance criteria |
| --- | --- | --- |
| Edit layout | Transition the 12-column grid in place into inert Edit mode in Live or Review. Save or cancel the draft. | [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) |
| Add tile | Mount another registered type in the next free `(x, y, w, h)` slot with an independent identity. | [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) |
| Card settings | Edit card title, column/row/width/height and metric configuration for a single card instance. | [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) |
| Maximize and Restore | Inspect one tile without saving a layout change. | [L2-016 AC8](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) |
| Backward and Continuous | Move through adjacent history while commands stay disabled. | [L2-019](../specs/L2.md#l2-019-replay-history-in-either-direction-across-windows) |

## Telemetry boundary

Each connector follows jobs on its own machine at `https://tutti.local`. The board identifies the connector by its paired identity. The remote browser connects only to Mission Control.

The .NET API owns a board-scoped `TelemetryStore` in SQLite. An observation carries source time and server receipt time. A board sequence orders delivery. Observation time orders historical playback. The Angular dashboard uses one selection across live counts, event details and recorded samples.

[Issue 020](../issues/020-telemetry-designs.md) records verification of the target designs. The historical overview remains separate from the feature map.
