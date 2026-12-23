# Mission control interface study

23 December 2026 · [Issue 060](../../issues/060-mission-control-research.md) · [Monitoring and review journeys](../../journeys.md)

**Make the evidence behind a count visible before adding another chart.** In a two-source Tutti test, the only current source reported zero active jobs. A stale source last reported two. The combined tile said **Current · Active 2**. It also showed **Waiting 0**, though neither source had reported waiting jobs. Start with freshness, missing values and the path from a chart to its underlying records.

| [All sources](tutti/counts-all.png) | [First source only](tutti/counts-first.png) | [Second source only](tutti/counts-second.png) |
| --- | --- | --- |
| [![Combined count says Current and Active 2.](tutti/counts-all.png)](tutti/counts-all.png) | [![Only the stale first source reports two active jobs.](tutti/counts-first.png)](tutti/counts-first.png) | [![The current second source reports zero active jobs.](tutti/counts-second.png)](tutti/counts-second.png) |
| The latest update supplies the timestamp. | A six-minute-old report supplies the entire active count. | A fifteen-second-old report establishes zero here. |

A better reading is **Active · Partial · 0 reported by 1 of 2 sources**. Keep the old 2 beside its age and say **Waiting · No measurement**. This is a controlled test of valid numeric messages. The connector normally reports state changes. A job can continue running without sending a new transition.

## Explore the study

