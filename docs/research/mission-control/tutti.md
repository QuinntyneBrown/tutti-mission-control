# Where the current dashboard loses the operator

[Issue 060](../../issues/060-mission-control-research.md) · [External examples](screenshots/README.md) · [Monitoring journeys](../../journeys.md) · [Acceptance criteria](../../specs/L2.md)

**Start with the job that waited 405 seconds.** In a controlled run, 285 seconds passed while it was blocked and 120 while it was queued. The Live table displayed a single wait of 405 seconds. A person deciding whether to add a computer needs to know which part could plausibly change.

These are observations from the compiled Angular application and .NET API at [f828442](https://github.com/QuinntyneBrown/tutti-mission-control/tree/f828442ce3204807e529e034b8e390dc4023d481), with a disposable board and synthetic data. The **HTML mock** comes from the design library. The **CSS trial** changes the grid in a temporary browser page only. None of the images show the research workers or a private board.

## Factory · Make the hundred marks inspectable

[![Factory shows 128 total jobs, 100 recent marks, three computers and 124 finished jobs.](tutti/factory.png)](tutti/factory.png)

**Keep** the separation between the ledger, the recent sample and finished work. This fixture has 128 ledger entries, 124 finished jobs and 100 recent entries. Selecting Failed returned five rows and kept all 100 marks for context. The ring still reported nine failures across all finished jobs. All three computers were online, but the paused peer's two slots were correctly excluded from the three enabled slots.

**Change** the inspection path before adding a new chart. The [Angular template](../../../frontend/src/app/factory-overview/factory-overview.html) attaches hover handling to spans. The marks have no keyboard entry point. Queued and Blocked share the [same amber fill](../../../frontend/src/app/factory-overview/factory-overview.scss). The table names the states, but the plot does not link to a row. A second source selected after filtering to Failed retained that filter. This can make a new report look empty.

| Compiled Angular at 360 × 800 | HTML mock at 1440 × 940 |
| --- | --- |
| [![At phone width the twenty columns have small, plain marks. The final two share one color.](tutti/factory-phone.png)](tutti/factory-phone.png) | [![The offline design has distinct symbols, counts, a keyboard outline, a selected job readout and a link to its row.](tutti/factory-mock.png)](tutti/factory-mock.png) |
| First mark measured 13.61 × 13.61 CSS pixels. The plot had zero Tab stops. The table is further down the page. | Pressing End selects the newest mark. This design uses a different built-in sample to demonstrate the intended interaction. |

[Issue 057](../../design-iterations/057-factory.md) already describes the better interaction. Reuse its symbols, one Tab stop, arrows, Home/End, selection details, Enter to locate the row and Back to activity. Offer the same action from the table on touch devices. Clear source-specific inspection and filters on a source change. The [mock test](../../../tests/factory-design.test.mjs) and [product test](../../../tests/connector.test.mjs) cover different surfaces. Add the keyboard round trip to the latter surface.

For a changing list, keep selection local to the displayed snapshot. A row index can refer to a different job after refresh. Freeze inspection with a dated “new data available” control or clear the selection and explain the refresh. Never fabricate a durable identity from type and timestamp. [RecentJob](../../../backend/MissionControl.Api/RecentJob.cs) deliberately omits job IDs.

### What changes under a stationary pointer?

| Before the next check-in | After one new submission |
| --- | --- |
| [![Position 91 has a white hover outline and shows Review, Failed, 07:40 UTC, 45 seconds.](tutti/inspection-before.png)](tutti/inspection-before.png) | [![Position 91 now shows Test, Succeeded, 07:42 UTC, 30 seconds. The red failure sits one place to its left.](tutti/inspection-after.png)](tutti/inspection-after.png) |

Watch the white outline, eleventh from the left in the last row. These two captures come from a separate synthetic fixture at [0cf7cd7](https://github.com/QuinntyneBrown/tutti-mission-control/tree/0cf7cd72999e29fad55230a11469705e7ecd1aeb). The first 100 entries contain one failed review. A new queued submission arrives and the oldest success falls outside the sample. The [workspace](../../../frontend/src/app/workspace/workspace.ts) refreshes normally. The failure moves from position 91 to 90. **The pointer never moves.** Position 91 now names a successful test. Both ledger snapshots still have exactly one failure.

The grid correctly displays the new order. The risk is mistaking a different job under the pointer for a change of outcome. The [implementation](../../../frontend/src/app/factory-overview/factory-overview.ts) stores the inspected index. Two runs reproduced the same readouts, coordinates and PNG bytes. There was no retry in the fixture. The images establish the behavior. We have yet to measure how often owners misinterpret it.

**Proposed interaction.** Hover previews the current position. Choosing Inspect holds the dated sample, including its row order and filter, until the owner selects **Show latest**. Indicate when a new report is available and continue updating contact and disconnection warnings. On release, return to the current sample, clear the old selection and keep focus at a predictable control. On loss of access, clear the sample immediately.

[Grafana Explore](https://grafana.com/docs/grafana/latest/visualizations/explore/logs-integration/) allows pausing a live log for inspection. [CloudWatch Live Tail](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogs_LiveTail.html) pauses when the detail pane opens. [W3C guidance on updates](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) explains why a pause must survive a focus change and why a status display should catch up to current information on resume.

### Did a failure disappear when a source expired?

| Chosen report | After the chosen report expired |
| --- | --- |
| [![First source selected, 20 jobs, one failed review visible and the Failed filter active.](tutti/source-selected.png)](tutti/source-selected.png) | [![Eight jobs from Second source, no source picker, the Failed filter still active and no matching rows.](tutti/source-expired.png)](tutti/source-expired.png) |

**The failed review never changed state.** This separate [5f859eb](https://github.com/QuinntyneBrown/tutti-mission-control/tree/5f859ebb5e042ec2af2873dd71a4e1fadf8d5256) fixture has two reporters with different ledgers. I explicitly selected First source and filtered to Failed. At the next refresh after its check-in expired, the summary switched from 20 jobs to 8. The source picker disappeared. The Computers panel named Second source. The filter remained Failed and the table said **No matching jobs**. Renewing First source restored the original selection and failure without a click. Both runs gave the same results.

The [API](../../../backend/MissionControl.Api/MachineAccess.cs) kept the first report and its peer’s measured zero free slots at ages 59 and 60 seconds. At 61 seconds it correctly withheld both. The [Factory selector](../../../frontend/src/app/factory-overview/factory-overview.ts) falls back to the first available report. The [header](../../../frontend/src/app/factory-summary/factory-summary.html) shows the source control only with multiple reporting sources. Both sample reports show four enabled slots and 40% peer CPU. One says zero peer slots are free and the other says two. Those numbers describe different observations.

**Keep the selected scope visible.** Show **First source · Report expired** and a deliberate **Switch to Second source** action. Clear expired counts, capacity and inspection. On an explicit switch reset source-specific filters. If the original reporter returns, changing the active source should still respect the owner’s most recent choice. The [machine design](../../design-iterations/067-machines.md) already distinguishes expiry, unknown CPU and conflicting reports by source.

### Which marks remain visible?

The [color check](../../../tools/research/measure-colors.mjs) reads the browser’s resolved sRGB fills and panel backgrounds in the compiled fixture. It composites each mark at its computed opacity before calculating the [relative luminance ratio](https://www.w3.org/WAI/WCAG22/Techniques/general/G18). These are estimates for flat fills against the panel, rounded to two places. The columns headed Failed measure the same marks after applying that filter.

| Mark | Dark · All | Light · All | Dark · Failed | Light · Failed |
| --- | ---: | ---: | ---: | ---: |
| Succeeded | 7.37 | 4.76 | 1.40 | 1.30 |
| Failed | 4.59 | 4.94 | 4.59 | 4.94 |
| Cancelled | 3.80 | 6.25 | 1.23 | 1.33 |
| Running | 16.54 | 17.40 | 1.80 | 1.53 |
| Queued and Blocked, each | 8.26 | 4.74 | 1.44 | 1.30 |

**A visible square can still be ambiguous.** All six original fills clear 3:1 against the panel. Queued and Blocked use identical fill values in both themes. Filtering dims unrelated marks to 20% opacity. Keep distinct symbols and text. If the surrounding positions are important for comparing runs, retain a discernible outline for those positions. Distinguish the keyboard focus ring from the selected mark, including in forced colors.

[W3C non-text contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) applies to necessary visual information relative to adjacent colors. These calculations do not address mark-to-mark contrast, antialiasing, interaction states, disabled controls, equivalent information in the table or the ability to distinguish outcomes by color alone. A conformance review needs those additional checks.

### Phone layout trial

| Shipped layout · 20 columns | CSS trial · 10 columns |
| --- | --- |
| [20 columns at 360 px](tutti/factory-phone.png) | [![The same hundred marks in ten rows of ten, with larger squares occupying most of the lower half of the phone.](tutti/factory-reflow.png)](tutti/factory-reflow.png) |

In the [2d33639](https://github.com/QuinntyneBrown/tutti-mission-control/tree/2d33639f21cdb893fcc8d4f3a8efff16fcdf2c74) research checkout I applied temporary grid styles to the same 100-entry sample. Each number below is the smallest mark dimension in CSS pixels. The first two columns of results use the existing 2 px gap. The final column tests a 4 px gap.

| Viewport | Matrix width | 20 columns | 10 columns | 10 with wider gaps |
| ---: | ---: | ---: | ---: | ---: |
| 320 | 270 | 11.61 | 25.20 | 23.41 |
| 360 | 310 | 13.61 | 29.20 | 27.41 |
| 575 | 525 | 24.36 | 32.00 | 32.00 |

**Use the width of the plot itself.** Ten 24 px marks plus nine 2 px gaps need 258 px. With 4 px gaps they need 276 px and would exceed the smallest measured matrix. The 10-column trial increased total matrix height from 76 to 310 px at 360 px. At 320 × 800 the bottom of the taller matrix fell about 7 px below the first viewport. Keep scrolling available and put the table option near the heading.

This is a size experiment. It adds no interactivity, labels or symbols. Offer full-row controls when space is tight. Recalculate arrow navigation from the actual column count and keep the same selected entry on resize within a frozen snapshot. Test with text enlargement and touch. See the [five other narrow examples](screenshots/README.md#which-interactions-survive-at-360-pixels) and [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

### Could larger targets fit?

The [third workflow](workflows/03-decisions.workflow.json), card 9, suggested six columns for touch. A fresh [measurement pass](../../../tools/research/measure-dashboard.mjs) at [5bcb0d5](https://github.com/QuinntyneBrown/tutti-mission-control/tree/5bcb0d56801cec31322483a36b122738f3c55cd5) tested that proposal in the actual panel. Simply changing to six columns leaves the [32 px height cap](../../../frontend/src/app/factory-overview/factory-overview.scss) in place. That limits the smaller dimension to 32 px at all three widths. Removing the cap gives the following measurements with 4 px gaps.

| Viewport | Six columns, smallest side | Six columns, grid height | Five columns, smallest side | Adaptive, columns × rows | Adaptive grid height |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 320 | 41.67 | 772 | 50.80 | 5 × 20 | 956 |
| 360 | 48.34 | 886 | 58.80 | 6 × 17 | 812 |
| 575 | 84.17 | 1,495 | 101.81 | 11 × 10 | 476 |

Sizes are CSS pixels. The adaptive trial uses as many columns as fit with at least 44 px each, a fixed 44 px height and no square constraint. At 360 px this saves 74 px of height over six square columns. The grid alone still extends beyond an 800 px screen. At 575 px the last of ten rows has only one entry. On resize, preserve the selected entry and use the rendered columns for Up and Down. Stop at a missing neighbor in the last row.

**First test a compact overview with a prominent list option.** Compare it with the adaptive layout for people who prefer direct touch. Measure wrong-job selections and scrolling before choosing. The [44 px enhanced target](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) is a Level AAA benchmark. The [24 px minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) is Level AA. Each has exceptions. These temporary CSS changes test geometry only.

## Live · Distinguish time spent blocked from time spent queued

[![Live shows two active and one waiting job. The chart has two stepped series and a visible gap. A peer has one free slot and another is paused.](tutti/live.png)](tutti/live.png)

**Keep** the solid and dashed steps, numeric legend, table alternative and the break in the line. The table returned all 15 observations. Peer 1 has a free slot despite reporting 72% CPU. Peer 2 reports 0% CPU while paused. [Ray's dashboard](https://docs.ray.io/en/latest/ray-observability/getting-started.html) also separates scheduler resources from utilization. Neither observation proves a specific job could run.

**Change** the time labels. The [current calculation](../../../frontend/src/app/dashboard/dashboard.ts) starts one clock on the first Queued or Blocked state and ends it at Running. It is useful as total observed waiting. L2-010 AC3 includes both states in the **waiting count**, while AC5 measures **queue duration** from queue entry. Those are different questions.

| Job C in the fixture | Relative to the end of the 15-minute window | What can be stated |
| --- | ---: | --- |
| Blocked | −640 s | A block is observed. The payload carries no reason. |
| Queued | −355 s | 285 s elapsed since the block was observed. |
| Running | −235 s | 120 s elapsed since queue entry. Total observed waiting is 405 s. |

Show **Blocked 4m 45s · Queued 2m · Total waiting 6m 45s** in the selected record. If a boundary is missing, show Unknown for that segment. These are observed transitions. An unobserved retry or a reporting delay can limit precision. Do not label the two minutes “waiting for capacity” without evidence from the scheduler.

[Buildkite’s breakdown](screenshots/buildkite-detail.png) is a useful model for phase labels. Its dispatch segment needs an assignment event. The [observation validator](../../../backend/MissionControl.Api/Observations.cs) currently accepts a count or a status. It cannot supply a blocker ID, retry cause, eligible execution set or a dispatch timestamp. A [separate run report](../../../backend/MissionControl.Connector/Worker.cs) can carry a waiting message or execution name. [Item history](../../../frontend/src/app/workspace/workspace.html) already renders job reasons. Link the matching report when present and authorized. Never infer a dependency or an executor from the claimant.

## Live · A fresh reading can hide a stale contributor

This separate experiment at [f99bd96](https://github.com/QuinntyneBrown/tutti-mission-control/tree/f99bd9663c1504db322a4cd374ecbad6859b8689) used the API’s supported numeric count messages. A first source reported **2 active** six minutes ago. A second source last reported **0 active** fifteen seconds ago. Neither source sent a waiting count or job states.

| All sources | First source alone | Second source alone |
| --- | --- | --- |
| [![The combined tile says Current, Active 2, Waiting 0 and shows a peak of eight.](tutti/counts-all.png)](tutti/counts-all.png) | [![Filtering to the first source shows Stale and a single reading of two active jobs.](tutti/counts-first.png)](tutti/counts-first.png) | [![Filtering to the second source shows Current, a peak of six and a last active value of zero.](tutti/counts-second.png)](tutti/counts-second.png) |

**What to keep.** The second source sent 1, 2, 0, 0, then a late reading of 6 observed between 1 and 2. The table put 6 in its correct historical position and kept the latest 0. In single-source Review, a playhead 119 or 120 seconds after the first report showed Current, then Stale at 121 seconds. This matches [L2-009 AC4 and L2-012 AC4](../../specs/L2.md).

**What to change.** The [combined calculation](../../../frontend/src/app/dashboard/dashboard.ts) carries forward the last count per source. The [headline](../../../frontend/src/app/dashboard/dashboard.html) determines freshness from the last point in the combined stream. As a result, both active jobs came from a six-minute-old reading under **Current**. The empty waiting series also appeared as a line at 0. Neither a whole-fleet zero nor a whole-fleet two is established at the end.

Show **Active · Partial · 0 reported by 1 of 2 sources** and **Waiting · No measurement**. In details keep **Last reported 2 · 6 min ago** for the stale source. Track time by source and metric before summing. End or flag partial coverage explicitly. Distinguish sources expected to report that metric from merely paired machines. If the expected set is unknown, show reporting sources without inventing a denominator.

This case tests a valid [count payload](../../../backend/MissionControl.Api/Observations.cs). The [standard connector](../../../backend/MissionControl.Connector/Worker.cs) normally sends job **state changes**. A long-running job may have no new transition for minutes. Check connector contact separately and retain the last known state. Do not expire a running job into a fabricated finish. The experiment demonstrates a behavior in the reader. It does not estimate its incidence in deployed fleets.

## Review · Finish the jump to the fault

[![Paused Review after Jump to fault. The playhead has moved, but older events fill the tile and the bottom of the plot is outside the initial panel.](tutti/review.png)](tutti/review.png)

**Keep** the paused UTC position, explicit Return to live, keyboard time entry, previous and next controls, and “Machines now” label. [Playback](../../../frontend/src/app/dashboard/review.ts) stepped to the strictly earlier instant and back successfully. When events share a time, the operator should be able to select each one while the clock stays fixed.

**Change** what happens after the jump. In this fixture B failed and C started at the same timestamp. Both events were in the list, but the failure was below the tile edge. The run label read Running, reflecting the last job event. The first thing the operator sees after jumping can therefore be a healthy-looking aggregate.

1. Keep the timestamp and selected delivery sequence together. Reveal the failed row, mark it as selected and show “2 events at this time”. Preserve keyboard focus on the navigation control and announce the destination.
2. Align a visible cursor with the step chart and highlight the same observation in Table. Keep the x-axis visible at default tile size. The [Yamcs cursor](screenshots/yamcs-archive.png) and [Open MCT plot/table pair](screenshots/open-mct-plot.png) show why the instant and the window both matter.
3. Label historical **job activity** separately from **command status**. The [dashboard projection](../../../frontend/src/app/dashboard/dashboard.ts) uses the last state event for a run in Review. Reconstruct an authoritative command status only from its reports. [F´ events](screenshots/fprime-events.png) also illustrate how several transitions can share an instant.

## Repeat the measurements

From a checkout with the [project prerequisites](../../../README.md#run-the-owner-shell) and Playwright Chromium installed, run the following from the repository root.

```sh
npm run build
node tools/research/capture-dashboard.mjs --measure --reflow
node tools/research/check-freshness.mjs
node tools/research/check-snapshot.mjs
node tools/research/check-source-expiry.mjs
```

The [capture script](../../../tools/research/capture-dashboard.mjs) starts a short-lived test server, pairs simulated sources and injects a 15-event history. It backdates the test submission and claim inside that disposable fixture. No real connector participates. Screenshots go to the ignored directory `test-results/mission-control-study/`. Omit both flags for just the walkthrough. The `--reflow` pass restores the original grid before checking filters. Times change on rerun.

The [two-source script](../../../tools/research/check-freshness.mjs) runs separately on another disposable board. It records six reports, takes the three filtered tile screenshots and visits the 119, 120 and 121 second boundaries. Two runs showed the same totals, late-arrival order and boundary labels.

The [stationary pointer script](../../../tools/research/check-snapshot.mjs) sends two successive reports to a new test board. It hovers position 91, waits for the next automatic refresh and records the detail, failure position, hover state and bounding box. Compare `inspection-before.png` and `inspection-after.png` in the same output directory.

The [source expiry script](../../../tools/research/check-source-expiry.mjs) checks the 59, 60 and 61 second API responses within separate whole-second boundaries. It backdates only the disposable board’s first check-in, waits for ordinary browser polling and then renews the check-in. It records the observed switch and return plus `source-selected.png` and `source-expired.png`. The waits target the current fallback behavior.

The [measurement pass](../../../tools/research/measure-dashboard.mjs) used Chromium, reduced motion and axe-core 4.14.1. It combined Factory, Live and paused Review with both themes at widths 320, 360, 575, 576, 767, 768, 991, 992, 1199, 1200, 1280 and 1440 CSS pixels. Height was 800 below 768 and 940 elsewhere. Two passes produced identical measurements for all 72 combinations.

| Measure | Result and interpretation |
| --- | --- |
| Page-level horizontal overflow | None in 72 cases. This check does not detect clipping inside a tile. |
| Factory accessibility scan | 24 of 24 reported `aria-prohibited-attr` on the generic labelled matrix. Give the interactive control matching semantics and keyboard behavior. A role alone will not do that. |
| Live and Review accessibility scans | No rule violations in 48 cases for the selected A/AA tags. Automated checks cannot decide whether an operator found the event. |
| Review after Jump to fault | At the five tested widths from 992 to 1440, in both themes, the axis bottom extended 28 px below its tile and the failed row bottom 220 px below its tile. The elements remained scrollable. These offsets measure the initial tile viewport. |
| Breakpoint to inspect | [The grid stylesheet](../../design-system/assets/mission-control.css) starts two columns at 768 px and constrains tile heights at 992 px. Test the 991 → 992 transition when changing the transport bar. |

Use the [W3C grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) when the interaction genuinely follows grid navigation. Check [target size and its exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [alternatives to dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html). The measured mark size is a usability warning. A WCAG determination depends on interactivity, spacing and equivalent controls. Validate with keyboard, touch and screen-reader users before claiming accessibility or time savings.
