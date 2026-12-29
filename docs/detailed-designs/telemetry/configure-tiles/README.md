# Register and configure telemetry tiles

## Overview

A plugin supplies one or more tile types. A type describes the component and the settings it accepts. Each placement of a type receives a distinct identity. For example, the owner can keep a chart of running jobs beside a list of waiting jobs. Both follow the dashboard clock.

## Description

The Angular shell in `frontend/` collects each installed plugin’s `PLUGIN_TILES` at startup. `TileRegistry.registerTile()` verifies the type key, label, component, defaults and validator before admitting a definition. Duplicate keys leave the first valid entry in place and produce a diagnostic. The host resolves keys only against this registry.

`IDashboardTile<TSettings extends IDashboardTileSettings>` exposes typed settings. A per-instance injector supplies `TileContext` with identity, edit state, focus, maximize, restore and removal actions. Shared read-only signals supply Live or Review, the playhead and the trailing range. An unavailable definition leaves a removable placeholder. Restoring the plugin revalidates saved settings before mounting.

The [layout editor](../edit-layout/README.md) opens `CardSettingsModal` over the in-place 12-column edit grid for a single instance. `CardSettingsModal` edits the card title (up to 42 characters), explicit geometry (`Column 1–12`, `Row 1+`, `Width 2–12`, `Height 2+`, plus quick width presets `4 / 6 / 7 / 8 / 12`), Events filtering, or telemetry series (`Presentation`: `Chart`, `Table`, or `List`; `Source`; `Summary interval`: `1 minute` or `5 minutes`; `Metrics in display order`; and live `Tile preview`). Footer actions provide **Delete card**, **Cancel**, and **Apply**; unavailable saved types offer **Replace with a chart**. The editor validates the selection against the board catalog. The .NET API repeats validation independently. Only known fields and authorized metric keys pass. No configuration supplies code or remote components.

`TileBindings` counts distinct pairs of interest kind and identifier across streamed metrics, downsampled metrics and events. It rejects more than 500 before changing the active set. An accepted change retains common interests, attaches new ones and detaches removed ones. The [shared feed](../resume-dashboard/README.md) counts consumers by authorized scope, mode, resolution and series. Removing an instance or ending a session releases its handles. A generation check discards late responses.

`TelemetryChart` plots streamed numeric samples and exposes the same full-resolution points in a table. `TelemetryTable` and `TelemetryList` use the latest downsampled value per metric at the reference time. Each value carries its unit, source, timestamp and freshness. A missing value stays missing. The [review controller](../review-run/README.md) clips all presentations to the playhead, including prefetched history.

## Try the design

In [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj), choose **Telemetry · set up a chart**. The [offline editor](../../../mocks/dialogs/layout/configure.html) opens `CardSettingsModal` over the in-place 12-column edit grid. Adjust **Card title**, **Column**, **Row**, **Width**, **Height**, quick width presets, **Presentation**, **Source**, **Summary interval** (for Table or List), and the display order of Active and Waiting. **Apply** updates that single card in the draft. **Delete card** removes it from the draft. **Save layout** on the edit toolbar keeps the board arrangement and settings in this browser. Escape closes `CardSettingsModal`, discards unapplied edits, and returns focus to the card's Settings button.

[Compare two reporters](../../../mocks/pages/live/series-pins.html) under one dashboard filter. Open [Sources](../../../mocks/pages/live/series-partial.html) for the individual contributions to a partial reading. Check a [one-minute summary](../../../mocks/pages/live/series-bucket.html) against the chart’s full-resolution point table. In [Review](../../../mocks/pages/review/series.html), move the playhead before the first reading, then advance and inspect the table, list and events.

The examples use fictional observations. Tiles with the same scope, mode, metric and resolution share local readings while each keeps its own display options. The [limit example](../../../mocks/dialogs/layout/limit.html) uses a separate sample catalog of 250 machines and two metrics. Its optional board total makes 501 distinct identifiers. Removing the total leaves 500. Removing one per-machine metric instead leaves 251. The sample catalog has no readings and never connects to a machine.

[Design checks](../../../design-iterations/077-series.md) include invalid and unavailable settings, duplicate registrations, keyboard operation, cancellation and reopening a saved selection.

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
