# How much research ran in parallel?

23 December 2026 · [Study](README.md) · [Workflow files](workflows/README.md) · [Occupancy method and worked example](workflows/README.md#measure-how-long-the-workers-were-occupied)

**All three machines accumulated more than an hour of simultaneous research.** The first job started at 08:13:55.929 UTC. By 09:14:09 UTC the machines had accumulated 3,602.434 seconds together. The study continued through the remaining reviews. The fixed one-hour comparison below keeps the brief handoffs visible.

## First full hour aligned to the minute

From **08:14 to 09:14 UTC**, 62 distinct jobs occupied a slot at some point. Five were already running at the start. By the end 57 had completed and five were still in progress. Jobs waiting for a slot or a dependency contribute no execution time.

| Measure | Recorded in the hour | Share |
| --- | ---: | ---: |
| All three machines had at least one study job | 3,589.499 seconds | 99.71% |
| All five slots had study jobs simultaneously | 3,565.906 seconds | 99.05% |
| Occupied time across five configured slots | 17,965.906 slot-seconds | 99.81% |

The difference between the first two rows matters. A two-slot machine can continue research during a handoff in one of its slots. The third row counts each occupied slot separately, against 18,000 possible slot-seconds. It amounts to 4.99 hours of scheduled work in one hour of elapsed time.

| Anonymous machine | Configured slots | Jobs overlapping the hour | Seconds with any research | Occupied slot-seconds |
| --- | ---: | ---: | ---: | ---: |
| A | 2 | 21 | 3,600.000 | 7,183.996 |
| B | 1 | 15 | 3,589.499 | 3,589.499 |
| C | 2 | 26 | 3,600.000 | 7,192.411 |

## Where the handoffs occurred

[![Two aligned bar charts compare gap seconds and unused slot-seconds over twelve five-minute intervals. Both measures peak in the interval starting at 08:34 UTC. The exact data appear below.](figures/hour.png)](figures/hour.png)

The first column of bars measures time with fewer than three machines running study jobs. The second totals unoccupied slot time. Each scale begins at zero and has its own unit. Showing the **gaps** makes differences visible that would be hard to see in twelve nearly full utilization bars. The largest gap total came in the five minutes starting at 08:34. The machines still worked together for 297.012 of those 300 seconds.

<details>
<summary>Exact values for the figure</summary>

Each row covers the next five minutes. The denominators are 300 seconds and 1,500 slot-seconds.

| Start UTC | Seconds with fewer than three busy machines | Slot-seconds without research |
| --- | ---: | ---: |
| 08:14 | 0.061 | 1.119 |
| 08:19 | 0.503 | 1.640 |
| 08:24 | 0.647 | 4.403 |
| 08:29 | 0.390 | 2.274 |
| 08:34 | 2.988 | 5.930 |
| 08:39 | 1.065 | 1.988 |
| 08:44 | 0.061 | 1.812 |
| 08:49 | 0.852 | 2.079 |
| 08:54 | 0.119 | 1.668 |
| 08:59 | 1.256 | 3.348 |
| 09:04 | 1.468 | 4.424 |
| 09:09 | 1.091 | 3.409 |
| **Total** | **10.501** | **34.094** |

</details>

## What a polling dashboard would have missed

All **355 checks** about ten seconds apart in the hour found study work on all three machines. Of those, 351 found all five slots occupied. Polling alone would have suggested uninterrupted three-machine coverage. In six checks at least one peer lacked an online, accepting indication while job records still showed work there. The calls were separate reads. The measurements cannot identify the reason or prove a service interruption.

This illustrates two [chart decisions](charts.md). Keep samples distinct from sustained states. Keep current ability to accept work separate from work already underway. A contact warning should never turn running jobs into assumed failures.

## How the numbers were checked

- Use the scheduler’s recorded execution start, finish and assigned worker for each distinct job in the four workflows. Map worker identities to A, B and C outside the repository. Restrict the calculation to these jobs, assuming one occupied slot per execution and five configured slots throughout.
- Clip intervals to the selected window. Release slots before assigning new work at a shared boundary. The [calculator](../../../tools/research/occupancy.mjs) counts the time on each machine with one or more active jobs, the intersection across machines and total slot time.
- Independently mark each occupied millisecond on a separate timeline per machine, combine overlapping intervals and count the common positions. Cross-check the occupied slot total by adding clipped durations. Both methods agreed at millisecond resolution. The [offline tests](../../../tests/research-occupancy.test.mjs) check the synthetic example and reconcile the published five-minute values.
- Treat timestamps as comparable across the scheduler. Millisecond arithmetic describes the precision of these records. It cannot establish clock synchronization or CPU use. Occupancy includes network waits, processing, synthesis and review. The chart exposes only aggregate timing. Worker names, raw responses and execution records stay private.
