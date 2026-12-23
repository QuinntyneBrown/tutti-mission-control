# Repeat the interface study

[Issue 060](../../../issues/060-mission-control-research.md) · [Tutti workflow file guide](https://github.com/QuinntyneBrown/tutti/blob/main/docs/workflows/README.md)

Use a public web connection and an agent that supports research. Each file is a self-contained Tutti workflow. Start with one file to review the cost and quality of results. Running a file consumes agent capacity. Opening it only creates a draft.

| File | Independent investigations | Cross-checks | Final review |
| --- | ---: | ---: | ---: |
| [Compare operational interfaces](01-interfaces.workflow.json) | 12 | 4 | 1 |
| [Choose charts](02-charts.workflow.json) | 15 | 5 | 1 |
| [Test operator decisions](03-decisions.workflow.json) | 15 | 5 | 1 |
| [Evaluate proposed changes](04-validation.workflow.json) | 6 | 2 | 1 |
| **All four files** | **48** | **16** | **4** |

The third workflow includes a description of [the measured Tutti behavior](../tutti.md) and its data limits. Its first fifteen cards turn these into design questions, including what a free slot proves, how to inspect anonymous rows as they refresh and why a fault can disappear in a group of simultaneous events. Refresh the scenario if the data model changes.

The fourth workflow designs evaluation tasks. It reuses the two-source count experiment, mobile layout measurements and replay boundary cases. The six initial jobs work independently. Two reviewers check the protocols and calculations, then a final job reconciles their recommendations. These are proposals for later testing. The jobs cannot supply user observations.

## Run and inspect

1. In Tutti, select **Jobs → Workflows → Upload workflow**. Choose a JSON file above. Review the prompts and graph. There is no repository checkout, branch publishing, automatic task generation or recurring loop.
2. Select **Run workflow**. Let the factory assign ready cards to available slots. A blocked review waits for evidence from its predecessors. Monitor the queue and available workers. Worker speed, web access and other jobs determine elapsed time.
3. Open the results of a few independent cards before running more. Verify that the cited primary pages exist and support the observation. A successful job can still report unavailable evidence. Read the first few paragraphs of each result as the handoff to the next card.
4. Open each review and its sources. Discard unverified links and treat competing proposals as alternatives. A short handoff can lose qualifiers, so revisit the full result before attributing a feature.
5. For a longer study, start another **different** batch while enough independent work remains to fill available slots. Stop adding batches once the target coverage is met. Let queued jobs and final reviews finish. Compare worker occupancy using the union of execution intervals on each machine, separately from total slot time. Do not infer research time from queue depth.

## Keep the work bounded

For a timed study, note the UTC start of actual execution. Check how many workers are accepting jobs and how many slots each provides. The ready queue must cover handoffs while reviews become eligible. A queue full of blocked reviews cannot use idle machines. Estimate remaining work from observed durations and the dependencies still outstanding. Reassess as results arrive. A fixed number of cards never guarantees an hour on different hardware.

For the 23 December run, all four definitions were submitted once, in the order above. The first two overlap so that independent chart investigations can fill available slots. The later two incorporate results from separate browser experiments. Use the same sequence if repeating this research, and revise the embedded measurements when the application changes.

Treat a completed card as a lead until its links and claims have been checked. Inspect live references in a separate browser. Do not send private dashboards or local results to publishers. Close the study after the final reviews finish and record any gaps in coverage.

## Measure how long the workers were occupied

See the [23 December execution report](../run.md) for a real example across three machines.

Use recorded job execution intervals. A worker with two simultaneous jobs contributes one second of **machine coverage** and two **slot-seconds** each second. A polling sample that misses a handoff can conceal idle time. An availability check that fails during execution does not establish that the job stopped. Keep those checks separate.

The [offline calculator](../../../../tools/research/occupancy.mjs) takes fixed configured slot counts and one entry per execution, assuming one slot each. Each triple gives a zero-based machine index, start and finish in integer milliseconds relative to the window start. Include overlapping jobs even if they start before the window. Map machines to positions locally and keep all actual records outside Git. Run this synthetic example from the project root.

```sh
node tools/research/occupancy.mjs <<'JSON'
{
  "windowMs": 100000,
  "slots": [2, 1, 2],
  "jobs": [
    [0, -10000, 60000], [0, 15000, 105000],
    [1, 0, 40000], [1, 43000, 100000],
    [2, 10000, 70000], [2, 70000, 90000]
  ]
}
JSON
```

| In this 100-second example | Seconds with work | Slot-seconds |
| --- | ---: | ---: |
| First machine, two overlapping jobs | 100 | 145 |
| Second machine, a three-second handoff | 97 | 97 |
| Third machine, an immediate handoff | 80 | 80 |

**All three work together for 77 seconds.** They overlap from 10 to 40 seconds and again from 43 to 90. The third machine uses only one of its two slots, so the jobs never fill all five at once. The jobs occupy 322 of 500 possible slot-seconds, or 64.4%. Taking the shortest machine duration would give 80 seconds and miss the gap. Summing worker time would count overlaps more than once.

Try setting the third machine’s capacity to 1. The same jobs fill all four slots for **42 seconds**, from 15 to 40 and 43 to 60. Three-machine coverage stays at 77 seconds.

The calculator clips to the window and uses [start-inclusive, end-exclusive intervals](https://www.postgresql.org/docs/current/rangetypes.html). At each boundary, it counts elapsed time once per busy machine and once per occupied slot. It tracks time with work on every machine (`allActiveMs`) and time with every slot occupied (`allSlotsMs`). All time outputs use milliseconds. The tool rejects incomplete or reversed intervals and concurrency above the configured limit.

For actual measurements confirm distinct executions, executor identity, a common clock and complete end times. Reconcile retries first. Split the measurement if configured capacity changes. If a gap in the evidence remains, report the limitation. The result describes scheduler time including research, network waits and review. It cannot establish CPU utilization. Compare [Slurm’s distinction between elapsed and allocated time](https://slurm.schedmd.com/sacct.html) and the [Dask task stream](https://docs.dask.org/en/stable/dashboard.html). The [calculator tests](../../../../tests/research-occupancy.test.mjs) include both boundaries, missing lanes and overlapping work.

## Evidence checklist

- Name the decision an operator must make, the signal they read and what they can do next. Record the limitation that would reverse a recommendation.
- Use a clean browser profile. Capture the actual public interface or an official published figure. Label sample data, the version when known and the source page. Check the rendered image for overlays, clipping and private content. Record observations separately from documented behavior.
- Compare directly with the Angular implementation, [Factory design review](../../../design-iterations/057-factory.md) and [requirements](../../../specs/L2.md). Separate mock-only interactions from shipped behavior.
- Keep live job reports, identifiers, machine information and logs outside source control. Publish only the public references, the interpretation, synthetic examples and aggregate measurements.

The offline [acceptance test](../../../../tests/mission-control-research.test.mjs) checks the file structure, job bounds, dependencies and single final review. The Tutti workflow import validates the full format. The files use the version 1 envelope.

## How the reviews changed the recommendations

Each row identifies the input cards and their reviewer in one of the workflow files above. The following decisions reflect the linked sources and local checks. Agreement between agents can reflect a shared prompt or the same source. It cannot supply independent evidence of user behavior.

### Interfaces · final review 17

Pick the reference that answers the operator’s question. A flight display is useful for time and selection. A build console is more informative about waiting.

| Input cards → review | Decision after checking |
| --- | --- |
| 1, 2, 11 → 13 | Keep [Yamcs command history](https://docs.yamcs.org/yamcs-studio/display-runner/command-history/) for the distinction between sending and acknowledging. Use [Open MCT](../screenshots/open-mct-table.png) for shared time bounds. Neither supplies missing Tutti receipt data. |
| 3, 4, 8 → 14 | Use the [Buildkite waterfall](../screenshots/buildkite-waterfall.png) for elapsed phases and the [Airflow graph](../screenshots/airflow-graph.png) for explicit edges. An edge alone cannot measure waiting. |
| 5, 7, 12 → 15 | Keep three machine rows. Omit a proposed one-minute CPU label because [the peer record](../../../../backend/MissionControl.Api/FactoryPeer.cs) has no sampling period. |
| 6, 9, 10 → 16 | Keep an update marker separate from confirmed impact. The [incident check](../charts.md#5-separate-the-incident-from-the-update) found different start and end offsets. |

### Charts · final review 21

Prefer a small number of aligned positions, direct values and links to records. The review suggested new across-board aggregates. Tutti already has a specific privacy boundary for [Factory](../../../../backend/MissionControl.Api/FactorySnapshot.cs). Keep it separate from board history.

| Input cards → review | Decision after checking |
| --- | --- |
| 1, 2, 8 → 16 | A connected state and a sampled count make different claims. Preserve gaps even in [compressed data](../examples.html#peak). |
| 3, 4, 5 → 17 | Keep capacity and outcome denominators visible. A [recent sample](../tutti/factory.png) and the finished ledger can each have a different correct failure count. |
| 6, 7, 9 → 18 | Separate open ages, completed waits and missing endpoints. Timing to first start can include [blocked time](../examples.html#wait). |
| 10, 11, 12 → 19 | Link every historical panel to one instant. The [existing archive](../../../../backend/MissionControl.Api/Archive.cs) supports observation time. A receipt-time cutoff requires additional data. |
| 13, 14, 15 → 20 | Check focus and selection separately. Replace proposed palette estimates with [measurements in both themes](../tutti.md#which-marks-remain-visible) and keep a non-color cue. |

### Operator decisions · final review 21

The review put queue diagnosis first. The study starts with coverage because the [two-source test](../tutti.md#live--a-fresh-reading-can-hide-a-stale-contributor) reproduced a wrong impression of current data even before job diagnosis began. Real task frequency could change this ordering.

| Input cards → review | Decision after checking |
| --- | --- |
| 1, 2, 3 → 16 | A free slot does not establish eligibility. [TeamCity engineers](https://blog.jetbrains.com/teamcity/2022/05/solving-the-build-queue-bottleneck-problem/) found scheduling checks could delay work even with idle agents. The cause in Tutti remains unknown. |
| 4, 5, 6 → 17 | Keep failures accessible after later success, as in [AWS events](../screenshots/aws-events.png). Keep the selected scope and playhead cutoff. Avoid quietly searching other runs or exposing future results. |
| 7, 8, 9 → 18 | Hold an inspected [sample](../tutti.md#what-changes-under-a-stationary-pointer). Test [six columns](../tutti.md#could-larger-targets-fit) before adopting them. Six square columns with the height cap removed took 886 px at phone width. |
| 10, 11, 12 → 19 | Keep a lost report separate from a failed job. The API [expired the check-in at 61 seconds](../tutti.md#did-a-failure-disappear-when-a-source-expired). The proposed 60-second expiry was one second early in this test. |
| 13, 14, 15 → 20 | Compare matched cohorts and clearly label elapsed and occupied time. [Purdue’s cluster dashboard, pp. 6–7](https://www.openondemand.org/sites/default/files/documents/3731599.3767434.pdf#page=6) connects both a grid and sortable list to node details. Start with rows for three machines. |

### Validation · final review 9

The final review recommended checking privacy first and testing delay diagnosis separately from arithmetic. The [evaluation plan](../evaluation.md) adopts both. It keeps the two-source board and its 120-second cutoff. The reviewer’s alternative with three Factory machines and a 60-second cutoff changes the data source and the clock. That would make it harder to compare the result with the observed board.

| Input cards → review | Decision after checking |
| --- | --- |
| 1, 2, 3 → 7 | Ask for the job tied to an alert. Several jobs could be reasonable answers to “What would you investigate first?” In the [owner study](../evaluation.md), record the count before giving an ordinal hint. |
| 4, 5, 6 → 8 | Vary which attempt a scheduler reason belongs to. Even a matching report at one instant cannot establish a saving. In the [run report](../run.md), count distinct busy machines separately from busy slots and restrict both to the study. |
