# How much research ran in parallel?

23 December 2026 · [Study](README.md) · [Workflow files](workflows/README.md) · [Occupancy method and worked example](workflows/README.md#measure-how-long-the-workers-were-occupied)

**All 68 jobs succeeded.** The first job started at 08:13:55.929 UTC and the last finished at 09:31:45.613 UTC, **77m 49.684s** later. All three machines worked simultaneously for a cumulative **65m 26.099s**. All five slots were occupied together for **63m 39.709s**. Those totals exclude handoff gaps.

## Full run

[Replay the four workflows](replay.html) from the local checkout. Each row starts at submission. The striped part ends when the first job starts. The solid part covers the span from the first start to the selected instant or completion, including any gaps. Step through the 13 recorded instants and check the printed times for intervals too short to see.

| Workflow | Jobs | Submitted UTC | First start UTC | Last finish UTC | Until first start | Slot-seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Interfaces | 17 | 08:13:51.790 | 08:13:55.929 | 08:39:23.204 | 4.139s | 4,934.299 |
| Charts | 21 | 08:16:26.933 | 08:26:08.419 | 08:59:52.126 | 9m 41.486s | 6,738.246 |
| Operator decisions | 21 | 08:31:46.126 | 08:47:30.299 | 09:23:45.479 | 15m 44.173s | 6,581.748 |
| Validation | 9 | 08:51:34.372 | 09:12:01.078 | 09:31:45.613 | 20m 26.706s | 2,645.143 |

**The fourth workflow took 20m 26.706s to start.** At the hour mark two workflows had finished and two were in progress. Step back twice in the replay. At 08:59:52.126 the fourth had been submitted and none of its jobs had begun. High occupancy and a long time to first start can coexist. Elapsed time alone cannot tell us why this batch waited or how much time another slot would have saved.

| Anonymous machine | Jobs completed | Time with at least one study job | Slot-seconds |
| --- | ---: | ---: | ---: |
| A | 22 | 71m 22.622s | 8,121.366 |
| B | 16 | 65m 27.682s | 3,927.682 |
| C | 30 | 77m 49.365s | 8,850.388 |

Both tables account for the same **20,899.436 slot-seconds** across 48 investigations, 16 cross-checks and four final reviews. Each job returned a report with links. The [review decisions](workflows/README.md#how-the-reviews-changed-the-recommendations) explain which suggestions survived inspection. A job can succeed even if a cited page was unavailable.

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

- Match the four submitted definitions to the saved cards, prompts and dependencies. Check each job against its terminal report and verify the final workflow status. All 68 had distinct job identifiers, a successful exit and no retries.
- Use the scheduler’s recorded execution start, finish and assigned worker for each distinct job in the four workflows. Map worker identities to A, B and C outside the repository. Restrict the calculation to these jobs, assuming one occupied slot per execution and five configured slots throughout.
- Clip intervals to the selected window. Release slots before assigning new work at a shared boundary. The [calculator](../../../tools/research/occupancy.mjs) counts the time on each machine with one or more active jobs, the intersection across machines and total slot time.
- Independently mark each occupied millisecond on a separate timeline per machine, combine overlapping intervals and count the common positions. Cross-check the occupied slot total by adding clipped durations. Both methods agreed at millisecond resolution. The [offline tests](../../../tests/research-occupancy.test.mjs) check the synthetic example and reconcile the published five-minute values.
- Treat timestamps as comparable across the scheduler. Millisecond arithmetic describes the precision of these records. It cannot establish clock synchronization or CPU use. Occupancy includes network waits, processing, synthesis and review. The chart exposes only aggregate timing. Worker names, raw responses and execution records stay private.
