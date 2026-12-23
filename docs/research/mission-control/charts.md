# Charts for a three-computer factory

[Try the four examples](examples.html) · [Compare 48 screenshots](index.html) · [Read the Tutti measurements](tutti.md) · [View the original sources](screenshots/README.md)

**Give each mark one meaning.** A job, an observation, an elapsed interval and an aggregate need different charts. Mixing them can make a gap look like downtime or a quiet computer look available. The figures here are synthetic teaching examples. The [Tutti captures](tutti.md) show the running application.

| Owner question | First choice | Unit and scope | What to inspect |
| --- | --- | --- | --- |
| Can work start? | Three stable rows with slot counts and aligned CPU bars | Slots per computer, CPU from 0–100%, one reporting source | Report age, acceptance, reachability, eligibility if known |
| Is the queue growing? | Paired steps for state changes or separate dots for independent samples | Jobs at UTC instants on one board | Active, queued, blocked, missing coverage and contributing sources |
| What changed recently? | Ordered grid linked to a table | One entry per job, up to 100, from one Factory snapshot | Creation order, kind, state, times and exact filter count |
| What fraction finished successfully? | Counts and labelled proportions | Succeeded / all finished in one ledger | Failed and cancelled counts beside the denominator |
| Why did the run start late? | Horizontal phases with explicit boundaries | Observed seconds per job, within an authorized run | Blocked, queued, running, matching reason and missing boundaries |
| Which work overlapped? | Aligned interval lanes | Execution intervals, same UTC scale | Executor, attempt, concurrent work and gaps when available |
| Is a slow job unusual? | Sorted dots or values first, then fixed-bin histograms for enough comparable observations | Seconds, by kind and selected interval | Number measured, open waits, missing starts and tail |
| What happened at the fault? | Event markers, one shared cursor and a synchronized list | Observed UTC plus delivery sequence | Every event at that instant and its individual outcome |

## 1. Show coverage before summing

