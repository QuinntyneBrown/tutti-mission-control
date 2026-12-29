# 105 — Persist 12-column (x, y, w, h) geometry, card metadata and run filter in the layout API

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.5 day

## Goal

Persist and validate explicit 12-column `(x, y, w, h)` tile geometry, custom card titles, per-tile source, summary interval, Events filter, and board `run` filter in the .NET layout API while safely migrating legacy `size`-only saved layouts on read.

## Requirements

- [L2-011](../specs/L2.md#l2-011-inspect-and-configure-the-live-dashboard) — Inspect and configure the live dashboard (AC5–7)
- [L2-016](../specs/L2.md#l2-016-edit-and-restore-a-dashboard-grid) — Edit and restore a dashboard grid (AC2–3, AC6)
- [L2-017](../specs/L2.md#l2-017-discover-and-host-registered-tile-types) — Discover and host registered tile types (AC4–5)
- [L2-018](../specs/L2.md#l2-018-configure-telemetry-charts-and-tables-independently) — Configure telemetry charts and tables independently (AC4, AC6)

## Design

- [Edit a dashboard layout](../detailed-designs/telemetry/edit-layout/README.md)
- [Register and configure telemetry tiles](../detailed-designs/telemetry/configure-tiles/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A (already aligned in issues 096 and 100)
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (backend API contract, no UI change)
- [x] 4. HTML mocks match the design (UI) — N/A (backend API contract, no UI change)
- [x] 5. Design system updated (UI) — N/A (backend API contract, no UI change)
- [x] 6. Detailed design written — N/A (already aligned in issue 100)
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](102-complete-remaining-journeys.md) · Depends on: none (independent).

Implementation scope:

- Update `backend/MissionControl.Api/Layout.cs`, `Tile.cs`, and `Layouts.cs`. Place any new validator or legacy migrator in its own `.cs` file (one type per file per `tests/source-layout.test.mjs`).
- Add `Run` (nullable/empty string or item GUID) to `Layout`.
- Add `X`, `Y`, `W`, `H`, `Title` (up to 42 chars), `Source` (empty or board machine GUID), `SummaryMinutes` (`null | 1 | 5`), `Faults` (`bool?`), and `Config` (`JsonElement?`, opaque preservation for existing unavailable plugin types) to `Tile`.
- Validate: `0 <= X <= 11`, `2 <= W <= 12`, `X + W <= 12`, `Y >= 0`, `H >= 2`, pairwise non-overlap, unique GUID IDs, `1..64` tiles, `1..500` unique board-catalog metrics on telemetry tiles, and no credentials, telemetry payloads, or executable content.
- Normalize legacy `size`-only stored rows on `GET /api/boards/{id}/layout`, and temporarily accept legacy `size`-only `POST` payloads until slice [107](107-twelve-column-live-and-review-grid.md) migrates Angular so `npm test` stays green.
- Add API acceptance tests in `tests/layout.test.mjs` covering bounds, overlap rejection, `title`/`source`/`summaryMinutes`/`run`, opaque unavailable-type preservation, and legacy migration.
