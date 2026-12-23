# What to change and how to test it

[Study](README.md) · [Measured cases](tutti.md) · [Chart examples](charts.md) · [Product criteria](../../specs/L2.md) · [Monitoring design](../../detailed-designs/telemetry/monitor-jobs/README.md)

Start with decisions an owner could get wrong. The first three cases can change whether the owner trusts a count, finds a failure or buys more capacity. The fourth affects access to the evidence itself. Bring it forward if keyboard or touch users cannot complete an essential task. These are proposals for the [monitoring journey](../../journeys.md). The research did not change the requirements, data collection or product.

## 1. Name the contributors to a count

**Live and Review** · L2-009 AC4–5, L2-010 AC3, L2-012 AC3–5, L2-018 AC1–2

In the [count calculation](../../../frontend/src/app/dashboard/dashboard.ts), keep the latest applicable observation and its time for each source and metric. Make the [tile](../../../frontend/src/app/dashboard/dashboard.html), plot and table use the same result. Start with the [two-source reproduction](../../../tools/research/check-freshness.mjs).

| Input at the playhead | Owner should see |
| --- | --- |
| Two expected reporters. One says 2 six minutes ago, the other says 0 fifteen seconds ago. | **Active · Partial · 0 reported by 1 of 2**. Details retain the old 2 and its timestamp. |
| Same readings, expected reporters unknown | **Active · 1 current report · 0 active**. Omit a fleet denominator and show the stale source separately. |
| No Waiting readings or state history | **Waiting · No measurement** and a gap. An explicit current zero must still plot at zero. |
| An older reading arrives after the latest 0 | Insert it in time order. The headline stays at 0 for that source. Repeat the [120 to 121 second crossing](examples.html#coverage) in both directions. |
| The connector sends state changes only | Count each tracked job once. Keep its last reported state through silence and show contact separately. A missing heartbeat cannot finish a job. |

A declared set of expected reporters and a policy for overlapping count and state feeds need explicit agreement. Until then, identify which data the total uses. Keep independent readings separate when coverage or membership overlaps.

## 2. Land on the failure

**Review** · L2-011 AC3–4, AC8–9, L2-013 AC1, AC3–6, L2-019 AC5–7

Keep the [playhead](../../../frontend/src/app/dashboard/review.ts) at an observation time. Keep the individual selection by board delivery sequence within the active scope. Use the [two-event figure](examples.html#fault) to test the difference.

1. Jump to the failure. Reveal the entire B row inside its scroll area, keep the axis visible and announce the destination and event count. Focus stays on the jump button. Check both sides of 992 px, a maximized tile and a phone.
2. Choose C at the same time. The cursor and counts stay fixed. Toggle Table and inspect the same record. Previous and Next still move to strictly different times. A window boundary must produce neither duplicates nor skipped events.
3. Apply Faults. Keep B, remove C from the list and preserve the counts. Changing the source clears incompatible selections. An old response cannot restore them.
4. Keep **Command · Claimed** separate from the selected job event. Read the authorized [history](../../../frontend/src/app/workspace/workspace.ts) only through the playhead. Without a command report, display Unknown. Keep submission disabled through Review and a failed return to Live.

[CloudWatch playback](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-animated-dashboard.html) leaves some widgets static. For Tutti, synchronize all historical tiles and keep **Machines now** clearly separate. A view of what was known then also needs receipt times and a consistent cutoff. The current archive supports reconstruction by observation time.

## 3. Explain the wait

**Board jobs** · L2-003 AC6–7, L2-010 AC4–5, L2-015 AC5–6

Use the [existing timing design](../../mocks/dialogs/result/wait.html) and [design 066](../../design-iterations/066-inspection.md). The mock includes reasons. The synthetic telemetry in the [compiled walkthrough](tutti.md#live--distinguish-time-spent-blocked-from-time-spent-queued) has no reason field.

- Reuse **Blocked 4m 45s · Queued 2m · Total waiting 6m 45s**. A blocked job counts toward Waiting. Only an observed queue entry and start establish the completed queue wait. Hide that entry and both individual phase lengths become unknown.
- Exercise Blocked → Queued → Blocked and cancellation. Keep open ages separate from completed durations. Never let an earlier cancellation supply the start of a new wait. If the observation chain is insufficient, mark the gap.
- Inspect an authorized [job report](../../../backend/MissionControl.Connector/Worker.cs) when the run, job and time match. Otherwise show **Reason not reported**. Keep the claimant separate from the executor. Raw answers stay out of telemetry.

[Buildkite’s current wait](https://buildkite.com/docs/pipelines/insights/queue-metrics) covers work still waiting. Its [historical measure](https://buildkite.com/docs/pipelines/insights/clusters) depends on jobs starting. Test a queue with ten waiting and no starts. A chart of completed waits can be empty while demand grows.

## 4. Make a mark safe to inspect

**Factory** · L2-006 AC10–14, L2-010 AC10–12

Use the [keyboard path in design 057](../../design-iterations/057-factory.md) with the [compiled grid](../../../frontend/src/app/factory-overview/factory-overview.html). Extend the [product checks](../../../tests/connector.test.mjs) separately from the [mock checks](../../../tests/factory-design.test.mjs).

- Enter the plot once with Tab. Use arrows, Home and End, activate a mark, reach its exact row and return. Keep keyboard focus visually distinct from selection and distinguish Queued from Blocked by symbol and text. Test the [compact and larger targets](tutti.md#could-larger-targets-fit) with touch and forced colors.
- Reproduce the [stationary pointer case](tutti.md#what-changes-under-a-stationary-pointer). Hold the dated sample during inspection. Show latest clears the selection. Test two entries with identical public fields. [AG Grid’s examples](https://www.ag-grid.com/javascript-data-grid/data-update-row-data/) illustrate the role of stable IDs. Tutti deliberately omits them here.
- Select Failed. Expect **5 of 100 recent jobs**, five table rows and a separate **9 of 124 finished**. Clear returns 100. Switch sources and reset both filters and selection. Distinguish **No matches**, **No recent jobs** and **Report unavailable**.

The [Factory reader](../../../backend/MissionControl.Connector/FactoryReader.cs) fetches counters and recent jobs in parallel. A shared check-in does not guarantee a single read instant. Avoid deriving an exact count of older failures by subtracting the two views unless the producer guarantees consistency.

## 5. Keep capacity honest

**Factory and Machines** · L2-010 AC1–2, AC6–12, L2-014 AC7

Follow [design 067](../../design-iterations/067-machines.md) for per-source peer detail. In the [expiry reproduction](tutti.md#did-a-failure-disappear-when-a-source-expired) keep the selected report available at exactly 60 seconds. At 61, show that it expired and offer an explicit switch. Verify that a later check-in cannot undo a switch made by the owner.

Use stable machine rows within one reporting source. Keep last contact, local service reachability, accepting work, free slots and measured CPU in separate fields. [Elastic Fleet](https://www.elastic.co/docs/reference/fleet/monitor-elastic-agent) makes last activity inspectable alongside status. Use Tutti’s own expiry rule.

- With the [five-slot example](charts.md#capacity-is-a-separate-question), show **5 configured · 3 accepting · 1 reported free on an accepting peer**. The local free count is unknown. Keep a paused computer visible. Expire peer capacity after 60 seconds and clear it on a failed read.
- Simulate two reporters describing the same peer. Group by source and never add both views. Drop contact while a job runs. A reporting gap must leave the job outcome unresolved. Restore the connection and verify counts before enabling commands.
- A newly failed job, a contact gap and ten suspected delays need separate explanations. Group the delays with a way to inspect them. [Google SRE’s guidance](https://sre.google/sre-book/monitoring-distributed-systems/) favors simple, actionable alerts. A slow reading alone cannot establish a new incident.

## Proposals to hold back

| Proposal | Evidence needed to reconsider it |
| --- | --- |
| “One more computer saves 405 seconds” | The affected queue interval, a compatible executor, resources, constraints and scheduler evidence that another available slot changes the start. |
| A critical path or per-executor waterfall | Stable authorized attempt keys, dependency edges and actual executor intervals. The anonymous sample lacks these. An opening on another machine proves little. |
| A performance regression badge on the latest 100 | Comparable time windows, cohort membership, job mix, outcomes and missing starts. [GitLab’s duration rules](https://docs.gitlab.com/ci/pipelines/#how-pipeline-duration-is-calculated) illustrate why retries need an explicit inclusion rule. |
| An aggregate range as the only archive view | Coverage information, full-resolution access and individual events. Keep full-resolution charts as specified in L2-018. |

For all five changes, run the width and theme checks in the [walkthrough](tutti.md#repeat-the-measurements), exercise both successful and failed refreshes and verify the same answers through keyboard, touch and the table. Clear any held data on sign-out or loss of authorization. These checks can establish correct behavior. Measuring whether people make better decisions requires [separate user testing](evaluation.md).