[![The carried sum is two. One source is stale and the only current report is zero. The sampled points sit on a shared UTC axis.](figures/coverage.png)](examples.html#coverage)

[Move the playhead](examples.html#coverage) from **120 s** to **121 s**. One second changes the evidence without starting or stopping a single job. At 120 seconds the first source’s 2 and the second source’s 1 both qualify. At 121 seconds only the 1 qualifies. Keep the stale value visible with its age, and show that coverage has dropped to one of two expected reporters.

At **360 s**, the last known sum is 2. The only fresh report is 0. The total now is unknown. The [measured product case](tutti.md#live--a-fresh-reading-can-hide-a-stale-contributor) illustrates why one global Current label is unsafe. These examples treat 120 seconds as current, following [L2-012 AC4](../../specs/L2.md). The 120-second rule belongs to these readings. [Factory and peer data](../../../backend/MissionControl.Api/MachineAccess.cs) use a separate check-in cutoff of 60 seconds.

- **Independent samples.** Plot each actual time. For a regularly scheduled reading, a missing slot can be drawn as an empty cell. If the cadence is unknown, use dots. A line between equal samples implies a continuity the source may never have reported.
- **State transitions.** Draw a step or band only where a state is defined to hold until a transition. A quiet job can still be running. Mark loss of evidence separately from job completion. For counts reconstructed from job states, use the latest applicable state once per tracked job, include Blocked and Queued in Waiting and never add a direct count a second time.
- **Time and source.** Record the freshness of each metric before joining it with others. Keep observed time, receipt time and last successful screen refresh distinct. In Review use the playhead as the freshness clock. A late observation belongs at its observed instant. For equal instants, use delivery sequence.
- **Missing data.** Keep Missing, Stale, Error and a measured 0 distinct. Do not draw over a known gap. Show Retry on a failed query and keep the selected interval. A last sample before the window can supply a dated baseline. It cannot substantiate the entire next window.

[Grafana’s state timeline and status history](https://grafana.com/docs/learning-paths/explore-distribution-and-status-over-time/read-states-over-time/) illustrate the difference between a lasting state and a separate report. [CloudWatch’s discussion of missing data](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html) explains why the expected reporting pattern matters. Its alarm policies are not Tutti thresholds.

### Capacity is a separate question

| Synthetic machine | Acceptance | Configured slots | Free according to the feed | CPU | Safe interpretation |
| --- | --- | ---: | ---: | ---: | --- |
| Reporting source | Yes | 2 | Unknown | 13% | Free count is absent |
| First peer | Yes | 1 | 1 | 72% | One opening is reported |
| Second peer | Paused | 2 | 2 | 0% | Exclude from accepting capacity |

The fixture has **five configured slots, three on accepting machines and one reported free on the accepting peer**. Total free capacity is unknown. Do not subtract the two ledger jobs from the reporting computer’s slots. They might be executing elsewhere. Do not convert 13% CPU into a fraction of a slot. The [local snapshot](../../../backend/MissionControl.Api/FactorySnapshot.cs) and [peer record](../../../backend/MissionControl.Api/FactoryPeer.cs) have different fields. A check-in time is available, but each CPU measurement has no independent sample time here.

[Ray’s resource model](https://docs.ray.io/en/latest/ray-core/scheduling/resources.html) distinguishes scheduler allocation from physical utilization. [Slurm’s pending reasons](https://slurm.schedmd.com/job_reason_codes.html) distinguish dependencies, priority and resource availability, and document the limits of a single reported reason. In Tutti, say **1 reported free** until eligibility for this particular job is known. Paused, suspect, unavailable or expired capacity cannot support an availability claim.

## 2. Split waiting time at the observed boundary

[![A 405-second interval has 285 seconds of blocked time followed by 120 seconds of queued time before execution.](figures/wait.png)](examples.html#wait)

[Hide the queue entry](examples.html#wait). The first Blocked report and the Running report still support **405 s since the block was observed**. The split is now unknown. Assigning all 405 seconds to either phase would invent a boundary.

For the measured sequence, subtract the Blocked timestamp from the Queued timestamp, then the Queued timestamp from Running. These are elapsed times between observations. A retry or return to Blocked starts another segment. Keep completed segments separate from the age of a pending job. If the transition chain is incomplete, label the unknown portions. A cancelled wait has no execution start.

[Buildkite’s waterfall](https://buildkite.com/docs/pipelines/insights/waterfall) earns its place here because a reader can inspect individual phases and their labels. A dispatch duration needs an assignment event. A [dependency diagram](screenshots/airflow-graph.png) needs edges. A [worker timeline](screenshots/dask-busy.png) needs actual worker attribution. [Replay the research workflows](replay.html) to see why the time between submission and the first job needs its own label. Current anonymous Factory rows can only support a created-to-start span when both endpoints exist. The [board report](../../../backend/MissionControl.Connector/Worker.cs) may carry a reason or execution name, but it does not provide a complete attempt history.

### Watch the denominator

- **One run.** Jobs take 60 s and 90 s and overlap for 45 s. Occupied slot time is 150 slot-seconds. The union of intervals is 105 s. With two available slots throughout that interval, observed occupancy is 150 / 210 = **71.4%**. This says nothing about CPU use. A previous separate 20-second attempt adds 20 slot-seconds but can change wall time by anywhere from zero to 20 seconds if it fits within or extends the occupied interval. A gap changes first-start to last-finish time separately.
- **One ledger.** The [Factory fixture](tutti/factory.png) has 112 successes, 9 failures, 3 cancellations and 4 unfinished jobs. There are 124 finished and 128 total. Success among finished is **112/124 = 90.3%**. Success among all submissions is **112/128 = 87.5%**. Print the fraction beside the term. When the denominator is zero, use **No finished jobs**.
- **One sample.** Five failed rows among the latest 100 created entries do not contradict nine failures among 124 finished jobs. The recent sample includes ongoing work. Select the latest hundred first, then filter. Keep the original mark positions for context. Sorting by creation makes this an ordered history, never a uniform time axis.
- **One board.** A board’s tracked jobs and a source’s factory ledger have different membership. Multiple reporters can describe the same replicated ledger. Pick one reporter, label it and avoid summing their snapshots. [Deadline Cloud’s separate queue and fleet views](https://docs.aws.amazon.com/deadline-cloud/latest/userguide/view-queue-and-fleet.html) offer a useful precedent for distinct work and resource scopes.

## 3. Preserve spikes when zooming out

[![Counts 4, 9, 2, 5 are summarized by a vertical 2 to 9 range with a dot at last value 5.](figures/peak.png)](examples.html#peak)

[Reverse the middle readings](examples.html#peak). Both sequences have mean 5, last 5, minimum 2 and maximum 9. The direction of the middle change reverses. A range and a last dot preserve the extrema without asserting their order. Expanding the bucket should open its actual observations.

The [archive](../../../backend/MissionControl.Api/Archive.cs) already returns the last numeric observation plus minimum and maximum when buckets are requested. [Its test](../../../tests/archive.test.mjs) checks these four values and also exercises pagination. The default [Review reader](../../../frontend/src/app/dashboard/review.ts) requests pages of rows. The range plot is a proposed use of the aggregate response.

- Downsample once per source, job and metric. Do not add per-source maxima that might occur at different instants. Work from aligned raw observations when the board peak matters.
- Bound the requested bucket count to the visible plotting area and API limit. Preserve state events, delivery sequence, boundary samples and the last earlier baseline. On a scope or direction change, ignore old responses.
- A bucket’s minimum, maximum and last sample cannot prove uninterrupted coverage. Obtain coverage metadata or inspect the underlying readings before filling a gap. Avoid connecting extrema into a plausible-looking path.

## 4. Put the outlier beside the sample size

For seven submissions, suppose five measured queue waits are **2, 3, 4, 7 and 120 s**, one is still waiting and one lacks a start. The median is 4 s. The mean is 27.2 s. One job accounts for 120 of 136 measured seconds. A sorted list or dot plot with all five labels answers the first question immediately. Print **5 measured · 1 pending · 1 unknown** and show the pending age separately.

Use a distribution only when the number of comparable observations makes individual marks hard to inspect. Keep the same seconds, bin edges, job kind, scope, time window and inclusion rule across comparisons. State whether a period is indexed by submission or start. A submission cohort can contain unresolved waits. A start cohort excludes jobs that have yet to start. Never average machine percentiles. [Prometheus explains the aggregation problem](https://prometheus.io/docs/practices/histograms/). [Google SRE on monitoring](https://sre.google/sre-book/monitoring-distributed-systems/) explains why a mean can hide a bad tail.

Check the mix before blaming a machine. With tests at 2 s and reviews at 20 s, a batch of nine tests and one review averages 3.8 s. Reversing those counts yields 18.2 s. Neither kind slowed down. [Honeycomb’s selection versus baseline](https://docs.honeycomb.io/investigate/analyze/identify-outliers) suggests a useful comparison. In Tutti start with **same kind, same scope, same inclusion rule** and label differences as observations.

## 5. Separate the incident from the update

In [GitHub’s December 7 incident report](https://www.githubstatus.com/incidents/53t083fsgv4t), the later account places impact at 19:11–19:59 UTC. The first investigation update and the resolution were posted at 19:29 and 20:09. A band drawn from the posts would start 18 minutes late and end 10 minutes late. A short queue could also hide work which had never entered it.

For Tutti, place announcements at their own times. A reconstructed past interval may include evidence received later. Showing only what was known at an earlier time requires a separate receipt-time cutoff. [OpenTelemetry’s time fields](https://opentelemetry.io/docs/specs/otel/logs/data-model/) illustrate that an event and its observation need not coincide. Tutti adds its own service receipt time. The current [observation store](../../../backend/MissionControl.Api/Observations.cs) records receipt, but the archive response does not expose it in each row. Label the current view **Reconstructed by observation time**.

## 6. Reveal a fault even when the count stays flat

[![A level line at two active jobs meets a cursor at 10:00:55. B failed and C started at that instant. The B event is selected.](figures/fault.png)](examples.html#fault)

[Step between the instants](examples.html#fault). These four state changes come from the [replay exercise](tutti.md#review--finish-the-jump-to-the-fault), shifted together to a shorter clock. Read the count after applying all changes at the same observation time. The table below also includes the final instant so it can serve as an answer key.

| UTC | Sequence and change | Active after the instant | Waiting |
| --- | --- | --- | --- |
| 10:00:00 | 9 · D started | 2 · B and D | 1 · C |
| 10:00:55 | 10 · B failed, 11 · C started | 2 · C and D | 0 |
| 10:01:45 | 12 · E queued | 2 · C and D | 1 · E |

**A change of zero in Active hides two job changes.** Drawing a dip between sequences 10 and 11 would suggest a measurable duration between them. Delivery order distinguishes the reports. It cannot establish that the failure caused the start. Keep both records and the failure marker even when numeric points are aggregated.

The example uses one cursor like the [Yamcs archive](screenshots/yamcs-archive.png) and a separate event selection inspired by [F´](screenshots/fprime-events.png). **Jump to fault** selects B. Choosing C changes only the selected record. Previous and Next move to different instants. Try Enter on each button and check that the active jobs, event count and command status agree with the table. This is a research figure with one fault, independent of the product.

The [Step Functions figure](screenshots/aws-events.png) adds another distinction. Two different events share a displayed millisecond on attempt 2. That attempt fails, and attempt 3 later succeeds. The [AWS execution guide](https://docs.aws.amazon.com/step-functions/latest/dg/concepts-view-execution-details.html) describes how the error links to the affected step in multiple views. Use that linked selection in Tutti and retain historical faults after recovery. A displayed timestamp can be rounded. Verify ties from the source records before grouping them.

## Reading and access rules

Use aligned scales and exact text for comparisons. [Heer and Bostock’s position and length experiments, pp. 3–4](https://idl.cs.washington.edu/files/2010-MTurk-CHI.pdf#page=3) support common-scale position judgments. They do not establish Tutti user performance. [The UK Analysis Function guide](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/) recommends bars when similar shares are hard to distinguish. Keep a familiar ring for a rough overview only if the adjacent counts remain easy to read.

Use an alternative to color for every state, a text summary, exact row access, keyboard and touch paths, and a typed alternative to dragging. Keep zoom, scope and selection when switching representations. Prefer one polite summary for a deliberate jump or grouped change over repeated announcements of background samples. See [W3C guidance on complex images](https://www.w3.org/WAI/tutorials/images/complex/) and [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Test the [interactive examples](examples.html) with `node --test tests/research-charts.test.mjs` after installing the repository prerequisites.
