# Register and configure telemetry tiles

## Overview

A plugin supplies one or more tile types. A type describes the component and the settings it accepts. Each placement of a type receives a distinct identity. For example, the owner can keep a chart of running jobs beside a list of waiting jobs. Both follow the dashboard clock.

## Description

The Angular shell in `frontend/` collects each installed plugin’s `PLUGIN_TILES` at startup. `TileRegistry.registerTile()` verifies the type key, label, component, defaults and validator before admitting a definition. Duplicate keys leave the first valid entry in place and produce a diagnostic. The host resolves keys only against this registry.

`IDashboardTile<TSettings extends IDashboardTileSettings>` exposes typed settings. A per-instance injector supplies `TileContext` with identity, edit state, focus, maximize, restore and removal actions. Shared read-only signals supply Live or Review, the playhead and the trailing range. An unavailable definition leaves a removable placeholder. Restoring the plugin revalidates saved settings before mounting.

The [layout editor](../edit-layout/README.md) copies settings for a single instance. A configuration selects a title, numeric metrics, series order and presentation. The editor validates the selection against the board catalog. The .NET API repeats validation independently. Only known fields and authorized metric keys pass. No configuration supplies code or remote components.

`TileBindings` counts distinct pairs of interest kind and identifier across streamed metrics, downsampled metrics and events. It rejects more than 500 before changing the active set. An accepted change retains common interests, attaches new ones and detaches removed ones. The [shared feed](../resume-dashboard/README.md) counts consumers by authorized scope, mode, resolution and series. Removing an instance or ending a session releases its handles. A generation check discards late responses.

`TelemetryChart` plots streamed numeric samples and exposes the same full-resolution points in a table. `TelemetryTable` and `TelemetryList` use the latest downsampled value per metric at the reference time. Each value carries its unit, source, timestamp and freshness. A missing value stays missing. The [review controller](../review-run/README.md) clips all presentations to the playhead, including prefetched history.

The Magic Patterns example offers active and waiting job counts. The 500-identifier boundary applies to the production catalog. The prototype uses local fixtures and a shared selection in place of a network subscription.

## Requirements

The [acceptance criteria](../../../specs/L2.md) define the observable outcomes.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-017` | `L1-007` | The dashboard must discover approved plugin tiles through a shared registration contract and isolate each instance’s settings, focus and subscriptions. |
| `L2-018` | `L1-007` | Each telemetry tile must bind a validated configuration to its own series and presentation while sharing the dashboard time and board access rules. |

## Diagrams

The owner uses Mission Control to compare selected telemetry series.

![Context — Configure telemetry tiles](diagrams/c4-context.png)

The Angular dashboard calls the board API to validate configurations and read series.

![Container — Configure telemetry tiles](diagrams/c4-container.png)

The dashboard keeps interaction state in Angular and sends board-scoped requests through authenticated endpoints.

![Component — Configure telemetry tiles](diagrams/c4-component.png)

The registry shares a definition across placements. Each placement owns a separate context and set of subscriptions.

![Plugin and instance contracts](diagrams/class-structure.png)

Registration completes before the host resolves saved keys. A missing type affects only its own placement.

![Register and restore tile types](diagrams/sequence-register-types.png)

Invalid input preserves the old bindings. The last subscriber releases the shared feed.

![Change a tile configuration](diagrams/sequence-bind-series.png)
