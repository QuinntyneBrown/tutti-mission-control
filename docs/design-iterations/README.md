# Mission Control design iterations

Open [Mission Control](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT) and choose a view in the [dashboard state selector](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj). The [HTML gallery](../mocks/index.html) opens offline. The [state map](../mocks/README.md#visual-checks) pairs the two.

Use the [searchable gallery](../mocks/index.html) to review the 1,000 changes across 20 screens. Select **Changes** and enter a number such as **#0964**, an acceptance criterion such as **L2-010 AC8** or words from an owner task. Each result includes a check, a working HTML example and the name to use in Magic Patterns. The [last check](../mocks/index.html?change=1000) opens the group of ten pending starts.

The [Mission Control pattern guide](../design-system/patterns/mission-control.html) connects each group to a working example, its styles and the first check in the gallery. Use the guide to compare the samples, decide which source and time support a conclusion and review keyboard behavior.

Each numbered entry describes one owner task or failure mode, its design change, the relevant acceptance criterion and a way to check the result. Related changes share a design update and a tested Git checkpoint. Counts exclude additional viewports, themes, exports, refactors and repeated tests.

| Iterations | Journey | Review notes | Open the first check |
| --- | --- | --- | --- |
| 0001–0040 | J02 · Check a target | [Factory activity](057-factory.md) | [#0001](../mocks/index.html?change=0001) |
| 0041–0071 | J01 · Sign in remotely | [Recover private owner access](058-access.md) | [#0041](../mocks/index.html?change=0041) |
| 0072–0115 | J01 · Choose a board | [Choose a private board](059-boards.md) | [#0072](../mocks/index.html?change=0072) |
| 0116–0170 | J01 and J02 · Inspect Board | [Find work and understand a claim](061-lanes.md) | [#0116](../mocks/index.html?change=0116) |
| 0171–0212 | J01 · Save an issue | [Write a private issue](062-drafts.md) | [#0171](../mocks/index.html?change=0171) |
| 0213–0255 | J01 · Move an issue to Ready | [Authorize one saved issue](063-release.md) | [#0213](../mocks/index.html?change=0213) |
| 0256–0308 | J01 · Run a job | [Run one standalone job](064-jobs.md) | [#0256](../mocks/index.html?change=0256) |
| 0309–0369 | J01 · Run a workflow | [Choose a versioned workflow](065-workflows.md) | [#0309](../mocks/index.html?change=0309) |
| 0370–0437 | J01 and J02 · Check a run | [Follow a claim and inspect local jobs](066-inspection.md) | [#0370](../mocks/index.html?change=0370) |
| 0438–0503 | J02 · Inspect machines | [Find a machine and check peer capacity](067-machines.md) | [#0438](../mocks/index.html?change=0438) |
| 0504–0564 | J01 · Manage access | [Pair a connector and review revocation](068-enrollment.md) | [#0504](../mocks/index.html?change=0504) |
| 0565–0624 | J02 · Follow Live | [Resume a private dashboard and respond to changes](069-live.md) | [#0565](../mocks/index.html?change=0565) |
| 0625–0687 | J02 · Understand demand | [Explain job counts and inspect observations](070-counts.md) | [#0625](../mocks/index.html?change=0625) |
| 0688–0720 | J02 · Explain a wait | [Separate open, repeated and incomplete waits](071-waits.md) | [#0688](../mocks/index.html?change=0688) |
| 0721–0764 | J02 · Inspect events | [Find a report when several jobs change together](072-events.md) | [#0721](../mocks/index.html?change=0721) |
| 0765–0807 | J02 · Read an archive | [Choose and recover a UTC interval](073-interval.md) | [#0765](../mocks/index.html?change=0765) |
| 0808–0843 | J02 · Review playback | [Move through a recorded run](074-playback.md) | [#0808](../mocks/index.html?change=0808) |
| 0844–0879 | J02 · Continue or leave Review | [Cross an archive boundary and resume Live](075-continuity.md) | [#0844](../mocks/index.html?change=0844) |
| 0880–0918 | J02 · Edit the dashboard | [Arrange and restore dashboard tiles](076-layout.md) | [#0880](../mocks/index.html?change=0880) |
| 0919–0962 | J02 · Compare measurements | [Configure and compare independent telemetry tiles](077-series.md) | [#0919](../mocks/index.html?change=0919) |
| 0963–1000 | J02 · Check Factory | [Inspect a dated Factory report and evaluate capacity](078-factory-inspection.md) | [#0963](../mocks/index.html?change=0963) |

## Monitoring and review

The [five monitoring examples](../designs.md#five-checks-for-monitoring-and-review) cover the main decisions. Each link below selects a starting check in the gallery and keeps the other examples for the same [acceptance criterion](../specs/L2.md) in the results.

| Acceptance criterion | Owner check |
| --- | --- |
| [L2-010 AC13](../mocks/index.html?change=0654&q=L2-010%20AC13) | Check the reading at 120 seconds. At 121 seconds it leaves the subtotal and remains in the source details. |
| [L2-010 AC14](../mocks/index.html?change=0642&q=L2-010%20AC14) | Find the current zero and the stale two. Only the current reporter contributes to Active. |
| [L2-010 AC15](../mocks/index.html?change=0635&q=L2-010%20AC15) | Check why a job still counts as running after its reporter goes quiet. Compare tracked jobs with numeric readings. |
| [L2-010 AC16](../mocks/index.html?change=0404&q=L2-010%20AC16) | Trace 405 seconds of waiting through 285 seconds blocked and 120 seconds queued. |
| [L2-010 AC17](../mocks/index.html?change=0688&q=L2-010%20AC17) | Check the wait with a missing queue boundary. The total remains 6m 45s and both phase lengths are unknown. |
| [L2-010 AC18](../mocks/index.html?change=0706&q=L2-010%20AC18) | Trace the wait reason to a report for the same run, job, phase and time. |
| [L2-010 AC19](../mocks/index.html?change=0965&q=L2-010%20AC19) | Compare the held selection with a newer capacity reading. Use Show latest to release the earlier report. |
| [L2-010 AC20](../mocks/index.html?change=0017&q=L2-010%20AC20) | Tab into activity, use the arrows, Home or End, then press Enter. Back to activity returns to the same mark. |
| [L2-010 AC21](../mocks/index.html?change=0982&q=L2-010%20AC21) | Filter by Failed and compare five failures in the latest 100 jobs with nine in 124 finished jobs. |
| [L2-010 AC22](../mocks/index.html?change=0993&q=L2-010%20AC22) | Inspect the held report at 60 seconds. Refresh at 61 seconds and check that the expired evidence disappears. |
| [L2-010 AC23](../mocks/index.html?change=0984&q=L2-010%20AC23) | Compare five configured slots, three accepting slots and one confirmed opening. Total openings remain unknown. |
| [L2-010 AC24](../mocks/index.html?change=0990&q=L2-010%20AC24) | Switch between reports for Loft N-03. Each source has its own reading and contact time. |
| [L2-013 AC9](../mocks/index.html?change=0821&q=L2-013%20AC9) | Jump to the fault. Check that the announcement counts two events and focus stays on Jump to fault. |
| [L2-013 AC10](../mocks/index.html?change=0748&q=L2-013%20AC10) | Choose a second delivery at the same time. Check the playhead and counts in Chart and Table, then filter by Faults. |
| [L2-013 AC11](../mocks/index.html?change=0733&q=L2-013%20AC11) | Inspect two active jobs with no command history at the playhead. The command reads Unknown and Review stays read-only. |

## Verification

All 1,000 numbered entries have distinct changes and review instructions. They start from 784 of the 988 named views. Some tasks start in the same view and take different actions. The [gallery review](../issues/079-gallery.md) checked every numbered lookup, state name and local destination. The walkthrough uses fictional jobs and UTC times. It sends no commands.

The entries reference 165 of the 187 acceptance criteria in the [19 L2 requirements](../specs/L2.md) at the time of this review. The other 22 concern service behavior, integration or deployment. For example, the [archive test](../../tests/archive.test.mjs) checks the 100, 100 and 35 records returned by three requests. A walkthrough can demonstrate the owner's progress through an interval without proving the size of a server response.

| Check | Result |
| --- | --- |
| Responsive layout | All 988 HTML states passed at 13 widths from 320 to 1,280 pixels in both themes, for 25,688 checks. |
| Automated accessibility | 3,952 Chromium scans at 320 and 1,280 pixels in both themes found no violations of the selected WCAG A and AA rules. These scans supplement the keyboard and visual checks in each review. |
| Dialog entry | In [2,072 paired openings](../issues/082-dialog-focus.md), both versions focused the same visible control at the same scroll position. |
| Monitoring criteria | The [15 filtered searches](../issues/092-monitoring-check-links.md) each opened the intended example in both themes on a phone and desktop. |
| Selected readings | In [626 paired checks](../issues/093-observation-visibility.md) across 15 Live and Review examples, the selected or focused reading remained visible below the table headings. |
| Gallery navigation | [All 988 previews](../issues/094-gallery-navigation.md) kept focus in the gallery in Chromium and WebKit. Releasing a held arrow key saved the final selection in both browsers. |
| Guide | The [guide review](../issues/083-readable-examples.md) covers all 118 reference pages separately. |

The [selected reading review](../issues/093-observation-visibility.md) compared the HTML mocks with a local build of the Magic Patterns source at 360 × 800, 768 × 1,024 and 1,280 × 800 in both themes. Of 5,928 screenshot pairs, 5,329 were identical. The other 599 differed by at most 87 pixels per image.

After fonts and theme transitions settled, a second capture of those 599 pairs matched exactly in 206 cases. The remaining 393 differed by at most 87 pixels per image. All 599 matched on visible text, element positions, dimensions and computed colors in the active dialog or main content.
