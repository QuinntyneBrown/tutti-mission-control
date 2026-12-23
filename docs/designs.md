# Tutti Mission Control

Open the [interactive prototype](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT)
to start in Live. The [Magic Patterns canvas](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E)
shows 35 starting views. The [design review](design-iterations/README.md) links each change to a requirement and an offline check. The prototype uses fictional jobs and UTC timestamps.
It sends no commands to Tutti. Use example values in the forms.

## Owner access

Open [Sign in](mocks/pages/login/default.html) with sample text. Compare [Session expired](mocks/pages/login/expired.html), [Access denied](mocks/pages/login/forbidden.html) and [Sign-out unconfirmed](mocks/pages/login/logout-failed.html). [Local owner](mocks/pages/live/local.html) goes directly to the board. See the [access review](design-iterations/058-access.md).

## Factory activity

Open [Factory](mocks/pages/live/factory.html) from Live. Choose one reporting connector. The ledger totals cover the entire factory. The activity plot shows up to 100 recent jobs, with the newest last. Use arrow keys to inspect a mark and Enter to locate its row. **Back to activity** returns to the plot. Filter the table by outcome and type or order it by duration.

Compare [missing readings](mocks/pages/live/factory-partial.html), [an expired report](mocks/pages/live/factory-expired.html) and [an empty ledger](mocks/pages/live/factory-empty.html). [Factory review notes](design-iterations/057-factory.md) explain individual checks.

## Factory peers

In the existing Live Machines tile and Manage machines dialog, group read-only peer rows below the paired machine. Reuse the machine list spacing and text labels. Only the paired machine opens board controls. [Live mock](mocks/pages/live/default.html) · [Machines mock](mocks/dialogs/machines/default.html)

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

1. Open **Edit layout** in [Live or Review](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj). Select **Telemetry chart** and **Add tile**. Choose **Active** under Metrics.
2. Add a **Telemetry table** or **Telemetry list** and select **Waiting**. Use the settings button to rename either instance.
3. Drag a tile by its heading or use the arrow controls. Choose **Full width**, **Tall** or both. **Save layout** keeps the arrangement for this board in the browser. **Cancel** discards the draft.
4. Maximize a tile and press Escape to restore the grid. To reset the draft, select **Restore all tiles**.

## Replay earlier and later observations

Open **Review** and choose **Backward** before pressing **Play**. Pause, change the rate and switch to **Forward**. Select **Continuous** to load the next window in the chosen direction. The example archive uses local data from 10:00 to 10:15 UTC. An interval inside those bounds allows movement across either edge.

Layout editing remains available during Review. **Return to live** restores the live selection and refreshes targets before submission resumes.

## Explore other states

Use the Live screen’s state selector to inspect the command, machine, layout,
access, retry and error views. The [private board](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=mvj145md3UypfSXLdwmT64)
opens the four lanes. **New issue** saves to Backlog. Open that issue to
confirm **Move to Ready**. The `localOwner` control hides sign-out for a trusted
installation. The theme button switches between light and dark.

The [HTML gallery](mocks/index.html) also covers additional dashboard, board, dialog and notification states. The [view map](mocks/README.md#visual-checks) opens each named mock in either theme. The [Tutti component catalog](design-system/index.html)
documents the shared design rules.