| For this task | Start here |
| --- | --- |
| Watch the findings | [60-second summary](../../videos/01-still-two/01-still-two.mp4) · [Nine films in 18 minutes](../../videos/index.html) · [Jump to a screenshot](../../videos/index.html#find) |
| Look through the evidence on GitHub | [Screenshot guide](screenshots/README.md) with observations, original sources and implications |
| Compare interfaces side by side | [Offline viewer](index.html) with 48 captures and 29 guided comparisons |
| See how a conclusion changes | [Interactive chart experiments](examples.html) on freshness, queue entry, lost spikes and simultaneous events |
| Check the shipped behavior | [Measured Tutti walkthrough](tutti.md) with repeatable Chromium and .NET fixtures |
| Choose a chart and its data | [Chart guide](charts.md) with units, denominators, gaps, time bounds and worked examples |
| Plan product changes | [Five changes and their acceptance checks](changes.md) with existing designs, data limits and counterexamples |
| Evaluate the recommendations | [Proposed owner study](evaluation.md) with neutral prompts, control cases and a scoring guide |
| Check the time on all three machines | [Measured job occupancy](run.md) with five-minute totals, polling limitations and the calculation |
| Compare submission and execution | [Replay four workflows](replay.html) at 13 recorded instants on a shared UTC clock |
| Repeat the distributed study | [Four importable workflows](workflows/README.md) with 68 jobs and a [review trail](workflows/README.md#how-the-reviews-changed-the-recommendations) |

Open the HTML files from a local checkout. They use local images, scripts and fonts. No account, service or live board is needed. External source links require a connection. GitHub’s file view shows the HTML source.

## The strongest references by task

These are design judgments about a three-computer Tutti installation. I favored a display when it exposed the facts needed for a decision, made its time and scope clear, offered a way to verify the reading and could transfer to Tutti without inventing data. A smaller screen, a missing measurement or an anonymous record can change the choice. No participants were tested.

| Operator decision | Strongest example | Why it works and where to stop |
| --- | --- | --- |
| Which machine should I inspect? | [JPL DSN Now](https://eyes.nasa.gov/apps/dsn-now/) · [desktop](screenshots/dsn-now.png) · [phone](screenshots/dsn-phone.png) | It preserves the station rows and repeats the selected dish in the inspector. At phone width the detail panel gets its own control. Reuse this orientation with three rows and exact slots. Avoid drawing a route until the executor is known. |
| Is a healthy-looking machine ready? | [Argo CD](https://cd.apps.argoproj.io/) · [filtered view](screenshots/argo-cd.png) | Both degraded applications in the capture also say Synced. Keep contact, local service health, acceptance and free slots distinct. The [narrow sidebar](screenshots/argo-phone.png) shows the cost of keeping every filter open. |
| Why did the job start late? | [Buildkite](https://buildkite.com/docs/pipelines/insights/waterfall) · [waterfall](screenshots/buildkite-waterfall.png) · [phase detail](screenshots/buildkite-detail.png) | The same time scale reveals overlap while the detail names phases. In Tutti, use Blocked and Queued only when their boundaries are observed. A separate dispatch segment needs another event. |
| What was true then? | [NASA Open MCT](https://ammos.nasa.gov/openmct/) · [plot](screenshots/open-mct-plot.png) · [table](screenshots/open-mct-table.png) | The generated signal kept its UTC bounds when I switched representations. Keep that context in Review. The desktop side panes crowded out the plot in the [phone experiment](screenshots/open-mct-phone.png). |
| Where is the fault? | [Yamcs Studio](https://docs.yamcs.org/yamcs-studio/display-runner/archive/) · [cursor](screenshots/yamcs-archive.png) | One cursor spans several tracks. Pair it with [F´ event rows](screenshots/fprime-events.png) so two changes at the same time remain individually inspectable. A selected instant alone is ambiguous. |
| Did this condition last? | [Grafana](https://grafana.com/docs/learning-paths/explore-distribution-and-status-over-time/read-states-over-time/) · [timeline](screenshots/grafana-timeline.png) · [samples](screenshots/grafana-samples.png) | A band shows a supported duration. Discrete cells show separate observations. Use dots when the sampling cadence is irregular. A gap between identical values is still a gap. |
| Did the same task fail again? | [Airflow](https://airflow.apache.org/docs/apache-airflow/3.1.5/ui.html) · [grid](screenshots/airflow-grid.png) · [graph](screenshots/airflow-graph.png) | A stable task row supports comparison across runs. A graph exposes the affected branch in one run. Restrict these views to authorized workflows with real keys and edges. The anonymous Factory sample supports neither join. |
| Was the whole fleet occupied? | [Dask](https://docs.dask.org/en/stable/dashboard.html) · [busy](screenshots/dask-busy.png) · [sparse](screenshots/dask-gaps.png) | Aligned intervals reveal simultaneous work. Use actual executor timing and show unknown coverage. This is a useful research-run view, but a board claimant alone cannot place a job on an execution lane. |

## What I would change first

1. **Label partial coverage.** Apply the right clock to each source and metric before combining values. Keep zero, missing, stale and error distinct in both the chart and its table. [Try the one-second boundary](examples.html#coverage).
2. **Complete the jump to a fault.** In the [replay fixture](tutti/review.png) the bottom of the failed row was 220 px below the visible tile edge at desktop widths. Reveal it, mark the shared instant and [surface the two events separately](examples.html#fault). Preserve the distinction between the run’s command status and a job’s activity.
3. **Split the waiting clock.** The [Live fixture](tutti/live.png) waited 405 seconds, including 285 blocked and 120 queued. Display both intervals and link a matching reason if reported. Leave a missing boundary unknown.
4. **Make every recent job inspectable.** In the [refresh test](tutti.md#what-changes-under-a-stationary-pointer) the readout switched from a failure to another job’s success under a stationary pointer. Hold the sample during inspection. Finish the keyboard-to-table path already explored in [design 057](../../design-iterations/057-factory.md). At 360 px the [ten-column trial](tutti/factory-reflow.png) more than doubled the smallest mark dimension, at the cost of 234 px of height. Give the list equal prominence.
5. **Keep capacity local to the selected source.** In a [two-reporter test](tutti.md#did-a-failure-disappear-when-a-source-expired), an expired report made a failure disappear because the view switched ledgers. Make switching explicit. Print configured, accepting and known-free slots separately. The source exposes total slots while a peer can expose free slots. An online computer can be paused. A free peer can still be ineligible for the job.

These priorities reflect the risk of a wrong decision and the strength of the reproduction. Frequency in real use is unknown. No production behavior or collection policy changed in this study.

## How to read the evidence

- **35 external captures** include 13 browser captures of public interfaces and live demos, 3 from the stock NASA Open MCT example and 19 captures of publisher figures. The guide distinguishes these sources. A publisher illustration supports a visual observation, with no claim that the interaction was tested.
- **13 Tutti captures** include 11 from disposable test boards, 1 existing HTML design and 1 temporary CSS layout trial. The separate chart guide contains four additional illustrations made from synthetic data. The 48-image viewer covers only the comparison captures.
- **All 68 jobs succeeded.** The four workflows ran for [77 minutes 49.684 seconds](run.md), including 65 minutes 26.099 seconds with all three machines working together. Worker suggestions are leads. The findings above use linked sources and reproducible observations. Raw outputs, worker names, board records and operational logs stay outside the repository.
