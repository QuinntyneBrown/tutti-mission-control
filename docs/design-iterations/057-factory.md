# Check a factory before dispatch

[Issue 057](../issues/057-factory-design.md) · [Dashboard in Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [Requirements](../specs/L2.md#l2-010-explain-machine-availability-and-job-counts)

The original design had no Factory view. A standalone HTML fragment labelled itself Live, showed a handful of colored squares and could not change the history. Open **Factory** from Live or select a named state from the table. Numbers refer to the fictional 22 December snapshot.

| Iteration | Criterion | Owner task and change | Check in the mock |
| --- | --- | --- | --- |
| 0001 | L2-010 AC10 | Reach Factory alongside the other views without losing access to Live. | [Live](../mocks/pages/live/default.html) → Factory → Live. |
| 0002 | L2-010 AC10 | Separate the reporting connector from the board machine filter so replicated ledgers cannot be added together. | [Choose Air](../mocks/pages/live/factory-air.html). The ledger changes from 128 to 86. |
| 0003 | L2-010 AC10 | Identify the reporter by stable ID and date its last check-in in UTC. | [Studio](../mocks/pages/live/factory.html) shows MC-07 at 10:14:57. Air reports at 10:14:52. |
| 0004 | L2-010 AC10 | Prevent a previous machine’s filters and highlighted job from appearing on a new snapshot. | Switch source from [Failures](../mocks/pages/live/factory-failed.html). The new list opens unfiltered. |
| 0005 | L2-010 AC10 | Compare the whole ledger against the bounded recent window without counting visible rows as totals. | [Default](../mocks/pages/live/factory.html) has 128 jobs and a 40-job history. |
| 0006 | L2-010 AC10 | Distinguish jobs executing, awaiting capacity and blocked before choosing to dispatch. | [At capacity](../mocks/pages/live/factory-capacity.html) shows six running, two queued and one blocked. |
| 0007 | L2-010 AC10 | Calculate enabled capacity independently of computer presence. Paused hardware contributes no enabled slots. | [Computers](../mocks/pages/live/factory.html) lists three online computers. Two can accept work across three of five slots. |
| 0008 | L2-010 AC10 | Give completed work its own denominator. In-flight jobs no longer distort the success rate. | [Outcomes](../mocks/pages/live/factory.html) uses 112 successes across 124 finished jobs. |
| 0009 | L2-006 AC13 | Make the outcome ring readable without color or a pointer by pairing each segment with an exact count. | Read [Air](../mocks/pages/live/factory-air.html) as text. The counts are 79, 3 and 2. |
| 0010 | L2-010 AC11 | Avoid a misleading success percentage when no jobs have finished. | [No history](../mocks/pages/live/factory-empty.html) has a neutral ring and no rate. |
| 0011 | L2-010 AC10 | Put recent jobs in chronological order with explicit oldest and newest ends for spotting clusters. | Compare the last mark to the first row in [Recent jobs](../mocks/pages/live/factory.html). |
| 0012 | L2-006 AC13 | Give every job state a distinct mark and text key, including queued versus blocked. | In [At capacity](../mocks/pages/live/factory-capacity.html), identify both without their colors. |
| 0013 | L2-010 AC10 | Quantify recent outcomes beside the marks to compare a failure cluster with all-time totals. | [Failures](../mocks/pages/live/factory-failed.html) shows two recent failures versus nine overall. |
| 0014 | L2-006 AC13 | Inspect a job’s type, state, creation time and duration directly at the activity plot. | Hover over a completed mark in [Factory](../mocks/pages/live/factory.html), then move out to restore the selection. |
| 0015 | L2-006 AC13 | Keep a dense plot to one Tab stop with arrow navigation that follows the rendered rows. | In [Full history](../mocks/pages/live/factory-long.html) use Down on a phone, then on desktop. |
| 0016 | L2-006 AC13 | Reach the earliest and most recent jobs directly without traversing up to 100 marks. | Press Home and End on the [activity plot](../mocks/pages/live/factory-long.html). |
| 0017 | L2-006 AC13 | Locate an inspected mark in the detailed history by touch or keyboard, scrolling and focusing the exact row. | Select a mark halfway through [Full history](../mocks/pages/live/factory-long.html). |
| 0018 | L2-006 AC10 | Restore the reader’s place after drilling into the table. | From the selected row, use Back to activity in [Factory](../mocks/pages/live/factory.html). |
| 0019 | L2-010 AC10 | Use the outcome key as a reversible filter with a visible pressed state. | Choose Failed twice in [Factory](../mocks/pages/live/factory.html). |
| 0020 | L2-010 AC10 | Keep filtered marks in chronological context while removing unrelated table rows. | [Failures](../mocks/pages/live/factory-failed.html) keeps the full plot visible. |
| 0021 | L2-006 AC13 | Allow users working directly in the table to filter by any reported outcome. | Choose Queued under [Recent jobs](../mocks/pages/live/factory-capacity.html). The plot and count agree. |
| 0022 | L2-010 AC10 | Isolate a job type within an outcome without exposing job titles. | In [Failures](../mocks/pages/live/factory-failed.html) choose Test, then Build. |
| 0023 | L2-010 AC10 | Read jobs in creation order to reconstruct how a queue formed. | Choose Oldest first in [Factory](../mocks/pages/live/factory.html). |
| 0024 | L2-010 AC10 | Find long executions with a numeric duration sort that puts unfinished jobs last. | Order [Full history](../mocks/pages/live/factory-long.html) by Longest first. |
| 0025 | L2-010 AC11 | Distinguish an active timer and work that never started from a zero-duration completion. | [Factory](../mocks/pages/live/factory.html) shows In progress and Not started separately. |
| 0026 | L2-006 AC13 | Announce the number of matches and the sample size without moving keyboard focus. | Change the type in [Factory](../mocks/pages/live/factory.html) and read the status beside Recent jobs. |
| 0027 | L2-010 AC11 | Explain a filter miss with both filters still editable and one action to recover every row. | [No matches](../mocks/pages/live/factory-no-results.html) → Clear filters restores 40 rows. |
| 0028 | L2-010 AC10 | Let the owner inspect a dimmed mark without landing in an empty table. | Pick a success in [Failures](../mocks/pages/live/factory-failed.html). The conflicting filter clears and the row is located. |
| 0029 | L2-010 AC12 | Bound long history to 100 entries and keep column meanings visible while the rows scroll. | Tab into the [scroll region](../mocks/pages/live/factory-long.html) and page down. |
| 0030 | L2-010 AC7 | Identify the source and each reported peer, with no assignment or access controls on peers. | Inspect the identities in [Computers](../mocks/pages/live/factory.html). |
| 0031 | L2-010 AC10 | Compare CPU load with accessible meters and explicit percentages beside each computer. | [At capacity](../mocks/pages/live/factory-capacity.html) shows 98% and 94% under load. |
| 0032 | L2-010 AC11 | Preserve real zero usage while withholding meters for unknown and unreachable computers. | [Missing readings](../mocks/pages/live/factory-partial.html) has two 0% readings and two Unknown values. |
| 0033 | L2-010 AC11 | Replace an expired snapshot with a freshness explanation and withhold its jobs and capacity. | Open [Expired](../mocks/pages/live/factory-expired.html) and retry. |
| 0034 | L2-010 AC11 | Keep pending counts and load out of the UI while a report is being read. | [Loading](../mocks/pages/live/factory-loading.html) reserves panel space without reporting zero. |
| 0035 | L2-010 AC11 | Distinguish a valid empty ledger from a missing report and keep measured CPU visible. | [No history](../mocks/pages/live/factory-empty.html) still shows Computers. |
| 0036 | L2-010 AC8 | Give a failed activity read its own recovery path while ordinary board work remains available. | In [Failed read](../mocks/pages/live/factory-error.html) use Retry or Open Live. |
| 0037 | L2-010 AC11 | Direct a board awaiting its first check-in to connector status instead of showing historic load. | [Waiting for a check-in](../mocks/pages/live/factory-unavailable.html) → Open Live. |
| 0038 | L2-010 AC12 | Explain how to opt in on the connector without offering a browser control that overrides local policy. | [Sharing off](../mocks/pages/live/factory-disabled.html) provides a board fallback. |
| 0039 | L2-010 AC12 | Explain what the report exposes, how the sample is limited and where private content stays. | Expand About these readings in [Factory](../mocks/pages/live/factory.html). |
| 0040 | L2-008 AC1 | Give trusted local owners a Factory path that omits remote session controls. | [Local owner](../mocks/pages/live/factory-local.html) → Live preserves the local header. |
