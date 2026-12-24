# Tutti Mission Control

Open the [interactive prototype](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT)
to start in Live. The [Magic Patterns canvas](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E)
offers 40 starting views. The [dashboard selector](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) offers 988 named states across 20 screens. The [design review](design-iterations/README.md) links 1,000 changes to requirements and offline checks. The prototype uses fictional jobs and UTC timestamps.
It sends no commands to Tutti. Use example values in the forms.

## Five checks for monitoring and review

The last row on the [Magic Patterns canvas](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=5a28PcroZq59jtor6uQHie) follows the [five recommendations](research/mission-control/changes.md) in order. Open a view there or use its offline example. To review a specific requirement, [choose a monitoring criterion](design-iterations/README.md#monitoring-and-review).

| View | What to verify |
| --- | --- |
| [Check coverage](mocks/pages/live/unlisted.html) | The zero is current for one reporter. Expand Count details to see the stale two. The full reporting set is unknown. |
| [Find the failure](mocks/pages/review/failure-selected.html) | Delivery 10 is the failure. Same time selects the start without changing the count. |
| [Explain the wait](mocks/dialogs/result/wait.html) | The 405 seconds include 285 blocked and 120 queued. Removing the [queue boundary](mocks/dialogs/result/wait-gap.html) leaves only the total. |
| [Hold the sample](mocks/pages/live/factory-newer.html) | The failure at position 91 stays selected. Show latest releases the earlier report. |
| [Compare slots](mocks/pages/live/factory-slots.html) | Five configured slots include three accepting slots. Only one opening is confirmed. |

## Review a change

In the [offline gallery](mocks/index.html), choose **Changes** and enter an owner task, criterion or number. **Copy state name** gives the label to select in Magic Patterns. **Open mock** launches the matching interactive example. Try the following paths.

| Owner task | Starting example | Expected result |
| --- | --- | --- |
| Save an idea before authorizing work | [Issue preview](mocks/dialogs/issue/preview.html) | Saving creates a Backlog item. [Moving it to Ready](mocks/dialogs/detail/first.html) authorizes a separate claim. |
| Recover an uncertain submission | [Missing response](mocks/dialogs/job/lost-response.html) | Compare the unchanged retry with an edited request. The [job walkthrough](design-iterations/064-jobs.md) covers duplicate prevention. |
| Check a waiting workflow | [Two queue visits](mocks/dialogs/result/requeued.html) | Read the two queue segments separately from the intervening block. Compare [a missing boundary](mocks/dialogs/result/wait-gap.html). |
| Investigate a late event | [Delayed observation](mocks/pages/live/event-late.html) | Evidence shows observation and receipt times. The timeline uses observation order. |
| Leave a historical view safely | [Refresh before resuming](mocks/pages/review/return-targets.html) | Dispatch waits for a current reading and eligible targets. [A failed return](mocks/pages/review/return-retry.html) leaves the archive available. |
| Inspect a new arrival | [Change 0964](mocks/index.html?change=0964) | Position 91 stays put through the check-in. Show latest clears the old selection. |

## Owner access

Open [Sign in](mocks/pages/login/default.html) with sample text. Compare [Session expired](mocks/pages/login/expired.html), [Access denied](mocks/pages/login/forbidden.html) and [Sign-out unconfirmed](mocks/pages/login/logout-failed.html). [Local owner](mocks/pages/live/local.html) goes directly to the board. See the [access review](design-iterations/058-access.md).

## Inspect a reading

Open [the selected observation](mocks/pages/live/point-table.html) and compare 10:10:05 in Table and Chart. In Table, rotate the phone or resize the window. The whole reading stays below the column headings. Tab through nearby times to inspect them. Enter selects a new reading and **Show latest** returns to current counts.

In [the independent readings example](mocks/pages/live/independent.html), select **Table**. At 10:14:00 the Waiting value still comes from 10:12:45. Its time appears under the value. The [table checks](issues/093-observation-visibility.md) cover the two examples.

## Factory activity

Open [Factory](mocks/pages/live/factory.html) from Live. Choose one reporting connector. The ledger totals cover the entire factory. The activity plot shows up to 100 recent jobs, with the newest last. Use arrow keys to inspect a mark and Enter to locate its row. **Back to activity** returns to the plot. Filter the table by outcome and type or order it by duration or start delay. In [the full example](mocks/pages/live/factory-failed-long.html) the sample has five failures among 100 recent jobs. The independent ledger counts nine failures among 124 finished jobs.

In [the capacity example](mocks/pages/live/factory-slots.html), distinguish five configured slots, three accepting slots and one reported opening. The local free count is unknown. [Check the 60-second boundary](mocks/pages/live/factory-held-60.html) to see what happens when the held report expires.

Compare [missing readings](mocks/pages/live/factory-partial.html), [an expired report](mocks/pages/live/factory-expired.html) and [an empty ledger](mocks/pages/live/factory-empty.html). [Factory review notes](design-iterations/057-factory.md) explain individual checks.

## Factory peers

In the [machine directory](mocks/dialogs/machines/default.html), search by stable ID. Expand a paired machine to compare its read-only Tutti peers. A node can appear under several reporters. Only a paired identity can claim work. The [access walkthrough](design-iterations/068-enrollment.md) covers a new pairing and revocation.

## Follow a workflow

1. In [Live](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj),
   compare each connector’s last contact with local Tutti availability.
   Select **Run workflow**, choose an assignment and workflow version,
   then enter a sample repository such as `team/web`.
2. Select **Run**. The receipt shows the saved request. Watch the connector
   claim it and Tutti accept it. **Follow run** filters the chart and events.
   The timeline distinguishes the claimant from the machine doing the work.
3. Clear the run filter and open **Generate release notes** (#30).
   Choose **Review telemetry**. The archive is available while Mini is offline.
4. Choose **Jump to fault**, then **Next event**. At 10:05 UTC the most
   recent sample is from 10:02. The chart shows a gap and the count is stale.
   Compare **Table** with the event history. Play, pause, change speed or
   type a time. **Return to live** refreshes targets before commands resume.

## Compare tiles

1. Select **Edit layout** in [Live](mocks/pages/live/default.html) to transition the 12-column guttered dashboard into in-place Edit mode. Cards become inert and read-only behind the sticky Edit toolbar, `1–12` column ruler and dashed cell backdrop. Select **Telemetry chart** and **Add tile** to place a new card in the next free slot.
2. Open **Settings** on the card to launch **Card settings**, edit its title or `(x, y, w, h)` dimensions, pick a source and change metric order. **Apply** updates the draft. Add a second card as a table or list and select a different source. [Compare the two configurations](design-iterations/077-series.md).
3. Drag a card’s move handle to snap it to another column or row (colliding cards shift downward automatically), drag its corner or edge resize handles (`2–12` columns wide, `2+` unlimited rows high), or use arrow keys to move and `Shift+Arrow` to resize by keyboard. Try **Undo change**, **Redo change** and **Delete**. [Save layout](design-iterations/076-layout.md) keeps the arrangement for this board in the browser. **Cancel** discards the draft and restores live interactive cards.
4. Maximize a card and press Escape to restore the 12-column grid. To reset the draft, select **Restore all tiles**.

To check a filter-only save, open [Air](mocks/pages/live/filter-air.html), choose **5 min**, **Table** and **Faults**, then open **Edit layout → Live settings**. Compare changed values with the previous choices. Save and reopen Live. The [same panel during Review](mocks/dialogs/layout/review.html) shows which settings will return when you leave the archive.

## Replay earlier and later observations

Open **Review** and choose **Backward** before pressing **Play**. Pause, change the rate and switch to **Forward**. Select **Continuous** to load the next window in the chosen direction. The example archive uses local data from 10:00 to 10:15 UTC. An interval inside those bounds allows movement across either edge.

Layout editing remains available during Review. **Return to live** restores the live selection and refreshes targets before submission resumes.

## Explore other states

Use the Live screen’s state selector to inspect the command, machine, layout,
access, retry and error views. The [private board](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=mvj145md3UypfSXLdwmT64)
opens the four lanes. **New issue** saves to Backlog. Open that issue to
confirm **Move to Ready**. The `localOwner` control hides sign-out for a trusted
installation. The theme button switches between light and dark.

The [HTML gallery](mocks/index.html) pairs each named dashboard, board, dialog and notification state with its local example. The [view map](mocks/README.md#visual-checks) opens each named mock in either theme. The [Tutti component catalog](design-system/index.html)
documents the shared design rules.
