# 060 — Study mission control interfaces and charts

**Status:** Completed · **Type:** Research · **Journey:** J02

## Goal

Help an owner notice a stalled job, understand available capacity and replay what happened. Run an hour or more of public web research and evidence review across the available Tutti workers. Save the workflow, screenshots and recommendations here.

## Requirements and design

- Compare [monitoring and review journeys](../journeys.md) against [L2-009 through L2-019](../specs/L2.md), especially freshness, privacy, inspection and replay.
- Examine the [telemetry design](../detailed-designs/telemetry/monitor-jobs/README.md), existing dashboard and sample states. Keep research separate from product changes.
- Use a finite Tutti workflow with independent source checks and follow-up reviews. Record evidence, uncertainty, tradeoffs and specific changes a reader can evaluate.
- Keep public screenshots traceable to their sources. Exclude private dashboards, worker identities, prompts from private work and operational records.

## Result

The [study](../research/mission-control/README.md) includes 48 screenshots, 29 side-by-side comparisons, four interactive chart examples and [five proposed improvements](../research/mission-control/changes.md). The first priority is to distinguish a current subtotal from a complete report. The two-source experiment reproduced a current-looking count that included stale data.

All four workflows finished successfully. The 68 jobs took 77m 49.684s from first start to final completion. Three machines worked simultaneously for 65m 26.099s in total. In the first full hour aligned to the minute, study jobs occupied 99.81% of configured slot time.

## Verification

See the [definition of done](../definition-of-done.md). All evidence belongs to the research study. The application, collection policy and product requirements are unchanged.

### Distributed research

The [workflow files and repeat procedure](../research/mission-control/workflows/README.md) were accepted by Tutti. The [offline test](../../tests/mission-control-research.test.mjs) first failed because the workflow directory was missing.

The [occupancy example](../research/mission-control/workflows/README.md#measure-how-long-the-workers-were-occupied) distinguishes overlapping machine time from occupied slot time. Three offline tests first failed to load the missing helper, then verified the 77-second intersection, 322 slot-seconds and boundary cases. Extending the test to full slot occupancy exposed the difference between four and five configured slots. A separate millisecond count agreed with the calculator on 5,000 generated schedules.

The [execution report](../research/mission-control/run.md) compares actual job intervals with periodic observations. The report and table checks failed until the measured hour and its chart were present. Independent interval and millisecond calculations agreed. The final calculation reproduced the first hour after every overlapping job had finished.

The [offline replay](../research/mission-control/replay.html) test first failed before the page existed, then again until the fourth review had finished. It compares the 13 instants, four waits and workflow counts against the report. The Chromium sweep covered 390 combinations of instant, theme and width, adding 639, 640 and 641 px to the walkthrough widths. It checked for aligned cursors, bars ending at or before the cursor, label overlap, page overflow and the selected axe rules. All passed.

### Captures and offline viewer

The [screenshot guide](../research/mission-control/screenshots/README.md) separates observations from recommendations and labels the origin of each capture. The inventory check first failed on the missing index. It now checks local PNGs, descriptions and attribution.

The [offline comparison viewer](../research/mission-control/index.html) pairs screenshots by operator decision. The browser test first failed on the missing file, then caught horizontal page overflow at 320 px. After correcting that and the theme control label, a Chromium sweep found no page overflow or selected axe A/AA violations in 696 comparisons (29 topics × 12 widths × 2 themes). All 192 full-size checks (48 images × 320 and 1440 px × 2 themes) returned focus to the invoking button on Escape. Use the widths and axe tags in the walkthrough. These checks cover the research viewer only.

A WebKit pass found no page overflow or script errors in 440 offline views (29 comparisons, four examples together at two control settings and 13 replay instants, each in both themes at 320, 360, 768, 1280 and 1440 px). All 95 distinct HTTPS destinations in the study Markdown returned successful responses on 23 December. This checks reachability. The screenshot guide records the evidence for each comparison.

The [publisher recapture check](../research/mission-control/screenshots/README.md#recheck-the-publisher-figures) reproduced 19 figures from the attributed images. Eighteen were byte-identical. The remaining difference was confined to the top four pixel rows. The offline source test failed until the capture tool was added.

The [AWS events comparison](../research/mission-control/screenshots/aws-events.png) follows up on simultaneous reports identified during the third workflow’s fault review. The test failed on the missing capture, then passed with the original figure link and a new comparison. The counts above include the repeated viewer checks.

### Tests against the compiled dashboard

The [Tutti walkthrough](../research/mission-control/tutti.md) records the synthetic comparison and how to repeat it. The inventory check failed until the walkthrough and captures were present. Two measurement passes agreed across 72 combinations per pass. The walkthrough reports the accessibility rule violation found in Factory and the Review visibility problems separately from the automated test suite.

The [separate count experiment](../../tools/research/check-freshness.mjs) found that fresh reports can conceal stale contributors and that a missing waiting series can appear as zero. The screenshot inventory failed until its three views were added. A second run confirmed the result and the single-source freshness boundary.

The [narrow-screen comparison](../research/mission-control/screenshots/README.md#which-interactions-survive-at-360-pixels) covers five more touch captures. The [CSS trial](../research/mission-control/tutti.md#phone-layout-trial) measures three grid layouts at three widths. The offline inventory checks failed before the six captures were present. Only the disposable page receives temporary styles.

The [Factory color measurements](../research/mission-control/tutti.md#which-marks-remain-visible) use computed fills, panel colors and opacity at two filter settings in both themes. The calculation test failed before the helper was added. An independent calculation confirmed the 24 ratios, and the existing 72 dashboard measurements stayed unchanged.

The [refresh experiment](../research/mission-control/tutti.md#what-changes-under-a-stationary-pointer) reproduced the change of job under a stationary pointer during ordinary polling. Both passes matched byte for byte. The inventory test first failed on the missing pair. The viewer checks above were repeated with these captures.

A [follow-up on larger touch targets](../research/mission-control/tutti.md#could-larger-targets-fit) tested the six-column suggestion from card 9 of the third workflow. The original measurement did not include the proposed layouts. Two passes agreed on all 21 size and spacing combinations. The 360 px grid returned to its original dimensions after each trial.

The [source expiry test](../research/mission-control/tutti.md#did-a-failure-disappear-when-a-source-expired) verified measured zero at 59 and 60 seconds and missing capacity at 61. Two passes reproduced the change of ledger and persistent filter on the compiled dashboard. The inventory test failed on the missing pair. The viewer checks above include the new comparison.

### Charts and design recommendations

The [chart selection guide](../research/mission-control/charts.md) includes four [interactive figures](../research/mission-control/examples.html). The tests first failed while the figures and guide were missing. The examples passed 52 checks for overflow, time-label overlap and the selected axe rules using both themes, the walkthrough widths plus 577 px, and two sets of controls. The data are synthetic.

The [fourth chart experiment](../research/mission-control/examples.html#fault) keeps the total level while a job fails and a different one starts. The new test failed on the absent figure, then caught a changing accessible name. It now verifies stepping, selecting either record at one time, focus and both boundaries. The 52 checks above were repeated with both event selections.

The [proposed changes](../research/mission-control/changes.md) link the five priorities to existing requirements, code, mock designs and regression cases. The entry-point test failed on the missing guide. Local link and section checks cover all study Markdown files and this issue.

The [review trail](../research/mission-control/workflows/README.md#how-the-reviews-changed-the-recommendations) connects the evidence checks to decisions. The entry-point test failed before the [evaluation plan](../research/mission-control/evaluation.md) was present. It proposes matched cases for a later owner study. No participants were observed.
