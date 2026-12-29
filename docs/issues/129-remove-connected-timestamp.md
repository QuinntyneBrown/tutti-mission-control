# 129 — Remove the timestamp beside Connected

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 0.25 day

## Goal

The live dashboard shows Connected without a clock beside it. During a connection interruption, the last successful update time still helps the owner judge the age of the readings.

## Requirements

- [L2-014](../specs/L2.md#l2-014-bound-dashboard-work-and-resume-live-updates) — Connection status and recovery (AC7–8).

## Design

- [Resume live updates](../detailed-designs/telemetry/resume-dashboard/README.md)
- [Live dashboard](../mocks/pages/live/default.html)
- [Reconnecting dashboard](../mocks/pages/live/reconnecting.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

Remove the time from the connected summary, including the compact phone summary. Leave the connection status and recovery details available. Use the last successful refresh internally for telemetry freshness and cursor recovery.

The browser test failed first on the timestamp beside Connected. The recovery tests verify that the time is visible during interruptions and disappears when the feed resumes. Magic Patterns type-checked and built the three affected frames.
